MANGA WORLD v0.1.25 - Multi-Source Building Data Engine
PATCH from v0.1.24: upload index.html and README.txt only. Keep world3d.mjs, modelstudio.mjs, manga-model-demo.glb. No Worker changes.

1. Select an area (100–500 m recommended), create the city normally with Overture.
2. Open วิเคราะห์อาคาร and press ค้นข้อมูลอาคารเสริม · OSM, then confirm sending the selected bounding box.
3. Alternatively import an OSM/other licensed GeoJSON FeatureCollection or Overpass JSON in the audit panel (8 MB max); not a replacement for the original dataset.
4. Inspect counts and per-building candidate fields, conflicts and source links. The report is read-only; it does not change geometry, height, materials or original data. It resets when the city data changes.

The online request queries closed OSM ways with building/building:part tags, not multipolygon relations. It uses one manually initiated public Overpass request, with a 25 s timeout, cooldown and cancellation. Online bbox limited to ~500 m per side. Overture remains primary; OSM may overlap with Overture sources. No guarantee of online availability. Attribution: OpenStreetMap contributors (ODbL); Overture Maps Foundation. Imported file provenance and licensing are the user's responsibility.
Matching is approximate polygon overlap sampled on a 14x14 grid, with same part role, mutual unique best match, score threshold .78 and ambiguity margin .12. It is not identity verification. Limits: 1500 features each, 800 vertices per polygon feature and bounded comparisons. Only candidate fields are reported; conflict resolution and merge planned next.

Verification: JS syntax, 164 unique DOM IDs, all literal DOM references resolve, 20 synthetic logic cases passed. Online Overpass, real WebGL and iPad touch not tested in development environment.
Test link after deployment: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.25
