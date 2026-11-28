# Story Bible: What If You Were Trapped in a Room With Zero Echo?

## 1. Specs & Visual Identity
- **Aspect & Resolution:** 9:16 Vertical (`1080×1920 @ 30fps`)
- **Style:** `dusk` (Deep acoustic navy/charcoal shadows, `#ffc68a` warm hallway/amber rim + `#7ee8ff` cyan bio-scan `rim2`)
- **Typography:** Clean Editorial Documentary Mode (`captions: false`, `hudHeader(..., { boxed: false })` with `>=30px` 9:16 sublabels, zero chunky AI banners)
- **Pacing:** 26 contiguous rapid-fire shots across ~60.5s (~2.3s avg cut), locked to `timeline/words.json`

## 2. Cast
- **Hero (MC):** Locked royal-blue hoodie (`#1e56a0`, `#153e75`), dark ink `#0e0b12`, amber rim `#ffc68a` + cyan `rim2`.
- **Jake (Comedic Foil):** Green hoodie (`#27ae60`), backwards cap (`capBack`), appears in the morning office CTA finale wearing cozy studio headphones (payoff callback!).
- **Maya:** Violet jersey (`#9b59b6`), ponytail, joins the CTA finale.

## 3. Non-Negotiable Quality Standards (Zero Repeat Flaws)
- **True Multi-Layer Anatomy (`engine/longform.js` + `sets/_chamber_props.js`):** `drawAnatomicalHeart`, `drawAnatomicalArtery`, `drawAnatomicalLungs`, `drawAuditoryAnatomy`, `drawKneeJoint`, `drawHumanAnatomySilhouette`, and `drawNervousSystemAnatomy`. Zero blown-up 24px `healthicons`, zero sewer pipes, zero straight electric-wire nerves, zero SpongeBob torsos.
- **Kinetic Camera & Seams:** `cameraRig` + multiplane `layer()` parallax on every shot; `cutCurve` / `zoomThrough` / `inverseZoom` / `rackFocus` respecting the Z scale-sign rule; `0.6s` `silence: true` stillness beat before the closer.
