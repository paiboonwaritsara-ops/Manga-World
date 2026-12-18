MANGA WORLD v0.1.32 — Architectural Detail Analysis
PATCH only; requires v0.1.31 and all its earlier dependencies.
Upload index.html and README.txt to the repository root. Do not remove existing files.
No Cloudflare changes. Open https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.32

1. Build a city; enable Real Shape; select a building in orbit view.
2. Import a local JPEG/PNG/WebP or confirm a Commons reference in the existing tools.
3. In Architectural Detail Analysis choose the image source. Choose roof/window/door/wall and tap two opposite corners to mark a rectangle. Repeat as required.
4. For local photos only, each rectangle has an approximate mean RGB color (opaque pixels). Remote Commons previews are not sampled. Set roof type, material and notes manually.
5. Delete a rectangle, undo, or clear all. Export JSON without image bytes. Coordinates are normalized image coordinates, not dimensions or world coordinates.
6. Verify that switching buildings and image sources does not mix annotations, and that old map, camera and walking functions still work.

Observations are session-only per image, lost when the reference is replaced/deleted or the city/page is reset. Maximum 40 marks per image. No AI detection, automatic geometry editing, external upload, or verified material recognition. Existing visual-reference.mjs and 3D engine remain unchanged.
QA: Node syntax check of both inline JS scripts; 21 mock-DOM/logic assertions passed; 220 unique HTML IDs; ZIP integrity verified. Real Commons, PNG/photo rendering, WebGL, JSON download and iPad touch not tested in this release environment.
