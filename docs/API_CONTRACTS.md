# Stage 7 API

All routes below are relative to `/api/learning/advancement`. The local API associates private records with the existing `X-Codyssey-Learner` UUIDv4 bearer identifier. Keep service access on loopback until production authentication is implemented. Only the public leaderboard excludes the learner header. Invalid payloads are rejected, ownership mismatches return 404, state and deadline conflicts return 409, and throttled requests return 429.

`GET /api/learning/health` checks local database access without a learner key. It returns the demo mode or a generic 503. The HTTP middleware checks the peer and origin, rate-limits learning routes, and adds `Cache-Control: no-store` for local responses.

| Method and route | Request and result |
| --- | --- |
| POST /teach | Creates or resumes the learner’s Dojo session. |
| POST /teach/{id} | Explanation, source and revision. Returns provisional evidence and a curated question. |
| POST /teach/{id}/followup | Count and revision. Returns updated session and readiness. |
| POST /assessment | Issues or resumes a variant after the prerequisite checks. |
| POST /assessment/{id} | Source, boundary and reason. Returns code and boundary outcomes and verification. |
| GET /world | Returns lesson progress, current verification, dependencies, awards and recommendation. |
| GET /arena | Lists challenge versions, server time and existing entries. |
| POST /arena/{challenge}/register | Creates or retrieves the learner’s fixed deadline entry. |
| POST /arena-entry/{id}/run | Runs source against the public example. |
| POST /arena-entry/{id}/submit | Evaluates source before the deadline and persists the first result. |
| GET /arena/{challenge}/leaderboard | Returns competition-specific ranks, aliases, scores and server timing. |

Verification flags, rank and XP are response fields owned by the service. Hidden fixtures and reference solutions stay on the server.
