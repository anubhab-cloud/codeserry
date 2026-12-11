# Build status

**2026-12-11 · Stage 0 complete and approved**

Reviewed all 16 tracked files at [`dd513f7` on `main`](https://github.com/anubhab-cloud/codeserry/tree/dd513f7454e2986d3d24ca65c10ff50387d458ed), including the root instructions, all of `docs/`, and the asset-audit, campus-build and quality-review skills. `git ls-tree -rl HEAD`, `git ls-files --stage` and the checkout inventory showed documentation only. There are zero supplied models, texture files, reference images, app modules, dependency manifests, tests or submodule entries. The separately referenced pitch deck was outside the checkout.

| Item | Status | Evidence |
|---|---|---|
| Repository and asset audit | Complete | All tracked files reviewed. [Asset register](ASSET_REGISTER.csv) records five external candidates and 18 missing deliverables. |
| Campus theme and placement | Proposed | Baseline from [Campus design](CAMPUS_DESIGN.md), with proposed route and clearance checks below. |
| App scaffold, world and gameplay | Not started | Stage 1 foundation approved. Later stages retain their gates. |
| Backend, AI, runtime tests and deployment | Not started | [Architecture](../ARCHITECTURE.md), [roadmap](ROADMAP.md) and [test plan](TEST_PLAN.md). |

## Asset and component findings

| Campus use | Proposed reuse or acquisition |
|---|---|
| South arrival | Quaternius's low-poly Torii Gate is the first candidate. Match the vermilion palette and validate the opening against the path, player and camera. [Item listing](https://poly.pizza/m/7SyXZ62xR5) |
| Gardens and riverbanks | Test a small selection of rocks and foliage from Kenney Nature Kit. Source or author a consistent Sakura silhouette and bamboo module. Use one foliage style across the campus. [Pack listing](https://kenney.nl/assets/nature-kit) |
| Player, guide and AI student | Evaluate one Quaternius humanoid for shared proportions and rig. Check the bundled locomotion before evaluating the separate Universal Animation Library as a fallback. Export idle and walk in place so the controller owns movement. [Character pack](https://quaternius.com/packs/ultimatemodularcharacters.html) · [Animation pack](https://quaternius.itch.io/universal-animation-library) |
| Lighting | Start with warm directional light and ambient fill. Evaluate a low-resolution version of Poly Haven's Lonely Road Afternoon for environment lighting if profiling leaves room. [HDRI listing](https://polyhaven.com/a/lonely_road_afternoon) · [License](https://polyhaven.com/license) |
| Campus identity | Author the pagoda, timber workshop, dojo, open arena and Knowledge Core as a family. Build one bridge module for both crossings, one path system, and shared lanterns, signs and roof/timber details. |
| Code and UI | The checkout has no components to reuse. Use app-owned district configuration, a shared model wrapper and a shared entrance interaction. Evaluate Drei's `useGLTF` for loading, Radix Dialog for focus and Escape handling, and Lucide for HUD icons. [Drei](https://drei.docs.pmnd.rs/loaders/gltf-use-gltf) · [Radix](https://www.radix-ui.com/primitives/docs/components/dialog) · [Lucide](https://lucide.dev/guide/react) |

The five external listings publish CC0 at item or pack level. Candidate approval still requires matching the acquired file to its published source and included license. The register leaves local paths, hashes, measured bounds, scale, orientation and verified clip names blank. No asset files were downloaded. Visual fit, mesh and material complexity, pivots, texture sizes and animation compatibility remain untested.

## Proposed campus blockout

Keep the documented 120 × 120 unit baseline with X east, Y up and negative Z north. Use 1 unit ≈ 1 metre as a blockout assumption. Reserve 3–5 units for main paths, a 9–12 unit plaza radius and 12–20 units for initial landmark footprints. Refine these against model bounds and a player proxy.

| Destination | Centre (X, Z) | Route and entrance |
|---|---|---|
| Spawn and Torii | (0, 52) and (0, 43) | Straight north through the gate. Preserve the plaza sightline. |
| Knowledge Plaza | (0, 0) | Four district branches with clear circulation around the Core. |
| Learn · Knowledge Temple | (-32, -32) | West branch via bridge A near (-20, -18). Face the entrance toward the arriving path. |
| Practice · Innovation Workshop | (32, -32) | East branch via bridge B near (20, -18). Place the teal terminal beside the arrival. |
| Teach · Mentor Dojo | (-32, 26) | Southwest branch. Face inward and make the dojo entrance visible from the plaza. |
| Compete · Battle Arena | (32, 26) | Southeast branch. Keep an open approach to the entry and scoreboard. |

Keep the river near Z = -18. Set entrance and arrival anchors from model bounds and keep them outside walls, bridge ramps and collider edges. Keep foliage and signposts out of travel lanes and reserve the mountain skyline for the outer perimeter. Start the elevated follow camera at roughly 45° pitch downward and 45° yaw. Check the spawn framing, approach sightlines, bridge and doorway clearance, and portrait occlusion before fixing camera distance or zoom limits.

Use flat-shaded low-poly forms, shared matte timber and sandstone, and warm afternoon light. Distinguish landmarks by silhouette and sign text as well as accent color. Reserve gold for the temple, teal for the workshop, purple for the dojo, amber for the arena and cyan for the Core. Keep emissive details local to learning interactions. Review each candidate beside the same material swatches and from the intended camera height before committing to a visual family.

## Implementation plan after approval

| Stage | Scope and expected locations | Acceptance evidence |
|---|---|---|
| 1 · Foundation | Scaffold strict TypeScript, Vite, React, Three.js, R3F and Drei in the proposed `apps/web/` boundary. Verify compatible package versions, commit the lockfile and establish loading, error and accessible direct-navigation foundations. Define typed district and asset contracts in `src/world/config/` and `src/world/assets/`. | Clean install from lockfile, strict typecheck and production build. Exercise loading and error states. [R3F compatibility reference](https://r3f.docs.pmnd.rs/getting-started/installation) |
| 2 · Blockout | Create terrain, paths, plaza, river, both bridges and labelled landmark placeholders under `apps/web/src/world/`. Use deterministic placements and rough collider and player dimensions. | Capture spawn, plaza, bridge approaches and district entries, including mobile portrait. Trace all four paths and review footprint, sightlines and clearance. Obtain map and scale approval. |
| 3 · Gameplay | Implement shared keyboard and touch input, a delta-time movement controller, simple colliders, camera follow and occlusion handling, consistent entrance radii and spawn reset. Keep frame transforms outside React state. Evaluate Rapier only if collision needs warrant it. | Traverse all routes on keyboard and touch. Check bridge edges, blocked crossings, wall penetration, fall recovery, focus and blur behavior. |
| 4 · Art | Fit approved GLBs. Record original and runtime file evidence, including provenance, rights, hashes, bounds, ground pivot, Y-up orientation, materials, textures, rig and clips. Keep colliders separate. Instance repeated props, limit texture and shadow costs, and load and dispose district content as needed. | Compare the same Stage 2 views with final materials. Record device, browser, resolution, load time and frame time/FPS at spawn and the busiest district. Targets remain 30 FPS on representative mid-range mobile and 60 FPS desktop. |
| 5 · UI and interactions | Build HUD, minimap, entrance prompts, accessible direct district selection, reduced-motion settings and transitions under `src/ui/` and `src/world/interactions/`. | Verify WASD/arrows, E/tap, M, Escape and touch controls. Check keyboard and screen-reader access, focus behavior, paused movement while dialogs are open, reduced motion and return-position restoration. |

Stages 6–8 remain as defined in the [roadmap](ROADMAP.md). District IDs and routes should support that later work, with persisted progress owned by the server and execution isolated from the API.

## Stage 0 checks and approval

- Reviewed repository and checkout inventories and confirmed the absence of runtime files. Validated the CSV schema, unique IDs, source fields and empty file-specific metadata, and ran `git diff --check`.
- No application build, gameplay tests, screenshots, load-time measurements or FPS readings exist at this stage. Geometry, bridge slope, camera framing and style matching are pending blockout or asset inspection.
- The team approved the Neo-Japanese Knowledge Campus, a provisional 120 × 120 unit footprint, greybox-first development, custom district landmarks with selective CC0 reuse, a shared humanoid rig for player and NPCs, and desktop and mobile compatibility. Exact model choices, final scale and camera depend on the later checks.
