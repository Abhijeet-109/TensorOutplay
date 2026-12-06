# n8n Production Pipeline Setup (`n8n_core/SETUP.md`)

> v0 skeleton for the `aitrends-2d-studio` YouTube Shorts n8n pipeline. All workflows are created **INACTIVE** with **zero hardcoded secrets**.

---

## 1. Environment Variables & n8n Variables

### Host PC (`.env` in repo root)
- `WORKER_TOKEN` — Shared secret required in the `x-worker-token` HTTP header for all PC worker endpoints.
- `WORKER_PORT` — Optional, defaults to `8787`.
- `N8N_URL` / `N8N_API_KEY` — Used by CLI/setup scripts to reach the local n8n REST API.

### Inside n8n UI (Settings → Variables)
- `TELEGRAM_CHAT_ID` — Your personal Telegram chat ID. Used by `Pipeline - Main` (`Auth & Parse Command` + all outbound Telegram nodes) and `Error - Notify`.

---

## 2. Credentials Needed Per Node (Assign in n8n UI)

| Credential Type (n8n) | Suggested Label | Workflow(s) & Nodes | Purpose |
|---|---|---|---|
| **Telegram API** (`telegramApi`) | `Telegram Bot` | **Pipeline - Main:** `Telegram Trigger`, `Telegram - Send Status`, `Telegram - Gate 1 Script Review`, `Telegram - Request MP3`, `Telegram - Gate 2 Contact Sheet`, `Telegram - Send Final Links`<br>**Error - Notify:** `Send Error to Telegram` | Bot token for receiving `/new`, `/resume`, `/status` and sending gates/alerts |
| **Header Auth** (`httpHeaderAuth`) | `PC Worker Token` | **Sub - Run Agent:** `Worker - Read File`, `Worker - Write Output`<br>**Pipeline - Main:** all `Worker - *` & `Save run.json (*)` HTTP Request nodes | Header `Name`: `x-worker-token`, `Value`: `<WORKER_TOKEN>` |
| **Header Auth** (`httpHeaderAuth`) | `LLM Provider Key` (or per-provider credentials matching `Config - Models`) | **Sub - Run Agent:** `LLM - Chat Completions` | Header `Name`: `Authorization`, `Value`: `Bearer <API_KEY>` |

---

## 3. Running the PC Worker

```powershell
cd n8n_core/worker
npm install   # first time only
npm start     # listens on http://0.0.0.0:8787
```

Verify from host:
```powershell
curl -H "x-worker-token: <WORKER_TOKEN>" http://127.0.0.1:8787/health
```
Verify from inside the `n8n` Docker container:
```powershell
docker exec n8n node -e "fetch('http://host.docker.internal:8787/health',{headers:{'x-worker-token':'<WORKER_TOKEN>'}}).then(async r=>console.log(r.status,await r.text()))"
```

---

## 4. Workflows Created & How to Import

All 4 workflows are already created in your local n8n instance (INACTIVE) and saved as JSON under `n8n_core/workflows/`:

| Workflow | n8n ID | JSON File |
|---|---|---|
| `Config - Models` | `VhIv2ZiYRAETLBqC` | [config_models.json](file:///e:/Youtube/Stick%20Man%20Story%20Generation/n8n_core/workflows/config_models.json) |
| `Error - Notify` | `drPEosWnyvEPg3t0` | [error_notify.json](file:///e:/Youtube/Stick%20Man%20Story%20Generation/n8n_core/workflows/error_notify.json) |
| `Sub - Run Agent` | `qf2gnObP92qOJIW4` | [sub_run_agent.json](file:///e:/Youtube/Stick%20Man%20Story%20Generation/n8n_core/workflows/sub_run_agent.json) |
| `Pipeline - Main` | `2f9KK3JqNB4NjbDM` | [pipeline_main.json](file:///e:/Youtube/Stick%20Man%20Story%20Generation/n8n_core/workflows/pipeline_main.json) |

To re-import into another n8n instance:
1. Import `config_models.json` and `error_notify.json` first.
2. Update `workflowId` in `Sub - Run Agent` (`Fetch Config - Models`) and `settings.errorWorkflow` to the new IDs, then import `sub_run_agent.json`.
3. Update `workflowId` in `Pipeline - Main` (`Run Agent: *` nodes) and `settings.errorWorkflow`, then import `pipeline_main.json`.
4. Assign credentials in the UI, activate `Error - Notify`, then activate `Pipeline - Main`.

---

## 5. What Is NOT Done Yet (v0 Boundaries)
- **Credentials & `$vars.TELEGRAM_CHAT_ID`** are unassigned (must be added in n8n UI).
- **Per-model dynamic credential switching:** `LLM - Chat Completions` currently uses a single HTTP Header Auth credential; routing to different credentials per fallback provider requires either a Switch node per `credentialName` or an OpenRouter/LiteLLM unified gateway key.
- **Telegram Gate/MP3 webhook wiring:** `Wait - Gate 1 Approval`, `Wait - MP3 Upload`, and `Wait - Gate 2 Approval` use `Wait (webhook)` nodes — wire Telegram inline callback/file-download forwarding into `$execution.resumeUrl` (or a dedicated Telegram router) before live runs.
- **Multi-file agent outputs:** `Sub - Run Agent` writes one `outputPath` per call; agents that emit multiple files (`01_debate.md` + `02_last_beat.md`, multiple `scenes/shots/*.js`, `youtube.md` + `instagram.md`) should either be split into 2 calls or have a post-parse splitter before `Worker - Write Output`.
- **Contact sheet binary attachment:** `Worker - Read Contact Sheet` returns `base64` JSON; convert to binary (`Move Base64 to Binary` / Code node) before sending via `Telegram (sendPhoto)` at Gate 2.
- **Asset Sheet human gate (`approve.py assets`):** `pipeline.py` also checks `build/assets_sheet/*.png` + `approvals.json` before `render.mjs`; integrate `approvals.json` sync if running `pipeline.py gate` strictly.
