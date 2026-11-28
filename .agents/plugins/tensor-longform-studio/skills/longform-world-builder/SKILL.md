---
name: longform-world-builder
description: Visual toolkit reference for Tensor Outplay Long-Form episodes — offline d3-geo world maps, Iconify Lucide/Tabler SVG props, front/seated/animal character rigs, micro-acting expressions, architectural sets, realistic fire, and HyperFrames/player.js velocity transitions.
---

# Long-Form World Builder — API & Visual Cookbook

Use these functions inside `scenes/acts/act_XX_<name>/*.js` alongside `/engine/core.js`, `/engine/rig2d.js`, `/engine/fx2d.js`, `/engine/ui2d.js`, and `/engine/longform.js`.

---

## 1. Offline World Maps & Curved Arcs (`longform.js`)
Call `await preloadWorldMap()` at top-level of any shot file using maps:
```js
import { registerShot } from '/engine/core.js';
import { preloadWorldMap, drawWorldMap, eraBadge, citationStrip } from '/engine/longform.js';

await preloadWorldMap();

registerShot('s042', {
  draw(g, t, info) {
    drawWorldMap(g, t, {
      projection: 'natural', // or 'globe'
      rotate: [-10 - t * 6, -20, 0],
      pins: [
        { lon: -74.0, lat: 40.7, label: 'NEW YORK', color: '#7ee8ff' },
        { lon: 139.7, lat: 35.7, label: 'TOKYO', color: '#ffd026' },
      ],
      arcs: [{ from: [-74.0, 40.7], to: [139.7, 35.7], start: 0.4, dur: 1.8, color: '#ffaa00' }],
    });
    eraBadge(g, t, { era: 'DAY 14', loc: 'GLOBAL SPREAD' });
    citationStrip(g, t, { str: 'Source: NOAA Flight Density Dataset, 2024' });
  }
});
```

---

## 2. Crisp Vector Props (`drawIconProp`: `lucide` + `healthicons` Medical Pack)
Replace crude hand-drawn shapes with `lucide` UI/prop vectors OR **`healthicons`** medical anatomy icons rendered directly onto `<canvas>`:
```js
import { preloadIcons, drawIconProp } from '/engine/longform.js';
await preloadIcons('lucide');
await preloadIcons('healthicons');
// Inside draw():
drawIconProp(g, 'flame', 960, 460, 120, { color: '#ff9f43', strokeWidth: 2.2, glowAmt: 16 });
drawIconProp(g, 'nerve', 520, 460, 160, { pack: 'healthicons', color: '#7ee8ff', glowAmt: 16 });
// HealthIcons anatomy examples: 'nerve', 'heart-organ', 'heartbeat', 'heart-cardiogram',
// 'stomach', 'intestine', 'intestinal-pain', 'lungs', 'kidneys', 'liver', 'joints', 'skeleton', 'spine', 'blood-cells', 'antibody'
```

---

## 3. Extended Character Rigs & Companions (`rig2d.js`)
- **Full-Body Front View (4th Wall / Questioning Gestures):**
  `drawFigureFront(g, { x: 960, y: 840, s: 1.25, outfit: CAST.mc, expr: 'determined', talk: talkAmount(info.globalT), blink: blinkAt(t), shrug: 0.8, tilt: 0.06, inspectHands: 1 })` *(supports dynamic `shrug`, `tilt`, and `inspectHands` questioning poses — never leave front characters frozen stiff!)*
- **Grounded Collapsed / Fallen Character (`drawCollapsedFigure`):**
  `drawCollapsedFigure(g, { x: 880, y: GY, facing: 1, s: 1.2, outfit: CAST.mc, expr: 'sleepy' })` *(ALWAYS use this for unconscious/fallen figures on the ground — never `rot: 1.45` on a standing figure, which floats around its hip pivot!)*
- **Seated Behind Desk / Table / Stool ONLY:**
  `drawSeatedFigure(g, { x: 640, y: 760, outfit: CAST.maya, expr: 'blush' }, 650)` *(ONLY call when a visible chair, stool, counter, or desk reaches `clipY`; standing spectators MUST use `drawFigure()`!)*
- **Age Progression:** Add `age: 'elder'` to any outfit (`{ ...CAST.mc, age: 'elder' }`).
- **New Comedy / Emotional Expressions:** `'deadpan'`, `'blush'`, `'crunchy'`, `'awestruck'`, `'annoyed'`.
- **Animated Companion Animals:**
  `drawAnimal(g, { type: 'cat', x: 1180, y: 780, s: 1.15, t, color: '#e67e22', blink: blinkAt(t, 4.1) })` (`'cat' | 'bird' | 'dog'`).

---

## 4. Anatomical Diagrams, High-Craft Props & Studio Sets (`fx2d.js` + `longform.js`)
- **Anatomical & Medical Vector Diagrams (`longform.js`) — Mandatory for Biology:**
  - `drawMuscleBundle(g, t, { x, y, w, h, tear: prog(...) })` — tapered muscle belly, tendons & fascicle tears (never draw straight "electric wire" bars!).
  - `drawKneeJoint(g, t, { x, y, s, grind: prog(...) })` — true femur condyles, patella, meniscus cartilage & Charcot microfractures (never use cartoon `bone` icons!).
  - `drawAbdomenAppendix(g, t, { x, y, s, swell: prog(...) })` — anatomical colon arch, cecum & swelling crimson vermiform appendix inside torso silhouette.
- **High-Craft Macro & Story Props (`fx2d.js` + `longform.js`):**
  - `brassKettle(g, x, y, s, t, { burner: true, steam: true })` — metallic domed kettle with specular sheen, finial lid, tubular spout, gas flames & billowing steam.
  - `drawHandGrip(g, x, y, { s, sleeveColor, rim, heat })` — articulated curled fingers + thumb gripping pipe/handle/I-beam (never boxy mittens!).
  - `drawBleedingWound(g, t, x, y, { len, angle, dropDist })` — visible jagged cut + falling crimson blood droplet.
  - `cinematicTitleReveal(g, t, { title, hook, sub })` — sweeping god-ray sunset skyline reveal for big "What If...?" premise openings.
- **Architectural & Broadcast Sets:**
  - `cafeStorefront(g, t, { sign: 'CORNER CAFE', floorY })`
  - `classroomChalkboard(g, t, {}, (g, x, y, w, h) => { /* animated chalk art */ })`
  - `newsDesk(g, t, { banner: 'BREAKING NEWS', camLabel: 'LIVE FIELD CAM · CH 04', sub: '...' }, drawScreen)` *(includes TV bezel, mic/papers, LIVE pill & CRT scanlines)*
  - `sepiaFlashback(g, t, (g, t) => { /* 1940s historical world */ })`
  - `realisticFire(g, t, { x: 800, y: 780, w: 320, h: 240 })`
  - `dotMatrix`, `rubberStamp`, `thoughtBubble`, `polaroidFrame`, `animeBurst`, `bonkCloud`, `splitComparePanel`, `youtubeEndScreen` *(all default to readable upright `FONTS.ui` / `FONTS.title` — never cramped italic serifs!)*
- **Vitruvian 8-Head Anatomy & Science/World Micro-Detail Engines (`anatomy.js` + `longform.js`):**
  - `drawHumanAnatomyLayer(g, layerName, cx, cy, s, t, o)` (8-head classical athletic proportions `crown -410 -> soles +410` across `'veins'`, `'bones'`, `'skin'`, `'muscle'`, `'arteries'`, `'joints'`, `'organs'`, `'xray'`)
  - `drawOrbitalEarth(g, cx, cy, r, t, o)` (sun-night terminator, `d3-geo` biomes, city lights, 2 cloud shells, escaping $\text{O}_2$ / staying $\text{N}_2$ dumbbells)
  - `drawMolecularSphere()`, `drawAerodynamicCar()`, `drawWidebodyJetliner()`, `drawRealisticEar()` (translucent cyan glass temporal cutaway), and `drawRealisticLungs()`.

---

## 5. Semantic Visual Discipline
- **Match Narration Strictly:** Only call `drawWorldMap` when discussing geography/clusters; biological scripts MUST show anatomical visuals (`drawMuscleBundle`, `drawKneeJoint`, `drawAbdomenAppendix`).
- **Keep 2.5D Style Cohesion:** Avoid close-up `figure3D` cylinder puppets (use `three-kit.js` strictly for architectural establishing shots or distant silhouettes).
