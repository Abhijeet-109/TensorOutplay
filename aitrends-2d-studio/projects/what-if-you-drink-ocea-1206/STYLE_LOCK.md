# STYLE_LOCK — What If You Drink Ocean Water (`what-if-you-drink-ocea-1206`)

Locked visual & motion constants extracted directly from `config.json`, `engine/core.js`, `engine/rig2d.js`, and `rules/AGENTS.md`:

## 1. Canvas, Framerate & Grade
- **Aspect & Canvas:** `9:16` vertical (`1080 × 1920`, `V()` scale `1.0`)
- **Framerate:** `60 fps` (`fps: 60` in `config.json`)
- **Runtime & Seam:** `27.70 s` exact (`1,662 frames`), `seamlessLoop: true`, `fadeIn: 0`, `fadeOut: 0`, `captions: false`
- **Visual Style Grade:** `midnight` (deep slate-navy ocean void `#030712` -> `#0b162a` -> `#112240`, crisp lunar silver-blue rim `#7ee8ff`, key light consistently **top-right**)

## 2. Semantic Palette
- **Primary Ocean / Science Cyan:** `#38bdf8` / `#7ee8ff` (water, H2O efflux, Cl- anions, moonlight cool rim)
- **Hero Key / Sodium Amber:** `#ffaa00` / `#f59e0b` (locked HERO amber key rim light, Na+ cations, renal warning)
- **Danger / Osmotic Failure Red:** `#ef4444` / `#dc2626` (crenated cells, `-500 mL` fluid deficit, `Na+ > 160 mmol/L` hypernatremia)
- **Baseline / Safe Reference:** `#22c55e` / `#94a3b8` (baseline comparisons, dry survival benchmark)
- **Editorial Cream / White:** `#f4efe6` / `#ffffff` (HERO eyes/drawstrings, primary serif/sans punch typography)

## 3. Typography & 9:16 Safe Zones
- **Fonts (`FONTS`):** `FONTS.title` (`Fredoka`), `FONTS.ui` (`Nunito`), `FONTS.mono` (`JetBrains Mono`)
- **Top Clearance:** `Y < 180 px` completely empty for Shorts UI
- **Header Tier:** `Y = 200 – 340 px` (kicker `22–30 px` wide-tracked `#94a3b8`/`#7ee8ff`, hero headline `52–68 px` weight `800/900` `#ffffff`, `isTitle: false` on small tags/numbers so `__FRAME_TITLES <= 1`)
- **Graphic Tier:** `Y = 380 – 1450 px` (minimum `30 px` infographic labels on 9:16)
- **Bottom Clearance:** `Y > 1520 px` clear of Shorts caption/UI zones (except non-text background waves/floor shadows)

## 4. Cast & Canonical Anatomy
- **HERO (`HERO`):** `shared_assets/cast/cast_CANONICAL.js` — dark ink `#0e0b12`, royal-blue hoodie `#1e56a0`/`#153e75`, cream sneakers/drawstrings, gold `(T)` chest emblem, warm amber rim `#ffaa00` + secondary cyan `#7ee8ff`.
- **Anatomy (`engine/anatomy.js` + `engine/longform.js`):** `drawHumanAnatomyLayer`, `drawAnatomicalKidneys`, `drawNervousSystemAnatomy`, `drawHandGrip`, `drawMolecularSphere`.

## 5. Seam Transitions & Loop Period
- **Seam Style:** Velocity-matched partial-travel cuts (`cutCurve`, `zoomThrough`, `inverseZoom`, `rackFocus`), `0` black frames, `>= 4` depth parallax planes per shot.
- **Periodic Phase:** All sky stars, clouds, ocean swells, foam crests, and boat bob use integer harmonics `TWO_PI * k * (globalT / 27.70)`.
