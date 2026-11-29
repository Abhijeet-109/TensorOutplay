# STYLE_LOCK.md — sun-disappears-5s

- **Aspect & FPS:** `9:16` Vertical (`1080×1920`) @ **`45fps`** (`55.2s * 45 = ~2,484` frames — exceeds 2,100 frame minimum with silky smooth orbital & Nolan-grade camera motion).
- **Captions:** `false` (Clean Documentary mode — bare editorial typography + measured dark chips).
- **Sky & Lighting Continuity:**
  - Shots `s01–s03` (Space / Sun): Cosmic deep space (`#030611`) + golden solar plasma corona.
  - Shots `s04–s07` (The 8-Minute Lie): **Bright Daylight Sky** (`#3898e8` -> `#8ed1fc` -> warm horizon `#dbeafe`, crisp sunbeams, singing birds, grounded park/cafe table).
  - Shots `s08–s16` (Minute 8 Hits → Orbital Chaos): **Instant Daylight → Pitch-Black Midnight** (`#030612`) with Milky Way / stars snapping on, car headlights, city blackout & flickering windows, and orbital space shots using `drawDetailedEarth` (`shared_assets/earth/earth_detailed_CANONICAL.js`) + `drawDetailedSun` (`shared_assets/sun/sun_detailed_CANONICAL.js`).
  - Shots `s17–s24` (Sun Snap-Back & Debate Lock): Violent CME ignition + **emerald/violet/cyan auroras** rippling over the night skyline + MC `drawFigureFront` Zero-Box Editorial CTA (`DARKNESS` · `ORBIT` · `PANIC`).
- **Permanent Rules (§13 A–N) Enforced:**
  - Zero black transition frames: every shot renders full opacity from `t = 0` with `crossFade(0.08)` / `cutCurve` / `zoomThrough` / `rackFocus` / `inverseZoom`.
  - `GY = 1760` (`H - 160`), scale clamped so feet & head are never clipped.
  - Every `rr()` chip measures text width first (`measure(g, str, sz) + 32`).
  - Orbital velocity arrows follow curved Bezier arcs, never flat horizontal sticks.
  - All props grounded with contact shadows.
