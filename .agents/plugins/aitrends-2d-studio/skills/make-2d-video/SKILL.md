---
name: make-2d-video
description: >
  Turn any topic, script, or voiceover into a fully animated cinematic stick-figure video
  in the aiTrends 2D Studio style (locked dark-ink hero rig with signature blue hoodie,
  amber rim light, moody 2.5D sets, dynamic infographics, bigFace acting close-ups,
  zero-collision typography, and custom audio score). Runs the complete end-to-end pipeline.
metadata:
  version: "0.2.0"
  author: aiTrends
---

# aiTrends 2D Studio: One-Shot Autonomous Video Pipeline

Turn a topic or voiceover into a finished broadcast-quality MP4 where every frame is code-rendered (HTML5 Canvas + Three.js + Playwright), captured deterministically at 24fps, scored with mood-synced music, and muxed with sound effects normalized to −14 LUFS.

---

## ⚡ The Golden Rules of Production

1. **Strict Spatial Separation (Zero Collision):** Follow `rules/AGENTS.md` vertical tiers (Header $Y \le 220$, Graphic $Y \in [240, 780]$, Telemetry $Y \ge 800$). Never overlap text or icons.
2. **Local Coordinate IK (Anti-Glitch):** Pose overrides in `drawFigure` MUST use local stick-figure space (feet at `[0,0]`, shoulders at `[0, -174]`). Never pass world canvas coordinates.
3. **Pacing Rhythm:** Rotate camera framing every 2–3 seconds across Establishing, Macro Insert, BigFace Close-Up, Vector Infographic, and Kinetic Action.
4. **Visual Grounding:** Every character on a surface must have a contact shadow ellipse (`rgba(0,0,0,0.35)`). No floating props or disconnected horizon lines.
5. **Contact Sheet Visual QC:** The agent MUST inspect rendered contact sheets (`build/sheets/sheet_XX.png`) using `read_file` to verify visual quality BEFORE rendering final video.
6. **No Channel Branding:** Never insert any channel name or watermark unless explicitly requested and approved by the user.

---

## Stage 1: Intake & Interactive Configuration

When the user starts a video or asks to make Shorts/episodes, **call the `ask_question` tool** (skipping anything already answered) to align on:

1. **Topic:** User already has a topic, **OR** wants **10 viral topic pitches** first.
2. **Format & Scope:** Short-Form (`9:16` / `16:9`) standalone vs multi-part series.
3. **Aspect Ratio & Resolution:** `9:16 Vertical` (Shorts/Reels @ 30fps) or `16:9 Landscape` (`1080p` / `4K`).
4. **Lighting & Visual Style:** `Cinematic Dusk` (signature), `Midnight Blue`, `Golden Hour`, `Neon Noir`, `Soft Storybook`.
5. **Voiceover Source & Captions:**
   - Generate via lightweight local voice cloner (`02_Studio_Core/voice_clone.py` using saved `abhijeet` or `mike` profiles), OR upload VO file, OR output copy-ready punctuated script first + confirm caption mode.

---

## Stage 2: Copyable Script, Animation Plan & Preview Checkpoints (If starting from Topic)

If the user gave a topic without audio:
1. Deliver a **clean, copy-ready voiceover script** (with natural punctuation & pause beats) PLUS a scene breakdown listing physics, biological/chemical diagrams (`longform.js` + `anatomy.js` Vitruvian 8-head atlas + `@iconify-json/healthicons` `<=110px`), kinetic motion (`motion-doctrine` / `cut-the-curve` / `gsap-timeline`), HyperFrames seams, and relative element grounding.
2. Lock `STYLE_LOCK.md` and `FACTS.md` (recomputing every physics/chemistry formula before writing shots) and check in frequently with the user on style, captions, and **how long of a preview** (`--from` / `--to` or `--sheet`) to inspect before full render. Once audio is ready, proceed immediately to Stage 3.

---

## Stage 3: Project Setup & Whisper Transcription

Inside `aitrends-2d-studio/`:
```bash
python tools/new_project.py --name <slug> --voice "<voiceover path>" --aspect <16:9|9:16> --resolution <1080p|4k> --title "<title>"
python tools/transcribe.py --project projects/<slug> --lang en --model small
python tools/beats.py --project projects/<slug>
```

Verify `timeline/words.json` contains word-level timestamps.

---

## Stage 4: Story Breakdown & Cast Setup

1. Check `scenes/cast.js`:
   - Hero: `top: 'hoodie', color: '#1e56a0', color2: '#153e75'`
   - Jake: `top: 'hoodie', color: '#27ae60', head: 'capBack'`
   - Maya: `top: 'jersey', color: '#9b59b6', head: 'ponytail'`
   - Doc: `top: 'labcoat', color: '#f0ecf6', face: 'glasses'`
2. Break story into 40–46 contiguous shots in `story/shots.json` (average 2.4s per cut).
3. Ensure every shot has a clear visual premise tied directly to the narration word timings.

---

## Stage 5: Scene Generation (Zero-Collision Code)

Generate JavaScript scene files under `scenes/shots/NN_<name>.js`:
- Use `registerShot('<id>', { draw(g, t, info) { ... } })`.
- Strictly enforce `rules/AGENTS.md`:
  - Opaque chips behind curve graph labels (`rr(g, x - w/2, y - 18, w, 36, 8)`).
  - Clearance around `bigFace` (lateral $100\text{px}$ buffer).
  - Ground contact shadows for every character.
  - Active physical animations (lifting, shock, camera drift).

---

## Stage 6: Contact-Sheet Visual QC Loop

Run:
```bash
node render.mjs --project projects/<slug> --sheet --scale 0.5
```
**Mandatory Verification:**
- Read the generated `build/sheets/sheet_01.png` and subsequent sheets (plus zoomed crops of complex anatomy/vascular/prop frames) with `read_file`.
- Check:
  1. No text overlapping other text or shapes.
  2. Character limbs natural, no infinite stretching or pinched forearms.
  3. Grounding shadows present.
  4. Anatomy & vascular micro-detailing passes Sobotta/Netter standard (`engine/anatomy.js` Vitruvian 8-head classical athletic layers `crown -410 -> soles +410`, Level-5 capillary trees, micro-detailed organs — zero bright flat Lego shapes or wide torsos).
  5. Scientific & mechanical realism passes `tensor-outplay-micro-detail/references/science-realism.md` (`d3-geo` Earth, tetrahedral crystals, exact slider-crank kinematics, sleek cars & jetliners, zero rays crossing `hudHeader`).
  6. Infographics readable (`>= 30px` on 9:16) and centered.
  7. If any flaw is spotted, edit the scene/engine code and re-sheet before full render.

---

## Stage 7: Sound Design & Final Render

1. Populate `shots.json` music moods (e.g. `dusk_intro`, `tension_buildup`, `scientific_pulse`, `action_climax`, `warm_outro`).
2. Add per-shot SFX cues (impacts, kettle hiss, whooshes, heartbeats, sirens).
3. Execute render:
   ```bash
   node render.mjs --project projects/<slug>
   python audio/mix.py --project projects/<slug>
   ```
4. Output finished MP4 to `out/<title>.mp4`. Verify audio loudness is normalized to −14 LUFS.

---

## Stage 8: Post-Render Thumbnail (`tensor-outplay-thumbnail`) & Cross-Platform Packaging (`desc-seo-packager`)

1. **Thumbnail Maker:** Follow `.agents/skills/tensor-outplay-thumbnail/SKILL.md`: scout `1 frame / 5–8s` contact sheet with `ffmpeg`, pick `--scene-t` (hero prop/visual) and `--mascot-t` (clean dark-background MC reaction face), sample `--accent` from scene artwork, and run `scripts/make_thumbnail.py`. Visually inspect at full & `120px` mobile-feed preview before delivering.
2. **Desc & SEO Maker (`desc-seo-packager`):** Invoke the `desc-seo-packager` subagent (or follow `.agents/skills/tensor-outplay-packaging/SKILL.md`) reading live `yt_analytics_28d.json` + project `shots.json`/`FACTS.md` to automatically deliver algorithm-specific **Title, Description, Hashtags, Backend Tags, Pinned Comment, and IG Reels Copy + Topics**, saved to `<export_dir>/seo_packaging.md`.
