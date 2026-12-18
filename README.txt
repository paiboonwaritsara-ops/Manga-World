MANGA WORLD v0.1.23 - One-Tap Real Shape Manga
Base: v0.1.22. PATCH: index.html, README.txt only.
Keep existing world3d.mjs, modelstudio.mjs, manga-model-demo.glb in GitHub Pages root; their module versions are deliberately unchanged. No Cloudflare change.
Upload the two files at the repository root; open https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.23

NEW MAIN WORKFLOW
1. Search a place, choose a map point, use GPS or draw a frame.
2. Select area size. In the side panel, click Create manga world from real area (or the 2D toolbar quick button). If no frame exists, or the point changed after the previous frame, the app creates a frame around the latest point. An explicitly drawn frame remains in use until the point changes.
3. Overture buildings and roads are required. Nature is requested by default; uncheck if unwanted. Elevation is optional and off by default; an existing DEM can be retained for the same frame. If you check elevation, the existing consent prompt asks before sending the selected area coordinates to Open-Meteo.
4. On success the app automatically creates 3D, turns on Real Shape and manga color. Optional data failures do not block a usable scene. Primary data failure is reported and no fake city is generated. The summary counts source feature pieces before mesh clipping/merging, not unique buildings.
5. Manual map data, 3D controls, photo references, and GLB/GLTF studio remain available. GLB is an optional route to supplement detail. A new build clears temporary photo/model edits (confirmation when present). Current release is not a new source of detailed surveyed geometry; it automates the existing Overture/DEM pipeline. Missing height, roofs, textures and facades cannot be reconstructed from footprints alone.

TESTS ACTUALLY RUN: Node syntax for both inline scripts and existing modules; 13 mocked workflow scenarios including auto frame, explicit frame, new point, optional nature/DEM, required data fail, area change, point change, no data, render error, decline confirmation and busy guard; 144 unique UI IDs and all literal DOM lookups resolved; byte equality of world3d.mjs and modelstudio.mjs against v0.1.22. No live Overture or WebGL/iPad test performed. Existing data providers and release retained.
