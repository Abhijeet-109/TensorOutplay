// engine/rig2d.js — the stick-figure character rig (2D canvas).
// Local space: feet on y=0, up is -y, the figure faces +x. Base height ≈ 240 units (s = 1).
// Points: head, sh (neck/shoulder), hip, eF/hF = near elbow/hand, eB/hB = far elbow/hand,
//         kF/fF = near knee/foot, kB/fB = far knee/foot.
import { E, S, clamp, lerp, mixVal, seg, circle, ring, alpha, shade, mix, rr, poly, ease } from './core.js';

const P = (o) => o;
export const POSES = {
  stand:      P({ head: [3, -208], sh: [0, -174], hip: [0, -100], eF: [9, -137], hF: [13, -101], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  relaxed:    P({ head: [4, -207], sh: [1, -173], hip: [0, -100], eF: [12, -138], hF: [20, -106], eB: [-8, -137], hB: [-14, -104], kF: [8, -50], fF: [10, 0], kB: [-4, -50], fB: [-12, 0] }),
  talk:       P({ head: [5, -208], sh: [1, -174], hip: [0, -100], eF: [22, -132], hF: [42, -146], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  explain:    P({ head: [5, -208], sh: [1, -174], hip: [0, -100], eF: [24, -136], hF: [46, -156], eB: [16, -134], hB: [34, -148], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  point:      P({ head: [5, -208], sh: [1, -174], hip: [0, -100], eF: [34, -170], hF: [68, -172], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [6, 0], kB: [-6, -50], fB: [-12, 0] }),
  pointUp:    P({ head: [4, -209], sh: [1, -174], hip: [0, -100], eF: [18, -206], hF: [22, -246], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  wave:       P({ head: [4, -209], sh: [1, -174], hip: [0, -100], eF: [28, -196], hF: [36, -236], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  cheer:      P({ head: [3, -212], sh: [0, -176], hip: [0, -100], eF: [22, -206], hF: [36, -246], eB: [-20, -206], hB: [-32, -246], kF: [10, -50], fF: [16, 0], kB: [-10, -50], fB: [-16, 0] }),
  handsOnHead:P({ head: [3, -208], sh: [0, -174], hip: [0, -100], eF: [32, -196], hF: [12, -230], eB: [-28, -196], hB: [-8, -232], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  crossArms:  P({ head: [2, -208], sh: [0, -174], hip: [0, -100], eF: [16, -142], hF: [-8, -150], eB: [10, -144], hB: [14, -152], kF: [6, -50], fF: [6, 0], kB: [-6, -50], fB: [-12, 0] }),
  think:      P({ head: [6, -206], sh: [1, -173], hip: [0, -100], eF: [24, -148], hF: [16, -192], eB: [16, -134], hB: [6, -140], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  shrug:      P({ head: [3, -206], sh: [0, -172], hip: [0, -100], eF: [26, -156], hF: [40, -176], eB: [-24, -156], hB: [-38, -176], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  holdFront:  P({ head: [5, -207], sh: [1, -173], hip: [0, -100], eF: [22, -140], hF: [36, -152], eB: [16, -142], hB: [30, -154], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  phone:      P({ head: [6, -204], sh: [1, -172], hip: [0, -100], eF: [20, -138], hF: [28, -166], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  reach:      P({ head: [8, -206], sh: [4, -172], hip: [0, -100], eF: [34, -186], hF: [62, -204], eB: [-6, -136], hB: [-10, -102], kF: [10, -50], fF: [12, 0], kB: [-6, -50], fB: [-18, 0] }),
  sad:        P({ head: [12, -192], sh: [6, -166], hip: [0, -100], eF: [10, -132], hF: [12, -98], eB: [-2, -132], hB: [-2, -98], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  facepalm:   P({ head: [8, -200], sh: [2, -170], hip: [0, -100], eF: [28, -160], hF: [26, -200], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] }),
  ready:      P({ head: [12, -182], sh: [6, -148], hip: [0, -80], eF: [34, -132], hF: [56, -146], eB: [-26, -132], hB: [-46, -146], kF: [26, -44], fF: [22, 0], kB: [-24, -44], fB: [-24, 0] }),
  crouch:     P({ head: [16, -150], sh: [8, -118], hip: [0, -58], eF: [28, -88], hF: [38, -60], eB: [18, -86], hB: [26, -58], kF: [34, -54], fF: [20, 0], kB: [20, -50], fB: [-8, 0] }),
  sit:        P({ head: [4, -180], sh: [1, -146], hip: [0, -72], eF: [16, -110], hF: [38, -84], eB: [10, -110], hB: [30, -84], kF: [44, -74], fF: [46, 0], kB: [40, -72], fB: [38, 0] }),
  sitBack:    P({ head: [-8, -176], sh: [-6, -144], hip: [0, -72], eF: [2, -108], hF: [26, -86], eB: [-14, -110], hB: [-24, -80], kF: [44, -78], fF: [54, -2], kB: [40, -76], fB: [44, 0] }),
  kneel:      P({ head: [10, -168], sh: [5, -134], hip: [0, -62], eF: [24, -100], hF: [38, -76], eB: [-4, -100], hB: [-6, -66], kF: [36, -46], fF: [36, 0], kB: [-6, -4], fB: [-48, 0] }),
  lie:        P({ head: [3, -208], sh: [0, -174], hip: [0, -100], eF: [14, -136], hF: [18, -100], eB: [-12, -138], hB: [-20, -104], kF: [4, -50], fF: [2, 0], kB: [-4, -50], fB: [-6, 0] }), // use with rot: ±Math.PI/2
  dive:       P({ head: [4, -212], sh: [0, -176], hip: [0, -100], eF: [8, -218], hF: [12, -256], eB: [-6, -218], hB: [-4, -254], kF: [8, -52], fF: [10, -2], kB: [-6, -54], fB: [-14, -8] }), // with rot
  kick:       P({ head: [-4, -206], sh: [-6, -172], hip: [0, -100], eF: [8, -140], hF: [24, -124], eB: [-24, -140], hB: [-42, -128], kF: [36, -78], fF: [66, -70], kB: [-4, -50], fB: [-8, 0] }),
  jump:       P({ head: [4, -232], sh: [1, -198], hip: [0, -124], eF: [24, -226], hF: [32, -266], eB: [-18, -226], hB: [-26, -266], kF: [16, -82], fF: [6, -48], kB: [-12, -84], fB: [-22, -50] }),
  fall:       P({ head: [-10, -196], sh: [-8, -164], hip: [0, -100], eF: [24, -196], hF: [44, -222], eB: [-34, -186], hB: [-58, -204], kF: [24, -58], fF: [44, -28], kB: [-10, -54], fB: [-6, -8] }),
};

// ---------- pose helpers ----------
export const pose = (name) => POSES[name] || POSES.stand;
export const blendPose = (a, b, k) => mixVal(typeof a === 'string' ? pose(a) : a, typeof b === 'string' ? pose(b) : b, ease.inOut(k));
// posesAt(t, [[0,'stand'],[1.2,'talk'],[3,'point']], 0.35) -> holds each pose, blends over `blend` s
export function posesAt(t, keys, blend = 0.35) {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ti, pi] = keys[i];
    if (t < ti) break;
    const k = clamp((t - ti) / blend); cur = k >= 1 ? pi : blendPose(cur, pi, k);
    if (k < 1) return cur;
  }
  return typeof cur === 'string' ? pose(cur) : cur;
}
// small idle life: breathing + sway, applied on top of any pose
export function breathe(p, t, amt = 1, seed = 0) {
  const b = Math.sin(t * 2.1 + seed) * 1.6 * amt, s = Math.sin(t * 0.9 + seed * 2) * 1.2 * amt;
  const q = { ...p }; for (const k of ['head', 'sh', 'eF', 'hF', 'eB', 'hB']) q[k] = [p[k][0] + s * (k === 'head' ? 1.2 : 0.6), p[k][1] + b]; return q;
}
function ik(a, b, L1, L2, dir = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1]; let d = Math.hypot(dx, dy); d = Math.min(d, L1 + L2 - 0.01);
  const ang = Math.atan2(dy, dx) - dir * Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  return [a[0] + Math.cos(ang) * L1, a[1] + Math.sin(ang) * L1];
}
// walk / run cycles. phase advances ~ 2π per step pair: phase = t * speed * 2π
export function walkPose(phase, o = {}) {
  const { stride = 26, lift = 12, bob = 3, arm = 16, lean = 2, run = false } = o;
  const st = run ? 46 : stride, li = run ? 34 : lift, bb = run ? 7 : bob, ar = run ? 30 : arm, le = run ? 14 : lean;
  const hipY = -100 + (run ? 6 : 0) - bb * (1 - Math.abs(Math.sin(phase))) + bb * 0.5;
  const hip = [0, hipY], sh = [le, hipY - 74], head = [le + 4, hipY - 108];
  const foot = (ph) => [st * Math.sin(ph), -li * Math.max(0, Math.cos(ph))];
  const fF = foot(phase), fB = foot(phase + Math.PI);
  const kF = ik(hip, fF, 52, 52, 1), kB = ik(hip, fB, 52, 52, 1);
  const hand = (ph) => run ? [le + ar * Math.sin(ph) * 0.9 + 6, hipY - 46 - Math.cos(ph) * 10] : [le * 0.5 - ar * Math.sin(ph) + 4, hipY - 2];
  const hF = hand(phase + Math.PI), hB = hand(phase);
  const elbow = (h) => run ? [lerp(sh[0], h[0], 0.5) - 14, lerp(sh[1], h[1], 0.5) + 6] : [lerp(sh[0], h[0], 0.5) - 3, sh[1] + 38];
  return { head, sh, hip, eF: elbow(hF), hF, eB: elbow(hB), hB, kF, fF, kB, fB };
}

// ---------- faces ----------
export const EXPR = {
  neutral: { eyes: 'dot', brows: null, mouth: 'smallSmile' }, happy: { eyes: 'happy', brows: null, mouth: 'grin' }, joy: { eyes: 'happy', brows: 'raised', mouth: 'grin' },
  smile: { eyes: 'dot', brows: null, mouth: 'smile' }, surprised: { eyes: 'ring', brows: 'raised', mouth: 'o' }, shocked: { eyes: 'wide', brows: 'raised', mouth: 'oBig' },
  scared: { eyes: 'ring', brows: 'worried', mouth: 'wavy' }, worried: { eyes: 'dot', brows: 'worried', mouth: 'wavy' }, nervous: { eyes: 'dot', brows: 'worried', mouth: 'flat', sweat: true },
  angry: { eyes: 'dot', brows: 'angry', mouth: 'flat' }, determined: { eyes: 'dot', brows: 'angry', mouth: 'smallFlat' }, sad: { eyes: 'dot', brows: 'worried', mouth: 'frown' },
  cry: { eyes: 'closed', brows: 'worried', mouth: 'frown', tears: true }, smirk: { eyes: 'dot', brows: null, mouth: 'smirk' }, sleepy: { eyes: 'closed', brows: null, mouth: 'flat' },
  thinking: { eyes: 'dot', brows: 'raised', mouth: 'smallFlat', look: [0.5, -0.6] }, confused: { eyes: 'dot', brows: 'confused', mouth: 'wavy' }, awe: { eyes: 'wide', brows: 'raised', mouth: 'o' },
  realization: { eyes: 'wide', brows: 'worried', mouth: 'o' },
  panic: { eyes: 'wide', brows: 'worried', mouth: 'grit', sweat: true },
  terrified: { eyes: 'ring', brows: 'raised', mouth: 'grit', sweat: true },
  skeptical: { eyes: 'dot', brows: 'confused', mouth: 'smallFlat', look: [0.4, 0] },
  deadpan: { eyes: 'half', brows: 'flat', mouth: 'smallFlat' },
  blush: { eyes: 'happy', brows: null, mouth: 'smallSmile', blush: true },
  crunchy: { eyes: 'half', brows: 'worried', mouth: 'wavy', sweat: true },
  awestruck: { eyes: 'wide', brows: 'raised', mouth: 'oBig', blush: true },
  annoyed: { eyes: 'half', brows: 'angry', mouth: 'smallFlat' },
};
// Deterministic natural blinking (true during brief ~0.13s blink window every ~3.4s)
export const blinkAt = (t, period = 3.4, dur = 0.13, offset = 0) => (((t + offset) % period) + period) % period < dur;
// face(g, headX, headY, r, {expr, talk, blink, look:[x,y], front, color, facing})  — also used for giant close-ups
export function face(g, hx, hy, r, o = {}) {
  if (typeof window !== 'undefined' && window.__AUDIT_ON) {
    (window.__EXPR_AUDIT = window.__EXPR_AUDIT || []).push({ shot: window.__CUR_SHOT_ID || '?', expr: typeof o.expr === 'string' ? o.expr : (o.expr ? '[object]' : 'neutral'), pose: o._pose || null });
  }
  const ex = { ...(EXPR[o.expr] || EXPR.neutral), ...(o.override || {}) };
  const col = o.color || S().feature, ink = S().ink;
  const fx = hx + (o.front ? 0 : r * 0.34), fy = hy - r * 0.08;
  const look = o.look || ex.look || [0, 0];
  const eyeX = o.front ? [fx - r * 0.34, fx + r * 0.34] : [fx - r * 0.26, fx + r * 0.32];
  const ey = fy - r * 0.08;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  eyeX.forEach((x, i) => {
    const s = o.front ? 1 : i === 0 ? 0.88 : 1;
    if (o.blink || ex.eyes === 'closed') { seg(g, [[x - r * 0.12 * s, ey], [x + r * 0.12 * s, ey]], r * 0.08, col); return; }
    switch (ex.eyes) {
      case 'happy': g.strokeStyle = col; g.lineWidth = r * 0.09; g.beginPath(); g.arc(x, ey + r * 0.05, r * 0.13 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); break;
      case 'half': circle(g, x + look[0] * r * 0.04, ey + r * 0.03, r * 0.12 * s, col); g.fillStyle = ink; g.fillRect(x - r * 0.16, ey - r * 0.16, r * 0.32, r * 0.14); seg(g, [[x - r * 0.15, ey - r * 0.02], [x + r * 0.15, ey - r * 0.02]], r * 0.06, col); break;
      case 'ring': ring(g, x, ey, r * 0.2 * s, r * 0.085, col); circle(g, x + look[0] * r * 0.06, ey + look[1] * r * 0.06, r * 0.075 * s, col); break;
      case 'wide': circle(g, x, ey, r * 0.2 * s, col); circle(g, x + look[0] * r * 0.08, ey + look[1] * r * 0.08, r * 0.085 * s, ink); break;
      default: circle(g, x + look[0] * r * 0.05, ey + look[1] * r * 0.05, r * 0.125 * s, col);
    }
  });
  const by = ey - r * 0.3, bw = r * 0.15;
  const brow = (x, a) => seg(g, [[x - bw, by + a], [x + bw, by - a]], r * 0.075, col);
  if (ex.brows === 'worried') { brow(eyeX[0], r * 0.07); brow(eyeX[1], -r * 0.07); }
  if (ex.brows === 'angry') { brow(eyeX[0], -r * 0.08); brow(eyeX[1], r * 0.08); }
  if (ex.brows === 'flat') { brow(eyeX[0], 0); brow(eyeX[1], 0); }
  if (ex.brows === 'raised') eyeX.forEach(x => { g.strokeStyle = col; g.lineWidth = r * 0.07; g.beginPath(); g.arc(x, by + r * 0.12, r * 0.15, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); });
  if (ex.brows === 'confused') { brow(eyeX[0], r * 0.07); g.strokeStyle = col; g.lineWidth = r * 0.07; g.beginPath(); g.arc(eyeX[1], by + r * 0.08, r * 0.15, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  const mx = fx + (o.front ? 0 : r * 0.04), my = fy + r * 0.42;
  const talk = o.talk || 0;
  if (talk > 0.05) { g.fillStyle = col; g.beginPath(); g.ellipse(mx, my, r * 0.16, r * (0.05 + 0.2 * talk), 0, 0, Math.PI * 2); g.fill(); }
  else switch (ex.mouth) {
    case 'grin': g.fillStyle = col; g.beginPath(); g.moveTo(mx - r * 0.3, my - r * 0.06); g.quadraticCurveTo(mx, my + r * 0.42, mx + r * 0.3, my - r * 0.06); g.closePath(); g.fill(); break;
    case 'smile': g.strokeStyle = col; g.lineWidth = r * 0.09; g.beginPath(); g.arc(mx, my - r * 0.2, r * 0.27, 0.35, Math.PI - 0.35); g.stroke(); break;
    case 'smallSmile': g.strokeStyle = col; g.lineWidth = r * 0.085; g.beginPath(); g.arc(mx, my - r * 0.14, r * 0.18, 0.4, Math.PI - 0.4); g.stroke(); break;
    case 'o': g.fillStyle = col; g.beginPath(); g.ellipse(mx, my, r * 0.11, r * 0.15, 0, 0, Math.PI * 2); g.fill(); break;
    case 'oBig': ring(g, mx, my + r * 0.04, r * 0.15, r * 0.08, col); break;
    case 'flat': seg(g, [[mx - r * 0.2, my], [mx + r * 0.2, my]], r * 0.085, col); break;
    case 'smallFlat': seg(g, [[mx - r * 0.12, my], [mx + r * 0.12, my]], r * 0.085, col); break;
    case 'frown': g.strokeStyle = col; g.lineWidth = r * 0.085; g.beginPath(); g.arc(mx, my + r * 0.2, r * 0.2, Math.PI + 0.5, Math.PI * 2 - 0.5); g.stroke(); break;
    case 'smirk': g.strokeStyle = col; g.lineWidth = r * 0.085; g.beginPath(); g.moveTo(mx - r * 0.16, my); g.quadraticCurveTo(mx + r * 0.05, my + r * 0.06, mx + r * 0.22, my - r * 0.1); g.stroke(); break;
    case 'grit': {
      rr(g, mx - r * 0.28, my - r * 0.12, r * 0.56, r * 0.24, r * 0.1); g.fillStyle = col; g.fill();
      g.strokeStyle = ink; g.lineWidth = Math.max(1.5, r * 0.045);
      for (let i = -2; i <= 2; i++) seg(g, [[mx + i * r * 0.09, my - r * 0.1], [mx + i * r * 0.09, my + r * 0.1]], Math.max(1, r * 0.035), ink);
      break;
    }
    case 'wavy': { g.strokeStyle = col; g.lineWidth = r * 0.085; g.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16; const x = mx - r * 0.24 + u * r * 0.48, y = my + Math.sin(u * Math.PI * 2) * r * 0.06; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); break; }
  }
  if (ex.blush) { g.fillStyle = 'rgba(255,110,150,0.48)'; for (const x of eyeX) { g.beginPath(); g.ellipse(x, ey + r * 0.28, r * 0.18, r * 0.09, 0, 0, Math.PI * 2); g.fill(); } }
  if (ex.tears) { g.fillStyle = '#8fd0ff'; for (const x of eyeX) { g.beginPath(); g.ellipse(x, ey + r * 0.3, r * 0.05, r * 0.1, 0, 0, Math.PI * 2); g.fill(); } }
  if (ex.sweat) { g.fillStyle = '#9fd8ff'; g.beginPath(); g.ellipse(hx - r * 0.6, hy - r * 0.45, r * 0.08, r * 0.13, 0, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ---------- outfits ----------
// outfit = { top: 'hoodie'|'labcoat'|'trench'|'jersey'|'tshirt'|'suit'|'dress'|'tracksuit'|'none', color, color2,
//            legs: colour (trousers) | null, head: 'cap'|'capBack'|'beanie'|'fedora'|'headband'|'visor'|'hood'|'ponytail'|'bun'|'curly'|'spiky'|'none',
//            headColor, face: 'glasses'|'sunglasses'|null, gloves: colour|null, number: '1', kid: bool }
function drawHeadwear(g, o, hx, hy, r, pass) {
  const c = o.headColor || '#f2c21a', dark = shade(c, -0.25), hi = shade(c, 0.35);
  const sil = pass === 'sil';
  const fill = (col) => (sil ? o._sil : col);
  switch (o.head) {
    case 'cap': case 'capBack': {
      const back = o.head === 'capBack' ? -1 : 1;
      g.fillStyle = fill(c); g.beginPath(); g.ellipse(hx - 1, hy - r * 0.32, r * 1.04, r * 0.82, 0, Math.PI, Math.PI * 2); g.fill();
      seg(g, [[hx + back * r * 0.25, hy - r * 0.34], [hx + back * r * 1.55, hy - r * 0.26]], r * 0.26, fill(dark));
      if (!sil) { g.strokeStyle = alpha(hi, 0.8); g.lineWidth = r * 0.08; g.beginPath(); g.ellipse(hx - r * 0.1, hy - r * 0.5, r * 0.6, r * 0.42, 0, Math.PI * 1.15, Math.PI * 1.55); g.stroke(); }
      break; }
    case 'visor': seg(g, [[hx - r * 0.95, hy - r * 0.42], [hx + r * 0.9, hy - r * 0.42]], r * 0.22, fill(c)); seg(g, [[hx + r * 0.3, hy - r * 0.4], [hx + r * 1.5, hy - r * 0.3]], r * 0.22, fill(dark)); break;
    case 'beanie': {
      g.fillStyle = fill(c); g.beginPath(); g.ellipse(hx - 1, hy - r * 0.18, r * 1.06, r * 1.0, 0, Math.PI, Math.PI * 2); g.fill();
      rr(g, hx - r * 1.08, hy - r * 0.34, r * 2.16, r * 0.34, r * 0.14); g.fillStyle = fill(dark); g.fill();
      circle(g, hx - r * 0.1, hy - r * 1.2, r * 0.3, fill(hi)); break; }
    case 'fedora': {
      g.fillStyle = fill(c); g.beginPath(); g.ellipse(hx, hy - r * 0.55, r * 1.8, r * 0.3, 0, 0, Math.PI * 2); g.fill();
      rr(g, hx - r * 0.78, hy - r * 1.45, r * 1.56, r * 0.95, r * 0.25); g.fill();
      if (!sil) { g.fillStyle = dark; g.fillRect(hx - r * 0.78, hy - r * 0.78, r * 1.56, r * 0.2); g.strokeStyle = alpha(hi, 0.6); g.lineWidth = r * 0.06; g.beginPath(); g.ellipse(hx, hy - r * 0.55, r * 1.8, r * 0.3, 0, Math.PI * 1.05, Math.PI * 1.6); g.stroke(); }
      break; }
    case 'headband': {
      g.save(); g.beginPath(); g.arc(hx, hy, r * 1.04, 0, Math.PI * 2); g.clip(); g.fillStyle = fill(c); g.fillRect(hx - r * 1.2, hy - r * 0.62, r * 2.4, r * 0.3); g.restore();
      seg(g, [[hx - r * 0.95, hy - r * 0.48], [hx - r * 1.5, hy - r * 0.2], [hx - r * 1.7, hy + r * 0.1]], r * 0.16, fill(c)); break; }
    case 'ponytail': { g.strokeStyle = fill(o._ink); g.lineWidth = r * 0.42; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - r * 0.7, hy - r * 0.55); g.quadraticCurveTo(hx - r * 1.7, hy - r * 0.4, hx - r * 1.45, hy + r * 0.75); g.stroke();
      if (o.headColor && !sil) seg(g, [[hx - r * 0.9, hy - r * 0.75], [hx - r * 0.8, hy - r * 0.35]], r * 0.22, o.headColor); break; }
    case 'bun': circle(g, hx - r * 0.55, hy - r * 0.95, r * 0.45, fill(o._ink)); break;
    case 'curly': for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * 0.13); circle(g, hx + Math.cos(a) * r * 0.92, hy + Math.sin(a) * r * 0.92, r * 0.34, fill(o._ink)); } break;
    case 'spiky': g.fillStyle = fill(o._ink); g.beginPath(); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.05 + i * 0.15); const rr2 = i % 2 ? r * 1.45 : r * 0.95; g.lineTo(hx + Math.cos(a) * rr2, hy + Math.sin(a) * rr2); } g.closePath(); g.fill(); break;
  }
}
function torsoWear(g, o, p, pass) {
  const sil = pass === 'sil', c = sil ? o._sil : o.color || '#d64a33', d = sil ? o._sil : shade(o.color || '#d64a33', -0.22);
  const [sx, sy] = p.sh, [hx, hy] = p.hip;
  switch (o.top) {
    case 'hoodie': case 'tracksuit': case 'jersey': case 'tshirt': case 'suit': case 'dress': {
      const col = o.top === 'suit' ? (sil ? o._sil : o.color || '#2a2833') : c;
      const top = sy - 7, bot = hy + (o.top === 'jersey' || o.top === 'tshirt' ? 4 : 12);
      g.fillStyle = col; g.beginPath(); g.moveTo(sx - 16, top + 7); g.quadraticCurveTo(sx, top - 6, sx + 16, top + 7); g.lineTo(hx + 16, bot - 2); g.quadraticCurveTo(hx, bot + 2, hx - 16, bot - 2); g.closePath(); g.fill();
      if (o.top === 'dress') poly(g, [[hx - 14, hy - 8], [hx + 14, hy - 8], [hx + 34, hy + 50], [hx - 34, hy + 50]], col);
      if (!sil && o.top === 'hoodie') {
        // Ribbed waist hem band + knit ticks
        g.fillStyle = d; rr(g, hx - 16, bot - 8, 32, 7.5, 2.5); g.fill();
        g.strokeStyle = shade(c, -0.35); g.lineWidth = 1;
        for (let tx = hx - 13; tx <= hx + 13; tx += 4) { g.beginPath(); g.moveTo(tx, bot - 7); g.lineTo(tx, bot - 1); g.stroke(); }
        // Front kangaroo pocket + subtle double-stitch edge
        const pk = shade(c, -0.14);
        poly(g, [[hx - 1, hy - 6], [hx + 13, hy - 6], [hx + 14, hy + 4], [hx - 4, hy + 4]], pk);
        seg(g, [[hx - 1, hy - 6], [hx - 4, hy + 4]], 1.4, shade(c, 0.22));
        seg(g, [[hx - 1, hy - 5.5], [hx + 13, hy - 5.5]], 1.1, shade(c, 0.2));
        // Tailored collar V-fold
        seg(g, [[sx - 5, sy - 3], [sx + 5, sy + 4], [sx + 13, sy - 2]], 3.2, d);
        // Twin warm-cream drawstrings + gold aglet tips
        for (const [dx, len] of [[3.5, 19], [8.8, 17]]) {
          seg(g, [[sx + dx, sy + 1], [sx + dx + 0.6, sy + 1 + len]], 1.9, '#f4efe6');
          circle(g, sx + dx + 0.6, sy + 1 + len, 1.3, '#ffd98a');
        }
        // Gold "(T)" chest emblem: auto-active on locked MC royal blue hoodie (#1e56a0) unless opted out
        if (o.emblem === true || (o.emblem !== false && (c || '').toLowerCase() === '#1e56a0')) {
          const bx = sx + 8.5, by = sy + 18, br = 4.5;
          ring(g, bx, by, br, 1.2, '#f5be4f');
          circle(g, bx, by, br * 0.82, 'rgba(12, 24, 52, 0.72)');
          seg(g, [[bx - 2.1, by - 1.3], [bx + 2.1, by - 1.3]], 1.2, '#ffe082');
          seg(g, [[bx, by - 1.3], [bx, by + 2.4]], 1.2, '#ffe082');
        }
      }
      if (!sil && o.top === 'suit') { poly(g, [[sx - 1, sy - 4], [sx + 4, sy - 4], [sx + 5, sy + 40], [sx + 1, sy + 46]], o.color2 || '#c0392b'); }
      if (!sil && o.top === 'jersey' && o.number) { g.fillStyle = o.color2 || '#fff'; g.font = '700 24px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.number, (sx + hx) / 2 + 2, (sy + hy) / 2); }
      if (!sil && o.top === 'tracksuit') seg(g, [[sx + 12, sy + 2], [hx + 12, hy]], 3, o.color2 || '#ffffff');
      break; }
    case 'labcoat': case 'trench': {
      const col = sil ? o._sil : o.top === 'labcoat' ? '#ebe7f0' : o.color || '#2c2833';
      g.fillStyle = col; g.beginPath(); g.moveTo(sx - 15, sy - 5); g.lineTo(sx + 15, sy - 5); g.lineTo(hx + 25, hy + 44); g.lineTo(hx - 23, hy + 44); g.closePath(); g.fill();
      if (!sil) { seg(g, [[sx + 3, sy], [hx + 4, hy + 42]], 2, o.top === 'labcoat' ? '#a9a2b5' : shade(col, 0.25)); seg(g, [[sx - 6, sy - 3], [sx + 2, sy + 22], [sx + 10, sy - 3]], 2.2, o.top === 'labcoat' ? '#c9c2d4' : shade(col, 0.3));
        if (o.top === 'trench') g.fillStyle = shade(col, -0.3), g.fillRect(hx - 18, hy - 6, 38, 6); }
      break; }
  }
}
function sleeve(o) { if (['hoodie', 'tracksuit', 'labcoat', 'trench', 'suit'].includes(o.top)) return 'long'; if (['jersey', 'tshirt'].includes(o.top)) return 'short'; return null; }
function sleeveColor(o, far) { const c = o.top === 'labcoat' ? '#f3f0f6' : o.top === 'trench' ? o.color || '#2c2833' : o.top === 'suit' ? o.color || '#2a2833' : o.color || '#d64a33'; return far ? shade(c, -0.3) : c; }

function drawSneaker(g, fx, fy, o = {}) {
  const { color = '#1e56a0', far = false, sil = false, silCol = '#fff', grow = 0, tilt = 0 } = o;
  g.save();
  g.translate(fx, fy);
  if (tilt) g.rotate(tilt);

  if (sil) {
    // Exact flat-soled outer sneaker contour (strictly y <= 0, zero tire-blob protrusion!)
    const pad = grow * 0.65;
    g.fillStyle = silCol;
    g.beginPath();
    g.moveTo(-11 - pad, 0);
    g.lineTo(-11 - pad, -17 - pad);
    g.lineTo(3, -19 - pad);
    g.lineTo(18 + pad, -9 - pad);
    g.quadraticCurveTo(21 + pad, -4, 18 + pad, 0);
    g.closePath();
    g.fill();
    g.restore();
    return;
  }

  const up = far ? shade(color, -0.25) : color;
  const dk = far ? shade(color, -0.45) : shade(color, -0.28);
  const sole = far ? '#bcb7af' : '#f4efe6';
  const mid = far ? '#96918a' : '#d8d2c7';
  const gold = far ? '#a37b2d' : '#f5be4f';

  // Cushioned flat-bottomed cream midsole (y = -6 .. 0)
  g.fillStyle = sole;
  g.beginPath();
  g.moveTo(-10, -6); g.lineTo(16, -6);
  g.quadraticCurveTo(21, -6, 20.5, -2);
  g.quadraticCurveTo(20, 0, 16, 0);
  g.lineTo(-9, 0);
  g.quadraticCurveTo(-11, 0, -10, -6);
  g.closePath(); g.fill();
  g.fillStyle = mid; g.fillRect(-9, -1.8, 27, 1.8);

  // Sculpted sneaker upper + collar + tongue
  g.fillStyle = up;
  g.beginPath();
  g.moveTo(-9.5, -6); g.lineTo(-9, -18);
  g.quadraticCurveTo(-4, -18.5, -1, -15.5);
  g.lineTo(3.5, -19.5); g.lineTo(9, -13);
  g.quadraticCurveTo(18, -12, 19.5, -6);
  g.closePath(); g.fill();

  // Dark navy heel counter
  g.fillStyle = dk;
  g.beginPath(); g.moveTo(-9.5, -6); g.lineTo(-9, -16); g.quadraticCurveTo(-2, -13.5, -1, -6); g.closePath(); g.fill();

  // Dynamic cream side stripe + cream toe cap
  g.fillStyle = sole;
  g.beginPath(); g.moveTo(-2, -9.5); g.quadraticCurveTo(5, -8.5, 13, -11.5); g.quadraticCurveTo(7.5, -6.8, -3, -7.2); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(14.5, -6); g.lineTo(19.5, -6); g.quadraticCurveTo(19, -9.5, 15.5, -9.5); g.closePath(); g.fill();

  // Laces + gold heel tab + tongue pin
  g.strokeStyle = sole; g.lineWidth = 1.6; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const lx = 4 + i * 2.6, ly = -15.5 + i * 1.7; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 2.1, ly - 1); g.stroke(); }
  rr(g, -11, -19, 3.6, 3.8, 1.2); g.fillStyle = gold; g.fill();
  circle(g, 3.6, -17.2, 1.4, gold);
  g.restore();
}

// ---------- main draw ----------
// drawFigure(g, { x, y, s, facing, pose, rot, outfit, expr, talk, blink, look, rim:{dir:[x,y], color, w}, dim, alpha, prop, shadow })
export function drawFigure(g, o) {
  const st = S(), ink = o.ink || st.ink, far = o.inkFar || st.inkFar;
  const p = o.pose || POSES.stand, s = (o.s ?? 1) * (o.outfit?.kid ? 0.72 : 1), f = o.facing ?? 1;
  const of = { ...(o.outfit || {}), _ink: ink };
  const rim = o.rim === false ? null : { dir: [-0.8, -0.5], w: st.rimWidth, color: '#ffc68a', ...(o.rim || {}) };
  g.save(); if (o.alpha != null) g.globalAlpha *= o.alpha;
  if (o.shadow !== false && !o.rot) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(o.x, o.y + 2, 34 * s, 6 * s, 0, 0, Math.PI * 2); g.fill(); }
  if (o.trail) { const { count = 4, dx = -40, dy = 0, a = 0.22 } = o.trail; for (let i = count; i >= 1; i--) { g.save(); g.globalAlpha *= a * (1 - i / (count + 1)); body(g, { ...o, x: o.x + dx * i, y: o.y + dy * i, trail: null }, p, s, f, of, ink, far, null, alpha(rim?.color || '#fff', 1)); g.restore(); } }
  body(g, o, p, s, f, of, ink, far, rim);
  g.restore();
}
function body(g, o, p, s, f, of, ink, far, rim, flat) {
  const tf = (dx = 0, dy = 0) => { g.translate(o.x + dx, o.y + dy); g.scale(f * s, s); if (o.rot) { g.translate(p.hip[0], p.hip[1]); g.rotate(o.rot); g.translate(-p.hip[0], -p.hip[1]); } };
  if (flat) { g.save(); tf(); parts(g, o, p, { ...of, _sil: flat }, flat, flat, 'sil'); g.restore(); return; }
  if (o.rim2) { const r2 = { dir: [0.85, -0.35], w: S().rimWidth * 0.9, color: '#7ee8ff', ...o.rim2 }; g.save(); tf(r2.dir[0] * r2.w, r2.dir[1] * r2.w); parts(g, o, p, { ...of, _sil: r2.color }, r2.color, r2.color, 'sil', 1.4); g.restore(); }
  if (rim) { g.save(); tf(rim.dir[0] * rim.w, rim.dir[1] * rim.w); parts(g, o, p, { ...of, _sil: rim.color }, rim.color, rim.color, 'sil', 1.6); g.restore(); }
  g.save(); tf(); parts(g, o, p, of, o.dim ? mix(ink, far, 0.6) : ink, far, 'main'); g.restore();
}
function parts(g, o, p, of, ink, far, pass, grow = 0) {
  const sil = pass === 'sil', L = 12.5 + grow, A = 11 + grow, T = 15 + grow, HR = 26 + grow * 0.6;
  const sl = sleeve(of);
  const useShoes = of.shoes !== false && (of.shoes || of.top === 'hoodie');
  const legColB = sil ? ink : of.legs ? shade(of.legs, -0.35) : far;
  const legColF = sil ? ink : of.legs || ink;
  const shoeTilt = (pt) => (pt[1] >= -2 ? 0 : clamp((p.hip[0] - pt[0]) * 0.008, -0.32, 0.42));

  // far leg + sneaker (ankle stops cleanly inside sneaker cuff at fB[1]-8, zero protruding tire blobs)
  if (useShoes) {
    seg(g, [p.hip, p.kB, [p.fB[0], p.fB[1] - 8]], L - 1, legColB);
    drawSneaker(g, p.fB[0], p.fB[1], { color: of.shoeColor || of.color || '#1e56a0', far: true, sil, silCol: ink, grow, tilt: shoeTilt(p.fB) });
  } else {
    seg(g, [p.hip, p.kB, p.fB, [p.fB[0] + 12, p.fB[1]]], L - 1, legColB);
  }
  seg(g, [p.sh, p.eB, p.hB], A - 1, sil ? ink : far);
  if (!sil && sl) {
    const bw = sl === 'long' ? [lerp(p.eB[0], p.hB[0], 0.7), lerp(p.eB[1], p.hB[1], 0.7)] : [lerp(p.sh[0], p.eB[0], 0.75), lerp(p.sh[1], p.eB[1], 0.75)];
    seg(g, sl === 'long' ? [p.sh, p.eB, bw] : [p.sh, bw], 16, sleeveColor(of, true));
    if (sl === 'long' && of.top === 'hoodie') seg(g, [[lerp(p.eB[0], p.hB[0], 0.64), lerp(p.eB[1], p.hB[1], 0.64)], bw], 17, shade(of.color || '#d64a33', -0.38));
  }
  if (of.gloves) circle(g, p.hB[0], p.hB[1], 8.5 + grow, sil ? ink : shade(of.gloves, -0.2));
  // hair / collapsed resting hood behind neck (never over head unless head==='hood')
  if (of.top === 'hoodie' && of.head !== 'hood') {
    const hc = of.color || '#d64a33';
    g.fillStyle = sil ? ink : shade(hc, -0.28);
    g.beginPath(); g.ellipse(p.sh[0] - 11, p.sh[1] - 4, 17 + grow, 11 + grow, -0.42, 0, Math.PI * 2); g.fill();
    if (!sil) {
      g.fillStyle = shade(hc, -0.12);
      g.beginPath(); g.ellipse(p.sh[0] - 8, p.sh[1] - 6, 12, 7.5, -0.35, 0, Math.PI * 2); g.fill();
      g.strokeStyle = alpha(shade(hc, 0.25), 0.7); g.lineWidth = 2;
      g.beginPath(); g.ellipse(p.sh[0] - 10, p.sh[1] - 5, 15, 9.5, -0.4, Math.PI * 0.9, Math.PI * 1.85); g.stroke();
    }
  }
  if (of.head === 'hood') { const c = of.headColor || of.color || '#d64a33'; circle(g, p.head[0] - 6, p.head[1] + 2, HR * 1.22, sil ? ink : shade(c, -0.12)); }
  if (['ponytail', 'bun'].includes(of.head)) drawHeadwear(g, of, p.head[0], p.head[1], HR, pass);
  // torso
  seg(g, [p.sh, p.hip], T, ink);
  if (of.top && of.top !== 'none') torsoWear(g, of, p, pass);
  // near leg + sneaker
  if (useShoes) {
    seg(g, [p.hip, p.kF, [p.fF[0], p.fF[1] - 8]], L, legColF);
    drawSneaker(g, p.fF[0], p.fF[1], { color: of.shoeColor || of.color || '#1e56a0', far: false, sil, silCol: ink, grow, tilt: shoeTilt(p.fF) });
  } else {
    seg(g, [p.hip, p.kF, p.fF, [p.fF[0] + 13, p.fF[1]]], L, legColF);
  }
  if (!sil && ['labcoat', 'trench'].includes(of.top)) { const c = of.top === 'labcoat' ? '#ebe7f0' : of.color || '#2c2833'; poly(g, [[p.sh[0] - 4, p.sh[1] + 40], [p.hip[0] + 25, p.hip[1] + 44], [p.hip[0] - 23, p.hip[1] + 44]], c); }
  // near arm
  seg(g, [p.sh, p.eF, p.hF], A, ink);
  if (!sil && sl) {
    const fw = sl === 'long' ? [lerp(p.eF[0], p.hF[0], 0.72), lerp(p.eF[1], p.hF[1], 0.72)] : [lerp(p.sh[0], p.eF[0], 0.75), lerp(p.sh[1], p.eF[1], 0.75)];
    seg(g, sl === 'long' ? [p.sh, p.eF, fw] : [p.sh, fw], 16.5, sleeveColor(of, false));
    if (sl === 'long' && of.top === 'hoodie') seg(g, [[lerp(p.eF[0], p.hF[0], 0.65), lerp(p.eF[1], p.hF[1], 0.65)], fw], 17.5, shade(of.color || '#d64a33', -0.24));
  }
  if (of.gloves) circle(g, p.hF[0], p.hF[1], 9 + grow, sil ? ink : of.gloves);
  // head
  circle(g, p.head[0], p.head[1], HR, ink);
  if (!['ponytail', 'bun', 'hood', 'none', undefined].includes(of.head)) drawHeadwear(g, of, p.head[0], p.head[1], HR, pass);
  if (sil) return;
  face(g, p.head[0], p.head[1], HR, { expr: o.expr, talk: o.talk, blink: o.blink, look: o.look, override: o.face });
  if (of.face === 'glasses') { const c = S().feature; g.strokeStyle = c; g.lineWidth = 2.4; for (const dx of [-6.5, 10]) { g.beginPath(); g.arc(p.head[0] + 9 + dx, p.head[1] - 4, 7, 0, Math.PI * 2); g.stroke(); } seg(g, [[p.head[0] + 9.5, p.head[1] - 4], [p.head[0] + 12.5, p.head[1] - 4]], 2, c); }
  if (of.face === 'sunglasses') { g.fillStyle = '#05060a'; rr(g, p.head[0] - 1, p.head[1] - 10, 16, 11, 4); g.fill(); rr(g, p.head[0] + 17, p.head[1] - 10, 15, 11, 4); g.fill(); seg(g, [[p.head[0] - 4, p.head[1] - 7], [p.head[0] + 33, p.head[1] - 7]], 2.5, '#05060a'); g.fillStyle = '#9fe8ff'; g.fillRect(p.head[0] + 2, p.head[1] - 8, 4, 2); g.fillRect(p.head[0] + 20, p.head[1] - 8, 4, 2); }
  if (of.head === 'hood') { g.strokeStyle = shade(of.headColor || of.color || '#d64a33', 0.15); g.lineWidth = 5; g.beginPath(); g.arc(p.head[0] - 6, p.head[1] + 2, HR * 1.18, Math.PI * 0.9, Math.PI * 1.75); g.stroke(); }
  if (o.prop) drawProp(g, o.prop, p, ink);
}
export function soccerBall(g, x, y, r, rot = 0, light = '#f2efe8') {
  g.save(); g.translate(x, y); g.rotate(rot); circle(g, 0, 0, r, light);
  g.fillStyle = '#16131c'; const pent = (cx, cy, rr2) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; g.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } g.closePath(); g.fill(); };
  pent(0, 0, r * 0.32); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + Math.PI / 5; g.save(); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip(); pent(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.28); g.restore(); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(r * 0.15, r * 0.15, r, 0, Math.PI * 2); g.arc(0, 0, r, 0, Math.PI * 2, true); g.fill(); g.restore();
}
function drawProp(g, prop, p, ink) {
  const t = typeof prop === 'string' ? { type: prop } : prop; const h = t.hand === 'B' ? p.hB : p.hF;
  switch (t.type) {
    case 'phone': rr(g, h[0] - 2, h[1] - 22, 14, 24, 3); g.fillStyle = ink; g.fill(); g.fillStyle = t.glow || '#9fd8ff'; g.fillRect(h[0], h[1] - 20, 10, 18); break;
    case 'ball': soccerBall(g, h[0] + 10, h[1] - 6, 14, t.rot || 0); break;
    case 'paper': g.fillStyle = '#f2e6c8'; g.fillRect(h[0] - 4, h[1] - 30, 30, 36); g.strokeStyle = '#b8a888'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(h[0], h[1] - 22 + i * 7); g.lineTo(h[0] + 20, h[1] - 22 + i * 7); g.stroke(); } break;
    case 'cup': g.fillStyle = '#f2efe8'; g.fillRect(h[0] - 2, h[1] - 18, 14, 18); seg(g, [[h[0] + 12, h[1] - 14], [h[0] + 17, h[1] - 9], [h[0] + 12, h[1] - 4]], 2.5, '#f2efe8'); break;
    case 'paddle': circle(g, h[0] + 12, h[1] - 6, 11, t.color || '#b2382a'); break;
    case 'pointer': seg(g, [h, [h[0] + 70, h[1] - 50]], 2.5, '#d8d0c0'); break;
    case 'tablet': rr(g, h[0] - 6, h[1] - 34, 40, 30, 4); g.fillStyle = ink; g.fill(); g.fillStyle = t.glow || '#7fd0d6'; g.fillRect(h[0] - 2, h[1] - 30, 32, 22); break;
    case 'flashlight': seg(g, [h, [h[0] + 14, h[1] - 4]], 6, '#3a3a44'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,240,200,.14)'; g.beginPath(); g.moveTo(h[0] + 14, h[1] - 4); g.lineTo(h[0] + 260, h[1] - 70); g.lineTo(h[0] + 260, h[1] + 60); g.closePath(); g.fill(); g.restore(); break;
  }
}
// world position of the head centre (for rings, labels, speech bubbles)
export function headPos(o) { const p = o.pose || POSES.stand, s = (o.s ?? 1) * (o.outfit?.kid ? 0.72 : 1), f = o.facing ?? 1; let [x, y] = p.head; if (o.rot) { const [hx, hy] = p.hip; const c = Math.cos(o.rot), sn = Math.sin(o.rot); [x, y] = [hx + (x - hx) * c - (y - hy) * sn, hy + (x - hx) * sn + (y - hy) * c]; } return [o.x + x * f * s, o.y + y * s, 26 * s]; }

// ---------- giant close-up head (fills the frame) ----------
// bigFace(g, cx, cy, r, { outfit, expr, talk, blink, look, rimColor, rimSide:-1|1, tilt })
export function bigFace(g, cx, cy, r, o = {}) {
  const st = S(), ink = st.ink, of = o.outfit || {}, rc = o.rimColor || '#ffc68a', side = o.rimSide ?? -1;
  g.save(); g.translate(cx, cy); if (o.tilt) g.rotate(o.tilt);
  // shoulders / clothing at the bottom (sculpted hoodie collar + drawstrings when top==='hoodie')
  const top = of.top || 'none', cc = top === 'labcoat' ? '#ebe7f0' : of.color || ink;
  if (top === 'hoodie') {
    const sg = g.createLinearGradient(-r * 1.2, r * 0.9, r * 1.2, r * 1.8);
    sg.addColorStop(0, shade(cc, -0.26)); sg.addColorStop(0.45, cc); sg.addColorStop(1, shade(cc, -0.32));
    g.fillStyle = sg; g.beginPath(); g.ellipse(0, r * 1.65, r * 1.32, r * 0.88, 0, Math.PI, Math.PI * 2); g.fill();
    // Subtle cloth folds, raglan shoulder seams & dual light specular rim on fabric
    g.strokeStyle = alpha('#050914', 0.45); g.lineWidth = r * 0.02;
    g.beginPath(); g.moveTo(-r * 0.62, r * 1.05); g.quadraticCurveTo(-r * 0.88, r * 1.32, -r * 0.98, r * 1.66); g.stroke();
    g.beginPath(); g.moveTo(r * 0.62, r * 1.05); g.quadraticCurveTo(r * 0.88, r * 1.32, r * 0.98, r * 1.66); g.stroke();
    g.setLineDash([r * 0.025, r * 0.025]);
    g.strokeStyle = alpha(shade(cc, 0.35), 0.35); g.lineWidth = r * 0.012;
    g.beginPath(); g.moveTo(-r * 0.58, r * 1.07); g.quadraticCurveTo(-r * 0.84, r * 1.32, -r * 0.94, r * 1.65); g.stroke();
    g.setLineDash([]);
    // Specular fabric crest on lit side
    g.strokeStyle = alpha(rc, 0.38); g.lineWidth = r * 0.025;
    g.beginPath(); g.ellipse(0, r * 1.65, r * 1.30, r * 0.86, 0, Math.PI * 1.65, Math.PI * 1.94); g.stroke();

    if (of.head !== 'hood') {
      // Draped relaxed hood collar resting around shoulders + crevice ambient occlusion
      g.fillStyle = 'rgba(0,0,0,0.42)';
      g.beginPath(); g.ellipse(0, r * 0.98, r * 0.90, r * 0.30, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = shade(cc, -0.22);
      g.beginPath(); g.ellipse(0, r * 0.92, r * 0.88, r * 0.28, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = alpha(shade(cc, 0.28), 0.78); g.lineWidth = r * 0.035;
      g.beginPath(); g.ellipse(0, r * 0.92, r * 0.84, r * 0.24, 0, 0.15, Math.PI - 0.15); g.stroke();
    }
    // Dual warm-cream hoodie drawstrings w/ subtle natural sway + gold aglets
    const sway = o.sway || 0;
    for (const sx of [-0.14, 0.14]) {
      seg(g, [[sx * r, r * 1.05], [sx * r * 1.08 + sway, r * 1.56]], r * 0.038, '#f4efe6');
      circle(g, sx * r * 1.08 + sway, r * 1.56, r * 0.024, '#ffd98a');
    }
    // Gold "(T)" chest emblem: auto-active on locked MC royal blue hoodie (#1e56a0) unless opted out
    if (of.emblem === true || (of.emblem !== false && (cc || '').toLowerCase() === '#1e56a0')) {
      const bx = r * 0.48, by = r * 1.36, br = r * 0.14;
      ring(g, bx, by, br, r * 0.022, '#f5be4f');
      circle(g, bx, by, br * 0.82, 'rgba(12, 24, 52, 0.72)');
      seg(g, [[bx - br * 0.45, by - br * 0.25], [bx + br * 0.45, by - br * 0.25]], r * 0.028, '#ffe082');
      seg(g, [[bx, by - br * 0.25], [bx, by + br * 0.48]], r * 0.028, '#ffe082');
    }
  } else {
    g.fillStyle = top === 'none' ? ink : cc; g.beginPath(); g.ellipse(0, r * 1.65, r * 1.25, r * 0.85, 0, Math.PI, Math.PI * 2); g.fill();
  }
  if (of.head === 'hood') { const hc = of.headColor || of.color || '#d64a33'; circle(g, side * -r * 0.04, r * 0.06, r * 1.2, shade(hc, -0.15)); g.strokeStyle = alpha(shade(hc, 0.4), 0.7); g.lineWidth = r * 0.05; g.beginPath(); g.arc(-r * 0.05, 0, r * 1.12, Math.PI * 1.1, Math.PI * 1.5); g.stroke(); }
  // rim crescent on the lit side (+ optional opposite rim2 bounce)
  if (o.rim2) { const r2 = { color: '#7ee8ff', side: -side, ...o.rim2 }; g.save(); g.beginPath(); g.arc(0, 0, r + r * 0.045, 0, Math.PI * 2); g.arc(r2.side * r * 0.06, r * 0.01, r, 0, Math.PI * 2, true); g.fillStyle = r2.color; g.fill('evenodd'); g.restore(); }
  g.save(); g.beginPath(); g.arc(0, 0, r + r * 0.06, 0, Math.PI * 2); g.arc(side * r * 0.07, r * 0.02, r, 0, Math.PI * 2, true); g.fillStyle = rc; g.fill('evenodd'); g.restore();
  // Subtle 3D spherical matte gradient inside dark ink head (keeps pure obsidian character while adding volume!)
  const hg = g.createRadialGradient(-side * r * 0.35, -r * 0.32, r * 0.08, 0, 0, r);
  hg.addColorStop(0, shade(ink, 0.14)); hg.addColorStop(0.65, ink); hg.addColorStop(1, '#040307');
  circle(g, 0, 0, r, hg);
  if (of.head && !['hood', 'none'].includes(of.head)) drawHeadwear(g, { ...of, _ink: ink }, 0, 0, r, 'main');
  face(g, 0, 0, r, { expr: o.expr, talk: o.talk, blink: o.blink, look: o.look, front: true, override: o.face });
  if (of.face === 'glasses') { g.strokeStyle = st.feature; g.lineWidth = r * 0.06; for (const dx of [-0.34, 0.34]) { g.beginPath(); g.arc(dx * r, -r * 0.16, r * 0.26, 0, Math.PI * 2); g.stroke(); } }
  if (of.face === 'sunglasses') { g.fillStyle = '#05060a'; rr(g, -r * 0.66, -r * 0.34, r * 0.6, r * 0.4, r * 0.12); g.fill(); rr(g, r * 0.06, -r * 0.34, r * 0.6, r * 0.4, r * 0.12); g.fill(); g.fillStyle = 'rgba(160,230,255,.6)'; g.fillRect(-r * 0.55, -r * 0.28, r * 0.12, r * 0.05); }
  g.restore();
}
// Overhead top-down figure (for lying on elevator/room floor or aerial shots)
export function drawFigureTopDown(g, o = {}) {
  const st = S(), ink = o.ink || st.ink, of = o.outfit || {}, s = o.s ?? 1, rot = o.rot ?? 0, c = of.color || st.ink;
  const rc = o.rim?.color || '#ffc68a';
  g.save(); g.translate(o.x || 0, o.y || 0); g.rotate(rot); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.ellipse(4, 8, 54, 96, 0, 0, Math.PI * 2); g.fill();
  seg(g, [[-14, 24], [-20, 82], [-26, 128]], 16, of.legs || ink);
  seg(g, [[14, 24], [20, 82], [26, 128]], 16, of.legs || ink);
  if (of.shoes !== false && (of.shoes || of.top === 'hoodie')) {
    const sc = of.shoeColor || (c === st.ink ? '#1e56a0' : c);
    for (const sx of [-26, 26]) {
      g.fillStyle = sc; g.beginPath(); g.ellipse(sx, 134, 11, 16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#f4efe6'; g.beginPath(); g.ellipse(sx, 143, 8, 5, 0, 0, Math.PI * 2); g.fill();
    }
  }
  seg(g, [[-30, -34], [-48, -12], [-42, 24]], 13, c);
  seg(g, [[30, -34], [48, -12], [42, 24]], 13, c);
  circle(g, -42, 24, 9, ink); circle(g, 42, 24, 9, ink);
  rr(g, -30, -44, 60, 74, 18); g.fillStyle = c; g.fill();
  g.strokeStyle = alpha(rc, 0.65); g.lineWidth = 3; g.stroke();
  circle(g, 0, -70, 32, rc); circle(g, 0, -70, 29, ink);
  if (of.head && !['hood', 'none'].includes(of.head)) drawHeadwear(g, { ...of, _ink: ink }, 0, -70, 29, 'main');
  face(g, 0, -70, 29, { expr: o.expr || 'scared', blink: o.blink, look: o.look, front: true, override: o.face });
  g.restore();
}

// Symmetric full-body front-facing figure with gesture & questioning body-language support
export function drawFigureFront(g, o = {}) {
  const st = S(), ink = o.ink || st.ink, of = o.outfit || {}, s = (o.s ?? 1) * (of.kid ? 0.72 : 1);
  const rc = o.rim === false ? null : (o.rim?.color || '#ffc68a'), c = of.color || '#1e56a0';
  const shrug = o.shrug ? clamp(o.shrug) : 0, tilt = o.tilt || 0, inspect = o.inspectHands ? clamp(o.inspectHands) : 0;
  const waveL = o.waveL || 0, waveR = o.waveR || 0, ageElder = of.age === 'elder';
  const armLX = -28 - waveL * 14 - shrug * 24 + inspect * 8;
  const armLY = -134 - waveL * 26 - shrug * 18 - inspect * 22;
  const handLX = -26 - waveL * 20 - shrug * 34 + inspect * 14;
  const handLY = -100 - waveL * 60 - shrug * 46 - inspect * 52;
  const armRX = 28 + waveR * 14 + shrug * 24 - inspect * 8;
  const armRY = -134 - waveR * 26 - shrug * 18 - inspect * 22;
  const handRX = 26 + waveR * 20 + shrug * 34 - inspect * 14;
  const handRY = -100 - waveR * 60 - shrug * 46 - inspect * 52;
  g.save(); if (o.alpha != null) g.globalAlpha *= o.alpha;
  if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(o.x, o.y + 2, 36 * s, 6 * s, 0, 0, Math.PI * 2); g.fill(); }
  g.translate(o.x, o.y); g.scale(s, s);
  if (tilt) { g.translate(0, -100); g.rotate(tilt); g.translate(0, 100); }
  const drawBody = (col, isRim) => {
    const pad = isRim ? 3.5 : 0;
    // Legs
    seg(g, [[-12, -100], [-14, -50], [-14, -6]], 13 + pad, col);
    seg(g, [[12, -100], [14, -50], [14, -6]], 13 + pad, col);
    // Arms
    seg(g, [[-18, -170], [armLX, armLY], [handLX, handLY]], 11 + pad, col);
    seg(g, [[18, -170], [armRX, armRY], [handRX, handRY]], 11 + pad, col);
    // Torso
    rr(g, -18 - pad * 0.5, -178, 36 + pad, 86, 10); g.fillStyle = isRim ? col : (of.top === 'hoodie' ? c : of.top === 'labcoat' ? '#ebe7f0' : col); g.fill();
    // Head
    circle(g, 0, -208, 26 + pad * 0.6, isRim ? col : ink);
  };
  if (rc) { g.save(); g.translate(-3.5, -2.5); drawBody(rc, true); g.restore(); }
  drawBody(ink, false);
  if (of.top === 'hoodie') {
    seg(g, [[-18, -170], [armLX, armLY], [lerp(armLX, handLX, 0.8), lerp(armLY, handLY, 0.8)]], 15.5, c);
    seg(g, [[18, -170], [armRX, armRY], [lerp(armRX, handRX, 0.8), lerp(armRY, handRY, 0.8)]], 15.5, c);
    rr(g, -18, -100, 36, 8, 3); g.fillStyle = shade(c, -0.25); g.fill();
    poly(g, [[-11, -124], [11, -124], [13, -106], [-13, -106]], shade(c, -0.14));
    for (const dx of [-5, 5]) { seg(g, [[dx, -172], [dx, -152]], 2, '#f4efe6'); circle(g, dx, -152, 1.4, '#ffd98a'); }
    if (of.emblem !== false && c.toLowerCase() === '#1e56a0') { ring(g, 9, -155, 4.5, 1.2, '#f5be4f'); seg(g, [[7, -156], [11, -156]], 1.2, '#ffe082'); seg(g, [[9, -156], [9, -152.5]], 1.2, '#ffe082'); }
  }
  if (of.shoes !== false && (of.shoes || of.top === 'hoodie')) {
    for (const sx of [-15, 15]) { rr(g, sx - 11, -6, 22, 6, 3); g.fillStyle = '#f4efe6'; g.fill(); rr(g, sx - 10, -17, 20, 11, 5); g.fillStyle = c; g.fill(); circle(g, sx, -14, 2.2, '#f5be4f'); }
  }
  if (ageElder) {
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 4;
    for (const dx of [-24, 24]) { g.beginPath(); g.arc(dx, -214, 7, 0, Math.PI * 2); g.stroke(); }
  }
  if (of.head && !['hood', 'none'].includes(of.head)) drawHeadwear(g, { ...of, _ink: ink }, 0, -208, 26, 'main');
  face(g, 0, -208, 26, { expr: o.expr || 'neutral', talk: o.talk, blink: o.blink, look: o.look, front: true, override: o.face });
  g.restore();
}

// Grounded horizontal collapsed / unconscious figure resting flush on floor y (ZERO floating hip rotation)
export function drawCollapsedFigure(g, o = {}) {
  const { x = 800, y = 860, facing = 1, s = 1.15, outfit = {}, expr = 'sleepy', blink = true } = o;
  const st = S(), ink = outfit._ink || st.ink, c = outfit.color || '#1e56a0', rc = o.rim?.color || '#7ee8ff';
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.48)';
  g.beginPath(); g.ellipse(x, y + 3, 118 * s, 12 * s, 0, 0, Math.PI * 2); g.fill();
  g.translate(x, y - 14 * s); g.scale(facing * s, s);
  const drawLying = (col, pad) => {
    seg(g, [[-18, 0], [-65, -4], [-108, 6]], 13 + pad, col);
    seg(g, [[-18, 4], [-60, 8], [-98, 10]], 12 + pad, col);
    rr(g, -22, -16 - pad * 0.4, 84, 32 + pad * 0.8, 14); g.fillStyle = pad > 0 ? col : (outfit.top === 'hoodie' ? c : col); g.fill();
    seg(g, [[52, -6], [78, 8], [108, 12]], 11 + pad, pad > 0 ? col : (outfit.top === 'hoodie' ? c : col));
    circle(g, 88, -8, 25 + pad * 0.5, pad > 0 ? col : ink);
  };
  drawLying(rc, 3.5);
  drawLying(ink, 0);
  if (outfit.shoes !== false) {
    rr(g, -116, -2, 16, 18, 5); g.fillStyle = c; g.fill();
    rr(g, -118, 8, 18, 6, 3); g.fillStyle = '#f4efe6'; g.fill();
  }
  face(g, 88, -8, 25, { expr, blink, look: [0.3, 0.2] });
  g.restore();
}

// Seated/occluded character clipped cleanly above desk, car window, or hot-spring water line
export function drawSeatedFigure(g, o = {}, clipY = o.y - 68) {
  g.save();
  g.beginPath(); g.rect(-E.W, -E.H, E.W * 3, clipY + E.H); g.clip();
  drawFigure(g, { pose: POSES.sit, shadow: false, ...o });
  g.restore();
}

// Animated animal companion ('cat' | 'bird' | 'dog') with idle tail/wing motion
export function drawAnimal(g, o = {}) {
  const { type = 'cat', x = 500, y = 700, s = 1, facing = 1, t = 0, color = '#e67e22', blink = false } = o;
  g.save(); g.translate(x, y); g.scale(facing * s, s);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 2, 24, 5, 0, 0, Math.PI * 2); g.fill();
  if (type === 'cat') {
    const wag = Math.sin(t * 3.4) * 10;
    g.strokeStyle = shade(color, -0.15); g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-14, -10); g.quadraticCurveTo(-34, -22 + wag, -28, -46 + wag * 0.5); g.stroke();
    g.fillStyle = color; g.beginPath(); g.ellipse(0, -18, 16, 20, 0, 0, Math.PI * 2); g.fill();
    circle(g, 8, -42, 14, color);
    poly(g, [[-3, -50], [-1, -66], [7, -53]], color);
    poly(g, [[10, -53], [19, -66], [20, -49]], color);
    const ec = '#111';
    if (blink) { seg(g, [[4, -44], [9, -44]], 2, ec); seg(g, [[13, -44], [18, -44]], 2, ec); }
    else { circle(g, 7, -44, 2.3, ec); circle(g, 16, -44, 2.3, ec); }
    poly(g, [[11, -39], [14, -39], [12.5, -37]], '#fda4af');
  } else if (type === 'bird') {
    const flap = Math.sin(t * 10) * 6;
    seg(g, [[-4, -10], [-4, 0]], 2.5, '#f59e0b'); seg(g, [[4, -10], [4, 0]], 2.5, '#f59e0b');
    g.fillStyle = color; g.beginPath(); g.ellipse(0, -18, 15, 11, -0.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = shade(color, -0.2); g.beginPath(); g.ellipse(-4, -18 - flap * 0.3, 10, 5, 0.3, 0, Math.PI * 2); g.fill();
    circle(g, 11, -26, 8.5, color);
    poly(g, [[18, -27], [26, -24], [18, -22]], '#f59e0b');
    circle(g, 13, -27, 1.8, '#fff'); circle(g, 13.5, -27, 1, '#111');
  } else {
    const wag = Math.sin(t * 7) * 8;
    seg(g, [[-18, -22], [-32, -34 + wag]], 6, color);
    g.fillStyle = color; rr(g, -20, -32, 34, 20, 9); g.fill();
    for (const lx of [-14, -6, 6, 12]) seg(g, [[lx, -14], [lx, 0]], 5, color);
    circle(g, 16, -38, 12, color);
    g.fillStyle = shade(color, -0.28); g.beginPath(); g.ellipse(9, -36, 4.5, 9, 0.2, 0, Math.PI * 2); g.fill();
    circle(g, 20, -40, 2, '#111'); circle(g, 27, -36, 2.5, '#111');
  }
  g.restore();
}
