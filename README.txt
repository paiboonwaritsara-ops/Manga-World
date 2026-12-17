MANGA WORLD v0.1.11 - Natural World & Terrain Foundation + Expand/Collapse
Base: v0.1.10a accepted. Replace index.html and world3d.mjs; README is updated.
1. Open 2D and test Expand/Collapse. Select an area (100–250 m initially).
2. Fetch buildings/roads as usual, then tap Fetch Nature (Overture Base).
3. Build 3D. Toggle nature overlay and styles; walk and test camera controls.
4. Nature can be fetched independently, including nature-only areas. A failed fetch preserves earlier data. GeoJSON import supports explicit natural feature tags.
Source: Overture Maps PMTiles release 2026-12-16.0 (experimental Explorer data); ODbL; OpenStreetMap contributors and Overture Maps Foundation. https://docs.overturemaps.org/attribution/
Limitations: flat terrain; not DEM, no true bridge elevations. Water line width estimated 3 m if missing. Natural surfaces use actual mapped footprint fragments where supported. Water blocks ground movement even if hidden; bridges not traversable across blocked water yet. Not all natural types rendered. Data availability and CDN/WebGL need real iPad verification.
Test URL after GitHub Pages deploy: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.11
