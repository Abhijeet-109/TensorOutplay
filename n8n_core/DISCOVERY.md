# Studio Pipeline Discovery (`n8n_core/DISCOVERY.md`)

> Read-only discovery of the `aitrends-2d-studio` / `e:\Youtube\Stick Man Story Generation` YouTube Shorts production pipeline, agents, skills, gates, file layout, and exact CLI commands.

---

## 1. Repository & Project File Layout

- **Repo Root:** `e:\Youtube\Stick Man Story Generation`
  - `pipeline.py` — Master stage state machine (`next`, `status`, `gate`)
  - `approve.py` / `approve.bat` — Human-only approval gate tool (writes `approvals.json` with file SHA-256 hashes)
  - `gate_check.py` / `owner_gate.py` — Render & owner feedback gates
  - `production_os/cli.py` — Production OS CLI (`start-run`, `resume-run`, `intake`, `check`, `costs`, `proposals`, `learnings`, `unlock`)
  - `yt_analytics.py` / `ig_analytics.py` — Live telemetry fetchers (`yt_analytics_28d.json`, `ig_analytics_28d.json`)
- **Studio Engine (`aitrends-2d-studio/`):**
  - `package.json` — ESM (`"type": "module"`), Playwright `1.56.0`, Three.js `0.169.0`, `d3-geo`, `topojson-client`, `world-atlas`, `@iconify-json/*`, `@fontsource/*`
  - `render.mjs` — Playwright frame-by-frame / `--sheet` / `--stills` / `--styles` / `--chapter` renderer
  - `audio/mix.py` — Music + SFX + VO mixer with `-14 LUFS` loudness normalization
  - `tools/` — `new_project.py`, `transcribe.py`, `beats.py`, `asset_registry.py`, `lint_project.py`, `qa_run.py`, `loop_preview.py`, `motion_audit.py`, `export_srt.py`, `selftest.py`, `lessons_digest.py`
  - `shared_assets/` — Canonical asset bank + `REGISTRY.md` + `deprecated.json`
- **Finished Project Layout (`aitrends-2d-studio/projects/earth-stops-5s-v2/`):**
  - `config.json` — `{ title, aspect, resolution, fps, style, voiceover, script, duration, captions, bars, fadeIn, fadeOut, music, sfx, loudness }` (plus `voice_source`, `seamlessLoop` when applicable)
  - `approvals.json` — Human approval hashes for `script`, `assets`, `sheet`
  - `VO_SCRIPT.md` — Copy-ready voiceover script + visual cues (checked at `script` stage)
  - `STYLE_LOCK.md` (or `story/STYLE_LOCK.md`) — Locked palette, typography, physics/visual rules
  - `input/voiceover.mp3` — User-supplied or cloned narration audio
  - `story/FACTS.md` — Verified scientific/factual claims & equations (Gate 2A)
  - `story/01_debate.md`, `story/02_last_beat.md` — `hook-director` ending-first debate & last beat (Gate 2B)
  - `story/shots.json` — `{ title, duration, shots: [{ id, start, end, scene, in, music, sfx }] }`
  - `assets/ASSET_MANIFEST.json` — `{ assets: [{ id, status: "HAVE"|"NEED", path }] }`
  - `timeline/words.json` — Word-level timestamps `{ source, words: [{ word, start, end }] }`
  - `timeline/beats.json` — Grouped beat segments `[{ i, start, speechStart, speechEnd, text, end }]`
  - `timeline/sentences.json`, `timeline/transcript.txt`
  - `scenes/cast.js`, `scenes/sets/*.js`, `scenes/shots/NN_*.js`
  - `build/assets_sheet/*.png`, `build/sheets/sheet_01.png`, `build/loop_preview.mp4`, `build/video_silent.mp4`, `build/mix.wav`, `build/music.wav`, `build/parts/`
  - `out/<Title>.mp4`, `out/thumb_<slug>_1080x1920.png`, `out/captions.srt`, `out/qa_report.json`, `out/youtube.md`, `out/instagram.md`

---

## 2. Agent Roster (`name -> skill file -> inputs -> outputs`)

| Agent Name | Primary Skill File(s) | Inputs | Outputs |
|---|---|---|---|
| **Intake & Config** | `.agents/rules/youtube_producer_workflow.md`, `.agents/plugins/aitrends-2d-studio/skills/new-video/SKILL.md` | Topic, format (`short`/`longform`), aspect (`9:16`/`16:9`), resolution, style, voice source | `config.json` |
| **Fact-Check Lead** | `.agents/rules/youtube_producer_workflow.md` (Gate 2A), `.agents/plugins/aitrends-2d-studio/rules/AGENTS.md` (§12) | Topic, `config.json` | `story/FACTS.md` (verified numbers, equations, timescales) |
| **Hook Director** | `.agents/skills/hook-director/SKILL.md` | Topic, `config.json`, `story/FACTS.md` | `story/01_debate.md`, `story/02_last_beat.md` (plus optional `00_brief.md`, `03_beats.md`) |
| **Viral Script / Beat Sheet Architect** | `.agents/skills/viral-script-architect/SKILL.md`, `.agents/skills/viral-dilemma-script/SKILL.md` (for dilemma/countdown) | `story/FACTS.md`, `story/01_debate.md`, `story/02_last_beat.md`, `config.json` | `VO_SCRIPT.md` (copy-ready VO + beat-by-beat visual cue sheet + lowercase `expr` & `POSES`) |
| **Asset Manager (Audit)** | `aitrends-2d-studio/tools/asset_registry.py`, `.agents/skills/tensor-outplay-micro-detail/SKILL.md` | `VO_SCRIPT.md`, `timeline/beats.json`, `aitrends-2d-studio/shared_assets/REGISTRY.md` | `assets/ASSET_MANIFEST.json` (`HAVE` pointing to `shared_assets/...` or `NEED`) |
| **Asset Maker** | `.agents/skills/tensor-outplay-micro-detail/SKILL.md`, `.agents/plugins/aitrends-2d-studio/rules/AGENTS.md` | `assets/ASSET_MANIFEST.json`, `story/FACTS.md`, `STYLE_LOCK.md` | Custom `scenes/sets/*.js` for every `NEED` item + `build/assets_sheet/*.png` |
| **Camera Director & Storyboarder** | `.agents/skills/shot-director/SKILL.md`, `.agents/skills/motion-doctrine/SKILL.md`, `.agents/skills/cut-the-curve/SKILL.md` | `VO_SCRIPT.md`, `timeline/words.json`, `timeline/beats.json`, `assets/ASSET_MANIFEST.json` | `story/shots.json` (contiguous cuts, camera moves, seam transitions `cutCurve`/`zoomThrough`/`inverseZoom`/`rackFocus`, `music`, `sfx`) |
| **Shot Authoring Agent** | `.agents/plugins/aitrends-2d-studio/skills/make-2d-video/SKILL.md`, `.agents/plugins/aitrends-2d-studio/skills/render-video/SKILL.md`, `.agents/skills/motion-doctrine/SKILL.md`, `.agents/skills/cut-the-curve/SKILL.md`, `.agents/skills/gsap-core/SKILL.md`, `.agents/skills/gsap-timeline/SKILL.md`, `.agents/skills/hyperframes/SKILL.md`, `.agents/skills/tensor-outplay-micro-detail/SKILL.md` | `story/shots.json`, `timeline/words.json`, `assets/ASSET_MANIFEST.json`, `scenes/sets/*.js`, `engine/rig2d.js` | `scenes/cast.js`, `scenes/shots/NN_*.js` (with lowercase `expr` strings, local-space IK, grounding shadows) |
| **Thumbnail Maker** | `.agents/skills/tensor-outplay-thumbnail/SKILL.md` | `out/*.mp4` (or `build/video_silent.mp4`), scouted `--scene-t` & `--mascot-t` frames | `out/thumb_<slug>_1080x1920.png` (via `make_thumbnail.py`) |
| **SEO Packager (`desc-seo-packager`)** | `.agents/skills/tensor-outplay-packaging/SKILL.md`, `.agents/skills/yt-analytics/SKILL.md`, `.agents/skills/ig-analytics/SKILL.md` | `story/shots.json`, `VO_SCRIPT.md`, `story/FACTS.md`, `yt_analytics_28d.json`, `ig_analytics_28d.json`, `out/thumb_*.png` | `out/youtube.md`, `out/instagram.md`, `out/captions.srt` |

*(Additional studio skills available for specialized tasks: `voice-cloner`, `video-sound`, `video-styles`, `longform-story-architect`, `longform-world-builder`, `longform-render-and-qc`, `make-longform-video`, `ffmpeg-skill`, `whisper`.)*

---

## 3. Pipeline Stage Order & Human Gates (`pipeline.py`)

1. **`intake`** — Choose topic, aspect, resolution, style, voice source -> `config.json`; runs `tools/selftest.py`.
2. **`facts`** — Fact-Check Lead writes `FACTS.md`; Hook Director writes `01_debate.md` + `02_last_beat.md`.
3. **`script`** — Viral Script Architect writes `VO_SCRIPT.md`.
   - **HUMAN GATE 1 (`script`):** User reviews `VO_SCRIPT.md` and approves (`approve.py script` / Telegram Approve) or requests changes.
4. **`voice`** — Wait for user MP3 (`input/voiceover.mp3`) -> Worker runs `transcribe.py` + `beats.py` -> `timeline/words.json` + `timeline/beats.json`.
5. **`assets`** — Asset Manager runs `asset_registry.py` & writes `assets/ASSET_MANIFEST.json`; Asset Maker builds any `NEED` assets in `scenes/sets/*.js`.
6. **`asset_sheet`** — Render asset sheet into `build/assets_sheet/*.png`.
   - **HUMAN GATE (`assets`):** User approves `scenes/sets/*.js` + `assets/ASSET_MANIFEST.json` (in n8n v0, can be surfaced with contact sheet or separate gate).
7. **`scenes`** — Camera Director + Storyboarder updates `story/shots.json`; Shot Authoring Agent writes `scenes/cast.js` + `scenes/shots/*.js`; Worker runs `lint_project.py --strict`.
8. **`sheet`** — Worker runs `render.mjs --sheet --scale 0.5` -> `build/sheets/sheet_01.png` (and `loop_preview.py` if `seamlessLoop`).
   - **HUMAN GATE 2 (`sheet`):** Send contact sheet image on Telegram; user approves (`approve.py sheet` / Telegram Approve) or sends feedback to loop.
9. **`render`** — Worker runs `render.mjs --project projects/<slug>` -> `build/video_silent.mp4`.
10. **`mix`** — Worker runs `audio/mix.py --project projects/<slug>` -> `out/<Title>.mp4` (`-14 LUFS`).
11. **`qa`** — Worker runs `tools/qa_run.py` / `hook-director/scripts/qa_ending.py` -> `out/qa_report.json`.
12. **`thumb`** — Worker runs `tensor-outplay-thumbnail/scripts/make_thumbnail.py` -> `out/thumb_<slug>_1080x1920.png`.
13. **`package`** — Worker runs `tools/export_srt.py` -> `out/captions.srt`; SEO Packager writes `out/youtube.md` + `out/instagram.md`.
14. **`deliver`** — Copy deliverables (`*.mp4`, `thumb_*.png`, `youtube.md`, `instagram.md`, `captions.srt`) to `03_Content/Short_Form/Exported_Videos/<NN_Title>/` and send final links.

---

## 4. Exact Script Commands & Arguments

| Operation | CWD | Exact Command & Arguments |
|---|---|---|
| **Project Scaffold** | `aitrends-2d-studio` | `python tools/new_project.py --name <slug> --voice "<voice_path>" --aspect <9:16\|16:9> --resolution <1080p\|4k> --style <dusk\|...> --fps <30\|45\|60> --title "<title>" [--captions]` |
| **Whisper Transcribe** | `aitrends-2d-studio` | `python tools/transcribe.py --project projects/<slug> --model small --lang en [--audio <path>] [--script <path>]` |
| **Beats Segmentation** | `aitrends-2d-studio` | `python tools/beats.py --project projects/<slug> [--target 3.0] [--max 6.5] [--min 1.2] [--lead 0.15] [--tail 1.5] [--force]` |
| **Asset Registry Audit** | `aitrends-2d-studio` | `python tools/asset_registry.py` |
| **Scene / Project Lint** | `aitrends-2d-studio` | `python tools/lint_project.py --project <slug> --strict` |
| **Pipeline Gate / Next** | `.` (repo root) | `python pipeline.py next --project <slug> --json` / `python pipeline.py status --project <slug> --json` / `python pipeline.py gate --project <slug> --stage <stage>` |
| **Contact Sheet QC Render** | `aitrends-2d-studio` | `node render.mjs --project projects/<slug> --sheet --scale 0.5` |
| **Full Video Render** | `aitrends-2d-studio` | `node render.mjs --project projects/<slug>` |
| **Audio Mix (-14 LUFS)** | `aitrends-2d-studio` | `python audio/mix.py --project projects/<slug>` |
| **QA Run (Studio)** | `aitrends-2d-studio` | `python tools/qa_run.py --project projects/<slug> --mode <cta\|loop>` |
| **QA Ending Check** | `.` (repo root) | `python .agents/skills/hook-director/scripts/qa_ending.py <video_path> --mode <cta\|loop> --out <qa_out_dir>` |
| **Thumbnail Generator** | `.` (repo root) | `python .agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py --video <video_path> --scene-t <sec> --mascot-t <sec> --tag "WHAT IF" --line1 "<L1>" --line2 "<L2>" --accent <HEX> --out <out_png>` |
| **Export SRT Captions** | `aitrends-2d-studio` | `python tools/export_srt.py --project projects/<slug> --out projects/<slug>/out/captions.srt` |
| **Production OS CLI** | `.` (repo root) | `python production_os/cli.py check` / `start-run --project <slug> --topic "<topic>"` / `resume-run --run-id <id> --project <slug>` |
