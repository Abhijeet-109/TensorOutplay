import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const REPO_ROOT = process.cwd();
const envTxt = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
const N8N_URL = envTxt.match(/^\s*N8N_URL\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
const N8N_API_KEY = envTxt.match(/^\s*N8N_API_KEY\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '');

const PROD_ID = 'xyrLfK3KH9ZYGZY4';
const INBOX_ID = '5wPZwjKnP26j0rfO';
const ERROR_WF_ID = 'og21jKRAP0a58Dcl';
const TAG_ID_FALLBACK_NAME = 'yt-flow';

const WORKER_TOKEN_CRED = { id: 'UyP7AYtvie7SEDIW', name: 'Worker Token' };
const TELEGRAM_CRED     = { id: 'nQxyPJn2AZB39aOa', name: 'Telegram Bot' };
const OPENAI_CRED       = { id: '7HDExLBhcLCf0j1U', name: 'OpenAI account' };
const GEMINI_CRED       = { id: 'klm4qXa7bA47kDBK', name: 'Google Gemini(PaLM) Api account' };
const GROQ_CRED         = { id: 'tpHanM6HPmorBofN', name: 'Groq account' };

const OLD_WORKFLOW_IDS = [
  'NySJ0pIZPDHUH08m', // Brief
  'zBL0hldkLFpOcKlr', // Facts
  'ZtGi1avKIUaFGtgm', // Fact Audit
  '8kkqCPavau65BoOX', // Debate
  'yJZk0PCG5vTLtHJE', // Last Beat
  'ie3Jar2XhjAocvsL', // Hooks
  'TzYPg6PQV7nzCbaE', // Script
  'KbqTRzXhOSd9W6Ti', // Cues
  'TUHq27zxRUd9u5wv', // Script Audit
  'Yj4SsrRdei2jPkB7', // YT - Tick
];

async function api(method, p, body) {
  const r = await fetch(`${N8N_URL}/api/v1${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-N8N-API-KEY': N8N_API_KEY },
    body: body ? JSON.stringify(body) : undefined,
  });
  const txt = await r.text();
  return { ok: r.ok, status: r.status, text: txt, data: (() => { try { return JSON.parse(txt); } catch { return null; } })() };
}

function roleTitle(role) {
  return role.split('_').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
}

function httpWorkerNode(id, name, pos, route, bodyExpr) {
  return {
    id,
    name,
    type: 'n8n-nodes-base.httpRequest',
    typeVersion: 4.2,
    position: pos,
    credentials: { httpHeaderAuth: WORKER_TOKEN_CRED },
    parameters: {
      method: 'POST',
      url: `http://host.docker.internal:8787${route}`,
      authentication: 'genericCredentialType',
      genericAuthType: 'httpHeaderAuth',
      sendBody: true,
      specifyBody: 'json',
      jsonBody: bodyExpr,
      options: {},
    },
  };
}

function telegramSendNode(id, name, pos, chatIdExpr, textExpr, extra = {}) {
  return {
    id,
    name,
    type: 'n8n-nodes-base.telegram',
    typeVersion: 1.2,
    position: pos,
    credentials: { telegramApi: TELEGRAM_CRED },
    parameters: {
      resource: 'message',
      operation: 'sendMessage',
      chatId: chatIdExpr,
      text: textExpr,
      additionalFields: {},
      ...extra,
    },
  };
}

function maxTokensFor(role) {
  if (role === 'cues') return 6000;
  if (role === 'facts') return 3000;
  return 2000;
}

function modelNodeFor(role, pos) {
  const label = roleTitle(role);
  const name = `Model ${label}`;
  const id = `pr-m-${role}`;
  const maxTokens = maxTokensFor(role);

  if (role === 'facts' || role === 'cues') {
    return {
      id,
      name,
      type: '@n8n/n8n-nodes-langchain.lmChatGoogleGemini',
      typeVersion: 1.2,
      position: pos,
      credentials: { googlePalmApi: GEMINI_CRED },
      parameters: {
        options: { temperature: 0.4, maxOutputTokens: maxTokens },
      },
    };
  }
  if (role === 'fact_audit' || role === 'script_audit') {
    return {
      id,
      name,
      type: '@n8n/n8n-nodes-langchain.lmChatGroq',
      typeVersion: 1,
      position: pos,
      credentials: { groqApi: GROQ_CRED },
      parameters: {
        options: { temperature: 0.1, maxTokensToSample: maxTokens },
      },
    };
  }
  // brief, debate, last_beat, hooks, script -> OpenAI (NEVER set temperature)
  return {
    id,
    name,
    type: '@n8n/n8n-nodes-langchain.lmChatOpenAi',
    typeVersion: 1.3,
    position: pos,
    credentials: { openAiApi: OPENAI_CRED },
    parameters: {
      options: { maxTokens, timeout: 90000, maxRetries: 1 },
    },
  };
}

function buildProductionV2() {
  const nodes = [];
  const conns = {};
  const link = (from, to, out = 0, type = 'main') => {
    conns[from] ??= {};
    conns[from][type] ??= [];
    while (conns[from][type].length <= out) conns[from][type].push([]);
    conns[from][type][out].push({ node: to, type, index: 0 });
  };

  // Control block (left-to-right)
  nodes.push(
    {
      id: 'sticky-ctrl', name: 'Lane Control', type: 'n8n-nodes-base.stickyNote', typeVersion: 1,
      position: [-360, 0],
      parameters: { content: '## CONTROL & HUMAN GATE\nIntake, Router, Preview & Notifications', width: 300, height: 160 },
    },
    {
      id: 'pr-start', name: 'Start', type: 'n8n-nodes-base.executeWorkflowTrigger', typeVersion: 1.1,
      position: [0, 0], parameters: { inputSource: 'passthrough' },
    },
    httpWorkerNode('pr-next', 'Next Stage', [260, 0], '/pipeline/next',
      "={{ JSON.stringify({ slug: $json.slug, reset: $prevNode.name === 'Start' }) }}"),
    {
      id: 'pr-route', name: 'Route', type: 'n8n-nodes-base.switch', typeVersion: 3.2,
      position: [520, 0],
      parameters: {
        rules: {
          values: [
            { conditions: { conditions: [{ leftValue: '={{ $json.phase }}', rightValue: 'stuck', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'stuck' },
            { conditions: { conditions: [{ leftValue: '={{ $json.stage }}', rightValue: 'intake', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'intake' },
            { conditions: { conditions: [{ leftValue: '={{ $json.stage }}', rightValue: 'facts', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'facts' },
            { conditions: { conditions: [{ leftValue: '={{ $json.stage + ":" + $json.phase }}', rightValue: 'script:work', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'script-work' },
            { conditions: { conditions: [{ leftValue: '={{ $json.stage + ":" + $json.phase }}', rightValue: 'script:await_human', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'script-wait' },
            { conditions: { conditions: [{ leftValue: '={{ $json.phase }}', rightValue: 'done', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'done' },
          ],
        },
        options: { fallbackOutput: 'extra' },
      },
    },
    telegramSendNode('pr-notify-prob', 'Notify Problem', [780, 0],
      "={{ $('Start').first().json.chatId }}",
      "={{ 'Pipeline paused (' + $('Next Stage').first().json.phase + ') at stage ' + $('Next Stage').first().json.stage + ': ' + ($('Next Stage').first().json.blocked_by || 'stuck') }}"),
    httpWorkerNode('pr-ensure', 'Ensure Project', [780, 130], '/project/ensure',
      "={{ JSON.stringify({ slug: $('Next Stage').first().json.slug, topic: $('Start').first().json.topic || $('Next Stage').first().json.slug, defaults: $('Start').first().json.defaults || { aspect: '9:16', resolution: '1080p', fps: 45, style: 'midnight', voiceSource: 'user_upload', captions: false } }) }}"),
    httpWorkerNode('pr-preview', 'Preview Script', [780, 390], '/project/preview',
      "={{ JSON.stringify({ what: 'script', slug: $('Next Stage').first().json.slug }) }}"),
    telegramSendNode('pr-notify-done', 'Notify Done', [780, 520],
      "={{ $('Start').first().json.chatId }}",
      "={{ 'Project ' + $('Next Stage').first().json.slug + ' is DONE!' }}"),
    telegramSendNode('pr-notify-p2', 'Notify Phase 2', [780, 700],
      "={{ $('Start').first().json.chatId }}",
      "={{ 'Script approved. Next stage: ' + $('Next Stage').first().json.stage + ' (built in Phase 2)' }}"),
    telegramSendNode('pr-send-script', 'Send Script', [1040, 390],
      "={{ $('Start').first().json.chatId }}", "={{ $json.text }}",
      {
        replyMarkup: 'inlineKeyboard',
        inlineKeyboard: {
          rows: [{
            row: {
              buttons: [
                { text: 'Approve', additionalFields: { callback_data: "={{ 'ap:' + $('Next Stage').first().json.slug + ':script:' + $json.hash8 }}" } },
                { text: 'Changes', additionalFields: { callback_data: "={{ 'rq:' + $('Next Stage').first().json.slug + ':script' }}" } },
              ],
            },
          }],
        },
      })
  );

  link('Start', 'Next Stage');
  link('Next Stage', 'Route');
  link('Route', 'Notify Problem', 0);
  link('Route', 'Ensure Project', 1);
  link('Route', 'Ctx Brief', 2);
  link('Route', 'Ctx Hooks', 3);
  link('Route', 'Preview Script', 4);
  link('Route', 'Notify Done', 5);
  link('Route', 'Notify Phase 2', 6);
  link('Ensure Project', 'Next Stage');
  link('Preview Script', 'Send Script');

  const roleOrder = [
    { role: 'brief',        lane: 'FACTS',  provider: 'OpenAI', nextNode: 'Ctx Facts',       redoNode: null },
    { role: 'facts',        lane: 'FACTS',  provider: 'Gemini', nextNode: 'Ctx Fact Audit',  redoNode: null },
    { role: 'fact_audit',   lane: 'FACTS',  provider: 'Groq',   nextNode: 'Ctx Debate',      redoNode: 'Ctx Facts' },
    { role: 'debate',       lane: 'FACTS',  provider: 'OpenAI', nextNode: 'Ctx Last Beat',   redoNode: null },
    { role: 'last_beat',    lane: 'FACTS',  provider: 'OpenAI', nextNode: 'Next Stage',      redoNode: null },
    { role: 'hooks',        lane: 'SCRIPT', provider: 'OpenAI', nextNode: 'Ctx Script',      redoNode: null },
    { role: 'script',       lane: 'SCRIPT', provider: 'OpenAI', nextNode: 'Ctx Cues',        redoNode: null },
    { role: 'cues',         lane: 'SCRIPT', provider: 'Gemini', nextNode: 'Assemble Script', redoNode: null },
    { role: 'script_audit', lane: 'SCRIPT', provider: 'Groq',   nextNode: 'Next Stage',      redoNode: 'Ctx Script' },
  ];

  roleOrder.forEach((item, i) => {
    const rowY = 900 + i * 480;
    const N = roleTitle(item.role);
    const ctxName = `Ctx ${N}`;
    const agentName = `Agent ${N}`;
    const commitName = `Commit ${N}`;
    const routeName = `Route ${N}`;
    const failName = `Fail ${N}`;
    const modelName = `Model ${N}`;

    nodes.push({
      id: `sticky-${item.role}`, name: `Lane ${N}`, type: 'n8n-nodes-base.stickyNote', typeVersion: 1,
      position: [-360, rowY],
      parameters: { content: `## ${item.lane} - ${N}\nmodel: ${item.provider}`, width: 300, height: 160 },
    });

    nodes.push(
      httpWorkerNode(`pr-ctx-${item.role}`, ctxName, [0, rowY], '/agent/context',
        `={{ JSON.stringify({ role: "${item.role}", slug: $('Next Stage').first().json.slug, attempt: $json.nextAttempt ?? 1, issues: $json.errors ?? $json.issues ?? [] }) }}`),
      {
        id: `pr-ag-${item.role}`, name: agentName, type: '@n8n/n8n-nodes-langchain.agent', typeVersion: 3.1,
        position: [260, rowY],
        parameters: {
          promptType: 'define',
          text: '={{ $json.user }}',
          needsFallback: false,
          options: { systemMessage: '={{ $json.system }}' },
        },
      },
      httpWorkerNode(`pr-com-${item.role}`, commitName, [520, rowY], '/agent/commit',
        `={{ JSON.stringify({ role: "${item.role}", slug: $('Next Stage').first().json.slug, attempt: $('${ctxName}').first().json.attempt ?? 1, raw: $json.output ?? '' }) }}`)
    );

    const isAudit = item.role === 'fact_audit' || item.role === 'script_audit';
    const switchRules = isAudit
      ? [
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'next', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'next' },
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'redo', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'redo' },
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'retry', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'retry' },
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'giveup', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'giveup' },
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'fail', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'fail' },
        ]
      : [
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'next', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'next' },
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'retry', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'retry' },
          { conditions: { conditions: [{ leftValue: '={{ $json.route }}', rightValue: 'fail', operator: { type: 'string', operation: 'equals' } }], combinator: 'and' }, renameOutput: true, outputKey: 'fail' },
        ];

    nodes.push(
      {
        id: `pr-rt-${item.role}`, name: routeName, type: 'n8n-nodes-base.switch', typeVersion: 3.2,
        position: [780, rowY], parameters: { rules: { values: switchRules }, options: {} },
      },
      {
        id: `pr-fl-${item.role}`, name: failName, type: 'n8n-nodes-base.stopAndError', typeVersion: 1,
        position: [780, rowY + 190],
        parameters: {
          errorType: 'errorMessage',
          errorMessage: `={{ '${N} failed: ' + (($json.errors||[]).join('; ') || $json.route || 'unknown') }}`,
        },
      },
      modelNodeFor(item.role, [260, rowY + 240])
    );

    link(ctxName, agentName);
    link(agentName, commitName);
    link(commitName, routeName);
    link(modelName, agentName, 0, 'ai_languageModel');

    if (isAudit) {
      link(routeName, item.nextNode, 0);
      link(routeName, item.redoNode, 1);
      link(routeName, ctxName, 2);
      link(routeName, failName, 3);
      link(routeName, failName, 4);
    } else {
      link(routeName, item.nextNode, 0);
      link(routeName, ctxName, 1);
      link(routeName, failName, 2);
    }
  });

  // Assemble Script on cues row (i = 7 -> rowY = 900 + 7*480 = 4260), x = 1040
  const cuesRowY = 900 + 7 * 480;
  nodes.push(
    httpWorkerNode('pr-assemble', 'Assemble Script', [1040, cuesRowY], '/script/assemble',
      "={{ JSON.stringify({ slug: $('Next Stage').first().json.slug }) }}")
  );
  link('Assemble Script', 'Ctx Script Audit');

  return {
    name: 'YT - Production',
    nodes,
    connections: conns,
    settings: { executionOrder: 'v1', timezone: 'Asia/Kolkata', errorWorkflow: ERROR_WF_ID },
  };
}

function verifyWorkflow(wf) {
  const byName = new Map(wf.nodes.map((n) => [n.name, n]));
  const nonSticky = wf.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote');
  const stickies = wf.nodes.filter((n) => n.type === 'n8n-nodes-base.stickyNote');

  // 1. Unique node names
  assert.equal(byName.size, wf.nodes.length, 'Duplicate node names detected');

  // 2. Every connection target exists & no Route -> Notify Problem except main Route stuck (output 0)
  for (const [src, types] of Object.entries(wf.connections || {})) {
    assert.ok(byName.has(src), `Unknown source node: ${src}`);
    for (const [ctype, branches] of Object.entries(types)) {
      branches.forEach((branch, outIdx) => {
        for (const edge of branch || []) {
          assert.ok(byName.has(edge.node), `Missing target ${edge.node} from ${src}`);
          if (src.startsWith('Route ') && edge.node === 'Notify Problem') {
            throw new Error(`Cluster route ${src} must not connect to Notify Problem`);
          }
          if (src === 'Route' && edge.node === 'Notify Problem' && outIdx !== 0) {
            throw new Error(`Main Route connected to Notify Problem on output ${outIdx} != 0 (stuck)`);
          }
        }
      });
    }
  }

  // 3. Every Agent has exactly 1 ai_languageModel connection & needsFallback=false
  const agents = wf.nodes.filter((n) => n.type === '@n8n/n8n-nodes-langchain.agent');
  assert.equal(agents.length, 9, `Expected 9 agents, got ${agents.length}`);
  const aiCount = new Map();
  for (const [src, types] of Object.entries(wf.connections || {})) {
    for (const branch of types.ai_languageModel || []) {
      for (const edge of branch || []) {
        aiCount.set(edge.node, (aiCount.get(edge.node) || 0) + 1);
      }
    }
  }
  for (const ag of agents) {
    assert.equal(ag.parameters.needsFallback, false, `${ag.name} must have needsFallback=false`);
    assert.equal(aiCount.get(ag.name), 1, `${ag.name} must have exactly 1 ai_languageModel connection`);
  }

  // 4. Within each cluster every forward edge Ctx->Agent->Commit->Route has target.x > source.x
  for (const ag of agents) {
    const label = ag.name.replace(/^Agent /, '');
    const seq = [`Ctx ${label}`, `Agent ${label}`, `Commit ${label}`, `Route ${label}`];
    for (let k = 0; k < seq.length - 1; k++) {
      assert.ok(byName.get(seq[k + 1]).position[0] > byName.get(seq[k]).position[0], `Not L->R: ${seq[k]} -> ${seq[k + 1]}`);
    }
  }

  // 5. No two nodes closer than 200px horizontally on same row or overlapping, no sticky overlaps a node
  for (let a = 0; a < nonSticky.length; a++) {
    for (let b = a + 1; b < nonSticky.length; b++) {
      const na = nonSticky[a], nb = nonSticky[b];
      const dx = Math.abs(na.position[0] - nb.position[0]);
      const dy = Math.abs(na.position[1] - nb.position[1]);
      if (dy < 80 && dx < 200) {
        throw new Error(`Horizontal overlap/too close: ${na.name} (${na.position}) & ${nb.name} (${nb.position})`);
      }
      if (dx === 0 && dy === 0) {
        throw new Error(`Exact overlap: ${na.name} & ${nb.name}`);
      }
    }
  }
  for (const st of stickies) {
    const [sx, sy] = st.position;
    const sw = st.parameters.width, sh = st.parameters.height;
    for (const nd of nonSticky) {
      const [nx, ny] = nd.position;
      if (nx < sx + sw && nx + 180 > sx && ny < sy + sh && ny + 100 > sy) {
        throw new Error(`Sticky ${st.name} overlaps node ${nd.name}`);
      }
    }
  }

  // 6. Reachability
  const visited = new Set(['Start']);
  const queue = ['Start'];
  const revAi = new Map();
  for (const [src, types] of Object.entries(wf.connections || {})) {
    for (const branch of types.ai_languageModel || []) {
      for (const edge of branch || []) {
        revAi.set(edge.node, [...(revAi.get(edge.node) || []), src]);
      }
    }
  }
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const branch of wf.connections?.[cur]?.main || []) {
      for (const edge of branch || []) {
        if (!visited.has(edge.node)) { visited.add(edge.node); queue.push(edge.node); }
      }
    }
    for (const m of revAi.get(cur) || []) {
      if (!visited.has(m)) { visited.add(m); queue.push(m); }
    }
  }
  const unreach = nonSticky.filter((n) => !visited.has(n.name)).map((n) => n.name);
  assert.deepEqual(unreach, [], `Unreachable nodes: ${unreach.join(', ')}`);
}

async function main() {
  const wf = buildProductionV2();
  const putRes = await api('PUT', `/workflows/${PROD_ID}`, wf);
  if (!putRes.ok) throw new Error(`PUT ${PROD_ID} failed: ${putRes.status} ${putRes.text}`);

  const live = (await api('GET', `/workflows/${PROD_ID}`)).data;
  verifyWorkflow(live);

  // Credentials report
  const credReport = [];
  for (const n of live.nodes) {
    if (n.type === 'n8n-nodes-base.httpRequest' || n.type === 'n8n-nodes-base.telegram' || n.type.startsWith('@n8n/n8n-nodes-langchain.lmChat')) {
      credReport.push(`${n.name} (${n.type}) => ${JSON.stringify(n.credentials || {})}`);
    }
  }
  console.log('=== VERIFY PASSED ===');
  console.log(`Total nodes: ${live.nodes.length} (nonSticky=${live.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote').length})`);
  console.log('Credentials:\n' + credReport.join('\n'));

  // Export yt_production.json (secret-free)
  fs.writeFileSync(path.join(REPO_ROOT, 'n8n_flow', 'workflows', 'yt_production.json'), JSON.stringify(live, null, 2), 'utf8');

  // Step 8: Publish YT - Production -> update YT - Inbox -> publish YT - Inbox
  const pubProd = await api('POST', `/workflows/${PROD_ID}/activate`);
  console.log('Publish YT - Production:', pubProd.ok, pubProd.status, pubProd.data?.active, pubProd.ok ? '' : pubProd.text);
  if (!pubProd.ok) {
    console.log('Skipping steps 8 and 9 because YT - Production could not be published.');
    return;
  }

  const inbox = (await api('GET', `/workflows/${INBOX_ID}`)).data;
  const runTick = inbox.nodes.find((n) => n.name === 'Run Tick');
  runTick.parameters.workflowId = { __rl: true, value: PROD_ID, mode: 'id' };
  runTick.parameters.options = { ...(runTick.parameters.options || {}), waitForSubWorkflow: false };
  const putInbox = await api('PUT', `/workflows/${INBOX_ID}`, {
    name: inbox.name, nodes: inbox.nodes, connections: inbox.connections, settings: inbox.settings,
  });
  if (!putInbox.ok) throw new Error(`PUT Inbox failed: ${putInbox.status} ${putInbox.text}`);

  const pubInbox = await api('POST', `/workflows/${INBOX_ID}/activate`);
  console.log('Publish YT - Inbox:', pubInbox.ok, pubInbox.status, pubInbox.data?.active, pubInbox.ok ? '' : pubInbox.text);
  if (!pubInbox.ok) return;

  const inboxLive = (await api('GET', `/workflows/${INBOX_ID}`)).data;
  fs.writeFileSync(path.join(REPO_ROOT, 'n8n_flow', 'workflows', 'yt_inbox.json'), JSON.stringify(inboxLive, null, 2), 'utf8');

  // Step 9: Unpublish and archive old 9 agents + YT - Tick
  for (const oldId of OLD_WORKFLOW_IDS) {
    const deact = await api('POST', `/workflows/${oldId}/deactivate`);
    const arch = await api('POST', `/workflows/${oldId}/archive`);
    console.log(`Old ${oldId}: deactivate=${deact.status}, archive=${arch.status}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
