# Hook playbook (hook-agent)

## Contents
1. Job of a hook
2. The Hook Ladder
3. Six archetypes
4. Writing the line
5. First-frame spec
6. Score it (rubric + silent test)
7. Anti-patterns
8. Sample hook lines
9. Output block

## 1. Job of a hook

In 3 seconds a hook must do three things: **stop the thumb** (a concrete image), **open a gap** (a question the viewer must close), and **promise an emotion** (dread, awe, longing). YouTube reports a "viewed vs. swiped away" figure per Short: that is the hook's report card. Platform guidance converges on the first 1-3 seconds and on starting immediately: no intro cards, logo animations, "hey guys", or slow establishing shots.

## 2. The Hook Ladder

Reference: `teardown-1000-days.md` section 5. Four rungs over the first 20-25% of runtime.

| Rung | Time (of 120 s) | Job | Reference move |
|---|---|---|---|
| 1 | 0-3 s | Scenario line + object on screen | "What if you woke up tomorrow and saw a number above your head" |
| 2 | 3-6 s | Reveal the object with a unit that implies stakes | "1000 DAYS" (viewer decodes "countdown") |
| 3 | 6-12 s | Make it move: proof it is alive and dangerous | 1000 becomes 999 |
| 4 | 12-24 s | Close the escape hatches, then name the stakes | Normal tests, still counting, title card at 19% |

Rule: **imply the stakes in the first 3 s, name them at about 20%.** Do not put the payoff in the headline: a hook that states its own answer ("This app blocks distracting sites") gives the viewer nothing left to wait for.

## 3. Six archetypes

Pick one. Each has a first-frame image and a gap.

| Archetype | Template | First frame | Gap |
|---|---|---|---|
| Impossible object | "What if you woke up and found [object] [place]?" | Glowing object in an ordinary room | What is it? |
| Ticking offer | "A stranger offers you [gift]. You have [N] seconds." | Hand holding the gift, timer visible | What is the price? |
| Last seat | "You can save one of them." | Two figures, one rope/door/seat | Who? |
| Forbidden knowledge | "Your phone shows the day [person] [event]." | Phone with a date | What does it say? |
| Silent price | "[Gift]. Nobody tells you what it costs." | Gift on a table, shadow behind it | What is the cost? |
| Role reversal | "Tomorrow, [loved one] gets to decide your [thing]." | Loved one holding something of yours | What will they choose? |

## 4. Writing the line

- 14 words or fewer. The reference line is 13.
- Second person ("you", "your") or a hypothetical that includes the viewer.
- A concrete noun in the first 7 words (a number, jar, phone, door, button).
- Hypothetical or present tense. No past-tense stories in the hook.
- The line asks a question the picture raises but does not answer.
- Plain words. No "journey", "discover", "unbelievable", "shocking".
- Narration starts at 0.0 s. Pause before the first word costs viewers.
- If a number is in the image, spell what it counts ("days") within 3 s.

## 5. First-frame spec

State all five in the hook block:

1. **Subject**: who or what is the viewer-proxy (faceless figure, hand, first-person).
2. **Object**: the impossible thing, glowing, high contrast, centred in the upper 2/3 (lower third is covered by UI).
3. **Contrast**: ordinary setting around an impossible object.
4. **Text**: at most 4 words on screen in frame 1-3 s, or none.
5. **Motion at 0.0 s**: something already moving (light shaft, number ticking, a drifting particle).

## 6. Score it

Score each variant 0-2 per row. Pass is 8 or more.

| Row | 0 | 1 | 2 |
|---|---|---|---|
| Stop: concrete image in frame 1 | none | generic | specific, glowing, unusual |
| Gap: unanswered question | none | implied | sharp, one question |
| Self: viewer is the protagonist | third person | mixed | "you" from word 1-3 |
| Stakes: implied loss | none | mild | life, love, or irreversible |
| Speed: starts at 0.0 s, 14 words or fewer | late or long | one issue | clean |

**Silent test:** mute the video and watch the first 3 seconds. Would you stay? If the picture alone fails, the hook fails.

## 7. Anti-patterns

| Problem | Fix |
|---|---|
| "Hey guys", "welcome", "in this video" | Delete. Start with the scenario. |
| Logo sting or title card first | Move the title to the 19% mark |
| Wide establishing shot of a place | Open on the object, not the place |
| Headline is the payoff | Hold the payoff to the end; promise the emotion instead |
| Abstract hook ("Life is short") | Replace with an object and a number |
| Three ideas in one line | One scenario, one object, one gap |
| Explains the rules before the viewer cares | Rules come after proof, at rung 4 |

## 8. Sample hook lines (original, for pattern only)

- "A stranger hands you a phone. It shows the day your best friend leaves." (14)
- "What if every morning you woke up with one fewer memory?" (11)
- "A red button sits on your desk. Press it and you get Rs 10 lakh." (14)
- "You wake up. Your balance says Rs 1 crore. The sender is your brother." (14)
- "Your daughter hands you a coin and says: heads, you keep your job." (13)
- "A door appears in your kitchen. It opens only once." (10)

## 9. Output block

```json
"hook": {
  "variants": [{"line": "...", "archetype": "impossible_object", "score": 9}, {"...": "..."}, {"...": "..."}],
  "line": "the chosen line, verbatim as beat 1 narration",
  "archetype": "impossible_object",
  "first_frame": {"subject": "...", "object": "...", "contrast": "...", "text": "...", "motion": "..."},
  "on_screen_text": "1000 DAYS",
  "open_loop": "what does the number mean?",
  "stakes_named_at_s": 24,
  "score": 9
}
```
