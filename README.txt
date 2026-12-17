MANGA WORLD v0.1.7 | Living Manga World
Base: accepted v0.1.6. Replace index.html, world3d.mjs, README.txt in existing GitHub Pages repo. No Cloudflare change.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.7
Commit: MANGA WORLD v0.1.7 - Living Manga World

Select a 100–250 m area, extract Overture, build 3D, switch to manga color or monochrome. Use the time selector for day, sunset, night. Toggle clouds. Turn on simulated details to see emissive windows and lamp heads, with up to four local point lights. Turning details off hides the lamps and disables their illumination. Data/height style keeps standard daytime light and hides clouds. Time and clouds preferences persist within the open session across style/area changes. Explore with first/third person as before; changing time does not rebuild the city or reset the camera.

Atmosphere is simulated, not a real-time local clock/weather service. Clouds are decorative static shapes. Window emission does not cast light; up to four street lamps cast approximate local light without shadows. Other lamp heads only glow. No actual weather or exact fixture locations. Overture/OSM attribution retained.

Validation: Node syntax checks on module and inline JS; DOM ID uniqueness/references; 23 pure logic tests for presets, grayscale, light cap, cloud layout, and previous geometry/walking functions. Live WebGL, CDN/network and iPad rendering not tested in this environment.
