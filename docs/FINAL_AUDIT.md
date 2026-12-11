# CODYSSEY Stage 8 final audit

**Release decision for 2026-12-11 — ready for a controlled hackathon demonstration only.** The localhost educational journey works with an actual SQLite database and bounded Python evaluator. A public multi-user release remains blocked by production identity, storage and abuse controls. General-purpose code execution is disabled.

| Area | Evidence and result |
| --- | --- |
| Previous stages | [Feature matrix](FEATURE_MATRIX.md) traces asset audit, Vite foundation, greybox, gameplay, art, interactions, Stage 6 learning, Stage 6.5 physics, Stage 7 mastery and Stage 8 readiness. |
| Defects fixed | Activities inaccessible during WebGL failure, map Escape with focused controls, graphics switching that reset the active room, Arena draft loss after reload, missing Arena retry, incomplete transport limits and stale Python dependencies. [Issue register](ISSUE_REGISTER.md) |
| Security | Loopback demo guard, body limits for submitted forms, request budget, no-store responses, ownership checks, validated coaching and deterministic server decisions. Dependency and historical credential scan results are in the [security audit](SECURITY_AUDIT.md). |
| Verification | Lint, strict TypeScript, production build, 14 frontend tests, 26 backend and SQLite tests and 14 Chrome scenarios passed locally. The Node and Python advisory tools reported no known findings on the final locks. [Build status](BUILD_STATUS.md) |
| First-person and mobile | Eye-level walkthrough, pointer lock, drag camera, touch joystick, district return, and keyboard-only access to real learning. The complete learning run uses direct campus navigation. The natural-walking rehearsal on presentation hardware remains open. |
| Accessibility | Evidence covers labels and keyboard interaction in selected flows, focus return, reduced motion and WebGL-independent education. A full assistive-technology and contrast audit remains open. |
| Deployment | [Local setup and hosted prerequisites](DEPLOYMENT_GUIDE.md). The verified local URL is `http://127.0.0.1:5180/`. There is no verified public deployment. |
| Performance | [Measurements, methodology and limits](PERFORMANCE_REPORT.md). Exterior rendering improved in the software-rendered sample. Hardware targets remain open. |
| Hand-off | [Demo script](DEMO_SCRIPT.md), [judge questions](JUDGE_QA.md), [release checklist](RELEASE_CHECKLIST.md), and [known limitations](KNOWN_LIMITATIONS.md). |

`PEDAGOGICAL_HARNESS.md`, `MISCONCEPTION_TAXONOMY.md` and `EXECUTION_SECURITY.md` were absent from the baseline documentation. Their implemented behavior is covered by the [AI architecture](AI_ARCHITECTURE.md), [assessment rubric](ASSESSMENT_RUBRIC.md) and security audit. The asset directory contained six empty category markers. The [asset register](ASSET_REGISTER.csv) distinguishes procedural geometry from unimported external candidates, and the build produces [dependency notices](THIRD_PARTY_NOTICES.md).

## Visual evidence

Images come from the running application in this checkout or the preserved earlier gameplay run. Browser-generated scores use a deliberately separate test database.

| Scene | Evidence |
| --- | --- |
| First-person entrance and guide | [Torii](evidence/stage-8-torii.png) · [Hikari](evidence/stage-8-guide.png) |
| Plaza and bridge traversal | [Plaza and Core](evidence/stage-8-journey-core.png) · [West bridge at eye level](evidence/stage-65-west-bridge.png) · [North-bank walking footage](evidence/stage-65-walkthrough.webm) |
| Campus architecture and indoor views | [Temple approach](evidence/stage-8-learn-approach.png) · [Temple interior](evidence/stage-8-learn-interior.png) · [Workshop approach](evidence/stage-8-practice-approach.png) · [Workshop interior](evidence/stage-8-practice-interior.png) · [Dojo approach](evidence/stage-8-teach-approach.png) · [Dojo interior](evidence/stage-8-teach-interior.png) · [Arena](evidence/stage-8-compete-interior.png) |
| Classroom and lab | [Index visualization](evidence/stage-8-journey-classroom.png) · [Monaco, runtime error, and controlled hint](evidence/stage-8-journey-workshop-runtime.png) · [Practice pass](evidence/stage-8-journey-workshop-passed.png) |
| Sora and mastery | [Teaching](evidence/stage-8-journey-sora.png) · [Rubric and clarification](evidence/stage-8-journey-clarification.png) · [Adaptive follow-up](evidence/stage-8-journey-followup.png) · [Independent assessment](evidence/stage-8-journey-assessment.png) · [Mastery and Knowledge Tree](evidence/stage-8-journey-mastery.png) · [Achievement](evidence/stage-8-journey-achievement.png) |
| Competition evidence | [Arena workspace](evidence/stage-8-journey-arena-workspace.png) · [Scored leaderboard](evidence/stage-8-journey-leaderboard.png) |
| Accessible and mobile | [Education without WebGL](evidence/stage-8-keyboard-learning.png) · [Touch gameplay](evidence/stage-8-touch.png) · [Portrait Dojo](evidence/stage-8-mobile-dojo.png) · [Landscape Dojo](evidence/stage-8-mobile-landscape.png) |
