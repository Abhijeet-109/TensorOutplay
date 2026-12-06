<!-- Source: .agents/rules/youtube_producer_workflow.md (lines 51-58) -->
**Mandatory Scene & Character Standards:**
- **Cast Canon:** Always use `HERO`, `JAKE`, `MAYA` with `outfit:` key — never random stick figures without outfits.
- **`expr` MUST BE A LOWERCASE STRING (CRITICAL):** Always pass `expr: 'scared'`, `'terrified'`, `'shocked'`, `'panic'`, `'realization'`, `'worried'`, `'happy'`, `'smile'` — **NEVER** pass `EXPR.shocked` (passing an object evaluates `EXPR[object]` → `undefined` → silently falls back to `neutral` smile / 3-dot bowling ball).
- **Appropriate Body Language & Lip-Sync:** Every character MUST have scene-appropriate emotion, visible eyebrows, active `POSES` (`handsOnHead`, `shrug`, `point`, `talk`, `fall`), body sway, and `talk` lip-sync during spoken beats (never smiling during horror/disaster beats; never static statues).
- **HUD / Progress Bar Placement:** Always place progress/telemetry bars in **empty negative space** (e.g., open sky above solar panels), NEVER covering subjects.
- **3D Orbital / Velocity Coils:** Must pass **behind** the planet (clipped rear arc) and sweep **across the front face** — never trace the outer circumference.
- **Physics, Grounding & Anatomy:** Real parabolic arcs, grounded contact shadows (`y + 2`), visible chairs spanning to `clipY` for `drawSeatedFigure`, prop scale `<= 1.0` next to seated characters, `realisticFire()`, `engine/anatomy.js` 8-layer Vitruvian engine for biology (never scaled-up `>110px` `healthicons`), and `>= 30px` sublabels on `9:16`.
- **Tone-Matched SFX:** Never place upbeat `ding`/`pop`/`swish` on horror/tension shots; use `riser`, `impact`, `thunder`, `heartbeat`, `crash`, `wind`, `buzz`, `glitch`.

<!-- Source: .agents/plugins/aitrends-2d-studio/rules/AGENTS.md (lines 50-57) -->
### B. Local Coordinate IK Rule (Anti-Glitch)
- Inside `drawFigure`, any custom pose overrides (e.g. `hF`, `eF`, `kF`, `hB`) MUST be in **local character coordinates** (where feet are at `[0, 0]` and neck/shoulders are at `[0, -174]`).
- **NEVER** pass world-space canvas coordinates (e.g. `[960, 540]`) into pose point arrays. Passing world coordinates causes arms/legs to stretch into infinity off-screen.

### C. Grounding & Contact Shadows
- Every character standing on any floor, platform, or ground MUST have a grounded contact shadow ellipse:
  `g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x, y + 2, 34 * s, 6 * s, 0, 0, Math.PI * 2); g.fill();`
- Characters must never float in mid-air unless jumping or falling.
