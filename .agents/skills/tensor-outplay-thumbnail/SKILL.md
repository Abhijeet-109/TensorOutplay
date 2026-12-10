---
name: tensor-outplay-thumbnail
description: Create 9:16 YouTube Shorts thumbnails (and companion 16:9 compositions) for the "What If" animated channel by composing actual frames from the rendered video with a mascot cut-out and flat bold Anton typography. Use whenever a thumbnail is requested for a finished video or right after final render.
---

# Goal
A thumbnail that looks designed, not generated: flat, 3 colours, one focal object, one reaction face, huge readable text.
Do NOT use an image-generation model for any part of it. Every pixel comes from (a) frames of the video, (b) a real font (`Anton`), (c) deterministic Python compositing.

# Tools (all local, deterministic)
- `ffmpeg` / `ffprobe`: pull exact frames from the video
- Python: `pillow`, `numpy`, `scipy` (installed in workspace environment)
- Font: **Anton** (`assets/Anton-Regular.ttf`, Google Fonts OFL, bundled in this skill)
- Script: `scripts/make_thumbnail.py` (do not rewrite core logic; tune arguments cleanly per video)

# Workflow
1. **Probe**: `ffprobe` the video (size, duration). Shorts are `1080x1920`; output is always `1080x1920`.
2. **Scout frames**: extract 1 frame per ~8 s (`ffmpeg -i in.mp4 -vf "fps=1/8,scale=640:-1" f_%02d.jpg`), tile them into ONE contact sheet and inspect it visually with `read_file`. Pick:
   - **scene frame (`--scene-t`)**: the clearest hero objects (e.g. upgraded cans, anatomy, world prop). No big on-screen text over them; hero objects spread across the middle of the frame.
   - **mascot frame (`--mascot-t`)**: the MC mascot with the strongest reaction (`shocked` / `worried` / `realization`). Its background must be a flat or smooth gradient so it can be cut out cleanly.
3. **Write the hook** (see Design Rules below). Sample the accent colour directly from an object in the scene frame (e.g. bright green `9BE22A`, amber `FFB84D`, cyan `7EE8FF`).
4. **Run**:
   ```bash
   python ".agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py" --video in.mp4 --scene-t 3 --mascot-t 60 --tag "WHAT IF" --line1 "30 DAYS" --line2 "ONLY ENERGY DRINKS?" --accent 9BE22A --out thumb.png
   ```
   - **PowerShell `$` Escaping:** Never pass unescaped `$` inside double quotes on Windows PowerShell (`"$1,000,000"` expands `$1` to empty string, yielding `,000,000`). Use words (`"ONE MILLION"`) or escape `` `$ ``.
5. **Inspect the output** at `540x960` and downscaled to ~`120px` wide (phone-feed size) via `read_file`. Verify `--mascot-t` did NOT land inside a `blinkAt()` closed-eye frame! Run every item in the Quality Checklist. Fix by tuning arguments (`--scene-t`, `--mascot-t`, `--mascot-scale`, `--mascot-min-y`, text), never by adding glow/particles. Max 3 iterations.

# Design Rules (Why It Stops the Scroll)
- **Palette: 3 colours.** Ink `#080A14`, off-white `#F2EEE3`, one accent colour sampled from the scene. Zero gradients on text, zero outer glow, zero lens flare, zero chrome/3D text, zero random particles.
- **Type:** `Anton` only, all caps, hard black drop shadow (`+5, +7 px`). `Line 1` = 1–3 word hook in off-white (`#F2EEE3`). `Line 2` = clarifying punchline in accent colour. Max ~6 words total.
- **Layout:** All text strictly in the top third (`Y = 150–700`). The bottom ~25% is covered by the YouTube Shorts UI, so keep nothing vital there. Hero objects stay visible in the middle band; text must NEVER cover hero objects.
- **Mascot:** Bottom-right, ~`60%` scale, cropped naturally at the canvas edge, reaction face crisp and unblocked by text. Left-chest `(T)` hoodie logo may remain partly visible.
- **Hide In-Video Ghost Text:** The top `640px` is filled with solid ink (`#080A14`) fading smoothly out by `840px` so burned-in video titles/labels never ghost through.
- **One Clear Idea in 1 Second:** Number or question hooks (`"30 DAYS"`, `"ZERO ECHO"`, `"5 SECONDS"`) outperform vague descriptions.
- **Channel Distinction:** Avoid copying external channels' yellow+navy `"WHAT IF?"` lockup or chin-hand thinking poses. Keep the signature dark-ink MC + split amber/cyan rim.

# Quality Checklist (All Must Pass)
- [ ] Readable cleanly when shrunk to `120px` width (mobile feed preview)
- [ ] All text inside canvas with `>= 60px` margin, zero clipping
- [ ] Zero ghost text from underlying video frame leaking into top header band
- [ ] Hero objects not covered by text; mascot face not covered by anything
- [ ] Strict 3-colour hierarchy + scene artwork only
- [ ] Zero gibberish micro-text, random badges, or extra stickers
- [ ] Mascot cut-out edge has no bright halo or leftover background patches (if any appear, adjust `--mascot-t`, `--mascot-scale`, or `--mascot-min-y`)

# Known Limits & 16:9 Landscape Rule
- Cut-out assumes the `--mascot-t` frame has a smooth/dark background. If all frames have busy architectural backgrounds behind the MC, ask the user for a clean transparent MC PNG or render one clean MC bust still directly from `engine/rig2d.js` (`bigFace`) on flat `#080A14`.
- **Gradient Room Cutout Fix:** When `--mascot-t` comes from a dark gradient room (`lum 30–70`) where simple luminance thresholding leaves a rectangular box, use a **border-connected flood-fill** (`max(R,G,B) < 72` via `scipy.ndimage.label` touching image edges, keeping the largest foreground component) + `1px` erosion + `1px` Gaussian feather on alpha.
- **Line-2 Headroom Clearance:** Verify `--scene-t` hero subjects/helmets sit cleanly below `Line 2` (`Y >= 690`); if the top of a subject clips `Line 2`, shift the background layer down cleanly before compositing the `#080A14` top fade.
- **16:9 Landscape (`1280x720`):** Requires a dedicated 2-column composition (text left, mascot/focal prop right, same 3-colour `#080A14` + `#F2EEE3` + 1 accent + `Anton` caps). Never crop a `9:16` thumbnail to `16:9`.

# Output
Save `thumb_<slug>_1080x1920.png` next to the exported video and report to the user: timestamps used (`--scene-t`, `--mascot-t`), exact headline text, accent hex colour, and the verified thumbnail path.
