# Script blueprint (script-agent)

## Contents
1. The eight beats
2. Length scaling
3. Narration rules
4. Emotional arc rules
5. The wish montage
6. The rule explainer
7. The clock section
8. The locked question
9. Visual and audio system for the video agent
10. Output format

## 1. The eight beats

Percentages are of total runtime. Reference values are from the 133 s teardown.

| # | Role id | Job | % runtime | Valence / intensity | Reference |
|---|---|---|---|---|---|
| 1 | `hook` | Scenario, object, number, motion | 0-10% | 0 to -1 / 5-7 | 0-13 s |
| 2 | `rules` | Close the escape hatches; name the stakes at about 20% | 10-20% | -2 / 6-8 | 13-27 s |
| 3 | `wish` | Fantasy payoff: what the viewer would do with the gift. Specific, visual, joyful. | 20-38% | +2 / 6-7 | 27-48 s |
| 4 | `shadow` | Undercut the joy; legacy, tears, the cost showing | 38-48% | -2 / 8 | 48-64 s |
| 5 | `turn` | New character and the offer; explain the rule in one diagram | 48-68% | -1 to -2 / 8-9 | 62-92 s |
| 6 | `temptation` | Show the prize, then the price. Both vividly. | 68-78% | +1 then -2 / 7-8 | 92-113 s |
| 7 | `clock` | Real-time countdown, one number per second | 78-92% | -2 / 9-10 | 113-124 s |
| 8 | `locked_question` | Binary labels + open question. No answer. | 92-100% | -1 / 8-9 | 124-133 s |

Short cuts (45-75 s): merge `wish` into `rules` and `shadow` into `turn`; the linter then accepts the six core roles `hook, rules, turn, temptation, clock, locked_question`.

## 2. Length scaling

| Length | hook+rules | wish | shadow | turn | temptation | clock | question | target words |
|---|---|---|---|---|---|---|---|---|
| 60 s | 0-14 | (merged) | (merged) | 14-38 | 38-48 | 48-56 | 56-60 | 125-150 |
| 90 s | 0-18 | 18-32 | 32-42 | 42-62 | 62-72 | 72-84 | 84-90 | 190-225 |
| 120 s | 0-22 | 22-44 | 44-56 | 56-82 | 82-94 | 94-108 | 108-120 | 250-300 |
| 150 s | 0-28 | 28-56 | 56-70 | 70-104 | 104-118 | 118-138 | 138-150 | 320-380 |

## 3. Narration rules

- Second person, present tense. "You sit beside your mother," not "he sat".
- Short declaratives. Reference average: **6.8 words per sentence**, pace **2.2 words/sec**. Stay between 2.0 and 2.7 words/sec; the linter warns outside 1.9-2.8.
- One idea per sentence. Put the stressed word last.
- Numbers beat adjectives: "18 years" does more than "a long life".
- Use anchors the viewer can track: "Day 100", "Day 500", "Day 999".
- Spoken lines from the other character are short and plain: "I've already lived my life."
- Leave breathing room: 1-2 beats of music-only after emotional peaks.
- No moralizing words ("should", "wrong", "selfish"). Let the viewer judge.
- No resolution verbs in the last two beats ("chose", "decided", "accepted").

## 4. Emotional arc rules

1. **Sine wave with rising amplitude.** Alternate positive and negative valence at least 4 times, each swing bigger than the last.
2. **Joy before grief.** Put the wish montage before the shadow beat. Contrast is what makes tears land.
3. **Tears at about 45%.** Investment before the ask: at least 55% of runtime is story before the question, and the clock section starts after 60%.
4. **One inversion at the peak.** The person who would lose looks calm; the person who would gain looks tortured. It makes both answers defensible.
5. **No deflation.** Intensity at the last beat is at least 7. Never end on relief.
6. **Range.** Minimum intensity at most 5, maximum at least 9. A flat arc reads as monotone.

## 5. The wish montage

Give the viewer the fantasy they would choose. Each shot is one verb and one place ("quit the job", "stand on a mountain", "help 300 people") and lasts 2-4 s. It makes the protagonist good (the viewer identifies with someone who spends time well), and it seeds comments of their own ("I'd travel", "I'd call my dad"). Use chapter cards (DAY 100, DAY 500) as a visual progress bar.

## 6. The rule explainer

When the impossible offer has a rule, explain it visually in 6-8 s: two labelled bars or icons, one arrow, one phrase on screen ("WILLINGLY ALL OF IT"). Short, fair, final. The explainer is what lets viewers accept the premise, which lets them argue about the choice instead of the physics.

## 7. The clock section

- Length of the on-screen countdown (`timer_s`) should be 8-12 s and the `clock` beat should run about the same length, so it plays in real time.
- One number per second, large, centred, with a pulse or ECG line.
- Intercut faces: the tempter's calm, the protagonist's anguish.
- Re-state both stakes with numbers while the clock runs ("18 years", "1 day").
- Cut every 1-3 s.
- Do not slow down at the end. The last number lands on the question.

## 8. The locked question

Order inside the last 8-12 s:

1. One sentence restating the choice with both options as verbs ("Would you accept her years, or let your own countdown reach zero?").
2. On-screen binary labels (ACCEPT? / OR ZERO).
3. The open question ("What would you choose?").
4. Hold. Fade to black. No answer, no outcome, no music resolution.

Put the typing-bubble or comment icon here. Put Subscribe after the question has landed, never over it.

## 9. Visual and audio system (for the video agent)

- **Persistent HUD clock** on the protagonist for the whole video. Gold normally, red when the time is nearly gone.
- **Colour semantics:** gold = life/time; red = last/danger; each key person has one colour for the whole video.
- **Face punch-ins** on every valence flip. About 20-25% of runtime on faces.
- **Diegetic UI:** ECG, camcorder REC, hourglass, countdown dial, phone screen.
- **Lighting:** cold blue for dread, warm lamp light for family, golden for fantasy.
- **Text:** 1-4 words, large, glowing, in the upper 2/3 of frame.
- **Cuts:** a new visual every 2-4 s in the montage, every 1-3 s in the clock section.
- **Audio:** continuous music bed under narration, no dead air over 0.4 s; louder into the rule explainer and the final question; add tick sounds in the clock section.
- **9:16 safe area:** keep key content out of the bottom 20% and the right 15% (platform UI).

## 10. Output format

Fill `assets/script_template.json`. Each beat needs: `role`, `t_start`, `t_end`, `narration`, `visual`, `on_screen_text`, `emotion`, `valence` (-2..2), `intensity` (1..10). Optional: `micro_interrupts` (list of visual changes inside a long beat). Then run the linter. See `assets/example_memory_jar.json` for a passing example.
