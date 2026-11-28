# Master YouTube Video Production Workflow (Auto-Active on Every New Conversation)

When the user opens a new chat in `e:\Youtube\Stick Man Story Generation` to create videos (Shorts or Long-Form), **always run this structured, interactive producer pipeline** and load the matching pipeline skills (`make-2d-video` / `new-video` for Shorts; `make-longform-video` for Long-Form, plus `motion-doctrine` and `cut-the-curve`).

---

## Phase 1: Interactive Intake & Discovery (Ask Before Coding)

Use `ask_question` (or clear numbered choices, skipping only what the user already specified) to lock:
1. **Topic:** Does the user already have a topic/idea, **OR** should you pitch **10 viral topic ideas** first (curated with curiosity gap, visual spectacle, and high retention hooks)?
2. **Video Form:**
   - **Short-Form** (`aitrends-2d-studio`: 35–60s high-density kinetic Beats, 2.5–3.5s cuts)
   - **Long-Form** (`tensor-longform-studio`: 7–12 min 6-Act Documentary + Narrative Comedy)
3. **Aspect Ratio & Resolution:**
   - `9:16 Vertical` (`1080p` / `4K` @ 30fps)
   - `16:9 Landscape` (`1080p` / `4K` @ 30fps)
4. **Scope:** Single standalone video **OR** multi-episode **Series** (recurring cast gags, connected lore, consistent visual motifs).
5. **Visual Style, Lighting & Captions:**
   - Palette preset (`dusk`, `midnight`, `golden`, `neon`, `storybook`, or custom look — confirm early with `/video-styles` style grid if unsure).
   - Captions: Mixed-case `<= 3`-word kinetic burn-in (optional for `9:16`) vs clean cinematic documentary (`captions: false`).
6. **Voiceover Source:**
   - Clone saved voice (`02_Studio_Core/Voice_Samples/abhijeet_voice_v1.wav`, `mike_tyson_ref.mp3`, or custom clip) via lightweight local TTS (`02_Studio_Core/voice_clone.py`), OR user supplies voiceover audio, OR draft copyable script first.

---

## Phase 2: Copyable Voiceover Script & Visual Scene Breakdown

Before writing scene JS files or locking timeline JSON:
1. Deliver a **Clean Copy-Ready Voiceover Script** formatted for effortless recording or TTS synthesis:
   - Natural punctuation (`...` for dramatic hesitation, clean commas/periods, `[PAUSE 1.2s]` silence drops).
   - Explicit emotional delivery cues where cast reactions hit (`[whispers]`, `[shocked]`, `[calm deadpan]`).
2. Present a paired **Scene-by-Scene Visual Blueprint Table** showing for every beat:
   - Timestamp / Beat Goal
   - Set / Camera Framing & Seam Transition (`zoomThrough`, `inverseZoom`, `cutCurve`, `rackFocus`)
   - Relative Element Binding, Physics, Anatomy, or Kinetic Motion planned
3. **Check in with the user** on tone, pacing, comedic callbacks, and visual direction before prepping the engine.

---

## Phase 3: Engine Readiness, Animation Standards & Preview Checkpoints

Once script + audio (`timeline/words.json`, `story/shots.json`) are locked, check in frequently about **preview length, style, captions, and animation quality**:

1. **Pre-Preview Check-In:** Ask the user:
   - **Preview duration / target shots** (`--from` / `--to`, e.g., first 10s hook preview, or full Contact Sheet grid across all shots/Acts).
   - **Caption placement & typography** preference before building scene files.
2. **Mandatory Premium Animation Standards (Active Across Both Shorts & Long-Form):**
   - **Physics of Video Elements:** Real parabolic/quadratic arcs, full crash → asphalt slide → spark trajectories, damped springs (`spring()`, `anticipationPop()`), bending iron/props, layered `realisticFire()` + smoke, never frozen mid-air props.
   - **Biological Diagrams & Micro-Detail Clarity:** Never scale 24px `@iconify-json/healthicons` into giant (`>120px`) glowing hero organs (reserve `healthicons` strictly for `<=110px` badges). Use the **8-layer modular Vitruvian 8-head classical athletic anatomy engine** in `engine/anatomy.js` (`drawHumanAnatomyLayer` for `'veins'`, `'bones'`, `'skin'`, `'muscle'`, `'arteries'`, `'joints'`, `'organs'`, `'xray'` spanning `crown -410 -> soles +410` with real forearm/quad/calf contours, planar face shading, Level-5 capillary `drawMicroArbor` trees & Sobotta/Netter viscera — zero Lego-flat organs, sparse straight vessels, pinched forearms, or wide torsos) alongside `longform.js` (`drawHumanAnatomySilhouette`, `drawRealisticEar` w/ translucent cyan glass shell, `drawRealisticLungs`, `drawAnatomicalHeart`, `drawAnatomicalKidneys`, `drawAnatomicalStomach`, `drawAnatomicalArtery`, `drawNervousSystemAnatomy`, `drawMuscleBundle`, `drawKneeJoint`, `drawAbdomenAppendix`) — never force unrelated world maps onto biological lines.
   - **Scientific & Mechanical Realism (`STYLE_LOCK.md` + `FACTS.md` Gate):** Always lock `STYLE_LOCK.md` and `FACTS.md` first, recomputing every formula (Dalton's Law, ISA atmosphere curve, ideal gas, quadratic gravity) and preventing confusing countdowns or beams crossing `hudHeader` (`Y < 385`). Prefer `longform.js` reusable builders (`drawOrbitalEarth`, `drawMolecularSphere`, `drawAerodynamicCar`, `drawWidebodyJetliner`) + tetrahedral crystal geometry (never square checkerboards) and exact slider-crank piston kinematics $x = r\cos\theta + \sqrt{l^2 - r^2\sin^2\theta}$.
   - **Product Props, 9:16 Readability, Telemetry, Sync & Audio Continuity:** Use `drawBeverageCan()` (chamfered shoulder + oval rim), sweeping phosphor `ecgMonitor()` (`ui2d.js`), enforce `>=30px` sublabels on `9:16`, lock visuals + `crash` SFX cleanly to `wordTime()`, animate `talkAmount()` mouth sync strictly on character-spoken words (never narrator VO), keep `sil_mask` breath drops `>=0.8s` with `0.15` floor + `±0.22s` `amb` crossfades (`audio/mix.py`), and never reuse bare charts verbatim across videos.
   - **Kinetic Motion & Easing:** `ease.power4Out`, `ease.expoOut`, `waterfall()` staggers, `nudgeCurve()` group slides, `cameraRig()` parallax (`layer()`), zero idle wobble, zero static holds `> 3.5s`.
   - **HyperFrames & Motion-Doctrine Seams:** Velocity-matched transitions, Z scale-sign consistency, and clear visual cause-and-effect between consecutive shots.
   - **Relative Element Binding:** Grounded contact shadows on every standing character (`y + 2`), local IK coordinates (`[0,0]` feet / `[0,-174]` shoulders), `drawCollapsedFigure()` for fallen bodies, `drawHandGrip()` / `drawBleedingWound()` / `brassKettle()` hero props, `drawSeatedFigure()` ONLY with visible furniture spanning to `clipY`, and `wordTime()`-synced typography/CTA pops.
3. **Mandatory Contact-Sheet Micro-Detail QC Before Final Render:** Always inspect `--sheet --scale 0.5` Contact Sheets AND zoomed anatomy/prop crops with `read_file` *before* final MP4 rendering — catch and fix any flat organs, thin vascular sticks, pinched limbs, text collisions, or sync drift first.

---

## Phase 4: Post-Render Packaging, Thumbnail (`tensor-outplay-thumbnail`) & Auto SEO Agent (`desc-seo-packager`)

**Production Studio Roster:**
1. **Viral Script & Hook Architect:** `viral-script-architect` (`.agents/skills/viral-script-architect/SKILL.md`)
2. **Short-Form Video Maker:** `aitrends-2d-studio` (`make-2d-video`)
3. **Long-Form Video Maker:** `tensor-longform-studio` (`make-longform-video`)
4. **Thumbnail Maker:** `tensor-outplay-thumbnail` (`make_thumbnail.py`)
5. **Desc & SEO Maker:** `desc-seo-packager` subagent (`.agents/skills/tensor-outplay-packaging/SKILL.md`)
6. **Channel Analytics & Craft Leads:** `yt-analytics`, `ig-analytics`, `tensor-outplay-micro-detail`, `voice-cloner`

1. Once the final MP4 is exported, generate the thumbnail using `.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py` (`ffmpeg` 5–8s scout sheet -> `--scene-t` + `--mascot-t` + 3-colour `Anton` all-caps hook in top third, checked at `120px` phone-feed preview).
2. **Automatically invoke `desc-seo-packager`** (passing final video metadata, `story/shots.json`, `FACTS.md`, and `yt_analytics_28d.json`) immediately after thumbnail approval to generate distinct **YouTube** vs **Instagram** algorithm-optimized Titles, Descriptions, Hashtags, Backend Tags, Pinned Comments, and Reels Topics, saved to `<export_dir>/seo_packaging.md`.
3. **Title Optimization Rules (Learned from Channel Performance Telemetry Nov 2026):**
   - **ZERO hashtags in the title.** Move 3–5 niche hashtags to the description only.
   - **Front-load the scariest/most curiosity-inducing word** — never start with generic `"What If"` (`No Pain` = 6 views vs `Gravity 5s` / `Energy Drinks` / `No Sleep` = 1,187–1,384 views).
   - **Max 50 characters visible** on mobile Shorts overlay.
   - **Use "you", "your", or first-person `"I"`** to make it personal and visceral.
   - **Formula:** `[Scariest consequence / concrete timeframe or personal stakes]` (e.g., `"Day 11 without sleep — your brain starts eating itself"`).
   - **Never use `#shorts` in the title** — YouTube auto-detects vertical `<3 min` videos.
4. **Upload Timing Rule:** Lock primary uploads to **01:00 UTC (6:30 AM IST)** — data-proven top slot for US evening engagement; secondary evening test slot **13:30–16:00 UTC (7:00–9:30 PM IST)**.
5. **Duration & Pacing Rule:** Target **42–55 seconds** for dense anatomical/scientific Shorts so viewers have comfortable breathing beats (~0.4–0.6s pauses between heavy medical reveals) to digest diagrams; only use ultra-fast `<38s` cuts when explicitly A/B testing rapid-fire feeds.
6. **Engagement Hooks (Minimalist Zero-Box CTA Standard):**
   - End every Short with a **sleek, box-free editorial CTA** (subtle orbital halo behind talking MC + frosted glass circular Like tap + hairline divider + bare tracked cyan eyebrow + bold mixed-case hook question + calm slate example dots). NEVER render chunky red/yellow pill bars, wireframe borders, or fake input boxes.
   - Pin a provocative debate comment within 5 minutes of upload and reply to early comments in the first hour.

---

## Phase 5: Live Channel Analytics & Reporting (`yt-analytics` Skill & Plugin)

Whenever the user asks for an analytics report or performance review:
1. Run `python yt_analytics.py` (`BypassSandbox: true`) to pull fresh YouTube Data API v3 + YouTube Analytics API v2 metrics into `yt_analytics_28d.json`.
2. Format every report with **KPI Cards, Comparison Tables, Visual Charts (`xychart-beta` / HTML Canvas), and honest original data analysis** — never plain paragraphs.
