# 01_REVIEW_CHECKLIST (visual rules lint cannot see; tick each at the 3B contact sheet; the owner adds lines here)
Built from the owner's own bug reports (Earth Stops 5s, Sun Disappears 5s, Sun Vanished).
- [ ] No black frame at any shot boundary (seam cuts / cross-fades only)
- [ ] Every character fully in frame, feet on the ground line, nothing half-cut at the frame edge, no floating props (mug in hand or on table)
- [ ] Every visible character has an expression + body language that fits the beat (brows + pupils, mouth moves while narrating);
      no smiling during disaster, crowds panic instead of partying
- [ ] MC close-ups: valid expr string, zoomed so the face reads, background unchanged
- [ ] Seated figures use drawSeatedFigure: legs visible, not sunk into the chair, mug size and handle direction correct
- [ ] HUD / chips never cover the hero asset (e.g. solar panels), sized with measure()+padding, no overflow, readable at 120 px wide, CTA options large
- [ ] Physics visuals correct: arrows coil BEHIND then IN FRONT of Earth (no straight arrow, no whole-portrait pans), bars complete, light waves not square-cut,
      freezes are real freezes (stopped: true), orbit shift is labelled and visible
- [ ] SFX mood matches the scene (no happy ding/pop/swish in horror)
- [ ] Density: >= 20 shots for 40-45 s, nothing static > 2.5 s, no duplicate scene, <= 2 mascot close-up cards
- [ ] Canonical assets used where applicable (list scene -> asset); no new Earth/Sun/city/characters
- [ ] Last beat: the question + options legible, last 4 s designed (02_last_beat.md), audio tail resolves, not cut mid-sound
- [ ] Thumbnail made with the thumbnail skill; MC reaction matches the topic (terrified, not smiling)
- [ ] Canonical cast & hair integrity (`mother_CANONICAL.js` for Mother, never `MAYA`); NO detached/floating hair arcs outside the head silhouette (head-clipped or built into canonical rig)
- [ ] Action-matched poses (back pain clutches lower back, NEVER `handsOnHead`); for `seamlessLoop: true`, zero dead silence tail + `music.render_score(..., loop=True)` continuous BGM + zero seam SFX cuts
- [ ] Asset Sheet Separation & Craft Floor: every panel in `asset_sheet_01.png` has zero overlapping cast/UI elements; glass enclosures use 3D perspective bevels + hardware hinges/bolts (no bare wireframe boxes); smartphones use thin titanium edge-to-edge OLED + Dynamic Island (no thick-bezel slabs); financial/status HUDs use clean glass/titanium styling (no generic stacked sub-boxes); residential exteriors include siding, shutters, gutter, and lived-in props
- [ ] Dark-Scene Motion Energy Guard (Zero Re-Render Waste): on `midnight` room or dark ocean sets, use continuous steady camera drift (`prog(lt, 0, dur)` linear tail rather than full-shot `ease.power3Out` settles), volumetric diagonal light shafts, parallax floor/desk grain, and bright dust/rain streaks so `motion_audit` clears `energy >= 1.40` & `moving >= 2.6%` without `DEAD_HOLD` on the very first full render
- [ ] Engine Signature & Limb Animation Gate (Zero Static Cast / Zero Ignored Camera): verify `cameraRig(t, dur, preset, { amt })` (never `{ zoom, panX, panY }` — ignored!), apply `cam.x/y/z/r` to sets, call `bigFace(g, cx, cy, r, { outfit, ... })` positionally, guard `(info?.globalT ?? lt)`, and interpolate local joint keyframes (`hF`, `eF`, `kF`, torso tilt, walk stride) over `lt` instead of static `POSES.*` objects
