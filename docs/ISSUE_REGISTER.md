# Stage 8 issue register

| Priority | Finding | Evidence | Disposition |
| --- | --- | --- | --- |
| P0 | Learner identity has no account verification, expiration or revocation | `learner_id` accepts a UUID from the browser in [main.py](../services/api/learning/main.py). Ownership is enforced against that UUID in [advancement.py](../services/api/learning/advancement.py) | Public release blocked. Local startup and transport guards added. Use authenticated provider identities before public exposure |
| P0 | No production storage or hosting target | [SQLite schema](DATABASE_SCHEMA.md) and [deployment guide](DEPLOYMENT_GUIDE.md) | Public release blocked. Add managed DB migration, access policy and validated backup restoration |
| P0 | General-purpose execution isolation is absent | [Evaluator](../services/api/learning/evaluator.py) only interprets a fixed AST subset | Arbitrary execution stays disabled. Use reviewed isolated infrastructure if the scope expands |
| P0 | The public source exposes fixture definitions and the rubric is heuristic | [Assessment definitions](../services/api/learning/assessment.py) and [mastery policy](MASTERY_ENGINE.md) | Local formative mastery only. Before scored public use, maintain server-only test data and improve assessment integrity |
| P1 | Graphic failure stranded learners | [Application shell](../apps/web/src/app/App.tsx) previously exposed activities in the viewport only | Resolved through keyboard-openable learning links outside the 3D error boundary |
| P1 | Quality changes could reset progress through the current room and focus | Graphics preset previously keyed the viewport boundary | Resolved by applying quality settings in place. Context antialiasing takes effect on reload |
| P1 | Draft loss during reload and missing Arena retry | [Arena](../apps/web/src/features/learning/ArenaActivity.tsx) and [Dojo](../apps/web/src/features/learning/ReverseClassroom.tsx) | Source drafts now resume in the same tab. The Arena has a retry affordance |
| P1 | Dependencies had known advisories | Initial Python audit flagged Starlette and Pytest | Updated and locked. Final audit results are listed in the security report |
| P1 | Keyboard Escape failed while a map control held focus | [Application keyboard handler](../apps/web/src/app/App.tsx) | Resolved and covered by Chrome |
| P1 | First arrival could briefly show an empty room while its chunk mounted | Initial Temple capture and the two-stage loading path in [WorldViewport](../apps/web/src/world/scene/WorldViewport.tsx) | Wait for the district render commit before clearing the loading state |
| P1 | Device performance coverage is incomplete | [Performance report](PERFORMANCE_REPORT.md) | Physical phone and GPU acceptance remain open |
| P2 | Prototype room scale and materials have limited final art coverage | [Asset register](ASSET_REGISTER.csv) and visible evidence in the release report | Keep the existing art composition. Replace assets after measured scale, licence and performance review |
| P2 | Three expected historical design documents were absent | `PEDAGOGICAL_HARNESS.md`, `MISCONCEPTION_TAXONOMY.md`, `EXECUTION_SECURITY.md` | Use the existing AI architecture, assessment rubric and Stage 8 security report as references |
| P3 | More subjects, animated humanoid assets and advanced competition modes | [Roadmap](ROADMAP.md) | Deferred to preserve the one-topic release |
