# Neo-Japanese Knowledge Campus
Proposed direction: stylized low-poly, traditional Japanese architecture with subtle futuristic learning technology. Adapt to real model art style. No copied game locations/assets. Warm afternoon sun, natural materials, atmospheric depth; avoid cyberpunk overload, identical boxes, flat random scatter and oversized floating cards.

## Blueprint (provisional)
```text
                 NORTH / distant mountains
   Knowledge Temple        Innovation Workshop
           |                      |
      bridge A ~~~ river ~~~ bridge B
             \                  /
               Knowledge Plaza
             /         |        \
       Mentor Dojo     |      Battle Arena
                       |
                 Torii / Spawn
                     SOUTH
```
Ground plane ~120 × 120 units, X east, Z south. Candidate positions (X,Z): spawn (0,52), gate (0,43), plaza (0,0), Learn (-32,-32), Practice (32,-32), Teach (-32,26), Compete (32,26). River near Z=-18; path crossings at X≈±20. Use actual bounds to refine; path width ~3–5 units, plaza radius ~9–12, landmark footprints ~12–20. Assume 1 unit ~1m only after model normalization; verify clearance, bridge slope and camera. Entrances face accessible paths. Provide perimeter scenery and expansion land, not mandatory long walks. Make all routes passable and discoverable.

## Landmarks
- Spawn: vermilion Torii, stone path, lanterns, guide NPC and clear view toward plaza.
- Plaza: circular sandstone gathering space, floating Knowledge Core, subtle rings, gardens and signposts; core has state-driven illumination.
- Learn: pagoda/temple, layered roof, warm gold knowledge emblem, lesson entrance.
- Practice: timber workshop, teal technical props, holographic terminal and lab entrance.
- Teach: distinct peaceful wooden dojo, Zen garden, purple accent, AI student placement; main USP deserves strong visual prominence.
- Compete: open circular/octagonal arena, banners, seating, amber accents and leaderboard; no actual combat.

## Palette
Vermilion #B74438; Sakura #E8A9BD; Bamboo #52765A; Sandstone #D8C5A4; Timber #543E32; Knowledge cyan #67D9D4; Mentor purple #9274BA; Gold #D9AC59. Preserve material consistency; accent colors never sole indicator of meaning.

## Camera and interaction
Elevated third-person/isometric-style camera (initial pitch ~45°, yaw ~45°, adjust after tests), smooth follow and bounded zoom. WASD/arrows, E or tap for interaction, M for minimap, virtual joystick and direct district selection. Handle occlusion by camera adjustment/fade. Pause input in dialogs; allow ESC close. Label entrances and show objective without blocking scene. Distinct silhouettes and landmarks guide navigation. Ambient petals, river, flags, lanterns and NPC idle only after movement works; reduced-motion mode disables nonessential effects.

## Progression
Unexplored, available, in-progress, completed, mastered. Campus responds to server-verified progression with core energy and district lanterns. Do not lock basic navigation behind achievements. Mock progression is visibly marked and separate from real state.
