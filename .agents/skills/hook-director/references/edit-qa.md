# Edit QA and Failure Catalog (read in phases 6-7)

## 1. Run this on every render

```
# YouTube-style (ends on a CTA/question beat)
python scripts/qa_ending.py out/yt_full.mp4 --mode cta --out qa_yt

# Instagram loop version (also checks that it is not a trimmed copy of the YT file)
python scripts/qa_ending.py out/ig_loop.mp4 --mode loop --compare out/yt_full.mp4 --out qa_ig
```

Then OPEN `qa_*/qa_start.jpg` (first 1.5 s) and `qa_*/qa_end.jpg` (last 5 s) with the image viewer and answer:
1. Is there exactly ONE question/CTA, with 1-3 word options visible?
2. Is the last beat the most intense moment of the video?
3. Is there closure language ("back to normal", "the end", "now you know", "problem solved")?
4. Is the CTA readable at 120 px wide?

Exit code 1 means at least one FAIL. Fix, re-render, re-run. Maximum 3 loops, then report what remains.

## 2. Failure catalog: symptom -> cause -> fix

| Symptom | Cause | Fix |
|---|---|---|
| Video "just stops", CTA missing | platform version made with `-t`/trim of another file | re-render natively with a designed ending (Rule 2). QA FAIL: truncation |
| Ends on a resolved line ("back to normal") | scene order copied from the explainer instead of designed for tension | rewrite last 3 lines; end on the question/decision moment |
| Audio at full level at last sample | hard cut mid-word/sfx | add a sting, decay or loop-matched tail; end 0.2-0.4 s of silence/room tone after the last word |
| Black first frame / empty start | render starts at t=0 with a fade-in or empty scene | start on the hook frame; no fade-in from black on short-form |
| "Loop" does not feel like a loop | last and first frames unrelated; sentence does not continue | sentence loop + visual match; QA similarity >= 0.65 |
| CTA card feels dead | static card with no motion | keep timer/pulse/mascot reaction alive under the card |
| Question buried | only in caption | spoken + on-screen + caption + pinned comment |
| Text hidden by UI | placed in top 150 / bottom 380 / right 120 px | move into the safe zones |
| Comments are generic ("nice") | no real dilemma or options | rebuild debate sheet; add a personal stake and keyword options |
| Retention dips at 8-14 s | explaining without stakes/escalation | add a pattern interrupt + one stake line every 2-3 s |
| Audio clipping | master at 0 dBFS | lower 1-2 dB; target a consistent loud-but-clean mix |

## 3. Sound design checklist

- A distinct audio signature for the hook (hit/riser) in the first 0.5 s.
- A ticking/pulse bed under escalation beats; tempo rises with pressure.
- A drop to near-silence (0.3-0.5 s) before the final question.
- A designed final sound: sting, decay or loop-matched tone. Never a raw cut.
- Dialogue always clearly above music (duck music 6-10 dB under VO).

## 4. Pre-render and post-render quick checks

Pre-render (in code): scene list ends with a `last_beat` scene; its duration >= VO question length + 1.0 s hold;
`frame_0` is the hook; no fade-from-black; ending audio fade/tail defined; platform flag controls the last beat,
not a trim.

Post-render: duration vs target; QA script green; watch the file once at full speed with sound, then once muted.
