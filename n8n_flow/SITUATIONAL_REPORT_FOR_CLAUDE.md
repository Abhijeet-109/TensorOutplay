# Tensor Outplay n8n Pipeline (`YT - AI Agent Pipeline`) — Engineered Situational Report for Skill & Prompt Redesign

**Date:** 2026-12-08  
**Workflow:** `YT - AI Agent Pipeline` (`R2fVcVbINjqSmipi`) — Execution `#58` (`prod-20261208-165821`, Topic: `"What if gravity reversed for 5 seconds?"`)  
**Companion Files Already Attached:**
- `n8n_flow/agents_dump.md` (All 12 Agent Builder system prompts, models, tools, and linked `skill_*` IDs)
- `n8n_flow/agents_skills_dump.md` (All 12 Agent Builder skills verbatim)

> **CRITICAL CONSTRAINT ON LIVE WORKFLOW:** Nodes up to `Voice & Audio Director` currently have **pinned output data (`pinData`)** in n8n to save API credits. Do NOT unpin or reset session data. Our plan is to first upgrade all 12 Agent Skill files + Agent Instructions via n8n MCP (`update_skill` / `mutate_agent`), fix the workflow expression/URL bugs, and then re-test starting from `Storyboard Director`.

---

## 1. Executive Summary: Why Execution #58 Failed

Execution #58 ran cleanly from `Start` through `Script Approved?` (human-in-the-loop Telegram gate), and then **suffered a cascading content collapse starting at `Storyboard Director`**, followed by a hard HTTP 404 crash at `Poll Render Job`:

1. **Root Cause #1 — "Summary-Only / Phantom Delivery" Bug (Storyboard & Animation Agents):**  
   `Storyboard Director` (`2Fp51LdyVLxuAvg6`) and `Animation / Scene Builder Agent` (`s2Krm6ST6sE8njdL`) did **not** output their actual deliverables inline in their response `text`. Instead, they output short **meta-summaries** claiming *"The storyboard is complete. All seven required sections have been delivered..."* (`1,089` chars) and *"The scene build specification is complete... Execution status: BLOCKED"* (`826` chars), as if they had saved a file somewhere — even though **n8n Agent Builder agents have NO filesystem write tool**.
2. **Root Cause #2 — Downstream Starvation & Refusal Cascade:**  
   Because `Storyboard Director` returned only a 1,089-character summary with **0 actual shot definitions, 0 timestamps, and 0 asset specs**, the next three agents (`Asset Manager Agent`, `Asset Creator Agent`, `Micro-Detailing Agent`) received no real storyboard data and **correctly refused** to fabricate assets (`302` chars, `942` chars, `1,515` chars of refusal/error text).
3. **Root Cause #3 — Non-Executable Prose Written Into `scenes/shots/01_main.js`:**  
   `Stage Scene Files` (`POST http://host.docker.internal:8787/project/stage-files`) takes `Animation / Scene Builder Agent`'s raw `text` output and writes it directly to disk as `scenes/shots/01_main.js`. In Execution #58, it wrote an 826-char English status summary instead of executable JavaScript scene code. Even without the render poll bug, `node render.mjs` would crash immediately on `01_main.js`.
4. **Root Cause #4 — Missing `=` Prefix on Polling URLs (Hard 404 Crash):**  
   In `Poll Render Job` and `Poll Mix Job`, the `url` field is configured as a literal string:  
   `"http://host.docker.internal:8787/job/{{ $('Start Render Job').first().json.jobId }}"`  
   Because it lacks n8n's leading `=`, n8n never evaluates the `{{ ... }}` expression and sends a literal `{{ ... }}` string as the job ID, resulting in `404 Job not found`.
5. **Secondary Issues Found Upstream & Downstream:**
   - **Conversational Preambles:** `Script Writer Agent` started its `7,786`-char output with *"All inputs are confirmed... Writing the script now."* and `Pass Script to Storyboard` slices `approvedScript` at `6,000` chars (`String(...).slice(0, 6000)`), truncating the end of the script if there is bloat.
   - **Voice & Audio Director (`ovkeO5wfD4d1Ryse`):** Output a `4,858`-char text audio plan instead of invoking its `ElevenLabs` tool (or returning structured audio/SFX cues).
   - **Quality Control Agent (`S40fXxHPzEPtHQR3`):** Workflow expression expects its response to **start with `APPROVED` or `REJECTED`** (`QC Passed?` checks `/^\s*APPROVED\b/i`), which is not enforced in its skill file.

---

## 2. Architecture & Data-Flow Context (How n8n Connects to the Local PC Worker)

All 12 agents live inside **n8n Agent Builder** (`messageAnAgent` nodes). Each agent only sees:
1. Its **Agent System Prompt** (`config.instructions` in `agents_dump.md`)
2. Its **Attached Skill** (`skill_*` in `agents_skills_dump.md`, loaded via `load_skill`)
3. Its **Assigned Tools** (e.g., `Research Agent` & `Fact Verification Agent` & `Hook Director` have `Wikipedia`; `Voice & Audio Director` has `ElevenLabs`; all other 8 agents have **NO external tools** — pure LLM text-in / text-out!)
4. The **User Prompt (`message`)** injected by the preceding n8n workflow node.

**Key Architectural Rule:** Because Agent Builder agents **cannot write local files or share memory across nodes**, **100% of every deliverable MUST be printed inline inside the agent's final `text` response** so the next n8n node can read `$('Agent Name').first().json.text`.

### PC Worker Bridge (`http://host.docker.internal:8787`)
After `Voice & Audio Director`, n8n calls the local Express worker (`n8n_flow/worker/server.mjs`):
- **`Stage Scene Files`** (`POST /project/stage-files`):
  - Creates project folders (`input`, `timeline`, `story`, `scenes/sets`, `scenes/shots`, `build`, `out`, `audio`), default `scenes/cast.js`, and default `config.json` (`9:16`, `1080p`, `30fps`, `dusk`).
  - Writes exactly 3 files from upstream agent `.text`:
    1. `VO_SCRIPT.md` <- `$('Script Writer Agent').first().json.text`
    2. `story/FACTS.md` <- `$('Fact Verification Agent (Gate 1)').first().json.text`
    3. `scenes/shots/01_main.js` <- `$('Animation / Scene Builder Agent').first().json.text`
- **`Start Render Job`** (`POST /run`): `{ "name": "full_render", "args": ["--project", "projects/<productionId>"] }` -> returns `{ "ok": true, "jobId": "...", "status": "running" }`.
- **`Poll Render Job`** (`GET /job/<jobId>`): Polls until `status !== "running"`.
- **`Start Mix Job` / `Poll Mix Job`**: Runs `audio_mix` (`python audio/mix.py --project projects/<productionId>`).
- **`Fetch Final MP4`** (`POST /project/file`): `{ "slug": "<productionId>", "what": "video" }` -> returns binary `.mp4` for Telegram delivery.

---

## 3. Node-by-Node Diagnosis (Current Input, Current Output, Desired Output)

| # | Node / Agent | What n8n Sends It | What It Output in Exec #58 | Exact Diagnosis | What We Need From Upgraded Skill + Prompt |
|---|---|---|---|---|---|
| 1 | **Research Agent** (`Hk3Omz9IGSXH1Ydw`) | `productionId`, `topic`, `researchFeedback` | `7,460` chars (8 structured sections) | Worked well. Slight verbosity; Telegram node trims to 1,500 chars and strips markdown. | Keep structured, concise, zero conversational filler. |
| 2 | **Fact Verification Agent (Gate 1 & 2)** (`iyLmg4KR5cNSwLCi`) | Gate 1: `researchText`<br>Gate 2: Gate 1 facts + `Script Writer` text | `6,752` chars starting with `APPROVED` | Worked well. Must always start line 1 with exact word `APPROVED` or `REJECTED` (workflow `If` regex: `/^\s*APPROVED\b/i`). | Enforce strict `APPROVED` / `REJECTED` first token + concise claim table + numeric constraints so it fits downstream 4,000-char slice. |
| 3 | **Hook Director** (`RX8fa174OKcqhv4y`) | Research (5k) + Gate 1 claims (4k) | `4,123` chars (Debate, Last Beat, 3 Hooks, Selected Hook, Beat Outline) | Worked well. Fits cleanly, though downstream `Pass Script to Storyboard` slices it at `3,000` chars. | Keep under 2,800 chars so `Script Writer` and `Storyboard Director` never lose the Beat Outline or Handoff. |
| 4 | **Script Writer Agent** (`LyVoGScIeyR95Yd4`) | Gate 1 (4k) + Hook Director (4k) | `7,786` chars (started with *"All inputs are confirmed... Writing the script now."*) | **Problem:** Conversational preamble + verbose metadata pushed output to `7,786` chars. `Pass Script to Storyboard` slices at `6,000` chars, risking truncation! | **Zero preamble.** Put the **clean spoken Voiceover Script** (with `[BEAT]` / `[PAUSE 0.5s]` markers) near the top and keep total output **<= 5,500 chars**. |
| 5 | **Storyboard Director** (`2Fp51LdyVLxuAvg6`) | `approvedScript` (6k) + `verifiedClaims` (4k) + `hookHandoff` (3k) | **`1,089` chars — META-SUMMARY ONLY!** (`"The storyboard is complete... 22 shots across 7 scenes..."`) | **CRITICAL FAILURE #1:** Did not output the actual storyboard! Summarized as if saved elsewhere. Downstream agents got zero shots, zero timings, zero assets. | **MUST output the COMPLETE inline shot-by-shot storyboard** (every Shot ID `S01`–`Sxx`, timestamps, duration, narration line, exact visual/2.5D stick-figure action, camera move, lighting, HUD/text overlay, SFX cue, and exact Asset IDs needed). Never summarize or say "delivered". |
| 6 | **Asset Manager Agent** (`Gv4n73CI3GdB6ZUA`) | `$('Storyboard Director').first().json.text` | **`302` chars — REFUSAL** (*"I don't have the approved storyboard content itself."*) | **VICTIM OF #5.** Correctly refused because Storyboard Director gave no shots. | Once Storyboard is inline, output a **complete, concrete Asset Manifest** (Asset ID, name, category: `character`/`set`/`prop`/`fx`/`hud`, shot IDs, exact visual spec, reuse vs create). Keep concise & complete; never use placeholder counts like `"200+ assets"`. |
| 7 | **Asset Creator Agent** (`4jAVqsmY7ZGWdojM`) | Storyboard + Asset Manager manifest | **`942` chars — REFUSAL** (*"actual content... is missing"*) | **VICTIM OF #5 & #6.** Also note: this agent has **NO image/file tool** in n8n! | Must understand it is a **spec/code-ready asset blueprint** generator (procedural 2.5D Canvas/JS geometry, color palette hexes, SVG/Iconify IDs, dimensions, rig poses, or procedural shaders) — NOT claiming external binary files exist unless a tool creates them. |
| 8 | **Micro-Detailing Agent** (`omIhueKyhWtdg0wU`) | Asset Manager IDs + Created Assets | **`1,515` chars — REFUSAL** | **VICTIM OF #5-#7.** | Output concrete **inline micro-detailing specs** per Asset ID (rim-light thickness/hex, shadows, gradients, surface textures, secondary motion, typography safe-zones, collision rules) ready for JS scene coding. |
| 9 | **Animation / Scene Builder Agent** (`s2Krm6ST6sE8njdL`) | Storyboard + Refined Assets + `sceneFeedback` | **`826` chars — META-SUMMARY + BLOCKED** (*"The scene build specification is complete... Execution status: BLOCKED"*) | **CRITICAL FAILURE #2:** Output English prose instead of executable JS! `Stage Scene Files` writes its **entire `.text` verbatim** into `scenes/shots/01_main.js`. | **MUST output ONLY valid, raw, executable JavaScript code** (no markdown fences, no prose before/after) implementing the full scene/shot timeline for `scenes/shots/01_main.js`, OR workflow must parse/extract code block if wrapped. |
| 10 | **Voice & Audio Director** (`ovkeO5wfD4d1Ryse`) | `Script Writer` + `Animation / Scene Builder` | `4,858` chars (text plan only) | **Partial gap:** Has `ElevenLabs` tool attached in n8n, but only wrote a text plan instead of generating audio or structured mix cues. | Explicitly instruct when/how to invoke `ElevenLabs` tool (or output structured VO + SFX + BGM timing JSON/cue sheet synced to shot timestamps). |
| 11 | **Stage Scene Files** (HTTP Request) | Writes `VO_SCRIPT.md`, `story/FACTS.md`, `scenes/shots/01_main.js` | `{"ok": true, "written": [...]}` | Blindly wrote prose into `01_main.js`. | Keep as-is (or extract code if needed), once `Animation / Scene Builder` outputs pure valid JS. |
| 12 | **Poll Render Job** & **Poll Mix Job** (HTTP Request) | `GET http://host.docker.internal:8787/job/{{ ... }}` | **404 `Job not found`** | **WORKFLOW BUG:** `url` parameter is missing leading `=`, so `{{ $('Start Render Job').first().json.jobId }}` is sent literally! | Fix `url` in both nodes to `={{ 'http://host.docker.internal:8787/job/' + $('Start Render Job').first().json.jobId }}` (and `Start Mix Job`). |
| 13 | **Quality Control Agent** (`S40fXxHPzEPtHQR3`) | `Animation` (3.5k) + `Voice & Audio` (2.5k) + `"Start response with APPROVED or REJECTED"` | Not reached in Exec #58 | Workflow `QC Passed?` checks `/^\s*APPROVED\b/i`. Skill does not currently enforce starting with `APPROVED` or `REJECTED`. | Enforce starting line 1 with exact `APPROVED` or `REJECTED`, followed by structured defect list. |
| 14 | **YouTube Packaging Agent** (`HtYpB3wPCtg7yKv3`) | `approvedScript` (5k) + `verifiedClaims` (4k) | Not reached in Exec #58 | Output schema is free-form text. | Enforce exact structured packaging output (3 Title options, Selected Title, Description, lowercase Tags/Hashtags, Thumbnail text + scene/mascot timestamp concept). |

---

## 4. Exact Formatting & Contract Rules for the Skill Redesign

When Claude and we rewrite the 12 skills (`skill_*`) and Agent Instructions (`agents_dump.md`), every skill must follow these 5 engineering invariants:

1. **No Phantom Actions / No Meta-Summaries:**  
   Explicitly forbid phrases like *"The storyboard is complete"*, *"All sections have been delivered"*, or *"See attached/saved files"*. State: *"You have NO file-write tool. Your response text IS the sole deliverable passed to the next pipeline node. Print the COMPLETE artifact inline."*
2. **Zero Conversational Preamble or Epilogue:**  
   Never start with *"All inputs confirmed..."* or end with *"Let me know if..."*. Start directly with the required header or `APPROVED`/`REJECTED` token (for Gate agents).
3. **Token & Character Budget Awareness:**  
   Downstream n8n `Set` and `Message an Agent` nodes slice upstream text (`3000`–`6000` chars). Skills must be **information-dense and structured** (compact Markdown tables or clean JSON/code), avoiding bloated repetition and keeping target lengths realistic (e.g., 12–16 tight shots for a 45–60s Short instead of 200+ imaginary assets).
4. **Tool-Reality Alignment:**
   - Agents with **no tools** (`Script Writer`, `Storyboard Director`, `Asset Manager`, `Asset Creator`, `Micro-Detailing`, `Animation / Scene Builder`, `QC`, `Packaging`) must produce complete, self-contained specifications or code — never pretend to create `.png`/`.glb` files on disk.
   - `Animation / Scene Builder` feeds directly into `scenes/shots/01_main.js` via `Stage Scene Files`: its output contract must be **100% pure valid JavaScript** (no markdown prose, no backtick fences unless a code-extractor node is added).
5. **Deterministic Gate Tokens:**
   - `Fact Verification Agent` (Gate 1 & Gate 2) and `Quality Control Agent` MUST begin their response on Line 1 with literally `APPROVED` or `REJECTED` (matching `/^\s*APPROVED\b/i`).
