# Production Architecture Audit — Phase A Report
**Project:** Stick Man Story Generation  
**Root Workspace:** `E:\Youtube\Stick Man Story Generation`  
**Git Remote:** `https://github.com/Abhijeet-109/TensorOutplay.git` (`origin/main`)  
**Safety Checkpoint Branch:** `feature/production-orchestrator` (created at commit `2a2d5f4`)

---

## 1. What Currently Exists

### Production Engines & Rigs
1. **Short-Form Studio (`aitrends-2d-studio/`):**
   - Headless Playwright canvas rendering pipeline (`render.mjs`, `player.html`).
   - Core 2.5D stick figure rigging (`engine/rig2d.js`) featuring royal-blue hoodie, golden (T) emblem, cream drawstrings, sneaker grounding, and expressive facial states.
   - Modular 8-layer Vitruvian anatomical atlas (`engine/anatomy.js`).
   - Procedural audio engine (`audio/mix.py`, `audio/music.py`, `audio/sfx.py`, `audio/dsp.py`).
2. **Long-Form Studio (`tensor-longform-studio` plugin):**
   - 6-Act documentary-comedy architecture (`longform-story-architect`).
   - World building toolkit: offline `d3-geo` spherical Earth, Sobotta/Netter viscera, realistic multi-layer fire, architectural sets (`longform-world-builder`).
   - Incremental Act render, contact-sheet QC, YouTube chaptering (`longform-render-and-qc`).
3. **Telemetry & Growth Scripts:**
   - YouTube Data API v3 & YouTube Analytics API v2 (`yt_analytics.py`).
   - Meta Graph API v27.0 Instagram telemetry (`ig_analytics.py`).
   - Thumbnail compositor (`tensor-outplay-thumbnail/scripts/make_thumbnail.py`).
   - Packaging automation (`tensor-outplay-packaging`).

---

## 2. What Can Be Reused Directly (100% Preserved)
- **All Animation Rigs & Engines:** `rig2d.js`, `anatomy.js`, `space_sets.js`, `core.js`, `player.js`, `longform.js`.
- **Render Pipelines:** `render.mjs`, Playwright browser pool, multi-worker frame rendering.
- **Audio Synthesis & Mixing:** `mix.py`, `music.py`, `sfx.py`, and Voice Studio cached models.
- **Telemetry Modules:** `yt_analytics.py`, `ig_analytics.py`.
- **Existing Rules & Quality Standards:** `aitrends-2d-studio/rules/AGENTS.md`, `tensor-longform-studio/rules/AGENTS.md`, `youtube_producer_workflow.md`.

---

## 3. What Was Missing
1. **Deterministic Orchestrator:** Workflows were executed ad-hoc across chat prompts rather than driven by an immutable state graph.
2. **Enforced Human Approval Gates:** No hard barriers preventing unapproved voiceovers, unverified scripts, or unreviewed contact sheets.
3. **Task-Based Centralized Model Router:** No abstraction to select models per task complexity (cheap models for formatting, frontier models for scriptwriting/coding, zero LLM calls for rendering).
4. **Persistent Project State & Memory:** No SQLite ledger tracking runs, checkpoints, token costs, asset lineages, and production decisions across agent restarts.
5. **Decoupled 3-Agent Specialist Architecture:** Responsibilities (Director, Studio, Growth) were mixed together instead of running under strict contracts.

---

## 4. What Is Being Added (Non-Destructive Layer)
We are placing an orchestration layer in `production_os/`:
- `production_os/config/models.yaml`: Centralized model router configuration.
- `production_os/config/env.py`: Validated, secret-safe environment configuration.
- `production_os/db/`: SQLite persistent database layer (projects, runs, checkpoints, token/cost ledger, verified learnings).
- `production_os/router/model_router.py`: Centralized model client dispatcher (OpenAI, Anthropic, Gemini, OpenRouter, Grok) with token/cost tracking.
- `production_os/agents/`:
  - `director.py`: Research, viral hooks, scriptwriting, fact verification, storyboard planning.
  - `studio.py`: Asset prep, local GPU rendering dispatch, audio pipeline invocation, thumbnail generation.
  - `growth.py`: SEO packaging, telemetry ingestion, competitor benchmarking, channel retrospective.
- `production_os/orchestrator/`: LangGraph state machine with pause/resume, human approval interruptions, and recovery checkpoints.
- `production_os/cli.py`: Production OS management CLI.

---

## 5. What Must Remain Untouched
- `aitrends-2d-studio/` source code and project directories.
- `.agents/plugins/` and `.agents/skills/`.
- `01_Brand_Assets/`, `02_Studio_Core/`, `03_Content/`.
- Existing production assets and export directories.
- Git configuration and credentials (`client_secret_*.json`, `token.json`, `.env`).

---

## 6. Risk Assessment & Safe Implementation Order
- **Risk 1:** Disrupting existing video renders.  
  *Mitigation:* Production OS invokes existing scripts (`render.mjs`, `mix.py`) via subprocess without modifying their internal code.
- **Risk 2:** Exposing API keys.  
  *Mitigation:* Strict `.env` isolation. `models.yaml` contains only model identifiers and cost maps, zero secrets. `.env.example` created with placeholders.
- **Risk 3:** Graph stall / dependency issues.  
  *Mitigation:* LangGraph and LangChain Core verified installed in Python 3.12. SQLite 3.42 native support confirmed.
