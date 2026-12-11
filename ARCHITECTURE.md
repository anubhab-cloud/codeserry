# CODYSSEY architecture

## Stack and repository boundaries
Stage 1 uses Vite, React, strict TypeScript, Three.js, R3F, Drei, Zustand and Lucide. See the [locked frontend stack](apps/web/package.json). Later stages may use Rapier for collision after profiling and Monaco for the desktop editor with an accessible mobile fallback. Proposed services use Python/FastAPI, PostgreSQL, Pytest, AST analysis, an LLM adapter behind the pedagogy policy and an isolated runner separate from the API process.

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

Stage 6.5 exploration uses a fixed-step kinematic controller and a derived perspective camera. The orthographic camera is available for inspection. [Gameplay](docs/GAMEPLAY_ARCHITECTURE.md) · [Physics](docs/PHYSICS_SYSTEM.md) · [Camera](docs/CAMERA_SYSTEM.md) · [Controls](docs/CONTROL_SPECIFICATION.md)
World coordinates use X/Z ground, Y up, north = negative Z. Define District {id, position, rotation, bounds, entrance, interactionRadius, assetId, route, accent}. Asset {id, source, localPath, license, scale, orientation, clips, status}. Player input adapter handles keyboard/touch; controller owns movement; camera reads player transform. Use delta time, clamp frame spikes, reset keys on blur. Keep per-frame transforms outside React state; update HUD only when necessary. Load interiors on demand and restore position on return. Use simplified colliders, instancing, texture budgets and disposal.

## Data and API

The interaction prototype loads one world scene at a time. The campus controller selects nearby actions from district configuration, remembers the exterior location, and swaps to the lazy-loaded district room after the module is available. HTML activity dialogs pause locomotion and restore viewport focus on close. The versioned local exploration record is separate from academic data.
The Stage 7 API uses versioned Dojo sessions, mastery attempts, verification records, Arena entries and one-time rewards. It reuses the existing learning service and adds SQLite tables through an additive migration. Lazy-loaded features sit in the existing NPC dialogs. The 3D campus reads the server’s academic snapshot through a small client store. API ownership uses a pseudonymous local learner header. Production authentication and PostgreSQL remain future deployment work. [API contracts](docs/API_CONTRACTS.md) · [Database schema](docs/DATABASE_SCHEMA.md)

## AI and code execution

Stage 6 uses a loopback FastAPI service and versioned SQLite progress. It parses bounded Python source into an AST and interprets a closed set of list, indexing, iteration and output operations. There is no general-purpose execution endpoint. Submission evaluates hidden fixtures on the server and returns only the aggregate outcome. Hints are selected from reviewed cards using static and runtime evidence. The optional Responses provider may select a reviewed teaching card and has no authority over grades, hints, execution or mastery.
Student submission → bounded event log → static AST + isolated runtime evidence → misconception hypothesis → deterministic policy selects permitted hint tier → model generates guided question → validate response → student retry. Treat model input/output as untrusted; never let it grant mastery or execute commands. Keep hidden tests and solutions server-side; do not include them in public prompts. Runner must enforce no network, non-root, resource limits, wall timeout, read-only filesystem except ephemeral workspace, output cap, and no credentials or host mounts. Container alone is not a sufficient security boundary; use stronger isolation or disable remote arbitrary execution until reviewed. Run Pytest only inside isolated worker. Avoid recording unnecessary personal information.

## Testing and deployment
CI installs locked dependencies, checks the frontend, tests the local API and database, and runs the browser journey against an isolated SQLite file. The demo API enforces its loopback mode. The web shell exposes activities even if the 3D view cannot load. [Deployment and recovery](docs/DEPLOYMENT_GUIDE.md) · [Security audit](docs/SECURITY_AUDIT.md)
