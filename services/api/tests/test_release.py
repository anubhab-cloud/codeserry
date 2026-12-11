import sqlite3
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from learning import main


def local_client(**options):
    return TestClient(main.app, client=("127.0.0.1", 50000), **options)


@pytest.fixture(autouse=True)
def local_database(tmp_path, monkeypatch):
    monkeypatch.setenv("CODYSSEY_LEARNING_DB", str(tmp_path / "learning.sqlite3"))
    monkeypatch.setenv("CODYSSEY_API_MODE", "local-demo")
    main.requests.clear()


def test_local_policy_and_readiness():
    with local_client() as client:
        response = client.get("/api/learning/health")
        assert response.json() == {"status": "ok", "mode": "local-demo"}
        assert response.headers["cache-control"] == "no-store"
        assert client.get("/api/learning/topic", headers={"Origin": "https://example.test"}).status_code == 403
        assert client.get("/api/learning/topic", headers={"Origin": "http://localhost:5180"}).status_code == 200
        assert client.get("/openapi.json").status_code == 404
    with TestClient(main.app, client=("192.0.2.1", 50000)) as outside:
        assert outside.get("/api/learning/health").status_code == 403


def test_unsupported_api_mode_fails_at_startup(monkeypatch):
    monkeypatch.setenv("CODYSSEY_API_MODE", "production")
    with pytest.raises(RuntimeError, match="local-demo"), local_client():
        pass


def test_progress_unavailable_has_retryable_error(monkeypatch):
    def unavailable():
        raise sqlite3.OperationalError("private path used by the test")

    monkeypatch.setattr(main, "database", unavailable)
    with local_client() as client:
        response = client.get("/api/learning/health")
        assert response.status_code == 503
        assert response.json() == {"detail": "Progress storage is temporarily unavailable."}


def test_rate_limit_includes_read_only_routes(monkeypatch):
    monkeypatch.setattr(main, "monotonic", lambda: 100)
    with local_client() as client:
        for _ in range(100):
            assert client.get("/api/learning/topic").status_code == 200
        assert client.get("/api/learning/topic").status_code == 429
        assert client.get("/api/learning/health").status_code == 200


def test_advancement_schema_preserves_stage_six_progress():
    learner = uuid4()
    # Write a Stage 6 record before the Stage 7 schema is installed.
    with main.database() as db:
        db.execute("INSERT INTO lesson_checks VALUES (?, ?, ?)", (learner.hex, main.TOPIC["version"], "first"))
    db.close()
    for _ in range(2):
        with local_client(headers={"X-Codyssey-Learner": str(learner)}) as client:
            snapshot = client.get("/api/learning/advancement/world")
            assert snapshot.status_code == 200
            assert snapshot.json()["progress"]["checks"] == ["first"]
            assert snapshot.json()["verified"] is False
