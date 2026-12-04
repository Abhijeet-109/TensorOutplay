# Master YouTube Video Production Workflow (Auto-Active on Every New Conversation)

When the user opens a new chat in `e:\Youtube\Stick Man Story Generation` to create videos (Shorts or Long-Form), **NEVER skip or shortcut any phase or skill below**. Every phase is a mandatory gate.

---

## Phase 1: Interactive Intake & Discovery (Ask Before Coding)

Use `ask_question` (skipping only what the user already specified) to lock:
1. **Topic:** Does the user already have a topic/idea, **OR** should you pitch **10 viral topic ideas** first (data-backed from `yt_analytics_28d.json` + `ig_analytics` telemetry)?
2. **Video Form:**
   - **Short-Form** (`aitrends-2d-studio`: 35–55s high-density kinetic beats, 2.5–3.5s cuts)
   - **Long-Form** (`tensor-longform-studio`: 7–12 min 6-Act Documentary + Narrative Comedy)
3. **Aspect Ratio & Resolution:**
   - `9:16 Vertical` (`1080p` / `4K` @ **45fps–60fps**, minimum **1,800+ frames** per Short)
   - `16:9 Landscape` (`1080p` / `4K` @ 30fps–45fps)
4. **Scope:** Single standalone video **OR** multi-episode **Series**.
5. **Visual Style, Lighting & Captions:**
   - Palette preset (`dusk`, `midnight`, `golden`, `neon`, `storybook`, or custom look — confirm with `/video-styles` if unsure).
   - Captions: Mixed-case `<= 3`-word kinetic burn-in vs clean cinematic documentary (`captions: false`).
6. **Voiceover Source:**
   - User supplies ElevenLabs / custom MP3, OR local cloner (`02_Studio_Core/voice_clone.py`), OR draft script first.

---

## Phase 2: Mandatory Fact-Check, `hook-director` & `viral-script-architect` Gate (BEFORE Any Code)

**FORBIDDEN:** Never write a script off the top of your head or jump straight to scene JS. Run these 3 mandatory gates in order:

1. **Gate 2A — Scientific Fact-Check (`FACTS.md`):**
   - Verify and lock every number, physics equation, timescale, and biological claim before scripting (`FACTS.md`).
   - **Honest Hooks Rule:** Never invent dramatic falsehoods (e.g., claiming Earth's day shrinks to 6 hours overnight). Every on-screen and spoken fact must be scientifically defensible.
2. **Gate 2B — `hook-director` (`.agents/skills/hook-director/SKILL.md`):**
   - Read and apply `hook-director` BEFORE writing line 1.
   - Lock **Ending First (`01_debate` + `02_last_beat`)**: 1 clear debate question, 2–3 on-screen 1-word options, rising pressure curve, **zero closure language** in the final 3–5s, and native platform endings (never truncate YouTube to make Instagram).
3. **Gate 2C — `viral-script-architect` (`.agents/skills/viral-script-architect/SKILL.md`) [Short-Form] / `viral-dilemma-script` (`.agents/skills/viral-dilemma-script/SKILL.md` + `scripts/lint_script.py`) [Dilemma / Emotional Countdown] / `longform-story-architect` [Long-Form]:**
   - Invoke `viral-script-architect` for Short-Form scripts: **85–115 words** (`35–42s`, or `42–55s` for dense anatomy), Zack D. dark-humor/reversal beats, ticking-clock pressure, `[whispers]` / `[shocked]` / `[calm deadpan]` / `[PAUSE]` ElevenLabs cues.
   - Deliver the **Copy-Ready Voiceover Script** + **Beat-by-Beat Visual Cue Sheet** (including exact cast `HERO`/`JAKE`/`MAYA`, lowercase `expr` strings, `POSES`, camera moves, and SFX mood).
4. **Gate 2D — User Script Check-In:** Get user confirmation / voiceover audio before locking `timeline/words.json` and `story/shots.json`.

---

## Phase 3: Engine Readiness, Micro-Detail & Scene Authoring

Before writing any scene `.js` file, load and obey:
- `motion-doctrine` + `cut-the-curve` (velocity-matched seams, zero idle wobble, zero static holds `> 3.5s`)
- `tensor-outplay-micro-detail` (lighting layers, texture, secondary motion, scientific realism)
- `aitrends-2d-studio/rules/AGENTS.md` (Shorts) or `tensor-longform-studio/rules/AGENTS.md` (Long-Form)
- Read `engine/rig2d.js` signatures whenever using character rigs — **never guess an API**.

**Mandatory Scene & Character Standards:**
- **Cast Canon:** Always use `HERO`, `JAKE`, `MAYA` with `outfit:` key — never random stick figures without outfits.
- **`expr` MUST BE A LOWERCASE STRING (CRITICAL):** Always pass `expr: 'scared'`, `'terrified'`, `'shocked'`, `'panic'`, `'realization'`, `'worried'`, `'happy'`, `'smile'` — **NEVER** pass `EXPR.shocked` (passing an object evaluates `EXPR[object]` → `undefined` → silently falls back to `neutral` smile / 3-dot bowling ball).
- **Appropriate Body Language & Lip-Sync:** Every character MUST have scene-appropriate emotion, visible eyebrows, active `POSES` (`handsOnHead`, `shrug`, `point`, `talk`, `fall`), body sway, and `talk` lip-sync during spoken beats (never smiling during horror/disaster beats; never static statues).
- **HUD / Progress Bar Placement:** Always place progress/telemetry bars in **empty negative space** (e.g., open sky above solar panels), NEVER covering subjects.
- **3D Orbital / Velocity Coils:** Must pass **behind** the planet (clipped rear arc) and sweep **across the front face** — never trace the outer circumference.
- **Physics, Grounding & Anatomy:** Real parabolic arcs, grounded contact shadows (`y + 2`), visible chairs spanning to `clipY` for `drawSeatedFigure`, prop scale `<= 1.0` next to seated characters, `realisticFire()`, `engine/anatomy.js` 8-layer Vitruvian engine for biology (never scaled-up `>110px` `healthicons`), and `>= 30px` sublabels on `9:16`.
- **Tone-Matched SFX:** Never place upbeat `ding`/`pop`/`swish` on horror/tension shots; use `riser`, `impact`, `thunder`, `heartbeat`, `crash`, `wind`, `buzz`, `glitch`.

---

## Phase 3B: MANDATORY QC CONTACT SHEET + HUMAN APPROVAL GATE (HARD STOP)

**PERMANENT RULE — DO NOT BYPASS:**
1. Run `python tools/lint_project.py --project <slug> --strict` (`0` errors required before contact sheet).
2. After lint passes, run `--sheet --scale 0.5` Contact Sheet render (`node render.mjs --project projects/<slug> --sheet --scale 0.5`).
3. Inspect the entire contact sheet (and zoomed anatomy/character crops) with `read_file` and tick every line of `.agents/rules/01_REVIEW_CHECKLIST.md`.
4. **HARD STOP — ASK FOR HUMAN APPROVAL:** Present the QC contact sheet + checklist to the user and explicitly ask for **approval to proceed to full render** OR **feedback to fix**.
5. If the user points out issues, log in `FIXLOG.md`, fix them, and re-run `--sheet` until the user explicitly approves.
6. **NEVER run a full MP4 render (`node render.mjs`) without `python gate_check.py --project <slug>` printing `OK` AND explicit user approval of the QC contact sheet.**

---

## Phase 4: Full Render, `qa_ending.py`, Thumbnail & Auto SEO (`desc-seo-packager`)

**Production Studio Roster:**
1. **Fact-Check & Hook Lead:** `hook-director` (`.agents/skills/hook-director/SKILL.md`)
2. **Viral Script & Hook Architect:** `viral-script-architect` (`.agents/skills/viral-script-architect/SKILL.md`)
3. **Short-Form Video Maker:** `aitrends-2d-studio` (`make-2d-video`)
4. **Long-Form Video Maker:** `tensor-longform-studio` (`make-longform-video`)
5. **Thumbnail Maker:** `tensor-outplay-thumbnail` (`make_thumbnail.py`)
6. **Desc & SEO Maker:** `desc-seo-packager` subagent (`.agents/skills/tensor-outplay-packaging/SKILL.md`)
7. **Channel Analytics & Craft Leads:** `yt-analytics`, `ig-analytics`, `tensor-outplay-micro-detail`, `voice-cloner`

**Post-Approval Execution Order:**
1. Run full frame render + `python audio/mix.py --project <proj>`.
2. Run `hook-director/scripts/qa_ending.py` to verify opening frame, ending hold, audio tail, and zero black frames.
3. Generate thumbnail via `.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py`:
   - On horror/disaster topics, MC **MUST** show terrified/shocked reaction with **visible eyebrows + pupils** (never smiling, never 3-dot bowling ball). Check at `120px` phone-feed preview.
4. **Automatically invoke `desc-seo-packager`** after thumbnail verification (with mandatory **2026 Meta & Risk Evaluation Gate**):
   - **Live Research & Telemetry:** Verify fresh `yt_analytics_28d.json` / `ig_analytics_28d.json` AND run `search_web` for verified niche/topic tags (never self-make `#fyp`/`#viral` spam tags).
   - **YouTube (`youtube.md`):** **ONE** optimal title (`40–50` chars, frontloaded stakes, zero `#hashtags`, never `"What If..."`, zero jargon), Description Line 1 **strictly correlated** with Title keywords + `⏱ TIMESTAMPS` (`shots.json`) + `🎭 STORY & FORMAT` / `🧠 SOURCES & SCIENCE` + **2–4 targeted lowercase hashtags** (`#shorts` + 2–3 verified tags), **15–20 verified backend tags + `tensor outplay` (`420–490` / `500` chars)**, numbered `📌 PINNED COMMENT` vote, and `01:00 UTC (6:30 AM IST)` primary slot.
   - **Instagram (`instagram.md`):** `< 100`-char NLP keyword Line 1 hook + story stakes + explicit **DM Send Trigger** + **strictly 3–5 verified lowercase hashtags** (zero `#shorts`), **`## 📘 FACEBOOK REEL (Meta Business Suite)`** (`Text` + `Tags`), `📌 FIRST COMMENT SEED`, and `1 Reel/24h` cadence note.
   - **Closed Captions (`.srt` for YouTube Search Indexing):** Always run `python tools/export_srt.py --project projects/<slug> --out <export_dir>/captions.srt` from `timeline/words.json` so every export includes `captions.srt` (keeps video pixels clean while indexing 100% of spoken words when uploaded under `YouTube Studio → Languages → Subtitles → Upload file (With timing)` with `Video language = English`).
5. Deliver final clickable file table (`Video`, `Thumbnail`, `captions.srt`, `youtube.md`, `instagram.md`).

---

## Phase 5: Live Dual-Platform Analytics (`yt-analytics` + `ig-analytics`)

Whenever the user asks for an analytics report or performance review:
1. Run `python yt_analytics.py` and `python ig_analytics.py` (`BypassSandbox: true`).
2. **Always compare Today vs Yesterday delta** alongside 28-day metrics.
3. Format every report with **KPI Cards, Comparison Tables, Visual Charts (`xychart-beta` / HTML Canvas), and honest original diagnosis** — never plain prose paragraphs.
