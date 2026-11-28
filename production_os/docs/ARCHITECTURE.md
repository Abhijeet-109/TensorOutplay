# Tensor Outplay — Production OS Architecture

## 1. Executive Summary & Core Philosophy

**Tensor Outplay Production OS** is a modular, AI-assisted video production operating system built directly inside the workspace `E:\Youtube\Stick Man Story Generation`. It orchestrates high-retention animation production across two isolated creative pipelines:

1. **Short-Form (9:16 Shorts / Reels):** Powered by `aitrends-2d-studio` (`render.mjs`, `mix.py`, `make_thumbnail.py`, `rig2d.js`).
2. **Long-Form (16:9 Episodes, 7–12 Minutes):** Powered by `tensor-longform-studio` (6-Act modular architecture, `assemble_chapters.py`, `longform.js`, `three-kit.js`, `anatomy.js Sobotta-grade Vitruvian human engine`).

The system is designed with **zero-simulation truthfulness**: it never marks claims verified without physical evidence, never fabricates telemetry metrics, never mutates production engine code without human approval, and strictly separates the agent development layer from the runtime API router.

---

## 2. System Architecture Diagram

```
+---------------------------------------------------------------------------------------------------+
|                                  ANTIGRAVITY NATIVE LAYER (Layer A)                               |
|   Architectural Reasoning • Implementation • Code Editing • Test Automation • Subagent Spawning   |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                PRODUCTION OS ORCHESTRATION LAYER                                  |
|                                                                                                   |
|  +----------------------------+     +----------------------------+     +-----------------------+  |
|  |     Conversational         |     |     Persistent Ledger      |     |  Controlled Learning  |  |
|  |     Intake Engine          |     |     (SQLite WAL Mode)      |     |  Engine & Proposals   |  |
|  |  (user_preferences.json)   |     |  (runs, costs, telemetry)  |     | (staged human review) |  |
|  +----------------------------+     +----------------------------+     +-----------------------+  |
|                                                  |                                                |
|                                                  v                                                |
|  +---------------------------------------------------------------------------------------------+  |
|  |                     LangGraph State Machine (4 Explicit Human Approval Gates)               |  |
|  |                                                                                             |  |
|  |  [Intake / Topic]                                                                           |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  [Director: Research & Fact Verification] (Sobotta anatomy, Dalton / Stefan-Boltzmann laws)|  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  [Director: Author Script & Storyboard] (35-50s Short OR 6-Act 16:9 Long-Form)              |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  === [GATE 1: Human Script & Storyboard Approval] ===                                       |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  [Studio: Voiceover Ingestion & Size Audit] (ElevenLabs or Local Cloner, must be >1KB)     |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  === [GATE 2: Human Voiceover Audio Gate] ===                                               |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  [Studio: Asset Verification & Contact Sheet QC] (node render.mjs --sheet)                |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  === [GATE 3: Visual Contact Sheet Approval] ===                                            |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  [Studio: Full Multi-Worker Render, SFX Audio Mix & Master Thumbnail]                     |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  === [GATE 4: Final Master Video Approval] ===                                              |  |
|  |         |                                                                                   |  |
|  |         v                                                                                   |  |
|  |  [Growth: Platform-Divergent Packaging & Real Telemetry Audit]                              |  |
|  |  (YouTube Shorts vs Instagram Reels metadata; loads yt_analytics_28d.json)                 |  |
|  +---------------------------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                               RUNTIME MODEL ROUTER (Layer B - External APIs)                      |
|                                                                                                   |
|  Authorized Providers:                                                                            |
|  • Groq API: qwen/qwen3.8-27b (High-speed categorization, classification, fact checking)          |
|  • OpenRouter API: meta-llama/llama-3.3-70b-instruct (Deep narrative scripting, viral hooks)     |
|  • OpenAI API: gpt-4o / gpt-4o-mini (Available in fallback chain when quota is active)            |
|                                                                                                   |
|  Strict Safeguards:                                                                               |
|  • Zero key leakage in logs, __repr__, or git history                                             |
|  • Strict boundary: Gemini, Anthropic, xAI Grok strictly blocked from Layer B                     |
|  • Offline mock mode default prevents unapproved API calls                                        |
+---------------------------------------------------------------------------------------------------+
```

---

## 3. Two Independent Model Layers

To ensure security, cost control, and architectural cleanliness, model execution is partitioned into two completely independent tiers:

### Layer A: Antigravity Native Models
- Used exclusively by the development environment for:
  - System architecture, refactoring, code editing, and debugging.
  - Test automation and verification.
  - Autonomous background tasks and subagent coordination.
- Operates through native Antigravity runtime; requires zero external API keys.

### Layer B: Production OS Runtime Model Router
- Used exclusively for content-production tasks (topic research, fact verification, scriptwriting, SEO packaging).
- Router configured in `production_os/config/models.yaml` with explicit task routes:
  1. `viral_topic_research`: OpenRouter (`meta-llama/llama-3.3-70b-instruct`)
  2. `script_authoring_short`: OpenRouter (`meta-llama/llama-3.3-70b-instruct`)
  3. `script_authoring_longform`: OpenRouter (`meta-llama/llama-3.3-70b-instruct`)
  4. `fact_verification`: Groq (`qwen/qwen3.8-27b`)
  5. `growth_packaging_and_seo`: Groq (`qwen/qwen3.8-27b`)
  6. `telemetry_analysis`: Groq (`qwen/qwen3.8-27b`)
  7. `classification`: Groq (`qwen/qwen3.8-27b`)
- Enforces strict provider authorization (only Groq, OpenRouter, OpenAI allowed).

---

## 4. Specialist Agent Responsibilities

### 1. Director Agent (`production_os/agents/director.py`)
- **Topic Evaluation:** Identifies audience misconception vs scientific truth, 3-second tension hooks, and core expectation flips.
- **Scientific Fact & Physics Verification:** Fails closed. If a claim lacks verifiable physical constants or equations, it is classified as `unverified` and halts automatic progression.
- **Format-Adaptive Scriptwriting:**
  - *Shorts (9:16):* 35–50s, 12–16 visual cuts, explicit `[PAUSE 0.8s]` silence drops, zero AI cliches.
  - *Long-Form (16:9):* 7–12 minutes across 6 distinct Acts, grounding, sensory hooks, academic citation strips.
- **Storyboard Planning:** Multi-shot composition with three-tier 9:16 vertical safe zones or 6-Act sequence plans.

### 2. Studio Agent (`production_os/agents/studio.py`)
- **Pipeline Routing:** Dispatches to `aitrends-2d-studio` for Shorts and `tensor-longform-studio` for Long-Form.
- **Asset Integrity Audit:** Verifies the existence of reusable assets (`drawOrbitalEarth`, `drawHumanAnatomyLayer`, `bigFace`, `brassKettle`, `make_thumbnail.py`) before rendering.
- **Safe Local Process Execution:** Executes PowerShell commands with execution timing, stdout/stderr logging, and return code auditing.
- **Dry-Run Distinction:** In dry-run mode, commands and targets are formulated and logged, but `verified` remains `False`.

### 3. Growth Agent (`production_os/agents/growth.py`)
- **Telemetry Ingestion:** Reads actual channel performance directly from `yt_analytics_28d.json` and `ig_analytics_28d.json`. Reports missing files honestly instead of fabricating sample data.
- **Platform-Divergent Metadata:**
  - *YouTube Shorts:* High-urgency hook in <=50 characters, clean titles with **zero hashtags**, 3-bullet dilemma description, provocative pinned comment.
  - *Instagram Reels:* Hook first line <=125 characters before '...more' truncation, engagement-focused caption.

---

## 5. Persistent State Machine & The 4 Approval Gates

Built with **LangGraph** and persisted to SQLite via `SqliteSaver` in WAL mode:

| Gate | State Node | Required Human Action | Rejection Safeguard |
| :--- | :--- | :--- | :--- |
| **Gate 1** | `author_storyboard` | Human reviews generated script, citations, and storyboard | Halts workflow; requires script revision |
| **Gate 2** | `voiceover_ingestion` | Producer provides recorded voiceover MP3/WAV | Rejects files < 1KB or non-existent paths |
| **Gate 3** | `studio_build_and_sheet` | Visual QC of rendered contact sheet (`build/sheets/*.png`) | Halts GPU render before multi-worker execution |
| **Gate 4** | `studio_full_render` | Producer inspects final rendered video and thumbnail | Halts packaging and release |

---

## 6. Controlled Learning System (`production_os/learning/`)

- Designed to capture lessons learned from video audits (e.g., zero idle wobble, Vitruvian anatomy over 24px icon scaling, 30fps default for 9:16 vertical).
- **Hard Safety Guardrail:** The system **never mutates production files autonomously**.
- Improvements are staged as proposals in SQLite (`learning_proposals` table) and only graduate to active production rules upon human approval via CLI:
  ```powershell
  python production_os/cli.py proposals --list
  python production_os/cli.py proposals --approve <ID>
  ```

---

## 7. CLI Reference & Operational Commands

All CLI commands run from the workspace root:

```powershell
# 1. Environment & Provider Health Check
python production_os/cli.py check

# 2. Conversational Production Intake
python production_os/cli.py intake --topic "What If The Moon Vanished"

# 3. Start a New Production Run (Defaults to Live Authorized API runtime; halts at Gate 1)
python production_os/cli.py start-run --project moon-vanish --topic "What If The Moon Vanished" --format short --duration 42

# 3A. Start a Test Run in Explicit Offline Mock Mode (0 API spend)
python production_os/cli.py start-run --project test-mock --topic "What If Gravity Stopped" --format short --mock

# 4. Resume After Approving Script (Gate 1)
python production_os/cli.py resume-run --run-id run_moon-vanish --project moon-vanish --approve-script

# 5. Ingest Voiceover (Gate 2)
python production_os/cli.py resume-run --run-id run_moon-vanish --project moon-vanish --voiceover-path "02_Studio_Core/assets/audio/moon_vo.mp3"

# 6. Approve Visual Contact Sheet (Gate 3)
python production_os/cli.py resume-run --run-id run_moon-vanish --project moon-vanish --approve-sheet

# 7. Approve Final Rendered Video (Gate 4)
python production_os/cli.py resume-run --run-id run_moon-vanish --project moon-vanish --approve-video

# 8. Check API Costs & Token Usage
python production_os/cli.py costs --run-id run_moon-vanish

# 9. View Active Production Learnings
python production_os/cli.py learnings

# 10. Run Automated Verification Suites
python production_os/tests/test_defect_corrections.py
python production_os/tests/test_offline_regression.py
python production_os/tests/test_integrity.py
```
