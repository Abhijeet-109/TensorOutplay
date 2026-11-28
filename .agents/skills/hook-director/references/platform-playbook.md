# Platform Playbook: YouTube Shorts vs Instagram Reels (read in phases 4, 6, 8)

Treat everything here as working heuristics. Platforms change; confirm with the channel's analytics and,
when a number matters (limits, specs), check current platform documentation.

## 1. What each platform optimizes for (design implication in bold)

| | YouTube Shorts | Instagram Reels |
|---|---|---|
| Core signals | viewed vs swiped away, % viewed/average view duration, replays, likes, comments | watch time, completion, rewatches, sends (DM shares), saves, comments |
| Discovery text | title + description + spoken words/transcript matter; tags have very little effect | caption keywords, on-screen text and spoken words are indexed; hashtags capped at 5 per post/Reel (since Dec 2025) |
| Replay behaviour | Shorts replay automatically, so a clean loop can push average view above 100% | Reels replay automatically too; rewatch is a strong signal |
| Best ending | **Question-Lock / Rank-It with a designed CTA beat**; invite a comment | **Loop ending + a share trigger**; invite a send ("send this to...") and a comment |
| Profile surface | Shorts shelf/channel grid: custom thumbnail can be set | Profile grid shows a centre crop (about 3:4) of the cover: keep text inside y 300-1500 of 1920 |

## 2. Native ending per platform (same body, different Last Beat)

**yt_full**
- Ending type: Question-Lock, Rank-It or Forced Binary.
- Last 4-5 s: VO asks the single question; on-screen shows <= 8 words + 2-3 keyword options; timer/pulse keeps
  the picture alive; sting/decay at the end; hold the final composed frame 0.8-1.2 s.
- Pinned comment: re-ask the question + seed one option ("I'd pick Eyes. Change my mind.").

**ig_loop**
- Ending type: Loop (sentence + visual match) + Tag-a-Friend or Rank-It.
- Same body; you may compress or drop a middle beat to shorten. NEVER delete the ending beat.
- The question is spoken and appears as one short line; the final line flows into the opening card; frame 0 is the
  hook; the last frame shares layout/colour with frame 0.
- Caption: keyword-rich first line (the first ~125 characters show before "more"), the question again,
  one send trigger, <= 5 hashtags (put them in the caption).
- Do not make it a different story: same topic, same debate, native ending.

## 3. Safe zones (1080x1920)

- Top 150 px and bottom 380 px: covered by platform UI/captions. Right-side 120 px: action buttons.
- Keep the hook text between y 220-700. Keep the CTA keywords between y 700-1500.
- Reels grid crop: key text/face between y 300-1500.
- Burn captions for the hook line and the question; many viewers watch muted.

## 4. Cover / thumbnail frame

- Frame 0 should itself be a strong cover (hook text visible, one focal object, reaction face).
- If a custom cover is used, it must be a different, designed image (see the channel's thumbnail skill) and the
  text must still be readable at 120 px wide.

## 5. Packaging (phase 8)

Write these into `08_packaging.md` for each platform, deliberately different:
- **Title (YouTube)**: <= 100 chars, primary keyword first, a question or impossible number, no clickbait the
  video does not pay off.
- **First line (Instagram caption)**: keyword + hook, inside 125 characters.
- **Description/caption body**: 3-5 lines: what happens (in keywords), the question, ONE CTA.
- **Pinned comment**: the question again + one seeded option to start the split.
- **First reply template**: when someone picks A, reply with a counter-argument for B ("Interesting, but...").
  Replies drive comment-thread length.
- **Hashtags**: YouTube 3 (#Shorts + topic); Instagram <= 5, specific to the content.
- **Alt text / accessibility** (Instagram): one sentence describing the video with the main keyword.

## 6. Posting and iteration loop

- Post the platform-native versions separately; do not cross-post the same file.
- After 24-48 h compare: average % viewed, swipe-away rate (YT), watch time/rewatch (IG), comments and sends per
  1k views. Feed the winner's structure back into the next brief (`00_brief.md` -> "learnings").
- If retention drops sharply in the first 3 s: rewrite the hook/frame 0. If it drops at the middle: add a
  pattern interrupt/escalation. If it holds but comments are low: the last beat/question is weak.
