# CODYSSEY

**Explore. Learn. Build. Master.**

An AI-powered 3D educational universe by ExecuteOrExit (Team 0014), CMRIT CodeRush 2.0. Students learn, practice, teach AI and compete in a living Neo-Japanese campus. The distinctive feature is reverse teaching with independent mastery verification, not just XP or passing tests.

**Ready for a controlled local demonstration.** Walk through the first-person campus or open **Controls and learning activities** to use the four academic activities directly. Use WASD or the touch joystick to move, E to interact, V for third person and M for the map. Drag to look on touch or when pointer capture is unavailable. [Controls](docs/CONTROL_SPECIFICATION.md) · [Final audit](docs/FINAL_AUDIT.md) · [Known limitations](docs/KNOWN_LIMITATIONS.md)

## Run the Python learning cycle

Use Python 3.13 and an activated virtual environment. Start the learning API from the repository root in a second terminal.

```sh
cd services/api
python -m pip install --require-hashes -r requirements.txt
python -m uvicorn learning.main:app --host 127.0.0.1 --port 8006 --no-proxy-headers --no-access-log
```

Talk to Sensei in Knowledge Temple and pass the Python indexing checks. At Innovation Workshop, run Kaito’s starter, request a hint and submit a portable correction. Teach Sora at Mentor Dojo, then take the independent assessment to activate the Knowledge Core. Visit Ren in Battle Arena for timed coding and debugging challenges and their leaderboards. The loopback API stores progress in SQLite and evaluates a bounded subset of Python list operations.

[Stage 7 walkthrough](docs/DEMO_FLOW.md) · [Assessment policy](docs/MASTERY_ENGINE.md) · [Arena rules](docs/COMPETITION_ENGINE.md)

The built-in coach works without credentials. Set `OPENAI_API_KEY` and `CODYSSEY_COACH_MODEL` in the API process environment to enable optional selection from approved teaching cards. The provider receives only the curated cards and their question identifier.

SQLite initializes automatically. The server [environment example](services/api/.env.example) lists the optional local database path and model settings. Run `python -m pytest -q` from `services/api`. See the [deployment guide](docs/DEPLOYMENT_GUIDE.md) for production-bundle preview, health checks, backup and public release gates.

## Run the campus preview

Use Node.js 24 or 26 with npm.

```sh
cd apps/web
npm ci
npm run dev
```

Open the URL printed by Vite. The browser requires WebGL 2. To change the default graphics preset, create `.env.local` from [the example](apps/web/.env.example) and set `VITE_DEFAULT_GRAPHICS` to `low`, `balanced` or `high`. Vite exposes `VITE_` values to the browser. Keep credentials outside those variables.

Run the web checks from `apps/web/`. For the full browser suite, start the local learning API and set `CODYSSEY_TEST_LEARNING=1` in the browser test terminal.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run build` includes strict TypeScript checking. `npm run preview` serves the production bundle for manual checks. The browser suite starts and stops its own preview. To use an installed Chrome browser, set `PLAYWRIGHT_CHANNEL=chrome` in your shell before running it.

[First-person entrance](docs/evidence/stage-8-torii.png) · [Teaching evidence](docs/evidence/stage-7-followup.png) · [Verified mastery](docs/evidence/stage-7-mastery.png) · [Mobile gameplay](docs/evidence/stage-8-touch.png)

## Frontend structure

```text
apps/web/
  src/
    app/                 App shell, styles and render boundary
    config/              Public environment defaults
    state/               Zustand camera target and quality state
    ui/hud/              Graphics control
    ui/minimap/          Campus overview and camera target selector
    world/
      scene/             WebGL viewport and renderer lifecycle
      config/            Typed campus, connections and graphics settings
      terrain/           Terrain, river, routes and surface profiles
      districts/         Building, entrance and district definitions
      greybox/           Torii, plaza, roofs and wayfinding forms
      assets/            Asset types, manifest, variants and model loader
      player/            Initial spawn transform
      camera/            Campus inspection framing
      interactions/      Config-driven camera targets
      effects/           Lighting, shadow and fog configuration
  public/assets/         Buildings, characters, vegetation, environment, textures and animations
  tests/                 Vitest unit tests and Playwright browser smoke tests
```

See the [asset pipeline guide](apps/web/ASSETS.md) for file approval, credits and model conventions. The exact installed versions are in [package.json](apps/web/package.json) and [the lockfile](apps/web/package-lock.json).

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
| [ASSET_REGISTER.csv](docs/ASSET_REGISTER.csv) | Asset candidates, evidence and gaps |

## Architecture

React and React Three Fiber render the campus. FastAPI owns academic outcomes, runs the bounded list interpreter, and writes demo progress to SQLite. Monaco, interiors, and learning workspaces load only when needed. [Architecture](ARCHITECTURE.md) · [Asset attribution](docs/THIRD_PARTY_NOTICES.md) · [CI](.github/workflows/web.yml)

## Project principles
Asset-first design; coherent world; accessible direct navigation; mobile compatibility; no untrusted code on the API host; no secrets in git; no invented test results or assets. Source pitch: CODYSSEY CodeRush 2.0, slides 1–8 (provided to the team separately).
