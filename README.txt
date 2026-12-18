MANGA WORLD v0.1.26 - Building Data Fusion Engine
BASE v0.1.25 (requires all earlier files including world3d.mjs, modelstudio.mjs, manga-model-demo.glb).
Upload index.html and README.txt only. No Cloudflare changes.
Build city > audit > fetch supplemental OSM or import JSON > review > apply > build 3D again. Restore from audit panel.
Only unique matches with approximate overlap >=85%, no reported conflicts; preserve base geometry, existing explicit fields, fill missing height/levels, supported roof tags/rise and category conservatively. Imported data is unverified. OSM attribution: https://www.openstreetmap.org/copyright (ODbL).
Fusion is session-only, clears when new dataset is loaded; rebuild clears temporary reference photos, placed model and camera position. No automatic AI/photo reconstruction.
Test: load existing city; fetch supplemental or import; apply; rebuild; inspect report; restore; rebuild; verify camera/controls.
