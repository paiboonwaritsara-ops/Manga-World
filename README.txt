MANGA WORLD v0.1.24 - Building Intelligence Engine
PATCH from v0.1.23: upload index.html and README.txt only. Retain world3d.mjs, modelstudio.mjs, manga-model-demo.glb. No Worker changes.

Use normal map or one-tap generation. Press วิเคราะห์อาคาร to inspect the loaded building features. Filter by completeness, page through results, and highlight a feature on the map.
Counts are feature pieces before clipping and merging, not unique buildings. The completeness heuristic is not a field survey, image analysis, or accuracy score. No new external data calls or geometry changes.
Priority: invalid basic polygon or no direct/level height; partial: other missing fields; ready: basic polygon, direct height, category, roof shape and usable roof height where non-flat.
Test link after deployment: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.24
