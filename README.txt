MANGA WORLD v0.1.6 — Character & World Exploration
Base: accepted v0.1.5a. Replace index.html, world3d.mjs and README.txt in existing GitHub Pages repository. No Cloudflare change required.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.6
Commit: MANGA WORLD v0.1.6 - Character and World Exploration

Select 100–250 m area, extract Overture, build 3D, choose manga color/mono, then choose first-person (มุมสายตา) or third-person (ตัวละคร). Hold and drag left joystick to move, drag view to look. Optional WASD/arrows. Release joystick to stop. Return to start or overview via buttons. Camera modes retain player location within the same scene. New areas reset the player.

Building collision uses clipped source polygons and boundary, not decorative objects or terrain. Player is a simple stylized prototype with procedural arm/leg motion. Third-person camera reduces distance near buildings; avatar may hide if camera gets very close. Ground remains flat. No new map service or keys. Attribution retained.

Validation: JS syntax, 24 pure logic tests (movement, collision, spawn, geometry/style regression), and existing map normalization test suite. Real WebGL, pointer interactions and iPad acceptance not verified in this environment.
