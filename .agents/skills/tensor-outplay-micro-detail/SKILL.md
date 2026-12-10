---
name: tensor-outplay-micro-detail
description: Upgrade elements of Tensor Outplay "What If" animated videos (9:16 Shorts and 16:9) with premium micro-detail (lighting layers, texture, secondary motion) while keeping the channel's existing visual style, layout, palette, typography and timing exactly as they are. Use whenever a scene, object or character looks flat, basic or "AI slop", or when asked to polish, upgrade or add detail to any animated element.
---

# Goal
Make every element look hand-crafted and premium WITHOUT changing the channel's look.
Micro-detail is ADDITIVE. It adds layers on top of what exists. It never redesigns.

# Rule 0: STYLE LOCK (do this before touching any element)
1. Read the existing project source (scene files, CSS, GSAP timelines). Do not work from memory.
2. Write `STYLE_LOCK.md` in the project root. Extract real values from the code, never invent them:
   - palette hex codes (background, text, accent colours and what each means)
   - font family, weights, letter-spacing, glow/shadow values of the two-line header
   - header positions (y, alignment), safe margins
   - each scene's composition: where the hero object sits, its silhouette and scale
   - easing curves, durations, stagger values, scene order and total runtime
3. Treat everything in STYLE_LOCK.md as CONSTANTS. You may not change them.

Observed channel style (verify against the code, then keep):
- Deep near-black navy background with a sparse starfield and faint grain / dot texture
- Two-line header at the top: small, wide-tracked, muted grey-beige caps label above a large bold title with a soft coloured glow
- Colour has meaning: red = danger/failure, green = timer/safe-state numbers, yellow/gold = pressure/warning, cyan = science highlight/callouts
- Flat-vector hero objects with clean silhouettes, soft glows, thin outlined HUD panels, thin callout lines with a small label
- One hero object per scene, centred, with generous empty space
- Short bold uppercase captions, no clutter

# Rule 1: ADDITIVE ONLY
Allowed: add gradient depth, form shadow, rim light, specular, ambient occlusion, texture, panel lines,
sub-parts, particles, secondary motion, soft glow on emissives, depth haze, subtle camera drift.
Forbidden: changing silhouettes, proportions, positions, palette hues, fonts, header layout, timings,
scene order, or adding new text, logos or decorative icons.
If a detail would change how the scene reads at a glance, drop it.

# Rule 2: HIERARCHY
- Hero object: maximum detail (all layers below)
- Supporting objects: medium detail, slightly softer
- Background: atmosphere only (haze, gradients, particles, parallax). No extra detail.
Details smaller than ~2 px at 1080x1920 vanish on a phone. Only add detail that survives at 540x960.

# Rule 3: SCIENTIFIC REALISM
Before animating any scene, read `references/science-realism.md` and follow it. Every object must look right
and behave correctly under real physics, chemistry and biology (gravity, inertia, thermal motion, correct
molecule geometry, real anatomy). Create FACTS.md and recompute every number shown. Accuracy appears through
structure and motion, never through new on-screen text.

# Detail layer stack (apply to every hero object, in order)
1. Base fill with gradient, never a flat colour
2. Form shadow on the side away from the key light
3. Rim light, a thin cool edge light opposite the key light
4. Specular glints on glossy parts
5. Ambient occlusion where parts meet and in crevices
6. Soft cast shadow or glow on neighbouring surfaces
7. Surface texture (SVG feTurbulence grain, panel lines, noise, dot pattern matching the background grain)
8. Controlled imperfection (uneven window lights, slight asymmetry, wear)
Use ONE key-light direction for the whole video (match the existing frames; default top-right).

# Per-object micro-detail checklist
- Aircraft: fuselage panel lines and rivet rows, window frames with uneven warm glow, engine inlet ring with visible fan blades and exhaust cone, wing flaps and winglet, red/green nav lights with white strobe, tail livery detail, fading contrail, heat shimmer
- Earth/planet: 2 cloud shells at different speeds, ocean specular glint, terminator line with night-side city lights, coastline noise, atmosphere rim glow (fresnel), orbiting particles
- Human anatomy: translucent body silhouette with edge glow, bone gradient and joint highlights, organs pulsing (breath/heartbeat), vessels, scanline sweep, HUD ticks and callout endpoint dots
- Ear/biology: depth layers, translucent membranes, pressure rings expanding, cochlea spiral with fluid shimmer
- Vehicles: body gradient with window reflection streak, wheel rims with spokes and tread, headlight cones with dust-in-beam particles, brake-light glow, exhaust smoke, wet-road reflection
- Buildings: per-window random on/off and warm/cool variation (seeded), rooftop antennas and details, haze between layers, bloom on lit windows
- HUD/UI panels: glass panel (blur, 1 px inner border, subtle gradient), glow on key numbers, tabular numerals
- Stick figures / characters (16:9 & 9:16 explainers): keep exact line weights & locked blue hoodie spec (`rig2d.js`), add raglan seams, fold shadows, specular key edge light, under-collar ambient occlusion, translucent head radial shading (`bigFace`), blink, chest breathing, and drawstring sway follow-through.
- Studio engine builders (`engine/anatomy.js` & `engine/longform.js`): prefer `drawHumanAnatomyLayer()` (8-head classical athletic `crown -410 -> soles +410`), `drawOrbitalEarth()`, `drawMolecularSphere()`, `drawRealisticEar()` (translucent cyan glass temporal shell), `drawAerodynamicCar()`, and `drawWidebodyJetliner()` over ad-hoc primitive stubs.
- Glass / Vault Enclosures: 3D-perspective roof & side bevel planes, corner brackets, dual-pin hinge block + hydraulic strut when open, knurled socket collar, corner bolts, and recessed bezel readout (never a bare tilting rectangle).
- Smartphones / Devices: Edge-to-edge OLED screen, thin brushed-titanium bezel + hardware buttons, Dynamic Island pill, lockscreen/widget typography, frosted push-alert card with separated app label and timestamp, and diagonal glass glint (never thick Nokia-style slabs).
- Fintech / Ledger HUDs: Brushed dark-titanium card + gold EMV chip + live growth sparkline + hairline column dividers and tabular numbers (never generic stacked blue boxes).
- Working-Class / Foreclosed Homes: Horizontal clapboard siding, shutters, eaves + gutter/downspout, porch overhang, foreclosure door notice, and stacked moving boxes so displaced characters look displaced rather than begging.
- Anything not listed: apply the layer stack above, using real-world reference for its parts

# Motion micro-detail (`motion-doctrine` + `cut-the-curve` + `gsap-timeline` discipline)
- Replace linear easing with `ease.power4Out`, `ease.expoOut`, `spring()`, and `anticipationPop()`, preserving exact shot windows
- 80-150 ms stagger (`waterfall()`) on grouped parts, `nudgeCurve()` for group slides, and `cutCurve`/`zoomThrough`/`inverseZoom`/`rackFocus` velocity-matched seams obeying the Z scale-sign rule
- Secondary motion: smoke, wobble, dust, flicker, drawstring/cloth follow-through
- Slow parallax on 2-3 `layer()` depth planes (`cameraRig()`); zero idle breathing wobble on static props
- Do not add new scene beats, extend runtime, or allow rays/beams to slice across `hudHeader` (`Y < 385`)

# Technical rules (deterministic rendering)
- All animation must be seekable (GSAP timelines or the project's frame adapter). No wall-clock CSS animations, no setInterval, no unseeded Math.random. Use a seeded RNG so every render is identical.
- Render and review at 1080x1920 with deviceScaleFactor 2.
- Heavy SVG filters (feTurbulence, big blurs) are expensive. Bake static textures once into a cached layer, animate only transforms and opacity.
- Build each element as a reusable function/component with parameters, not copy-pasted shapes.
- Code length is unlimited. Never simplify a shape to save lines.

# Workflow (mandatory)
1. STYLE LOCK, then screenshot the CURRENT frame of the scene as `before.png`.
2. Build the hero element as an isolated asset page. Screenshot at 200 % zoom. Check every item in its checklist.
3. Drop the upgraded element into the scene. Screenshot as `after.png`.
4. Regression check against before.png:
   - silhouette, position, header text, colours and layout must be unchanged (compare downscaled to 135x240; if visibly different, you drifted, revert the change)
   - the only difference should be added depth, texture and light
5. Review `after.png` at 540x960 and at ~120 px wide. Fix anything that is cluttered, muddy or lost.
6. Max 3 iterations per element, then move on. Render the final video only when all scenes pass.

# Quality checklist (all must pass)
- [ ] Silhouettes, composition, palette meaning, fonts, header layout and timings identical to STYLE_LOCK.md
- [ ] Every hero element uses all 8 layers; background elements stay atmospheric
- [ ] One consistent light direction across all scenes
- [ ] Detail is visible at 540x960 and nothing is cluttered at 120 px wide
- [ ] No new text, icons or decorations were added
- [ ] Render is deterministic (two renders produce identical frames)
- [ ] 3 scenes compared side by side feel like the same video

# Output
Report per scene: what detail layers were added, before/after screenshot paths, and confirmation that STYLE_LOCK.md values were not changed.
