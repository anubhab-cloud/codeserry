# Deployment and recovery

## Verified configuration

The full educational journey runs in a local closed demo. Serve web and API on the same origin through the included Vite development or preview proxy. The browser uses the relative path `/api/learning`. The proxy’s backend port is controlled by `CODYSSEY_LOCAL_API_PORT` and its upstream host is fixed to loopback.

Use Python 3.13 and Node 24. On Windows activate the virtual environment from `services/api/.venv/Scripts`. On POSIX use `.venv/bin/activate`.

```sh
cd services/api
python -m venv .venv
# Activate .venv in this terminal.
python -m pip install --require-hashes -r requirements.txt
python -m uvicorn learning.main:app --host 127.0.0.1 --port 8006 --no-proxy-headers --no-access-log
```

In a second terminal from the repository root:

```sh
cd apps/web
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 5180
```

Open `http://127.0.0.1:5180/`. Check `/api/learning/health` through the same origin before presenting. Use a fresh browser profile if you want to demonstrate every prerequisite. Browser tests can run against a separate temporary SQLite database and port.

| Variable | Value |
| --- | --- |
| `CODYSSEY_API_MODE` | `local-demo` is the only supported mode |
| `CODYSSEY_LEARNING_DB` | Optional path to a SQLite file under a writable, private directory |
| `CODYSSEY_LOCAL_API_PORT` | Port of the local API upstream for Vite, default 8006 |
| `VITE_DEFAULT_GRAPHICS` | Public default quality, `low`, `balanced` or `high` |
| `OPENAI_API_KEY`, `CODYSSEY_COACH_MODEL` | Optional server-only credential and approved model. Leave unset for the deterministic demo |

## Public hosting gate

A static host can serve the web build directory and its generated Vite licence file over HTTPS. A static-only build has no educational API and should be labelled as a campus preview. No hosted environment, paid service or automatic production workflow is configured.

Before publishing a full app, add a same-origin HTTPS ingress for an authenticated FastAPI build, short-lived identity-bound sessions, an explicit allowed-origin policy, managed PostgreSQL with migrations, and distributed abuse controls. Keep arbitrary execution disabled until a separately isolated service is reviewed. Decide production database access and retention, proxy forwarding trust, readiness checks, request body limits, rate limits, timeouts, and sensitive-data redaction. Use secret storage and serve frontend assets from versioned static storage. Validate a staging smoke journey over HTTPS before opening access.

## Recovery

SQLite initializes additively on first connection. For a demo backup, stop the local API cleanly and copy the database to an access-controlled backup path, or use the SQLite online backup API. Restore into a new path. Run health plus a separate smoke journey against the restored copy before switching `CODYSSEY_LEARNING_DB`. Preserve the prior database for rollback. Do not manually merge assessment or Arena tables.

If browser requests fail, check same-origin health and the local Python log first. Structured events report the route template, response code and duration, along with storage and provider fallback. Keep request bodies, learner identifiers and credentials out of application logs. Use the controlled coach without a model key if external networking is unavailable.
