# Case Study: "Brain Deletes Nose" (the export this skill was built from)

Evidence below comes from frame extraction, `ffprobe` and audio-level measurement of the two delivered files.
(Narration words were not transcribed; judgments are about structure, picture and sound.)

## What was delivered

| | YT_Full | IG_Loop |
|---|---|---|
| Duration | 39.47 s | 35.13 s |
| Last scene | "WHICH ONE BREAKS YOU FIRST? Nose / Eyes / Guts - Tap Like if you just blinked manually" (about the last 4.3 s) | "TIMER // 00.0s - REALITY EDITED AGAIN - FILTERS RESTORED - BACK TO NORMAL" |
| Audio at the final sample | decays to about -50 dB (resolves) | still about -24 dB vs -19 dB reference (cut while active) |
| Frame 0 | single black frame | single black frame |

QA script verdict on IG_Loop: **FAIL truncation** (100% of frames identical to the YT file for its whole
length, last 4.3 s removed), WARN black frame 0, WARN weak loop seam (similarity 0.39), WARN audio at full
level at the last sample.

## What went wrong (misjudgment, in order of damage)

1. **Truncation instead of design.** The IG file is the YT file with the final 4.3 s deleted. The deleted part
   was the only place where the viewer was asked to act. The agent equated "loop/incomplete" with "cut the end".
2. **The ending it kept is a resolution.** "Reality edited again / Filters restored / Back to normal" tells
   the audience the problem is solved. Resolution kills comments. Intentional incompleteness needs an
   unresolved OUTCOME with a COMPLETE-looking ending.
3. **No loop engineering.** Last frame (green panel, two mascots) and first frame (title card, character +
   brain) are different layouts; no sentence or sound continues across the seam; frame 0 is black. The file
   is labelled "Loop" but nothing makes it loop.
4. **Sound cut while active.** The audio is still near full level at the last sample: a hard cut.
5. **Weak pressure in the YT version's own ending.** The question card is a static layout; the 3 options are
   good, but there is no clock, pulse or reaction keeping tension alive, and the previous beats stack
   science-jargon headers (SACCADIC MASKING, VISCERAL ATTENUATION) with little personal stake.

## What the agent should have done (rebuild plan)

Same body. Rebuild only the Last Beat, per platform, using this skill's Phase 1-3.

**Debate sheet**
- Question: "Which one breaks you first: Nose, Eyes or Guts?" (Rank-It, 3 camps).
- Stake in second person: "Your brain is deleting these RIGHT NOW. Which glitch would you notice first?"

**yt_full ending (about 4.5 s)**
- VO (shown as <= 8 words): "FILTERS OFFLINE. WHICH ONE BREAKS YOU FIRST?"
- Visual: the three filters as three glowing keywords (Nose / Eyes / Guts) each pulsing in turn on a 1-2-3
  beat; the mascot brain flickers; a 3-2-1 chaos timer on top; the picture keeps moving.
- Sound: riser -> drop to 0.3 s silence -> single hit; hold the last frame 1.0 s.
- Pinned comment: "I'd notice Eyes first. Change my mind."

**ig_loop ending (about 4.0 s) with a designed seam**
- Do NOT show "back to normal". Show the glitch returning for one frame: the nose/eye/gut overlay flickers
  back on a calm frame, the mascot brain winks.
- Last line (VO): "...and your brain is editing this video right now." Opening card (frame 0, no black):
  "YOUR BRAIN IS LYING RIGHT NOW." -> sentence loop.
- Visual match: end on the same character/brain pose and the same title-card layout as frame 0.
- Short on-screen line: "NOSE, EYES OR GUTS?" Caption holds the full question + one tag trigger
  ("send this to someone who just blinked").
- Compress a MIDDLE beat (e.g. one of the two repeated "Corneal friction muted / Eyeball drag muted" cards) to
  hit the shorter runtime; keep the ending.

**Script note**: replace each jargon header with a stake. "SACCADIC MASKING" -> "YOUR BRAIN SWITCHES OFF YOUR
VISION EVERY TIME YOUR EYES SNAP" (verify the claim before using it). Keep the term as small subtext.

## Expected QA after the fix

`python scripts/qa_ending.py ig_loop.mp4 --mode loop --compare yt_full.mp4`
-> truncation PASS, opening PASS (no black), loop seam PASS (similarity >= 0.65), audio tail reviewed as a
sentence loop.
`python scripts/qa_ending.py yt_full.mp4 --mode cta` -> audio tail PASS, opening PASS.
