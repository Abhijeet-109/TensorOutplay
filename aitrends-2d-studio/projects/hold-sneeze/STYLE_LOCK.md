# STYLE_LOCK.md — Tensor Outplay `hold-sneeze`

Locked constants across all 15 beats (`s001`–`s015`), strictly adhering to `aitrends-2d-studio/rules/AGENTS.md` and `tensor-outplay-micro-detail`:

## Canvas & Runtime
- **Resolution:** `1080 × 1920` (`9:16` Vertical), `fps: 30`, `duration: 35.85s`, `style: "dusk"`
- **Captions:** `false` (clean documentary numeric/clinical labels + CTA typography only)
- **Key Light Vector:** Upper-right key (`[830, 360]` / `dir: [0.6, -0.7]`), cool cyan secondary rim `#7ee8ff` opposite warm amber `#ffaa00`

## Semantic Palette
- **Clinical Obsidian Void:** `#040812`, `#060b16`, `#090d16`
- **Daylight Hook / Safe Set (`s001`, `s013`):** Sunlit interior / blue exterior `#1d6fd6` -> `#88ccf7` + `#f8fafc`
- **Airflow / Hydrodynamic / Crepitus:** `#38bdf8`, `#7ee8ff`, `#bae6fd`
- **Danger / Rupture / High Pressure (`24×`) / Vascular Hemorrhage:** `#ef4444`, `#ff4757`, `#dc2626`, `#fda4af`
- **Pressure Warning / CTA Highlight:** `#ffd026`, `#f59e0b`, `#ffaa00`
- **Safe Action / Elbow Release:** `#4ade80`
- **Hero Rig (`HERO`):** Dark ink `#0e0b12`, royal-blue hoodie `#1e56a0`/`#153e75`, cream drawstrings `#f4efe6`, gold `(T)` emblem `#f5be4f`

## Typography & Safe Margins
- **Header Tier (`hudHeader`):** Centered `X = 540`, `Y = 215–245`, min `>= 30px` sublabels (`Nunito 900`) and `54px` glowing status (`Fredoka 700`).
- **Clearance:** Keep vital graphics inside `Y ∈ [360, 1480]` and CTA text inside `Y <= 1650`, cleanly clear of top `<180px` and bottom `>1750px` Shorts UI overlays. Beams/waves never slice across `hudHeader`.
