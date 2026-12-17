MANGA WORLD v0.1.12a | Terrain Visibility & Diagnostics
Base: v0.1.12 accepted functional tests, visibility issue reported. Replace all 3 files. No Worker changes.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.12a
Commit: MANGA WORLD v0.1.12a - Terrain Visibility and Diagnostics

Select a 500–1000 m area in hilly terrain. Get actual elevation, then build 3D. You may get Overture data before or after the DEM. DEM alone can now build terrain without building/road features. Default 1x relative DEM; choose 2x, 4x or 8x and rebuild to exaggerate only terrain, not building height. Roads, structures, camera and characters use the same scaled ground field. Grid checkbox shows sample-grid lines and can be changed without rebuilding an existing scene. Resetting area or switching to flat resets scale to 1x. Flat source data remains flat at all scales. Status reports raw min/max, raw relief, visual relief and distinct sampled values. No invented hills. DEM is still ~90 m GLO-90 via Open-Meteo; exaggeration does not improve accuracy. No bridge decks yet. Grid may overlay nearby surfaces. Exaggerated steep terrain is visualization only, not a survey or realistic movement grade. No changes to providers or Cloudflare.

Tests: Node syntax checks on inline script and module; 69 unique IDs; 42 assertions on scaled interpolation, raw relief, flat data, draping, validation and selected prior functions. Live API, actual WebGL, DEM-only rendering, and iPad not tested here.
