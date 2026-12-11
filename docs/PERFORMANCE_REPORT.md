# Stage 8 performance report

The browser tests and profiles ran on Windows with headless Chrome 158.0.8127.108, ANGLE SwiftShader, and a 1440 × 900 CSS viewport. The frame profiles used the running Vite development server. The comparative Balanced samples each cover 60 frame intervals at the Torii and inside the Temple. Lower is better for timing measurements.

| Metric | Stage 7 baseline | Stage 8 |
| --- | ---: | ---: |
| WebGL ready from navigation start | 2.84 s | 2.76 s |
| Temple transition from action to scene DOM state | 801 ms | 690 ms |
| Exterior median frame | 181.8 ms / 5.5 FPS | 163.6 ms / 6.1 FPS |
| Exterior p95 frame | 194.0 ms | 175.8 ms |
| Interior median frame | 84.8 ms / 11.8 FPS | 78.8 ms / 12.7 FPS |
| Interior p95 frame | 97.0 ms | 109.2 ms |

The sample shows a lower exterior frame cost. The interior p95 increased in the single pair of samples. The browser viewport was held constant, while the new help row made the Stage 8 canvas slightly shorter. This is a release-to-release comparison. These measurements do not establish the desktop 60 FPS or mobile 30 FPS targets. WebGL-ready timing is a browser milestone and excludes assets that may load afterward.

In a separate 24-frame Low profile at spawn, the median was **72.8 ms** or **13.7 FPS** from **234 triangle draw calls** submitting **18,648 triangles** per frame, counting instanced draws. Six enter/exit cycles produced 458–552 ms transition times and a 49.9 → 49.0 MiB post-GC JavaScript heap observation. This short sample excludes GPU allocations and cannot establish long-session memory stability.

The Low build uses a lower-density visual terrain and an unlit river material. It keeps the navigation height profile, building bounds and interaction locations intact. Existing vegetation instancing and static shadow refreshes remain in place. The sky renders after opaque scene geometry so depth testing can skip covered pixels. The minimap ignores changes below one centimetre to avoid redundant updates when stationary. The graphics preference persists. WebGL antialiasing applies at the next context creation.

Vite’s initial app JS is about 81.7 kB gzip, plus the lazy 3D viewport at 34.0 kB and its shared Three-related chunk at 243.4 kB. The 642.2 kB Monaco editor chunk and its worker are loaded on demand. The build reports two large chunks.

A warm 12-request loopback sample returned medians of **9.24 ms** for progress, **15.94 ms** for Workshop submission with private tests, and **0.05 ms** for the measured public evaluation within that request. No external model request was timed. GPU memory, CPU time per physics step, throttled production-network timing and physical phone timing remain unverified.
