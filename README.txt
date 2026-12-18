MANGA WORLD v0.1.28 - Intelligent Manga Texture Engine
BASE: v0.1.27 (keep architecture.js, model importer and demo files from previous versions).
PATCH: index.html, world3d.mjs, manga-textures.mjs, README.txt. Upload all four to the existing repository root. No Cloudflare changes.
TEST: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.28
Build a world, choose color or monochrome manga, medium/high graphics, enable manga effects and the new building texture checkbox. Toggle to compare. Data mode and low graphics suppress the new effect.
Textures are procedural illustrations, not verified actual facade materials. The original positions, geometry, photo-color and camera code are retained; building mesh ranges receive one additional scalar material attribute. A single 512x256 atlas serves eight surface styles. Imported GLB models and separate decorative attachments keep their previous material system.
Verification: JS syntax checks; 171 unique HTML IDs; 60 logic and mocked shader-wiring assertions; ZIP CRC. Actual shader compilation, WebGL rendering and iPad behavior remain untested. If a problem occurs, restore the v0.1.27 patch. Report screenshot and graphics mode.
