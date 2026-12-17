MANGA WORLD v0.1.14 - Advanced Manga Graphics & Walking Slide
Base: v0.1.13c (user accepted; minor walking snag reported).
Replace index.html, world3d.mjs and README.txt in the existing GitHub repository. No Worker changes.
Graphics: balanced default; low disables shadow, texture, fog and animation; high increases shadow resolution and DPR. In color/mono modes with effects enabled, procedural surface textures, animated water texture (if water exists), moving clouds (if enabled), fog and static daytime/sunset directional shadows. Tree geometry refined. These details are artistic, not surveyed data.
Walking: try direct motion and forward tangential slides in 0.10 m steps; retain collision radius, bridge transition and map boundary. Narrow passages remain blocked.
Tests: see chat report. Live WebGL and iPad not verified.
