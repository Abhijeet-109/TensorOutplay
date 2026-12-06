# YT Flow v1 — Progress Checklist (`n8n_flow/PROGRESS.md`)

- [x] **SETUP**: Verified `.env` keys (`N8N_URL`, `N8N_API_KEY`, `WORKER_TOKEN`, `APPROVE_SECRET`, `REPO_ROOT`), checked out `feat/pipeline-guard`, created branch `n8n-flow-v1`.
- [x] **M1: WORKER (`n8n_flow/worker/`)**: Read `owner_gate.py`, `new_project.py`, script `cwd`s; built Express worker (`server.mjs`, `validators.mjs`) + `approve_bridge.py` + `hash_helper.py` + `README.md` + `.gitignore`.
- [x] **M2: ROLES (`n8n_flow/roles/`)**: Built `roles.json`, 9 `<role>.md` files, and verbatim `roles/rules/cues_expr_hud_orbit.md` snippet from `AGENTS.md` / `youtube_producer_workflow.md`.
- [x] **M3: N8N WORKFLOWS (`n8n_flow/workflows/`)**: Created 9 `YT - Agent - *`, `YT - Error` (`og21jKRAP0a58Dcl`), `YT - Tick` (`Yj4SsrRdei2jPkB7`), `YT - Inbox` (`5wPZwjKnP26j0rfO`) — all inactive, tagged `yt-flow`, snake layout, empty credentials, exported JSONs.
- [x] **M4: VERIFY & DOCUMENT**: Worker unit/security tests (`node --test`: 3/3 pass), scratch project `zz-test-flow` lifecycle + cleanup verified, all 12 n8n workflows structurally verified, container `/health` 200 verified, `n8n_flow/README.md` written.

## Rule 6 Stops / Notes
- **M3 `settings.errorWorkflow`:** n8n API (`PUT /workflows/:id`) rejects setting `settings.errorWorkflow` (`400: The selected error workflow has no published version`) while `YT - Error` (`og21jKRAP0a58Dcl`) is inactive/unpublished. Per Hard Rule 1 ("Activate nothing"), `YT - Error` was kept inactive and `errorWorkflow` assignment was deferred to activation time (see `n8n_flow/README.md`).
