# AI Trends 2D Studio — Production Master Guide & Lessons Learned

This document records the architectural findings, visual standards, and production rules learned from analyzing the reference tutorial (`Video Project 2.mp4`) and comparing it against our baseline animation.

---

## 1. Pacing & Shot Architecture
- **Shot Density**: Target **40–46 shots** for a ~110–120s video (average duration **2.2–2.8s per shot**).
- **The Visual Rhythm Rule**: Never stay in the same shot framing consecutively. Rotate through this 5-shot cycle:
  1. **Establishing / Medium Two-Shot** (10–20%): Sets the stage, establishes character spatial relationships.
  2. **Macro / Insert Shot** (15–20%): Extreme close-up on physical action (sizzling pan, burning kettle, snapped wood, syringe, thermometer, toe stub).
  3. **Giant Face Close-Up (`bigFace`)** (15–20%): Emotional acting beat with pupil dilation, brow movement, mouth syncing, and a **blurred background environment**.
  4. **Vector Infographic / Blueprint** (15–20%): Visualizing scientific data (43°C heat threshold, capsaicin receptors, pain meters, comparison bars).
  5. **Kinetic Action / Dynamic Camera** (15–20%): Camera push (`cam.z`), tracking drift (`cam.x`), camera shake on impacts (`shake(t, ...)`), atmospheric dust and speed lines.

---

## 2. Cinematography & Lighting Standards (Awaken / Ifverse Style)
- **Zero Pitch-Black Voids**:
  - Even in abstract or psychological moments, use a rich dark gradient (`linGrad(g, 0, 0, 0, E.H, ['#1a1528', '#0d0a14'])`), a faint blueprint grid (`UI.blueprint(g)`), or a heavily blurred, darkened version of the set (`blurLayer(g, 14, ...); veil(g, '#120a10', 0.4)`).
- **Giant Face Close-Up (`bigFace`) Polish**:
  - Always render an environment behind the face using `blurLayer(g, 14, (g) => setFn(g, t, ...))` plus `veil(g, '#120a10', 0.35)`.
  - Use expressive eye modes: `'wide'` (white sclera with dark pupils), `'ring'` (alarmed), `'happy'`, `'closed'` with tears/sweat.
  - Set pupil direction using `look: [x, y]` to track on-screen action (e.g. looking at a rising thermometer or off-screen hazard).
  - Prominent crescent rim light on the lit side (`rimColor: M.rim, rimSide: -1 | 1`).
- **Horizon & Set Grounding**:
  - In street and outdoor sets, ensure background building skylines (`FX.skyline`) base coordinates connect flush with the ground plane (`y: GY`). Never leave floating air gaps.
  - Layer sets into at least 3 distinct depth planes:
    - Layer 0.2: Sky gradient, sun/moon, god rays, distant skyline.
    - Layer 0.5–0.7: Midground architecture, counters, windows with mullions.
    - Layer 0.85–1.0: Street curb, lamps, tables, characters with rim lighting.
    - Foreground / Atmosphere: Floating dust motes (`FX.dust`), lens streaks (`FX.lensStreak`), foreground blurred silhouettes (`blurLayer`).

---

## 3. Character Personality & Secondary Cast
- **Hero Outfit**: Locked dark ink figure (`#0e0b12`), deep blue jacket (`#1e56a0`), amber rim light.
- **Secondary Characters Must Have Identifiers**:
  - **Friend (Jake)**: Green jacket (`#27ae60`), backwards cap (`head: 'capBack'`, `headColor: '#27ae60'`).
  - **Sister / Partner (Maya)**: Soft violet top (`#9b59b6`), ponytail (`head: 'ponytail'`), caring/warning expressions.
  - **Doctor / Scientist**: White lab coat (`top: 'labcoat'`), round spectacles (`face: 'glasses'`), holding clipboard/syringe pointer (`prop: { type: 'pointer' }`).
  - **Bystander / Extra**: Plain ink or muted jacket, shocked expressions (`POSES.handsOnHead`, `expr: 'shocked'`).
- **Hand-Held Props**: Use built-in props: `'cup'`, `'phone'`, `'paper'`, `'pointer'`, `'tablet'`, `'flashlight'`.

---

## 4. Scientific Infographics & Diagrams
- **Thermometer Gauge**: Vertical tube with glass highlight, tick marks (0°C to 100°C), animated red/amber mercury rising to 43°C/45°C with glowing readout badge.
- **Neural Receptor Diagram**: Dashed connector vectors linking sensory inputs (Capsaicin / Heat) to central glowing receptor nodes (`SAME HEAT SENSOR`).
- **HUD Pain Meter**: Horizontal meter bar with warning color gradients, numeric readout (`PAIN: 0 / 10`), and pulsing warning ring.
- **Comparison Bars**: Using `UI.compareBars` with animated fill progress, distinct colors (Red for normal human threshold, Blueprint Blue / Gold for Hero).

---

## 5. Agentic Visual Quality Control (QC) Loop
- When writing scene code, generate shots in batches (8–12 shots).
- Immediately run contact sheet render: `node render.mjs --project projects/<name> --sheet --scale 0.4`.
- Read and visually inspect the contact sheet images (`sheet_01.png`, `sheet_02.png`) with vision:
  - Check character scale and headroom (not cut off by letterbox).
  - Verify text overlays have no overlaps or clipping.
  - Verify rim light direction matches the scene's primary light source.
  - Confirm backgrounds fill the frame without floating seams.
- Fix all defects in code before full video rendering.


---

## 6. Advanced Typography & Native Text Crispness (Video Project 3 Lessons)
- **Native Resolution**: Always render production videos at **1080p** (`1920x1080`, `E.PX = 1.0`). At 720p, scaled down fonts lose subpixel clarity.
- **Zero Heavy Glow on Small Text**: Heavy `shadowBlur` turns small labels (18-28px) into hazy blobs. Only large hero titles (>70px) get subtle ambient glow.
- **Card & Pill Architecture**: Every piece of data, metric, or callout must live on a rounded rectangular pill or card (`rr(g, x, y, w, h, 14)`):
  - Fills: `#f4efe6` (clean cream for speech bubbles/badges), `rgba(15, 23, 42, 0.85)` (dark high-tech slate), `#e74c3c` (danger red).
  - High contrast text: Pure dark `#0e0b12` on light pills, pure crisp `#ffffff` on dark cards.
- **Strict Bounding Box Isolation**:
  - Never share vertical coordinates (`y`) between a label and value without dynamic width calculation (`measure(g, ...)`).
  - Minimum vertical clearance between lines: `size * 1.35`.
  - Margin from frame edges and bars: at least 80px from letterbox borders.

---

## 7. Character Rigging & World Grounding Rules
- **Local Coordinate IK**: Inside `drawFigure`, any custom pose overrides (e.g. `hF`, `eF`, `kF`) MUST be in **local character coordinates** (where `[0,0]` is the feet, shoulders are at `[0, -174]`), NEVER world coordinates. Passing world coordinates causes arms/legs to stretch into infinity off-screen.
- **Floor Contact Shadows**: Every character standing on a surface must have a grounded contact shadow:
  - `circle(g, x, y - 2, 28, 'rgba(0,0,0,0.35)')` or `ellipse(g, x, y - 2, 34, 8, 'rgba(0,0,0,0.35)')`.
- **Active Physical Reactions**:
  - **Shock**: Jake recoils with torso tilted $+8^\circ$, arms in `handsOnHead` or `shrug`, coffee cup shaking.
  - **Deadlift / Effort**: Hero crouches, bends, lifts; the barbell visibly flexes and bends with curved quadratic arc, plates shake, floor rumbles.
  - **Heaving Climax Objects**: When Hero lifts a beam, the beam's `y` coordinate MUST lerp upward from ground level to above his head (`lerp(GY - 20, GY - 260, p)`).
  - **Direct Address**: When narrator addresses audience ("look at your hand"), the character turns facing the camera and points forward.

---

## 8. Environmental Richness & Industrial Set Rules
- **Vehicles & Public Infrastructure**:
  - Emergency scenes must show recognizable service vehicles: Fire Engine with red body, chrome bumper, ladder rack, and rotating blue/red strobe beacon sweeps.
- **Industrial Sets**:
  - Warehouses are NOT flat black boxes: draw saw-tooth industrial roofs, corrugated siding grooves, roll-up shutter loading bays, and industrial multipane windows glowing with fire.
- **Full Props**:
  - Always draw the complete prop (e.g., complete kettle with burner, arched handle, spout, and brass body—never just a floating spout).

---

## 9. Interactive Narrative Callouts & CTA
- **Split Dilemma Callouts**:
  - When narration poses two opposing choices (e.g., "save yourself" vs "lift the rafter"), render them as distinct left/right dilemma badge cards timed precisely to the voiceover timestamps.
- **End Screen Animated CTA**:
  - **Like Badge**: Thumbs-up / Like pill pops in with scale bounce (`ease.outBack`) exactly when the narrator says "like".
  - **Subscribe Button**: Modern white/red pill button zooms in with play icon and pulses on the "subscribe" narration beat.


---

## 10. The Zero-Collision Spatial Layout Architecture (Deep Post-Audit Standards)

To guarantee 100% elimination of text overlaps and component collisions across every future story and plugin generation:

### 1. Vertical Screen Zoning (Strict Boundary Rules)
Every $1920 \times 1080$ frame is strictly partitioned into three independent visual tiers:
- **Header Tier** ($Y = 100\text{px}$ to $220\text{px}$): Title cards, chapter headlines, breadcrumbs.
- **Graphic / Interaction Tier** ($Y = 240\text{px}$ to $780\text{px}$): Characters, anatomical schematics, sets, diagrams, hero objects.
- **Telemetry / Status Tier** ($Y = 800\text{px}$ to $950\text{px}$): Warning pills, metrics readouts, comparison progress meters.
*Rule*: Elements in Tier 1 and Tier 3 must maintain at least a **$40\text{px}$ dead-zone buffer** from Tier 2. Circles, shield domes, or heads must never cross into Header or Telemetry boxes.

### 2. Graph Curve & Trajectory Label Rule
- **The Cut-Through Bug**: Never place raw text at `[x, y - 28]` on a rising curve where a thick stroke (4–6px) cuts through letter descenders.
- **The Opaque Chip Solution**:
  - Always render a rounded opaque pill chip (`rr(g, x - w/2, y - 18, w, 36, 8)`) filled with dark background (`#0f172a` or `#161c2e`) behind every point label before drawing text.
  - Or place the label strictly **above or below the entire bounding box of the graph** with leader pointer dots (`circle(g, x, y, 4, color); seg(g, [[x, y], [x, y - 30]], 1.5)`).

### 3. Circular Bezel Inscribed Geometry
- When placing rectangular badges inside a circular HUD or watch dial of radius $R$:
  $$\text{Max Half-Width } X_{\text{max}} = \sqrt{R^2 - Y^2} - 25\text{px}$$
- Rectangles at high vertical offsets ($|Y| > 0.5 R$) must be narrowed or stacked vertically, never stretched horizontally where their corners touch or pierce the outer bezel.

### 4. Headroom & BigFace Clearance
- In Giant Face close-ups (`bigFace`), with radius $R \approx 280\text{px}$ centered at $(960, 626)$:
  - Face left edge = $680\text{px}$, right edge = $1240\text{px}$.
  - Side telemetry or callout pills must be anchored strictly within $X \in [80, 580]$ on the left and $X \in [1340, 1840]$ on the right, providing an absolute minimum **$100\text{px}$ breathing channel** from the character's glowing rim-light.

### 5. Multi-Column Meter Clearance
- In comparison charts and thermometer ticks, numeric values and status badges must use dynamic width measurement (`measure(g, str, size)`) to compute their starting X coordinate, enforcing a mandatory **$32\text{px}$ minimum horizontal gap** from adjacent tick lines.


---

## 11. Episode 02 Learnings: Anti-"AI-Slop" Typography & 9:16 Vertical Architecture

From user feedback on Episode 02 (*"What If Earth Lost Gravity For 5 Seconds?"*):

### A. The Anti-"AI-Slop" Typography Standard
- **Failure Mode:** Generic, saturated red/yellow rounded-corner alert banners across the top of shots look cheap, amateurish, and scream "low-effort AI template".
- **Mandatory Countermeasure:**
  1. **Kill the Chunky Alert Box:** Never use bright primary-colored warning cards across shot headers.
  2. **Editorial Typography (Vox / Kurzgesagt Style):** Use clean, minimalist, high-contrast tracking typography directly over the scene gradient:
     - Hero Metric: `size: 40-46px`, `weight: 700`, `color: '#ffffff'`, `spacing: 2px`.
     - Subtitle / Descriptor: `size: 13-14px`, `weight: 800`, `color: '#ffc68a'` or `'#94a3b8'`, `spacing: 3px`.
  3. **Let the Visuals Breathe:** Many shots (especially character close-ups and action beats) are significantly more cinematic with ZERO header text. Only show text when communicating critical scientific data or metrics.

### B. Giant Face (`bigFace`) Headroom Standard
- In `bigFace` shots, eliminate all top header boxes entirely.
- Allow the character's facial expression, hair/garment motion, glowing amber rim crescent, and environmental particles (frost, embers, dust) to dominate the frame without feeling compressed.

### C. 9:16 Vertical Safe Zones ($1080 \times 1920$ Canvas)
- **Top Safe Clearance:** $Y \in [0, 180\text{px}]$ reserved for platform UI / status bar.
- **Header Tier:** $Y \in [200\text{px}, 320\text{px}]$ (minimalist text only).
- **Graphic / Interaction Tier:** $Y \in [360\text{px}, 1450\text{px}]$ (characters, sets, diagrams).
- **Telemetry & Burning Word Captions:** $Y \in [1500\text{px}, 1720\text{px}]$ (word-by-word captions and interactive Like/Subscribe CTA).
- **Bottom Safe Clearance:** $Y \ge 1750\text{px}$ kept clear of TikTok / YouTube Shorts like/comment/share icons.
