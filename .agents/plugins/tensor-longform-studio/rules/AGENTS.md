# Tensor Outplay Long-Form Studio — Production Bible & Guardrails

These rules apply strictly to **16:9 Long-Form episodes (5–15 minutes)** under `tensor-longform-studio`. They never overwrite or disrupt Short-Form (`aitrends-2d-studio`) 9:16 rules.

---

## 1. Hybrid Creative Architecture (Creator 1 + Creator 2)

Every Long-Form episode blends two complementary strengths:
1. **Creator 1 Documentary & World Scale (`longform.js`, `fx2d.js`, `three-kit.js`):**
   - Ground the hook in an ordinary, specific location (`cafeStorefront`, `officeScene`, bedroom, bus stop) before escalating globally.
   - Reveal titles integrated **in-world** (window glass, storefront, chalkboard, newspaper, toy blocks) — never bland centered floating text slides.
   - Use **primary source citation strips (`citationStrip`)** for scientific facts and **top-right era badges (`eraBadge`)** during time skips.
   - Physicalize abstract numbers (`dotMatrix`, `thermometerCompare`, `classroomChalkboard`, `drawWorldMap` with `d3-geo` arcs) instead of text-only bullets.
2. **Creator 2 Narrative Comedy & Micro-Acting (`rig2d.js`, `longform.js`):**
   - Author **3–5 recurring Setup → Payoff threads** across the 6 Acts (running prop counters, verbal catchphrases, mascot animal callbacks via `drawAnimal`).
   - Give secondary cast distinct visual & behavioral identities (`jake`, `maya`, `doc`, companion `cat`/`bird`).
   - Use expressive micro-acting (`EXPR.deadpan`, `EXPR.blush`, `EXPR.crunchy`, `EXPR.annoyed`, `thoughtBubble`, `animeBurst`, `bonkCloud`).

---

## 2. Elimination of Baseline Flaws (Non-Negotiable Quality Gates)

| Forbidden Baseline Flaw | Mandatory Long-Form Fix |
| :--- | :--- |
| **Skyline / Room Copy-Paste** | Never repeat identical `skyline` or `indoorRoom` across consecutive shots. Rotate architectural sets (`cafeStorefront`, `officeScene`, `classroomChalkboard`, `newsDesk`, `elevatorInterior`, `drawWorldMap`, `three-kit` 3D). |
| **Pitch-Black Void Macro Inserts** | Every close-up prop MUST sit on a visible table, counter, grass, desk, Polaroid (`polaroidFrame`), or monitor (`screen` / `xrayFrame`). Never float isolated sticks/kettles in `#000` void. |
| **Blueprint Void Overuse** | Keep `blueprint()` strictly `<= 8%` of total shots (max 1–2 schematic beats). Replace data lists with `dotMatrix`, `drawWorldMap`, `classroomChalkboard`, and `drawIconProp` infographics. |
| **Crude Geometric Fire / Explosions** | Always use `realisticFire()` (multi-layer ember tongues + sparks) instead of flat ovals/circles. |
| **Breathless Extended-Short Pacing** | Target **125–145 WPM** average with **at least 3–5 breathing or silence pauses (`>= 1.2s`)** per 8 minutes. Mark dramatic/comedic pauses with `"silence": true` in `shots.json` so `mix.py` drops music cleanly. |
| **Static Side-Profile Puppet Rail** | Mix camera angles across acts: `drawFigureFront` (direct audience beats), `drawSeatedFigure` (desks/tables/vehicles), `drawFigureTopDown` (aerial), `bigFace` (reaction close-ups), and `cameraRig` across `layer()` parallax planes. |
| **Non-Deterministic Math.random()** | **FORBIDDEN** in any `draw()` frame function. Always use seeded `rng(seed)` from `core.js`. |
| **Captions Clutter on 16:9 Long-Form** | Default `captions: false` in `config.json` for clean cinematic storytelling; rely on selective in-world kinetic headlines, `eraBadge`, and dialogue clarity. |

---

## 3. Character Canon & Local Coordinates (Shared Safety)

- **Locked MC (`CAST.mc`):** Dark ink `#0e0b12`, royal-blue hoodie `#1e56a0`, gold `(T)` emblem, cream drawstrings, matching royal-blue/cream sneakers, amber rim `#ffc68a` (+ optional cool `rim2`).
- **Age Progression (`outfit.age`):** Pass `age: 'kid'` or `age: 'elder'` during multi-decade time jumps (`Year 1` → `Year 30` → `Elderly`).
- **IK Local Space & Grounding:** Custom pose arrays in `drawFigure` MUST use local coordinates (`feet [0,0]`, `shoulders [0,-174]`) and include contact shadows when grounded.
- **Blinking & Mouth Sync:** Use `blinkAt(lt)` in shots `> 2s` and `talk: talkAmount(info.globalT)` when a character speaks onscreen.

---

## 4. Act-Modular Architecture & YouTube End-Screen Diorama

1. **6-Act Structure (`30fps` Default, `1080p` / `4K` 16:9):**
   - `act_01_hook` (0:00–0:45): Everyday grounding → sensory hook → in-world title reveal → brief breathing hold.
   - `act_02_premise` (~1:45): Core rules + first comedic callback + cast reaction.
   - `act_03_science` (~2:00): `classroomChalkboard` / `drawWorldMap` / `dotMatrix` + primary `citationStrip`.
   - `act_04_escalation` (~2:00): Perspective shifts (`splitComparePanel`, `newsDesk`, `sepiaFlashback` history beat).
   - `act_05_climax` (~1:30): Emotional/action peak + `realisticFire` / `cameraRig(..., 'impact')` + Payoff callbacks.
   - `act_06_outro` (Final 15–20s): Resolution + **15s `youtubeEndScreen` Diorama** (keep interactive diorama characters on Left `X < 960` so right-side YouTube cards & Subscribe circle fit cleanly).
2. **Modular Authoring & Incremental QC:**
   - Author shots inside `scenes/acts/act_XX_<name>/NN_<shot>.js` (tag every shot in `story/shots.json` with `"act": "act_XX_<name>"`).
   - Run per-chapter contact sheet QC (`node render.mjs --project <proj> --chapter act_01_hook --sheet`) and visually inspect EVERY chapter sheet with `read_file` BEFORE full assembly.
   - Assemble final video losslessly via `python tools/assemble_chapters.py` alongside auto-generated YouTube `build/chapters.txt`.

---

## 5. Production Audit Guardrails (Hard Lessons Learned)

1. **Semantic Relevance Gate (Never Force Unrelated Tools):**
   - Never showcase `drawWorldMap`, `newsDesk`, `classroomChalkboard`, or `three-kit` unless the narrator's exact words at that timestamp call for geography, news, teaching, or 3D architecture. Biological narration MUST display anatomical biology, never irrelevant maps.
2. **True Biological Diagrams Over Toy/Wire Substitutes:**
   - **FORBIDDEN:** Never scale 24px `@iconify-json/healthicons` up as giant (`>120px`) hero organs, never represent muscles or nerves with straight electric-wire lines, never draw blood vessels as rectangular sewer pipes, never draw boxy SpongeBob human silhouettes, and never substitute knees/organs with cartoon icons or bare dots.
   - **MANDATORY:** Use the modular 8-layer Vitruvian engine in `engine/anatomy.js` (`drawHumanAnatomyLayer(g, layerName, cx, cy, s, t, o)` supporting separate `'veins'`, `'bones'`, `'skin'`, `'muscle'`, `'arteries'`, `'joints'`, `'organs'`, `'xray'`) plus multi-layer anatomical primitives in `longform.js` (`drawHumanAnatomySilhouette`, `drawRealisticEar`, `drawRealisticLungs`, `drawAnatomicalHeart`, `drawAnatomicalKidneys`, `drawAnatomicalStomach`, `drawAnatomicalArtery`, `drawNervousSystemAnatomy`, `drawMuscleBundle`, `drawKneeJoint`, `drawAbdomenAppendix`) and reserve `@iconify-json/healthicons` strictly for small `<=110px` UI badges. Ensure `ecgMonitor` sweeps dynamically with live BP/BPM, `audio/mix.py` only drops music on `>=0.8s` pauses (`0.15` floor, `amb` crossfaded), and `talkAmount` animates mouth movement only during character-spoken words.
3. **Typography Readability:**
   - Never use `FONTS.serif` (`Playfair Display`) with `italic: true` on Polaroids, headlines, or End-Screen titles — it cramps and blurs on video compression. Use crisp upright `FONTS.ui` (`Nunito 800/900`) or `FONTS.title` (`Fredoka`).
   - During narrator-posed dramatic questions (*"Lift... or save yourself?"*), punch words in dynamically synced to `wordTime()` rather than displaying static right-hand text walls.
4. **Physical Grounding, Full Motion & Seated/Collapsed Rig Rules:**
   - **Never call `drawSeatedFigure()`** unless a visible chair, stool, bench, or desk spans up to `clipY` (otherwise `clip()` cuts off the standing character's legs!).
   - **Never fake a fallen/unconscious character** by rotating a standing `drawFigure()` (`rot: 1.45` pivots around the hip and makes them levitate!). Always use `drawCollapsedFigure(g, { x, y: GY, ... })` flush on the ground.
   - **Finish physics trajectories:** Falling/crash shots MUST complete the airborne drop → impact sparks → asphalt slide across the full shot duration rather than freezing mid-air.
   - **Ban solo close-up `figure3D` puppets:** Keep close-up character hero shots in signature 2.5D stylized art (`drawFigure` + rim lighting); reserve `three-kit.js` strictly for wide environment/cityscape establishing shots.
5. **High-Craft Hero Props, Detailed Vehicles & Fire:**
   - Use `brassKettle()` for metallic kitchen props, `drawHandGrip()` (curled thumb + 4 fingers) instead of rectangular mitten boxes, `drawBleedingWound()` instead of bare crimson dots, full unclipped emergency vehicles + crouching/active firefighters, and layered foreground + background `realisticFire()` tongues + smoke haze.
   - Inside `newsDesk()`, always render a clear TV bezel, `LIVE FIELD CAM` bar, and CRT scanlines (`newsDesk()` default) so external footage never looks like fire outside the studio window.
6. **Kinetic Shot Density & Balanced End-Screen Diorama:**
   - **No >3.5s Static Holds:** Split 5–6s dialogue or clinical checklists into dynamic multi-cut sequences (e.g., wide establishing → macro wound/DNA gate → animated action reaction) so visuals stay kinetic. Give `drawFigureFront` active `shrug`, `tilt`, or `inspectHands` gestures.
   - **End-Screen Composition (`X < 1120` Active):** Fill the wide `X = 0..1120` area naturally (park bench, sunlit sidewalk, streetlamps, cast spread across frame) and anchor `LIKE` & `SUBSCRIBE` pills cleanly in balanced open visual pockets without leaving large dead emptiness.

