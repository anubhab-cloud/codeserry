# CODYSSEY

**Explore. Learn. Build. Master.**

An AI-powered 3D educational universe by ExecuteOrExit (Team 0014), CMRIT CodeRush 2.0. Students learn, practice, teach AI and compete in a living Neo-Japanese campus. The distinctive feature is reverse teaching with independent mastery verification, not just XP or passing tests.

**Status:** planning only; no application or assets implemented. All design dimensions and targets are provisional until the real models are audited.

## Start here

| Document | Purpose |
|---|---|
| [PRD.md](PRD.md) | Product requirements, scope and acceptance criteria |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Stack, modules, data and security boundaries |
| [AGENTS.md](AGENTS.md) | Shared coding-agent instructions |
| [CLAUDE.md](CLAUDE.md) | Claude Code project entry point |
| [SKILLS.md](SKILLS.md) | Required capabilities and reusable workflows |
| [CAMPUS_DESIGN.md](docs/CAMPUS_DESIGN.md) | Theme, world map, dimensions and art direction |
| [ASSET_SOURCES.md](docs/ASSET_SOURCES.md) | 3D models, UI components, licenses and import process |
| [ROADMAP.md](docs/ROADMAP.md) | Incremental delivery gates and team ownership |
| [TEST_PLAN.md](docs/TEST_PLAN.md) | Verification checklist |
| [BUILD_STATUS.md](docs/BUILD_STATUS.md) | Actual progress and open decisions |
| [ASSET_REGISTER.csv](docs/ASSET_REGISTER.csv) | Asset evidence template |

## Planned stack
React, TypeScript, Three.js, React Three Fiber, Drei, optional Rapier, Zustand, Monaco, FastAPI, PostgreSQL, isolated Python execution, AST analysis and a controlled LLM harness. Verify dependency compatibility before selecting versions.

## First instruction to Claude
Open the repository. Read CLAUDE.md and linked specifications. Perform Stage 0 asset and repository audit only. Report available models, gaps, license evidence, camera scale and proposed campus placement. Do not start the full implementation until the team approves the blockout plan.

## Project principles
Asset-first design; coherent world; accessible direct navigation; mobile compatibility; no untrusted code on the API host; no secrets in git; no invented test results or assets. Source pitch: CODYSSEY CodeRush 2.0, slides 1–8 (provided to the team separately).
