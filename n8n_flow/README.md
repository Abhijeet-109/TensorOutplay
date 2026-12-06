# YT Flow v1 (`n8n_flow/`)

Minimal, worker-backed n8n automation for the `aitrends-2d-studio` YouTube Shorts pipeline (Phase 1: Intake -> Facts -> Debate/Last Beat -> Hooks -> Script + Cues -> Human Approval Gate). All 12 workflows are created **INACTIVE** with **empty credential slots** and **zero hardcoded secrets**.

---

## 1. Workflow Maps (ASCII)

### A) `YT - Agent - <Role>` (9 workflows)
```
[Start] -> [Settings] -> [Context (/agent/context)] -> [LLM (/chat/completions)] -> [Commit (/agent/commit)] -> [OK?]
                             ^                                                                                      |-- true  --> [Done]
                             +-------------------------------------(true)--- [Retry?] <---(false)-------------------+
                                                                                |-- false --> [Fail (Stop and Error)]
```

### B) `YT - Error` (`og21jKRAP0a58Dcl`)
```
[Error Trigger] -> [CONFIG (chatId)] -> [Send Error (Telegram)]
```

### C) `YT - Tick` (`Yj4SsrRdei2jPkB7`)
```
[Start] -> [Next Stage (/pipeline/next)] -> [Route]
   ^                                          |-- stuck       --> [Notify Problem]
   |                                          |-- intake      --> [Ensure Project] -----------------------+
   |                                          |-- facts       --> [Brief] -> [Facts] -> [Fact Audit] -> [Facts Verdict]
   |                                          |                                                           |-- pass   --> [Debate] -> [Last Beat] --+
   |                                          |                                                           |-- redo   --> (back to Facts)            |
   |                                          |                                                           |-- giveup --> [Notify Problem]           |
   |                                          |-- script-work --> [Hooks] -> [Script] -> [Cues] -> [Assemble] -> [Script Audit] -> [Script Verdict]
   |                                          |                                                                                       |-- pass   --+
   |                                          |                                                                                       |-- redo   --> (back to Script)
   |                                          |                                                                                       |-- giveup --> [Notify Problem]
   |                                          |-- script-wait --> [Preview Script] -> [Send Script (Approve / Changes inline keyboard)]
   |                                          |-- done        --> [Notify Done]
   |                                          |-- other       --> [Notify Phase 2]
   +----------------------------------------------------------------------------------------------------------------------------------------------+
```

### D) `YT - Inbox` (`5wPZwjKnP26j0rfO`)
```
[Telegram Trigger] -> [CONFIG] -> [Owner Only (from.id == chatId)] -> [Route]
                                                                        |-- /new <topic> --> [Make Slug] -> [Save Active] -> [Ack New] -----> [Run Tick]
                                                                        |-- /status      --> [Status] -> [Send Status]
                                                                        |-- /continue    --> [Ack Continue] --------------------------------> [Run Tick]
                                                                        |-- /help        --> [Send Help]
                                                                        |-- ap:...       --> [Approve (/approve)] -> [Approve OK?]
                                                                        |                                              |-- true  --> [Answer Approved] -> [Msg Approved] -> [Run Tick]
                                                                        |                                              |-- false --> [Answer Stale]
                                                                        |-- rq:...       --> [Await Feedback] -> [Answer Changes] -> [Ask Feedback]
                                                                        |-- media        --> [Reply Phase 2]
                                                                        |-- other text   --> [Save Feedback] -> [Feedback OK?]
                                                                                                                  |-- true  --> [Ack Feedback] -> [Run Tick]
                                                                                                                  |-- false --> [Reply Unknown]
```

---

## 2. Per-Node Credential Checklist

Create these credentials in the n8n UI and assign them to the nodes below:

1. **Worker Token** (`UyP7AYtvie7SEDIW` — `httpHeaderAuth`):
   - All 9 `YT - Agent - *` workflows: `Context`, `Commit`
   - `YT - Tick`: `Next Stage`, `Ensure Project`, `Assemble Script`, `Preview Script`
   - `YT - Inbox`: `Make Slug`, `Save Active`, `Status`, `Await Feedback`, `Save Feedback`
2. **Approve Token** (`UwXCkC88uuAztu97` — `httpHeaderAuth`, **separate from Worker Token**):
   - `YT - Inbox`: `Approve`
3. **Telegram Bot** (`nQxyPJn2AZB39aOa` — `telegramApi`, `chatId: 1506559474`):
   - `YT - Error`: `Send Error`
   - `YT - Tick`: `Send Script`, `Notify Phase 2`, `Notify Done`, `Notify Problem`
   - `YT - Inbox`: `Telegram Trigger`, `Ack New`, `Send Status`, `Ack Continue`, `Send Help`, `Answer Approved`, `Answer Stale`, `Msg Approved`, `Answer Changes`, `Ask Feedback`, `Ack Feedback`, `Reply Unknown`, `Reply Phase 2`
4. **LLM Key** (`c8st2gOO4pJIJzeh` — `httpHeaderAuth`, `baseUrl: https://integrate.api.nvidia.com/v1`, `model: nvidia/nemotron-3-ultra-550b-a55b`):
   - Each `YT - Agent - <Role>` workflow: `LLM` node (wired) + `Settings` node (configured).

---

## 3. Role -> Suggested Model Type

| Role | Workflow ID | Suggested Model Tier | Temp | Max Tokens |
|---|---|---|---|---|
| `brief` | `NySJ0pIZPDHUH08m` | Fast / general (`llama-3.3-70b` / `gemini-2.5-flash`) | 0.4 | 1200 |
| `facts` | `zBL0hldkLFpOcKlr` | High-precision factual (`claude-3.5-sonnet` / `gpt-4o`) | 0.2 | 2000 |
| `fact_audit` | `ZtGi1avKIUaFGtgm` | Strict JSON / reasoning (`claude-3.5-sonnet` / `deepseek-r1`) | 0.1 | 1200 |
| `debate` | `8kkqCPavau65BoOX` | Creative hook (`claude-3.5-sonnet` / `llama-3.3-70b`) | 0.5 | 1400 |
| `last_beat` | `yJZk0PCG5vTLtHJE` | Creative hook (`claude-3.5-sonnet` / `llama-3.3-70b`) | 0.5 | 1400 |
| `hooks` | `ie3Jar2XhjAocvsL` | High-creativity (`claude-3.5-sonnet` / `gpt-4o`) | 0.7 | 1400 |
| `script` | `TzYPg6PQV7nzCbaE` | Storytelling (`claude-3.5-sonnet` / `gpt-4o`) | 0.6 | 1600 |
| `cues` | `KbqTRzXhOSd9W6Ti` | Structured / code-aware (`claude-3.5-sonnet` / `qwen-2.5-72b`) | 0.4 | 3200 |
| `script_audit` | `TUHq27zxRUd9u5wv` | Strict JSON / reasoning (`claude-3.5-sonnet` / `deepseek-r1`) | 0.1 | 1600 |

---

## 4. How to Test One Agent Alone

1. Start the worker: `cd n8n_flow/worker && npm start`
2. Ensure a test project exists via `POST /project/ensure`.
3. Open e.g. `YT - Agent - Brief` in n8n, set `Settings.baseUrl` + `Settings.model`, assign `Worker Token` and LLM `Header Auth` credentials.
4. Click **Execute Workflow** with input JSON `{ "slug": "<your-slug>", "issues": [] }`.

---

## 5. How to Activate

1. Start the PC worker (`cd n8n_flow/worker && npm start`) and verify `docker exec n8n` reaches `http://host.docker.internal:8787/health`.
2. Ensure n8n has a public webhook/tunnel URL for `Telegram Trigger`.
3. Set `CONFIG.chatId` in `YT - Error` and `YT - Inbox` to your Telegram user ID.
4. Assign all credentials listed in Section 2.
5. Activate `YT - Error` (`og21jKRAP0a58Dcl`) first, then set `Error Workflow = YT - Error` in Workflow Settings on the 9 agents, `YT - Tick`, and `YT - Inbox` (deferred per Rule 6 until `YT - Error` is active).
6. Activate `YT - Inbox` (`5wPZwjKnP26j0rfO`) and send `/help` or `/new <topic>` to your bot.

---

## 6. Consolidated `YT - Production` (`xyrLfK3KH9ZYGZY4`)

`YT - Production` consolidates the pipeline into a single 74-node workflow (`64` non-sticky + `10` left-gutter sticky notes) using n8n's AI Agent node (`@n8n/n8n-nodes-langchain.agent` v3.1, `needsFallback: false`), local `Fail <Role>` (`stopAndError`) nodes, and single primary chat models (node default model names):

| Roles | Chat Model Node | Credential Assigned | Options |
|---|---|---|---|
| `brief`, `debate`, `last_beat`, `hooks`, `script` | `lmChatOpenAi` | `OpenAI account` (`7HDExLBhcLCf0j1U`) | `timeout: 90000`, `maxRetries: 1`, `maxTokens: 2000` (no `temperature`) |
| `facts`, `cues` | `lmChatGoogleGemini` | `Google Gemini(PaLM) Api account` (`klm4qXa7bA47kDBK`) | `temperature: 0.4`, `maxOutputTokens: 3000` (`facts`) / `6000` (`cues`) |
| `fact_audit`, `script_audit` | `lmChatGroq` | `Groq account` (`tpHanM6HPmorBofN`) | `temperature: 0.1`, `maxTokensToSample: 2000` |

Both `YT - Production` (`xyrLfK3KH9ZYGZY4`) and `YT - Inbox` (`5wPZwjKnP26j0rfO`, `Run Tick` -> `xyrLfK3KH9ZYGZY4`) are published (`active: true`), and all 10 legacy workflows (`NySJ0pIZPDHUH08m`, `zBL0hldkLFpOcKlr`, `ZtGi1avKIUaFGtgm`, `8kkqCPavau65BoOX`, `yJZk0PCG5vTLtHJE`, `ie3Jar2XhjAocvsL`, `TzYPg6PQV7nzCbaE`, `KbqTRzXhOSd9W6Ti`, `TUHq27zxRUd9u5wv`, `Yj4SsrRdei2jPkB7`) are deactivated and archived.

---

## 7. Phase 1 Limits

- **One active project at a time** (`n8n_flow/state/active.json`).
- **Agents overwrite their own output files on re-run** (except `VO_SCRIPT.md`, which `/feedback/save` archives to `story/archive/` before clearing drafts, and `/script/assemble` refuses with `409` if already approved).
- **Phase 2 stages (`voice`, `assets`, `scenes`, `render`, `mix`, `qa`, `thumb`, `package`, `deliver`):** Worker `/run` + `/job/:id` endpoints are ready, while `YT - Tick` stops at `Notify Phase 2` after script approval.
