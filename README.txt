MANGA WORLD v0.1.14a - Free Camera Vertical Fix
Base: v0.1.14 (user accepted except inverted vertical drag in character-follow free camera).
Replace index.html, world3d.mjs and README.txt in the existing repository. No Cloudflare changes.
Only third-person orbit drag Y sign changed: drag up lowers camera orbit elevation and looks upward toward the character; drag down raises camera and looks downward. FPV, horizontal orbit, pinch zoom, movement, collision and graphics unchanged. Module cache-busting version updated.
Tests: JavaScript syntax and extracted pointer handler simulation; live iPad / WebGL not tested.
