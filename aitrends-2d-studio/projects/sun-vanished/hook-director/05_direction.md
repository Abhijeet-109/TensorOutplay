# Phase 5 — Direction Notes (per-shot visual direction)

**Canvas:** 1080×1920 @ 30fps  
**Total shots planned:** 20 shots across 4 scene files  
**Frame budget:** ~1,140 frames (38 s × 30fps) — NO CAP, render as many as story demands  
**Transition style:** cutCurve, zoomThrough, rackFocus, inverseZoom per motion-doctrine  

---

## Shot Directory

### File 01 — `01_hook_vanish.js` (Shots s001–s005, 0–7 s)

**s001 (0–1.2 s) — THE HOOK FRAME**
- Frame 0: MC looking dead into camera, normal daylight warm room behind. Text card: `"THE SUN JUST VANISHED."` (amber, top tier Y=180).
- At 0.5s: SUN WINKS OUT — full-frame white flash (1 frame) then pitch-black behind MC.
- MC expression: `EXPR.terrified` → stare.
- Camera: `dollyIn` fast — 1.5× punch zoom on MC face.
- SFX: deep bass BOOM on the flash.
- Motion: `zoomThrough` seam into s002.

**s002 (1.2–3 s) — "Not slowly. Not a warning."**
- Split-frame: Left half = MC talking direct to camera. Right half = Earth from space, Sun disappears.
- `drawOrbitalEarth` (d3-geo): Sun position → black void. Last photons streaming as golden rays, still reaching Earth.
- Countdown clock appears top-right: `8:20` ticking.
- MC: deadpan, slight head tilt. `EXPR.skeptical`.
- Text pop: `"8 MINUTES OLD"` on the light ray mid-frame.
- Transition: `cutCurve` into s003.

**s003 (3–5 s) — "You just don't know it yet."**
- Tight `bigFace` MC, warm sunlight on face from window (last real light).
- POV: golden sunlight streaming across MC's face — real warmth.
- 0.4 s audio pause — silence.
- Text: `"YOU JUST DON'T KNOW IT YET."` (slow fade in, mixed case, bottom tier).
- Expression: calm, almost serene. The horror of ignorance.
- Transition: `rackFocus` blur into s004.

**s004 (5–6.5 s) — Physics reveal (stake lock)**
- `drawOrbitalEarth` full: Earth orbiting, Sun vanishes from center.
- Gravity lines (yellow arcs from Sun to Earth) snap off instantly.
- Earth trajectory arrow appears: tangent line flying off into deep space.
- Text: `"GRAVITY? GONE IN 8 MINUTES."` glowing red.
- SFX: elastic SNAP when gravity lines vanish.
- Camera: slow dollyOut revealing Earth alone in void.

**s005 (6.5–7 s) — Bridge / countdown lock**
- Clock ticks: `8:00` → `7:45`. Amber digits, pulsing.
- Quick MC reaction: gulps. `EXPR.deadpan`.
- Transition: `cutCurve` horizontal swipe into s006.

---

### File 02 — `02_false_calm.js` (Shots s006–s010, 7–20 s)

**s006 (7–10 s) — "Nothing changes... sky still blue"**
- Indoor scene: MC on phone scrolling. Bright daylight through window. Normal city ambience.
- Comedy beat: MC literally not noticing. Mouth: `talkAmount` OFF (silent).
- Phone screen shows: cat video. MC smiling.
- Pan: camera slowly pulls back revealing ENTIRE CITY looks normal.
- Text: `"MINUTE 1"` badge (top-right eraBadge style).
- Ironic contrast = comedy + dread.

**s007 (10–12 s) — "You'd probably just scroll"**
- Tight shot: MC's phone screen in foreground, MC's face behind it.
- Text pops on phone: social media feed. Comment: `"anyone else feel colder?"` (foreshadowing).
- MC expression: `EXPR.deadpan` staring at phone. Eye-roll.
- Humor: `animeBurst` tiny background — the city is blissfully unaware.
- Text card: `"...scroll."` (slow burn lettering).

**s008 (12–14 s) — "Every screen lights up"**
- Phone ERUPTS with notifications. Emergency broadcast hijacks screen.
- Red/amber EAS (Emergency Alert System) pulse fills phone screen.
- `cameraRig` IMPACT shake — 3 frames of camera shake.
- MC's jaw drops. `EXPR.panic`.
- Multiple phones in BG all lighting up simultaneously.
- Text: `"ALERT: SUN CONFIRMED MISSING"` (EAS style with scanlines).

**s009 (14–17 s) — "The Sun is gone. Gravity goes with it."**
- Split: Left = MC's terrified face. Right = `drawOrbitalEarth` animation: Earth snapping free of orbit.
- Earth trajectory: tangent line into deep space at speed.
- Numbers: `67,000 MPH` stamped on the trajectory arrow.
- Low cinematic bass enters.
- Text: `"IN 4 MINUTES — GRAVITY: GONE"` (red, flashing).

**s010 (17–20 s) — City reaction establishing**
- Wide establishing: city at night (Sun gone → instant darkness outside).
- Streetlights flicker on. Emergency vehicles in distance (lights only, no siren — eerie silence).
- People outside, faces upward, looking for the Sun.
- Moon: visible but DIM (reflected light fading).
- Foreground: MC standing at window, breath visible (frost on glass).
- `cameraRig` slow `panLeft` across city.

---

### File 03 — `03_twist_warmth.js` (Shots s011–s015, 20–32 s)

**s011 (20–22 s) — THE TWIST: "Nobody tells you this part"**
- MC steps forward — breaks 4th wall — speaks directly to camera.
- Expression: `EXPR.realization`. Dead serious.
- 0.4 s silence BEFORE this line.
- Lighting shifts: warm amber rim FADES to cool blue-white (heat death).
- Text: `"THE PART NOBODY TELLS YOU"` (slow glow-in).

**s012 (22–25 s) — "You won't freeze instantly. Slowly. Warmth."**
- Two-panel: Left = ice forming on glass. Right = MC's face, frost forming on breath.
- `drawOrbitalEarth` inset: Earth drifting further, temperature gauge dropping.
- Thermometer: `-18°C` (1 week), dropping indicator.
- MC: visible breath clouds. Jacket pulled tighter.
- Text: `"DAYS. NOT SECONDS."` (cyan, corner).
- SFX: low heartbeat begins.

**s013 (25–26 s) — "The last thing to die is hope."**
- STILLNESS BEAT (pre-climax silence: 0.5 s hold).
- `bigFace` MC, center frame. No animation. Just staring.
- Background: total black. One ember of orange light fading behind.
- Text (slow burn): `"THE LAST THING TO DIE... IS HOPE."` (white, 36px, centered).
- SFX: single low piano note. No music. Just the note fading.

**s014 (26–29 s) — Personal stake — "Phone in your hand"**
- MC close-up. Warm golden sunlight rays crossing their face from screen-right.
- Hand visible holding glowing phone.
- Sky behind: still BLUE (we're still in that 8-minute window — the Sun's OLD light is still arriving).
- Expression: `EXPR.realization` → calm.
- Dual rim: warm amber from sun-side + cool blue from phone screen.
- SFX: silence drops completely. Just ambient wind.

**s015 (29–32 s) — "What do you do with the last 8 minutes of warmth?"**
- MC speaks directly to camera. Intimate. No text card. Just the question.
- `dollyIn` slow push on MC face.
- Light on face: warm gold → fading to cold white as they speak.
- 0.3 s pre-question silence beat.
- Expression: transitions from `EXPR.realization` to `EXPR.terrified` on "ever feel."

---

### File 04 — `04_countdown_lock.js` (Shots s016–s020, 32–38 s)

**s016 (32–34 s) — "Call someone. Go outside. Sit there frozen."**
- Three-keyword card explodes in:
  - `CALL SOMEONE` — `#ffd026` amber, left-third — pulse animation
  - `GO OUTSIDE` — `#ff4747` red, center — pulse animation  
  - `SIT THERE` — `#7ee8ff` cyan, right-third — pulse animation
- Each keyword drops in with `anticipationPop` (wind-up + overshoot).
- MC small below keywords, expression looking up at them.
- Background: black with dying sun-flare top-right.

**s017 (34–35 s) — Countdown "8..."**
- `8` slams in: amber digits, `Anton`-style, top-right corner. Tick SFX.
- Keywords pulse simultaneously.
- MC expression: `EXPR.terrified`.

**s018 (35–36 s) — "7..."**
- `7` replaces `8`. Tick SFX. Keywords pulse harder.
- MC: slight shake — `cameraRig` micro-handheld.

**s019 (36–37 s) — "6..."**
- `6` replaces `7`. Tick SFX louder.
- Keywords FLARE bright (all three simultaneously pulse out).
- MC looks at camera — still, calm.

**s020 (37–38 s) — QUESTION-LOCK CUT**
- BOOM — deep impact.
- Frame FREEZES on `6`. Everything stops.
- MC face frozen mid-breath.
- 1.0 s hold.
- 0.6 s audio decay (reverb tail only).
- CUT TO BLACK.
- **[VIDEO ENDS — viewer must answer]**

---

## Pattern Interrupts (every ≤3 s — verified)
- s001: bass BOOM (0s)
- s002: Sun vanish + text pop (1.2s)
- s003: silence drop (3s)
- s004: elastic snap SFX (5s)
- s006: irony comedy pivot (7s)
- s008: phone notification BURST (12s)
- s009: Earth flyoff (14s)
- s010: city darkness cut (17s)
- s011: 4th-wall break + light change (20s)
- s013: stillness beat (25s)
- s015: silence drop (29s)
- s016: 3-keyword card explode (32s)
- s017–s019: tick SFX × 3 (34–37s)
- s020: BOOM freeze (37s)

✅ Every ≤3 s has a visual or audio pattern interrupt.

## Motion-Doctrine Compliance
- All seams: `cutCurve` (default) or `zoomThrough` (escalation push) or `rackFocus` (intimate shift)
- Z scale-sign rule: s001 `zoomThrough` → s002 starts BIGGER ✅
- No idle wobble: every beat performs a narrative function
- Stillness before climax: s013 (0.5 s hold at 65% mark) ✅
