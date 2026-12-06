import fs from 'node:fs';
import path from 'node:path';

export const CLOSURE_PHRASES = [
  'back to normal',
  "and that's how",
  'and that is how',
  'now you know',
  'the end',
  'filters restored',
  'reality edited again',
];

export function loadRig2dExprKeys(repoRoot) {
  const rigPath = path.join(repoRoot, 'aitrends-2d-studio', 'engine', 'rig2d.js');
  const src = fs.readFileSync(rigPath, 'utf8');
  const m = src.match(/export\s+const\s+EXPR\s*=\s*\{([\s\S]*?)\n\};/);
  if (!m) throw new Error('Could not parse EXPR keys from engine/rig2d.js');
  const keys = new Set();
  for (const km of m[1].matchAll(/([a-zA-Z0-9_]+)\s*:\s*\{/g)) {
    keys.add(km[1]);
  }
  return keys;
}

export function extractBetweenMarkers(raw) {
  if (typeof raw !== 'string') return { ok: false, error: 'raw output must be a string' };
  const cleaned = raw.replace(/<think>[\s\S]*?<\/think>/gi, '');
  const lines = cleaned.split(/\r?\n/);
  const beginIdx = lines.findIndex((l) => l.trim() === '=====BEGIN=====');
  const endIdx = lines.findIndex((l, i) => i > beginIdx && l.trim() === '=====END=====');
  if (beginIdx === -1 || endIdx === -1 || endIdx <= beginIdx) {
    return { ok: false, error: 'Missing =====BEGIN===== and =====END===== marker lines' };
  }
  let inner = lines.slice(beginIdx + 1, endIdx).join('\n').trim();
  // Strip outer markdown code fences if present
  inner = inner.replace(/^```[a-zA-Z0-9_-]*\s*\r?\n/, '').replace(/\r?\n```\s*$/, '').trim();
  return { ok: true, text: inner };
}

export function extractJsonFromText(text) {
  const stripped = text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*\r?\n/i, '')
    .replace(/\r?\n```\s*$/i, '')
    .trim();
  try {
    return { ok: true, data: JSON.parse(stripped) };
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return { ok: true, data: JSON.parse(stripped.slice(start, end + 1)) };
      } catch (e) {
        return { ok: false, error: `Invalid JSON: ${e.message}` };
      }
    }
    return { ok: false, error: 'Output is not valid JSON' };
  }
}

function hasClosureLanguage(text) {
  const lower = text.toLowerCase();
  return CLOSURE_PHRASES.filter((p) => lower.includes(p));
}

function validateAuditJson(text) {
  const parsed = extractJsonFromText(text);
  if (!parsed.ok) return { ok: false, errors: [parsed.error] };
  const d = parsed.data;
  const errors = [];
  if (typeof d.pass !== 'boolean') errors.push('Audit JSON must have boolean "pass"');
  if (!Array.isArray(d.issues)) {
    errors.push('Audit JSON must have array "issues"');
  } else {
    for (let i = 0; i < d.issues.length; i++) {
      const it = d.issues[i];
      if (!it || typeof it !== 'object' || !it.claim || !it.problem || !it.fix) {
        errors.push(`issues[${i}] must contain claim, problem, and fix`);
      }
    }
  }
  return { ok: errors.length === 0, errors, data: d };
}

export function validateRoleOutput({ role, raw, repoRoot, projectDir }) {
  const extracted = extractBetweenMarkers(raw);
  if (!extracted.ok) return { ok: false, errors: [extracted.error] };

  const text = extracted.text;
  const errors = [];

  if (!text || text.length < 15) errors.push('Output is empty or too short');
  if (text.includes('TODO-GATE')) errors.push('Output contains forbidden TODO-GATE placeholder');

  if (role === 'brief') {
    for (const sec of ['Angle', 'Honest-hook promise', 'Audience', 'Target length', 'Cast']) {
      if (!new RegExp(sec, 'i').test(text)) errors.push(`Missing section: ${sec}`);
    }
    if (!/(40|4[1-9]|5[0-5])\s*s/i.test(text)) {
      errors.push('Target length must be 40-55s');
    }
  } else if (role === 'facts') {
    if (!/FALSE CLAIMS TO AVOID/i.test(text)) {
      errors.push('Missing "FALSE CLAIMS TO AVOID" section');
    }
    // Check numbered/bulleted claim lines before FALSE CLAIMS TO AVOID have number + unit + source
    const mainPart = text.split(/FALSE CLAIMS TO AVOID/i)[0];
    const claimLines = mainPart.split(/\r?\n/).filter((l) => /^\s*(?:\d+\.|[-*])\s+/.test(l));
    if (claimLines.length === 0) {
      errors.push('FACTS.md must contain numbered or bulleted claims');
    } else {
      for (const cl of claimLines) {
        if (!/\d/.test(cl)) errors.push(`Claim missing numeric value: "${cl.slice(0, 60)}"`);
        if (!/(km|m\/s|mph|s\b|sec|ms|hz|kg|g\b|%|°|c\b|f\b|bar|pa|w\b|kw|j\b|kcal|mg|l\b|ml|hrs?|hours?|days?|years?|x\b)/i.test(cl)) {
          errors.push(`Claim missing unit: "${cl.slice(0, 60)}"`);
        }
        if (!/(source|nasa|noaa|nih|who|usgs|nist|arxiv|doi|physics|textbook|britannica|cdc|fda|esa|\(http|\(.*\d{4}.*\)|source:)/i.test(cl)) {
          errors.push(`Claim missing source citation: "${cl.slice(0, 60)}"`);
        }
      }
    }
  } else if (role === 'fact_audit' || role === 'script_audit') {
    const res = validateAuditJson(text);
    if (!res.ok) return { ok: false, errors: res.errors };
    return { ok: true, text: JSON.stringify(res.data, null, 2), auditData: res.data };
  } else if (role === 'debate') {
    if (text.length < 40) errors.push('Debate document too short');
    if (!/\?/.test(text)) errors.push('Debate must include a clear question (?)');
  } else if (role === 'last_beat') {
    if (text.length < 40) errors.push('Last beat document too short');
    const hits = hasClosureLanguage(text);
    if (hits.length) errors.push(`Forbidden closure language in last_beat: ${hits.join(', ')}`);
  } else if (role === 'hooks') {
    if (!/chosen/i.test(text)) errors.push('hooks output must identify the chosen hook');
    const openers = text.match(/(?:^|\n)\s*(?:1\.|2\.|3\.|Option\s*[123]|Hook\s*[123])/gi) || [];
    if (openers.length < 3) errors.push('hooks output must include 3 openers');
  } else if (role === 'script') {
    const noTags = text.replace(/\[[^\]]+\]/g, ' ').trim();
    if (/\d/.test(noTags)) {
      errors.push('VO script must not contain digits (spell out all numbers for TTS)');
    }
    const words = noTags.split(/\s+/).filter(Boolean);
    if (words.length < 100 || words.length > 160) {
      errors.push(`Spoken word count must be 100-160 words (got ${words.length})`);
    }
    const hits = hasClosureLanguage(noTags);
    if (hits.length) errors.push(`Forbidden closure language in script: ${hits.join(', ')}`);
    if (!/\?\s*$/.test(noTags)) {
      errors.push('Script must end on the debate question (?)');
    }
    // Check first line matches chosen hook if _hooks.md exists
    if (projectDir) {
      const hooksPath = path.join(projectDir, 'story', '_hooks.md');
      if (fs.existsSync(hooksPath)) {
        const hTxt = fs.readFileSync(hooksPath, 'utf8');
        const cm = hTxt.match(/Chosen(?:\s+Hook)?:\s*(.+)/i);
        if (cm) {
          const chosen = cm[1].replace(/^["'`]|["'`]$/g, '').trim().toLowerCase();
          const firstLine = noTags.split(/\r?\n/).find((l) => l.trim())?.trim().toLowerCase() || '';
          if (chosen && firstLine && !firstLine.includes(chosen.slice(0, Math.min(20, chosen.length)))) {
            errors.push('First line of script must match the chosen hook from _hooks.md');
          }
        }
      }
    }
  } else if (role === 'cues') {
    if (/\bEXPR\./.test(text)) {
      errors.push('Forbidden "EXPR." reference found; expr must be a lowercase string');
    }
    const exprKeys = loadRig2dExprKeys(repoRoot);
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    // Match beat lines starting with time range like "0.0-2.1" or "| 0.0-2.1 |" or "0.00 - 2.10"
    const beats = [];
    for (const line of lines) {
      const tm = line.match(/(?:^|\|\s*)(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)(?:\s*s)?(?:\s*\||\s*:|\s+)/);
      if (!tm) continue;
      const start = parseFloat(tm[1]);
      const end = parseFloat(tm[2]);
      beats.push({ start, end, line });
    }
    if (beats.length < 20) {
      errors.push(`Cues must have >= 20 beats (got ${beats.length})`);
    } else {
      if (Math.abs(beats[0].start - 0) > 0.05) {
        errors.push(`First beat must start at 0 (got ${beats[0].start})`);
      }
      for (let i = 0; i < beats.length; i++) {
        if (beats[i].end <= beats[i].start) {
          errors.push(`Beat ${i + 1} end (${beats[i].end}) must be > start (${beats[i].start})`);
        }
        if (i > 0 && Math.abs(beats[i].start - beats[i - 1].end) > 0.05) {
          errors.push(`Beat ${i + 1} not contiguous: prev end ${beats[i - 1].end} != start ${beats[i].start}`);
        }
        const bl = beats[i].line;
        if (!/camera\s*[:=]/i.test(bl)) errors.push(`Beat ${i + 1} missing camera`);
        if (!/seam\s*[:=]/i.test(bl)) errors.push(`Beat ${i + 1} missing seam`);
        if (!/(?:sfx|mood)\s*[:=]/i.test(bl)) errors.push(`Beat ${i + 1} missing sfx mood`);
        // Validate expr values
        const em = bl.match(/\bexpr\s*[:=]\s*["']?([a-zA-Z0-9_]+)["']?/i);
        if (!em) {
          errors.push(`Beat ${i + 1} missing expr`);
        } else {
          const val = em[1];
          if (val !== val.toLowerCase()) {
            errors.push(`Beat ${i + 1} expr '${val}' must be lowercase`);
          } else if (!exprKeys.has(val)) {
            errors.push(`Beat ${i + 1} expr '${val}' not in engine/rig2d.js EXPR keys`);
          }
        }
        // Validate cast subset HERO, JAKE, MAYA
        const cm = bl.match(/\bcast\s*[:=]\s*\[?([^|;\n\]]+)/i);
        if (cm) {
          const tokens = cm[1].split(/[,&\s/]+/).map((s) => s.trim().toUpperCase()).filter(Boolean);
          for (const tk of tokens) {
            if (!['HERO', 'JAKE', 'MAYA', 'NONE'].includes(tk)) {
              errors.push(`Beat ${i + 1} invalid cast '${tk}' (only HERO, JAKE, MAYA allowed)`);
            }
          }
        }
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return { ok: true, text };
}
