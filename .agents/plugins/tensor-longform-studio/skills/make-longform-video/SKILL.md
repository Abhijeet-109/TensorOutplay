---
name: make-longform-video
description: End-to-end 7-stage pipeline to turn a topic, story outline, or long-form voiceover into an 8–12 minute Hybrid Tensor Outplay animated episode (6-Act structure, architectural sets, offline d3-geo maps, Iconify SVG props, micro-acting, VoiceStudio/ElevenLabs audio + silence drops, Act-modular rendering, and 15s YouTube End-Screen diorama).
metadata:
  version: "1.0.0"
  author: Tensor Outplay
---

# Tensor Outplay Long-Form Studio — Autonomous 6-Act Video Pipeline

Builds 5–15 minute (`1080p` / `4K` @ `30fps`, `16:9`) Hybrid Long-Form videos combining Creator 1 architectural world-building & scientific authority with Creator 2 comedic micro-acting & setup→payoff storytelling—sharing `aitrends-2d-studio/engine/` cleanly without affecting Short-Form workflows.

---

## Stage 1: Intake & Interactive Configuration
Use `ask_question` to lock:
1. **Topic:** User topic or pitch **10 viral topic ideas** first?
2. **Format & Scope:** Long-Form (`7–12 min` 6-Act Docu-Comedy), `16:9` (`1080p` / `4K` @ `30fps`), standalone video vs multi-episode series.
3. **Visual Style & Captions:** `dusk` (signature), `midnight`, `golden`, `neon`, or `storybook` + captions ON/OFF.
4. **Audio Input:** Lightweight local voice cloning via `02_Studio_Core/voice_clone.py` (`abhijeet` or `mike` saved profiles in `02_Studio_Core/Voice_Samples/`), pre-recorded VO MP3/WAV, or write copyable script first.

---

## Stage 2: Hybrid Script, Copyable VO & Setup→Payoff Design (`/longform-story-architect`)
Before coding any shot:
1. Deliver BOTH a **clean copy-ready voiceover script** (rich punctuation, pauses) AND a scene-by-scene blueprint (`03_Content/Long_Form/Working_Projects/<slug>/input/script.txt` at **125–145 WPM**).
2. Embed **3–5 explicit `[PAUSE 1.5s]` / `[SILENCE DROP]` beats** and mark real source citations (`Author, Year, Journal`).
3. Lock **3–5 Setup → Payoff callbacks** in `story/bible.md`.
4. If generating audio via local voice cloning (`python 02_Studio_Core/voice_clone.py --voice abhijeet --script ... --out ...`), save mastered stems into `03_Content/Long_Form/Audio_Inputs/` and verify pacing before visual timing.
5. Check in with the user on preview duration, captions, style, biological diagrams, physics, and kinetic motion before final render.

---

## Stage 3: Project Scaffold & Whisper Word Alignment
From `e:\Youtube\Stick Man Story Generation\aitrends-2d-studio`:
```powershell
python tools/new_longform_project.py --name <slug> --voice "<voice_path>" --resolution 1080p --fps 30 --style dusk --title "<Episode Title>"
python tools/transcribe.py --project "../03_Content/Long_Form/Working_Projects/<slug>" --lang en --model small
python tools/beats.py --project "../03_Content/Long_Form/Working_Projects/<slug>"
```
Verify `timeline/words.json`, `timeline/sentences.json`, and `story/chapters.json`.

---

## Stage 4: Storyboard & Act-Tagged Shot List (`story/shots.json`)
Break the episode into **90–160 purposeful shots** across the 6 Acts (`avg ~4.0–6.0s` per continuous animated set beat, faster `2.0–3.0s` during hooks and comedic banter):
- Every entry in `story/shots.json` MUST include `"act": "act_01_hook"` (matching `story/chapters.json`).
- Tag silent comedy/pause beats with `"silence": true`.
- Enforce **Zero Consecutive Repeated Backdrops** (alternate interior/exterior/map/chalkboard/front-acting/split-screen).
- Reserve the final `15–20s` strictly for an Act 6 `youtubeEndScreen` living diorama.

---

## Stage 5: Act-by-Act Scene Authoring + Visual QC (`/longform-world-builder`)
Work **one Act at a time** (saves context & lets you verify visuals early!):
1. Import shared primitives from `/engine/core.js`, `/engine/rig2d.js`, `/engine/fx2d.js`, `/engine/ui2d.js`, and `/engine/longform.js`.
2. Call `await preloadWorldMap()` / `await preloadIcons('lucide')` once at module load for shots that use `drawWorldMap()` or `drawIconProp()`.
3. After finishing each Act (`scenes/acts/act_01_hook/*.js`), render ONLY that Act's contact sheet:
   ```powershell
   node render.mjs --project "../03_Content/Long_Form/Working_Projects/<slug>" --chapter act_01_hook --sheet --scale 0.5
   ```
4. Inspect `build/sheets/act_01_hook/sheet_*.png` with `read_file`. Fix any void macros, stiff rigs, cramped UI, or missing ground shadows BEFORE starting Act 2.

---

## Stage 6: Audio Scoring, Ducking & Silence Drops
Author `story.music` section transitions in `story/shots.json` matched to each Act's mood, plus shot `"sfx"` / `"amb"` cues:
```powershell
python audio/mix.py --project "../03_Content/Long_Form/Working_Projects/<slug>"
```
Confirm `build/mix.wav` (`-14 LUFS`, cinematic tone shelf active) and `build/chapters.txt` (`00:00 ...`) generated cleanly.

---

## Stage 7: Incremental Chapter Render & Final Assembly (`/longform-render-and-qc`)
Render chapters incrementally (`--chapter act_01_hook` .. `act_06_outro`), assemble losslessly + mux audio, export clean deliverable + script + thumbnail into `03_Content/Long_Form/Exported_Videos/<NN_Episode>/`:
```powershell
python tools/assemble_chapters.py --project "../03_Content/Long_Form/Working_Projects/<slug>" --out "../03_Content/Long_Form/Exported_Videos/<slug>/<Final_Title>.mp4"
```

---

## Stage 8: Post-Render Thumbnail (`tensor-outplay-thumbnail`) & Cross-Platform Packaging (`desc-seo-packager`)
1. **16:9 Thumbnail Composition:** Generate companion `1280×720` / `1920×1080` high-contrast 2-column artwork + `9:16` Shorts cutdowns if clipping highlights.
2. **Automated SEO & Desc Maker:** Invoke `desc-seo-packager` (`.agents/skills/tensor-outplay-packaging/SKILL.md`) using `yt_analytics_28d.json`, `build/chapters.txt`, and `FACTS.md` to deliver YouTube Long-Form (chaptered description, `<60 char` curiosity title, 500-char backend tags, source citations, pinned comment) + Instagram Reels promo captions saved into `<export_dir>/seo_packaging.md`.
