# Comment pressure (script-agent)

Why viewers open the comments, how to build that pull honestly, and where the line is.

## Contents
1. The Pressure Stack
2. CTA craft
3. Pinned comment and replies
4. Guardrails (policy and ethics)
5. Sources and confidence

## 1. The Pressure Stack

Ten mechanics, each observed or inferred in the reference (see `teardown-1000-days.md` section 6). A script should use at least seven; items 1-5 are mandatory.

| # | Mechanic | Rule for scripts | Reference timestamp |
|---|---|---|---|
| 1 | Self-insertion | Second person from word 1. The decision is the viewer's. | whole video |
| 2 | Closed escape hatches | Name the 3 likely "just do X" objections and close each in-story | 13-24 s, 72-90 s, 113-124 s |
| 3 | Two-sided cost | Every option has a gain and a cost, each with a number | 92-113 s |
| 4 | Quantified stakes side by side | Show both numbers on screen together so viewers can argue with arithmetic | 126-128 s (1 DAY / 18 YEARS) |
| 5 | Real-time clock | On-screen countdown, one number per second, matching real time | 114-124 s |
| 6 | Loved-one tempter | The person who would lose urges the viewer to take the gain. Both camps get a justification. | 104-113 s |
| 7 | Investment before the ask | At least 55% of runtime is story first | question at 93% |
| 8 | Withheld resolution | Never show the outcome. The comment section is the only place to see how others chose. | 130-133 s |
| 9 | Binary label + open question | Two short labels for the easy comment, "what would you choose?" for the reasoned one | 126-132 s |
| 10 | Identity signalling | The choice says something about the person making it. Nothing to add: design the dilemma so each answer sounds admirable. | n/a |

Why it works, plainly: the viewer has an instant gut answer, immediately feels the need to defend it, and wants to know the split. All three are satisfied only in the comments.

**Moral-load dial.** Research on 1.6 million posts found moral language raises engagement up to a sweet spot, then saturation lowers it. So: one dilemma, no lecture, no verdict, no "this is why you are wrong". The linter warns above 2.5 moral-judgment words per 100 words.

## 2. CTA craft

**Structure of the last 8-12 s**

1. Restate the choice with both options as verbs, 20 words or fewer.
2. On-screen labels for both options.
3. The open question.
4. Hold. Cut to black.

**Templates (replace brackets)**

- "Would you [verb option A], or [verb option B]?" then "What would you choose?"
- "[Person] gives you [gift]. [Person] pays [price]. Do you say yes?"
- "Keep [A] or keep [B]. You have [N] seconds. What do you do?"
- "If you were [name-less protagonist], who do you save?"
- "Is [option A] love, or is it [cost]?" (use sparingly; leans moral)

**Prefer** a question that asks for a *reason* ("accept or refuse, and why?"). It produces longer comments, replies, and arguments. A bare "A or B" gets one-word answers and less discussion.

**Avoid** on every platform: "comment 1 for A, 2 for B", "type YES if...", "real fans will answer", "only 1% can...", prizes or giveaways for comments, "like if you agree". Reason: see Guardrails.

## 3. Pinned comment and replies

Viewers who read comments first judge the video differently, so the first comments shape the thread.

- Pin a comment that takes **one side** in a sentence, then asks the other side one pointed question. Example: "I'd accept. Her last wish was that I live. Why would refusing honor her?" Post it as the channel, not as a bot.
- Reply within the first hour to the two or three strongest comments on *each* side. Quote them. Ask a follow-up.
- Use the top reply from each side as the seed for Part 2: "What happened to the people who accepted" and "...who refused". The sequel is also a second reason to comment.

## 4. Guardrails (policy and ethics)

- YouTube states it is fine to ask viewers to like, comment, or subscribe. It prohibits engagement obtained through coercion, deception, or rewards, and templated or inorganic engagement. A story question is the compliant version; "comment YES" scripts are the risky one.
- Meta ranks explicit engagement requests ("engagement bait") lower and uses stricter treatment for repeat offenders. Vote-bait (using reactions as answer choices) and comment-bait (asking for meaningless words or numbers, or "real fans will...") are the typical targets. If the target platform is Facebook or Instagram Reels, ask for reasons, not tokens.
- Do not shame viewers for staying silent.
- Fiction must read as fiction. If the premise could pass as real (fake science, fake news, fake medical claims), add "This is a fictional scenario" to the description and, for 45-75 s cuts, a one-word on-screen "FICTION" in the first 3 s.
- No graphic violence, self-harm methods, sexual content, minors in peril as the shock device, or real people and real tragedies as the premise.
- The emotional pressure belongs to the story. Do not manufacture urgency outside it ("only 10 minutes left to answer").

## 5. Sources and confidence

| Claim | Source | Confidence |
|---|---|---|
| "Viewed vs. swiped away" is a Shorts metric | YouTube Help, "Understand your YouTube content performance" (support.google.com/youtube/answer/12220281) | High |
| Asking viewers to comment is allowed; coercion, deception, rewards are not | YouTube Spam policy (support.google.com/youtube/answer/2801973) and Fake engagement policy (support.google.com/youtube/answer/3399767) | High |
| Meta demotes engagement bait; vote-bait and comment-bait patterns | Meta Transparency Centre, "Engagement bait" (transparency.meta.com/features/approach-to-ranking/content-distribution-guidelines/engagement-bait) | High for the policy; secondary summaries for the sub-types |
| Moral language lifts engagement to a sweet spot, then saturation lowers it | Candia et al., Nature Human Behaviour, 2 Sept 2026 (nature.com/articles/s41562-026-02560-y) | Medium-high; observational |
| Moral emotions relate to views, likes, comments | arXiv 2601.21815 (multimodal YouTube analysis) | Medium; preprint |
| Comments read before a video change how viewers experience it | University of Amsterdam, Marthe Möller, 2026 (uva.nl news) | Medium |
| First 1-3 s decide initial distribution; avoid intro cards, logos, "hey guys", slow wide shots | Creator and tool blogs (vidIQ, aibrify, dev.to) | Low-medium; directional. Specific percentages in these blogs are unverified and are not used as hard thresholds |
| Beat order, timings, pacing, colour system, countdown | Teardown of one reference video | One sample; tune with `assets/performance_log.csv` |
