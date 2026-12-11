# Release feature matrix

Statuses describe the code and checks available in this checkout. Browser evidence is from local Chrome. Touch tests use desktop emulation. The [release issue register](ISSUE_REGISTER.md) owns remaining actions.

| Stage | Feature | Status | Implementation and evidence | Severity and follow-up |
| --- | --- | --- | --- | --- |
| 0 | Theme, footprint, asset audit | Implemented and verified | [Campus plan](CAMPUS_DESIGN.md), [register](ASSET_REGISTER.csv), asset directory inventory | P2, approve art sources before import |
| 0 | Third-party art approval | Deferred | Register candidates are absent from runtime assets | P2, measure exact files and clear licenses |
| 1 | Strict Vite and React foundation | Implemented and verified | Web manifests, Vite build, TypeScript, ESLint and unit checks | Build remains a release check |
| 1 | GLB pipeline and fallback | Partially implemented | Asset manifest and loader. Procedural fallback renders; no approved binary model exercises a successful import | P2, verify an approved model’s pivot, textures and cost |
| 1 | WebGL startup and recovery | Implemented and verified | Render boundary and Chrome WebGL failure and retry scenario | Keep regression check |
| 2 | Terrain, river, bridges and district connections | Implemented and verified | Central campus config, terrain and route profiles, traversal checks and browser views | P2, review final art clearance |
| 2 | Plaza and Core silhouette | Implemented and verified | KnowledgePlaza, server-backed ring, browser capture | P2, improve final craftsmanship |
| 3 / 6.5 | Eye-level camera, mouse capture and map | Implemented and verified | WalkingPlayer, useFreeLook and gameplay browser tests | P1, check on representative engines |
| 3 / 6.5 | Camera-relative movement, sprint, strafe, jump and crouch | Implemented and verified | Gameplay physics, unit tests and movement browser regression | P1, manual feel and fatigue check |
| 3 / 6.5 | Stair, slope, bridge and fall handling | Implemented and verified | Fixed-step traversal, terrain/clearance checks and prior stage walkthrough | P1, recheck after importing art |
| 3 / 6.5 | Third-person collision fidelity | Partially implemented | Shoulder view and statically authored profiles. Full geometry sweep untested | P1, inspect confined spaces and camera occlusion |
| 3 / 6.5 | Touch look and walking | Implemented and verified | Emulated Chrome touch drag and joystick. Physical-device performance remains open | P1, test concurrent touch, OS keyboard and rotation |
| 4 | Campus visual identity | Mock or demonstration only | Original Torii, tiered roofs, gardens, landscape and room geometry in live captures | P2, author cohesive production architecture and finishing materials |
| 4 | Shared humanoid rig and branded animation | Missing | Original procedural avatar and programmatic gait are visible. Candidate rigs have no approved runtime files | P2, verify licensed rig and exact clips |
| 5 | Four district transitions, NPCs and exit | Implemented and verified | Lazy district rooms, quest progress and browser round-trip coverage | Keep transition and focus tests |
| 5 | Quest and map navigation | Implemented and verified | Seven local exploration objectives and direct navigation outside the render requirement | P2, more inclusive walkthrough testing |
| 6 | Python list lesson, visualization and checks | Implemented and verified | Sensei flow, interactive index error and three checks in real API browser scenario | One English topic |
| 6 | Workshop debugging and portable code | Implemented and verified | Monaco, plain text, bounded evaluator, private case aggregate and API tests | General-purpose Python is disabled |
| 6 | Provider-assisted coaching | Partially implemented | Optional reviewed-card selection with mocked validation and fallback. Local scripted-coach journey runs | P1, smoke-test approved live model when available |
| 6 | Isolated arbitrary Python | Blocked | No worker, arbitrary interpreter launch or reviewed isolation | P0, keep disabled |
| 7 | Sora and conceptual rubric | Implemented and verified | Alternative expressions, contradiction rejection, adaptive dialogue and touch typing checks | P1, English evidence needs calibration |
| 7 | Fresh independent mastery | Implemented and verified | Versioned assessment and prerequisite, ownership, grading and retry tests within the demo policy | P0 public gate, harden assessment integrity |
| 7 | Knowledge Tree, XP and visual progress | Implemented and verified | API evidence and browser results for the Core and graph. District effects derive from the same server snapshot | P2, more visual milestone coverage |
| 7 | Arena registration, scoring and leaderboard | Implemented and verified | Deadline, ordering, retry, genuine code evaluation and reload tests | P0 public gate, accounts and abuse controls |
| 8 | Reopen drafts and keyboard-only activity access | Implemented and verified | Session drafts and a real lesson opened with WebGL unavailable | P1, confirm with physical phone and assistive technology |
| 8 | Versioned local database and additive migration | Implemented and verified | SQLite previous-schema preservation and fresh API tests | PostgreSQL and public backup operations are blocked |
| 8 | CI and dependency checks | Partially implemented | Workflow configured for exact installs, audits, unit/API and browser checks. Hosted job evidence is tracked in build status | Check status before distribution |
| 8 | Hosted release | Blocked | Loopback API, browser-generated learner keys, local SQLite, no pilot host | P0, resolve public gates before publishing the service |
