import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateRoleOutput } from './validators.mjs';
import { compileProject } from './compile_scene_plan.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = fs.realpathSync(path.resolve(__dirname, '..', '..'));

function readEnvKeys(repoRoot, keys) {
  const out = {};
  const envPath = path.join(repoRoot, '.env');
  const raw = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  for (const k of keys) {
    if (process.env[k]) {
      out[k] = process.env[k].trim();
      continue;
    }
    const m = raw.match(new RegExp(`^\\s*${k}\\s*=\\s*(.+?)\\s*$`, 'm'));
    out[k] = m ? m[1].replace(/^['"]|['"]$/g, '').trim() : '';
  }
  return out;
}

function safeTokenEqual(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !expected) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export function assertSlug(slug) {
  if (typeof slug !== 'string' || slug.length === 0 || slug.length > 30 || !SLUG_RE.test(slug)) {
    throw new Error('Invalid slug: must match ^[a-z0-9]+(-[a-z0-9]+)*$ and be <= 30 chars');
  }
  return slug;
}

const HEAVY_JOBS = new Set(['whisper_transcribe', 'sheet_render', 'full_render', 'audio_mix', 'loop_preview']);

function buildRunAllowlist(repoRoot) {
  const studioDir = path.join(repoRoot, 'aitrends-2d-studio');
  return {
    whisper_transcribe: { bin: 'python', baseArgs: ['tools/transcribe.py'], cwd: studioDir, timeoutMs: 300000 },
    beats:              { bin: 'python', baseArgs: ['tools/beats.py'], cwd: studioDir, timeoutMs: 60000 },
    asset_audit:        { bin: 'python', baseArgs: ['tools/asset_registry.py'], cwd: studioDir, timeoutMs: 60000 },
    scene_lint:         { bin: 'python', baseArgs: ['tools/lint_project.py'], cwd: studioDir, timeoutMs: 60000 },
    sheet_render:       { bin: 'node',   baseArgs: ['render.mjs', '--sheet', '--scale', '0.5'], cwd: studioDir, timeoutMs: 300000 },
    full_render:        { bin: 'node',   baseArgs: ['render.mjs'], cwd: studioDir, timeoutMs: 900000 },
    audio_mix:          { bin: 'python', baseArgs: ['audio/mix.py'], cwd: studioDir, timeoutMs: 180000 },
    qa_run:             { bin: 'python', baseArgs: ['tools/qa_run.py'], cwd: studioDir, timeoutMs: 120000 },
    qa_ending:          { bin: 'python', baseArgs: ['.agents/skills/hook-director/scripts/qa_ending.py'], cwd: repoRoot, timeoutMs: 120000 },
    thumbnail:          { bin: 'python', baseArgs: ['.agents/skills/tensor-outplay-thumbnail/scripts/make_thumbnail.py'], cwd: repoRoot, timeoutMs: 120000 },
    export_srt:         { bin: 'python', baseArgs: ['tools/export_srt.py'], cwd: studioDir, timeoutMs: 60000 },
    loop_preview:       { bin: 'python', baseArgs: ['tools/loop_preview.py'], cwd: studioDir, timeoutMs: 300000 },
    motion_audit:       { bin: 'python', baseArgs: ['tools/motion_audit.py'], cwd: studioDir, timeoutMs: 120000 },
    lessons_digest:     { bin: 'python', baseArgs: ['tools/lessons_digest.py'], cwd: studioDir, timeoutMs: 60000 },
  };
}

export function createApp(overrides = {}) {
  const secrets = readEnvKeys(DEFAULT_REPO_ROOT, ['WORKER_TOKEN', 'APPROVE_SECRET']);
  const WORKER_TOKEN = overrides.workerToken ?? secrets.WORKER_TOKEN;
  const APPROVE_SECRET = overrides.approveSecret ?? secrets.APPROVE_SECRET;
  const REPO_ROOT = overrides.repoRoot ?? DEFAULT_REPO_ROOT;
  const N8N_CALLBACK_URL = overrides.callbackUrl ?? (process.env.N8N_CALLBACK_URL || '');

  if (!WORKER_TOKEN) {
    throw new Error('FATAL: WORKER_TOKEN is missing from env/.env');
  }

  const PROJECTS_DIR = path.join(REPO_ROOT, 'aitrends-2d-studio', 'projects');
  const STATE_DIR = path.join(REPO_ROOT, 'n8n_flow', 'state');
  const STATE_FILE = path.join(STATE_DIR, 'active.json');
  const ROLES_DIR = path.join(REPO_ROOT, 'n8n_flow', 'roles');
  const HASH_HELPER = path.join(REPO_ROOT, 'n8n_flow', 'worker', 'py', 'hash_helper.py');
  const APPROVE_BRIDGE = path.join(REPO_ROOT, 'n8n_flow', 'worker', 'py', 'approve_bridge.py');
  const RUN_ALLOWLIST = buildRunAllowlist(REPO_ROOT);

  // Per-slug mutex
  const slugLocks = new Map();
  async function withSlugLock(slug, fn) {
    const prev = slugLocks.get(slug) || Promise.resolve();
    let release;
    const next = new Promise((r) => { release = r; });
    slugLocks.set(slug, prev.then(() => next));
    await prev;
    try {
      return await fn();
    } finally {
      release();
      if (slugLocks.get(slug) === next) slugLocks.delete(slug);
    }
  }

  function readState() {
    if (!fs.existsSync(STATE_FILE)) {
      return { slug: null, chatId: null, awaiting: null, stuck: {}, auditRounds: {} };
    }
    try {
      const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      return {
        slug: s.slug || null,
        chatId: s.chatId || null,
        awaiting: s.awaiting || null,
        stuck: s.stuck || {},
        auditRounds: s.auditRounds || {},
      };
    } catch {
      return { slug: null, chatId: null, awaiting: null, stuck: {}, auditRounds: {} };
    }
  }

  function writeState(patch) {
    fs.mkdirSync(STATE_DIR, { recursive: true });
    const cur = readState();
    const merged = { ...cur, ...patch };
    fs.writeFileSync(STATE_FILE, JSON.stringify(merged, null, 2), 'utf8');
    return merged;
  }

  function resolveSlug(reqSlug) {
    const candidate = reqSlug || readState().slug;
    if (!candidate) throw new Error('No slug provided and no active slug in state');
    return assertSlug(candidate);
  }

  function projectDirFor(slug) {
    assertSlug(slug);
    const dir = path.resolve(PROJECTS_DIR, slug);
    const rootPrefix = PROJECTS_DIR.endsWith(path.sep) ? PROJECTS_DIR : PROJECTS_DIR + path.sep;
    if (!dir.startsWith(rootPrefix)) throw new Error('Invalid project path');
    return dir;
  }

  function computeHash8(slug, kind) {
    const out = execFileSync('python', [HASH_HELPER, slug, kind], { cwd: REPO_ROOT, encoding: 'utf8' });
    const parsed = JSON.parse(out.trim());
    if (!parsed.ok) throw new Error(parsed.error || 'hash_helper failed');
    return parsed.hash8;
  }

  const jobs = new Map();
  let activeHeavyJobId = null;

  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Auth middleware: /approve uses APPROVE_SECRET, all others use WORKER_TOKEN
  app.use((req, res, next) => {
    const token = req.get('x-worker-token') || '';
    if (req.path === '/approve') {
      if (!APPROVE_SECRET) {
        return res.status(503).json({ ok: false, error: 'APPROVE_SECRET is not configured' });
      }
      if (!safeTokenEqual(token, APPROVE_SECRET)) {
        return res.status(401).json({ ok: false, error: 'Unauthorized: invalid approve secret' });
      }
      return next();
    }
    if (!safeTokenEqual(token, WORKER_TOKEN)) {
      return res.status(401).json({ ok: false, error: 'Unauthorized: invalid worker token' });
    }
    next();
  });

  app.get('/health', (_req, res) => {
    res.json({ ok: true, uptime: process.uptime(), commands: Object.keys(RUN_ALLOWLIST) });
  });

  app.post('/state/get', (_req, res) => {
    const st = readState();
    res.json({ ok: true, slug: st.slug, chatId: st.chatId, awaiting: st.awaiting });
  });

  app.post('/state/set', (req, res) => {
    try {
      const { slug, chatId, awaiting } = req.body || {};
      const patch = {};
      if (slug !== undefined) patch.slug = slug === null ? null : assertSlug(slug);
      if (chatId !== undefined) patch.chatId = chatId === null ? null : String(chatId);
      if (awaiting !== undefined) {
        if (awaiting === null) {
          patch.awaiting = null;
        } else {
          if (!awaiting.slug || !awaiting.kind) throw new Error('awaiting must be {slug, kind} or null');
          patch.awaiting = { slug: assertSlug(awaiting.slug), kind: String(awaiting.kind) };
        }
      }
      const next = writeState(patch);
      res.json({ ok: true, slug: next.slug, chatId: next.chatId, awaiting: next.awaiting });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/project/slug', (req, res) => {
    try {
      const { topic } = req.body || {};
      if (typeof topic !== 'string' || !topic.trim()) {
        return res.status(400).json({ ok: false, error: 'topic is required' });
      }
      const now = new Date();
      const mmdd = String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
      const base = topic
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 22)
        .replace(/-+$/g, '') || 'short';

      let candidate = `${base}-${mmdd}`.slice(0, 30);
      let n = 2;
      while (fs.existsSync(path.join(PROJECTS_DIR, candidate))) {
        const suffix = `-${mmdd}-${n}`;
        candidate = `${base.slice(0, 30 - suffix.length)}${suffix}`;
        n++;
      }
      assertSlug(candidate);
      res.json({ ok: true, slug: candidate });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/project/ensure', async (req, res) => {
    try {
      const { slug: rawSlug, topic, defaults = {} } = req.body || {};
      const slug = assertSlug(rawSlug);
      if (typeof topic !== 'string' || !topic.trim()) {
        return res.status(400).json({ ok: false, error: 'topic is required' });
      }
      if (!defaults.voiceSource) {
        return res.status(400).json({ ok: false, error: 'defaults.voiceSource is required (never invented)' });
      }
      const result = await withSlugLock(slug, async () => {
        const projDir = projectDirFor(slug);
        for (const sub of ['input', 'timeline', 'story', 'story/archive', 'scenes/sets', 'scenes/shots', 'build', 'out', 'audio']) {
          fs.mkdirSync(path.join(projDir, sub), { recursive: true });
        }
        const writeIfMissing = (rel, content) => {
          const p = path.join(projDir, rel);
          if (!fs.existsSync(p)) fs.writeFileSync(p, content, 'utf8');
        };
        writeIfMissing('scenes/cast.js',
          "// scenes/cast.js: DO NOT define characters here. The only cast lives in shared_assets/cast/cast_CANONICAL.js\nexport * from '/shared_assets/cast/cast_CANONICAL.js';\n"
        );
        writeIfMissing('scenes/sets/README.md',
          "Before writing any set: read shared_assets/REGISTRY.md. Reuse canonical Earth/Sun/city/cast first.\n"
        );
        writeIfMissing('FIXLOG.md', '# FIXLOG\n');
        writeIfMissing('approvals.json', '{}\n');
        writeIfMissing('story/00_topic.txt', topic.trim() + '\n');

        const cfgPath = path.join(projDir, 'config.json');
        if (!fs.existsSync(cfgPath)) {
          const cfg = {
            title: topic.trim(),
            aspect: defaults.aspect || '9:16',
            resolution: defaults.resolution || '1080p',
            fps: Number(defaults.fps || 45),
            style: defaults.style || 'midnight',
            voice_source: String(defaults.voiceSource),
            voiceover: null,
            script: null,
            duration: 0,
            captions: Boolean(defaults.captions ?? false),
            bars: null,
            fadeIn: 0,
            fadeOut: 0,
            music: { enabled: true, gainDb: -17 },
            sfx: { enabled: true, gainDb: -6 },
            loudness: -14,
          };
          fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2), 'utf8');
        }
        return { ok: true, slug, projectDir: `aitrends-2d-studio/projects/${slug}` };
      });
      res.json(result);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/pipeline/next', (req, res) => {
    try {
      const { slug: rawSlug, reset = false } = req.body || {};
      const slug = resolveSlug(rawSlug);
      const projDir = projectDirFor(slug);
      if (!fs.existsSync(projDir)) {
        return res.json({
          ok: true,
          slug,
          stage: 'intake',
          blocked_by: 'project folder missing',
          instructions: 'Create the project with /project/ensure.',
          required_skills: [],
          phase: 'work',
          kind: null,
          hash8: null,
        });
      }
      const out = execFileSync('python', ['pipeline.py', 'next', '--project', slug, '--json'], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      });
      const data = JSON.parse(out.trim());
      const stage = data.stage || null;
      const blockedBy = data.blocked_by || null;

      let phase = 'work';
      let kind = null;
      let hash8 = null;

      if (stage === null) {
        phase = 'done';
      } else if (stage === 'script') {
        if (blockedBy && blockedBy.startsWith('VO_SCRIPT.md missing')) {
          phase = 'work';
        } else {
          phase = 'await_human';
          kind = 'script';
        }
      } else if (stage === 'asset_sheet' || stage === 'sheet') {
        kind = stage === 'asset_sheet' ? 'assets' : 'sheet';
        if (blockedBy && /approv|stale/i.test(blockedBy)) {
          phase = 'await_human';
        } else {
          phase = 'work';
        }
      }

      if (kind) {
        try {
          hash8 = computeHash8(slug, kind);
        } catch {
          hash8 = null;
        }
      }

      const st = readState();
      const stuckMap = { ...(st.stuck || {}) };
      const auditRounds = { ...(st.auditRounds || {}) };
      if (reset) {
        stuckMap[slug] = { key: null, count: 0 };
        delete auditRounds[slug];
      }
      if (phase === 'work' && stage) {
        const key = `${stage}|${blockedBy || ''}`;
        const prev = stuckMap[slug] || { key: null, count: 0 };
        const count = prev.key === key ? prev.count + 1 : 1;
        stuckMap[slug] = { key, count };
        if (count >= 5) phase = 'stuck';
      } else if (phase !== 'work') {
        stuckMap[slug] = { key: null, count: 0 };
      }
      writeState({ stuck: stuckMap, auditRounds });

      res.json({
        ok: true,
        slug,
        stage,
        blocked_by: blockedBy,
        instructions: data.instructions || '',
        required_skills: data.required_skills || [],
        phase,
        kind,
        hash8,
      });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/pipeline/status', (req, res) => {
    try {
      const slug = resolveSlug(req.body?.slug);
      const projDir = projectDirFor(slug);
      if (!fs.existsSync(projDir)) {
        return res.json({
          ok: true,
          slug,
          stages: [],
          summary: 'Project folder not created yet',
        });
      }
      const out = execFileSync('python', ['pipeline.py', 'status', '--project', slug, '--json'], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
      });
      const data = JSON.parse(out.trim());
      const summary = (data.stages || [])
        .map((s) => `${s.status.padEnd(7)} ${s.stage}${s.blocked_by ? ' — ' + s.blocked_by : ''}`)
        .join('\n');
      res.json({ ok: true, slug, stages: data.stages || [], summary });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/agent/context', (req, res) => {
    try {
      const { role, slug: rawSlug, attempt = 1, issues = [] } = req.body || {};
      const slug = resolveSlug(rawSlug);
      const projDir = projectDirFor(slug);
      const rolesCfg = JSON.parse(fs.readFileSync(path.join(ROLES_DIR, 'roles.json'), 'utf8'));
      const roleSpec = rolesCfg.roles?.[role];
      if (!roleSpec) return res.status(400).json({ ok: false, error: `Unknown role: ${role}` });

      const rolePromptPath = path.join(ROLES_DIR, `${role}.md`);
      const roleInstr = fs.existsSync(rolePromptPath) ? fs.readFileSync(rolePromptPath, 'utf8') : '';

      const skillBlocks = [];
      for (const sk of roleSpec.skills || []) {
        const digestPath = path.join(ROLES_DIR, 'digests', `${sk}.md`);
        const fullPath = path.join(REPO_ROOT, '.agents', 'skills', sk, 'SKILL.md');
        const p = fs.existsSync(digestPath) ? digestPath : fullPath;
        if (fs.existsSync(p)) {
          let txt = fs.readFileSync(p, 'utf8');
          if (txt.length > 14000) {
            txt = txt.slice(0, 14000) + '\n\n[TRUNCATED at 14000 chars]';
          }
          skillBlocks.push(`### SKILL (${sk})\n${txt}`);
        }
      }

      const ruleBlocks = [];
      for (const rf of roleSpec.rules || []) {
        const rp = path.join(ROLES_DIR, 'rules', rf);
        if (fs.existsSync(rp)) {
          ruleBlocks.push(`### RULE (${rf})\n${fs.readFileSync(rp, 'utf8')}`);
        }
      }

      const system = [roleInstr, ...skillBlocks, ...ruleBlocks].filter(Boolean).join('\n\n---\n\n');

      const inputBlocks = [];
      for (const inp of roleSpec.inputs || []) {
        const ip = path.join(projDir, inp.path);
        if (fs.existsSync(ip)) {
          inputBlocks.push(`### INPUT (${inp.path})\n${fs.readFileSync(ip, 'utf8')}`);
        } else if (inp.required) {
          return res.status(400).json({ ok: false, error: `Missing required input: ${inp.path}` });
        }
      }
      if (Array.isArray(issues) && issues.length > 0) {
        inputBlocks.push(`### AUDIT / VALIDATION ISSUES TO FIX (attempt ${attempt})\n${JSON.stringify(issues, null, 2)}`);
      }

      const user = inputBlocks.join('\n\n---\n\n');
      res.json({
        ok: true,
        role,
        slug,
        attempt: Number(attempt),
        system,
        user,
        outputPath: roleSpec.outputPath,
        format: roleSpec.format,
        defaults: roleSpec.defaults || {},
      });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/agent/commit', async (req, res) => {
    try {
      const { role, slug: rawSlug, attempt = 1, raw } = req.body || {};
      const slug = resolveSlug(rawSlug);
      const rolesCfg = JSON.parse(fs.readFileSync(path.join(ROLES_DIR, 'roles.json'), 'utf8'));
      const roleSpec = rolesCfg.roles?.[role];
      if (!roleSpec) return res.status(400).json({ ok: false, error: `Unknown role: ${role}` });

      const result = await withSlugLock(slug, async () => {
        const projDir = projectDirFor(slug);
        const val = validateRoleOutput({ role, raw, repoRoot: REPO_ROOT, projectDir: projDir });
        if (!val.ok) {
          const retry = Number(attempt) < 3;
          return {
            ok: false,
            errors: val.errors,
            retry,
            nextAttempt: Number(attempt) + 1,
            route: retry ? 'retry' : 'fail',
          };
        }

        const relOut = roleSpec.outputPath;
        const absOut = path.resolve(projDir, relOut);
        if (!absOut.startsWith(projDir + path.sep)) {
          throw new Error('Invalid outputPath outside project');
        }
        fs.mkdirSync(path.dirname(absOut), { recursive: true });
        fs.writeFileSync(absOut, val.text, 'utf8');

        if (role === 'fact_audit' || role === 'script_audit') {
          const audit = val.auditData;
          let verdict = 'pass';
          if (!audit.pass) {
            const st = readState();
            const auditRounds = { ...(st.auditRounds || {}) };
            const slugRounds = { ...(auditRounds[slug] || {}) };
            const count = (slugRounds[role] || 0) + 1;
            slugRounds[role] = count;
            auditRounds[slug] = slugRounds;
            writeState({ auditRounds });
            verdict = count < 2 ? 'redo' : 'giveup';
          }
          return {
            ok: true,
            path: relOut,
            pass: Boolean(audit.pass),
            issues: audit.issues || [],
            verdict,
            route: audit.pass ? 'next' : verdict,
          };
        }

        return { ok: true, path: relOut, route: 'next' };
      });
      res.json(result);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/script/assemble', async (req, res) => {
    try {
      const slug = resolveSlug(req.body?.slug);
      const result = await withSlugLock(slug, async () => {
        const projDir = projectDirFor(slug);
        const appPath = path.join(projDir, 'approvals.json');
        if (fs.existsSync(appPath)) {
          const approvals = JSON.parse(fs.readFileSync(appPath, 'utf8') || '{}');
          if (approvals.script) {
            return { status: 409, body: { ok: false, error: 'VO_SCRIPT.md already has an approvals.json entry' } };
          }
        }
        const voPath = path.join(projDir, 'story', '_draft_vo.md');
        const cuesPath = path.join(projDir, 'story', '_draft_cues.md');
        if (!fs.existsSync(voPath) || !fs.existsSync(cuesPath)) {
          return { status: 400, body: { ok: false, error: 'Missing story/_draft_vo.md or story/_draft_cues.md' } };
        }
        const vo = fs.readFileSync(voPath, 'utf8').trim();
        const cues = fs.readFileSync(cuesPath, 'utf8').trim();
        const assembled = `## VOICEOVER (copy-ready)\n\n${vo}\n\n## BEAT-BY-BEAT VISUAL CUES\n\n${cues}\n`;
        fs.writeFileSync(path.join(projDir, 'VO_SCRIPT.md'), assembled, 'utf8');
        const hash8 = computeHash8(slug, 'script');
        return { status: 200, body: { ok: true, slug, path: 'VO_SCRIPT.md', hash8 } };
      });
      res.status(result.status).json(result.body);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/project/preview', (req, res) => {
    try {
      const { what = 'script', slug: rawSlug } = req.body || {};
      const slug = resolveSlug(rawSlug);
      const projDir = projectDirFor(slug);
      if (what !== 'script') {
        return res.status(400).json({ ok: false, error: `Unsupported preview target: ${what}` });
      }
      const p = path.join(projDir, 'VO_SCRIPT.md');
      if (!fs.existsSync(p)) {
        return res.status(404).json({ ok: false, error: 'VO_SCRIPT.md not found' });
      }
      let text = fs.readFileSync(p, 'utf8');
      if (text.length > 3800) {
        const note = '\n\n...[truncated for Telegram preview]';
        text = text.slice(0, 3800 - note.length) + note;
      }
      const hash8 = computeHash8(slug, 'script');
      res.json({ ok: true, slug, text, hash8 });
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/feedback/save', async (req, res) => {
    try {
      const { text, slug: rawSlug } = req.body || {};
      if (typeof text !== 'string' || !text.trim() || text.length > 2000) {
        return res.status(400).json({ ok: false, error: 'text is required and must be <= 2000 chars' });
      }
      const st = readState();
      if (!st.awaiting || !st.awaiting.slug) {
        return res.json({ ok: false, error: 'Not awaiting feedback' });
      }
      const slug = assertSlug(rawSlug || st.awaiting.slug);
      const result = await withSlugLock(slug, async () => {
        const projDir = projectDirFor(slug);
        const voScript = path.join(projDir, 'VO_SCRIPT.md');
        if (fs.existsSync(voScript)) {
          const ts = new Date().toISOString().replace(/[:.]/g, '-');
          const archDir = path.join(projDir, 'story', 'archive');
          fs.mkdirSync(archDir, { recursive: true });
          fs.renameSync(voScript, path.join(archDir, `VO_SCRIPT.${ts}.md`));
        }
        const fbPath = path.join(projDir, 'story', 'feedback_script.md');
        fs.appendFileSync(fbPath, `\n- [${new Date().toISOString()}] ${text.trim()}\n`, 'utf8');
        for (const draft of ['_draft_vo.md', '_draft_cues.md']) {
          const dp = path.join(projDir, 'story', draft);
          if (fs.existsSync(dp)) fs.unlinkSync(dp);
        }
        writeState({ awaiting: null });
        return { ok: true, slug };
      });
      res.json(result);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/approve', async (req, res) => {
    try {
      const { slug: rawSlug, kind, hash8 } = req.body || {};
      const slug = assertSlug(rawSlug);
      if (!['script', 'assets', 'sheet'].includes(kind)) {
        return res.status(400).json({ ok: false, error: `Invalid kind: ${kind}` });
      }
      if (typeof hash8 !== 'string' || !/^[a-f0-9]{6,16}$/i.test(hash8)) {
        return res.status(400).json({ ok: false, error: 'Invalid hash8' });
      }
      const result = await withSlugLock(slug, async () => {
        const child = spawn('python', [APPROVE_BRIDGE, slug, kind, hash8], {
          cwd: REPO_ROOT,
          shell: false,
          windowsHide: true,
        });
        let out = '';
        let err = '';
        child.stdout.on('data', (d) => { out += d.toString(); });
        child.stderr.on('data', (d) => { err += d.toString(); });
        const code = await new Promise((resolve) => child.on('close', resolve));
        let parsed = {};
        try { parsed = JSON.parse(out.trim() || '{}'); } catch { parsed = {}; }
        if (code === 2 || parsed.code === 409) {
          return { status: 409, body: { ok: false, error: parsed.error || 'hash8 mismatch' } };
        }
        if (code !== 0) {
          return { status: 500, body: { ok: false, error: parsed.error || err || 'approve_bridge failed' } };
        }
        return { status: 200, body: parsed };
      });
      res.status(result.status).json(result.body);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/run', (req, res) => {
    const { name, args = [] } = req.body || {};
    if (typeof name !== 'string' || !Object.hasOwn(RUN_ALLOWLIST, name)) {
      return res.status(400).json({ ok: false, error: `Unknown or disallowed command: ${name}` });
    }
    if (!Array.isArray(args) || args.some((a) => typeof a !== 'string' || !/^[a-zA-Z0-9._:/-]+$/.test(a))) {
      return res.status(400).json({ ok: false, error: 'args must be an array of safe slug-like strings' });
    }
    if (HEAVY_JOBS.has(name) && activeHeavyJobId) {
      return res.status(409).json({ ok: false, error: `Heavy job already running: ${activeHeavyJobId}` });
    }

    const jobId = crypto.randomUUID();
    const spec = RUN_ALLOWLIST[name];

    let effectiveArgs = [...args];
    if (name === 'sheet_render' || name === 'full_render' || name === 'audio_mix') {
      const pIdx = args.indexOf('--project');
      const relProj = pIdx !== -1 && args[pIdx + 1] ? args[pIdx + 1] : '';
      if (relProj) {
        try {
          const projDir = path.resolve(spec.cwd, relProj);
          if (name === 'audio_mix') {
            const cfgFile = path.join(projDir, 'config.json');
            const cfg = fs.existsSync(cfgFile) ? JSON.parse(fs.readFileSync(cfgFile, 'utf8')) : {};
            const voRel = cfg.voiceover;
            const voAbs = voRel ? path.join(projDir, voRel) : '';
            if (!voAbs || !fs.existsSync(voAbs)) {
              const shotsFile = path.join(projDir, 'story', 'shots.json');
              const dur = fs.existsSync(shotsFile) ? Number(JSON.parse(fs.readFileSync(shotsFile, 'utf8')).duration || 48) : 48;
              const silRel = 'input/silence_vo.wav';
              const silAbs = path.join(projDir, silRel);
              fs.mkdirSync(path.dirname(silAbs), { recursive: true });
              execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', String(dur), silAbs], { stdio: 'pipe' });
              cfg.voiceover = silRel;
              fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 2), 'utf8');
            }
          } else {
            const comp = compileProject(projDir);
            if (comp.compiled && comp.outJs) {
              execFileSync(process.execPath, ['--check', comp.outJs], { stdio: 'pipe' });
            }
            if (name === 'full_render' && comp.compiled && !effectiveArgs.includes('--from')) {
              const shotsData = JSON.parse(fs.readFileSync(path.join(projDir, 'story', 'shots.json'), 'utf8'));
              const dur = Number(shotsData.duration || 48);
              effectiveArgs.push('--from', '0', '--to', String(dur), '--out', path.join(projDir, 'build', 'video_silent.mp4'));
            }
            if (name === 'full_render') {
              if (!effectiveArgs.includes('--workers')) effectiveArgs.push('--workers', '2');
              if (!effectiveArgs.includes('--gl')) effectiveArgs.push('--gl', 'gpu');
              if (!effectiveArgs.includes('--format')) effectiveArgs.push('--format', 'jpeg');
              if (!effectiveArgs.includes('--preset')) effectiveArgs.push('--preset', 'fast');
            } else if (name === 'sheet_render') {
              if (!effectiveArgs.includes('--gl')) effectiveArgs.push('--gl', 'gpu');
              if (!effectiveArgs.includes('--format')) effectiveArgs.push('--format', 'jpeg');
            }
          }
        } catch (err) {
          return res.status(400).json({ ok: false, error: `Pre-run prep failed: ${err.message}` });
        }
      }
    }

    const job = { id: jobId, name, status: 'running', code: null, out: '', err: '', startedAt: new Date().toISOString() };
    jobs.set(jobId, job);
    if (HEAVY_JOBS.has(name)) activeHeavyJobId = jobId;

    const child = spawn(spec.bin, [...spec.baseArgs, ...effectiveArgs], {
      cwd: spec.cwd,
      shell: false,
      windowsHide: true,
    });
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      job.status = 'timeout';
    }, spec.timeoutMs);

    child.stdout.on('data', (d) => { job.out += d.toString(); });
    child.stderr.on('data', (d) => { job.err += d.toString(); });
    child.on('close', async (code) => {
      clearTimeout(timer);
      if (job.status === 'running') job.status = code === 0 ? 'done' : 'failed';
      job.code = code ?? -1;
      job.finishedAt = new Date().toISOString();
      if (activeHeavyJobId === jobId) activeHeavyJobId = null;
      if (N8N_CALLBACK_URL) {
        try {
          await fetch(N8N_CALLBACK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ jobId, name, status: job.status, code: job.code }),
          });
        } catch { /* best-effort callback */ }
      }
    });

    res.status(202).json({ ok: true, jobId, status: 'running' });
  });

  app.post('/project/upload', express.raw({ type: '*/*', limit: '30mb' }), async (req, res) => {
    try {
      const slug = assertSlug(String(req.query?.slug || ''));
      const rawName = String(req.query?.name || 'voiceover.mp3');
      const ext = path.extname(rawName).toLowerCase();
      if (!['.mp3', '.wav', '.m4a', '.aac', '.ogg'].includes(ext)) {
        return res.status(400).json({ ok: false, error: `Unsupported audio extension: ${ext || '(none)'}` });
      }
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).json({ ok: false, error: 'Empty audio upload' });
      }
      const result = await withSlugLock(slug, async () => {
        const projDir = projectDirFor(slug);
        if (!fs.existsSync(projDir)) {
          return { status: 404, body: { ok: false, error: `Project missing: ${slug}` } };
        }
        const relVoice = `input/voiceover${ext}`;
        const absVoice = path.join(projDir, relVoice);
        fs.mkdirSync(path.dirname(absVoice), { recursive: true });
        fs.writeFileSync(absVoice, req.body);
        const cfgPath = path.join(projDir, 'config.json');
        if (fs.existsSync(cfgPath)) {
          const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
          cfg.voiceover = relVoice;
          cfg.voice_source = cfg.voice_source || 'user_upload';
          fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2), 'utf8');
        }
        return { status: 200, body: { ok: true, slug, path: relVoice, bytes: req.body.length } };
      });
      res.status(result.status).json(result.body);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  const ALLOWED_STAGE_FILE_RE = /^(?:story\/(?:shots\.json|FACTS\.md)|VO_SCRIPT\.md|timeline\/scene_plan\.json|audio\/cues\.json|scenes\/(?:sets|shots)\/[a-zA-Z0-9_-]+\.js)$/;

  app.post('/project/stage-files', async (req, res) => {
    try {
      const { slug: rawSlug, topic, files = [] } = req.body || {};
      const slug = assertSlug(rawSlug);
      if (!Array.isArray(files) || files.length === 0) {
        return res.status(400).json({ ok: false, error: 'files array is required' });
      }
      for (const f of files) {
        if (!f || typeof f.relPath !== 'string' || !ALLOWED_STAGE_FILE_RE.test(f.relPath) || typeof f.content !== 'string') {
          return res.status(400).json({ ok: false, error: `Disallowed or invalid stage file: ${f?.relPath}` });
        }
      }
      const result = await withSlugLock(slug, async () => {
        const projDir = projectDirFor(slug);
        for (const sub of ['input', 'timeline', 'story', 'scenes/sets', 'scenes/shots', 'build', 'out', 'audio']) {
          fs.mkdirSync(path.join(projDir, sub), { recursive: true });
        }
        const castPath = path.join(projDir, 'scenes', 'cast.js');
        if (!fs.existsSync(castPath)) {
          fs.writeFileSync(castPath, "export * from '/shared_assets/cast/cast_CANONICAL.js';\n", 'utf8');
        }
        const cfgPath = path.join(projDir, 'config.json');
        if (!fs.existsSync(cfgPath)) {
          fs.writeFileSync(cfgPath, JSON.stringify({
            title: String(topic || slug),
            aspect: '9:16',
            resolution: '1080p',
            fps: 30,
            style: 'dusk',
            voice_source: 'elevenlabs',
            voiceover: null,
            duration: 0,
            captions: false,
            music: { enabled: true, gainDb: -17 },
            sfx: { enabled: true, gainDb: -6 },
            loudness: -14,
          }, null, 2), 'utf8');
        }
        const written = [];
        for (const f of files) {
          const abs = path.resolve(projDir, f.relPath);
          if (!abs.startsWith(projDir + path.sep)) throw new Error('Path traversal rejected');
          fs.mkdirSync(path.dirname(abs), { recursive: true });
          fs.writeFileSync(abs, f.content, 'utf8');
          written.push(f.relPath);
        }
        return { ok: true, slug, written };
      });
      res.json(result);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.post('/project/file', (req, res) => {
    try {
      const { slug: rawSlug, what = 'video' } = req.body || {};
      const slug = assertSlug(rawSlug);
      const projDir = projectDirFor(slug);
      if (!fs.existsSync(projDir)) {
        return res.status(404).json({ ok: false, error: `Project missing: ${slug}` });
      }
      let target = null;
      let mime = 'application/octet-stream';
      if (what === 'video') {
        const outDir = path.join(projDir, 'out');
        const mp4s = fs.existsSync(outDir)
          ? fs.readdirSync(outDir).filter((f) => f.toLowerCase().endsWith('.mp4')).sort()
          : [];
        if (mp4s.length > 0) target = path.join(outDir, mp4s[0]);
        else if (fs.existsSync(path.join(projDir, 'build', 'video_silent.mp4'))) {
          target = path.join(projDir, 'build', 'video_silent.mp4');
        }
        mime = 'video/mp4';
      } else if (what === 'sheet') {
        const p = path.join(projDir, 'build', 'sheets', 'sheet_01.png');
        if (fs.existsSync(p)) target = p;
        mime = 'image/png';
      } else if (what === 'thumbnail') {
        const outDir = path.join(projDir, 'out');
        const thumbs = fs.existsSync(outDir)
          ? fs.readdirSync(outDir).filter((f) => /^thumb_.*\.png$/i.test(f)).sort()
          : [];
        if (thumbs.length > 0) target = path.join(outDir, thumbs[0]);
        mime = 'image/png';
      } else {
        return res.status(400).json({ ok: false, error: `Unsupported file type: ${what}` });
      }
      if (!target || !fs.existsSync(target)) {
        return res.status(404).json({ ok: false, error: `File not found for what=${what}` });
      }
      const stat = fs.statSync(target);
      if (what === 'video' && stat.size > 49 * 1024 * 1024) {
        return res.status(413).json({ ok: false, tooBig: true, path: target, bytes: stat.size });
      }
      res.setHeader('Content-Type', mime);
      res.setHeader('Content-Disposition', `attachment; filename="${path.basename(target)}"`);
      fs.createReadStream(target).pipe(res);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.get('/assets/registry', (req, res) => {
    try {
      const tokPath = path.join(REPO_ROOT, 'aitrends-2d-studio', 'shared_assets', 'canonical_tokens.json');
      const tokens = fs.existsSync(tokPath) ? JSON.parse(fs.readFileSync(tokPath, 'utf8')) : {};
      res.json({
        ok: true,
        canonical: {
          C_HERO: 'scenes/cast.js (HERO)',
          C_JAKE: 'scenes/cast.js (JAKE)',
          C_MAYA: 'scenes/cast.js (MAYA)',
          A_EARTH: 'shared_assets/earth/earth_detailed_CANONICAL.js',
          A_SUN: 'shared_assets/sun/sun_detailed_CANONICAL.js',
          A_MOON: 'shared_assets/moon/moon_detailed.js',
          A_CITY: 'shared_assets/city/city_vertical_CANONICAL.js',
          A_FX_FIRE: 'engine/longform.js (realisticFire)',
        },
        tokens,
      });
    } catch (e) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  app.post('/project/qa', (req, res) => {
    try {
      const { slug: rawSlug } = req.body || {};
      const slug = assertSlug(rawSlug);
      const projDir = projectDirFor(slug);
      if (!fs.existsSync(projDir)) return res.status(404).json({ ok: false, error: `Project missing: ${slug}` });
      const outDir = path.join(projDir, 'out');
      const mp4s = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => f.toLowerCase().endsWith('.mp4')).sort() : [];
      const videoPath = mp4s.length ? path.join(outDir, mp4s[0]) : path.join(projDir, 'build', 'video_silent.mp4');
      const sheetPath = path.join(projDir, 'build', 'sheets', 'sheet_01.png');
      const report = {
        ok: true,
        slug,
        video_exists: fs.existsSync(videoPath),
        video_path: fs.existsSync(videoPath) ? videoPath : null,
        contact_sheet_path: fs.existsSync(sheetPath) ? sheetPath : null,
        duration_s: null,
        fps: null,
        width: null,
        height: null,
        black_segments: [],
        first_frame_black: false,
        lufs_integrated: null,
        true_peak: null,
        ending_qa: { fail: 0, warn: 0 },
      };
      if (fs.existsSync(videoPath)) {
        try {
          const probe = execFileSync('ffprobe', ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', videoPath], { encoding: 'utf8' });
          const pj = JSON.parse(probe);
          const vs = (pj.streams || []).find((s) => s.codec_type === 'video');
          report.duration_s = Number(pj.format?.duration || 0);
          report.width = vs?.width ?? null;
          report.height = vs?.height ?? null;
          if (vs?.r_frame_rate && vs.r_frame_rate.includes('/')) {
            const [num, den] = vs.r_frame_rate.split('/').map(Number);
            if (den) report.fps = Math.round(num / den);
          }
        } catch {}
        try {
          const bd = execFileSync('ffmpeg', ['-hide_banner', '-i', videoPath, '-vf', 'blackdetect=d=0.05:pix_th=0.10', '-f', 'null', '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
          void bd;
        } catch (err) {
          const stderr = String(err.stderr || '');
          for (const m of stderr.matchAll(/black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)/g)) {
            const seg = { start: Number(m[1]), end: Number(m[2]), dur: Number(m[3]) };
            report.black_segments.push(seg);
            if (seg.start <= 0.05) report.first_frame_black = true;
          }
        }
      }
      res.json(report);
    } catch (e) {
      res.status(400).json({ ok: false, error: e.message });
    }
  });

  app.get('/job/:id', (req, res) => {
    const job = jobs.get(req.params.id);
    if (!job) return res.status(404).json({ ok: false, error: 'Job not found' });
    res.json({ ok: true, ...job });
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const PORT = Number(process.env.WORKER_PORT || 8787);
  const HOST = '0.0.0.0';
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`YT Flow v1 Worker listening on http://${HOST}:${PORT}`);
  });
}
