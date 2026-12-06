# PC Worker (`n8n_core/worker/`)

Lightweight Node.js (ESM) + Express bridge running on `0.0.0.0:8787` so Dockerized n8n can read/write repo files and run allowlisted studio commands safely on the host PC.

## Prerequisites
- Node.js 20+ (`v22.23.1` tested)
- `WORKER_TOKEN` set in environment or in the repo root `.env`

## Install & Start
```powershell
cd n8n_core/worker
npm install
npm start
```

Or run directly from repo root:
```powershell
node n8n_core/worker/server.mjs
```

## Authentication
Every request must include header:
```
x-worker-token: <WORKER_TOKEN>
```

## Endpoints
- `GET /health` — Returns `{ ok, repoRoot, uptime, commands }`.
- `POST /read` — `{ path, encoding? }` (`utf8` | `base64`). Rejects path traversal outside repo root.
- `POST /write` — `{ path, content, encoding? }`. Rejects path traversal outside repo root.
- `POST /run` — `{ name, args? }`. Executes only allowlisted commands from `COMMANDS` (`shell: false`, `cwd: REPO_ROOT`), returning `{ code, out, err }`.
