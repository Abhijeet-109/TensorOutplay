# YT Flow v1 — Progress Checklist (`n8n_flow/PROGRESS.md`)

- [x] **SETUP**: Verified `.env` keys (`N8N_URL`, `N8N_API_KEY`, `WORKER_TOKEN`, `APPROVE_SECRET`, `REPO_ROOT`), checked out `feat/pipeline-guard`, created branch `n8n-flow-v1`.
- [x] **M1: WORKER (`n8n_flow/worker/`)**: Read `owner_gate.py`, `new_project.py`, script `cwd`s; built Express worker (`server.mjs`, `validators.mjs`) + `approve_bridge.py` + `hash_helper.py` + `README.md` + `.gitignore`.
- [x] **M2: ROLES (`n8n_flow/roles/`)**: Built `roles.json`, 9 `<role>.md` files, and verbatim `roles/rules/cues_expr_hud_orbit.md` snippet from `AGENTS.md` / `youtube_producer_workflow.md`.
- [x] **M3: N8N WORKFLOWS (`n8n_flow/workflows/`)**: Created 9 `YT - Agent - *`, `YT - Error` (`og21jKRAP0a58Dcl`), `YT - Tick` (`Yj4SsrRdei2jPkB7`), `YT - Inbox` (`5wPZwjKnP26j0rfO`) — all inactive, tagged `yt-flow`, snake layout, empty credentials, exported JSONs.
- [x] **M4: VERIFY & DOCUMENT**: Worker unit/security tests (`node --test`: 3/3 pass), scratch project `zz-test-flow` lifecycle + cleanup verified, all 12 n8n workflows structurally verified, container `/health` 200 verified, `n8n_flow/README.md` written.

- [x] **M5: WIRE & PUBLISH**: Wired `Worker Token` (`UyP7AYtvie7SEDIW`), `LLM Key` (`c8st2gOO4pJIJzeh`), `Approve Token` (`UwXCkC88uuAztu97`), `Telegram Bot` (`nQxyPJn2AZB39aOa`), `chatId=1506559474`, `baseUrl=https://integrate.api.nvidia.com/v1`, `model=nvidia/nemotron-3-ultra-550b-a55b`; linked `errorWorkflow=og21jKRAP0a58Dcl` on all 11 workflows; published all 12 workflows (`active=true`); refreshed exports.
- [x] **M6: CONSOLIDATE (`YT - Production` v2)**: Added `attempt` to `/agent/context` (5/5 worker tests pass); rebuilt `YT - Production` (`xyrLfK3KH9ZYGZY4`, 74 nodes, L->R snake layout, `Fail <Role>` local `stopAndError` nodes, single primary chat model per agent with `openAiApi`/`googlePalmApi`/`groqApi` credentials, `needsFallback=false`, `Next Stage` reset expression) via [build_production_v2.mjs](file:///e:/Youtube/Stick%20Man%20Story%20Generation/n8n_flow/tools/build_production_v2.mjs); published `YT - Production` and updated+published `YT - Inbox` (`5wPZwjKnP26j0rfO`); deactivated & archived all 10 legacy workflows.

## Rule 6 Stops / Notes
- **STEP 0 Nemotron sample:** `<paste the model output here>` was not pasted in the earlier prompt; skipped.
- **M6 Publish & Cutover:** Resolved — `openAiApi` (`7HDExLBhcLCf0j1U`), `googlePalmApi` (`klm4qXa7bA47kDBK`), and `groqApi` (`tpHanM6HPmorBofN`) credentials were attached; `YT - Production` and `YT - Inbox` are both published (`active=true`), and all 10 legacy workflows (`YT - Agent - *` x9 + `YT - Tick`) are deactivated and archived.
