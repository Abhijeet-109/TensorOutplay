# YT Flow v1 — Progress Checklist (`n8n_flow/PROGRESS.md`)

- [x] **SETUP**: Verified `.env` keys (`N8N_URL`, `N8N_API_KEY`, `WORKER_TOKEN`, `APPROVE_SECRET`, `REPO_ROOT`), checked out `feat/pipeline-guard`, created branch `n8n-flow-v1`.
- [x] **M1: WORKER (`n8n_flow/worker/`)**: Read `owner_gate.py`, `new_project.py`, script `cwd`s; built Express worker (`server.mjs`, `validators.mjs`) + `approve_bridge.py` + `hash_helper.py` + `README.md` + `.gitignore`.
- [ ] **M2: ROLES (`n8n_flow/roles/`)**: Build `roles.json`, 9 `<role>.md` files, verbatim `roles/rules/` snippets from `AGENTS.md`, and `digests/` if needed; commit M2.
- [ ] **M3: N8N WORKFLOWS (`n8n_flow/workflows/`)**: Create 9 `YT - Agent - <Role>`, `YT - Error`, `YT - Tick`, `YT - Inbox` (inactive, tag `yt-flow`, snake layout, empty credentials); commit M3.
- [ ] **M4: VERIFY & DOCUMENT**: Worker unit/security tests (`node --test`), scratch project `zz-test-flow` lifecycle + cleanup, n8n structural checks, container `/health`, `n8n_flow/README.md`, export JSONs, commit & push `n8n-flow-v1`.

## Rule 6 Stops / Notes
*(none yet)*
