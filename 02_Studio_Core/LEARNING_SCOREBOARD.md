# Tensor Outplay — Learning & Penalty Scoreboard

> **Scoring Rule:** `-5 pts` for every mistake or broken workflow rule. `+5 pts` earned back for each previously logged mistake that is cleanly avoided on the next delivered video.

- **Current Score:** **`0 pts`** (`-30 pts` + `+30 pts` recovered on `pain-bubble-dilemma-1209`)

## Logged Mistakes & Broken Rules (`2026-12-09` — `lose-best-friend-5m-1209`)

| ID | Mistake / Rule Broken | Penalty | Status | Permanent Prevention |
| :--- | :--- | :---: | :---: | :--- |
| `M-01` | Passed `{ zoom, panX }` to `cameraRig()` instead of `{ amt }` -> `12/12` static shots | `-5` | Recovered (`+5` on `pain-bubble-dilemma-1209`) | `camera_rig_bad_args` ERROR in `tools/lessons.json` |
| `M-02` | Used static `POSES.*` objects instead of `posesAt` / `walkCycle` keyframed limbs | `-5` | Recovered (`+5` on `pain-bubble-dilemma-1209`) | `static_pose_no_anim` WARN in `tools/lessons.json` |
| `M-03` | Used `dir: -1` instead of `facing: -1` on `drawFigure` -> `JAKE` faced wrong way (`s01–s03`) | `-5` | Recovered (`+5` on `pain-bubble-dilemma-1209`) | Added to `01_REVIEW_CHECKLIST.md` & workflow Gate 3 |
| `M-04` | Empty dark void BG in `s05` + Page-3 paper covering faces in `s06` | `-5` | Recovered (`+5` on `pain-bubble-dilemma-1209`) | Mandatory `sheet_01.png` visual crop check before approval |
| `M-05` | Wrote `youtube.md` & `instagram.md` from memory instead of reading `tensor-outplay-packaging/SKILL.md` | `-5` | Recovered (`+5` on `pain-bubble-dilemma-1209`) | Mandatory `SKILL.md` read enforced in `pipeline.py` & `GEMINI.md` |
| `M-06` | Switched `s12` end-scene to `bigFace` instead of keeping MC standing in the same garden on `"When you say..."` before looping to Frame 0 | `-5` | Recovered (`+5` on `pain-bubble-dilemma-1209`) | Loop-continuity rule in `GEMINI.md` & `youtube_producer_workflow.md` |
