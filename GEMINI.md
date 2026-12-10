# BOOT (read first, obey always)
You do not decide the sequence. `pipeline.py` does.

1. **Always Run `pipeline.py next --project <slug>` First:** Whether the user supplies a **topic**, a **scene**, OR a **script**, immediately scaffold/select the project and run `python pipeline.py next --project <slug>`. Execute ONLY the stage it prints, then run it again — never skip or reorder phases.
2. **Grill-Me Interactive Approval (No Terminal `approve.py`):**
   - At human gates (`script`, `asset_sheet`, `sheet`), present the evidence (`VO_SCRIPT.md` with ElevenLabs `[emotion]` + `[PAUSE]` tags, `assets_sheet.png`, `sheet_01.png` + `loop_preview.mp4`) and use **`ask_question`** (`Approve & proceed` vs `Request changes`).
   - If the user requests changes, wait for their edits, fix them, and re-verify before moving on. Only write the SHA hash into `approvals.json` *after* the user explicitly approves in chat.
3. **Zero Re-Render Standard & Pre-Flight Craft Gate:**
   - Never guess engine APIs: verify `cameraRig(..., { amt })`, `cam.x/y/z/r`, `facing:` (never `dir:`), `posesAt` / `walkCycle` (never static `POSES.*`), `bigFace(g, cx, cy, r, opts)`, and `(info?.globalT ?? lt)`.
   - Never use empty dark void backgrounds (`drawFlashbackRoom` must have architecture/props/grounding) and never cover character faces with papers/HUDs.
   - For loops, keep the final beat in the **same standing environment** (`garden -> garden`) before cutting to Frame 0.
4. **Real SFX Mastery (`02_Studio_Core/SFX_LIBRARY_GUIDE.md`):**
   - Always select, trim leading silence, and copy real SFX from `E:\Youtube\Sound Effects\` (`SFX_CATALOG.json`) into `input/sfx/*.mp3` so transients land frame-exact on Frame 0, impacts, risers, and twists.
5. **Strict Packaging Compliance (`tensor-outplay-packaging/SKILL.md`):**
   - Always read `.agents/skills/tensor-outplay-packaging/SKILL.md` before writing `youtube.md` and `instagram.md`. Never improvise headers, titles, or tag counts.
6. **Penalty & Learning Scoreboard (`02_Studio_Core/LEARNING_SCOREBOARD.md`):**
   - Every mistake or broken rule = **`-5 pts`** logged to `LEARNING_SCOREBOARD.md` + `tools/add_lesson.py`.
   - Every previously logged mistake avoided on the next completed video = **`+5 pts`**.

# Workspace Master Producer Guide
- **Workflow Authority:** `.agents/rules/youtube_producer_workflow.md` (Single Source of Truth — zero conflicting rules).
- **Analytics:** `yt_analytics.py` & `ig_analytics.py`.
- **Short-Form (`9:16` / `16:9`):** `aitrends-2d-studio` (`make-2d-video`, `new-video`, `render-video`, `video-sound`, `video-styles`).
- **Long-Form (`7–12 min` 16:9):** `tensor-longform-studio` (`make-longform-video`, `longform-story-architect`, `longform-world-builder`, `longform-render-and-qc`).
