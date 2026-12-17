MANGA WORLD v0.1.12 — Terrain Elevation Engine
Base: v0.1.11 (user accepted). Replace index.html, world3d.mjs and README.txt.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.12
Commit: MANGA WORLD v0.1.12 - Terrain Elevation Engine

Choose an area, fetch Overture buildings/roads (or nature), press ดึงระดับความสูงจริง and consent to sending 81 sample coordinates to Open-Meteo, then build 3D. กลับพื้นราบ restores the old terrain; rebuild the 3D city. Changing the selection invalidates DEM. Successful samples are cached in RAM (8 areas). Failed requests preserve prior terrain and map data.

Elevation: Copernicus DEM GLO-90 (~90 m source resolution) via Open-Meteo (non-commercial testing; see https://open-meteo.com/en/docs/elevation-api and https://open-meteo.com/en/pricing). Elevations are normalized to the minimum, not absolute sea level in the scene. Terrain mesh, road/nature surface triangles, buildings, decorations, pedestrians/cars and camera follow the sampled terrain. Buildings have approximate foundations; water is draped, not a hydrological simulation. Tagged bridge candidates counted only; bridge decks and crossing not implemented. Existing water collision retained. No Cloudflare changes.

Tests: Node syntax checks for inline JS and world3d.mjs, 33 logic checks (grid, interpolation, geometry drape area/offset, validation, bridge tags and selected existing functions), 67 unique UI IDs, ZIP integrity. No live API/WebGL/iPad test performed.
