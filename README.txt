MANGA WORLD v0.1.36 — VIS-03 AI Facade & Color Analysis
Base: v0.1.35. GitHub patch: index.html, README.txt only. Keep all other files.
Test: https://paiboonwaritsara-ops.github.io/Manga-World/?v=0.1.36
Update existing manga-world-vision Worker with separately provided TXT code; Deploy. Keep AI binding and VISION_TOKEN secret. Do not upload Worker or secret to GitHub. Health: version 0.1.36, floorAnalysis:true, facadeAnalysis:true, configured:true. Health is not proof of live inference or token validity.
Both AI reports include facade colors as HEX swatches, visible wall finish/detail, qualitative confidence and limitations. Older Worker results remain compatible; missing facade fields shown as unknown. JSON includes facade object, not token or image. Colors are AI estimates, not measured samples. No model edits. Existing image consent, authentication and single-image flow retained. Quota/cost may apply.
QA: Node syntax checks on four inline scripts and Worker; 249 unique IDs; 47 assertions covering facade normalization parity, legacy data, floor compatibility, mock AI response, auth and invalid requests, and report wiring. No live AI, WebGL, or iPad tests.
