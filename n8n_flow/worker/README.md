# YT Flow v1 Worker (`n8n_flow/worker/`)

Express (ESM) worker on `0.0.0.0:8787` bridging Dockerized n8n to `pipeline.py`, `owner_gate.py`, role prompts/validators, and studio scripts.

## Setup & Start
```powershell
cd n8n_flow/worker
npm install
npm start
```

## Required `.env` Keys (Repo Root)
- `WORKER_TOKEN` — Required in `x-worker-token` header for all routes except `/approve`
- `APPROVE_SECRET` — Required in `x-worker-token` header for `POST /approve` (returns `503` if unset)
- `REPO_ROOT` — Repository root path

## Tests
```powershell
cd n8n_flow/worker
npm test
```
