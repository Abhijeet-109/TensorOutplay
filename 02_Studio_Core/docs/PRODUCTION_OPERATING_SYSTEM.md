# Production Operating System Documentation
**Stick Man Story Generation / Tensor Outplay**  
**Location:** `e:\Youtube\Stick Man Story Generation\production_os\`  
**Target Environment:** Local Windows Workstation, Python 3.12, SQLite 3.42, LangGraph 1.2+

---

## 1. System Overview

The **Production OS** is a deterministic multi-agent orchestration architecture designed to prevent workflow deviations, automate repetitive tasks, route tasks to optimal AI models, preserve institutional memory, and enforce human approval checkpoints before any code, audio, or render is produced.

```
                    ┌─────────────────────────┐
                    │      HUMAN PRODUCER     │
                    │   (Approval & Feedback) │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   LANGGRAPH ORCHESTRATOR│
                    │  (Deterministic Engine) │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
┌────────▼────────┐    ┌─────────▼────────┐    ┌─────────▼────────┐
│ DIRECTOR AGENT  │    │   STUDIO AGENT   │    │   GROWTH AGENT   │
│ • Research      │    │ • Asset Integrity│    │ • SEO Packaging  │
│ • Fact-Checking │    │ • Local GPU Mux  │    │ • Telemetry Sync │
│ • Scriptwriting │    │ • Master Thumbs  │    │ • Retrospective  │
└────────┬────────┘    └─────────┬────────┘    └─────────┬────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │  CENTRAL MODEL ROUTER   │
                    │   (Task-to-Model Map)   │
                    │   (Token & Cost Track)  │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │    PERSISTENT SQLITE    │
                    │  (Ledger & Learnings)   │
                    └─────────────────────────┘
```

---

## 2. Agent Responsibilities & Contracts

### A. Director Agent (`production_os/agents/director.py`)
- **Owns:** Viral topic validation, expectation flips, fact-checking against physics equations, scriptwriting, and storyboard breakdowns.
- **Contract:** Outputs a `ScriptPackage` with copyable text containing `[PAUSE]` cues.
- **Gate:** Execution halts immediately after script authoring. **No code or assets may be generated without human script approval.**

### B. Studio Agent (`production_os/agents/studio.py`)
- **Owns:** Local GPU canvas rendering (`render.mjs`), audio mixing (`mix.py`), contact-sheet generation, and Master Thumbnail composition (`make_thumbnail.py`).
- **Contract:** Reuses all existing modular assets (`drawOrbitalEarth`, `drawHumanAnatomyLayer`, `bigFace`, `space_sets.js`).
- **Gate:** Contact sheet generated and presented for visual inspection before full multi-worker rendering begins.

### C. Growth Agent (`production_os/agents/growth.py`)
- **Owns:** Platform-divergent metadata (YouTube Shorts vs Instagram Reels), channel baseline comparisons, retention leak diagnosis.
- **Contract:** Enforces strict anti-"AI slop" packaging (0 hashtags in title, scariest consequence front-loaded, <=50 chars visible).

---

## 3. Approval Gates

| Gate | Trigger Point | Requirement to Proceed | Action if Paused |
|---|---|---|---|
| **Gate 1: Script Approval** | After `author_script` | User signs off on text, tone, and pacing | Engine pauses; outputs copyable VO text |
| **Gate 2: Voiceover Ingestion** | After Gate 1 approval | User supplies high-fidelity ElevenLabs audio | Halts execution; will not generate synthetic local VO |
| **Gate 3: Contact Sheet QC** | After `render_contact_sheet` | Visual inspection of all keyframes | Human approves sheet before GPU renders 2000+ frames |
| **Gate 4: Final Video QC** | After `render_full_video` | Final playback check (audio tail fade, sync) | Halts prior to manual upload |

---

## 4. Central Model Router (`production_os/config/models.yaml`)

| Task Category | Primary Provider / Model | Fallback Model | Rationale |
|---|---|---|---|
| **Simple Parsing & Formatting** | Gemini 2.5 Flash | GPT-4o Mini | Ultra-low cost, high speed |
| **Fact-Checking & Physics** | Gemini 2.5 Pro | GPT-4o | Mathematical and scientific accuracy |
| **Scriptwriting & Viral Hooks** | Claude 3.7 Sonnet | Gemini 2.5 Pro | Superior narrative pacing, tone, and humor |
| **Animation Scene Authoring** | Claude 3.7 Sonnet | GPT-4o | Precise Canvas JS coordinates and math |
| **Rendering / Audio / Thumbnails** | **LOCAL GPU / CPU** | None (Exempt) | $0.00 API cost; deterministic hardware tasks |

---

## 5. Persistent SQLite Ledger (`production_os/db/production.db`)
- `projects`: Tracks all standalone Shorts and Long-Form projects.
- `runs`: State checkpoints, frame counts, target durations, and run states.
- `approvals`: Audit trail of human decisions and feedback.
- `api_usage`: Token counts and dollar costs recorded per run.
- `production_learnings`: 11 immutable engine, audio, and render rules seeded to prevent repeat bugs.

---

## 6. CLI Usage

```powershell
# View all verified production learnings & guardrails
python production_os/cli.py learnings

# Start a controlled production run (pauses safely at Gate 1)
python production_os/cli.py start-run --project sun-vanished --topic "The Sun Vanishes"

# Check token usage and costs for a run
python production_os/cli.py costs --run-id <run_id>
```
