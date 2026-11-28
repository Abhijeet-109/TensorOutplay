# STYLE_LOCK.md — Tensor Outplay `lost-oxygen-5s`

Verified strictly from `config.json`, `story/shots.json`, `scenes/cast.js`, and existing `scenes/shots/*.js`.
All values below are **CONSTANTS** — micro-detail upgrades are strictly additive on top of these specs.

## Canvas & Runtime
- **Resolution:** `1080 x 1920` (`9:16` Vertical), `fps: 30`, `duration: 44.434s`, `style: "dusk"`
- **Captions:** `false` (clean documentary kinetic readouts only)
- **Key Light Vector:** Upper-right / top-right sunlit / unshielded sun `[830, 360]` (`dir: [0.6, -0.7]` / `[0.5, -0.8]`)

## Palette & Semantic Colour Meanings
- **Deep Space / Void Background:** `#02040a`, `#030610`, `#070c18`, `#080c17`, `#090d16`
- **Daytime Atmospheric Sky (`s001`, `s004`, pre-snap `s006`):** `#1d6fd6` → `#479ef0` → `#88ccf7` → `#d4ecff`
- **Danger / Failure / Drop / Oxygen Zero:** `#ef4444`, `#ff5c5c`, `#ff4757`, `#f43f5e`
- **Safe State / Reserve / Recovery:** `#4ade80`
- **Warning / Pressure / Hook Highlight / MC Key Rim:** `#ffd026`, `#ffaa00`, `#ffc68a`
- **Science / Oxygen / Atmosphere Highlight / Rim2:** `#38bdf8`, `#7ee8ff`, `#bae6fd`
- **UV / Radiation:** `#c084fc`, `#a855f7`
- **Crust / Magma:** `#f97316`, `#fb923c`, `#ea580c`
- **Hero Cast (`HERO`):** Hoodie `#1e56a0` / `#153e75`, `(T)` gold emblem `#f5be4f`, cream drawstrings `#f4efe6`
- **Secondary Cast (`JAKE`):** Hoodie `#27ae60`, backwards cap `#27ae60`

## Typography & Header Layout
- **Header Tier:** `hudHeader` bare editorial telemetry centered at `X = 540, Y = 215–245`
  - Line 1 (tracked label): `size: 30`, `FONTS.ui` (`Nunito 900`), `spacing: 3.5`, `alpha(cream, 0.78)`
  - Line 2 (status): `size: 54`, `FONTS.title` (`Fredoka 700`), soft glow `blur: 22`
- **Clock Pill (`drawClockChip`):** `X = 540, Y = 215–225`, `430 x 84`, dark translucent slate `rgba(8,12,22,0.88)`
- **Safe Margins:** Keep clear of top `<180px` and bottom `>1750px` Shorts UI overlays.

## Shot Order & Locked Timings
| Shot | Window (s) | Transition (`in`) | Composition Center / Role |
|:---|:---|:---|:---|
| `s001` | `0.00 -> 2.25` | `cut` | Daytime street, HERO centered `x=540`, `O2` chest ring + lower readout `Y=1584` |
| `s002` | `2.25 -> 5.30` | `zoomThrough` (0.36) | Deep space starfield, Orbital Earth centered `[540, 960]`, `r=325` |
| `s003` | `5.30 -> 7.72` | `inverseZoom` (0.36) | Clinical blueprint grid, X-Ray skeleton + lungs centered `[540, 925]` |
| `s004` | `7.72 -> 10.95` | `cutCurve` X (-1, 0.34) | Daytime skyscrapers + center Barometer card `[540, 860]` |
| `s005` | `10.95 -> 14.20` | `zoomThrough` (0.34) | Dark void, Ear Barotrauma centered `[565, 920]` + leader callouts |
| `s006` | `14.20 -> 17.85` | `cutCurve` X (-1, 0.34) | Daytime street snapping pitch-black at `16.42s`, HERO `x=340` & JAKE `x=720` |
| `s007` | `17.85 -> 19.75` | `zoomThrough` (0.30) | Curved planet horizon bottom, O3 shield shattering under 4 UV beams |
| `s008` | `19.75 -> 22.40` | `zoomThrough` (0.30) | Dark void, UV rays striking athletic Skin anatomy centered `[540, 920]` |
| `s009` | `22.40 -> 25.05` | `cutCurve` X (-1, 0.32) | Pitch-black metropolis skyscrapers developing fracture veins |
| `s010` | `25.05 -> 27.10` | `cut` | Crumbling skyscrapers + snapping Suspension Bridge over dark water |
| `s011` | `27.10 -> 29.24` | `zoomThrough` (0.28) | Macro Ca-Si-O concrete molecular grid centered `[540, 890]` |
| `s012` | `29.24 -> 32.50` | `cutCurve` X (-1, 0.32) | Pitch-black highway (`x=310, 760` cars) + Engine Cylinder cutaway `[540, 740]` |
| `s013` | `32.50 -> 34.80` | `cutCurve` Y (-1, 0.30) | Pitch-black sky + commercial jetliner tilting `x: 240 -> 800` |
| `s014` | `34.80 -> 38.25` | `cutCurve` Y (+1, 0.32) | Multi-strata Earth crust cutaway + `45% OXYGEN` pill + fracturing fissures |
| `s015` | `38.25 -> 41.20` | `cut` | Crust slabs plummeting into magma glow + HERO freefalling |
| `s016` | `41.20 -> 44.434` | `inverseZoom` (0.36) | Earth `[540, 435]` + HERO `bigFace` `[540, 945]` + `"STILL THINK YOU'D SURVIVE?"` |
