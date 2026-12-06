import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = fs.realpathSync(path.resolve(__dirname, '..', '..'));

// Load WORKER_TOKEN from environment or fallback to root .env
function loadWorkerToken() {
  if (process.env.WORKER_TOKEN) return process.env.WORKER_TOKEN.trim();
  const envPath = path.join(REPO_ROOT, '.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*WORKER_TOKEN\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return '';
}

const WORKER_TOKEN = loadWorkerToken();
if (!WORKER_TOKEN) {
  console.error('FATAL: WORKER_TOKEN is not set in environment or .env');
  process.exit(1);
}

const PORT = Number(process.env.WORKER_PORT || 8787);
const HOST = '0.0.0.0';

// Allowlist of commands built from n8n_core/DISCOVERY.md
// All commands execute with shell: false and cwd: REPO_ROOT
const COMMANDS = {
  project_scaffold:   { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/new_project.py'] },
  whisper_transcribe: { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/transcribe.py'] },
  beats:              { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/beats.py'] },
  asset_audit:        { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/asset_registry.py'] },
  scene_lint:         { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/lint_project.py'] },
  sheet_render:       { bin: 'node',   baseArgs: ['aitrends-2d-studio/render.mjs', '--sheet', '--scale', '0.5'] },
  full_render:        { bin: 'node',   baseArgs: ['aitrends-2d-studio/render.mjs'] },
  audio_mix:          { bin: 'python', baseArgs: ['aitrends-2d-studio/audio/mix.py'] },
  qa_run:             { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/qa_run.py'] },
  qa_ending:          { bin: 'python', baseArgs: ['.agents/skills/hook-director/scripts/qa_ending.py'] },
  thumbnail:          { bin: 'python', baseArgs: ['.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py'] },
  seo_export_srt:     { bin: 'python', baseArgs: ['aitrends-2d-studio/tools/export_srt.py'] },
  pipeline_status:    { bin: 'python', baseArgs: ['pipeline.py', 'status'] },
  pipeline_next:      { bin: 'python', baseArgs: ['pipeline.py', 'next'] },
  node_version:       { bin: 'node',   baseArgs: ['--version'] },
};

function resolveRepoPath(relPath) {
  if (typeof relPath !== 'string' || !relPath.trim() || relPath.includes('\0')) {
    throw new Error('Invalid path');
  }
  const candidate = path.resolve(REPO_ROOT, relPath);
  const rootPrefix = REPO_ROOT.endsWith(path.sep) ? REPO_ROOT : REPO_ROOT + path.sep;
  if (candidate !== REPO_ROOT && !candidate.startsWith(rootPrefix)) {
    throw new Error('Path traversal rejected: outside repo root');
  }
  // If path or its nearest existing ancestor exists, verify realpath stays inside REPO_ROOT
  let probe = candidate;
  while (!fs.existsSync(probe)) {
    const parent = path.dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }
  if (fs.existsSync(probe)) {
    const real = fs.realpathSync(probe);
    if (real !== REPO_ROOT && !real.startsWith(rootPrefix)) {
      throw new Error('Symlink traversal rejected: outside repo root');
    }
  }
  return candidate;
}

const app = express();
app.use(express.json({ limit: '15mb' }));

// Token authentication middleware
app.use((req, res, next) => {
  const token = req.get('x-worker-token');
  if (!token || token !== WORKER_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized: invalid x-worker-token' });
  }
  next();
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    repoRoot: REPO_ROOT,
    uptime: process.uptime(),
    commands: Object.keys(COMMANDS),
  });
});

app.post('/read', (req, res) => {
  try {
    const { path: relPath, encoding = 'utf8' } = req.body || {};
    const absPath = resolveRepoPath(relPath);
    if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
      return res.status(404).json({ error: 'File not found', path: relPath });
    }
    const content = encoding === 'base64'
      ? fs.readFileSync(absPath).toString('base64')
      : fs.readFileSync(absPath, 'utf8');
    res.json({ ok: true, path: relPath, encoding, content });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/write', (req, res) => {
  try {
    const { path: relPath, content, encoding = 'utf8' } = req.body || {};
    if (typeof content !== 'string') {
      return res.status(400).json({ error: 'content must be a string' });
    }
    const absPath = resolveRepoPath(relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const buf = encoding === 'base64' ? Buffer.from(content, 'base64') : Buffer.from(content, 'utf8');
    fs.writeFileSync(absPath, buf);
    res.json({ ok: true, path: relPath, bytes: buf.length });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/run', (req, res) => {
  const { name, args = [] } = req.body || {};
  if (typeof name !== 'string' || !Object.hasOwn(COMMANDS, name)) {
    return res.status(400).json({ error: `Unknown or disallowed command: ${name}` });
  }
  if (!Array.isArray(args) || args.some((a) => typeof a !== 'string' || a.includes('\0'))) {
    return res.status(400).json({ error: 'args must be an array of safe strings' });
  }

  const spec = COMMANDS[name];
  const fullArgs = [...spec.baseArgs, ...args];
  const child = spawn(spec.bin, fullArgs, {
    shell: false,
    cwd: REPO_ROOT,
    windowsHide: true,
  });

  let out = '';
  let err = '';
  child.stdout.on('data', (d) => { out += d.toString(); });
  child.stderr.on('data', (d) => { err += d.toString(); });
  child.on('error', (spawnErr) => {
    res.status(500).json({ code: -1, out, err: spawnErr.message });
  });
  child.on('close', (code) => {
    res.json({ code: code ?? -1, out, err });
  });
});

app.listen(PORT, HOST, () => {
  console.log(`PC Worker listening on http://${HOST}:${PORT} (repo: ${REPO_ROOT})`);
});
