# REWIRE PACK: make reuse, order and learning structural (no credits needed to install)

## What the repo analysis found (branch multi-agent-workflow, commit 1d2c993)
| # | Finding | Evidence |
|---|---|---|
| 1 | Every new video starts BLANK | `tools/new_project.py` creates empty `scenes/` folders: no cast, no sets, no pointer to assets |
| 2 | There is no canonical cast | 11 projects = 11 different `cast.js` files. `sun-vanished` defines only HERO; the 7-character cast lives only in lost-gravity and earth-stops |
| 3 | The best assets are trapped inside old projects | `shared_assets/` holds only Earth and Sun. The premium skyline/sky/bridge/car are in `lost-oxygen-5s/.../world_oxygen.js`; the city exists as two copies; 3 more project-local `drawDetailedEarth` copies exist |
| 4 | The newest Sun video reused nothing shared | `sun-vanished`: 0 imports from `/shared_assets`; 5 calls to the OLD `drawOrbitalEarth`; its own new `drawSun` and `drawBlackoutCity` instead of the canonical Sun and the premium cityscape |
| 5 | Your own rulebook contradicts itself | `AGENTS.md` (39 KB, 14 sections) section 12, item 2 tells the agent to use `drawOrbitalEarth`; section 13.J says never use it. The old Earth still exists in `engine/longform.js` |
| 6 | "Fixed" was claimed but the code was not changed | `sun-disappears-5s` at the pushed commit still has `expr: EXPR.smile/happy/shocked/worried/scared/panic/realization` in 5 shot files (11 places). `face()` does `EXPR[o.expr] || EXPR.neutral`, so an object silently becomes a neutral face = the "bowling ball" |
| 7 | More silent bugs in current code | `ease.power2InOut`/`power3InOut` do not exist (sun-disappears); `expr:'calm'`/`'serious'` are not valid (sun-vanished) and `'exhausted'`/`'curious'` (earth-stops-v2); 2 figures with no `outfit` (no-sleep-forever) |
| 8 | Two "mandatory" workflows | hook-director v1 (mine) vs youtube_producer_workflow.md; SESSION_HANDOFF "Next Up" pointed at hook-director |
| 9 | The scaffold demands a voice file | `new_project.py --voice` is required, so with no user audio the agent likely made one itself |

Why "I told him to reuse" failed: reuse was a sentence, not a structure. There was nothing to import for the cast, no catalogue of
what exists (an agent cannot see assets), no check that fails when it rebuilds them, and the rulebook itself named the old Earth.

## What this pack changes
| File | Purpose |
|---|---|
| `aitrends-2d-studio/shared_assets/cast/cast_CANONICAL.js` | THE cast: HERO, HERO_PARKA, JAKE, MAYA, DOC, KID, KID2, FIREFIGHTER (merged from your real cast files) |
| `shared_assets/world/world_oxygen_CANONICAL.js`, `shared_assets/city/city_vertical_CANONICAL.js` | promoted premium skyline/sky/bridge/car/city (unchanged copies; do not use the Earth inside the world file) |
| `shared_assets/deprecated.json`, `canonical_tokens.json` | names that are banned (old Earth) and which canonical asset to use instead |
| `tools/asset_registry.py` | generates `shared_assets/REGISTRY.md`: the agent's eyes (what exists, where, exact import line) |
| `tools/lint_project.py` | 11 automatic checks (expr objects/unknown, unknown poses/ease/imports, deprecated Earth, figure without outfit, local cast, rebuilt earth/sun/city, no shared assets, + your lessons) |
| `tools/lessons.json` + `tools/add_lesson.py` | THE LEARNING LOOP: a reported mistake becomes a permanent automatic check, proven on the old code |
| `tools/new_project.py` (patched) | every new project starts WITH the canonical cast re-export, gate stubs, FIXLOG, and refreshes the registry |
| `gate_check.py` v2 + `approve.py` (repo root) | blocks scenes/render until gates are real (stubs rejected), YOU approved, and lint is clean |
| `.agents/rules/00_CONTRACT.md` | 29-line always-on rule: authority order, sequence, reuse, no voice tool, lint law, how to react to your complaints |
| `.agents/rules/01_REVIEW_CHECKLIST.md` | your visual rules (black frames, half-cut MC, reactions, HUD overlap, SFX mood, density...) ticked at the contact sheet |

Tested here on a copy of your code: a bad scene was blocked with 5 exact errors; a clean scene passed; a fresh scaffold lints clean.
Real findings on your projects: sun-vanished 8 errors, sun-disappears-5s 9, earth-stops-5s-v2 6 (strict mode).

## Install (10 minutes, by hand)
1. Unzip into the repo root (it adds files; it overwrites only `aitrends-2d-studio/tools/new_project.py`; back it up first).
2. `cd aitrends-2d-studio && python tools/asset_registry.py` (creates shared_assets/REGISTRY.md)
3. Try it: `python tools/lint_project.py --project sun-vanished --strict` (you should see errors)
4. In `.agents/plugins/aitrends-2d-studio/rules/AGENTS.md`, section 12 item 2: replace
   `2. **Real World Geography (\`drawOrbitalEarth\` in \`longform.js\`):**` with
   `2. **Real World Geography (\`drawDetailedEarth\` from /shared_assets/earth/earth_detailed_CANONICAL.js; drawOrbitalEarth is DEPRECATED):**`
5. Still apply the 4 text edits in WORKFLOW_FIX.md Part 1 (hook-director = Gate 2B only; SESSION_HANDOFF lines). Part 2/3 of that file are superseded by this pack.
6. In Antigravity make sure `00_CONTRACT.md` is loaded every time (check the rule's activation setting in the Rules/Customizations panel; if there is an "Always On" option, use it).
7. Start the next video with the user-only commands: `python approve.py <slug> script`, `... voice`, `... sheet`.

## Limits (honest)
- Lint and gates are static: they cannot judge beauty, pacing, humor or voice quality; the review checklist and your approval do that.
- I could not run the browser render here. The cast re-export uses absolute `/shared_assets/...` imports, the same style `sun-disappears-5s` already uses for the canonical Sun and Earth (and render.mjs serves that path), but run one cheap render test before trusting it.
- Old projects will lint with errors (they predate the rules). Do not fix them unless you re-render them.
- A determined agent could still edit these scripts. For a harder stop, call gate_check from render.mjs.
- Not done (needs your decision): deleting the old Earth copies and `drawOrbitalEarth`; I only banned them by lint so old videos still re-render.
