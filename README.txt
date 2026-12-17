MANGA WORLD v0.1.5 - Manga Environment Detail
Base: accepted v0.1.4. Upload index.html, world3d.mjs, README.txt to repository root. No Worker changes.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.5
1. Select 100-250 m and fetch Overture. Build 3D.
2. Switch to color or monochrome manga. Optional simulated details appear by default: windows, doors, flat roof caps, road center dashes, approximate sidewalk segments, low-poly trees and lamps. Not actual mapped features. Details may be absent in unsuitable, empty, clipped or capped areas.
3. Toggle รายละเอียดจำลอง and ink separately. Camera should stay fixed. Data height mode hides all decorations. Return to 2D, rebuild different area.
4. Check counts in worldInfo and stable orbit/pinch. No AI or live street imagery. Roof caps are flat; road markings and sidewalks are estimated, not actual lanes. Basic avoidance of roads/buildings for roadside decorations is approximate. Detail geometry limited to 3,200 parts, 90 trees and 80 lamps for performance; dense areas may have partial decorations. Optional detail errors fall back to base city.
Validation: JS syntax checks and 21 pure logic assertions passed. No live CDN/WebGL or iPad rendering test. Existing Overture pipeline retained. Attribution retained.
Commit: MANGA WORLD v0.1.5 - Manga Environment Detail
