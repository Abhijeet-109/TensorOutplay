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
