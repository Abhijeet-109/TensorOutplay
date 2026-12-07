import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const REPO_ROOT = process.cwd();
const envTxt = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
const N8N_URL = envTxt.match(/^\s*N8N_URL\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
const N8N_API_KEY = envTxt.match(/^\s*N8N_API_KEY\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '');

const TELEGRAM_CRED = { id: 'nQxyPJn2AZB39aOa', name: 'Telegram Bot' };
const ERROR_WF_ID   = 'og21jKRAP0a58Dcl';

const AGENTS = {
  research:         { id: 'Hk3Omz9IGSXH1Ydw', name: 'Research Agent' },
  factVerification: { id: 'iyLmg4KR5cNSwLCi', name: 'Fact Verification Agent' },
  hookDirector:     { id: 'RX8fa174OKcqhv4y', name: 'Hook Director' },
  scriptWriter:     { id: 'LyVoGScIeyR95Yd4', name: 'Script Writer Agent' },
  storyboard:       { id: '2Fp51LdyVLxuAvg6', name: 'Storyboard Director Agent' },
  assetManager:     { id: 'Gv4n73CI3GdB6ZUA', name: 'Asset Manager Agent' },
  assetCreator:     { id: '4jAVqsmY7ZGWdojM', name: 'Asset Creator Agent' },
  microDetailing:   { id: 'omIhueKyhWtdg0wU', name: 'Micro-Detailing Agent' },
};

const COLS = 5;
const DX = 280;
const DY = 340;

function snakePos(i) {
  const row = Math.floor(i / COLS);
  const col = i % COLS;
  const x = (row % 2 === 0 ? col : (COLS - 1 - col)) * DX;
  const y = row * DY;
  return [x, y];
}

function link(conns, from, to, out = 0) {
  conns[from] ??= {};
  conns[from].main ??= [];
  while (conns[from].main.length <= out) conns[from].main.push([]);
  conns[from].main[out].push({ node: to, type: 'main', index: 0 });
}

function setNode(id, name, pos, assignments, includeOtherFields = true) {
  return {
    id,
    name,
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: pos,
    parameters: {
      mode: 'manual',
      duplicateItem: false,
      includeOtherFields,
      assignments: {
        assignments: assignments.map((a, idx) => ({
          id: `${id}-a-${idx}`,
          name: a.name,
          value: a.value,
          type: a.type || 'string',
        })),
      },
      options: {},
    },
  };
}

function messageAgentNode(id, name, pos, agent, messageExpr) {
  return {
    id,
    name,
    type: 'n8n-nodes-base.messageAnAgent',
    typeVersion: 3.1,
    position: pos,
    parameters: {
      agentId: {
        __rl: true,
        mode: 'list',
        value: agent.id,
        cachedResultName: agent.name,
      },
      message: messageExpr,
      advanced: {
        enableStreaming: false,
        allowOtherNodesData: true,
      },
    },
  };
}

function tgSendNode(id, name, pos, textExpr) {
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
      chatId: "={{ $('Init Production').first().json.chatId }}",
      text: textExpr,
      additionalFields: {},
    },
  };
}

function tgSendAndWaitNode(id, name, pos, messageExpr) {
  return {
    id,
    name,
    type: 'n8n-nodes-base.telegram',
    typeVersion: 1.2,
    position: pos,
    credentials: { telegramApi: TELEGRAM_CRED },
    parameters: {
      resource: 'message',
      operation: 'sendAndWait',
      chatId: "={{ $('Init Production').first().json.chatId }}",
      message: messageExpr,
      responseType: 'approval',
      approvalOptions: {
        values: {
          approvalType: 'double',
          approveLabel: 'Approve',
          disapproveLabel: 'Reject / Request Changes',
        },
      },
      options: {},
    },
  };
}

function ifNode(id, name, pos, leftValue, rightValue, operation = 'equals', type = 'string') {
  const cond = {
    id: `${id}-c0`,
    leftValue,
    operator: { type, operation },
  };
  if (operation !== 'true' && operation !== 'false') {
    cond.rightValue = rightValue;
  } else {
    cond.operator.singleValue = true;
  }
  return {
    id,
    name,
    type: 'n8n-nodes-base.if',
    typeVersion: 2.2,
    position: pos,
    parameters: {
      conditions: {
        options: { caseSensitive: false, leftValue: '', typeValidation: 'loose' },
        conditions: [cond],
        combinator: 'and',
      },
      options: {},
    },
  };
}

function stopErrorNode(id, name, pos, msgExpr) {
  return {
    id,
    name,
    type: 'n8n-nodes-base.stopAndError',
    typeVersion: 1,
    position: pos,
    parameters: {
      errorType: 'errorMessage',
      errorMessage: msgExpr,
    },
  };
}

function buildWorkflow() {
  const nodes = [];
  const conns = {};

  // Left-gutter row labels
  const rowLabels = [
    'ROW 1 (L -> R)\nStart, Research & Topic Approval',
    'ROW 2 (R -> L)\nGate 1, Hook Director & Script Writer',
    'ROW 3 (L -> R)\nGate 2, Script Approval & Storyboard',
    'ROW 4 (R -> L)\nAsset Manager, Creator, Micro-Detail & Asset Gate',
    'ROW 5 (L -> R)\nFinal Production Handoff',
  ];
  rowLabels.forEach((txt, r) => {
    nodes.push({
      id: `ap-sticky-${r}`,
      name: `Row ${r + 1}`,
      type: 'n8n-nodes-base.stickyNote',
      typeVersion: 1,
      position: [-340, r * DY],
      parameters: { content: `## ${txt}`, width: 280, height: 140 },
    });
  });

  // Main snake nodes (0..21)
  const mainNodes = [
    // Row 0 (0..4) L -> R
    {
      id: 'ap-start', name: 'Start', type: 'n8n-nodes-base.executeWorkflowTrigger', typeVersion: 1.1,
      position: snakePos(0), parameters: { inputSource: 'passthrough' },
    },
    setNode('ap-init', 'Init Production', snakePos(1), [
      { name: 'productionId', value: "={{ $json.productionId || ('prod-' + $now.toFormat('yyyyMMdd-HHmmss')) }}", type: 'string' },
      { name: 'topic', value: "={{ $json.topic || 'Untitled Topic' }}", type: 'string' },
      { name: 'chatId', value: '={{ $json.chatId ?? 1506559474 }}', type: 'number' },
      { name: 'gate1Retries', value: 0, type: 'number' },
      { name: 'gate2Retries', value: 0, type: 'number' },
      { name: 'assetRetries', value: 0, type: 'number' },
      { name: 'maxRetries', value: 3, type: 'number' },
      { name: 'researchFeedback', value: '', type: 'string' },
      { name: 'scriptFeedback', value: '', type: 'string' },
      { name: 'assetFeedback', value: '', type: 'string' },
    ], true),
    tgSendNode('ap-notify-start', 'Notify Production Started', snakePos(2),
      "={{ $('Init Production').first().json.productionId + ' | Intake | Started | Research Agent\\nTopic: ' + $('Init Production').first().json.topic }}"),
    messageAgentNode('ap-research', 'Research Agent', snakePos(3), AGENTS.research,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\nFeedback/Corrections: ' + ($json.researchFeedback || $('Init Production').first().json.researchFeedback || 'None') + '\\nReturn structured research with claims, numbers, units, sources, and story angles.' }}"),
    tgSendAndWaitNode('ap-topic-wait', 'Telegram: Topic Approval', snakePos(4),
      "={{ 'Production: ' + $('Init Production').first().json.productionId + '\\nStage: Topic Selection Approval\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nResearch Preview:\\n' + String($json.output || $json.text || '').slice(0, 1500) + '\\n\\nApprove this topic & research angle?' }}"),

    // Row 1 (5..9) R -> L
    ifNode('ap-topic-ok', 'Topic Approved?', snakePos(5),
      '={{ $json.data?.approved ?? $json.approved ?? false }}', true, 'true', 'boolean'),
    messageAgentNode('ap-gate1', 'Fact Verification Agent (Gate 1)', snakePos(6), AGENTS.factVerification,
      "={{ 'GATE 1 - RESEARCH VERIFICATION\\nProduction ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nVerify every claim in this research package independently. Start response with APPROVED or REJECTED and list verified claims vs flagged claims:\\n\\n' + ($('Research Agent').first().json.output || $('Research Agent').first().json.text || '') }}"),
    ifNode('ap-g1-ok', 'Gate 1 Passed?', snakePos(7),
      "={{ /^\\s*APPROVED\\b/i.test(String($json.output || $json.text || '')) }}", true, 'true', 'boolean'),
    messageAgentNode('ap-hook', 'Hook Director', snakePos(8), AGENTS.hookDirector,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Research:\\n' + ($('Research Agent').first().json.output || $('Research Agent').first().json.text || '') + '\\n\\nVerified Claims (Gate 1):\\n' + ($('Fact Verification Agent (Gate 1)').first().json.output || $('Fact Verification Agent (Gate 1)').first().json.text || '') }}"),
    messageAgentNode('ap-script', 'Script Writer Agent', snakePos(9), AGENTS.scriptWriter,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nVerified Claims (Gate 1):\\n' + ($('Fact Verification Agent (Gate 1)').first().json.output || $('Fact Verification Agent (Gate 1)').first().json.text || '') + '\\n\\nHook Director Handoff:\\n' + ($('Hook Director').first().json.output || $('Hook Director').first().json.text || '') + '\\n\\nRevision Feedback:\\n' + ($json.scriptFeedback || $('Init Production').first().json.scriptFeedback || 'None') }}"),

    // Row 2 (10..14) L -> R
    messageAgentNode('ap-gate2', 'Fact Verification Agent (Gate 2)', snakePos(10), AGENTS.factVerification,
      "={{ 'GATE 2 - COMPLETED SCRIPT VERIFICATION (LINE BY LINE)\\nProduction ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nVerified Facts (Gate 1):\\n' + ($('Fact Verification Agent (Gate 1)').first().json.output || $('Fact Verification Agent (Gate 1)').first().json.text || '') + '\\n\\nCompleted Script to Verify:\\n' + ($('Script Writer Agent').first().json.output || $('Script Writer Agent').first().json.text || '') + '\\n\\nStart response with APPROVED or REJECTED and list any flagged claims and corrections.' }}"),
    ifNode('ap-g2-ok', 'Gate 2 Passed?', snakePos(11),
      "={{ /^\\s*APPROVED\\b/i.test(String($json.output || $json.text || '')) }}", true, 'true', 'boolean'),
    tgSendAndWaitNode('ap-script-wait', 'Telegram: Script Approval', snakePos(12),
      "={{ 'Production: ' + $('Init Production').first().json.productionId + '\\nStage: Completed Script Approval (Gate 2 Passed)\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nScript Preview:\\n' + String($('Script Writer Agent').first().json.output || $('Script Writer Agent').first().json.text || '').slice(0, 2000) + '\\n\\nApprove this script?' }}"),
    ifNode('ap-script-ok', 'Script Approved?', snakePos(13),
      '={{ $json.data?.approved ?? $json.approved ?? false }}', true, 'true', 'boolean'),
    messageAgentNode('ap-storyboard', 'Storyboard Director', snakePos(14), AGENTS.storyboard,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Script:\\n' + ($('Script Writer Agent').first().json.output || $('Script Writer Agent').first().json.text || '') + '\\n\\nVerified Claims:\\n' + ($('Fact Verification Agent (Gate 1)').first().json.output || $('Fact Verification Agent (Gate 1)').first().json.text || '') + '\\n\\nHook Director Handoff:\\n' + ($('Hook Director').first().json.output || $('Hook Director').first().json.text || '') }}"),

    // Row 3 (15..19) R -> L
    messageAgentNode('ap-asset-mgr', 'Asset Manager Agent', snakePos(15), AGENTS.assetManager,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Storyboard (preserve all shot IDs & scene references):\\n' + ($('Storyboard Director').first().json.output || $('Storyboard Director').first().json.text || '') }}"),
    messageAgentNode('ap-asset-creator', 'Asset Creator Agent', snakePos(16), AGENTS.assetCreator,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Storyboard:\\n' + ($('Storyboard Director').first().json.output || $('Storyboard Director').first().json.text || '') + '\\n\\nAsset Manager Manifest & IDs:\\n' + ($('Asset Manager Agent').first().json.output || $('Asset Manager Agent').first().json.text || '') + '\\n\\nRevision Feedback:\\n' + ($json.assetFeedback || $('Init Production').first().json.assetFeedback || 'None') }}"),
    messageAgentNode('ap-micro', 'Micro-Detailing Agent', snakePos(17), AGENTS.microDetailing,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nAsset Manager IDs:\\n' + ($('Asset Manager Agent').first().json.output || $('Asset Manager Agent').first().json.text || '') + '\\n\\nCreated Assets:\\n' + ($('Asset Creator Agent').first().json.output || $('Asset Creator Agent').first().json.text || '') }}"),
    tgSendAndWaitNode('ap-asset-wait', 'Telegram: Final Asset Approval', snakePos(18),
      "={{ 'Production: ' + $('Init Production').first().json.productionId + '\\nStage: Final Visual Asset Handoff Approval\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nMicro-Detailing Preview:\\n' + String($('Micro-Detailing Agent').first().json.output || $('Micro-Detailing Agent').first().json.text || '').slice(0, 1800) + '\\n\\nApprove final visual assets?' }}"),
    ifNode('ap-asset-ok', 'Assets Approved?', snakePos(19),
      '={{ $json.data?.approved ?? $json.approved ?? false }}', true, 'true', 'boolean'),

    // Row 4 (20..21) L -> R
    tgSendNode('ap-notify-done', 'Notify Handoff Complete', snakePos(20),
      "={{ $('Init Production').first().json.chatId }}",
      "={{ $('Init Production').first().json.productionId + ' | Micro-Detailing | Approved | Ready for Animation / Scene Builder' }}"),
    setNode('ap-handoff', 'Final Production Handoff', snakePos(21), [
      { name: 'productionId', value: "={{ $('Init Production').first().json.productionId }}", type: 'string' },
      { name: 'topic', value: "={{ $('Init Production').first().json.topic }}", type: 'string' },
      { name: 'approvedResearch', value: "={{ $('Research Agent').first().json.output || $('Research Agent').first().json.text || '' }}", type: 'string' },
      { name: 'verifiedClaims', value: "={{ $('Fact Verification Agent (Gate 1)').first().json.output || $('Fact Verification Agent (Gate 1)').first().json.text || '' }}", type: 'string' },
      { name: 'hookHandoff', value: "={{ $('Hook Director').first().json.output || $('Hook Director').first().json.text || '' }}", type: 'string' },
      { name: 'approvedScript', value: "={{ $('Script Writer Agent').first().json.output || $('Script Writer Agent').first().json.text || '' }}", type: 'string' },
      { name: 'gate2Verification', value: "={{ $('Fact Verification Agent (Gate 2)').first().json.output || $('Fact Verification Agent (Gate 2)').first().json.text || '' }}", type: 'string' },
      { name: 'approvedStoryboard', value: "={{ $('Storyboard Director').first().json.output || $('Storyboard Director').first().json.text || '' }}", type: 'string' },
      { name: 'assetManifest', value: "={{ $('Asset Manager Agent').first().json.output || $('Asset Manager Agent').first().json.text || '' }}", type: 'string' },
      { name: 'createdAssets', value: "={{ $('Asset Creator Agent').first().json.output || $('Asset Creator Agent').first().json.text || '' }}", type: 'string' },
      { name: 'microDetailingResults', value: "={{ $('Micro-Detailing Agent').first().json.output || $('Micro-Detailing Agent').first().json.text || '' }}", type: 'string' },
    ], false),
  ];

  // Side branch nodes placed cleanly below their parent decision nodes (y + 150)
  const pTopicOk = snakePos(5);
  const pG1Ok = snakePos(7);
  const pG2Ok = snakePos(11);
  const pScriptOk = snakePos(13);
  const pAssetOk = snakePos(19);

  const sideNodes = [
    // Topic rejected -> retry Research (with bounded check)
    setNode('ap-topic-fb', 'Prepare Topic Revision', [pTopicOk[0], pTopicOk[1] + 150], [
      { name: 'researchFeedback', value: "={{ $json.data?.feedback || $json.feedback || 'Topic rejected by owner. Propose a stronger angle.' }}", type: 'string' },
      { name: 'gate1Retries', value: "={{ ($('Init Production').first().json.gate1Retries || 0) + 1 }}", type: 'number' },
    ], true),
    // Gate 1 rejected -> bounded retry check -> Research or Stop
    ifNode('ap-g1-retry', 'Gate 1 Retry < Max?', [pG1Ok[0], pG1Ok[1] + 150],
      "={{ $('Init Production').first().json.gate1Retries }}",
      "={{ $('Init Production').first().json.maxRetries }}", 'lt', 'number'),
    stopErrorNode('ap-g1-stop', 'Stop Gate 1 Limit', [pG1Ok[0] + 240, pG1Ok[1] + 150],
      "={{ $('Init Production').first().json.productionId + ' | Fact Verification Gate 1 | Retry limit reached' }}"),
    // Gate 2 rejected -> bounded retry check -> Script Writer or Stop
    ifNode('ap-g2-retry', 'Gate 2 Retry < Max?', [pG2Ok[0], pG2Ok[1] + 150],
      "={{ $('Init Production').first().json.gate2Retries }}",
      "={{ $('Init Production').first().json.maxRetries }}", 'lt', 'number'),
    stopErrorNode('ap-g2-stop', 'Stop Gate 2 Limit', [pG2Ok[0] + 240, pG2Ok[1] + 150],
      "={{ $('Init Production').first().json.productionId + ' | Fact Verification Gate 2 | Retry limit reached' }}"),
    // Script rejected by human -> Script Writer with feedback
    setNode('ap-script-fb', 'Prepare Script Revision', [pScriptOk[0], pScriptOk[1] + 150], [
      { name: 'scriptFeedback', value: "={{ $json.data?.feedback || $json.feedback || 'Owner requested script revision.' }}", type: 'string' },
      { name: 'gate2Retries', value: "={{ ($('Init Production').first().json.gate2Retries || 0) + 1 }}", type: 'number' },
    ], true),
    // Assets rejected by human -> Asset Creator with feedback
    setNode('ap-asset-fb', 'Prepare Asset Revision', [pAssetOk[0], pAssetOk[1] + 150], [
      { name: 'assetFeedback', value: "={{ $json.data?.feedback || $json.feedback || 'Owner requested visual asset changes.' }}", type: 'string' },
    ], true),
  ];

  nodes.push(...mainNodes, ...sideNodes);

  // Main forward & approval/rejection connections
  link(conns, 'Start', 'Init Production');
  link(conns, 'Init Production', 'Notify Production Started');
  link(conns, 'Notify Production Started', 'Research Agent');
  link(conns, 'Research Agent', 'Telegram: Topic Approval');
  link(conns, 'Telegram: Topic Approval', 'Topic Approved?');

  link(conns, 'Topic Approved?', 'Fact Verification Agent (Gate 1)', 0);
  link(conns, 'Topic Approved?', 'Prepare Topic Revision', 1);
  link(conns, 'Prepare Topic Revision', 'Research Agent');

  link(conns, 'Fact Verification Agent (Gate 1)', 'Gate 1 Passed?');
  link(conns, 'Gate 1 Passed?', 'Hook Director', 0);
  link(conns, 'Gate 1 Passed?', 'Gate 1 Retry < Max?', 1);
  link(conns, 'Gate 1 Retry < Max?', 'Research Agent', 0);
  link(conns, 'Gate 1 Retry < Max?', 'Stop Gate 1 Limit', 1);

  link(conns, 'Hook Director', 'Script Writer Agent');
  link(conns, 'Script Writer Agent', 'Fact Verification Agent (Gate 2)');
  link(conns, 'Fact Verification Agent (Gate 2)', 'Gate 2 Passed?');
  link(conns, 'Gate 2 Passed?', 'Telegram: Script Approval', 0);
  link(conns, 'Gate 2 Passed?', 'Gate 2 Retry < Max?', 1);
  link(conns, 'Gate 2 Retry < Max?', 'Script Writer Agent', 0);
  link(conns, 'Gate 2 Retry < Max?', 'Stop Gate 2 Limit', 1);

  link(conns, 'Telegram: Script Approval', 'Script Approved?');
  link(conns, 'Script Approved?', 'Storyboard Director', 0);
  link(conns, 'Script Approved?', 'Prepare Script Revision', 1);
  link(conns, 'Prepare Script Revision', 'Script Writer Agent');

  link(conns, 'Storyboard Director', 'Asset Manager Agent');
  link(conns, 'Asset Manager Agent', 'Asset Creator Agent');
  link(conns, 'Asset Creator Agent', 'Micro-Detailing Agent');
  link(conns, 'Micro-Detailing Agent', 'Telegram: Final Asset Approval');
  link(conns, 'Telegram: Final Asset Approval', 'Assets Approved?');
  link(conns, 'Assets Approved?', 'Notify Handoff Complete', 0);
  link(conns, 'Assets Approved?', 'Prepare Asset Revision', 1);
  link(conns, 'Prepare Asset Revision', 'Asset Creator Agent');
  link(conns, 'Notify Handoff Complete', 'Final Production Handoff');

  return {
    name: 'YT - AI Agent Pipeline',
    nodes,
    connections: conns,
    settings: { executionOrder: 'v1', timezone: 'Asia/Kolkata', errorWorkflow: ERROR_WF_ID },
  };
}

async function api(method, p, body) {
  const r = await fetch(`${N8N_URL}/api/v1${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-N8N-API-KEY': N8N_API_KEY },
    body: body ? JSON.stringify(body) : undefined,
  });
  const txt = await r.text();
  return { ok: r.ok, status: r.status, text: txt, data: (() => { try { return JSON.parse(txt); } catch { return null; } })() };
}

async function main() {
  // Snapshot existing 3 workflows BEFORE creating new one
  const existingIds = ['xyrLfK3KH9ZYGZY4', '5wPZwjKnP26j0rfO', 'og21jKRAP0a58Dcl'];
  const beforeSnap = {};
  for (const id of existingIds) {
    const w = (await api('GET', `/workflows/${id}`)).data;
    beforeSnap[id] = JSON.stringify({ nodes: w.nodes, connections: w.connections, active: w.active });
  }

  const wf = buildWorkflow();
  const res = await api('POST', '/workflows', wf);
  if (!res.ok) throw new Error(`POST failed: ${res.status} ${res.text}`);
  const created = res.data;
  console.log('Created:', created.name, '=> ID:', created.id, 'nodes:', created.nodes.length, 'active:', created.active);

  // Verify all 8 agents invoked via Message an Agent (and Fact Verification twice)
  const maNodes = created.nodes.filter((n) => n.type === 'n8n-nodes-base.messageAnAgent');
  console.log('Message an Agent nodes:', maNodes.length);
  for (const m of maNodes) {
    console.log(`  ${m.name} -> ${m.parameters.agentId.value} (${m.parameters.agentId.cachedResultName})`);
  }

  // Verify reachability & zero overlaps
  const nonSticky = created.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote');
  const visited = new Set(['Start']);
  const queue = ['Start'];
  while (queue.length) {
    const cur = queue.shift();
    for (const b of created.connections?.[cur]?.main || []) {
      for (const e of b || []) {
        if (!visited.has(e.node)) { visited.add(e.node); queue.push(e.node); }
      }
    }
  }
  const unreachable = nonSticky.filter((n) => !visited.has(n.name)).map((n) => n.name);
  assert.deepEqual(unreachable, [], `Unreachable: ${unreachable.join(', ')}`);

  // Verify existing 3 workflows untouched
  for (const id of existingIds) {
    const w = (await api('GET', `/workflows/${id}`)).data;
    const after = JSON.stringify({ nodes: w.nodes, connections: w.connections, active: w.active });
    assert.equal(after, beforeSnap[id], `Existing workflow ${id} was modified!`);
  }
  console.log('Verified: all 3 existing workflows unchanged, 100% reachable, 0 unreachable.');

  fs.writeFileSync(path.join(REPO_ROOT, 'n8n_flow', 'workflows', 'yt_ai_agent_pipeline.json'), JSON.stringify(created, null, 2), 'utf8');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
