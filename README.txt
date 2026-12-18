MANGA WORLD v0.1.18 - Real Building Shape Engine
Base: v0.1.17. Replace index.html, world3d.mjs and README.txt.
Preserves source building-part type, vertical interval (min_height/min_floor), and explicitly tagged gabled/hipped rectangular roofs with known height and roof_height. Ridge orientation inferred from long side unless along/across specified; explicit directional tags, clipped/complex shapes fall back to flat. Linked ground-level parts with known heights subtract from flat/unspecified parent footprint when parent ID available. Unlinked or elevated overlapping parts may still overlap; ground collision remains conservative. No photo reconstruction. Existing controls and weather unchanged.
Test on iPad: select area, fetch, build 3D, enable Real Shape, tap building. Inspect roof and base metadata.
Data: Overture Maps Foundation, OpenStreetMap contributors; see existing app attributions.
