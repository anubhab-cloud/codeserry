# Proposed architecture

## Stack and repository boundaries
Prefer Vite + React + strict TypeScript for a standalone SPA unless the existing repository dictates otherwise. Three.js/R3F/Drei; optional Rapier for collision after profiling; Zustand for local world state; Monaco for desktop editor with accessible mobile fallback. Python/FastAPI, PostgreSQL, Pytest, AST analysis; LLM adapter behind pedagogy policy; isolated runner separate from API process. Lock compatible versions and commit lockfiles. No libraries installed yet.

```text
apps/web/src/
  app/                 routing and shell
  world/               scene, terrain, lighting, districts
  world/config/        campus coordinates, spawn and entrances
  world/assets/        manifest, loaders, model wrappers
  world/player/        input, locomotion, camera, collision
  world/interactions/  proximity, NPCs, district transitions
  features/            learn, practice, teach, compete, mastery
  ui/                  HUD, minimap, dialogue, accessibility
  state/               transient world state and server sync
apps/web/public/assets/ licensed runtime assets only
services/api/          FastAPI routes, schemas, auth, progress
services/runner/       isolated execution worker and tests
services/api/pedagogy/ AST evidence, hint policy, LLM adapter
packages/contracts/    shared API schemas or generated types
 tests/                integration and end-to-end checks
 docs/                 source of truth and evidence
```

## Scene contracts
World coordinates use X/Z ground, Y up, north = negative Z. Define District {id, position, rotation, bounds, entrance, interactionRadius, assetId, route, accent}. Asset {id, source, localPath, license, scale, orientation, clips, status}. Player input adapter handles keyboard/touch; controller owns movement; camera reads player transform. Use delta time, clamp frame spikes, reset keys on blur. Keep per-frame transforms outside React state; update HUD only when necessary. Load interiors on demand and restore position on return. Use simplified colliders, instancing, texture budgets and disposal.

## Data and API (proposed)
User, Topic, ExerciseVersion, Attempt, HintEvent, ExplanationAssessment, MasteryRecord, CompetitionSubmission, Asset-independent WorldProgress. Server owns identity, scoring, hint level and mastery. Proposed routes: GET /topics, POST /attempts, POST /attempts/{id}/run, POST /attempts/{id}/hint, POST /teach/assess, POST /mastery/verify, GET /progress, GET /leaderboard. Validate schemas, auth ownership, rate limits and idempotency. No real endpoints yet.

## AI and code execution
Student submission → bounded event log → static AST + isolated runtime evidence → misconception hypothesis → deterministic policy selects permitted hint tier → model generates guided question → validate response → student retry. Treat model input/output as untrusted; never let it grant mastery or execute commands. Keep hidden tests and solutions server-side; do not include them in public prompts. Runner must enforce no network, non-root, resource limits, wall timeout, read-only filesystem except ephemeral workspace, output cap, and no credentials or host mounts. Container alone is not a sufficient security boundary; use stronger isolation or disable remote arbitrary execution until reviewed. Run Pytest only inside isolated worker. Avoid recording unnecessary personal information.

## Testing and deployment
Local mock service only when clearly marked. Separate environment secrets, API origin and database migrations; CI typecheck/lint/test/build when scaffold exists. Deployment target to be decided; serve frontend static assets via CDN and backend/runner separately. Do not deploy until execution and authorization boundaries pass review.
