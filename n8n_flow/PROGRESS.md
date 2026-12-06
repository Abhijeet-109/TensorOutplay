# YT Flow v1 — Progress Checklist (`n8n_flow/PROGRESS.md`)

- [x] **SETUP**: Verified `.env` keys (`N8N_URL`, `N8N_API_KEY`, `WORKER_TOKEN`, `APPROVE_SECRET`, `REPO_ROOT`), checked out `feat/pipeline-guard`, created branch `n8n-flow-v1`.
- [x] **M1: WORKER (`n8n_flow/worker/`)**: Read `owner_gate.py`, `new_project.py`, script `cwd`s; built Express worker (`server.mjs`, `validators.mjs`) + `approve_bridge.py` + `hash_helper.py` + `README.md` + `.gitignore`.
- [x] **M2: ROLES (`n8n_flow/roles/`)**: Built `roles.json`, 9 `<role>.md` files, and verbatim `roles/rules/cues_expr_hud_orbit.md` snippet from `AGENTS.md` / `youtube_producer_workflow.md`.
- [x] **M3: N8N WORKFLOWS (`n8n_flow/workflows/`)**: Created 9 `YT - Agent - *`, `YT - Error` (`og21jKRAP0a58Dcl`), `YT - Tick` (`Yj4SsrRdei2jPkB7`), `YT - Inbox` (`5wPZwjKnP26j0rfO`) — all inactive, tagged `yt-flow`, snake layout, empty credentials, exported JSONs.
- [x] **M4: VERIFY & DOCUMENT**: Worker unit/security tests (`node --test`: 3/3 pass), scratch project `zz-test-flow` lifecycle + cleanup verified, all 12 n8n workflows structurally verified, container `/health` 200 verified, `n8n_flow/README.md` written.

- [x] **M5: WIRE & PUBLISH**: Wired `Worker Token` (`UyP7AYtvie7SEDIW`), `LLM Key` (`c8st2gOO4pJIJzeh`), `Approve Token` (`UwXCkC88uuAztu97`), `Telegram Bot` (`nQxyPJn2AZB39aOa`), `chatId=1506559474`, `baseUrl=https://integrate.api.nvidia.com/v1`, `model=nvidia/nemotron-3-ultra-550b-a55b`; linked `errorWorkflow=og21jKRAP0a58Dcl` on all 11 workflows; published all 12 workflows (`active=true`); refreshed exports.
- [x] **M6: CONSOLIDATE (`YT - Production`)**: Added `route` field to `/agent/commit` (5/5 worker tests pass); created & structurally verified `YT - Production` (`xyrLfK3KH9ZYGZY4`, 74 nodes, 9 AI Agents with primary+fallback `ai_languageModel` sub-nodes, zero overlaps, 100% reachable); exported `n8n_flow/workflows/yt_production.json`.

## Rule 6 Stops / Notes
- **STEP 0 Nemotron sample:** `<paste the model output here>` was not pasted in the prompt, so `facts_nemotron_sample.md` was skipped; `/agent/commit` `route` field and tests were implemented and passed (`5/5`).
- **STEP 2-3 Publish `YT - Production` (`xyrLfK3KH9ZYGZY4`):** `POST /workflows/xyrLfK3KH9ZYGZY4/activate` returned `400` because 18 chat-model sub-nodes require native provider credentials (`openAiApi`, `googlePalmApi`, `openRouterApi`, `groqApi`) which do not exist in n8n yet. Consequently, `YT - Inbox` (`5wPZwjKnP26j0rfO`) still points `Run Tick` at `YT - Tick` (`Yj4SsrRdei2jPkB7`), and the old 9 agents + `YT - Tick` were left untouched until you add those 4 credentials and publish `YT - Production`.
