import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createApp } from '../server.mjs';
import { validateRoleOutput } from '../validators.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = fs.realpathSync(path.resolve(__dirname, '..', '..', '..'));

const envTxt = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
const WORKER_TOKEN = envTxt.match(/^\s*WORKER_TOKEN\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '').trim();
const APPROVE_SECRET = envTxt.match(/^\s*APPROVE_SECRET\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '').trim();

function startTestServer() {
  const app = createApp({ workerToken: WORKER_TOKEN, approveSecret: APPROVE_SECRET, repoRoot: REPO_ROOT });
  const server = http.createServer(app);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function req(baseUrl, p, body, token = WORKER_TOKEN, method = 'POST') {
  const r = await fetch(`${baseUrl}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'x-worker-token': token },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, data: await r.json() };
}

function makeGoodCues() {
  const lines = [];
  for (let i = 0; i < 20; i++) {
    const s = (i * 2).toFixed(1);
    const e = ((i + 1) * 2).toFixed(1);
    lines.push(`${s}-${e} | cast: HERO, JAKE | expr: shocked | camera: dollyIn | seam: cutCurve | sfx: tension | visual: Hero reacts`);
  }
  return `=====BEGIN=====\n${lines.join('\n')}\n=====END=====`;
}

const GOOD_VO = [
  '=====BEGIN=====',
  'Imagine your shadow freezing in place for five full seconds.',
  '[PAUSE 0.4s]',
  'Right now everything around you is spinning east faster than a commercial jet.',
  'If the solid ground suddenly slams the brakes, the air does not stop with it.',
  'Every unbolted car, tree, and building keeps racing forward at supersonic speed.',
  'Oceans lose their equatorial bulge and begin surging toward both poles at once.',
  'For five terrifying seconds the sky itself turns into a wall of flying debris.',
  'Then without warning the planet snaps back into rotation at full speed.',
  'Everything that survived the first launch gets whipped backward in the opposite direction.',
  'Only one tiny region near each pole barely moves at all.',
  'If you had ten seconds to pick a shelter before the stop, would you dive underground or sprint for open water?',
  '=====END=====',
].join('\n');

const GOOD_FIXTURES = {
  brief: '=====BEGIN=====\n## Angle\nSupersonic inertia.\n## Honest-hook promise\nReal physics.\n## Audience\nCurious Shorts viewers.\n## Target length\n45s\n## Cast\nHERO, JAKE\n=====END=====',
  facts: '=====BEGIN=====\n1. Equatorial speed is 1674 km/h (Source: NASA).\n2. Speed of sound is 343 m/s (Source: Physics).\n## FALSE CLAIMS TO AVOID\n- Do not claim Earth day becomes 6 hours.\n=====END=====',
  fact_audit: '=====BEGIN=====\n<think>checking facts</think>\n```json\n{"pass": true, "issues": []}\n```\n=====END=====',
  debate: '=====BEGIN=====\nWould you dive underground or sprint for open water? Option A vs Option B.\n=====END=====',
  last_beat: '=====BEGIN=====\nTen seconds left. Underground or open water? Pick one now.\n=====END=====',
  hooks: '=====BEGIN=====\n1. Imagine your shadow freezing in place for five full seconds.\n2. What happens in five seconds?\n3. You are moving fast right now.\nChosen: Imagine your shadow freezing in place for five full seconds.\n=====END=====',
  script: GOOD_VO,
  cues: makeGoodCues(),
  script_audit: '=====BEGIN=====\n{"pass": true, "issues": []}\n=====END=====',
};

const BAD_FIXTURES = {
  brief: ['missing markers', '=====BEGIN=====\n## Angle\nShort\n=====END====='],
  facts: ['=====BEGIN=====\n1. Earth is fast.\n=====END=====', '=====BEGIN=====\n1. 1674 km/h just because.\n## FALSE CLAIMS TO AVOID\n- none\n=====END====='],
  fact_audit: ['=====BEGIN=====\nnot json\n=====END=====', '=====BEGIN=====\n{"pass": "yes"}\n=====END====='],
  debate: ['=====BEGIN=====\ntoo short\n=====END=====', '=====BEGIN=====\nNo question mark at all in this debate statement.\n=====END====='],
  last_beat: ['=====BEGIN=====\ntoo short\n=====END=====', '=====BEGIN=====\nEverything went back to normal after five seconds.\n=====END====='],
  hooks: ['=====BEGIN=====\n1. Only one opener\n=====END=====', '=====BEGIN=====\n1. One\n2. Two\n3. Three\nNo winner picked.\n=====END====='],
  script: [
    `=====BEGIN=====\n${GOOD_VO.replace('five full seconds', '5 full seconds').replace('=====BEGIN=====\n', '').replace('\n=====END=====', '')}\n=====END=====`,
    '=====BEGIN=====\nImagine your shadow freezing. Now you know the end.\n=====END=====',
  ],
  cues: [
    '=====BEGIN=====\n0.0-2.0 | cast: HERO | expr: EXPR.shocked | camera: dolly | seam: cut | sfx: boom\n=====END=====',
    '=====BEGIN=====\n0.0-2.0 | cast: BOB | expr: UNKNOWN | camera: dolly | seam: cut | sfx: boom\n=====END=====',
  ],
  script_audit: ['=====BEGIN=====\n{bad json}\n=====END=====', '=====BEGIN=====\n{"pass": true, "issues": [{"claim":"only"}]}\n=====END====='],
};

test('M4.1 Role validators: >=1 good and >=2 bad per role (incl <think>, EXPR.shocked, digits, closure)', () => {
  for (const role of Object.keys(GOOD_FIXTURES)) {
    const good = validateRoleOutput({ role, raw: GOOD_FIXTURES[role], repoRoot: REPO_ROOT });
    assert.equal(good.ok, true, `Expected good fixture to pass for ${role}, got: ${good.errors}`);
    for (let i = 0; i < BAD_FIXTURES[role].length; i++) {
      const bad = validateRoleOutput({ role, raw: BAD_FIXTURES[role][i], repoRoot: REPO_ROOT });
      assert.equal(bad.ok, false, `Expected bad fixture #${i} to fail for ${role}`);
    }
  }
});

test('M4.1 Security: bad token, WORKER_TOKEN on /approve, traversal slug, no .env leak', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const badAuth = await req(baseUrl, '/health', undefined, 'wrong-token', 'GET');
    assert.equal(badAuth.status, 401);

    const workerOnApprove = await req(baseUrl, '/approve', { slug: 'earth-stops-5s-v2', kind: 'script', hash8: '12345678' }, WORKER_TOKEN);
    assert.equal(workerOnApprove.status, 401);

    const traversal = await req(baseUrl, '/project/ensure', { slug: '../etc', topic: 'x', defaults: { voiceSource: 'user_upload' } });
    assert.equal(traversal.status, 400);

    const tooLong = await req(baseUrl, '/project/ensure', { slug: 'a'.repeat(31), topic: 'x', defaults: { voiceSource: 'user_upload' } });
    assert.equal(tooLong.status, 400);

    const health = await req(baseUrl, '/health', undefined, WORKER_TOKEN, 'GET');
    assert.equal(health.status, 200);
    assert.equal(JSON.stringify(health.data).includes(WORKER_TOKEN), false);
    assert.equal(JSON.stringify(health.data).includes(APPROVE_SECRET), false);
  } finally {
    server.close();
  }
});

test('M4.2 Scratch project zz-test-flow lifecycle, /approve hash8 check, cleanup, and existing project check', async () => {
  const { server, baseUrl } = await startTestServer();
  const slug = 'zz-test-flow';
  const scratchDir = path.join(REPO_ROOT, 'aitrends-2d-studio', 'projects', slug);
  try {
    // Read-only check on existing finished project
    const existing = await req(baseUrl, '/pipeline/next', { slug: 'earth-stops-5s-v2', reset: true });
    assert.equal(existing.status, 200);
    assert.equal(existing.data.ok, true);
    assert.ok(['work', 'await_human', 'done', 'stuck'].includes(existing.data.phase));

    // Create scratch project
    const ens = await req(baseUrl, '/project/ensure', {
      slug,
      topic: 'What if gravity reversed for five seconds',
      defaults: { aspect: '9:16', resolution: '1080p', fps: 45, style: 'midnight', voiceSource: 'user_upload', captions: false },
    });
    assert.equal(ens.status, 200);
    assert.equal(ens.data.ok, true);

    const n1 = await req(baseUrl, '/pipeline/next', { slug, reset: true });
    assert.equal(n1.status, 200);
    assert.equal(n1.data.stage, 'facts');
    assert.equal(n1.data.phase, 'work');

    // Commit all 9 roles
    for (const role of ['brief', 'facts', 'fact_audit', 'debate', 'last_beat', 'hooks', 'script', 'cues', 'script_audit']) {
      const c = await req(baseUrl, '/agent/commit', { role, slug, attempt: 1, raw: GOOD_FIXTURES[role] });
      assert.equal(c.status, 200, `commit failed for ${role}: ${JSON.stringify(c.data)}`);
      assert.equal(c.data.ok, true, `commit not ok for ${role}: ${JSON.stringify(c.data)}`);
    }

    // Assemble VO_SCRIPT.md
    const asm = await req(baseUrl, '/script/assemble', { slug });
    assert.equal(asm.status, 200);
    assert.equal(asm.data.ok, true);
    assert.ok(asm.data.hash8);

    // Check script stage reaches await_human with hash8
    const n2 = await req(baseUrl, '/pipeline/next', { slug });
    assert.equal(n2.status, 200);
    assert.equal(n2.data.stage, 'script');
    assert.equal(n2.data.phase, 'await_human');
    assert.equal(n2.data.kind, 'script');
    assert.equal(n2.data.hash8, asm.data.hash8);

    // Wrong hash8 -> 409
    const badHash = await req(baseUrl, '/approve', { slug, kind: 'script', hash8: 'deadbeef' }, APPROVE_SECRET);
    assert.equal(badHash.status, 409);

    // Valid approve -> 200
    const goodApp = await req(baseUrl, '/approve', { slug, kind: 'script', hash8: n2.data.hash8 }, APPROVE_SECRET);
    assert.equal(goodApp.status, 200);
    assert.equal(goodApp.data.ok, true);

    // Stage advances past script -> voice
    const n3 = await req(baseUrl, '/pipeline/next', { slug });
    assert.equal(n3.status, 200);
    assert.equal(n3.data.stage, 'voice');
  } finally {
    if (fs.existsSync(scratchDir)) {
      fs.rmSync(scratchDir, { recursive: true, force: true });
    }
    server.close();
  }
});

test('New-project case: /pipeline/next and /pipeline/status for valid nonexistent slug', async () => {
  const { server, baseUrl } = await startTestServer();
  const missingSlug = 'zz-nonexistent-1206';
  const missingDir = path.join(REPO_ROOT, 'aitrends-2d-studio', 'projects', missingSlug);
  try {
    assert.equal(fs.existsSync(missingDir), false);

    const n = await req(baseUrl, '/pipeline/next', { slug: missingSlug });
    assert.equal(n.status, 200);
    assert.deepEqual(n.data, {
      ok: true,
      slug: missingSlug,
      stage: 'intake',
      blocked_by: 'project folder missing',
      instructions: 'Create the project with /project/ensure.',
      required_skills: [],
      phase: 'work',
      kind: null,
      hash8: null,
    });

    const st = await req(baseUrl, '/pipeline/status', { slug: missingSlug });
    assert.equal(st.status, 200);
    assert.equal(st.data.ok, true);
    assert.equal(st.data.slug, missingSlug);
    assert.equal(st.data.summary, 'Project folder not created yet');

    // Invalid slug still returns 400
    const bad = await req(baseUrl, '/pipeline/next', { slug: '../bad' });
    assert.equal(bad.status, 400);

    // Ensure no folder was created
    assert.equal(fs.existsSync(missingDir), false);
  } finally {
    server.close();
  }
});

test('STEP 0: /agent/commit route field for writers (next/retry/fail) and audits (next/redo/giveup/retry/fail)', async () => {
  const { server, baseUrl } = await startTestServer();
  const slug = 'zz-test-route';
  const scratchDir = path.join(REPO_ROOT, 'aitrends-2d-studio', 'projects', slug);
  try {
    await req(baseUrl, '/project/ensure', {
      slug,
      topic: 'Route field test',
      defaults: { aspect: '9:16', resolution: '1080p', fps: 45, style: 'midnight', voiceSource: 'user_upload', captions: false },
    });
    await req(baseUrl, '/pipeline/next', { slug, reset: true });

    // Writer: pass -> next, bad attempt 1 -> retry, bad attempt 3 -> fail
    const ctx1 = await req(baseUrl, '/agent/context', { role: 'brief', slug });
    assert.equal(ctx1.status, 200);
    assert.equal(ctx1.data.attempt, 1);

    const ctx2 = await req(baseUrl, '/agent/context', { role: 'brief', slug, attempt: 2 });
    assert.equal(ctx2.status, 200);
    assert.equal(ctx2.data.attempt, 2);

    const wNext = await req(baseUrl, '/agent/commit', { role: 'brief', slug, attempt: 1, raw: GOOD_FIXTURES.brief });
    assert.equal(wNext.data.route, 'next');

    const wRetry = await req(baseUrl, '/agent/commit', { role: 'brief', slug, attempt: 1, raw: 'bad' });
    assert.equal(wRetry.data.route, 'retry');

    const wFail = await req(baseUrl, '/agent/commit', { role: 'brief', slug, attempt: 3, raw: 'bad' });
    assert.equal(wFail.data.route, 'fail');

    // Audit: bad JSON attempt 1 -> retry, attempt 3 -> fail
    const aRetry = await req(baseUrl, '/agent/commit', { role: 'fact_audit', slug, attempt: 1, raw: 'bad' });
    assert.equal(aRetry.data.route, 'retry');

    const aFail = await req(baseUrl, '/agent/commit', { role: 'fact_audit', slug, attempt: 3, raw: 'bad' });
    assert.equal(aFail.data.route, 'fail');

    // Audit: pass=false round 1 -> redo, round 2 -> giveup, pass=true -> next
    const failAudit = '=====BEGIN=====\n{"pass": false, "issues": [{"claim": "x", "problem": "y", "fix": "z"}]}\n=====END=====';
    const aRedo = await req(baseUrl, '/agent/commit', { role: 'fact_audit', slug, attempt: 1, raw: failAudit });
    assert.equal(aRedo.data.route, 'redo');

    const aGiveup = await req(baseUrl, '/agent/commit', { role: 'fact_audit', slug, attempt: 1, raw: failAudit });
    assert.equal(aGiveup.data.route, 'giveup');

    const aNext = await req(baseUrl, '/agent/commit', { role: 'fact_audit', slug, attempt: 1, raw: GOOD_FIXTURES.fact_audit });
    assert.equal(aNext.data.route, 'next');
  } finally {
    if (fs.existsSync(scratchDir)) fs.rmSync(scratchDir, { recursive: true, force: true });
    server.close();
  }
});

test('Worker render-bridge routes: /project/stage-files, /project/upload, /project/file', async () => {
  const { server, baseUrl } = await startTestServer();
  const slug = 'zz-test-bridge';
  const scratchDir = path.join(REPO_ROOT, 'aitrends-2d-studio', 'projects', slug);
  try {
    // 1. /project/stage-files creates project and writes allowlisted files
    const sf = await req(baseUrl, '/project/stage-files', {
      slug,
      topic: 'Bridge test',
      files: [
        { relPath: 'story/shots.json', content: JSON.stringify({ title: 'Bridge test', duration: 2.0, shots: [] }) },
        { relPath: 'scenes/shots/01_hook.js', content: 'export const ok = true;\n' },
      ],
    });
    assert.equal(sf.status, 200);
    assert.equal(sf.data.ok, true);
    assert.equal(sf.data.written.length, 2);

    // Rejects disallowed relPath
    const badPath = await req(baseUrl, '/project/stage-files', {
      slug,
      files: [{ relPath: 'approvals.json', content: '{}' }],
    });
    assert.equal(badPath.status, 400);

    // 2. /project/upload accepts audio bytes and rejects non-audio extensions
    const badExt = await fetch(`${baseUrl}/project/upload?slug=${slug}&name=bad.txt`, {
      method: 'POST',
      headers: { 'x-worker-token': WORKER_TOKEN, 'Content-Type': 'application/octet-stream' },
      body: Buffer.from('hello'),
    });
    assert.equal(badExt.status, 400);

    const up = await fetch(`${baseUrl}/project/upload?slug=${slug}&name=vo.mp3`, {
      method: 'POST',
      headers: { 'x-worker-token': WORKER_TOKEN, 'Content-Type': 'audio/mpeg' },
      body: Buffer.from('ID3FAKEAUDIO'),
    });
    assert.equal(up.status, 200);
    const upJson = await up.json();
    assert.equal(upJson.path, 'input/voiceover.mp3');

    // 3. /project/file streams binary mp4
    fs.writeFileSync(path.join(scratchDir, 'out', 'final.mp4'), Buffer.from('FAKE_MP4_BYTES'));
    const fRes = await fetch(`${baseUrl}/project/file`, {
      method: 'POST',
      headers: { 'x-worker-token': WORKER_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, what: 'video' }),
    });
    assert.equal(fRes.status, 200);
    assert.equal(fRes.headers.get('content-type'), 'video/mp4');
    const buf = Buffer.from(await fRes.arrayBuffer());
    assert.equal(buf.toString(), 'FAKE_MP4_BYTES');
  } finally {
    if (fs.existsSync(scratchDir)) fs.rmSync(scratchDir, { recursive: true, force: true });
    server.close();
  }
});
