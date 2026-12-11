from collections import deque
from contextlib import asynccontextmanager, closing
import json
import logging
from pathlib import Path
import os
import re
import sqlite3
from threading import Lock
from time import monotonic
from uuid import UUID, uuid4

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, ValidationError
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .coach import choose_explanation
from .curriculum import ANSWERS, COACHING, EXERCISE, TOPIC
from .evaluator import LessonError, evaluate, off_by_one_pattern, parse
from .advancement import install as install_advancement

@asynccontextmanager
async def lifespan(_app):
    if os.getenv("CODYSSEY_API_MODE", "local-demo") != "local-demo":
        raise RuntimeError("Only the local-demo API mode is supported.")
    yield


app = FastAPI(title="CODYSSEY Learning", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"])
logger = logging.getLogger("uvicorn.error")
LOCAL_PEERS = {"127.0.0.1", "::1"}
LOCAL_ORIGIN = re.compile(r"https?://(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?", re.IGNORECASE)
HIDDEN = ((), (37,), (-8, 0, -8, 12, 37), (2, -1))
rate_lock = Lock()
requests = deque()


class Submission(BaseModel):
    source: str = Field(max_length=4096)
    submit: bool = False


class Answer(BaseModel):
    question: str = Field(max_length=24)
    value: int = Field(strict=True)


def database():
    default = Path(__file__).resolve().parents[1] / "learning.sqlite3"
    db = sqlite3.connect(os.getenv("CODYSSEY_LEARNING_DB", str(default)), timeout=5)
    db.executescript("""
        CREATE TABLE IF NOT EXISTS lesson_checks (
            learner TEXT, version INTEGER, question TEXT, PRIMARY KEY (learner, version, question));
        CREATE TABLE IF NOT EXISTS attempts (
            id TEXT PRIMARY KEY, learner TEXT, version INTEGER, status TEXT, evidence TEXT,
            passed INTEGER NOT NULL, hints INTEGER NOT NULL DEFAULT 0);
    """)
    return db


def learner_id(request):
    try:
        key = UUID(request.headers.get("x-codyssey-learner", ""), version=None)
        if key.version != 4:
            raise ValueError
        return key.hex
    except ValueError:
        raise HTTPException(400, "A browser learning session is required.") from None


def limit_requests():
    now = monotonic()
    with rate_lock:
        while requests and requests[0] <= now - 60:
            requests.popleft()
        if len(requests) >= 100:
            raise HTTPException(429, "The local lab is busy. Try again shortly.")
        requests.append(now)


@app.middleware("http")
async def local_boundary(request, call_next):
    started = monotonic()
    origin = request.headers.get("origin")
    if request.client is None or request.client.host not in LOCAL_PEERS or (
        origin is not None and not LOCAL_ORIGIN.fullmatch(origin)
    ):
        return JSONResponse({"detail": "The learning API is restricted to the local demo."}, status_code=403)
    try:
        if request.url.path != "/api/learning/health":
            limit_requests()
        response = await call_next(request)
    except HTTPException as error:
        response = JSONResponse({"detail": error.detail}, status_code=error.status_code, headers=error.headers)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    route = request.scope.get("route")
    logger.info("%s", json.dumps({
        "event": "learning_request", "method": request.method, "route": getattr(route, "path", "unmatched"),
        "status": response.status_code, "duration_ms": round((monotonic() - started) * 1000, 1),
    }))
    return response


@app.exception_handler(sqlite3.Error)
async def database_unavailable(_request, _error):
    logger.warning('{"event":"learning_database_unavailable"}')
    return JSONResponse({"detail": "Progress storage is temporarily unavailable."}, status_code=503)


@app.get("/api/learning/health")
def health():
    with closing(database()) as db:
        db.execute("SELECT 1").fetchone()
    return {"status": "ok", "mode": "local-demo"}


async def read_body(request, model):
    data = bytearray()
    async for chunk in request.stream():
        if len(data) + len(chunk) > 12_288:
            raise HTTPException(413, "The learning request is too large.")
        data.extend(chunk)
    try:
        return model.model_validate_json(data)
    except ValidationError:
        raise HTTPException(422, "Check the exercise request fields.") from None


def progress_for(learner):
    with closing(database()) as db:
        checks = [row[0] for row in db.execute(
            "SELECT question FROM lesson_checks WHERE learner=? AND version=?", (learner, TOPIC["version"])
        )]
        passed, attempts = db.execute(
            "SELECT COALESCE(MAX(passed), 0), COUNT(*) FROM attempts WHERE learner=? AND version=?",
            (learner, EXERCISE["version"]),
        ).fetchone()
    return {"checks": checks, "practicePassed": bool(passed), "attempts": attempts,
            "lessonComplete": len(checks) == len(ANSWERS) and bool(passed)}


@app.get("/api/learning/topic")
def topic():
    return {"topic": TOPIC, "exercise": EXERCISE}


@app.get("/api/learning/progress")
def progress(request: Request):
    return progress_for(learner_id(request))


def record_answer(learner, body):
    if body.question not in ANSWERS:
        raise HTTPException(404, "Knowledge check not found.")
    correct_value, explanation = ANSWERS[body.question]
    correct = body.value == correct_value
    if correct:
        with closing(database()) as db, db:
            db.execute("INSERT OR IGNORE INTO lesson_checks VALUES (?, ?, ?)", (learner, TOPIC["version"], body.question))
    alternatives = {
        "first": "Imagine moving zero spaces from the start of the list.",
        "last": "Number the positions one at a time, starting at zero, and inspect the last label.",
        "empty": "Imagine a row of empty slots with no elements to visit.",
    }
    message, provider = choose_explanation(body.question, correct, [explanation, alternatives[body.question]])
    return {"correct": correct, "explanation": message, "mode": provider, "progress": progress_for(learner)}


@app.post("/api/learning/answer")
async def answer(request: Request):
    learner = learner_id(request)
    body = await read_body(request, Answer)
    return await run_in_threadpool(record_answer, learner, body)


def run_attempt(learner, body):
    hidden_passed = None
    try:
        tree = parse(body.source)
        result = evaluate(tree, TOPIC["example"])
        if body.submit and result["status"] == "passed":
            hidden_passed = all(evaluate(tree, values)["status"] == "passed" for values in HIDDEN)
        status = result["status"]
        evidence = ("off-by-one" if status == "index_error" and off_by_one_pattern(tree)
                    else "output" if status == "failed" or hidden_passed is False else "general")
    except LessonError as error:
        result = {"status": error.category, "stdout": "", "stderr": error.message, "line": error.line, "durationMs": None}
        evidence = {"syntax_error": "syntax", "unsupported": "unsupported"}.get(error.category, "general")
    logger.info("%s", json.dumps({
        "event": "workshop_evaluation", "status": result["status"], "duration_ms": result["durationMs"],
    }))
    attempt = uuid4().hex
    with closing(database()) as db, db:
        db.execute("INSERT INTO attempts (id, learner, version, status, evidence, passed) VALUES (?, ?, ?, ?, ?, ?)",
                   (attempt, learner, EXERCISE["version"], result["status"], evidence, int(hidden_passed is True)))
    return {**result, "executionId": attempt, "attemptId": attempt, "publicPassed": result["status"] == "passed",
            "hiddenPassed": hidden_passed, "progress": progress_for(learner)}


@app.post("/api/learning/run")
async def run(request: Request):
    learner = learner_id(request)
    body = await read_body(request, Submission)
    return await run_in_threadpool(run_attempt, learner, body)


@app.post("/api/learning/attempt/{attempt}/hint")
def hint(attempt: UUID, request: Request):
    learner = learner_id(request)
    with closing(database()) as db, db:
        db.execute("BEGIN IMMEDIATE")
        record = db.execute("SELECT evidence, hints FROM attempts WHERE id=? AND learner=?", (attempt.hex, learner)).fetchone()
        if record is None:
            raise HTTPException(404, "Attempt not found.")
        evidence, used = record
        options = COACHING[evidence]
        if used >= len(options):
            return {"tier": len(options), "message": "Try another edit and run it to get fresh feedback.", "exhausted": True}
        db.execute("UPDATE attempts SET hints=hints+1 WHERE id=?", (attempt.hex,))
    return {"tier": used + 1, "message": options[used], "exhausted": False}


install_advancement(app, database, learner_id, read_body, progress_for)
