# douaa
# دعدوعتي ♡ — 3D particle rose bouquet

A cinematic WebGL gift page: particles gather into a funnel, bloom into a bouquet of 8 roses with a golden ribbon, then reveal her name and a message.

```
index.html     markup (RTL, exact Arabic texts)
style.css      mobile-first layout, 100svh, safe-area aware
bouquet.js     procedural particle data (roses, wrapper, ribbon, leaves, stars) — no dependencies
script.js      Three.js scene, shaders, timeline, buttons
assets/        favicon
```

## Run locally
`python -m http.server 8000` then open `http://localhost:8000` (needs internet for the three.js CDN and Google Fonts).

## Deploy on GitHub Pages
Put these files in the repo root (replace the old ones) → Settings → Pages → Deploy from branch → `main` / root.

## Notes
- three.js r128 is loaded from cdnjs. To self-host, download `three.min.js` into `assets/` and change the `<script>` in `index.html`.
- Particle count adapts to the device (about 40k on desktop, 17–25k on phones); pixel ratio is capped.
- Timeline lengths and camera fit are at the top of `script.js` and in `tick()`.
- Silent by default; no audio is included.
