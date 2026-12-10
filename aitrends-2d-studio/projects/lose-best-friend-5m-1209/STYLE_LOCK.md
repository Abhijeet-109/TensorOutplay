# STYLE_LOCK.md — Take $5M or Keep Best Friend (`lose-best-friend-5m-1209`)

- **Frame & Timing:** `1080x1920` (`9:16`), `60fps`, `39.236s` (`2354` frames), `style: "dusk"`, `seamlessLoop: true`.
- **Palette:**
  - Deep Midnight / Flashback Ink: `#080a14` -> `#0f172a`
  - Golden Hour Park Sky: `#1e1b4b` -> `#7c2d12` -> `#f59e0b` (warm nostalgia contrast)
  - Hero Signature Blue Hoodie: `#1e56a0` + gold `(T)` emblem + amber rim `#ffaa00`
  - Jake Signature Green Hoodie + Backwards Cap: `#27ae60`
  - Danger / Memory Loss Accent: `#ef4444` (crimson highlight)
  - Cash / Money Accent: `#22c55e` / `#ffd026`
  - Cool MIB / Rim Accent: `#7ee8ff`
- **Typography & Safe Zones (9:16):**
  - Top Safe: `Y < 180px` clear. Header Tier: `Y = 200..320px`. Graphic Tier: `Y = 360..1450px`. Captions & Chips Tier: `Y = 1500..1720px`. Bottom Safe: `Y > 1750px` clear.
  - Font: `FONTS.ui` (`Nunito 800/900`), `FONTS.title` (`Fredoka`), mixed-case captions (`max 3 words`).
- **Motion Doctrine:**
  - Every shot uses `cameraRig(lt, dur, preset)` across `layer()` parallax planes (`0.25`, `0.6`, `1.0`).
  - Velocity-matched seams (`cutCurve`, `zoomThrough`, `inverseZoom`, `rackFocus`). Zero black frames.
