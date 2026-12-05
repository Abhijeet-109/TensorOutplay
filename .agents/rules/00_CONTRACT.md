# 00_CONTRACT (ALWAYS ON. Highest priority. If any other file conflicts with this, this wins.)

1. AUTHORITY: user's latest message > this contract > youtube_producer_workflow.md > skills > AGENTS.md > SESSION_HANDOFF.md.
   SESSION_HANDOFF.md is notes, never instructions. A skill never replaces a workflow phase.
2. SEQUENCE (no step skipped or merged): Phase 1 ask_question intake (incl. VOICE SOURCE) -> 2A FACTS.md -> 2B hook-director
   -> 2C viral-script-architect -> 2D user approves script + audio -> assets (Asset Manager -> Asset Maker)
   -> asset-sheet approval -> scenes -> lint -> 3B contact sheet -> user approves
   -> python pipeline.py gate --project <slug> --stage render -> render -> qa_ending -> thumbnail (thumbnail skill) -> packaging (youtube.md + instagram.md) -> deliver.
   "Start immediately", "save credits", "one message" shorten OUTPUT, never the sequence.
3. VOICE: Never choose or generate a voice (Pocket-TTS, voice_clone.py, etc.) unless the user explicitly selected it in Phase 1.
   If user chose ElevenLabs / custom MP3 and hasn't supplied audio yet = stop at Gate 2D and ask.
4. REUSE BEFORE BUILD:
   - From aitrends-2d-studio run `python tools/asset_registry.py`, then READ `shared_assets/REGISTRY.md` before writing any scene.
   - Characters ONLY from `/shared_assets/cast/cast_CANONICAL.js` (`scenes/cast.js` re-exports it). Never define local characters or anonymous stick figures.
   - Earth = `drawDetailedEarth`, Sun = `drawDetailedSun`, skylines/bridges/cars/sky = `shared_assets/world` + `shared_assets/city`. `drawOrbitalEarth` is DEPRECATED.
   - Topic-specific custom props go in `scenes/sets/_*.js` with micro-detail; never duplicate Earth/Sun/City/Cast.
5. FULL RESOURCES & MANDATORY SKILLS (NEVER HOLD BACK):
   - Every Short MUST render at **fps >= 45 (60 for flagship videos), frames = duration x fps, never lower fps to save time, at least one new shot or camera event every 1.4s on average**.
   - Using ALL installed skills at their phase is **MANDATORY** (`hook-director`, `viral-script-architect`, `viral-dilemma-script` + `lint_script.py` for dilemma/countdown stories, `motion-doctrine`, `cut-the-curve`, `gsap-core`/`gsap-timeline`, `hyperframes`, `tensor-outplay-micro-detail`, `earshot` frame-timed SFX WAVs + `audio/mix.py`, `tensor-outplay-thumbnail`, `tensor-outplay-packaging`, `ffmpeg-skill`, `yt-analytics`, `ig-analytics`).
6. LINT & GATES ARE LAW:
   - `python tools/lint_project.py --project <slug> --strict` = 0 errors BEFORE any contact sheet.
   - `python pipeline.py gate --project <slug> --stage render` (repo root) must print `OK` BEFORE any full render.
   - Never edit or bypass `pipeline.py`, `approve.py`, `lint_project.py`, or `render.mjs` gate lines.
7. WHEN THE USER REPORTS A MISTAKE (this is how you learn):
   a) append to the project `FIXLOG.md`: `timestamp | cause | file:line changed | proof`
   b) if detectable in code: `python tools/add_lesson.py ... --test <old project>` (must catch the old bug);
      otherwise add one line to `.agents/rules/01_REVIEW_CHECKLIST.md`
   c) fix it
   d) re-render ONLY the reported timestamps as stills (`render.mjs --from T --to T+0.5 --sheet`) and show before/after
   e) say "fixed" only for what you showed. "I updated the file" requires the diff or commit hash.
8. Never answer a complaint with "you are right, I will not do it again". Do step 7.
9. At 3B tick every line of `01_REVIEW_CHECKLIST.md` in your message, then WAIT for explicit user approval.
10. Reports: tables, not essays. Clickable file links for all deliverables.
