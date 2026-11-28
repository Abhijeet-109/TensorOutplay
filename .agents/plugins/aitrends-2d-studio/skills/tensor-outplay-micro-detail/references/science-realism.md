# Scientific Realism Pass (read after STYLE_LOCK.md, before touching any scene)

Principle: the channel is "Science • Space • Impossible Scenarios". Every object must look right AND behave
the way real physics, chemistry and biology say it would. Accuracy is shown through animation and structure,
NOT through extra text. Do not add new on-screen words, labels or numbers.

# Step A: FACTS.md (mandatory, before animating)
For every scene write one line: claim on screen -> real formula/value -> source of truth.
Recompute every number shown (Dalton's Law, ISA barometric altitude $P(h) = 101.325(1 - 2.25577\times 10^{-5}h)^{5.25588}$, ideal gas $v \propto \sqrt{T}$, kinematics $y = \frac{1}{2}gt^2$). If a number or label is inaccurate or causes viewer ambiguity (e.g. showing `"~15s left"` inside a `"5 seconds"` video), fix it explicitly and report it to the user.
- Verified atmospheric baseline (`lost-oxygen-5s` example): Dry sea-level air is `20.95% O₂ (~21%)`, `78.08% N₂`, `0.93% Ar`, `0.04% CO₂`. Removing `O₂` drops sea-level pressure by **~21%** to **$80.10\text{ kPa}$**, equivalent to **~1,944 m (~1,950 m)** ISA altitude (whereas `82.3 kPa` would be `~1,712 m`, and `79.5 kPa` is `2,000 m`).
- Always ensure kinetic header readouts (`hudHeader`) keep a clear safe channel below (`Y >= 385` for particle/laser/UV beams or alpha-fade top edges so rays NEVER slice through header text).

# Physics and kinetic rules
- Pick ONE world scale per scene (e.g. character 1.75 m = N px) and derive all speeds from it.
- Falling things: y = 0.5 * g * t^2, g = 9.81 m/s^2. Add air drag for light objects (dust, paper, glass).
- Debris: random initial velocity, angular velocity (rotation), restitution ~0.3 on bounce, dust puff + small sparks at each impact, smaller fragments spawn from larger ones. Seeded RNG only.
- Inertia and follow-through on everything: cloth, hair, antennas, cables, smoke lag behind the body that drives them. Anticipation before big moves, settle after.
- Motion blur on anything faster than ~1 body-length per 100 ms (fan blades, wheels, UV beams, falling slabs). Use 3-5 ghost samples with falling opacity.
- Gas kinetics: particle speed ~ sqrt(temperature). Hot = fast and jittery, cold = slow. Random walk with collisions, never straight-line drifting.
- Sound/pressure: draw as expanding rings or compression bands (alternating dense/sparse), not decorative waves. Amplitude falls with distance.
- Heat: shimmer distortion above hot surfaces (lava, exhaust) using displacement, plus rising convection particles.
- Fracture (concrete/bridge/crust): cracks start at stress points and branch (Voronoi/Lichtenberg style), then spalling, then slabs. Rebar stays after concrete falls. Never a uniform fade-out.
- Cables under tension are straight; slack cables hang as a catenary y = a*cosh(x/a). When anchors fail, show whip-back.
- Engines: piston position x = r*cos(theta) + sqrt(l^2 - r^2*sin^2(theta)) (crank radius r, rod length l). Show intake / compression / power / exhaust. When combustion stops, the crank keeps turning on flywheel inertia then decays exponentially, never stops instantly.
- Jet engine: fan and compressor blades spin with blur. On flame-out the glow in the combustor fades first, then RPM decays exponentially to a lower windmilling rate (air still turns the fan), exhaust glow and heat shimmer disappear, cabin lights flicker, then emergency lighting. Aircraft keeps moving and slowly pitches down into a glide (momentum), not a hard stop.

# Chemistry and atoms
- Draw atoms as shaded spheres: gradient with offset highlight, soft rim, ambient occlusion where they touch. Keep the channel's existing element colours; make RELATIVE sizes correct (Ca larger than Si, Si larger than O).
- Bonds: correct geometry. O2 = two atoms joined by a double bond. O3 = bent molecule, ~117 degrees. Si-O in silicates = tetrahedral units (a Si centre with 4 O corners), not a flat square grid. Calcium silicate hydrate is a layered, slightly disordered structure with Ca ions between silicate chains, so draw an imperfect lattice with small offsets, not a perfect checkerboard.
- Thermal vibration: every atom jitters around its rest position (amplitude grows with temperature). Bonds stretch and compress slightly like springs.
- Reactions: show energy before change (glow/pulse), bond stretch, break, fragments recoil with conserved momentum, new bonds snap in with a short flash.
- Combustion: needs fuel + O2 + ignition. With ~1 % O2 the spark fires but the flame front never forms: show the spark arc, a weak blue flicker that dies, unburnt fuel droplets.
- Atmosphere stripping: only O2 leaves. Show O2 as red dumbbells accelerating outward with short trails and N2 as blue dumbbells staying put. Counts follow the on-screen percentage.
- Ozone layer: O3 absorbs UV, splits to O2 + O. "Shattered" = O3 molecules breaking in a spreading wave while UV photons (short sine wavepackets, violet) pass through gaps and reach the surface.

# Biology rules
- Lungs: bronchial tree branching to alveoli clusters; capillary mesh around alveoli; red blood cells as biconcave discs flowing in single file; blood colour shifts bright red (oxygenated) to dark red (deoxygenated); gentle breathing expansion; heartbeat pulse ~70 bpm that speeds up as oxygen falls.
- Brain/hypoxia (if shown): neurons dim and fire irregularly; keep it subtle, no gore.
- Ear (pressure shock): ear canal, tympanic membrane as a slightly conical thin membrane that bows under pressure difference, ossicle chain (malleus, incus, stapes) transferring motion, Eustachian tube leading away, cochlea spiral with fluid shimmer, pressure rings travelling in. Eardrum bulge must follow the pressure value in the scene.
- Skin / UV: translucent layers (epidermis, dermis), melanin grains, UV photons penetrating, DNA double helix with thymine dimer kinks, then reddening (vasodilation) spreading outward. Use soft subsurface-style glow.
- Human body: weight shift, breathing in the chest/shoulders, blink, micro head movement, hands never frozen. Panic gasp = faster, shallower breaths.

# Realism and material rules
- One key light (keep existing direction) + cool rim + warm bounce from the nearest emissive.
- Atmospheric perspective: farther buildings are lower contrast, bluer, hazier. Add a fog gradient at the base of the skyline.
- Contact shadows under every object that touches ground (characters, cars, debris). Cars and puddles get a faint mirrored reflection.
- Materials: concrete (aggregate speckle, stains, expansion joints), glass (gradient + diagonal reflection streak, a few windows reflect sky), metal (long thin highlights, darker edge), asphalt (grain, painted line wear), cloth (2-tone shading, folds, stitching), skin (soft warm gradient, no hard outline).
- Fire/lava: emissive core (white-yellow) -> orange -> dark red crust, glowing cracks, convection drift, ember particles that rise and fade, heat shimmer. Crust plates cool darker at edges.
- Buildings: windows vary (seeded) in brightness, warm/cool tint, blinds, some dark; rooftop HVAC, antenna with blinking red light, water tanks, fine edge highlights.
- Depth of field: very slight blur on far layers; keep the hero sharp.
- Everything keeps the existing flat-vector + grain look. Realism comes from layering, shading and behaviour, not from photo textures or a style change.

# Per-scene directives (from the current 16-frame sheet; keep every layout, header and timing)
- s001 / s004 / s006 (day city): add sun-ray volumetrics, cloud edge lighting, window glass sky reflections, rooftop details, grass blades and a contact shadow under the character. Character: cloth folds, shoe sole, breathing, hair/hood secondary motion.
- s002 (Earth): two cloud shells at different speeds, ocean specular glint, night side with city lights, fresnel atmosphere rim; O2 red dumbbells escaping, N2 blue dumbbells staying.
- s003 (lungs): bronchial tree, alveoli + capillary mesh, flowing RBCs, pulse, colour shift as oxygen drops.
- s004 (pressure panel): animated gauge needle with inertia; bar fill eases; fix the altitude equivalence in FACTS.md (about 1,700 m).
- s005 (ear): full anatomy above, eardrum bulge synced to pressure, ossicle motion, cochlear fluid shimmer.
- s007 (ozone): O3 bent molecules in the layer breaking, UV photons as wavepackets. FIX: beams currently cross the header text; render beams behind the header and fade them out in the header safe zone so the title is fully readable.
- s008 (UV body): skin layers, melanin, DNA thymine dimer close-up inset, reddening spread.
- s009 / s010 (night city, concrete): varied windows, haze, power-flicker; crack propagation, spalling, rebar exposure, dust clouds, bridge cables whip-back.
- s011 (calcium silicate): tetrahedral Si-O units, imperfect layered lattice, thermal vibration, bond-break shockwave when it fails.
- s012 (engines): 4-stroke cycle with valves, connecting rod, crank kinematics; spark without flame; exhaust and cars coasting on inertia with brake-light flare and wet-road reflections.
- s013 (jet): spinning fan blades with blur, combustor glow dying, RPM spool-down, nav lights, cabin lights flicker, nose-down glide, contrail breaking up.
- s014 (crust 45 % oxygen): visible strata with mineral grains (quartz/feldspar as SiO2 and aluminosilicate), oxygen atoms bound in the lattice, lava glow underneath with convection drift.
- s015 (collapse): slab physics with rotation and bounce, dust, sparks, lava ember updraft, character reacts to impacts.
- s016 (mascot): breathing, blink, pupil dilation as oxygen returns, hood fabric folds, soft rim light; keep the logo and eye style exactly.

# Gates (all must pass before final render)
- [ ] FACTS.md exists, every number recomputed, mismatches reported to the user
- [ ] No new text added; no header overlapped by any effect
- [ ] Every moving thing obeys the rule for its domain (gravity, inertia, thermal motion, decay curves)
- [ ] Atoms/molecules have correct relative size, geometry and bond type
- [ ] Biology shows real structure (not a generic blob) and responds to the scene's value
- [ ] Style Lock regression check still passes (silhouettes, palette, fonts, timings unchanged)
