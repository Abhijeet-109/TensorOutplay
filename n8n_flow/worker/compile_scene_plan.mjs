#!/usr/bin/env node
/**
 * Deterministic compiler: timeline/scene_plan.json (+ optional audio/cues.json)
 * -> story/shots.json + scenes/shots/01_compiled.js
 *
 * Usage: node compile_scene_plan.mjs --project projects/<slug>
 * (cwd: aitrends-2d-studio or repo root)
 */
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  let projectArg = '';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--project' && argv[i + 1]) {
      projectArg = argv[i + 1];
      i++;
    }
  }
  if (!projectArg) throw new Error('Missing --project <dir>');
  return path.resolve(projectArg);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function mapTr(tr) {
  const allowed = new Set(['cut', 'fade', 'dipWhite', 'flash', 'whip', 'zoom', 'cutCurve', 'zoomThrough', 'inverseZoom', 'rackFocus']);
  const t = String(tr || 'cutCurve');
  if (t === 'crossFade') return { type: 'fade', dur: 0.2 };
  if (t === 'impact') return { type: 'flash', dur: 0.14 };
  if (!allowed.has(t) || t === 'dip') return { type: 'cutCurve', dur: 0.18 };
  if (t === 'cut') return { type: 'cut' };
  return { type: t, dur: 0.2 };
}

function mapCam(cam) {
  const allowed = new Set(['dollyIn', 'dollyOut', 'pushFast', 'panLeft', 'panRight', 'tiltUp', 'tiltDown', 'handheld', 'impact']);
  const m = String(cam?.move || 'dollyIn');
  return allowed.has(m) ? m : 'dollyIn';
}

const VALID_SFX = new Set([
  'whoosh', 'swish', 'impact', 'hit', 'riser', 'slowmo', 'freeze', 'tick', 'clock', 'heartbeat',
  'pop', 'blip', 'counter', 'ding', 'shimmer', 'stinger', 'footstep', 'kick', 'whistle', 'carpass',
  'phonebuzz', 'phonering', 'cheer', 'applause', 'murmur', 'rain', 'thunder', 'wind', 'roomtone',
  'city', 'hum', 'powerup', 'glitch', 'flash', 'buzz', 'crash',
]);

function mapSfx(rawName) {
  const n = String(rawName || '').toLowerCase().trim();
  if (VALID_SFX.has(n)) return n;
  if (/impact|sub|slam|snap/.test(n)) return 'impact';
  if (/hit|punch|thud/.test(n)) return 'hit';
  if (/riser|rise|build|swell/.test(n)) return 'riser';
  if (/thunder|boom|rumble/.test(n)) return 'thunder';
  if (/wind|gust|roar|scream/.test(n)) return 'wind';
  if (/heart|pulse/.test(n)) return 'heartbeat';
  if (/crash|shatter|glass|debris|break/.test(n)) return 'crash';
  if (/tick|clock|timer/.test(n)) return 'tick';
  if (/glitch|static/.test(n)) return 'glitch';
  if (/flash/.test(n)) return 'flash';
  if (/hum|drone|thrum|resonan/.test(n)) return 'hum';
  if (/sting|brand/.test(n)) return 'stinger';
  if (/city|siren/.test(n)) return 'city';
  if (/freeze|silence|vacuum/.test(n)) return 'freeze';
  if (/rain|water|ocean/.test(n)) return 'rain';
  return 'whoosh';
}

export function compileProject(projDir) {
  const planPath = path.join(projDir, 'timeline', 'scene_plan.json');
  if (!fs.existsSync(planPath)) {
    return { compiled: false, reason: 'No timeline/scene_plan.json' };
  }
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  const shots = Array.isArray(plan.shots) ? plan.shots : [];
  if (shots.length === 0) throw new Error('scene_plan.json has 0 shots');

  const cuesPath = path.join(projDir, 'audio', 'cues.json');
  const cues = fs.existsSync(cuesPath) ? JSON.parse(fs.readFileSync(cuesPath, 'utf8')) : null;
  const sfxByShot = new Map();
  if (cues && Array.isArray(cues.sfx)) {
    for (const s of cues.sfx) {
      const sid = String(s.shot || '');
      if (!sfxByShot.has(sid)) sfxByShot.set(sid, []);
      sfxByShot.get(sid).push(s);
    }
  }

  let config = { title: path.basename(projDir) };
  const cfgPath = path.join(projDir, 'config.json');
  if (fs.existsSync(cfgPath)) {
    try { config = JSON.parse(fs.readFileSync(cfgPath, 'utf8')); } catch {}
  }

  const totalDur = Number(plan.duration || shots[shots.length - 1].t1 || 48);
  const storyShots = shots.map((s, idx) => {
    const start = Number(s.t0 ?? 0);
    const end = Number(s.t1 ?? start + 2);
    const prevTr = idx === 0 ? { type: 'cut' } : mapTr(shots[idx - 1].tr);
    const localSfx = (sfxByShot.get(s.id) || []).map((x) => ({
      name: mapSfx(x.name),
      at: clamp(Number(x.t ?? start) - start, 0, Math.max(0.1, end - start - 0.05)),
      gain: Number(x.gain_db ?? -6),
    }));
    const hudLine = Array.isArray(s.hud) && s.hud[0]?.text ? String(s.hud[0].text) : '';
    return {
      id: String(s.id || `S${String(idx + 1).padStart(2, '0')}`),
      start: Number(start.toFixed(2)),
      end: Number(end.toFixed(2)),
      in: prevTr,
      line: hudLine,
      amb: { name: cues?.tone === 'horror' ? 'hum' : 'roomtone', gain: -24 },
      sfx: localSfx,
    };
  });

  const shotsJson = {
    title: String(config.title || path.basename(projDir)),
    duration: Number(totalDur.toFixed(2)),
    music: [
      {
        start: 0.0,
        end: Number(totalDur.toFixed(2)),
        mood: cues?.tone === 'horror' ? 'tension' : 'mystery',
        intensity: 0.65,
      },
    ],
    shots: storyShots,
  };

  fs.mkdirSync(path.join(projDir, 'story'), { recursive: true });
  fs.writeFileSync(path.join(projDir, 'story', 'shots.json'), JSON.stringify(shotsJson, null, 2), 'utf8');

  const hasEarth = shots.some((s) => (s.layers || []).some((l) => String(l.asset).includes('EARTH')) || String(s.set?.bg || '').includes('EARTH'));
  const hasSun = shots.some((s) => (s.layers || []).some((l) => String(l.asset).includes('SUN')));
  const hasMoon = shots.some((s) => (s.layers || []).some((l) => String(l.asset).includes('MOON')));

  const lines = [
    '// Auto-generated deterministically from timeline/scene_plan.json',
    "import { registerShot, clamp, lerp, prog, ease, cameraRig, layer, circle, rr, glow, radGrad, text, FONTS, rng } from '/engine/core.js';",
    "import { drawFigure, bigFace, POSES, blinkAt } from '/engine/rig2d.js';",
    "import { hudHeader } from '/engine/ui2d.js';",
    "import { HERO, JAKE, MAYA } from '../cast.js';",
  ];
  if (hasEarth) lines.push("import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';");
  if (hasSun) lines.push("import { drawDetailedSun } from '/shared_assets/sun/sun_detailed_CANONICAL.js';");
  if (hasMoon) lines.push("import { drawDetailedMoon } from '/shared_assets/moon/moon_detailed.js';");
  lines.push('');

  lines.push(`const PLAN = ${JSON.stringify({ shots: shots.map((s) => ({ ...s, _cam: mapCam(s.cam) })) })};`);
  lines.push(`
const CAST_MAP = { HERO, JAKE, MAYA };
const COLORS = { red: '#ef4444', gold: '#ffaa00', cyan: '#7ee8ff', green: '#22c55e', white: '#f4efe6' };

function drawSky(g, W, H, bgName, t, seedBase) {
  const isNight = /night|space|dark/i.test(String(bgName || 'night'));
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, isNight ? '#050814' : '#0b132b');
  gr.addColorStop(0.65, isNight ? '#0a1128' : '#1b263b');
  gr.addColorStop(1, '#080c18');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  const rand = rng(seedBase);
  for (let i = 0; i < 42; i++) {
    const sx = rand() * W, sy = rand() * (H * 0.72), sr = 1 + rand() * 2.2;
    const tw = 0.45 + 0.55 * Math.sin(t * (1.2 + rand() * 2.0) + i);
    g.fillStyle = \`rgba(244, 239, 230, \${(tw * 0.75).toFixed(2)})\`;
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  }
}

function valAt(timeline, lt, fallback) {
  if (!Array.isArray(timeline) || timeline.length === 0) return fallback;
  let cur = timeline[0].v ?? fallback;
  for (const k of timeline) {
    if (lt >= Number(k.t ?? 0)) cur = k.v ?? cur;
  }
  return cur;
}

function isTalking(talkWin, lt) {
  if (!Array.isArray(talkWin)) return false;
  return talkWin.some((w) => Array.isArray(w) && lt >= Number(w[0]) && lt <= Number(w[1]));
}

for (let idx = 0; idx < PLAN.shots.length; idx++) {
  const s = PLAN.shots[idx];
  registerShot(String(s.id), {
    draw(g, lt, info) {
      const W = 1080, H = 1920, GY = Number(PLAN.gy || 1760);
      const cam = cameraRig(lt, Math.max(0.2, info.dur), s._cam || 'dollyIn', { amt: 0.7, focusY: 1100 });
      layer(g, cam, 0.2, (gg) => {
        drawSky(gg, W, H, s.set?.bg, info.globalT, 100 + idx * 17);
      });
      layer(g, cam, 0.65, (gg) => {
        // Subtle horizon ground plane
        const fg = gg.createLinearGradient(0, GY - 40, 0, H);
        fg.addColorStop(0, 'rgba(15, 23, 42, 0.0)');
        fg.addColorStop(0.15, 'rgba(15, 23, 42, 0.85)');
        fg.addColorStop(1, '#060913');
        gg.fillStyle = fg;
        gg.fillRect(0, GY - 40, W, H - GY + 40);
        for (const l of (s.layers || [])) {
          const aid = String(l.asset || '');
          const lx = Number(l.x ?? 540), ly = Number(l.y ?? 520), sc = Number(l.scale ?? 1.0);
          if (aid.includes('EARTH') && typeof drawDetailedEarth === 'function') {
            drawDetailedEarth(gg, lx, ly, 210 * sc, info.globalT, {});
          } else if (aid.includes('SUN') && typeof drawDetailedSun === 'function') {
            drawDetailedSun(gg, { cx: lx, cy: ly, r: 190 * sc, t: info.globalT });
          } else if (aid.includes('MOON') && typeof drawDetailedMoon === 'function') {
            drawDetailedMoon(gg, lx, ly, 160 * sc, info.globalT, {});
          } else {
            gg.save();
            gg.shadowColor = COLORS.cyan;
            gg.shadowBlur = 14;
            rr(gg, lx - 90 * sc, ly - 55 * sc, 180 * sc, 110 * sc, 16);
            gg.fillStyle = 'rgba(30, 41, 59, 0.85)';
            gg.fill();
            gg.strokeStyle = 'rgba(126, 232, 255, 0.55)';
            gg.lineWidth = 2.5;
            gg.stroke();
            gg.restore();
          }
        }
      });
      layer(g, cam, 1.0, (gg) => {
        for (const c of (s.chars || [])) {
          const cast = CAST_MAP[c.id] || HERO;
          const posMap = { left: 320, center: 540, right: 760 };
          const cx = typeof c.x === 'number' ? c.x : (posMap[String(c.x)] ?? (Number(c.x) || 540));
          const sc = Number(c.scale ?? 1.0) * 1.45;
          const poseName = valAt(c.pose, lt, 'stand');
          const exprName = valAt(c.expr, lt, 'neutral');
          const talk = isTalking(c.talk, lt);
          const blink = c.blink !== false ? blinkAt(lt, 2.2) : false;
          if (c.framing === 'bigFace') {
            bigFace(gg, 540, 820, 260, { outfit: cast, expr: exprName, talk, blink });
          } else {
            gg.fillStyle = 'rgba(0,0,0,0.35)';
            gg.beginPath(); gg.ellipse(cx, GY + 2, 34 * sc, 6 * sc, 0, 0, Math.PI * 2); gg.fill();
            drawFigure(gg, {
              x: cx,
              y: GY,
              s: sc,
              outfit: cast,
              pose: POSES[poseName] || POSES.stand,
              expr: exprName,
              talk,
              blink,
            });
          }
        }
      });
      for (const h of (s.hud || [])) {
        const col = COLORS[h.color] || COLORS.cyan;
        const txt = String(h.text || '');
        const hy = Number(h.y ?? 250);
        const posMap = { left: 320, center: 540, right: 760 };
        const hx = typeof h.x === 'number' ? h.x : (posMap[String(h.x)] ?? (Number(h.x) || 540));
        text(g, txt, hx, hy, { size: Math.max(54, Number(h.size || 72)), font: FONTS.ui, weight: 900, color: col, glow: 12, glowColor: col });
      }
    },
  });
}
`);

  const shotsDir = path.join(projDir, 'scenes', 'shots');
  fs.mkdirSync(shotsDir, { recursive: true });
  const outJs = path.join(shotsDir, '01_compiled.js');
  fs.writeFileSync(outJs, lines.join('\n'), 'utf8');
  return { compiled: true, shots: shots.length, outJs };
}

const isMain = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (isMain) {
  const projDir = parseArgs(process.argv.slice(2));
  const res = compileProject(projDir);
  console.log(JSON.stringify(res));
}
