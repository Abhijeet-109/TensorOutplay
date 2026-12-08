import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const REPO_ROOT = process.cwd();
const envTxt = fs.readFileSync(path.join(REPO_ROOT, '.env'), 'utf8');
const N8N_URL = envTxt.match(/^\s*N8N_URL\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
const N8N_API_KEY = envTxt.match(/^\s*N8N_API_KEY\s*=\s*(.+?)\s*$/m)[1].replace(/^['"]|['"]$/g, '');

const PIPELINE_ID   = 'R2fVcVbINjqSmipi';
const TELEGRAM_CRED = { id: 'nQxyPJn2AZB39aOa', name: 'Telegram Bot' };
const WORKER_CRED   = { id: 'UyP7AYtvie7SEDIW', name: 'Worker Token' };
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
  animationBuilder: { id: 's2Krm6ST6sE8njdL', name: 'Animation / Scene Builder Agent' },
  voiceAudio:       { id: 'ovkeO5wfD4d1Ryse', name: 'Voice & Audio Director' },
  qualityControl:   { id: 'S40fXxHPzEPtHQR3', name: 'Quality Control Agent' },
  youtubePackaging: { id: 'HtYpB3wPCtg7yKv3', name: 'YouTube Packaging Agent' },
};

const COLS = 5;
const DX = 480;
const DY = 480;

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
    id, name, type: 'n8n-nodes-base.set', typeVersion: 3.4, position: pos,
    parameters: {
      mode: 'manual', duplicateItem: false, includeOtherFields,
      assignments: {
        assignments: assignments.map((a, idx) => ({
          id: `${id}-a-${idx}`, name: a.name, value: a.value, type: a.type || 'string',
        })),
      },
      options: {},
    },
  };
}

function messageAgentNode(id, name, pos, agent, messageExpr) {
  return {
    id, name, type: 'n8n-nodes-base.messageAnAgent', typeVersion: 3.1, position: pos,
    parameters: {
      agentId: { __rl: true, mode: 'list', value: agent.id, cachedResultName: agent.name },
      message: messageExpr,
      advanced: { enableStreaming: false, allowOtherNodesData: false },
    },
  };
}

function tgSendNode(id, name, pos, textExpr) {
  return {
    id, name, type: 'n8n-nodes-base.telegram', typeVersion: 1.2, position: pos,
    credentials: { telegramApi: TELEGRAM_CRED },
    parameters: {
      resource: 'message', operation: 'sendMessage',
      chatId: "={{ $('Init Production').first().json.chatId }}",
      text: textExpr, additionalFields: {},
    },
  };
}

function tgSendVideoNode(id, name, pos, captionExpr) {
  return {
    id, name, type: 'n8n-nodes-base.telegram', typeVersion: 1.2, position: pos,
    credentials: { telegramApi: TELEGRAM_CRED },
    parameters: {
      resource: 'message', operation: 'sendVideo',
      chatId: "={{ $('Init Production').first().json.chatId }}",
      binaryData: true,
      binaryPropertyName: 'data',
      additionalFields: { caption: captionExpr },
    },
  };
}

function tgSendAndWaitNode(id, name, pos, messageExpr) {
  return {
    id, name, type: 'n8n-nodes-base.telegram', typeVersion: 1.2, position: pos,
    credentials: { telegramApi: TELEGRAM_CRED },
    parameters: {
      resource: 'message', operation: 'sendAndWait',
      chatId: "={{ $('Init Production').first().json.chatId }}",
      message: messageExpr, responseType: 'approval',
      approvalOptions: {
        values: { approvalType: 'double', approveLabel: 'Approve', disapproveLabel: 'Reject / Request Changes' },
      },
      options: {},
    },
  };
}

function httpWorkerJsonNode(id, name, pos, route, bodyExpr, method = 'POST') {
  const params = {
    method,
    url: `http://host.docker.internal:8787${route}`,
    authentication: 'genericCredentialType',
    genericAuthType: 'httpHeaderAuth',
    options: {},
  };
  if (method === 'POST') {
    params.sendBody = true;
    params.specifyBody = 'json';
    params.jsonBody = bodyExpr;
  }
  return {
    id, name, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: pos,
    credentials: { httpHeaderAuth: WORKER_CRED },
    parameters: params,
  };
}

function waitSecNode(id, name, pos, seconds) {
  return {
    id, name, type: 'n8n-nodes-base.wait', typeVersion: 1.1, position: pos,
    parameters: { resume: 'timeInterval', amount: seconds, unit: 'seconds' },
  };
}

function httpWorkerFileNode(id, name, pos) {
  return {
    id, name, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: pos,
    credentials: { httpHeaderAuth: WORKER_CRED },
    parameters: {
      method: 'POST',
      url: 'http://host.docker.internal:8787/project/file',
      authentication: 'genericCredentialType',
      genericAuthType: 'httpHeaderAuth',
      sendBody: true, specifyBody: 'json',
      jsonBody: "={{ JSON.stringify({ slug: $('Init Production').first().json.productionId, what: 'video' }) }}",
      options: { response: { response: { responseFormat: 'file', outputPropertyName: 'data' } } },
    },
  };
}

function ifNode(id, name, pos, leftValue, rightValue, operation = 'equals', type = 'string') {
  const cond = { id: `${id}-c0`, leftValue, operator: { type, operation } };
  if (operation !== 'true' && operation !== 'false') cond.rightValue = rightValue;
  else cond.operator.singleValue = true;
  return {
    id, name, type: 'n8n-nodes-base.if', typeVersion: 2.2, position: pos,
    parameters: {
      conditions: { options: { caseSensitive: false, leftValue: '', typeValidation: 'loose' }, conditions: [cond], combinator: 'and' },
      options: {},
    },
  };
}

function stopErrorNode(id, name, pos, msgExpr) {
  return {
    id, name, type: 'n8n-nodes-base.stopAndError', typeVersion: 1, position: pos,
    parameters: { errorType: 'errorMessage', errorMessage: msgExpr },
  };
}

function buildWorkflow() {
  const nodes = [];
  const conns = {};

  const rowLabels = [
    '1. Research (L→R)',
    '2. Gate 1 & Script (R→L)',
    '3. Gate 2 & Board (L→R)',
    '4. Assets & Build (R→L)',
    '5. Stage & Render (L→R)',
    '6. Mix & QC (R→L)',
    '7. Video Gate & Pkg (L→R)',
    '8. MP4 Delivery (R→L)',
  ];
  rowLabels.forEach((txt, r) => {
    nodes.push({
      id: `ap-sticky-${r}`, name: `Row ${r + 1}`, type: 'n8n-nodes-base.stickyNote', typeVersion: 1,
      position: [-300, r * DY],
      parameters: { content: `### ${txt}`, width: 220, height: 72 },
    });
  });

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
      { name: 'qcRetries', value: 0, type: 'number' },
      { name: 'maxRetries', value: 3, type: 'number' },
      { name: 'researchFeedback', value: '', type: 'string' },
      { name: 'scriptFeedback', value: '', type: 'string' },
      { name: 'sceneFeedback', value: '', type: 'string' },
    ], true),
    tgSendNode('ap-notify-start', 'Notify Production Started', snakePos(2),
      "={{ $('Init Production').first().json.productionId + ' | Intake | Started | Research Agent\\nTopic: ' + $('Init Production').first().json.topic }}"),
    messageAgentNode('ap-research', 'Research Agent', snakePos(3), AGENTS.research,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\nFeedback/Corrections: ' + ($json.researchFeedback || $('Init Production').first().json.researchFeedback || 'None') + '\\nReturn structured research with claims, numbers, units, sources, and story angles.' }}"),
    tgSendAndWaitNode('ap-topic-wait', 'Telegram: Topic Approval', snakePos(4),
      "={{ 'Production: ' + $('Init Production').first().json.productionId + '\\nStage: Topic Selection Approval\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nResearch Preview:\\n' + String($json.output || $json.text || '').replace(/[*_`\\[\\]]/g, '').slice(0, 1500) + '\\n\\nApprove this topic & research angle?' }}"),

    // Row 1 (5..9) R -> L
    ifNode('ap-topic-ok', 'Topic Approved?', snakePos(5),
      '={{ $json.data?.approved ?? $json.approved ?? false }}', true, 'true', 'boolean'),
    messageAgentNode('ap-gate1', 'Fact Verification Agent (Gate 1)', snakePos(6), AGENTS.factVerification,
      "={{ 'GATE 1 - RESEARCH VERIFICATION\\nProduction ID: ' + $json.productionId + '\\nTopic: ' + $json.topic + '\\n\\nVerify every claim independently. Start response with APPROVED or REJECTED:\\n\\n' + $json.researchText }}"),
    ifNode('ap-g1-ok', 'Gate 1 Passed?', snakePos(7),
      "={{ /^\\s*APPROVED\\b/i.test(String($json.output || $json.text || '')) }}", true, 'true', 'boolean'),
    messageAgentNode('ap-hook', 'Hook Director', snakePos(8), AGENTS.hookDirector,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Research:\\n' + String($('Research Agent').first().json.text || '').slice(0, 5000) + '\\n\\nVerified Claims (Gate 1):\\n' + String($('Fact Verification Agent (Gate 1)').first().json.text || '').slice(0, 4000) }}"),
    messageAgentNode('ap-script', 'Script Writer Agent', snakePos(9), AGENTS.scriptWriter,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nVerified Claims (Gate 1):\\n' + String($('Fact Verification Agent (Gate 1)').first().json.text || '').slice(0, 4000) + '\\n\\nHook Director Handoff:\\n' + String($('Hook Director').first().json.text || '').slice(0, 3000) + '\\n\\nRevision Feedback:\\n' + ($json.scriptFeedback || $('Init Production').first().json.scriptFeedback || 'None') }}"),

    // Row 2 (10..14) L -> R
    messageAgentNode('ap-gate2', 'Fact Verification Agent (Gate 2)', snakePos(10), AGENTS.factVerification,
      "={{ 'GATE 2 - COMPLETED SCRIPT VERIFICATION (LINE BY LINE)\\nProduction ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nVerified Facts (Gate 1):\\n' + String($('Fact Verification Agent (Gate 1)').first().json.text || '').slice(0, 3500) + '\\n\\nCompleted Script:\\n' + String($('Script Writer Agent').first().json.text || '').slice(0, 3500) + '\\n\\nStart response with APPROVED or REJECTED.' }}"),
    ifNode('ap-g2-ok', 'Gate 2 Passed?', snakePos(11),
      "={{ /^\\s*APPROVED\\b/i.test(String($json.output || $json.text || '')) }}", true, 'true', 'boolean'),
    tgSendAndWaitNode('ap-script-wait', 'Telegram: Script Approval', snakePos(12),
      "={{ 'Production: ' + $('Init Production').first().json.productionId + '\\nStage: Completed Script Approval (Gate 2 Passed)\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nScript Preview:\\n' + String($('Script Writer Agent').first().json.text || '').replace(/[*_`\\[\\]]/g, '').slice(0, 2000) + '\\n\\nApprove this script?' }}"),
    ifNode('ap-script-ok', 'Script Approved?', snakePos(13),
      '={{ $json.data?.approved ?? $json.approved ?? false }}', true, 'true', 'boolean'),
    messageAgentNode('ap-storyboard', 'Storyboard Director', snakePos(14), AGENTS.storyboard,
      "={{ 'Production ID: ' + $json.productionId + '\\nTopic: ' + $json.topic + '\\n\\nApproved Script:\\n' + $json.approvedScript + '\\n\\nVerified Claims:\\n' + $json.verifiedClaims + '\\n\\nHook Director Handoff:\\n' + $json.hookHandoff }}"),

    // Row 3 (15..19) R -> L
    messageAgentNode('ap-asset-mgr', 'Asset Manager Agent', snakePos(15), AGENTS.assetManager,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Storyboard (preserve all shot IDs & scene references):\\n' + ($('Storyboard Director').first().json.output || $('Storyboard Director').first().json.text || '') }}"),
    messageAgentNode('ap-asset-creator', 'Asset Creator Agent', snakePos(16), AGENTS.assetCreator,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Storyboard:\\n' + ($('Storyboard Director').first().json.output || $('Storyboard Director').first().json.text || '') + '\\n\\nAsset Manager Manifest & IDs:\\n' + ($('Asset Manager Agent').first().json.output || $('Asset Manager Agent').first().json.text || '') }}"),
    messageAgentNode('ap-micro', 'Micro-Detailing Agent', snakePos(17), AGENTS.microDetailing,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nAsset Manager IDs:\\n' + ($('Asset Manager Agent').first().json.output || $('Asset Manager Agent').first().json.text || '') + '\\n\\nCreated Assets:\\n' + ($('Asset Creator Agent').first().json.output || $('Asset Creator Agent').first().json.text || '') }}"),
    messageAgentNode('ap-anim', 'Animation / Scene Builder Agent', snakePos(18), AGENTS.animationBuilder,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Storyboard:\\n' + ($('Storyboard Director').first().json.output || $('Storyboard Director').first().json.text || '') + '\\n\\nRefined Assets:\\n' + ($('Micro-Detailing Agent').first().json.output || $('Micro-Detailing Agent').first().json.text || '') + '\\n\\nQC/Owner Feedback:\\n' + ($json.sceneFeedback || $('Init Production').first().json.sceneFeedback || 'None') }}"),
    messageAgentNode('ap-voice', 'Voice & Audio Director', snakePos(19), AGENTS.voiceAudio,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nApproved Script:\\n' + ($('Script Writer Agent').first().json.output || $('Script Writer Agent').first().json.text || '') + '\\n\\nScene Timing / Shots:\\n' + ($('Animation / Scene Builder Agent').first().json.output || $('Animation / Scene Builder Agent').first().json.text || '') }}"),

    // Row 4 (20..24) L -> R: Stage files & Render job
    httpWorkerJsonNode('ap-stage-files', 'Stage Scene Files', snakePos(20), '/project/stage-files',
      "={{ JSON.stringify({ slug: $('Init Production').first().json.productionId, topic: $('Init Production').first().json.topic, files: [{ relPath: 'VO_SCRIPT.md', content: String($('Script Writer Agent').first().json.text || '') }, { relPath: 'story/FACTS.md', content: String($('Fact Verification Agent (Gate 1)').first().json.text || '') }, { relPath: 'scenes/shots/01_main.js', content: String($('Animation / Scene Builder Agent').first().json.text || '') }] }) }}"),
    httpWorkerJsonNode('ap-render-start', 'Start Render Job', snakePos(21), '/run',
      "={{ JSON.stringify({ name: 'full_render', args: ['--project', 'projects/' + $('Init Production').first().json.productionId] }) }}"),
    waitSecNode('ap-render-wait', 'Wait Render (20s)', snakePos(22), 20),
    httpWorkerJsonNode('ap-render-poll', 'Poll Render Job', snakePos(23), "/job/{{ $('Start Render Job').first().json.jobId }}", null, 'GET'),
    ifNode('ap-render-done', 'Render Running?', snakePos(24),
      '={{ $json.status }}', 'running', 'equals', 'string'),

    // Row 5 (25..29) R -> L: Mix job & QC
    httpWorkerJsonNode('ap-mix-start', 'Start Mix Job', snakePos(25), '/run',
      "={{ JSON.stringify({ name: 'audio_mix', args: ['--project', 'projects/' + $('Init Production').first().json.productionId] }) }}"),
    waitSecNode('ap-mix-wait', 'Wait Mix (10s)', snakePos(26), 10),
    httpWorkerJsonNode('ap-mix-poll', 'Poll Mix Job', snakePos(27), "/job/{{ $('Start Mix Job').first().json.jobId }}", null, 'GET'),
    ifNode('ap-mix-done', 'Mix Running?', snakePos(28),
      '={{ $json.status }}', 'running', 'equals', 'string'),
    messageAgentNode('ap-qc', 'Quality Control Agent', snakePos(29), AGENTS.qualityControl,
      "={{ 'Production ID: ' + $('Init Production').first().json.productionId + '\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nAnimation / Scene Output:\\n' + String($('Animation / Scene Builder Agent').first().json.text || '').slice(0, 3500) + '\\n\\nVoice & Audio Output:\\n' + String($('Voice & Audio Director').first().json.text || '').slice(0, 2500) + '\\n\\nStart response with APPROVED or REJECTED and list any QC defects.' }}"),

    // Row 6 (30..34) L -> R: QC Gate, Final Video Gate & Packaging
    ifNode('ap-qc-ok', 'QC Passed?', snakePos(30),
      "={{ /^\\s*APPROVED\\b/i.test(String($json.output || $json.text || '')) }}", true, 'true', 'boolean'),
    tgSendAndWaitNode('ap-video-wait', 'Telegram: Final Video Approval', snakePos(31),
      "={{ 'Production: ' + $('Init Production').first().json.productionId + '\\nStage: Final QC-Approved Video Approval\\nTopic: ' + $('Init Production').first().json.topic + '\\n\\nQC Summary:\\n' + String($('Quality Control Agent').first().json.text || '').replace(/[*_`\\[\\]]/g, '').slice(0, 1500) + '\\n\\nApprove final video for packaging & delivery?' }}"),
    ifNode('ap-video-ok', 'Video Approved?', snakePos(32),
      '={{ $json.data?.approved ?? $json.approved ?? false }}', true, 'true', 'boolean'),
    messageAgentNode('ap-pkg', 'YouTube Packaging Agent', snakePos(33), AGENTS.youtubePackaging,
      "={{ 'Production ID: ' + $json.productionId + '\\nTopic: ' + $json.topic + '\\n\\nApproved Script:\\n' + $json.approvedScript + '\\n\\nVerified Facts:\\n' + $json.verifiedClaims }}"),
    httpWorkerFileNode('ap-fetch-mp4', 'Fetch Final MP4', snakePos(34)),

    // Row 7 (35..36) R -> L: Telegram MP4 Delivery
    tgSendVideoNode('ap-send-video', 'Telegram: Send Final MP4', snakePos(35),
      "={{ $('Init Production').first().json.topic + '\\nProduction ID: ' + $('Init Production').first().json.productionId + '\\nStatus: Delivered (Private Test — Not published to YouTube)' }}"),
    tgSendNode('ap-notify-done', 'Notify Video Delivered', snakePos(36),
      "={{ $('Init Production').first().json.productionId + ' | Delivery | MP4 Sent to Telegram | Complete' }}"),
  ];

  // Side branch nodes cleanly below parents (y + 220)
  const pTopicOk = snakePos(5);
  const pG1Ok = snakePos(7);
  const pG2Ok = snakePos(11);
  const pScriptOk = snakePos(13);
  const pQcOk = snakePos(30);
  const pVideoOk = snakePos(32);

  const sideNodes = [
    setNode('ap-pass-research', 'Pass Research to Gate 1', [pTopicOk[0] - 240, pTopicOk[1] - 180], [
      { name: 'productionId', value: "={{ $('Init Production').first().json.productionId }}", type: 'string' },
      { name: 'topic', value: "={{ $('Init Production').first().json.topic }}", type: 'string' },
      { name: 'researchText', value: "={{ String($('Research Agent').first().json.text || '').slice(0, 6500) }}", type: 'string' },
    ], false),
    setNode('ap-topic-fb', 'Prepare Topic Revision', [pTopicOk[0], pTopicOk[1] + 220], [
      { name: 'researchFeedback', value: "={{ $json.data?.feedback || $json.feedback || 'Topic rejected by owner.' }}", type: 'string' },
      { name: 'gate1Retries', value: "={{ ($json.gate1Retries ?? $('Init Production').first().json.gate1Retries ?? 0) + 1 }}", type: 'number' },
    ], true),
    ifNode('ap-g1-retry', 'Gate 1 Retry < Max?', [pG1Ok[0], pG1Ok[1] + 220],
      "={{ $json.gate1Retries ?? $('Init Production').first().json.gate1Retries ?? 0 }}",
      "={{ $('Init Production').first().json.maxRetries }}", 'lt', 'number'),
    setNode('ap-g1-inc', 'Inc Gate 1 Retry', [pG1Ok[0] - 240, pG1Ok[1] + 220], [
      { name: 'gate1Retries', value: "={{ ($json.gate1Retries ?? $('Init Production').first().json.gate1Retries ?? 0) + 1 }}", type: 'number' },
      { name: 'researchFeedback', value: "={{ 'Gate 1 Fact Check Rejected: ' + String($('Fact Verification Agent (Gate 1)').first().json.text || '').slice(0, 1500) }}", type: 'string' },
    ], true),
    stopErrorNode('ap-g1-stop', 'Stop Gate 1 Limit', [pG1Ok[0] + 260, pG1Ok[1] + 220],
      "={{ $('Init Production').first().json.productionId + ' | Gate 1 | Retry limit reached' }}"),
    ifNode('ap-g2-retry', 'Gate 2 Retry < Max?', [pG2Ok[0], pG2Ok[1] + 220],
      "={{ $json.gate2Retries ?? $('Init Production').first().json.gate2Retries ?? 0 }}",
      "={{ $('Init Production').first().json.maxRetries }}", 'lt', 'number'),
    setNode('ap-g2-inc', 'Inc Gate 2 Retry', [pG2Ok[0] - 240, pG2Ok[1] + 220], [
      { name: 'gate2Retries', value: "={{ ($json.gate2Retries ?? $('Init Production').first().json.gate2Retries ?? 0) + 1 }}", type: 'number' },
      { name: 'scriptFeedback', value: "={{ 'Gate 2 Fact Check Rejected: ' + String($('Fact Verification Agent (Gate 2)').first().json.text || '').slice(0, 1500) }}", type: 'string' },
    ], true),
    stopErrorNode('ap-g2-stop', 'Stop Gate 2 Limit', [pG2Ok[0] + 260, pG2Ok[1] + 220],
      "={{ $('Init Production').first().json.productionId + ' | Gate 2 | Retry limit reached' }}"),
    setNode('ap-pass-script', 'Pass Script to Storyboard', [pScriptOk[0] + 240, pScriptOk[1] - 180], [
      { name: 'productionId', value: "={{ $('Init Production').first().json.productionId }}", type: 'string' },
      { name: 'topic', value: "={{ $('Init Production').first().json.topic }}", type: 'string' },
      { name: 'approvedScript', value: "={{ String($('Script Writer Agent').first().json.text || '').slice(0, 6000) }}", type: 'string' },
      { name: 'verifiedClaims', value: "={{ String($('Fact Verification Agent (Gate 1)').first().json.text || '').slice(0, 4000) }}", type: 'string' },
      { name: 'hookHandoff', value: "={{ String($('Hook Director').first().json.text || '').slice(0, 3000) }}", type: 'string' },
    ], false),
    setNode('ap-script-fb', 'Prepare Script Revision', [pScriptOk[0], pScriptOk[1] + 220], [
      { name: 'scriptFeedback', value: "={{ $json.data?.feedback || $json.feedback || 'Owner requested script revision.' }}", type: 'string' },
      { name: 'gate2Retries', value: "={{ ($json.gate2Retries ?? $('Init Production').first().json.gate2Retries ?? 0) + 1 }}", type: 'number' },
    ], true),
    ifNode('ap-qc-retry', 'QC Retry < Max?', [pQcOk[0], pQcOk[1] + 220],
      "={{ $json.qcRetries ?? $('Init Production').first().json.qcRetries ?? 0 }}",
      "={{ $('Init Production').first().json.maxRetries }}", 'lt', 'number'),
    setNode('ap-qc-inc', 'Inc QC Retry', [pQcOk[0] - 240, pQcOk[1] + 220], [
      { name: 'qcRetries', value: "={{ ($json.qcRetries ?? $('Init Production').first().json.qcRetries ?? 0) + 1 }}", type: 'number' },
      { name: 'sceneFeedback', value: "={{ 'QC Rejected: ' + String($('Quality Control Agent').first().json.text || '').slice(0, 1500) }}", type: 'string' },
    ], true),
    stopErrorNode('ap-qc-stop', 'Stop QC Limit', [pQcOk[0] + 260, pQcOk[1] + 220],
      "={{ $('Init Production').first().json.productionId + ' | QC | Retry limit reached' }}"),
    setNode('ap-pass-video', 'Pass Video to Packaging', [pVideoOk[0] + 240, pVideoOk[1] - 180], [
      { name: 'productionId', value: "={{ $('Init Production').first().json.productionId }}", type: 'string' },
      { name: 'topic', value: "={{ $('Init Production').first().json.topic }}", type: 'string' },
      { name: 'approvedScript', value: "={{ String($('Script Writer Agent').first().json.text || '').slice(0, 5000) }}", type: 'string' },
      { name: 'verifiedClaims', value: "={{ String($('Fact Verification Agent (Gate 1)').first().json.text || '').slice(0, 4000) }}", type: 'string' },
    ], false),
    setNode('ap-video-fb', 'Prepare Scene Revision', [pVideoOk[0], pVideoOk[1] + 220], [
      { name: 'sceneFeedback', value: "={{ $json.data?.feedback || $json.feedback || 'Owner requested video changes.' }}", type: 'string' },
    ], true),
  ];

  nodes.push(...mainNodes, ...sideNodes);

  link(conns, 'Start', 'Init Production');
  link(conns, 'Init Production', 'Notify Production Started');
  link(conns, 'Notify Production Started', 'Research Agent');
  link(conns, 'Research Agent', 'Telegram: Topic Approval');
  link(conns, 'Telegram: Topic Approval', 'Topic Approved?');

  link(conns, 'Topic Approved?', 'Pass Research to Gate 1', 0);
  link(conns, 'Pass Research to Gate 1', 'Fact Verification Agent (Gate 1)');
  link(conns, 'Topic Approved?', 'Prepare Topic Revision', 1);
  link(conns, 'Prepare Topic Revision', 'Research Agent');

  link(conns, 'Fact Verification Agent (Gate 1)', 'Gate 1 Passed?');
  link(conns, 'Gate 1 Passed?', 'Hook Director', 0);
  link(conns, 'Gate 1 Passed?', 'Gate 1 Retry < Max?', 1);
  link(conns, 'Gate 1 Retry < Max?', 'Inc Gate 1 Retry', 0);
  link(conns, 'Inc Gate 1 Retry', 'Research Agent');
  link(conns, 'Gate 1 Retry < Max?', 'Stop Gate 1 Limit', 1);

  link(conns, 'Hook Director', 'Script Writer Agent');
  link(conns, 'Script Writer Agent', 'Fact Verification Agent (Gate 2)');
  link(conns, 'Fact Verification Agent (Gate 2)', 'Gate 2 Passed?');
  link(conns, 'Gate 2 Passed?', 'Telegram: Script Approval', 0);
  link(conns, 'Gate 2 Passed?', 'Gate 2 Retry < Max?', 1);
  link(conns, 'Gate 2 Retry < Max?', 'Inc Gate 2 Retry', 0);
  link(conns, 'Inc Gate 2 Retry', 'Script Writer Agent');
  link(conns, 'Gate 2 Retry < Max?', 'Stop Gate 2 Limit', 1);

  link(conns, 'Telegram: Script Approval', 'Script Approved?');
  link(conns, 'Script Approved?', 'Pass Script to Storyboard', 0);
  link(conns, 'Pass Script to Storyboard', 'Storyboard Director');
  link(conns, 'Script Approved?', 'Prepare Script Revision', 1);
  link(conns, 'Prepare Script Revision', 'Script Writer Agent');

  link(conns, 'Storyboard Director', 'Asset Manager Agent');
  link(conns, 'Asset Manager Agent', 'Asset Creator Agent');
  link(conns, 'Asset Creator Agent', 'Micro-Detailing Agent');
  link(conns, 'Micro-Detailing Agent', 'Animation / Scene Builder Agent');
  link(conns, 'Animation / Scene Builder Agent', 'Voice & Audio Director');
  link(conns, 'Voice & Audio Director', 'Stage Scene Files');
  link(conns, 'Stage Scene Files', 'Start Render Job');
  link(conns, 'Start Render Job', 'Wait Render (20s)');
  link(conns, 'Wait Render (20s)', 'Poll Render Job');
  link(conns, 'Poll Render Job', 'Render Running?');
  link(conns, 'Render Running?', 'Wait Render (20s)', 0);
  link(conns, 'Render Running?', 'Start Mix Job', 1);

  link(conns, 'Start Mix Job', 'Wait Mix (10s)');
  link(conns, 'Wait Mix (10s)', 'Poll Mix Job');
  link(conns, 'Poll Mix Job', 'Mix Running?');
  link(conns, 'Mix Running?', 'Wait Mix (10s)', 0);
  link(conns, 'Mix Running?', 'Quality Control Agent', 1);
  link(conns, 'Quality Control Agent', 'QC Passed?');

  link(conns, 'QC Passed?', 'Telegram: Final Video Approval', 0);
  link(conns, 'QC Passed?', 'QC Retry < Max?', 1);
  link(conns, 'QC Retry < Max?', 'Inc QC Retry', 0);
  link(conns, 'Inc QC Retry', 'Animation / Scene Builder Agent');
  link(conns, 'QC Retry < Max?', 'Stop QC Limit', 1);

  link(conns, 'Telegram: Final Video Approval', 'Video Approved?');
  link(conns, 'Video Approved?', 'Pass Video to Packaging', 0);
  link(conns, 'Pass Video to Packaging', 'YouTube Packaging Agent');
  link(conns, 'Video Approved?', 'Prepare Scene Revision', 1);
  link(conns, 'Prepare Scene Revision', 'Animation / Scene Builder Agent');

  link(conns, 'YouTube Packaging Agent', 'Fetch Final MP4');
  link(conns, 'Fetch Final MP4', 'Telegram: Send Final MP4');
  link(conns, 'Telegram: Send Final MP4', 'Notify Video Delivered');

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
  const existingIds = ['xyrLfK3KH9ZYGZY4', '5wPZwjKnP26j0rfO', 'og21jKRAP0a58Dcl'];
  const beforeSnap = {};
  for (const id of existingIds) {
    const w = (await api('GET', `/workflows/${id}`)).data;
    beforeSnap[id] = JSON.stringify({ nodes: w.nodes, connections: w.connections, active: w.active });
  }

  const wf = buildWorkflow();
  const res = await api('PUT', `/workflows/${PIPELINE_ID}`, wf);
  if (!res.ok) throw new Error(`PUT failed: ${res.status} ${res.text}`);
  const updated = res.data;

  const maNodes = updated.nodes.filter((n) => n.type === 'n8n-nodes-base.messageAnAgent');
  console.log(`Updated: ${updated.name} (${updated.id}) | totalNodes=${updated.nodes.length} | messageAnAgent=${maNodes.length} | active=${updated.active}`);
  for (const m of maNodes) {
    console.log(`  ${m.name} -> ${m.parameters.agentId.value} (${m.parameters.agentId.cachedResultName})`);
  }

  // Verify reachability & existing 3 workflows untouched
  const nonSticky = updated.nodes.filter((n) => n.type !== 'n8n-nodes-base.stickyNote');
  const visited = new Set(['Start']);
  const queue = ['Start'];
  while (queue.length) {
    const cur = queue.shift();
    for (const b of updated.connections?.[cur]?.main || []) {
      for (const e of b || []) {
        if (!visited.has(e.node)) { visited.add(e.node); queue.push(e.node); }
      }
    }
  }
  const unreachable = nonSticky.filter((n) => !visited.has(n.name)).map((n) => n.name);
  assert.deepEqual(unreachable, [], `Unreachable: ${unreachable.join(', ')}`);

  for (const id of existingIds) {
    const w = (await api('GET', `/workflows/${id}`)).data;
    assert.equal(JSON.stringify({ nodes: w.nodes, connections: w.connections, active: w.active }), beforeSnap[id], `Existing workflow ${id} changed!`);
  }
  console.log('Verified: all 3 existing workflows unchanged, 100% reachable, 0 unreachable.');

  fs.writeFileSync(path.join(REPO_ROOT, 'n8n_flow', 'workflows', 'yt_ai_agent_pipeline.json'), JSON.stringify(updated, null, 2), 'utf8');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
