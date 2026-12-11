import json
import time
from contextlib import closing
from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field
from starlette.concurrency import run_in_threadpool

from .assessment import (
    CARDS, CHALLENGES, FIXTURES, POLICY, SCENARIO, VARIANTS, correction_passes, explains_boundary,
    problem, rubric, run_public, score_task,
)
from .coach import choose_explanation

SCHEMA = Path(__file__).with_name("advancement_schema.sql").read_text(encoding="utf-8")
PREFIX = "/api/learning/advancement"
DURATION = 900
REWARDS = {"mentor": 30, "verified": 80, "arena": 20}
NODES = [
    ("lists", "Lists", []), ("indexing", "Indexing", ["lists"]),
    ("iteration", "Iteration", ["lists", "indexing"]),
    ("boundaries", "Loop boundaries", ["iteration"]), ("debugging", "Debugging", ["boundaries"]),
]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Teaching(Input):
    explanation: str = Field(min_length=8, max_length=1600)
    source: str = Field(min_length=1, max_length=4096)
    revision: int = Field(ge=0, strict=True)


class Followup(Input):
    count: int = Field(ge=0, le=100, strict=True)
    revision: int = Field(ge=0, strict=True)


class Code(Input):
    source: str = Field(min_length=1, max_length=4096)


class Assessment(Code):
    boundary: int = Field(ge=0, le=100, strict=True)
    reason: str = Field(min_length=5, max_length=640)


def award(db, learner, event):
    db.execute("INSERT OR IGNORE INTO reward_events VALUES (?, ?, ?, ?)", (learner, event, POLICY, REWARDS[event]))


def install(app, database, learner_id, read_body, limit_requests, progress_for):
    def connect():
        db = database()
        db.execute("PRAGMA foreign_keys=ON")
        db.executescript(SCHEMA)
        return db

    def owned(db, table, identifier, learner):
        # Table names are fixed server-side at each call site.
        row = db.execute(f"SELECT * FROM {table} WHERE id=? AND learner=? AND version=?",
                         (identifier, learner, POLICY)).fetchone()
        if row is None:
            raise HTTPException(404, "Record not found.")
        return row

    def session_view(row):
        return {"id": row[0], "revision": row[3], "state": row[4], "scenario": SCENARIO,
                "feedback": json.loads(row[5]) if row[5] else None, "history": json.loads(row[6])}

    @app.post(PREFIX + "/teach")
    def start_teach(request: Request):
        limit_requests()
        learner = learner_id(request)
        with closing(connect()) as db, db:
            db.execute("INSERT OR IGNORE INTO dojo_sessions (id,learner,version) VALUES (?,?,?)",
                       (uuid4().hex, learner, POLICY))
            return session_view(db.execute("SELECT * FROM dojo_sessions WHERE learner=? AND version=?",
                                          (learner, POLICY)).fetchone())

    def explain(learner, identifier, body):
        with closing(connect()) as db:
            row = owned(db, "dojo_sessions", identifier, learner)
        if body.revision != row[3] or row[4] == "ready":
            raise HTTPException(409, "Reload the teaching session.")
        feedback = rubric(body.explanation, correction_passes(body.source))
        history = json.loads(row[6])
        # Approved cards constrain the optional provider to safe variants. No learner text is sent.
        available = [card for card in CARDS[feedback["gap"]] if card not in [entry["question"] for entry in history]]
        if not available:
            endings = {
                "boundary": "Use a smaller list of two items to explain its first and last positions.",
                "cause": "Trace the final pass using a one-item list.",
                "correction": "Check an empty input and a single-item input before sending your revision.",
                "transfer": "One final check: how many lines does a safe loop print for a list with no items?",
            }
            available = [endings[feedback["gap"]]]
        feedback["question"], feedback["mode"] = choose_explanation(feedback["gap"], False, available)
        if feedback["question"] in [entry["question"] for entry in history]:
            feedback["question"] = "Revise the missing evidence shown in the rubric."
        if len(history) >= 6:
            history = history[-5:]
        history.append({"question": feedback["question"], "explanation": body.explanation})
        with closing(connect()) as db, db:
            state = "followup" if feedback["readyForFollowup"] else "clarification"
            updated = db.execute(
                """UPDATE dojo_sessions SET revision=revision+1,state=?,evidence=?,history=?
                   WHERE id=? AND learner=? AND revision=?""",
                (state, json.dumps(feedback), json.dumps(history), identifier, learner, body.revision),
            )
            if updated.rowcount != 1:
                raise HTTPException(409, "Reload the teaching session.")
            return session_view(owned(db, "dojo_sessions", identifier, learner))

    @app.post(PREFIX + "/teach/{identifier}")
    async def respond(identifier: str, request: Request):
        body = await read_body(request, Teaching)
        return await run_in_threadpool(explain, learner_id(request), identifier, body)

    def record_followup(learner, identifier, body):
        with closing(connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            row = owned(db, "dojo_sessions", identifier, learner)
            if row[3] != body.revision or row[4] != "followup":
                raise HTTPException(409, "Open the current follow-up first.")
            history = json.loads(row[6])
            history[-1]["answer"] = body.count
            state = "ready" if body.count == 0 else "clarification"
            db.execute("UPDATE dojo_sessions SET revision=revision+1,state=?,history=? WHERE id=?",
                       (state, json.dumps(history), identifier))
            if state == "ready":
                award(db, learner, "mentor")
            return session_view(owned(db, "dojo_sessions", identifier, learner))

    @app.post(PREFIX + "/teach/{identifier}/followup")
    async def followup(identifier: str, request: Request):
        body = await read_body(request, Followup)
        return await run_in_threadpool(record_followup, learner_id(request), identifier, body)

    @app.post(PREFIX + "/assessment")
    def open_assessment(request: Request):
        limit_requests()
        learner = learner_id(request)
        if not progress_for(learner)["lessonComplete"]:
            raise HTTPException(409, "Pass the Temple checks and Workshop practice first.")
        with closing(connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            session = db.execute("SELECT id,state FROM dojo_sessions WHERE learner=? AND version=?", (learner, POLICY)).fetchone()
            if session is None or session[1] != "ready":
                raise HTTPException(409, "Complete Sora’s teaching and follow-up first.")
            if db.execute("SELECT 1 FROM mastery_records WHERE learner=? AND version=?", (learner, POLICY)).fetchone():
                raise HTTPException(409, "This assessment version is already verified.")
            rows = db.execute(
                "SELECT id,variant,outcome FROM mastery_attempts WHERE learner=? AND version=? ORDER BY created,rowid",
                (learner, POLICY),
            ).fetchall()
            active = next((row for row in rows if row[2] is None), None)
            if active:
                return {"id": active[0], **problem(active[1])}
            variant = tuple(VARIANTS)[len(rows) % len(VARIANTS)]
            identifier = uuid4().hex
            db.execute("INSERT INTO mastery_attempts VALUES (?,?,?,?,?,NULL,?)",
                       (identifier, learner, session[0], POLICY, variant, int(time.time())))
            return {"id": identifier, **problem(variant)}

    def grade(learner, identifier, body):
        with closing(connect()) as db:
            row = owned(db, "mastery_attempts", identifier, learner)
        if row[5]:
            return json.loads(row[5])
        passed, _ = score_task(row[4], body.source)
        conceptual = (body.boundary == len(VARIANTS[row[4]][2])
                      and explains_boundary(body.reason))
        verified = passed == len(FIXTURES) and conceptual
        outcome = {"verified": verified, "codePassed": passed == len(FIXTURES), "boundaryPassed": conceptual,
                   "version": POLICY, "feedback": "Verified for this assessment." if verified else
                   "Review which indices exist for short lists and why the final valid index is before the length."}
        with closing(connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            row = owned(db, "mastery_attempts", identifier, learner)
            if row[5]:
                return json.loads(row[5])
            db.execute("UPDATE mastery_attempts SET outcome=? WHERE id=?", (json.dumps(outcome), identifier))
            if verified:
                db.execute("INSERT OR IGNORE INTO mastery_records VALUES (?,?,?,?,?)",
                           (learner, "python-lists", POLICY, identifier, int(time.time())))
                award(db, learner, "verified")
        return outcome

    @app.post(PREFIX + "/assessment/{identifier}")
    async def assessment(identifier: str, request: Request):
        body = await read_body(request, Assessment)
        return await run_in_threadpool(grade, learner_id(request), identifier, body)

    @app.get(PREFIX + "/world")
    def world(request: Request):
        learner = learner_id(request)
        progress = progress_for(learner)
        with closing(connect()) as db:
            verified = db.execute(
                "SELECT verified_at,version FROM mastery_records WHERE learner=? AND version=?", (learner, POLICY)
            ).fetchone()
            dojo = db.execute("SELECT state FROM dojo_sessions WHERE learner=? AND version=?", (learner, POLICY)).fetchone()
            reward_rows = db.execute("SELECT event,xp FROM reward_events WHERE learner=? AND version=?", (learner, POLICY)).fetchall()
            last = db.execute("SELECT outcome FROM mastery_attempts WHERE learner=? AND version=? AND outcome IS NOT NULL ORDER BY created DESC,rowid DESC LIMIT 1",
                              (learner, POLICY)).fetchone()
        awards = [{"id": event, "xp": xp} for event, xp in reward_rows]
        taught = dojo is not None and dojo[0] == "ready"
        failed = verified is None and last and not json.loads(last[0])["verified"]
        graph = []
        for identifier, name, dependencies in NODES:
            status = ("verified" if verified else "review recommended" if failed and identifier == "boundaries"
                      else "practiced" if progress["practicePassed"] else "learning" if progress["checks"] else "available")
            graph.append({"id": identifier, "name": name, "dependsOn": dependencies, "state": status})
        return {"verified": verified is not None, "verifiedAt": verified[0] if verified else None,
                "version": POLICY, "teachingReady": taught, "progress": progress, "graph": graph,
                "awards": awards, "xp": sum(row[1] for row in reward_rows),
                "recommendation": "Try the Battle Arena." if verified else "Review loop boundaries and try a fresh assessment." if failed
                else "Earn portable practice and lesson evidence." if not progress["lessonComplete"]
                else "Take the independent assessment." if taught else "Explain the boundary to Sora."}

    @app.get(PREFIX + "/arena")
    def arena(request: Request):
        learner = learner_id(request)
        with closing(connect()) as db:
            rows = db.execute("SELECT * FROM arena_entries WHERE learner=? AND version=?", (learner, POLICY)).fetchall()
        return {"now": int(time.time()), "challenges": [problem(key, arena=True) for key in CHALLENGES],
                "entries": [entry_view(row) for row in rows]}

    def entry_view(row):
        return {"id": row[0], "challenge": row[2], "started": row[5], "deadline": row[6],
                "score": row[8], "submitted": row[7], "total": len(FIXTURES)}

    @app.post(PREFIX + "/arena/{challenge}/register")
    def register(challenge: str, request: Request):
        limit_requests()
        learner = learner_id(request)
        if challenge not in CHALLENGES:
            raise HTTPException(404, "Challenge not found.")
        now = int(time.time())
        identifier = uuid4().hex
        with closing(connect()) as db, db:
            db.execute("INSERT OR IGNORE INTO arena_entries (id,learner,challenge,version,pseudonym,started,deadline) VALUES (?,?,?,?,?,?,?)",
                       (identifier, learner, challenge, POLICY, "Coder-" + identifier[:8], now, now + DURATION))
            return entry_view(db.execute("SELECT * FROM arena_entries WHERE learner=? AND challenge=? AND version=?",
                                         (learner, challenge, POLICY)).fetchone())

    def arena_code(learner, identifier, source, submit, received):
        with closing(connect()) as db:
            entry = owned(db, "arena_entries", identifier, learner)
        if entry[7] is not None:
            if submit:
                return entry_view(entry)
            raise HTTPException(409, "This entry has already been submitted.")
        if received >= entry[6]:
            raise HTTPException(409, "The server deadline has passed.")
        if not submit:
            return run_public(entry[2], source)
        cases, _ = score_task(entry[2], source, arena=True)
        with closing(connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            entry = owned(db, "arena_entries", identifier, learner)
            if entry[7] is None:
                db.execute("UPDATE arena_entries SET submitted=?,cases=? WHERE id=?", (received, cases, identifier))
                award(db, learner, "arena")
            return entry_view(owned(db, "arena_entries", identifier, learner))

    @app.post(PREFIX + "/arena-entry/{identifier}/{action}")
    async def submit_arena(identifier: str, action: str, request: Request):
        if action not in ("run", "submit"):
            raise HTTPException(404, "Arena action not found.")
        body = await read_body(request, Code)
        return await run_in_threadpool(arena_code, learner_id(request), identifier, body.source,
                                       action == "submit", int(time.time()))

    @app.get(PREFIX + "/arena/{challenge}/leaderboard")
    def leaderboard(challenge: str):
        limit_requests()
        if challenge not in CHALLENGES:
            raise HTTPException(404, "Challenge not found.")
        with closing(connect()) as db:
            rows = db.execute("""SELECT pseudonym,cases,submitted,submitted-started FROM arena_entries
                WHERE challenge=? AND version=? AND submitted IS NOT NULL
                ORDER BY cases DESC, submitted-started ASC, submitted ASC, id ASC LIMIT 50""",
                (challenge, POLICY)).fetchall()
        return [{"rank": rank, "name": name, "score": score, "submitted": submitted, "duration": duration}
                for rank, (name, score, submitted, duration) in enumerate(rows, 1)]
