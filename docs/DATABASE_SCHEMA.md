# Learning database

The loopback service uses SQLite. The additive [Stage 7 migration](../services/api/learning/advancement_schema.sql) creates tables and indexes alongside the existing Stage 6 records on first use. Reapplying the script preserves existing rows.

| Table | Ownership and persistence |
| --- | --- |
| dojo_sessions | One session per learner and policy version. Stores revision, state, provisional evidence and recent teaching exchanges. |
| mastery_attempts | References a Dojo session. Stores variant and outcome. A partial unique index permits one pending attempt per learner and policy. |
| mastery_records | One verified learner/topic/version with the successful attempt reference and server timestamp. |
| arena_entries | One learner/challenge/version entry with alias, deadline, submission time and score. |
| reward_events | One learner/event/version award. |

SQLite write transactions enforce assessment issuance, finalized outcomes and reward integrity. Tests create a fresh separate SQLite file and exercise ownership and persistence. This checkout has no PostgreSQL migrations or account-authentication service. The database is intended for the local demo. Treat the database as learner data because it contains submitted explanations.
