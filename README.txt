MANGA WORLD v0.1.5a - Surface Stability Fix
Base: v0.1.5. Upload index.html, world3d.mjs, README.txt to repository root. No Worker changes.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.5a
Roof tops now reuse the original building triangles, with separate material assignment instead of a second near-coplanar cap. Improved camera near/far depth range; move simulated facade details outward slightly and lift road markings. Source data, 2D extraction, geometry footprints and controls unchanged. Overlapping input building parts can still produce artifacts; verify on the same area before further fixes.
Test: recreate the same 250m area, enable color and mono styles, orbit and pinch, inspect roofs/walls/roads, toggle details, check height mode and 2D/3D switch. No character mode yet.
Validation: module and inline JavaScript syntax checks; 23 pure logic assertions covering triangle partition, depth range, outward points and basic existing helpers. No live WebGL/iPad render verification.
Commit: MANGA WORLD v0.1.5a - Surface Stability Fix
