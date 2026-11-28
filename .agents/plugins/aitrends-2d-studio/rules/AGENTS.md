# 2D Studio — Animation & Rendering Rules

These rules are permanently active whenever the `aitrends-2d-studio` plugin is enabled. Any agent generating or editing scenes, character rigs, infographics, or video assets MUST strictly adhere to these standards.

---

## 1. Zero-Collision Spatial Layout Architecture

To eliminate text overlapping, element collision, and illegibility:

### A. Three-Tier Vertical Safe Zones ($1920 \times 1080$ Frame)
1. **Header Tier ($Y = 100\text{px}$ to $220\text{px}$):**
   - Title cards, chapter headlines, breadcrumb badges.
   - Reserved strictly for top-level narration anchors.
2. **Graphic / Interaction Tier ($Y = 240\text{px}$ to $780\text{px}$):**
   - Characters, sets, anatomical schematics, props, scientific diagrams, vehicles.
3. **Telemetry / Status Tier ($Y = 800\text{px}$ to $950\text{px}$):**
   - Progress meters, danger pills, comparison bars, numeric gauges, subtitles.
*Dead-Zone Guardrail:* Elements in Tier 1 and Tier 3 must maintain at least a **$40\text{px}$ dead-zone buffer** from Tier 2. No heads, domes, or circle bezels may cross tier boundaries.

### B. Graph Trajectory & Curve Labels (The Cut-Through Fix)
- **Forbidden:** Never render raw text over or directly adjacent to graph lines where a thick curve stroke cuts through letter descenders.
- **Mandatory:** Always draw an opaque rounded chip (`rr(g, x - w/2, y - 18, w, 36, 8)`) filled with the dark background tone (`#0f172a` or `#161c2e`) directly behind every point label before rendering text.

### C. Circular HUD & Dial Inscribed Geometry
- When placing badges or text inside a circular HUD of radius $R$:
  $$\text{Maximum Half-Width } X_{\text{max}} = \sqrt{R^2 - Y^2} - 25\text{px}$$
- Badges at high vertical offsets ($|Y| > 0.5 R$) must be narrowed or stacked vertically. Corners must never pierce the outer dial border.

### D. Giant Face (`bigFace`) Headroom & Side Clearance
- Center coordinate is $(960, 626)$ with $R \approx 280\text{px}$ (Left edge: $680\text{px}$, Right edge: $1240\text{px}$).
- Side telemetry or callout pills must be anchored strictly within $X \in [80, 580]$ on the left and $X \in [1340, 1840]$ on the right.
- Enforce a **$100\text{px}$ lateral clearance channel** from the character's glowing amber rim light.

### E. Multi-Column Meter Clearance
- Comparison bars, thermometer ticks, and data tables must use dynamic width measurement (`measure(g, str, size)`) to position adjacent labels, maintaining at least a **$32\text{px}$ horizontal gap**.

---

## 2. Character Anatomy, Rigging & Grounding

### A. Locked Hero Rig Specifications
- **Head & Near Limbs:** Pure dark ink `#0e0b12` (rounded caps, solid stroke).
- **Far Limbs Depth:** Shaded rear arm and leg `#2b2333` for natural 2.5D depth.
- **Signature Garment (`rig2d.js`):** Tailored deep royal-blue hoodie (`#1e56a0` primary, `#153e75`/`#123666` fold & cuff trim) with resting neck hood draped behind collar (unless `head: 'hood'`), stitched front kangaroo pocket, ribbed waist hem & cuffs, twin `#f4efe6` cream drawstrings with gold aglets, and subtle left-chest gold **`(T)`** emblem (approved channel signature; opt-out via `emblem: false`).
- **Signature Footwear:** Matching royal-blue (`#1e56a0`), navy heel, and flat `#f4efe6` cream-soled sneakers with `#f5be4f` gold heel/tongue accents (auto-rendered flush at `y = 0` on `hoodie` outfits in `rig2d.js`, never protruding below floor line).
- **Facial Features:** Warm cream `#f4efe6` round dot eyes and expressive curve mouth.
- **Rim Light:** Warm golden amber `#ffaa00` (thickness 4–5px) along the lit contour (plus optional cool cyan `#7ee8ff` secondary rim).

### B. Local Coordinate IK Rule (Anti-Glitch)
- Inside `drawFigure`, any custom pose overrides (e.g. `hF`, `eF`, `kF`, `hB`) MUST be in **local character coordinates** (where feet are at `[0, 0]` and neck/shoulders are at `[0, -174]`).
- **NEVER** pass world-space canvas coordinates (e.g. `[960, 540]`) into pose point arrays. Passing world coordinates causes arms/legs to stretch into infinity off-screen.

### C. Grounding & Contact Shadows
- Every character standing on any floor, platform, or ground MUST have a grounded contact shadow ellipse:
  `g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x, y + 2, 34 * s, 6 * s, 0, 0, Math.PI * 2); g.fill();`
- Characters must never float in mid-air unless jumping or falling.

### D. Secondary Cast Visual Identifiers
- **Jake (Best Friend):** Green jacket (`#27ae60`), backwards cap (`head: 'capBack'`, `headColor: '#27ae60'`).
- **Maya (Sister / Partner):** Soft violet top (`#9b59b6`), ponytail (`head: 'ponytail'`).
- **Doctor / Scientist:** White lab coat (`top: 'labcoat'`), round glasses (`face: 'glasses'`), pointer prop.
- **Firefighters:** Red turnout coat (`#b91c1c`), yellow helmet (`head: 'helmet'`, `headColor: '#fbbf24'`).

---

## 3. Dynamic Acting & Kinetic Reactions

- **Shock / Surprise Beat:** Secondary character recoils with torso tilted $+8^\circ$, arms in `POSES.handsOnHead` or `POSES.shrug`, with shaking coffee cup.
- **Physical Exertion / Lifting:** Barbell bends with curved quadratic arc under heavy weights, floor rumbles, character crouches and pushes.
- **Climax Rafter / Beam Lift:** The lifted object's Y-coordinate must actively interpolate upward over the shot (`lerp(GY - 20, GY - 260, prog(t, 0.4, 2.0))`).
- **Direct Audience Address:** When the narration breaks the fourth wall ("look at your hand right now"), the MC must turn facing forward and point directly toward the camera.

---

## 4. Environmental Richness & Industrial Detail

- **No Black Void Boxes:** Industrial buildings (warehouses, factories) must have saw-tooth rooflines, corrugated grooves, roll-up shutter loading bays, and multi-pane glowing windows.
- **Emergency Vehicles:** Emergency scenes must include recognizable emergency vehicles (Fire Engines with ladders, red cabs, and sweeping dual strobe lights).
- **Complete Props:** Never draw partial props (e.g. kettle must include heating base, arched brass handle, lid, body, and whistling spout).

---

## 5. End Screen & CTA Standards

- **Animated Like Button:** Thumbs-up pill badge pops up with scale bounce (`ease.outBack`) timed exactly to the narrator saying "like".
- **Animated Subscribe Button:** Modern white/red pill button zooms in with play icon and pulse halo on the "subscribe" narration beat.

---

## 6. Channel & Branding Guardrails

- **Strict Anonymity:** Never add any channel name, watermark, or social handle (e.g. "Tensor Outplay") unless explicitly requested and approved by the user.


---

## 7. Anti-"AI-Slop" Typography & 9:16 Vertical Safe Zones

### A. Strict Elimination of "AI-Slop" Chunky Alert Banners & Boxy CTAs
- **FORBIDDEN:** Never render heavy saturated red/yellow rounded rectangle banners (`rr(...)` filled with `#e74c3c`, yellow strokes), multi-pill CTA tag clusters, clunky cyan-bordered wireframe cards, or fake comment input form widgets across shots or Short-Form end screens. This creates a cheap, stock-AI aesthetic.
- **MANDATORY:**
  1. Use minimalist, sleek editorial typography (Vox / Kurzgesagt / Apple documentary style):
     - Main Metric / Header: `size: 40-46px`, `weight: 700`, `color: '#ffffff'`, `spacing: 2px`.
     - Subtitle / Descriptor: `size: 13-14px`, `weight: 800`, `color: '#ffc68a'` or `'#94a3b8'`, `spacing: 3px`.
  2. For **9:16 Short-Form CTAs**, use **Zero-Box Editorial Luxury**: subtle orbital hairline backdrop rings behind the talking MC (`bigFace`), a clean frosted-glass circular Like tap (`r=48`, ultra-thin `1.8px` rim) with bare mixed-case typography (`Hit Like / if you've...`), a single fading hairline horizontal rule, tracked `#7ee8ff` eyebrow + pulsing dot (`COMMENT BELOW`), huge bare mixed-case hook question, and calm slate example dots (`Exam hall · Elevator · First date`) — zero pill borders or fake text boxes.
  3. In `bigFace` shots, enforce complete headroom clearance: zero header banners. Let the acting and lighting fill the upper frame.

### B. 9:16 Vertical Safe Zones ($1080 \times 1920$ Frame)
- **Top Safe Clearance:** $Y < 180\text{px}$ kept clear of platform headers.
- **Header Tier:** $Y \in [200\text{px}, 320\text{px}]$ (minimalist text only).
- **Graphic / Interaction Tier:** $Y \in [360\text{px}, 1450\text{px}]$ (characters, sets, diagrams).
- **Telemetry & Burning Word Captions:** $Y \in [1500\text{px}, 1720\text{px}]$ (word captions and CTA buttons).
- **Bottom Safe Clearance:** $Y > 1750\text{px}$ kept clear of native mobile overlays.

---

## 8. Master Thumbnail Standard — The Minimalist High-Impact Formula

Permanently active for all YouTube thumbnails generated by the studio:

### A. Core Philosophy: Zero-Clutter High-Contrast Minimalism
- **FORBIDDEN:** 
  - Never add busy elements like red curved arrows, multiple characters, speech bubbles, gaming HUDs, sticker badges, or multi-colored pill tags unless explicitly requested by the user.
  - No complex backgrounds with grids, shelves, or machines.
- **MANDATORY:**
  - Strict 2-Anchor Composition:
    1. **Left 50%:** Giant 3-tier stacked question/statement (3 punchy words/lines).
    2. **Right 50%:** Giant Close-Up Character Head (`bigFace`, $R \approx 400\text{px}-440\text{px}$), bleeding off the right and bottom edges.

### B. The 3-Tier Typography Palette
1. **Line 1 (The Hook / Premise):** Radiant Golden Yellow (`#ffd026` / `#ffdc33`).
2. **Line 2 (The Danger / Threat):** Intense Coral Red (`#ff4747` / `#ef4444`).
3. **Line 3 (The Revelatory Truth):** Pure Stark White (`#ffffff`).
- **Typography Specs:**
  - Font: Ultra-Bold Geometric Sans (`Nunito 900`, `Montserrat Black`, or `Poppins Bold`).
  - Drop Shadow: Hard-edged, solid black 3D block extrusion (offset $12\text{px}-16\text{px}$, `#000000`, 0 blur).
  - Alignment: Left-aligned, tight vertical line spacing ($180\text{px}-200\text{px}$ step).

### C. Character Close-Up Anatomy & Emotional Tone
- **Head Size:** Radius $R = 400\text{px}-430\text{px}$, centered at $X \approx 1550-1600$, $Y \approx 600-640$.
- **Full Golden Rim Border:** Solid, continuous golden yellow rim stroke (`#ffbe0b`, width $16\text{px}-20\text{px}$) framing the entire circular head.
- **Fill:** Matte dark charcoal `#120e18`.
- **Facial Acting (Cold Realization / Psychological Vulnerability):**
  - **Eyes:** Large solid white circles ($R \approx 36\text{px}-40\text{px}$).
  - **Eyebrows:** Slanted sorrowful/fearful angles (`/ \`) placed closely above the eyes.
  - **Mouth:** Understated, flat horizontal rounded dash (`width \approx 85\text{px}, height \approx 18\text{px}`) capturing eerie realization, grief, or chilling silence.

### E. 9:16 Shorts Post-Render Automated Thumbnail (`tensor-outplay-thumbnail` Skill)
- For every completed **9:16 Short** (and companion **16:9** covers), invoke `.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py` using actual rendered frames (zero AI-generated image models!):
  1. Scout `1 frame / 8s` contact sheet via `ffmpeg` to select `--scene-t` (hero props/anatomy) and `--mascot-t` (clean dark-background MC reaction bust).
  2. Strict **3-colour system**: `#080A14` ink (covering top `640px` fading to `840px` so burned captions never ghost), `#F2EEE3` off-white `Line 1` (`1–3` words), and 1 scene-sampled `--accent` hex on `Line 2` + `"WHAT IF"` pill badge.
  3. **Typography & Placement:** `Anton-Regular.ttf` all caps with `+5, +7px` hard black shadow inside the top third (`Y = 150–700`, clear of bottom-25% Shorts UI), MC cutout bottom-right (`~0.62` scale), verified visually at phone-feed (`120px` width) before delivery.
  4. **16:9 Covers:** Never crop `9:16` — compose left-aligned giant stacked hook + right/left split MC hero artwork (`1280×720` or `1920×1080`).

---

## 9. Pro Motion Doctrine & Velocity-Matched Seams

Upgraded in `engine/core.js` and `engine/player.js` from HyperFrames, GSAP, and LottieFiles motion-design standards:

1. **No Idle Wobble (Sustained Performance):** Never fill time with aimless sine breathing/floating. Every 1.5–2.5 seconds must deliver a staged reveal (locked to `wordTime()`), a purposeful camera dolly/pan, or an animated action. Schedule a `0.3–0.75s` stillness beat right before a major climax.
2. **Physics & Easing Helpers (`core.js`):**
   - Use `ease.power4Out`, `ease.expoOut`, `ease.snappy`, and `ease.emphasized` instead of linear motion.
   - Use `spring(t, { stiffness, damping })` for organic settle, `anticipationPop(t, at, dur)` for wind-up + overshoot pops, `nudgeCurve(t, a, b)` for 10/65/25 group slides, and `waterfall(t, i, start)` for accelerating kinetic text cascades.
3. **Velocity-Matched Seam Transitions (`player.js`):**
   - Prefer `cutCurve` (default directional partial-travel `power4.in` → `power4.out`), `zoomThrough` (Z push forward), `inverseZoom` (Z pull back for payoffs), and `rackFocus` (DSLR lens-breathing focus-pull) over plain crossfades.
   - Respect the **Z scale-sign rule**: never follow a shrinking exit with a grow-from-small entry.

---

## 10. Reference-Grade Pacing, Environment Variety & Caption Hygiene

Derived from frame-by-frame benchmarking against top explainer channels:

1. **Shot Cadence & Motion Density (Shorts / Reels 9:16):**
   - **Never hold one static setup for >3.5s:** Target **12–16+ distinct cuts/beats per 45–60s Short** (~2.5–3.5s average shot length), aligned directly with narration audio peaks.
   - **No Static Camera Frames:** Every shot MUST apply `cameraRig(lt, dur, preset)` (`dollyIn`, `dollyOut`, `panLeft`, `panRight`, `handheld`, `impact`) across multiplane `layer(g, cam, depth, ...)` depths so optical motion never flatlines.
   - **30fps Default for Vertical:** `player.js` defaults `9:16` Shorts/Reels to **30fps** for mobile motion smoothness.
2. **Environment Variety (No Repeating Skyline Syndrome):**
   - Never reuse the same backdrop across consecutive shots unless changing camera angle dramatically (`drawFigureTopDown`, `xrayFrame`, `bigFace`, or deep `pushFast`).
   - Mix architectural sets (`officeScene`, `elevatorInterior`, `portalDoor`, `conspiracyBoard`) and glowing HUD modules (`hologramBox`, `dnaHelix`, `radarMap`, `ecgMonitor`, `thermometerCompare`) instead of bare voids.
3. **Dual-Light Character Acting & Blinking:**
   - Use `blinkAt(lt)` on characters in shots >2s and `rim2` (cool cyan/screen bounce opposite warm amber key `rim`) when near monitors, holograms, or portals.
   - Use `EXPR.realization`, `EXPR.panic`, `EXPR.terrified`, and `EXPR.skeptical` for stronger close-up acting.
4. **Typography & Information Labels (`ui2d.js`):**
   - **No Repetitive AI Pill Bars:** Never stamp full-width boxed pill headers across consecutive shots (`boxed: false` is now the default on `hudHeader`). Reserve dark UI bars strictly for actual in-world devices (`radarMap`, `ecgMonitor`, `hologramBox`).
   - **Editorial Documentary Labels:** Show narrative telemetry/stats with bare, clean floating typography (tracked uppercase subtitle + large glowing value, or corner timestamp like `DAY 30` / `YEAR 2473`), matching top science channels.
   - **Captions:** For simple English narration in clean documentary mode, prefer `"captions": false` and let key on-screen editorial typography carry the punchlines; when captions are enabled, enforce **max 3 words**, **mixed-case** (`uppercase: false`), with `0.48 * sz` spacing.

---

## 11. Premium Medical Anatomy, Beverage Props & Anti-Toy / Anti-Wire Standards

Derived from frame-by-frame post-render audit of *Energy Drinks for 30 Days* (`t = 4s, 12s, 17s, 21s, 23s, 27s, 28s, 41s, 44s, 50s`):

1. **Ban Scaled-Up 24px Icons as Giant Hero Organs:**
   - **FORBIDDEN:** Never scale 24×24 `@iconify-json/healthicons` vectors up to `300px–500px` with neon `shadowBlur` (`kidneys-outline`, `heart-organ-outline`, `stomach-outline`, `body-outline`) for primary biological scenes — they read as glowing neon stickers/toys with zero internal anatomical depth. Reserve `healthicons` strictly for small UI badges (`<= 110px`).
   - **MANDATORY:** Use the multi-layer anatomical illustrations in `engine/anatomy.js` and `engine/longform.js`:
     - **Vitruvian 8-Head Classical Athletic Body Architecture (`engine/anatomy.js` — `drawHumanAnatomyLayer(g, layerName, cx, cy, s, t, o)`):** Always render clean, separate anatomical layers (`'veins'`, `'bones'`, `'skin'`, `'muscle'`, `'arteries'`, `'joints'`, `'organs'`, `'xray'`) on the **8-head classical athletic figure** (`crown -410 -> pubic symphysis 0 -> soles +410`, full 50% leg length, hands at mid-thigh `+118`, sculpted deltoids/biceps/forearms/quads/calves, defined facial planes/brow/nose/lips/ears/jawline — ZERO wide puffed waist or short skinny pinched limbs).
     - **Micro-Detailing Standards (Verified Before Rendering):**
       - *Veins & Arteries (`'veins'`, `'arteries'`):* Dense Level 3–5 recursive vascular micro-arborization (`drawMicroArbor`) across cranium, deltoids, forearms/palms, intercostal chest ribs, renal/mesenteric beds, quads, calves & feet — NEVER sparse single-line sticks.
       - *Organs (`'organs'`):* Medical-atlas Sobotta/Netter texture & shading (grey-pink cortical gyri/cerebellum, thyroid + 3D C-ring trachea, 3-lobe/2-lobe bronchial lungs, coronary heart, dual-lobe liver w/ falciform ligament, bile gallbladder, stippled pancreas, rugae stomach, adrenals/kidneys/ureters/bladder, and **20-segment haustrated colon wrapping 16 coiled jejunum loops** — NEVER bright flat Lego toys).
       - *Skin & Joints (`'skin'`, `'joints'`):* 3D sculpted muscular surface reliefs on skin + hyaline cartilage caps & crossed ligaments inside synovial capsules with clear callout pins.
     - `drawRealisticEar()` (`longform.js`: temporal bone mastoid cutaway, sculpted pinna/helix/concha, S-curved auditory canal, vibrating tympanic membrane, articulated malleus/incus/stapes ossicles, 3 semicircular canals, 2.5-turn cochlea & CN VIII pulse).
     - `drawRealisticLungs()` (`longform.js`: 3-lobe right lung + 2-lobe left lung with cardiac notch, C-ring trachea, branching bronchioles, alveolar glow & diaphragm dome — ZERO symmetric cartoon blobs).
     - `drawAnatomicalHeart()`, `drawAnatomicalKidneys()`, `drawAnatomicalStomach()`, `drawAnatomicalArtery()` (never sewer pipes), `drawNervousSystemAnatomy()` (never straight electric wires).
2. **Dynamic ICU Telemetry & Strict Lip-Sync / Audio Continuity:**
   - **ICU Sweeping `ecgMonitor()` (`ui2d.js`):** Always display sweeping phosphor erase-bar + glowing stylus dot, pulsing heart LED, live `sysBp`/`diaBp mmHg`, and dynamic BPM/BP-bouncing PQRST trace (never static waveforms).
   - **Lip-Sync Precision (`core.js` `talkAmount`):** Tightened to active phoneme envelopes (`[w.start + 0.04, w.end - 0.02]`) and reserved strictly for direct character-spoken lines (never animate mouth during third-person narrator voiceover or silent breath pauses).
   - **Seamless Ambience & Silence Continuity (`audio/mix.py`):** Only fire `sil_mask` breath drops on dramatic holds `>= 0.8s` (smooth raised-cosine `0.45s` S-curve to `0.15` floor — never abrupt zero drops on `<0.8s` beats), and crossfade `amb` beds (`±0.22s` equal-power overlap) across cuts.
3. **Real Product Silhouettes Over Battery/Box Substitutes:**
   - **FORBIDDEN:** Never draw an energy drink or soda can with a wide flat silver rectangle cap and bare bolt (reads as a AA battery).
   - **MANDATORY:** Use `drawBeverageCan()` in `longform.js` (chamfered shoulder neck, oval aluminum lid + pull-tab, diagonal split branding, metallic highlight & condensation beads).
3. **9:16 Mobile Typography Floor & Zero-Lag Sync:**
   - Minimum `9:16` infographic/sublabel size is **`30px`** (`hudHeader` subtitles default to `V(22, 30)`, statuses `V(44, 54)`). Never ship `20–24px` sublabels on vertical Shorts.
   - Cut transitions and biological state triggers (`wordTime(...) - info.shot.start`) must lock cleanly with `0.0s` lag, and crash/impact lines (*"crash hits hard"*) MUST trigger the dedicated `crash` SFX in `audio/sfx.py`.
4. **Zero Verbatim Chart Reuse Across Videos:**
   - Never copy-paste an identical bare curve graph from a previous project. Every crash or spike beat must introduce topic-native storytelling elements (e.g., fuel gauge, failing organ telemetry, or character action reaction).

---

## 12. Scientific Realism, Solid-State Chemistry & Mechanical Kinematics Standard

Codified from full production audits & `tensor-outplay-micro-detail/references/science-realism.md`:

1. **Mandatory Pre-Scene `STYLE_LOCK.md` + `FACTS.md` Audit:**
   - Recompute every on-screen number, altitude, percentage, pressure, or chemical ratio against primary equations (Dalton's Law, ISA atmosphere curve, ideal gas $v \propto \sqrt{T}$, kinematics $y = \frac{1}{2}gt^2$). Report discrepancies and never ship misleading timers (e.g., `"~15 SECONDS LEFT"` inside a `"5 Seconds"` Short).
2. **Real World Geography (`drawOrbitalEarth` in `longform.js`):**
   - Never fake Earth with flat ovals/footballs. Use `d3-geo` (`countries-110m.json`) biomes, coastal turquoise shelf, sun-night terminator, dark-hemisphere golden city lights, two drifting cloud layers, and kinetic diatomic gas molecules (`O₂` red escaping vs `N₂` blue staying).
3. **True Molecular & Crystal Geometry (`drawMolecularSphere` in `longform.js`):**
   - Draw shaded 3D spheres with relative atomic radii (`Ca > Si > O`).
   - Show true geometry: diatomic double bonds (`O₂`), bent $117^\circ$ `O₃`, staggered tetrahedral `SiO₄⁴⁻` chains layered with `Ca²⁺` ions for concrete/silicates — **never square checkerboard grids**.
4. **Kinematics, Aerodynamics & Stratified Crust:**
   - Reciprocating engines MUST follow exact slider-crank geometry $x = r\cos\theta + \sqrt{l^2 - r^2\sin^2\theta}$ with exponential flywheel RPM spindown ($\omega_0 e^{-t/\tau}$) and inertial coasting cars (`drawAerodynamicCar` w/ road-focused taillights + wet reflection).
   - Aircraft (`drawWidebodyJetliner`) must have slender fuselages, small realistic flickering windows (`~5x7px`), nav/strobe beacons, combustor flame-out, exponential fan blade spool-down blur, and nose-down ballistic glide.
   - Geological collapse must show multi-strata rock + quartz/feldspar grains + branching Lichtenberg fissures + jagged rotating slabs falling under true $0.5 \cdot g \cdot t^2$ gravity.
5. **Additive Surface & Seam Protection (`motion-doctrine` + `cut-the-curve` + `GSAP` Math):**
   - Beams, rays, or explosions must start/fade cleanly below `Y = 385` so `hudHeader` remains crystal clear.
   - Stick-figure hoodies must include raglan seams, cloth fold shadows, specular key rim, dual-rim bounce, drawstring sway, and soft 3D head matte gradients (`rig2d.js`).
   - Honor Z scale-sign continuity (`zoomThrough` vs `inverseZoom`) and partial-travel velocity matching (`cutCurve`, `rackFocus`, `waterfall`, `nudgeCurve`, `spring`, `anticipationPop`).



