---
name: longform-story-architect
description: Hybrid Long-Form screenwriting, retention pacing, setup-and-payoff threading, academic citations, dialogue comedy beats, and 6-Act storyboard planning for 7–12 minute Tensor Outplay episodes.
---

# Long-Form Story Architect (Hybrid Docu-Science + Narrative Comedy)

Use this skill during Stage 2 & Stage 4 of `make-longform-video` to avoid "stretched 2-minute Short" syndrome.

---

## 1. The 6-Act Retention Skeleton (8–11 Minutes Target)

| Act | Target Share | Purpose & Reference Techniques |
| :--- | :--- | :--- |
| **`act_01_hook`** | `0:00 – 0:45` | Grounded everyday setting (`cafeStorefront`, bedroom) → sensory twist → fast mounting anomaly (3–5 rapid cuts) → **In-world Title Reveal** + `1.5–3.0s` breathing pause. |
| **`act_02_premise`** | `0:45 – 2:30` | Immediate real-world rules shown through relatable props & **Companion Banter** (`mc` + `jake`/`maya`). Plant **Setup #1 & #2** (running gag / prop counter). |
| **`act_03_science`** | `2:30 – 4:45` | Step-by-step progressive `classroomChalkboard` or `dotMatrix` explanation + **physical visual metaphor** (toolbox, bleachers, containers) + **`citationStrip`**. **Retention Reset at ~3:30** (`eraBadge` time jump or perspective shift). |
| **`act_04_escalation`** | `4:45 – 7:00` | Zoom out to global / historical scale: `drawWorldMap` animated flight/spread arcs, `splitComparePanel` (4–5 cities), `newsDesk`, or `sepiaFlashback` history parallel. |
| **`act_05_climax`** | `7:00 – 9:00` | Peak physical/emotional stakes (`realisticFire`, `cameraRig` impact, `animeBurst` / `bonkCloud` contrast) → **Deliver all Setup → Payoff callbacks** in tight succession. |
| **`act_06_outro`** | Final `20–30s` | Warm emotional / witty bookend callback + **15s `youtubeEndScreen` Living Diorama** + character-tied comment prompt (*"Who's the Jake in your group?"*). |

---

## 2. Script Pacing, Semantic Fit & Kinetic Splitting
- **Base Narration Rate:** `125–145 WPM` (~1,000–1,450 words for 8–10 minutes).
- **Mandatory Silence & Breathing:** Every Act transition gets a `>= 1.2s` narration gap; at least 1 comedic line gets `"silence": true` so music drops right before the punchline.
- **Max 3.5s Static Hold Rule:** Never park the viewer on one static diagram, clinical checklist, or monologue frame for `5–6s`. Split `5s+` science/story beats into `2–3` distinct visual cuts (e.g., wide organ schematic → cellular zoom → reactive close-up) or animated camera/element progression synced to `wordTime()`.
- **Word-Synced Dilemma Typography:** When the narrator poses a dramatic binary choice (*"Lift... or save yourself?"*), time each phrase to `wordTime()` rather than displaying static text walls.
- **Semantic Visual Fidelity:** Never insert a world map or 3D showcase unless the script literally discusses geography or architecture; biology lines require real anatomical diagrams (`drawMuscleBundle`, `drawKneeJoint`, `drawAbdomenAppendix`).
- **Balanced End-Screen Staging:** Spread characters, props, and trees naturally across `X = 0..1120` (avoiding dead whitespace beside the cast) while reserving `X >= 1140` for YouTube's End-Screen cards & Subscribe circle.
- **No Narration-Slide Lists:** Never write `"First... Second... Third..."` over blueprint boxes or static bullet cards. Frame each point as a concrete mini-scene or active vignette happening to `mc`, `jake`, `maya`, or `doc`.

---

## 3. Setup → Payoff Planning Template (`story/bible.md`)
Design 3–5 concrete callbacks before writing `shots.json`:
1. **Numeric / Visual Gag Counter:** e.g., small subtle HUD counter (`Mistake #1` → `#4` → climax `#12`) or forgotten object (`backpack`, `kettle`, `cat`).
2. **Mascot Companion (`drawAnimal`):** Give `cat` or `bird` a quiet early cameo in Act 1, a mid-episode reaction beat in Act 3/4, and a cozy cameo in Act 6 End-Screen diorama.
3. **Final Question Tie-In:** Mirror an Act 2 character quirk directly in the closing CTA.
