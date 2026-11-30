# STYLE_LOCK.md — What If The Moon Disappeared Tonight?

## Visual Style
- **Palette:** `midnight` (deep navy #020812, dark blue #060c1d, stars visible)
- **Aspect:** 9:16 vertical, 1080×1920, 30fps
- **Canvas coords:** W=1080, H=1920, GY=1760 (H-160)

## Cast (MANDATORY — never random stick figures)
```js
import { HERO, JAKE, MAYA } from '/project/scenes/cast.js';
// HERO: dark ink, blue hoodie #1e56a0, gold (T) emblem
// JAKE: dark ink, green hoodie #27ae60, backwards cap
// MAYA: dark ink, purple jersey #9b59b6, ponytail
```

## Expression Rules (IRON LAW — lowercase strings ONLY)
| Situation | expr string | Eyes | Brows | Mouth |
|---|---|---|---|---|
| Horror reveal / Moon vanishes | `'terrified'` | ring + pupils | raised | grit + sweat |
| Shocked reaction | `'shocked'` | wide circles + pupils | raised | big O |
| Building dread | `'scared'` | ring + pupils | worried (\\ /) | wavy |
| False calm (Jake beach) | `'smirk'` | dot | null | smirk |
| MC explaining (calm) | `'deadpan'` | half | flat | flat |
| Realisation moment | `'realization'` | wide + pupils | worried (\\ /) | small O |
| Panic reaction | `'panic'` | wide + pupils | worried | grit + sweat |
| Worried / building tension | `'worried'` | dot | worried (\\ /) | wavy |

## ❌ FORBIDDEN
- `expr: EXPR.shocked` → NEVER (passes object → undefined → bowling ball)
- Characters smiling during horror/disaster beats → NEVER
- `expr: 'neutral'` during tension beats → NEVER
- Static character with no movement for >2s → NEVER (use breathe(), blinkAt(), talk)
- Seated character without visible chair drawn first → NEVER

## Body Language (MANDATORY every frame)
- `blink: blinkAt(t)` — on ALL characters in shots >2s
- `talk: talkAmount(info.globalT)` — on speaking character's phoneme windows ONLY
- Breathing: `breathe(pose, t, 1.2)` — natural idle sway on all standing figures
- Reactions: appropriate POSES for emotion (handsOnHead for shock, crouch for fear, etc.)

## SFX Mood (Horror/Tension — NEVER happy sounds)
✅ Use: `riser`, `impact`, `thunder`, `heartbeat`, `crash`, `wind`, `buzz`, `glitch`, `whoosh`
❌ Forbid: `ding`, `pop`, `swish`, `chime`, `success`

## Typography / HUD Bars
- HUD bars: ALWAYS in empty negative space (open sky, empty upper third)
- NEVER cover characters or subjects with HUD boxes
- Minimum label size on 9:16: 30px
- Max 3 words per caption line, mixed-case
- Editorial style: tracked uppercase subtitle + large glowing value
