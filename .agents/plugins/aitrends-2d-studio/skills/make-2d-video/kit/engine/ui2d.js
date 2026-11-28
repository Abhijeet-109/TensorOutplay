// engine/ui2d.js — on-screen graphics: titles, data cards, counters, callouts, blueprint diagrams, end screen, captions.
import { E, S, V, clamp, lerp, prog, ease, alpha, shade, mix, seg, circle, ring, rr, poly, text, measure, glow, linGrad, FONTS } from './core.js';
import { drawFigure, POSES } from './rig2d.js';

const fadeIO = (t, dur, inT = 0.35, outT = 0.35) => clamp(Math.min(t / inT, (dur - t) / outT));

// Big glowing title: "WHAT IF ONE SECOND / FELT LIKE FOREVER?" (+ optional part label)
export function titleCard(g, t, o = {}) {
  const { lines = ['WHAT IF', 'TITLE GOES HERE?'], sub = null, dur = 4, y = E.H / 2 } = o; const ui = S().ui;
  const a = fadeIO(t, dur, 0.5, 0.5); if (a <= 0) return;
  const s = 1 + 0.025 * t, big = V(96, 92), small = V(54, 52);
  g.save(); g.globalAlpha *= a; g.translate(E.W / 2, y); g.scale(s, s);
  const fit = (str, size) => Math.min(size, (E.W * 0.86) / Math.max(1, measure(g, str, size) / size));
  const sizes = lines.map((ln, i) => fit(ln, i === lines.length - 1 ? big : small));
  const gaps = sizes.slice(1).map((s2, i) => (sizes[i] + s2) * 0.62), totalH = gaps.reduce((a, b) => a + b, 0);
  let yy = -totalH / 2 - (sub ? big * 0.45 : 0);
  lines.forEach((ln, i) => { const isBig = i === lines.length - 1; text(g, ln, 0, yy, { size: sizes[i], color: isBig ? ui.gold : ui.cream, glow: 30, glowColor: 'rgba(255,120,40,.85)', spacing: isBig ? 3 : 4 }); yy += gaps[i] ?? sizes[i] * 0.9; });
  if (sub) { g.fillStyle = alpha(ui.cream, 0.55); g.fillRect(-E.W * 0.22, yy - big * 0.32, E.W * 0.44, 3); text(g, sub, 0, yy + big * 0.32, { size: small * 1.05, color: ui.accent, glow: 24, glowColor: 'rgba(255,80,60,.7)', spacing: 3 }); }
  g.restore();
}
// Glowing single question / chapter line ("IS ANY OF THIS REAL?")
export function bigLine(g, t, o = {}) { const { str = 'IS ANY OF THIS REAL?', dur = 3, y = E.H / 2, size = V(84, 76), color = S().ui.gold } = o; const a = fadeIO(t, dur, 0.4, 0.4); if (a <= 0) return; const sz = Math.min(size, (E.W * 0.88) / Math.max(1, measure(g, str, size) / size)); text(g, str, E.W / 2, y, { size: sz, color, glow: 30, glowColor: alpha(color, 0.7), alpha: a, spacing: 2 }); }
// Corner badge e.g. "100x" (slow-motion factor) or "DAY 3"
export function badge(g, o = {}) { const { str = '100x', x = E.W - V(90, 70), y = V(110, 150), color = S().ui.gold, size = V(38, 44), a = 1 } = o; text(g, str, x, y, { size, color, glow: 18, glowColor: alpha(color, 0.6), align: 'right', alpha: a, font: FONTS.ui, weight: 900 }); }
// timing / measurement readout e.g. "0.20 s", "NORMAL: 0.25 s"
export function readout(g, o = {}) {
  const { label = null, value = '0.20 s', x = 200, y = E.H - 200, color = S().ui.gold, size = V(46, 52), a = 1, align = 'left' } = o;
  const ls = size * 0.42, lw = label ? measure(g, label, ls, FONTS.ui, 900, 2) + 28 : 0, vw = measure(g, value, size, FONTS.ui, 900), tot = lw + vw;
  let xx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x;
  g.save(); g.globalAlpha *= a;
  if (label) text(g, label, xx, y + size * 0.08, { size: ls, color: alpha(S().ui.cream, 0.8), font: FONTS.ui, weight: 900, align: 'left', spacing: 2 });
  text(g, value, xx + lw, y, { size, color, glow: 16, glowColor: alpha(color, 0.6), font: FONTS.ui, weight: 900, align: 'left' }); g.restore();
}
// Callout label with leader line pointing at something
export function callout(g, t, o = {}) { const { at = [E.W / 2, E.H / 2], to = [E.W / 2 + 200, E.H / 2 - 150], str = 'LABEL', color = S().ui.cream, size = V(30, 36), start = 0 } = o; const p = ease.out(prog(t, start, start + 0.5)); if (p <= 0) return; const ex = lerp(at[0], to[0], p), ey = lerp(at[1], to[1], p); circle(g, at[0], at[1], 6, color); seg(g, [at, [ex, ey]], 2, alpha(color, 0.8)); text(g, str, to[0] + (to[0] > at[0] ? 12 : -12), to[1], { size, color, font: FONTS.ui, weight: 900, align: to[0] > at[0] ? 'left' : 'right', alpha: clamp((p - 0.6) / 0.4), spacing: 1.5 }); }
// Dimension line with arrows: "30 m"
export function dimension(g, t, o = {}) { const { x1, y1, x2, y2, str = '30 m', color = S().ui.gold, start = 0 } = o; const p = ease.out(prog(t, start, start + 0.6)); if (p <= 0) return; const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p); seg(g, [[x1, y1], [ex, ey]], 3, color); const ang = Math.atan2(y2 - y1, x2 - x1), ar = (x, y, a) => poly(g, [[x, y], [x - Math.cos(a - 0.4) * 16, y - Math.sin(a - 0.4) * 16], [x - Math.cos(a + 0.4) * 16, y - Math.sin(a + 0.4) * 16]], color); ar(x1, y1, ang + Math.PI); if (p > 0.98) ar(x2, y2, ang); text(g, str, (x1 + x2) / 2 + 24, (y1 + y2) / 2, { size: V(40, 46), color, font: FONTS.ui, weight: 900, align: 'left', glow: 12, glowColor: alpha(color, 0.6), alpha: clamp((p - 0.5) * 2) }); }
// Data card: title, subtitle, animated counter + curve drawing on
export function dataCard(g, t, o = {}) {
  const { title = 'SUBJECT 11 · MAX', subtitle = 'SPEED FACTOR', from = 10, to = 12.4, decimals = 1, unit = 'x', start = 0.4, dur = 2, labels = [[0, null], [0.55, null], [1, null]], shape = 1.7, arrow = true, inDur = 0.35, total = 99 } = o;
  const ui = S().ui; const aIn = ease.out(prog(t, 0, inDur)) * clamp((total - t) / 0.3); if (aIn <= 0) return;
  const cw = V(1300, 940), ch = V(700, 760), cx = (E.W - cw) / 2, cy = (E.H - ch) / 2;
  g.save(); g.globalAlpha *= aIn; g.translate(E.W / 2, E.H / 2); const sc = 0.92 + 0.08 * ease.outBack(prog(t, 0, inDur + 0.1)); g.scale(sc, sc); g.translate(-E.W / 2, -E.H / 2);
  rr(g, cx, cy, cw, ch, 28); g.fillStyle = ui.card; g.fill(); g.strokeStyle = ui.cardLine; g.lineWidth = 2.5; g.stroke();
  text(g, title, cx + 70, cy + 92, { size: V(46, 48), color: ui.text, font: FONTS.ui, weight: 900, align: 'left' });
  text(g, subtitle, cx + 72, cy + 136, { size: V(22, 26), color: ui.sub, font: FONTS.ui, weight: 900, align: 'left', spacing: 2 });
  for (let i = 0; i < 4; i++) { g.fillStyle = alpha(ui.text, 0.08); g.fillRect(cx + 70, cy + ch * 0.36 + i * ch * 0.14, cw - 140, 2); }
  const p = ease.inOut(prog(t, start, start + dur)), v = lerp(from, to, p);
  const valStr = v.toFixed(decimals) + unit; const vx = cx + cw - (arrow ? 120 : 70);
  text(g, valStr, vx, cy + 108, { size: V(84, 88), color: ui.accent, font: FONTS.ui, weight: 900, align: 'right', glow: 22, glowColor: alpha(ui.accent, 0.5) });
  if (arrow) poly(g, to >= from ? [[vx + 18, cy + 120], [vx + 54, cy + 120], [vx + 36, cy + 88]] : [[vx + 18, cy + 92], [vx + 54, cy + 92], [vx + 36, cy + 124]], ui.accent);
  const x0 = cx + 110, x1 = cx + cw - 110, y0 = cy + ch - 90, y1 = cy + ch * 0.33;
  const pt = (u) => [lerp(x0, x1, u), lerp(y0, y1, Math.pow(u, shape))];
  g.strokeStyle = ui.accent; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 120; i++) { const [x, y] = pt((i / 120) * p); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  const [hx, hy] = pt(p); glow(g, hx, hy, 60, ui.accent, 0.8);
  for (const [u, lab] of labels) { if (p + 0.001 < u) continue; const [lx, ly] = pt(u); const s = lab ?? lerp(from, to, u).toFixed(decimals) + unit; text(g, s, lx, ly - 28, { size: V(30, 34), color: mix(ui.accent, '#ffffff', 0.7), font: FONTS.ui, weight: 900, alpha: clamp((p - u + 0.06) / 0.06) }); }
  g.restore();
}
// Horizontal comparison bars: [{label:'REAL', v:0.3}, {label:'FELT', v:0.9}]
export function compareBars(g, t, o = {}) { const { rows = [{ label: 'REAL', v: 0.3 }, { label: 'FELT', v: 0.9 }], x = V(220, 120), y = E.H - V(250, 520), w = V(700, 840), start = 0, color = S().ui.blueprint } = o; rows.forEach((r, i) => { const p = ease.out(prog(t, start + i * 0.3, start + i * 0.3 + 1)); const yy = y + i * 60; text(g, r.label, x, yy, { size: V(24, 30), color: alpha(S().ui.cream, 0.8), font: FONTS.ui, weight: 900, align: 'left', spacing: 2 }); rr(g, x + 120, yy - 10, w, 20, 10); g.fillStyle = alpha(color, 0.15); g.fill(); rr(g, x + 120, yy - 10, Math.max(20, w * r.v * p), 20, 10); g.fillStyle = r.color || color; g.fill(); }); }
// Progress / timeline meter (e.g. TIME vs MEMORY strips)
export function meter(g, t, o = {}) { const { x = 200, y = 300, w = E.W - 400, ticks = 40, label = 'TIME', color = S().ui.gold, start = 0, speed = 1 } = o; text(g, label, x, y - 50, { size: V(40, 44), color, align: 'left', glow: 14, glowColor: alpha(color, 0.5) }); rr(g, x, y - 26, w, 52, 10); g.fillStyle = alpha(color, 0.08); g.fill(); for (let i = 0; i <= ticks; i++) { const big = i % 5 === 0, xx = x + 20 + ((w - 40) * i) / ticks, on = (t - start) * speed * ticks > i; seg(g, [[xx, y - (big ? 18 : 9)], [xx, y + (big ? 18 : 9)]], big ? 4 : 2, alpha(color, on ? 1 : 0.35)); } }
// Blueprint style: dark navy backdrop + faint grid; draw your diagram in bpStroke() colour with seg/ring
export function blueprint(g, o = {}) { const { grid = 60, a = 0.07 } = o; const ui = S().ui; g.fillStyle = ui.bpBg; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); g.strokeStyle = alpha(ui.blueprint, a); g.lineWidth = 1; for (let x = 0; x <= E.W; x += grid) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); } for (let y = 0; y <= E.H; y += grid) { g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); } }
export const bpStroke = () => S().ui.blueprint;
// line-art stick figure for blueprint/diagram segments
export function lineFigure(g, o = {}) { const { x, y, s = 1, pose = POSES.stand, color = '#e8f0ff', facing = 1 } = o; const p = pose; g.save(); g.translate(x, y); g.scale(s * facing, s); g.strokeStyle = color; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round'; const L = (pts) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach(q => g.lineTo(...q)); g.stroke(); }; L([p.sh, p.hip]); L([p.hip, p.kF, p.fF]); L([p.hip, p.kB, p.fB]); L([p.sh, p.eF, p.hF]); L([p.sh, p.eB, p.hB]); g.beginPath(); g.arc(p.head[0], p.head[1], 22, 0, Math.PI * 2); g.stroke(); g.restore(); }
// Speech/comment bubble with dots (used on end screens)
export function bubble(g, x, y, o = {}) { const { w = 120, h = 70, color = '#f4efe6', dots = true, str = null } = o; rr(g, x - w / 2, y - h / 2, w, h, h / 2); g.fillStyle = color; g.fill(); poly(g, [[x - w * 0.25, y + h / 2 - 4], [x - w * 0.38, y + h / 2 + 18], [x - w * 0.08, y + h / 2 - 4]], color); if (dots && !str) for (let i = -1; i <= 1; i++) circle(g, x + i * w * 0.2, y, h * 0.09, S().ink); if (str) text(g, str, x, y + 2, { size: h * 0.42, color: S().ink, font: FONTS.ui, weight: 900 }); }
// End screen: question + comment bubble + subscribe pill + the whole cast lined up
export function endScreen(g, t, o = {}) {
  const { question = 'What would YOU do?', cast = [], moodColors = ['#1b1426', '#2a1a2e', '#4a2a2a'], rim = '#ffb070' } = o; const ui = S().ui;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, moodColors); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  glow(g, E.W / 2, E.H * 0.9, E.W * 0.45, '#ff9a5a', 0.3);
  const a1 = ease.out(prog(t, 0.2, 0.8));
  text(g, question, E.W / 2, V(150, 360), { size: V(64, 66), font: FONTS.serif, weight: 900, italic: true, color: ui.cream, alpha: a1, glow: 18, glowColor: 'rgba(255,170,90,.5)' });
  bubble(g, E.W / 2 - V(260, 170), V(300, 560), { w: V(110, 130), h: V(60, 70) });
  const sp = ease.outBack(prog(t, 0.6, 1.1)); g.save(); g.translate(E.W / 2 + V(60, 60), V(300, 560)); g.scale(sp, sp); rr(g, -150, -38, 300, 76, 38); g.fillStyle = '#e0302a'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-104, 12); g.quadraticCurveTo(-104, -18, -92, -18); g.quadraticCurveTo(-80, -18, -80, 12); g.closePath(); g.fill(); circle(g, -92, 17, 5, '#fff'); text(g, 'Subscribe', 18, 2, { size: 34, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore();
  const n = cast.length, gap = Math.min(V(150, 120), (E.W * 0.85) / Math.max(1, n)), y0 = E.H - V(170, 420);
  cast.forEach((of, i) => { const k = ease.out(prog(t, 0.3 + i * 0.08, 0.7 + i * 0.08)); drawFigure(g, { x: E.W / 2 + (i - (n - 1) / 2) * gap, y: y0 + (1 - k) * 40, s: V(0.9, 1.05), facing: 1, outfit: of, pose: POSES.relaxed, expr: 'smile', alpha: k, rim: { color: rim, dir: [0, 1] } }); });
}
// Word-level captions (zero-collision spacing, mixed-case default for fast mobile legibility).
export function captions(g, globalT, o = {}) {
  const words = E.words; if (!words.length) return;
  const { y = V(E.H - 140, E.H * 0.78), size = V(54, 68), max = V(4, 3), color = '#ffffff', hi = S().ui.gold, uppercase = false, font = FONTS.ui } = o;
  let i = -1; for (let k = words.length - 1; k >= 0; k--) if (globalT >= words[k].start - 0.05) { if (globalT <= words[k].end + 0.35) i = k; break; } if (i < 0) return;
  const st = Math.floor(i / max) * max, group = words.slice(st, st + max);
  const strs = group.map(w => uppercase ? w.word.trim().toUpperCase() : w.word.trim());
  const padGap = (s) => s * 0.48; // accounts for stroke outline width (~0.18*s) so words never collide
  const rawW = strs.map(s => measure(g, s, size, font, 900)).reduce((a, b) => a + b, 0) + padGap(size) * Math.max(0, strs.length - 1);
  const sz = size * Math.min(1, (E.W * 0.86) / Math.max(1, rawW));
  const gap = padGap(sz), widths = strs.map(s => measure(g, s, sz, font, 900)), total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, strs.length - 1);
  let x = E.W / 2 - total / 2;
  strs.forEach((s, k) => {
    const cur = st + k === i, pop = cur ? 1 + 0.1 * ease.outBack(prog(globalT, group[k].start, group[k].start + 0.14)) : 1;
    g.save(); g.translate(x + widths[k] / 2, y); g.scale(pop, pop);
    text(g, s, 0, 2, { size: sz, font, weight: 900, color: 'rgba(0,0,0,.9)', stroke: sz * 0.2, strokeColor: 'rgba(0,0,0,.9)' });
    text(g, s, 0, 0, { size: sz, font, weight: 900, color: cur ? hi : color, stroke: sz * 0.16, strokeColor: '#07060a' });
    g.restore(); x += widths[k] + gap;
  });
}

// ---------- reference-grade infographic & HUD modules ----------
// Clean documentary typography header by default (set boxed: true only for in-world UIs like radarMap)
export function hudHeader(g, t, o = {}) {
  const { title = 'TELEMETRY', status = 'LIVE', x = E.W / 2, y = V(120, 220), w = V(680, 920), dotColor = S().ui.gold, accent = S().ui.cream, boxed = false } = o;
  if (!boxed) {
    text(g, title, x, y - 20, { size: V(22, 30), font: FONTS.ui, weight: 900, color: alpha(accent, 0.78), spacing: 3.5 });
    if (status) text(g, status, x, y + 28, { size: V(44, 54), font: FONTS.title, weight: 700, color: dotColor, glow: 22, glowColor: alpha(dotColor, 0.55), spacing: 2 });
    return;
  }
  rr(g, x - w / 2, y - 34, w, 68, 16); g.fillStyle = 'rgba(10,14,24,0.82)'; g.fill();
  g.strokeStyle = alpha(accent, 0.18); g.lineWidth = 2; g.stroke();
  text(g, title, x - w / 2 + 32, y + 1, { size: V(26, 28), font: FONTS.ui, weight: 900, color: accent, align: 'left', spacing: 2 });
  if (status) {
    const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 6)), stSz = V(24, 26);
    const stW = measure(g, status, stSz, FONTS.ui, 900, 2);
    circle(g, x + w / 2 - 32 - stW - 26, y, 7, alpha(dotColor, pulse));
    text(g, status, x + w / 2 - 32, y + 1, { size: stSz, font: FONTS.ui, weight: 900, color: dotColor, align: 'right', spacing: 2 });
  }
}
// Live ICU ECG cardiac monitor waveform (sweeping phosphor erase-bar, glowing stylus dot & bouncing BP/BPM readout)
export function ecgMonitor(g, t, o = {}) {
  const { x = E.W / 2 - 360, y = V(240, 480), w = 720, h = 380, bpm = 78, flatAt = null, color = '#a3ff47', label = 'ECG · HR', bp = null } = o;
  rr(g, x, y, w, h, 22); g.fillStyle = 'rgba(10,18,16,0.92)'; g.fill(); g.strokeStyle = alpha(color, 0.35); g.lineWidth = 2.5; g.stroke();
  g.strokeStyle = alpha(color, 0.08); g.lineWidth = 1;
  for (let gx = x + 30; gx < x + w; gx += 40) seg(g, [[gx, y + 16], [gx, y + h - 16]], 1, alpha(color, 0.08));
  for (let gy = y + 30; gy < y + h; gy += 40) seg(g, [[x + 16, gy], [x + w - 16, gy]], 1, alpha(color, 0.08));
  const flat = flatAt != null && t >= flatAt;
  const beats = bpm / 60;
  const beatBounce = flat ? 0 : Math.exp(-(((t * beats) % 1 - 0.14) ** 2) / 0.008);
  const liveBpm = flat ? 0 : Math.round(bpm + Math.sin(t * 2.8) * 4 + beatBounce * 3);
  const sysBp = bp ? bp[0] : Math.round(118 + Math.max(0, bpm - 72) * 0.45 + beatBounce * 4);
  const diaBp = bp ? bp[1] : Math.round(76 + Math.max(0, bpm - 72) * 0.25);

  text(g, label, x + 28, y + 40, { size: V(22, 26), font: FONTS.ui, weight: 900, color: alpha('#fff', 0.78), align: 'left', spacing: 2 });
  // Pulsing heart LED indicator + live bouncing BPM & BP
  circle(g, x + w - 190, y + 40, 8 + 4 * beatBounce, flat ? '#ef4444' : alpha(color, 0.55 + 0.45 * beatBounce));
  text(g, `${liveBpm} BPM`, x + w - 28, y + 38, { size: V(28, 32), font: FONTS.ui, weight: 900, color: flat ? '#ef4444' : color, align: 'right' });
  text(g, `${sysBp}/${diaBp} mmHg`, x + w - 28, y + 72, { size: V(18, 22), font: FONTS.ui, weight: 800, color: alpha('#cbd5e1', 0.8), align: 'right' });

  const cy = y + h * 0.62, span = w - 60, sweepU = (t * 0.45) % 1;
  const waveAt = (u) => {
    if (flat) return 0;
    const ph = (u * 2.6 * beats) % 1;
    if (ph > 0.12 && ph < 0.2) return -13 * Math.sin(((ph - 0.12) / 0.08) * Math.PI);
    if (ph >= 0.24 && ph < 0.28) return 19;
    if (ph >= 0.28 && ph < 0.34) return -(94 + beatBounce * 12) * Math.sin(((ph - 0.28) / 0.06) * Math.PI);
    if (ph >= 0.34 && ph < 0.39) return 28 * (1 - (ph - 0.34) / 0.05);
    if (ph >= 0.48 && ph < 0.62) return -19 * Math.sin(((ph - 0.48) / 0.14) * Math.PI);
    return 0;
  };
  const strokeCol = flat ? '#ef4444' : color;
  // Draw phosphor trail fading smoothly behind the sweeping monitor cursor
  const N = 160;
  for (let i = 1; i <= N; i++) {
    const u0 = (i - 1) / N, u1 = i / N;
    const age = (sweepU - u1 + 1) % 1;
    if (age < 0.07) continue; // crisp hospital erase gap ahead of sweeping stylus
    const fade = clamp(1 - age * 0.85, 0.22, 1);
    seg(g, [[x + 30 + u0 * span, cy + waveAt(u0)], [x + 30 + u1 * span, cy + waveAt(u1)]], 4, alpha(strokeCol, fade));
  }
  const hx = x + 30 + sweepU * span, hy = cy + waveAt(sweepU);
  glow(g, hx, hy, 28, strokeCol, 0.85);
  circle(g, hx, hy, 6.5, '#ffffff');
}
// Dual comparison thermometer / bar ("5x HOTTER" style)
export function thermometerCompare(g, t, o = {}) {
  const { left = { label: "SUN'S SURFACE", val: '~10,000 °F', ratio: 0.25, color: '#ffaa33' }, right = { label: 'LIGHTNING', val: '~50,000 °F', ratio: 0.95, color: '#a3ff47' }, badgeText = '5x', badgeSub = 'HOTTER', x = E.W / 2, y = V(540, 860), start = 0.2 } = o;
  const p = ease.power4Out(prog(t, start, start + 1.1)), sep = V(280, 250), h = V(360, 420);
  [[-sep, left], [sep, right]].forEach(([dx, d]) => {
    const cx = x + dx, topY = y - h / 2, botY = y + h / 2, fillH = h * d.ratio * p;
    text(g, d.label, cx, topY - 84, { size: 24, font: FONTS.ui, weight: 900, color: '#fff', spacing: 1.5 });
    rr(g, cx - 22, topY, 44, h, 22); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fill(); g.strokeStyle = alpha('#fff', 0.35); g.lineWidth = 3; g.stroke();
    rr(g, cx - 14, botY - Math.max(28, fillH), 28, Math.max(28, fillH), 14); g.fillStyle = d.color; g.fill();
    circle(g, cx, botY + 12, 34, d.color); glow(g, cx, botY + 12, 65, d.color, 0.35);
    rr(g, cx - 95, topY - 46, 190, 40, 12); g.fillStyle = 'rgba(12,16,24,0.9)'; g.fill(); g.strokeStyle = d.color; g.lineWidth = 2; g.stroke();
    text(g, d.val, cx, topY - 26, { size: 24, font: FONTS.ui, weight: 900, color: '#fff' });
  });
  const bp = ease.outBack(prog(t, start + 0.4, start + 0.8));
  if (bp > 0) { g.save(); g.translate(x, y); g.scale(bp, bp); text(g, badgeText, 0, -14, { size: 88, color: '#a3ff47', glow: 20, glowColor: 'rgba(163,255,71,0.6)' }); text(g, badgeSub, 0, 42, { size: 26, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 }); g.restore(); }
}
// Holographic projector frame with emitter bar, volumetric cone & scanlines
export function hologramBox(g, t, o = {}, drawContent = null) {
  const { x = E.W / 2, y = V(460, 820), w = V(520, 660), h = V(420, 620), color = '#4fd6d8', label = null, flicker = true } = o;
  const x0 = x - w / 2, y0 = y - h / 2, emY = y0 + h + 130, fl = flicker ? 0.92 + 0.08 * Math.sin(t * 28) : 1;
  if (label) text(g, label, x, y0 - 70, { size: V(48, 56), color: S().ui.gold, glow: 16, glowColor: alpha(S().ui.gold, 0.5) });
  g.save(); g.globalCompositeOperation = 'lighter';
  g.fillStyle = linGrad(g, x, emY, x, y0 + h, [alpha(color, 0.45 * fl), alpha(color, 0.08)]);
  poly(g, [[x - 80, emY], [x + 80, emY], [x0 + w, y0 + h], [x0, y0 + h]], g.fillStyle);
  glow(g, x, emY, 160, color, 0.5 * fl); g.restore();
  rr(g, x - 90, emY - 8, 180, 14, 7); g.fillStyle = mix(color, '#ffffff', 0.5); g.fill();
  g.save(); g.fillStyle = alpha(color, 0.16 * fl); g.fillRect(x0, y0, w, h);
  g.strokeStyle = alpha(color, 0.85); g.lineWidth = 2.5; g.strokeRect(x0, y0, w, h);
  for (const [cx, cy] of [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]]) circle(g, cx, cy, 6, mix(color, '#ffffff', 0.5));
  if (drawContent) { g.beginPath(); g.rect(x0, y0, w, h); g.clip(); drawContent(g, x, y, w, h); }
  g.fillStyle = alpha('#001518', 0.25); for (let sy = y0; sy < y0 + h; sy += 6) g.fillRect(x0, sy, w, 2);
  g.restore();
}
// Camcorder / X-Ray viewfinder frame with [ ] corner brackets & REC indicator
export function xrayFrame(g, t, o = {}, drawContent = null) {
  const { title = 'X-RAY · SCAN', rightLabel = 'ACTIVE', color = '#94f046', margin = V(70, 56), top = V(90, 220), bottom = V(90, 280) } = o;
  g.fillStyle = '#071217'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  if (drawContent) drawContent(g, t);
  const x0 = margin, y0 = top, x1 = E.W - margin, y1 = E.H - bottom, b = 46;
  g.strokeStyle = alpha('#ffffff', 0.75); g.lineWidth = 4;
  [[x0, y0 + b, x0, y0, x0 + b, y0], [x1 - b, y0, x1, y0, x1, y0 + b], [x0, y1 - b, x0, y1, x0 + b, y1], [x1 - b, y1, x1, y1, x1, y1 - b]].forEach(pts => seg(g, [[pts[0], pts[1]], [pts[2], pts[3]], [pts[4], pts[5]]], 4, alpha('#ffffff', 0.75)));
  text(g, title, x0 + 6, y0 - 26, { size: 26, font: FONTS.ui, weight: 900, color, align: 'left', spacing: 2 });
  text(g, rightLabel, x1 - 6, y0 - 26, { size: 26, font: FONTS.ui, weight: 900, color: '#ff5252', align: 'right', spacing: 2 });
  if (Math.sin(t * 5) > -0.3) circle(g, x0 + 28, y0 + 34, 8, '#ef4444');
  text(g, 'REC', x0 + 48, y0 + 35, { size: 22, font: FONTS.ui, weight: 900, color: alpha('#fff', 0.85), align: 'left' });
}
// Rotating 2.5D glowing DNA Double Helix hologram
export function dnaHelix(g, t, o = {}) {
  const { x = E.W / 2, y = V(540, 880), h = V(520, 620), w = 130, pairs = 18, c1 = '#7ee8ff', c2 = '#ffd47e', speed = 2.2 } = o;
  for (let i = 0; i < pairs; i++) {
    const u = i / (pairs - 1), yy = lerp(y - h / 2, y + h / 2, u), ang = u * Math.PI * 3.2 - t * speed;
    const x1 = x + Math.sin(ang) * w, x2 = x - Math.sin(ang) * w, z1 = Math.cos(ang), z2 = -z1;
    seg(g, [[x1, yy], [x2, yy]], 2.5, alpha('#ffffff', 0.25));
    const node = (nx, nz, col) => { const r = (7 + nz * 3.5); circle(g, nx, yy, r, alpha(col, 0.55 + 0.45 * (nz * 0.5 + 0.5))); if (nz > 0.3) glow(g, nx, yy, r * 3, col, 0.35); };
    if (z1 < z2) { node(x1, z1, c1); node(x2, z2, c2); } else { node(x2, z2, c2); node(x1, z1, c1); }
  }
}
// Tactical Storm / Hazard Radar Map with animated YOU sonar pulse & severity bar
export function radarMap(g, t, o = {}) {
  const { x = E.W / 2, y = V(540, 920), title = 'STORM RADAR', status = 'LIVE', you = [0, 0], target = [140, 110], stormDrift = 1 } = o;
  g.fillStyle = '#0d1824'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.save(); g.translate(x, y); g.rotate(-0.18);
  g.strokeStyle = 'rgba(130,180,230,0.12)'; g.lineWidth = 2;
  for (let gx = -900; gx <= 900; gx += 75) seg(g, [[gx, -1100], [gx, 1100]], 1.5, 'rgba(130,180,230,0.1)');
  for (let gy = -1100; gy <= 1100; gy += 75) seg(g, [[-900, gy], [900, gy]], 1.5, 'rgba(130,180,230,0.1)');
  seg(g, [[-900, 120], [900, -180]], 10, 'rgba(100,145,195,0.35)');
  seg(g, [[-220, -1000], [180, 1000]], 10, 'rgba(100,145,195,0.35)');
  const sx = -180 + Math.sin(t * 0.7) * 40 * stormDrift, sy = -240 + Math.cos(t * 0.5) * 25;
  glow(g, sx, sy, 360, '#22c55e', 0.32); glow(g, sx + 30, sy + 10, 240, '#f59e0b', 0.45); glow(g, sx + 70, sy - 20, 130, '#ec4899', 0.55);
  g.restore();
  const [yx, yy] = [x + you[0], y + you[1]];
  for (let k = 0; k < 3; k++) { const ph = (t * 0.9 + k / 3) % 1; ring(g, yx, yy, 24 + ph * 95, 3, alpha('#a3ff47', 0.65 * (1 - ph))); }
  circle(g, yx, yy, 18, '#fff'); circle(g, yx, yy, 12, '#a3ff47');
  text(g, 'YOU', yx, yy - 48, { size: 22, font: FONTS.ui, weight: 900, color: '#fde047', stroke: 5, strokeColor: '#09111a' });
  rr(g, x + target[0] - 26, y + target[1] - 26, 52, 52, 12); g.fillStyle = '#fff'; g.fill();
  poly(g, [[x + target[0], y + target[1] - 14], [x + target[0] - 14, y + target[1] + 2], [x + target[0] + 14, y + target[1] + 2]], '#111');
  g.fillStyle = '#111'; g.fillRect(x + target[0] - 10, y + target[1] + 2, 20, 14);
  hudHeader(g, t, { title, status, y: V(110, 220), boxed: true, dotColor: '#ef4444' });
  const bw = V(540, 760), by = V(E.H - 120, E.H - 360);
  rr(g, x - bw / 2 - 40, by - 22, bw + 80, 44, 22); g.fillStyle = 'rgba(10,14,24,0.85)'; g.fill();
  rr(g, x - bw / 2 + 40, by - 6, bw - 80, 12, 6); g.fillStyle = linGrad(g, x - bw / 2, 0, x + bw / 2, 0, ['#22c55e', '#f59e0b', '#ec4899']); g.fill();
  text(g, 'LIGHT', x - bw / 2 + 24, by + 1, { size: 18, font: FONTS.ui, weight: 900, color: '#cbd5e1', align: 'right' });
  text(g, 'HEAVY', x + bw / 2 - 24, by + 1, { size: 18, font: FONTS.ui, weight: 900, color: '#cbd5e1', align: 'left' });
}
