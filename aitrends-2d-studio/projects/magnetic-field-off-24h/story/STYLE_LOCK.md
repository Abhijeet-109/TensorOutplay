# STYLE_LOCK.md — What If Earth's Magnetic Field Shut Off for 24 Hours?

## Constants (DO NOT DRIFT)
- **Canvas:** `1080 × 1920` (`9:16` Vertical · `30 fps` · `dusk` palette)
- **Background:** Deep dusk/space navy (`#080A14` → `#0f172a` with subtle starfield & radial atmosphere)
- **Key-Light Direction:** Top-right warm amber (`#ffc68a` / `#ffaa00`) + cool cyan secondary bounce (`#7ee8ff` / `#38bdf8`)
- **Semantic Color Meaning:**
  - Cyan (`#38bdf8` / `#7ee8ff`): Magnetosphere shield, normal telemetry, science highlights
  - Emerald/Violet (`#22ff99` / `#a855f7`): Global equator auroras
  - Amber/Gold (`#f5be4f` / `#ffaa00`): Solar wind plasma, warning states, key rim light
  - Coral Red (`#ef4444` / `#ff4747`): Grid overload, GPS/satellite failure, CME danger
- **Typography:**
  - `hudHeader` (`boxed: false`): tracked uppercase subtitle (`>= 30px`) + bold glowing title (`>= 54px`), strictly inside Header Tier (`Y ∈ [180, 340]`), leaving `Y < 180` clear.
  - Telemetry / editorial callouts: `Y ∈ [1500, 1720]`, leaving `Y > 1750` clear.
- **Character Grounding:**
  - `GY = H - 220` (`1700` on `1920` height, or `1580` when framing full-body street shots above bottom safe zone) with grounded contact shadow ellipse at `y + 2`.
  - Cast: `HERO` (`hoodie`, `emblem: true`), `JAKE` (`top: 'hoodie'`, `topColor: '#27ae60'`, `head: 'capBack'`, `headColor: '#27ae60'`).
  - `expr` MUST always be lowercase strings (`'shocked'`, `'scared'`, `'panic'`, `'realization'`, `'happy'`).
