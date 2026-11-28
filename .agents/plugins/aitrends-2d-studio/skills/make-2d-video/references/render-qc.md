# Rendering, Visual QC & Flaw Prevention Standards

This document establishes the official visual quality control procedures and the **27-Point Flaw Prevention Matrix** derived from human viewer feedback.

---

## 🎯 The 27-Point Flaw Prevention Matrix

Every shot MUST be audited against these 27 common failure modes before approving a render:

| # | Flaw Identified | Root Cause | Mandatory Engineering Countermeasure |
| :- | :--- | :--- | :--- |
| **1** | Arm/Hand glitched or stretching infinitely | World-space coords passed to pose IK | Use local character coordinates only in `drawFigure` (`[0,0]` = feet). Never pass world coordinates. |
| **2** | Incomplete prop (e.g. cut-off kettle) | Only partial sprite drawn | Render complete prop assemblies: base, burner, body, handle, lid, and steam vent. |
| **3** | Character floating in mid-air | Missing ground contact shadow | Draw contact shadow ellipse `ellipse(g, x, y + 2, 34*s, 6*s)` on the ground plane. |
| **4** | Overlapped & tangled text | Hardcoded vertical coordinates | Enforce Safe Tiers (Header $Y \le 220$, Graphic $Y \in [240,780]$, Telemetry $Y \ge 800$) with dynamic width offsets (`measure(g, ...)`). |
| **5** | Title card faint or washed out | High opacity overlay / low contrast | Render titles with pure `#ffffff` text, dark backdrop pill (`rgba(15,23,42,0.85)`), and 2px border. |
| **6** | Low-quality or blurred text | Heavy shadowBlur on small text | Zero blur on small text (<30px). Reserve blur for titles >70px only. Always render at 1080p native. |
| **7** | Secondary character static during shock | Pose not reacting to event | Animate torso recoil $+8^\circ$, switch to `POSES.handsOnHead` or `POSES.shrug`, add trembling offset. |
| **8** | Deadlift motion looks lifeless | Static barbell geometry | Animate barbell bending with quadratic arc `quadraticCurveTo`, floor rumble particles, and crouch-to-stand IK. |
| **9** | Muscle fibers look like electric wires | Thin straight linear strokes | Draw organic anatomical bundles with layered muscle striations and opaque label backing chips. |
| **10** | Overlapped text on medical overlays | Text intersecting anatomical art | Position callout cards outside the bounding box of the graphic with leader pointer lines. |
| **11** | Doctor character static and dead | Zero movement during dialogue | Add breathing sway (`breathe(p, t)`), head nodding, and arm gesture (`prop: 'pointer'`). |
| **12** | Knee diagram text overlapping borders | Text placed too close to joint | Maintain minimum 40px margin from joint nodes and encase labels inside rounded pill cards. |
| **13** | Scared character looks angry | Wrong brow angle in expression | Scared expressions require `brows: 'worried'` (arched upward) and `eyes: 'ring'`, never `brows: 'angry'`. |
| **14** | Static clinical scene | Lack of camera move or atmosphere | Add subtle camera push-in (`cam.z = 1 + 0.05*t`), dust particles, and ambient monitor light glow. |
| **15** | Progress bar tangled with text | Bar and value share same $Y$ coordinate | Stack label strictly above or below the bar with 24px vertical clearance. |
| **16** | Sirens sound but scene looks static | No emergency visual cues | Render Fire Engine vehicle silhouette in background with sweeping red/blue strobe lighting cones. |
| **17** | Warehouse looks like a flat black box | Absence of architectural detail | Draw industrial saw-tooth roof, corrugated siding lines, glowing multi-pane windows, and roll-up doors. |
| **18** | Firefighters scene static / overlapping | Multiple figures on same depth plane | Stage firefighters in midground and foreground layers with proper scale ($s=1.8$ vs $s=1.2$) and contact shadows. |
| **19** | Hero looks sad entering burning building | Inappropriate expression | Set `expr: 'determined'` or `'confident'` with focused eyes and upright posture. |
| **20** | Sensor readout text overlaps dial border | Rectangular box exceeds dial width | Apply inscribed chord constraint: $X_{\text{max}} = \sqrt{R^2 - Y^2} - 25\text{px}$. |
| **21** | Missing narrative dilemma text | Spoken choice not visually mirrored | Render split dilemma cards ("SAVE YOURSELF" vs "LIFT THE RAFTER") timed to the voiceover timestamps. |
| **22** | Lifted metal beam does not move | Object coordinates static | Interpolate beam $Y$ coordinate upward: `lerp(GY - 20, GY - 260, prog(t, 0.4, 2.0))`. |
| **23** | Inconsistent collapse exterior location | Scene jumps to unrelated backdrop | Reuse exact warehouse exterior location coordinates and fire truck silhouettes for scene continuity. |
| **24** | Trajectory chart labels cut by lines | Curve line crosses through text | Draw opaque pill chip (`rr(g, x-w/2, y-18, w, 36, 8)`) behind every curve point label. |
| **25** | "Look at your hand" lacks direct address | Character looks away from audience | Turn character facing camera, raise arm toward viewer, and create direct fourth-wall connection. |
| **26** | Ending text looks cheap / low-spec | Plain unstyled text | Encase conclusion statement in premium rounded dark slate card with golden accent rule and 22px Nunito typography. |
| **27** | Like & Subscribe buttons un-animated | Static CTA graphic | Like button pops with scale bounce (`ease.outBack`) on "like"; Subscribe button pulses with white/red glow on "subscribe". |
| **28** | Energy/soda cans look like AA batteries | Flat silver cap + bare bolt | Use `drawBeverageCan()` (chamfered shoulder neck, oval lid, pull-tab, diagonal graphics, condensation). |
| **29** | Hero organs look like glowing neon toys | 24px `healthicons` scaled to 400px+ | Use `drawAnatomicalHeart()`, `drawAnatomicalKidneys()`, `drawAnatomicalStomach()` from `longform.js`; reserve `healthicons` for `<= 110px` badges. |
| **30** | Blood vessels look like sewer pipes | Flat straight `rr()` rectangles | Use `drawAnatomicalArtery()` (undulating tunica media smooth muscle rings, endothelium, biconcave RBCs). |
| **31** | Nervous system looks like electric wires | Straight `seg()` sticks / detached hands | Use `drawNervousSystemAnatomy()` (curved brachial/sciatic plexuses + traveling action-potential nodes). |
| **32** | Human X-ray body looks like SpongeBob / Kung Fu Panda | Wide puffy torso or sparse internal skeleton | Use `engine/anatomy.js` (`drawHumanAnatomyLayer` / `drawHumanAnatomySilhouette`): separate Vitruvian 7.5-head layers (`veins`, `bones`, `skin`, `muscle`, `arteries`, `joints`, `organs`, `xray`). |
| **33** | 9:16 mobile labels unreadable or out of sync | `<28px` text or un-synced crash beats | Enforce `>= 30px` labels on 9:16, lock events to `wordTime()`, never reuse identical bare charts, and pair crash lines with `crash` SFX. |
| **34** | Ear or Lungs look like cartoons/sticks | Wire pinna, 2-blob symmetric lungs | Use `drawRealisticEar()` (temporal cutaway, ossicles, 2.5-turn cochlea) & `drawRealisticLungs()` (3-lobe right, 2-lobe left w/ cardiac notch, C-ring trachea, diaphragm). |
| **35** | ECG monitor trace looks static / frozen | Constant-alpha buffer without sweep beam | Use `ui2d.js` `ecgMonitor()` with sweeping erase bar, bright stylus dot, systolic/diastolic BP bounce, and dynamic heart LED. |
| **36** | BG audio / SFX drops to 0 abruptly at cuts | `sil_mask` on short `<0.8s` beat or unpadded `amb` | Apply `sil_mask` (`0.15` floor, raised-cosine `0.45s`) only on holds `>= 0.8s`, and crossfade `amb` beds (`±0.22s` equal-power). |
| **37** | MC mouth moves silently before/during narration | Broad `talkAmount` window on third-person narrator | Lock `talkAmount()` to `[w.start+0.04, w.end-0.02]` and drive mouth (`talk`) strictly on in-character dialogue lines. |

---

## 🔍 Visual QC Checklist (Run on Every Contact Sheet)

Before running the final video render, execute:
```bash
node render.mjs --project projects/<name> --sheet --scale 0.5
```
Open and read the resulting PNGs in `build/sheets/` and verify:
- [ ] **No Overlaps:** Check every text label, progress bar, and card for minimum 24px clearance.
- [ ] **Character Rigging:** Check all limbs for natural IK angles. No straight diagonal streaks to frame edges.
- [ ] **Grounding:** Every standing figure has an ellipse shadow at their feet.
- [ ] **Lighting:** Rim lights glow consistently on the lit contour (golden amber `#ffaa00`).
- [ ] **Typography:** All text is sharp, high-contrast, and contained within pill or card boxes.
- [ ] **Framing Variety:** Alternates dynamically across Wide, Medium, Macro, BigFace, and Blueprint shots.
- [ ] **Anatomy & Vessel Micro-Detailing:** Organs show deep gyri/haustra/bronchial texture (zero bright flat Lego shapes), vascular trees have multi-tier capillary density (`drawMicroArbor`), limbs have fit-bodybuilder forearm/calf taper (no pinches or puffy bloat).
- [ ] **Post-Render Thumbnail QC (`tensor-outplay-thumbnail`):** Generate `thumb_<slug>_1080x1920.png` via `make_thumbnail.py`, inspect at `120px` mobile-feed preview, confirm 3-colour Anton hierarchy (`Y = 150–700`), zero ghost text, clean MC cutout edge, and hero object visibility.
