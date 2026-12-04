---
name: viral-dilemma-script
description: Write scroll-stopping hooks and full short-form video scripts (YouTube Shorts, Reels, TikTok; 45-150 s) using the "Countdown Dilemma" formula - an impossible-choice story with a 3-second hook, a deliberate emotional arc, a real-time clock, and an unresolved forced-choice ending that makes viewers open the comments. Use this skill whenever a hook-agent or script-agent needs to write a hook, opening line, script, story, "what if you...", "would you...", moral-dilemma, would-you-rather, or emotional storytelling short, or a comment-driving ending or CTA question - and whenever the user wants higher retention, more comments, or a "viral" / "engaging" script, even if they never say "dilemma". Includes a script linter (scripts/lint_script.py) and a JSON handoff schema. Do NOT use for tutorials, product demos, news recaps, or purely informational explainers.
---

# Countdown Dilemma: hook + script skill

> **SCOPE (read first):** Use inside **Gate 2B / Gate 2C** of `00_CONTRACT.md` + `youtube_producer_workflow.md` whenever producing a Moral Dilemma, Countdown, or Emotional-Arc Short. Authority order: `user message > 00_CONTRACT.md > youtube_producer_workflow.md > this skill`. NEVER skip Phase 1 `ask_question` intake or choose/generate a voice tool unless the user chose it in Phase 1.

**Core idea:** put the viewer *inside* a decision they cannot dodge, run a visible clock on it, and stop the video before the decision is made. Retention comes from the emotional arc. Comments come from the unresolved choice.

Derived from a frame-by-frame teardown of a 2:13 animated short ("What If You Had 1000 Days Left to Live") plus platform documentation and engagement research. Thresholds in this skill are defaults to tune against your own analytics, not laws. Evidence and confidence levels: `references/comment-pressure.md` > Sources.

## Which agent reads what

| Agent | Read, in order | Produces |
|---|---|---|
| hook-agent | this file, then `references/hook-playbook.md` | the `hook` block: 3 variants, 1 chosen, first-frame spec, score |
| script-agent | this file, then `references/script-blueprint.md`, then `references/comment-pressure.md` | script JSON + readable script + shot list + pinned comment |
| either, when stuck | `references/teardown-1000-days.md` | worked example of every beat with timestamps |

If one agent does both: hook first, then script. The script's first beat must reuse the chosen hook line verbatim.

## Pipeline

1. **Intake.** Use the brief locked in Phase 1 (`ask_question` — premise/topic, platform, target length `45–150s`, language, audience, voice source). Do not repeat Phase 1 questions, and never skip Phase 1.
2. **Convert the topic into a dilemma** if it is not one (see below).
3. **Fill the Dilemma Card and pass the five tests.** Write no narration until it passes. This is the step that decides whether the video gets comments; everything else is execution.
4. **Hook** (hook-agent): follow `hook-playbook.md`. Output 3 variants, score each, pick one.
5. **Script** (script-agent): follow `script-blueprint.md`. Fill `assets/script_template.json`.
6. **Lint:** `python scripts/lint_script.py script.json` (add `--json` for machine output, `--hook-only` for the hook-agent). Fix every FAIL. Fix WARNs or justify them in `notes`. Max 3 iterations, then ship the best version and list unresolved warnings.
7. **Deliver:** the JSON, a readable table (time | narration | visual | on-screen text | emotion), a pinned-comment text, a description with a fiction label when the premise is fantastical, and the 2 runner-up hooks for A/B testing.

## Dilemma Card (fill before writing)

```
premise_object:  the impossible visible thing (a number over your head, a jar of marbles, a button)
the_person:      who is at stake - someone EVERY viewer has (mother, child, partner, best friend)
option_a:        label | gain (with a number) | cost (with a number)
option_b:        label | gain (with a number) | cost (with a number)
rules:           the 1-3 rules of the impossible thing, each statable in one short sentence
escape_hatches:  the 3 "but couldn't you just..." objections, and how the story closes each
clock:           what runs out, and the on-screen device (timer dial, HUD number, sunrise)
defense_a / b:   the one-line noble defense of each option (the two sides of the comment section)
split_estimate:  your honest guess of how 100 viewers split, e.g. "55/45"
```

## Five tests (all must pass)

1. **Cost test.** Both options have a gain *and* a cost the viewer can feel in one sentence. If one option is free, it is not a dilemma.
2. **Split test.** Predict a 35/65 to 65/35 split. If you expect 80/20, raise the cost of the obvious option or the gain of the other.
3. **Defense test.** Each side has a one-line defense that sounds decent. The comment section will be these two lines arguing. If one defense sounds stupid, the video gets agreement, not comments.
4. **Escape-hatch test.** Write the three most likely "just do X" objections. Close each one *inside the story*, in the narration or a visual. The reference closed "it's a medical error" (every test normal), "split it" (all of the time, willingly), and "think about it" (a 10-second clock). An open hatch becomes the top comment, and it ends the debate.
5. **Universality test.** The person at stake must be someone nearly every viewer has. Mother, child, partner, best friend beat strangers and abstractions.

## Converting any topic into a dilemma

Formula: **GIFT + PRICE + CLOCK + PERSON.** Something valuable is offered, the price is someone or something the viewer loves, a clock forces the answer, and the choice is theirs.

| Niche | Gift | Price | Person | Clock |
|---|---|---|---|---|
| Money | Rs 10 crore appears in your account | Your best friend's business fails because of it | Best friend | Transfer locks at midnight |
| Career | The job you trained 10 years for | You must leave your family's city, and your father is ill | Father | Offer expires in 60 seconds |
| Tech / AI | An AI that predicts any exam question | It also reads every private message you have ever sent | You, your friends | Exam starts in 10 minutes |
| Health | A cure for your daughter | It uses the savings that fund your parents' care | Daughter vs parents | Hospital bed releases at 6 a.m. |
| Memory / time | Keep every memory of one person | The other person becomes a stranger at sunrise | Wife vs daughter | Sunrise |

If the brief is purely informational, say so and recommend a different skill. Do not force a dilemma onto a tutorial.

## Ten non-negotiables

1. Narration starts at 0.0 s. No logo, intro card, greeting, or "in this video".
2. The hook shows a concrete object in frame 1 and asks an unanswered question in the first line.
3. Second person, present tense. The viewer is the protagonist.
4. Short declaratives. Reference average: 6.8 words per sentence, about 2.2 words per second.
5. Show a persistent, visible clock for the whole video.
6. Give the viewer the *fantasy* first (what they would do with the time/money/power) so the grief that follows costs something.
7. At least 55% of the runtime is story before the ask. The clock section starts after 60%.
8. Valence flips at least 4 times (joy, dread, joy, grief...). Contrast is what makes the peak land.
9. The final beat is a question. No answer, no reveal, no "he chose". Hold peak intensity to the last frame.
10. The comment prompt is the dilemma itself, never a request for a meaningless word or number. See guardrails in `comment-pressure.md`.

## Feedback loop

Log every published video in `assets/performance_log.csv`. Read it before designing the next one.

- Low *viewed* (high swiped-away) with fine retention among those who stayed: the hook or first frame is the problem. Swap the hook, keep the body.
- High viewed, low average % viewed: delivery loses them. Check beats 2-4 for flat stretches or a late payoff.
- Good retention, few comments: the dilemma fails the split or defense test, or an escape hatch is open. Read the top 20 comments: they tell you which hatch.
- Comments split 40-60 either way: the dilemma is healthy. Use the top reply from each side to design Part 2 ("What happened to the 54% who accepted").

## Guardrails

- Never ask for comments in exchange for anything, never imply silence is disloyalty ("real fans will comment"), never ask for a meaningless word or number as the comment. Asking viewers to comment, via a genuine question, is allowed on YouTube; coercion, rewards, and deception are not. Meta demotes explicit engagement bait.
- Fiction stays labelled as fiction when the premise could be mistaken for fact (fake science, fake news framing).
- No graphic harm, no self-harm methods, no minors in danger as the shock device, no real people or real tragedies as the premise. Sad is fine; exploitative is not.
- Do not preach. One dilemma, no verdict. Moral language raises engagement only up to a sweet spot, then lowers it.
