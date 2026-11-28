---
name: longform-render-and-qc
description: Incremental Act-by-Act rendering, Contact-Sheet visual inspection, audio mixing with silence drops & YouTube chapters, End-Screen frame verification, and lossless multi-chapter MP4 assembly for Tensor Outplay Long-Form videos.
---

# Long-Form Render, Incremental QC & Final Assembly

Never attempt to debug 200 shots at once. Validate and lock each Act cleanly before moving on.

---

## 1. Per-Act Visual QC (Mandatory After Writing Each Act)
Run from `e:\Youtube\Stick Man Story Generation\aitrends-2d-studio`:
```powershell
node render.mjs --project "../03_Content/Long_Form/Working_Projects/<slug>" --chapter act_01_hook --sheet --scale 0.5
```
Then inspect `build/sheets/act_01_hook/sheet_01.png` using `read_file` to verify:
- Zero text/graphic collisions, readable upright fonts (`Nunito`/`Fredoka`, never cramped `Playfair italic`), and semantic match to narration (no forced maps/3D on biology lines).
- Every character stands on a grounded contact shadow (`y + 2`) with valid local IK joints; standing spectators never use `drawSeatedFigure()`; collapsed characters use `drawCollapsedFigure()` (never rotated standing figures).
- Biological/anatomical visuals use true anatomical curves (`drawMuscleBundle`, `drawKneeJoint`, `drawAbdomenAppendix`) rather than cartoon icons or wire lines.
- No static frame holds longer than `3.5s` (split 5s+ explanations into multi-angle cuts).
- Zero consecutive identical skylines/rooms and zero pitch-black void macro props.
- Act 6 `youtubeEndScreen` diorama distributes characters & environment naturally across `X = 0..1120` (no huge dead void beside characters) and leaves `X >= 1140` clear for YouTube End-Screen cards.

---

## 2. Incremental Chapter Rendering
Render finished, QC-passed chapters into `build/chapters/<act_id>.mp4`:
```powershell
node render.mjs --project "../03_Content/Long_Form/Working_Projects/<slug>" --chapter act_01_hook --workers 4
node render.mjs --project "../03_Content/Long_Form/Working_Projects/<slug>" --chapter act_02_premise --workers 4
# ...through act_06_outro
```
If you revise Act 3 later, **only re-render `--chapter act_03_science`**—then re-run final assembly in seconds!

---

## 3. Master Audio Mix & YouTube Chapter Export
```powershell
python audio/mix.py --project "../03_Content/Long_Form/Working_Projects/<slug>"
```
- Reads `config.json` (`masterTone: "cinematic"`, `loudness: -14`).
- Applies smooth `-36 dB` silence drops on shots tagged `"silence": true`.
- Writes `build/mix.wav` + YouTube timestamp chapters at `build/chapters.txt`.

---

## 4. Lossless Chapter Concatenation & Final Package
```powershell
python tools/assemble_chapters.py --project "../03_Content/Long_Form/Working_Projects/<slug>" --out "../03_Content/Long_Form/Exported_Videos/<NN_Slug>/<Episode_Title>_1080p.mp4"
```
Verify the exported MP4 with `ffprobe` (`video: h264 1920x1080 30fps`, `audio: aac`, duration match) and inspect 3–4 sample stills before finishing.
