# Workspace Shared Memory & Production Handoff

**Last Updated:** 2026-11-28  
**Active Priorities:** Run `.agents/rules/youtube_producer_workflow.md` in order (Phase 1 intake -> 2A `FACTS.md` -> 2B `hook-director` -> 2C `viral-script-architect` -> 2D user check-in). Always enforce `00_CONTRACT.md`, `1,800+` frames (`45–60fps` Shorts), mandatory use of all installed skills, and `lint_project.py --strict` + `gate_check.py` before rendering.

---

## 1. Ready Studio Engines & Upgrades
- **Short-Form (`aitrends-2d-studio/`):** 9:16 @ 30fps (`dusk` default), mixed-case `<= 3`-word captions (or `captions: false`), `>=30px` 9:16 `hudHeader` labels (`ui2d.js`), sweeping ICU phosphor `ecgMonitor` w/ live BP/BPM bounce (`ui2d.js`), tight phoneme `talkAmount` sync (`core.js`), smooth raised-cosine `>=0.8s` `silence` & `Â±0.22s` crossfaded `amb` beds (`audio/mix.py`), `crash` SFX (`audio/sfx.py`), `motion-doctrine` & `cut-the-curve` velocity seams.
- **8-Layer Modular Vitruvian 8-Head Classical Athletic Human Anatomy Atlas (`engine/anatomy.js`, synced to plugin kit):**
  - `drawHumanAnatomyLayer(g, layerName, cx, cy, s, t, o)` renders each layer **independently** at 8-head classical athletic proportions (`crown -410 -> pubic symphysis 0 -> soles +410`, mid-thigh hands `+118`, muscular deltoids/forearms/quads/calves, defined facial planes) with 3D surface reliefs (`skin`), Level 5 recursive capillary arborization (`veins`, `arteries`), Sobotta/Netter micro-detailed viscera (`organs`: grey-pink cortical gyri, textured bronchial lungs, 20-haustra colon + 16 coiled small-intestine loops, falciform liver, biliary/renal/bladder), hyaline capsules (`joints`), striated Ã©corchÃ© (`muscle`), articulated `bones`, and radiographic `xray`. Approved sheet saved at [Human_Anatomy_8_Layers_Sheet.png](file:///e:/Youtube/Stick%20Man%20Story%20Generation/02_Studio_Core/Human_Anatomy_8_Layers_Sheet.png).
- **Scientific Micro-Detail & World Builders (`engine/longform.js`, `engine/fx2d.js`, `engine/player.js`, `engine/rig2d.js` synced to kit + `tensor-outplay-micro-detail` Skill):**
  - `drawOrbitalEarth` (offline `d3-geo` biomes, night city lights, terminator, dual cloud shells, kinetic $\text{O}_2$/$\text{N}_2$ dumbbells), `drawMolecularSphere` (3D-shaded atoms for tetrahedral $\text{SiO}_4$ / $117^\circ$ $\text{O}_3$), `drawAerodynamicCar` (alloy spokes, calipers, wet asphalt reflection, road-cone taillights), `drawWidebodyJetliner` (slender fuselage, 28 flickering windows, nav/strobe, turbofan spool-down blur), upgraded `drawRealisticEar` (translucent cyan temporal shell), raglan-seamed/folded `bigFace` + `drawFigure`, velocity-matched `player.js` seams (`cutCurve`, `zoomThrough`, `inverseZoom`, `rackFocus`), and `FACTS.md` + `STYLE_LOCK.md` pre-render verification gates.
- **Thumbnail Compositor (`tensor-outplay-thumbnail` Skill Installed):**
  - Location: `.agents/skills/tensor-outplay-thumbnail/` (`SKILL.md`, `scripts/make_thumbnail.py`, `assets/Anton-Regular.ttf`).
  - Composites 3-colour (`#080A14` ink, `#F2EEE3` off-white, 1 scene accent), top-third `Anton` all-caps hook + bottom-right MC reaction cutout straight from rendered MP4 frames (checked at `120px` mobile-feed preview; `16:9` uses dedicated 2-column composition).
- **Upgraded Multi-Layer Medical Anatomy & Beverage Engines (`engine/longform.js`, synced to plugin kit):**
  - `drawHumanAnatomySilhouette` (delegates directly to `engine/anatomy.js` `xray`/`skin`/custom layer)
  - `drawRealisticEar` (temporal mastoid cutaway, sculpted pinna/helix/concha, auditory canal, conical eardrum vibration, malleus/incus/stapes ossicles, 3 semicircular canals, 2.5-turn cochlea & CN VIII neural pulse)
  - `drawRealisticLungs` (3-lobe right + 2-lobe left w/ cardiac notch, hyaline C-ring trachea, branching bronchioles, alveolar glow & diaphragm dome)
  - `drawAnatomicalHeart` (aortic arch, vena cava, coronary arteries, lub-dub squeeze, SAâ†’AVâ†’Purkinje wave)
  - `drawAnatomicalKidneys` (cortex, renal pyramids, renal artery/vein, pelvis, ureters & filtrate)
  - `drawAnatomicalStomach` (J-shaped cutaway, rugae folds, wave-physics acid pool & ulceration)
  - `drawAnatomicalArtery` (undulating tunica adventitia/media/intima, biconcave RBC Poiseuille flow â€” zero sewer pipes)
  - `drawNervousSystemAnatomy` (brain + cerebellum + spinal cord + curved plexuses + action-potential nodes â€” zero straight wires)
  - `drawBeverageCan` (chamfered shoulder + oval rim + diagonal graphics + condensation â€” zero AA battery look)
  - Plus `drawMuscleBundle`, `drawKneeJoint`, `drawAbdomenAppendix`, `drawHandGrip`, `drawBleedingWound`, offline `d3-geo` maps, `dotMatrix`, `polaroidFrame`, `splitComparePanel`, `youtubeEndScreen`.
  - **Strict Rule:** Reserve `@iconify-json/healthicons` for `<= 110px` UI badges only; never blow them up into giant glowing hero organs.
- **Dual-Platform Analytics Suite (`yt-analytics` & `ig-analytics` Skills):**
  - **YouTube Analytics:** Workspace script [yt_analytics.py](file:///e:/Youtube/Stick%20Man%20Story%20Generation/yt_analytics.py) + OAuth `token.json` authenticated for **Tensor Outplay** (`UCoc-UMxk1upRhCG1DyzD9Lw`). Pulls 28-day analytics and per-video metrics into `yt_analytics_28d.json`.
  - **Instagram Analytics:** Workspace script [ig_analytics.py](file:///e:/Youtube/Stick%20Man%20Story%20Generation/ig_analytics.py) + Meta Graph API v27.0 System User Token (`ACCESS_TOKEN_FOR_IG`, permanent SUAT) authenticated for **@tensoroutplay** (`ID: 17841428340097502`). Pulls 28-day reach/engagement and per-Reel metrics (`views`, `reach`, `likes`, `comments`, `saved`, `shares`, `avg_watch_time_sec`) into `ig_analytics_28d.json`.
  - **Rule locked:** Call the respective script (`yt_analytics.py` for YouTube, `ig_analytics.py` for Instagram) whenever user asks for platform data, and present data using **KPI cards, tables, visual charts/canvas, and original algorithmic diagnosis**.
- **Full 6-Crew Production Studio Setup:**
  1. **Viral Script & Hook Architect:** `viral-script-architect` (`.agents/agents/viral-script-architect.md` + `.agents/skills/viral-script-architect/SKILL.md`) â€” 35â€“40s dark-humor twists, 3s expectation flips, ticking-clock cliffhangers & incomplete-story comment CTAs engineered from 500K+ `Training_Videos` + live telemetry.
  2. **Short-Form Video Maker:** `aitrends-2d-studio` (`make-2d-video`)
  3. **Long-Form Video Maker:** `tensor-longform-studio` (`make-longform-video`)
  4. **Thumbnail Maker:** `tensor-outplay-thumbnail` (`scripts/make_thumbnail.py`)
  5. **Desc & SEO Maker:** `desc-seo-packager` subagent (`.agents/agents/tensor-outplay-packager.md` + `.agents/skills/tensor-outplay-packaging/SKILL.md`) â€” auto-invoked post-render right after thumbnail to generate algorithm-divergent YouTube + Instagram titles, descriptions, hashtags, backend tags (`<=500 chars`), pinned comments, IG Topics, and search-optimized semantic keyword clusters backed by live telemetry.
  6. **Channel Analytics & Craft Leads:** `yt-analytics`, `ig-analytics`, `tensor-outplay-micro-detail`, `voice-cloner`, `viral-dilemma-script` (`scripts/lint_script.py`), `earshot` (`python -m earshot sfx render ... --sr 48000`)
- **Live Channel State (`yt_analytics_28d.json` â€” Nov 27, 2026 20:19 IST):** **8 subs**, **4,155 live views across 5 Shorts** (`Energy Drinks` 1,384 / 38 likes / 4 comments; `Gravity 5s` 1,348 / 32 likes; `Sleep 11d` 1,187 / 32 likes; `Quietest Room` 230 / 7 likes in 1h19m; `Pain 2:03` 6). Top proof: curiosity-led `<60s` Shorts @ `01:00 UTC` (`6:30 AM IST`) with zero `#` in title & no `"What If"` prefix dominate distribution; strong end-screen comment CTAs address low comment-to-view ratios.
- **Completed Exports:**
  - `03_Content/Long_Form/Exported_Videos/01_Zero_Physical_Pain/` (Baseline + Remastered `1080p @ 30fps`)
  - `03_Content/Short_Form/Exported_Videos/02_Earth_Lost_Gravity_5s/`
  - `03_Content/Short_Form/Exported_Videos/03_No_Sleep_Forever/`
  - `03_Content/Short_Form/Exported_Videos/04_Energy_Drinks_30_Days/` (`1080p @ 30fps`, `64.06s`, `-15.0 LUFS`)
  - `03_Content/Short_Form/Exported_Videos/05_Zero_Echo_Room/` (`1080p @ 30fps`, `60.66s`)
  - `03_Content/Short_Form/Exported_Videos/06_Earth_Lost_Oxygen_5s/` (`1080p @ 30fps`, `47.474s`, `-14 LUFS`, lossless stitched interactive Like+Comment CTA, verified `1080Ã—1920` thumbnail & `seo_packaging.md`)
  - `03_Content/Short_Form/Exported_Videos/07_Never_Hold_In_A_Sneeze/` (`1080p @ 30fps`, `35.85s`, `-14 LUFS`, one-shot medical-atlas anatomy pass, verified `1080Ã—1920` thumbnail & `seo_packaging.md`)
  - `03_Content/Short_Form/Exported_Videos/08_Brain_Deletes_Nose/` (`08_Brain_Deletes_Nose_YT_Full.mp4`, `39.47s` @ 60fps, `1080Ã—1920`, `-14 LUFS`, `Rank-It` ending, verified thumbnail & `seo_packaging.md`) â€” **YT Full used for BOTH YT & IG. Bad IG Loop cut DELETED.**
  - `03_Content/Short_Form/Exported_Videos/10_Earth_Stopped_Spinning_5s/` (`What_if_Earth_stopped_spinning_for_5_seconds.mp4`, `44.80s` @ 30fps, `1080×1920`, `-14 LUFS`, micro-detailed d3-geo Earth model, verified `1080×1920` thumbnail & `seo_packaging.md`) — **Production OS end-to-end verified pipeline.**
- **MANDATORY_DETAILED_D3_GEO_EARTH Rule Active:** Crude flat circle/oval globes are strictly forbidden across all future video projects. Always use the micro-detailed d3-geo Earth model (`drawOrbitalEarth` from `engine/longform.js` or `drawDetailedEarth` from `scenes/sets/earth_detailed.js`) with continental biomes, shallow turquoise shelf, night golden city lights, and terminator shadow.
- **PRODUCTION OS SYSTEM-WIDE REPAIR & INTEGRATION (Commit ef07814 + Recovery Checkpoint):**
  - **SceneCompiler Bridge (`production_os/agents/scene_compiler.py`):** Translates `AnimationPlan`, `ScriptPackage`, and `AssetManifest` into real browser canvas JavaScript (`01_scenes.js`) and `story/shots.json`. Compiles dynamic camera rigs (`cameraRig`), pre-stop continuous Earth rotation (`spinSpeed: 12`, `stopped: false`) and dynamic stop events (`isHalted: true`, `showVector: true`, `tsunamiSurge`).
  - **SQLite Migrations & State Persistence (`production_os/db/database.py`):** Added automated `_migrate_columns()` to migrate existing SQLite databases safely without data loss. Added `skill_versions` table for immutable skill history and rollback, and `session_handoffs` table for cold session recovery.
  - **Active-Run Lock Hardening (`production_os/orchestrator/engine.py` & `cli.py`):** Explicit lock acquisition and release on completion, failure, and rejection gates (`--reject-script`, `--reject-sheet`). Added `unlock` CLI command.
  - **Learning Engine Domain Evolution (`production_os/learning/learning_engine.py`):** Specialist domain routing (`director`, `animation_director`, `micro_detail`, `growth`, `studio`) with immutable versioning, proposal review, and one-click rollback.
  - **Stale Output Elimination (`production_os/agents/studio.py`):** Added `force=True` flag and pre-render stale artifact cleanup; verified dual-stream audio+video via `ffprobe`.
  - **Verification:** All 5 offline test suites (44 repair verification, 10 defect correction, 9 integrity, 8 system integration, 8 offline regression = 79 total tests) passing 100% offline.
- **hook-director Skill = Gate 2B only.** It runs after intake + fact-check, inside `.agents/rules/youtube_producer_workflow.md`. It never replaces Phase 1, `FACTS.md`, `viral-script-architect` or the user check-in. Never trim one platform from another. QA: `scripts/qa_ending.py`.
- **Next Up:** Next Short-Form video via the full workflow: Phase 1 `ask_question` intake (topic, form, ratio, series, style, VOICE SOURCE) -> Gate 2A `FACTS.md` -> Gate 2B `hook-director` -> Gate 2C `viral-script-architect` -> Gate 2D user approves script + supplies voice audio -> scenes (`45–60fps`, `1,800+` frames, reuse `REGISTRY.md` canonical Earth/Sun/City/Cast, use all installed skills) -> `lint_project.py --strict` -> QC contact sheet + `01_REVIEW_CHECKLIST.md` -> user approval -> `gate_check.py` -> full render -> `qa_ending.py` -> thumbnail -> `desc-seo-packager` (`youtube.md` + `instagram.md`).

## 2. Voice System State
- **VoiceStudio (`_tools/VoiceStudio*`):** Deleted (`~37 GB` freed). `E:` drive has `~31+ GB` free.
- **Current Fast Local Option:** [Launch_Voice_Cloner.bat](file:///e:/Youtube/Stick%20Man%20Story%20Generation/Launch_Voice_Cloner.bat) (`Pocket-TTS ONNX`, CPU, `0 GB VRAM`).
- **Voice Studio (Phase 1 Ready, Phases 2â€“4 Deferred):** `Voice Studio\` (`app\engines\{gpu_hq.py, cpu_fast.py, master_fx.py}`, `voices\{abhijeet, mike_tyson}\ref.{wav,txt}`, `models\` with cached `F5TTS_v1_Base`, `vocos-mel-24khz`, `faster-whisper-base.en` on `GTX 1650 CUDA`). Resume Phases 2â€“4 (Google Stitch UI + SSE server) when requested by user.
- **Temporary VO Workflow for Tomorrow's 2 Shorts:** User provides ElevenLabs MP3/WAV (or tests via `Voice Studio\app\benchmark_phase1.py`).


## 3. Permanent Director's Standing Order
- **Never hold back on frames or shots.** GPU is strong. Every video gets as many scenes, shots and frames as the story demands — never cap or reduce for performance reasons. This applies to all future videos forever.


---

## VIDEO #09 — What If the Sun Vanished? ✅ COMPLETE
**Date:** 2026-11-28
**Project slug:** sun-vanished
**Export path:** 03_Content/Short_Form/Exported_Videos/09_Sun_Vanished/09_Sun_Vanished_YT_Full.mp4
**Duration:** 39.3s | **FPS:** 60 | **Resolution:** 1080×1920 9:16
**Voice:** Mike (Pocket-TTS) — 38.65s paced VO
**Shots:** 18 | **Frames:** 2358 | **Render time:** 7m16s

### Key specs
- Hook: "The Sun vanishes. You still have 8 minutes."
- Ending type: Disaster Timeline + Countdown → Question-Lock (8→7→6... freeze)
- CTA: WHAT DO YOU DO? CALL SOMEONE / GO OUTSIDE / SIT FROZEN
- Pinned comment seed: "I'd go outside and look up. Change my mind. 👇"
- hook-director QA: 0 FAIL ✅ (audio tail fade fixed post-mix)

### Thumbnail
- CHOSEN: thumb_sun_vanished_1080x1920.png (v1 — Earth + bold text, clean)
- Located: 03_Content/Short_Form/Exported_Videos/09_Sun_Vanished/

### Bugs fixed this session (permanent learnings)
- ease.expoIn DOES NOT EXIST → use ease.power4Out or cubic (vanishP^3)
- thermometerCompare DOES NOT EXIST in longform.js → draw inline
- expr: 'serious' DOES NOT EXIST → use 'determined' or 'deadpan'
- drawFigureFront may not exist → always use drawFigure + facing:1
- Render MUST run with BypassSandbox:true (needs localhost access)
- mix.py auto-muxes final video — no separate ffmpeg mux needed
- Audio tail fade: always run afade=t=out:st=(duration-1.5):d=1.5 post-mix
- make_thumbnail.py requires: --scene-t --mascot-t --line1 --line2 (all required)
- music mood "none" is invalid → use "tension" at intensity: 0


---

## PRODUCTION POST-MORTEM UPDATE — 2026-11-29

### ✅ Completed Video: `earth-stops-5s-v2`
- **Final video:** `E:\Youtube\Stick Man Story Generation\03_Content\Short_Form\Exported_Videos\10_Earth_Stopped_Spinning_5s\What_If_Earth_Stopped_Spinning_for_5_Seconds.mp4`
- **Thumbnail:** Same folder, `thumb_earth-stops-5s-v2_1080x1920.png`
- **Status:** Uploaded to YouTube + Instagram ✅

### 🔴 CRITICAL LESSONS LEARNED (Never Repeat)
1. **Black screen frames** = audience retention killer. All 8 black frame incidents in this video came from missing `crossFade` declarations at shot boundaries.
2. **Half-cut MC character** appeared 3+ times. Always compute `GY = H - 160` for 9:16 canvas.
3. **Earth reversed instead of stopping** — deceleration curve not applied. Always use `lerp(speed, 0, prog(t, 0, stopDuration, ease.power4Out))`.
4. **Minimum 20 shots / 2100 frames** for 40–45s Shorts. Reference: `hold-sneeze` = 2300 frames, viral.
5. **Text overflow** in pill chips — always `measure(g, label, size) + 32` before drawing `rr()`.
6. **Canonical Earth asset** moved to: `aitrends-2d-studio/shared_assets/earth/earth_detailed_CANONICAL.js`

### 📂 Canonical Asset Locations
- **Earth (d3-geo, finest):** `aitrends-2d-studio/shared_assets/earth/earth_detailed_CANONICAL.js`
- **Human Anatomy:** `engine/anatomy.js` → `drawHumanAnatomyLayer()`
- **Voiceover (Mike - 2D & 3D POV):** `03_Content/Short_Form/Audio_Inputs/`

### 📋 AGENTS.md Updated
- Rules §13 A–N added permanently to `aitrends-2d-studio/rules/AGENTS.md`
- Covers: transitions, character grounding, physics accuracy, text sizing, vector arrows, comparison bars, scene density, fire realism, prop grounding, Earth single source, frame count minimums, thumbnail MC head, 2026 Instagram NLP algorithm, summary deliverable table.

### 🎯 Next Video Prep
- Voice Studio Phase 2–4 UI build pending (ElevenLabs replacement pipeline)
- User will notify agents when new TTS tool is ready on GitHub

---

## DESC & SEO MAKER AGENT (`desc-seo-packager`) — PERMANENT RULES (2026-11-30)

1. **Two Separate Files Only:** Always output `<export_dir>/youtube.md` and `<export_dir>/instagram.md` (NEVER `seo_packaging.md`).
2. **Exact Optimal Format (Match `11_Sun_Disappeared_5s/youtube.md` & `instagram.md`):**
   - Pure copy-pasteable code blocks ONLY — zero extra prose paragraphs, zero telemetry tables, zero multi-option title lists.
   - `youtube.md`: `TITLE` (single optimal title `<= 50 chars`, zero `#`, never `"What If..."`, no `|`), `DESCRIPTION` (hook + summary + debate CTA + `⏱ TIMESTAMPS` + `🧠 SOURCES & PHYSICS/SCIENCE` + bottom hashtags), `BACKEND TAGS` (`<= 500 chars`), `PINNED COMMENT` (numbered/lettered voting options), `UPLOAD TIMING` (`01:00 UTC / 6:30 AM IST` primary).
   - `instagram.md`: `REEL CAPTION` (2026 NLP keyword-optimized hook + breakdown + CTA + **strictly max 5 hashtags**), `FIRST COMMENT SEED`, `POSTING TIMING`.
3. **Never Copy-Paste Content From Other Videos:** Match the **FORMAT**, write 100% original copy grounded in the target video's `Script.txt` / `story/shots.json` / `FACTS.md`.
4. **Never Trust Stale Cached Analytics:** Always run `yt_analytics.py` / `ig_analytics.py` (and check `generated_at`) before citing live metrics.


---

## 4. Sculta 3D Engine & Skill (`sculta` / `sculta-3d v0.4.6`) — Added 2026-12-09

- **Skill Installed:** `.agents/skills/sculta/SKILL.md` (from `https://github.com/wrong-nebula/sculta`).
- **Runtime:** Pure-Rust WASM CLI (`sculta 0.4.6`, Node.js `v22.23.1`; `cargo` not installed). Runs offline via `npx` only if `npm install -g sculta-3d` is installed (pending user approval), or directly via the cloned CLI at `C:\Users\abhijeet\.gemini\antigravity\brain\5987e0bb-3575-4b07-9352-523f6ac271d2\scratch\sculta\bin\sculta.mjs`.
- **Verified First Run (`3d_models/keyboard/`):** Built a 61-key ANSI 60% mechanical keyboard (`keyboard.sculta` -> `keyboard.glb`, `keyboard_iso.png`, `keyboard_quad.png`, `keyboard_blueprint.svg`) in **72.22 ms** (`--strict --scene`, all 5 parts `WT=ok NM=0 B=0`).
  - *Lesson:* For wide rectangular keycaps (`6.25u` Spacebar, modifiers), use `box(...) | bevel(top_rim, 2.0, segs=1)` instead of `loft(..., segs=8)` to avoid corner twist, and combine mesh lists with `union(list1) | add(list2)` (`+` on lists is not concatenation in `Sculta-Pipe`).
- **Video Pipeline Fit:** Sculta is a **static geometry/CAD & prop builder** (no built-in skeletal rigging or timeline rendering). Use it to generate multi-part `.glb` mechanical props (e.g., drill machine, desk sets, pixel/low-poly 3D props, modular stickman parts) in milliseconds, then load those `.glb` assets into **Three.js / HyperFrames** to animate and render MP4s.
