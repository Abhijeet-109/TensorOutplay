// shared_assets/cast/doom_CANONICAL.js — Doctor Doom v2.1 "Iron Sovereign" 3D Rig
// Upgraded from Claude's 3D lofted-ribbon + Blinn-Phong heightfield rig with fixes:
//   1) Side-profile mask seated cleanly inside hood (no floating offset) + wider hood cowl framing
//   2) Crisp fine-link twin gold cloak chains (individual spaced oval links, zero clumping)
//   3) Articulated sabaton armor plates + ankle strap & rivets on boots
//   4) Natural heroic elbow bend on raised arcane gauntlet pose + standard Doom (dagger: false default)
// Same public API:
//   drawDoom(g, {x,y,s,facing,angle,pose,rimColor,alpha,sway,arcane,yaw,aura,dagger,eyeGlow})
//   drawDoomMaskCloseUp(g, cx, cy, r, {eyeGlow,hood,tilt,angle,yaw,rimColor})

const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const H = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rgb = (c, a = 1) => (a >= 1 ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`);
const ramp = (st, t) => { t = clamp(t) * (st.length - 1); const i = Math.min(st.length - 2, t | 0); return mix(st[i], st[i + 1], t - i); };
const R = (arr) => arr.map(H);
const MAT = {
  steel: R(['#05080f', '#141d2c', '#2c3a52', '#52637d', '#8798b1', '#c4d0e0', '#f2f6fb']),
  cloth: R(['#011a13', '#032b20', '#064a35', '#0a6b4b', '#14935f', '#2cc283']),
  lining: R(['#03150f', '#06291c', '#0a4630', '#0f6444', '#17885b']),
  tunic: R(['#021c15', '#043525', '#06513a', '#0a7050', '#12926a']),
  gold: R(['#2b1203', '#6b2f08', '#b45f0c', '#e8a21b', '#ffd24a', '#fff3c0']),
  leather: R(['#150a03', '#2e1507', '#4f270d', '#7a4219', '#a5622b']),
};
let EMERALD = [34, 255, 120];
function setRim(col) { EMERALD = col || [34, 255, 120]; }

const L1 = norm3([-0.5, -0.62, 0.6]);
const RIMV = norm3([0.9, -0.1, -0.45]);
const HALF = norm3([L1[0], L1[1], L1[2] + 1]);
function shadeT(n) {
  const d = dot3(n, L1);
  const wrap = clamp((d + 0.45) / 1.45);
  const sky = clamp(0.5 - n[1] * 0.5);
  const sp = Math.pow(Math.max(0, dot3(n, HALF)), 38);
  return clamp(0.10 + 0.52 * wrap + 0.2 * sky * wrap + 0.5 * sp + 0.05 * Math.sin(n[1] * 7 + n[0] * 3));
}
const rimOf = (n) => Math.pow(Math.max(0, dot3(n, RIMV)), 2.5);
function shadeMat(stops, n, rimK = 1, rimCol = EMERALD) {
  let c = ramp(stops, shadeT(n));
  const r = rimOf(n) * rimK;
  if (r > 0.01) c = mix(c, rimCol, clamp(r * 0.55));
  return c;
}

const mkView = (yaw, px) => ({ yaw, c: Math.cos(yaw), s: Math.sin(yaw), px });
const P = (V, p) => [p[0] * V.c + p[2] * V.s, p[1]];
const Zd = (V, p) => -p[0] * V.s + p[2] * V.c;
const RN = (V, n) => [n[0] * V.c + n[2] * V.s, n[1], -n[0] * V.s + n[2] * V.c];

function tbl(t, v) {
  if (v <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (v <= t[i][0]) { const k = (v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return lerp(t[i - 1][1], t[i][1], k); }
  return t[t.length - 1][1];
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function poly(g, pts) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); }
function rrect(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

// =====================================================================================
//  LOFT  — lofted cloth ribbons (cape, hood, skirt, belt)
// =====================================================================================
function loft(V, c) {
  const { n, m } = c;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const row = [];
    for (let j = 0; j <= m; j++) {
      const t = j / m; const [p0, p1] = c.psi(t); const ps = p0 + (p1 - p0) * (k / n);
      const f = c.fold ? c.fold(ps, t) : 1;
      const A = c.a(t) * f, B = c.b(t) * f;
      const p3 = [(c.xc ? c.xc(t) : 0) + A * Math.sin(ps), c.y(t) + (c.yw ? c.yw(ps, t) : 0), c.zc(t) - B * Math.cos(ps)];
      row.push({ s: P(V, p3), z: Zd(V, p3) });
    }
    pts.push(row);
  }
  const out = [];
  for (let k = 0; k < n; k++) {
    const [q0, q1] = c.psi(0.5); const pm = q0 + (q1 - q0) * ((k + 0.5) / n);
    const wob = c.wob ? c.wob(pm) : 0;
    const A = c.a(0.5), B = c.b(0.5);
    const nm = norm3([Math.sin(pm + wob) / A, -(c.slope || 0), -Math.cos(pm + wob) / B]);
    const nr = RN(V, nm);
    const outer = nr[2] > 0;
    const nl = outer ? nr : [-nr[0], -nr[1], -nr[2]];
    out.push({ outer, z: pts[k][Math.floor(m / 2)].z, k, nl });
    const rec = out[out.length - 1];
    rec.draw = (g) => {
      const stops = outer ? c.pal : (c.palIn || c.pal);
      const t = shadeT(nl) * (outer ? 1 : 0.8);
      const rim = rimOf(nl) * (c.rimK ?? 1);
      let top = ramp(stops, t * (c.topK ?? 1)), bot = ramp(stops, t * (c.botK ?? 0.85) - 0.04);
      if (rim > 0.02) { top = mix(top, EMERALD, clamp(rim * 0.5)); bot = mix(bot, EMERALD, clamp(rim * 0.35)); }
      const L = pts[k], Rr = pts[k + 1];
      const pp = []; for (let j = 0; j <= m; j++) pp.push(L[j].s); for (let j = m; j >= 0; j--) pp.push(Rr[j].s);
      let y0 = 1e9, y1 = -1e9; pp.forEach((p) => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      const gr = g.createLinearGradient(0, y0, 0, y1 + 0.01);
      gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(bot));
      poly(g, pp); g.fillStyle = gr; g.fill();
      g.strokeStyle = gr; g.lineWidth = V.px * 0.9; g.stroke();
      if (c.seam !== false) {
        g.strokeStyle = 'rgba(0,12,8,0.28)'; g.lineWidth = V.px * 0.8;
        g.beginPath(); for (let j = 0; j <= m; j++) (j ? g.lineTo(L[j].s[0], L[j].s[1]) : g.moveTo(L[j].s[0], L[j].s[1])); g.stroke();
      }
      if (c.hem && outer) {
        g.strokeStyle = rgb(mix(top, EMERALD, 0.55), 0.85); g.lineWidth = V.px * 1.6;
        g.beginPath(); g.moveTo(L[m].s[0], L[m].s[1]); g.lineTo(Rr[m].s[0], Rr[m].s[1]); g.stroke();
      }
    };
  }
  out.pts = pts; out.c = c;
  return out;
}
function edgeLine(V, c, side) {
  const pl = []; const m = c.m || 24;
  for (let j = 0; j <= m; j++) {
    const t = j / m; const [p0, p1] = c.psi(t); const ps = side < 0 ? p0 : p1; const f = c.fold ? c.fold(ps, t) : 1;
    const p3 = [(c.xc ? c.xc(t) : 0) + c.a(t) * f * Math.sin(ps), c.y(t), c.zc(t) - c.b(t) * f * Math.cos(ps)];
    pl.push({ s: P(V, p3), z: Zd(V, p3) });
  }
  return pl;
}

// =====================================================================================
//  MASK  — sculpted heightfield (units: r = 1)
// =====================================================================================
const OUT_W = [[-1.0, 0.12], [-0.92, 0.36], [-0.78, 0.58], [-0.5, 0.72], [-0.1, 0.77], [0.3, 0.73], [0.6, 0.58], [0.85, 0.35], [0.97, 0.21]];
const yBrow = (ax) => -0.27 - 0.19 * clamp((ax - 0.08) / 0.55);
function zf(x, y) {
  const ax = Math.abs(x);
  let z = Math.min(0.66 - 0.2 * ax, 0.72 - 0.6 * ax, 1.45 - 2.0 * ax);
  if (y < -0.45) z -= 0.55 * Math.pow(-0.45 - y, 1.3); else if (y > 0.45) z -= 0.5 * Math.pow(y - 0.45, 1.2);
  const yb = yBrow(ax), dy = yb - y;
  if (dy > 0 && ax > 0.04) z += 0.13 * (1 - clamp(dy / 0.22)) * sstep(0.04, 0.12, ax);
  const win = sstep(0.07, 0.10, ax) * (1 - sstep(0.58, 0.64, ax)) * sstep(yb - 0.004, yb + 0.012, y) * (1 - sstep(yb + 0.15, yb + 0.185, y));
  z -= 0.16 * win;
  const tN = clamp((y + 0.3) / 0.56), wN = 0.045 + 0.11 * tN;
  if (ax < wN && y > -0.34 && y < 0.3) z += (0.09 + 0.22 * tN) * (1 - ax / wN) * (1 - sstep(0.2, 0.3, y));
  z += 0.05 * Math.exp(-(((ax - 0.42) ** 2) / 0.02 + ((y - 0.08) ** 2) / 0.03));
  const gm = sstep(0.27, 0.25, ax) * sstep(0.34, 0.36, y) * (1 - sstep(0.55, 0.57, y));
  z -= 0.075 * gm;
  z += 0.05 * Math.exp(-((x * x) / 0.04 + ((y - 0.8) ** 2) / 0.02));
  return z;
}
let MGRID = null;
function maskGrid(N, M) {
  if (MGRID && MGRID.N === N && MGRID.M === M) return MGRID;
  const v = [];
  for (let j = 0; j <= M; j++) {
    const y = lerp(-1.0, 0.97, j / M), w = tbl(OUT_W, y);
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1, x = u * w, z = zf(x, y), h = 0.006;
      const fx = (zf(x + h, y) - zf(x - h, y)) / (2 * h), fy = (zf(x, y + h) - zf(x, y - h)) / (2 * h);
      v.push({ x, y, z, n: norm3([-fx, -fy, 1]), u, j });
    }
  }
  MGRID = { N, M, v }; return MGRID;
}
const SEAMS = [
  [[0, -0.99], [0, -0.42]],
  [[0.30, -0.93], [0.46, -0.72], [0.55, -0.55]],
  [[0.08, -0.27], [0.2, -0.285], [0.35, -0.325], [0.5, -0.4], [0.66, -0.46]],
  [[0.048, -0.3], [0.1, -0.12], [0.15, 0.2], [0.155, 0.28]],
  [[0.17, -0.05], [0.4, -0.03], [0.62, -0.07]],
  [[0.28, 0.30], [0.28, 0.60], [0.4, 0.62], [0.56, 0.5]],
  [[0.2, 0.62], [0.17, 0.96]],
  [[0.28, 0.31], [0.5, 0.18], [0.66, 0.2]],
];
const RIVETS = [[0.3, -0.78], [0.5, -0.64], [0.6, -0.5], [0.17, -0.34], [0.64, -0.12], [0.56, 0.12], [0.6, 0.3], [0.5, 0.5], [0.4, 0.62], [0.33, 0.74], [0.18, 0.7], [0.2, 0.3], [0.62, 0.0], [0.14, -0.62]];

function surf(V, x, y, lift = 0) {
  const z = zf(x, y) + lift, h = 0.006;
  const fx = (zf(x + h, y) - zf(x - h, y)) / (2 * h), fy = (zf(x, y + h) - zf(x, y - h)) / (2 * h);
  const n = norm3([-fx, -fy, 1]); const p = [x, y, z];
  return { s: P(V, p), z: Zd(V, p), nr: RN(V, n), p };
}

function drawMask(g, V, o) {
  const { eyeGlow = 1, hood = true, pxr = 100 } = o;
  const N = pxr > 70 ? 46 : 24, M = pxr > 70 ? 58 : 30;
  const G = maskGrid(N, M), W = N + 1;
  const quads = [];
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = G.v[j * W + i], b = G.v[j * W + i + 1], c = G.v[(j + 1) * W + i + 1], d = G.v[(j + 1) * W + i];
    const n = norm3([a.n[0] + b.n[0] + c.n[0] + d.n[0], a.n[1] + b.n[1] + c.n[1] + d.n[1], a.n[2] + b.n[2] + c.n[2] + d.n[2]]);
    const nr = RN(V, n); if (nr[2] < 0.01) continue;
    const pa = [a.x, a.y, a.z], pb = [b.x, b.y, b.z], pc = [c.x, c.y, c.z], pd = [d.x, d.y, d.z];
    quads.push({ z: Zd(V, pa) + Zd(V, pc), nr, q: [P(V, pa), P(V, pb), P(V, pc), P(V, pd)], y: (a.y + c.y) / 2, ax: Math.abs(a.x + c.x) / 2, u: Math.abs(a.u + c.u) / 2, h: ((i * 7 + j * 13) % 5) / 5 });
  }
  quads.sort((p, q) => p.z - q.z);
  for (const q of quads) {
    const t = shadeT(q.nr) + (q.h - 0.5) * 0.02;
    let c = ramp(MAT.steel, t);
    c = mix(c, [60, 80, 110], 0.10);
    const rim = rimOf(q.nr); if (rim > 0.02) c = mix(c, EMERALD, clamp(rim * 0.5));
    let occ = 1; if (hood) occ = (1 - 0.62 * sstep(-0.15, -0.95, q.y)) * (1 - 0.5 * sstep(0.5, 0.8, q.ax)) * (1 - 0.25 * sstep(0.6, 1.0, q.y));
    occ *= 1 - 0.35 * sstep(0.82, 1.0, q.u);
    c = [c[0] * occ, c[1] * occ, c[2] * occ];
    poly(g, q.q); g.fillStyle = rgb(c); g.fill(); g.strokeStyle = rgb(c); g.lineWidth = V.px * 0.7; g.stroke();
  }
  for (const sg of [-1, 1]) for (const sm of SEAMS) {
    if (sm[0][0] === 0 && sg > 0) continue;
    const pts = [];
    for (let i = 0; i < sm.length - 1; i++) for (let k = 0; k < 6; k++) { const t = k / 6; pts.push([lerp(sm[i][0], sm[i + 1][0], t) * sg, lerp(sm[i][1], sm[i + 1][1], t)]); }
    pts.push([sm[sm.length - 1][0] * sg, sm[sm.length - 1][1]]);
    const ss = pts.map((p) => surf(V, p[0], p[1], 0.004));
    const stroke = (dx, dy, col, w) => {
      g.strokeStyle = col; g.lineWidth = V.px * w; g.lineCap = 'round'; g.beginPath(); let on = false;
      ss.forEach((p) => { if (p.nr[2] > 0.08) { const x = p.s[0] + dx * V.px, y = p.s[1] + dy * V.px; on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; });
      g.stroke();
    };
    stroke(0.9, 1.1, 'rgba(225,238,255,0.30)', 1.1);
    stroke(0, 0, 'rgba(3,6,12,0.88)', 1.9);
  }
  const edge = [];
  for (let j = 0; j <= M; j++) edge.push(G.v[j * W]);
  for (let i = 1; i <= N; i++) edge.push(G.v[M * W + i]);
  for (let j = M - 1; j >= 0; j--) edge.push(G.v[j * W + N]);
  for (let i = N - 1; i >= 0; i--) edge.push(G.v[i]);
  g.beginPath(); edge.forEach((e, i) => { const s = P(V, [e.x, e.y, e.z]); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath();
  g.strokeStyle = 'rgba(4,8,14,0.95)'; g.lineWidth = V.px * 2.4; g.lineJoin = 'round'; g.stroke();
  for (const sg of [-1, 1]) for (const rv of RIVETS) {
    const s = surf(V, rv[0] * sg, rv[1], 0.01); if (s.nr[2] < 0.25) continue;
    const rr = 0.026 * (0.5 + 0.5 * s.nr[2]);
    g.fillStyle = 'rgba(2,5,10,0.9)'; g.beginPath(); g.arc(s.s[0] + 0.004, s.s[1] + 0.005, rr * 1.25, 0, PI * 2); g.fill();
    const gr = g.createRadialGradient(s.s[0] - rr * 0.35, s.s[1] - rr * 0.4, rr * 0.1, s.s[0], s.s[1], rr);
    gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(0.5, '#7d8ca3'); gr.addColorStop(1, '#1b2434');
    g.fillStyle = gr; g.beginPath(); g.arc(s.s[0], s.s[1], rr, 0, PI * 2); g.fill();
  }
  for (const sg of [-1, 1]) {
    const ctr = surf(V, sg * 0.35, yBrow(0.35) + 0.095, -0.01);
    const vis = clamp((ctr.nr[2] - 0.05) * 2.2); if (vis < 0.02) continue;
    const yb = (ax) => yBrow(ax);
    const sock = [[0.10, yb(0.10) + 0.005], [0.35, yb(0.35) + 0.0], [0.60, yb(0.6) + 0.0], [0.58, yb(0.58) + 0.15], [0.35, yb(0.35) + 0.17], [0.12, yb(0.12) + 0.15]]
      .map((p) => surf(V, p[0] * sg, p[1], -0.12).s);
    poly(g, sock);
    const sgr = g.createLinearGradient(0, sock[0][1] - 0.1, 0, sock[3][1] + 0.1); sgr.addColorStop(0, '#010204'); sgr.addColorStop(1, '#04070c');
    g.fillStyle = sgr; g.globalAlpha = vis; g.fill(); g.globalAlpha = 1;
    if (eyeGlow > 0.02) {
      const e = surf(V, sg * 0.35, yBrow(0.35) + 0.095, -0.1);
      const fw = Math.max(0.2, e.nr[2]);
      g.save(); g.globalAlpha = vis; g.globalCompositeOperation = 'lighter';
      g.translate(e.s[0], e.s[1]);
      const rg = g.createRadialGradient(0, 0, 0.01, 0, 0, 0.30);
      rg.addColorStop(0, `rgba(34,255,102,${0.55 * eyeGlow})`); rg.addColorStop(0.45, `rgba(16,185,129,${0.2 * eyeGlow})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 0.30, 0, PI * 2); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.rotate(sg * -0.16); g.scale(fw, 1);
      const cg = g.createLinearGradient(-0.2, 0, 0.2, 0);
      cg.addColorStop(0, `rgba(16,185,129,${0.0 + 0.9 * eyeGlow})`); cg.addColorStop(0.5, `rgba(235,255,245,${0.2 + 0.8 * eyeGlow})`); cg.addColorStop(1, `rgba(16,185,129,${0.9 * eyeGlow})`);
      g.fillStyle = cg; g.beginPath(); g.moveTo(-0.2, 0); g.quadraticCurveTo(0, -0.05 - 0.01 * eyeGlow, 0.2, -0.005); g.quadraticCurveTo(0, 0.05, -0.2, 0); g.fill();
      if (eyeGlow > 0.5) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(120,255,180,${0.35 * eyeGlow})`; g.lineWidth = V.px * 1.2; g.beginPath(); g.moveTo(-0.42, 0); g.lineTo(0.42, 0); g.stroke(); }
      g.restore();
    }
  }
  { const ctr = surf(V, 0, 0.45, 0); const vis = clamp((ctr.nr[2] - 0.05) * 2.5);
    if (vis > 0.02) {
      const q = [[-0.25, 0.345], [0.25, 0.345], [0.25, 0.565], [-0.25, 0.565]].map((p) => surf(V, p[0], p[1], -0.04).s);
      g.globalAlpha = vis; poly(g, q); g.fillStyle = '#03060a'; g.fill();
      g.strokeStyle = 'rgba(160,178,205,0.65)'; g.lineWidth = V.px * 1.4; g.stroke();
      for (let k = -2; k <= 2; k++) {
        const x = k * 0.095; const a = surf(V, x, 0.355, -0.03), b = surf(V, x, 0.555, -0.03);
        g.strokeStyle = rgb(ramp(MAT.steel, 0.28 + 0.2 * clamp(a.nr[2]))); g.lineWidth = V.px * 3.4; g.beginPath(); g.moveTo(a.s[0], a.s[1]); g.lineTo(b.s[0], b.s[1]); g.stroke();
        g.strokeStyle = 'rgba(210,225,245,0.3)'; g.lineWidth = V.px * 1; g.beginPath(); g.moveTo(a.s[0] - V.px, a.s[1]); g.lineTo(b.s[0] - V.px, b.s[1]); g.stroke();
      }
      g.globalAlpha = 1;
    } }
  const rn = rng(77);
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = (rn() * 2 - 1) * 0.6, y = -0.85 + rn() * 1.7, l = 0.03 + rn() * 0.08, an = -0.5 + rn() * 0.9;
    const a = surf(V, x, y, 0.002), b = surf(V, x + Math.cos(an) * l, y + Math.sin(an) * l, 0.002);
    if (a.nr[2] < 0.3 || b.nr[2] < 0.3) continue;
    g.strokeStyle = `rgba(235,245,255,${0.08 + rn() * 0.14})`; g.lineWidth = V.px * 0.8; g.beginPath(); g.moveTo(a.s[0], a.s[1]); g.lineTo(b.s[0], b.s[1]); g.stroke();
  }
  const gl = surf(V, -0.22, -0.62, 0); if (gl.nr[2] > 0.3) {
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(gl.s[0], gl.s[1], 0.1, 0.022, -0.35, 0, PI * 2); g.fill();
  }
}

// =====================================================================================
//  HOOD  (r units) — Fix 1: wider cowl opening so side-profile mask stays seated inside
// =====================================================================================
const HOOD_A = [[-1.85, 0], [-1.75, 0.16], [-1.5, 0.58], [-1.2, 0.92], [-0.8, 1.22], [-0.3, 1.38], [0.3, 1.44], [0.9, 1.40], [1.5, 1.36]];
const HOOD_W = [[-1.85, 0], [-1.45, 0], [-1.2, 0.36], [-0.8, 0.82], [-0.3, 1.08], [0.4, 1.12], [0.9, 1.04], [1.1, 0.72], [1.22, 0.24], [1.3, 0]];
function hoodCfg(V, o = {}) {
  const yy = (t) => lerp(-1.85, 1.5, t);
  const th = (y) => { const a = tbl(HOOD_A, y); return a < 0.02 ? 0 : Math.asin(clamp(tbl(HOOD_W, y) / a, 0, 1)); };
  return {
    n: 40, m: 28, y: (t) => yy(t), a: (t) => tbl(HOOD_A, yy(t)), b: (t) => tbl(HOOD_A, yy(t)) * 0.93,
    zc: (t) => -0.38 * sstep(-0.2, -1.85, yy(t)) + 0.02,
    psi: (t) => { const q = PI - th(yy(t)); return [-q, q]; },
    fold: (ps, t) => 1 + 0.03 * Math.sin(5 * ps + 1) * (0.4 + t),
    wob: (ps) => 0.3 * Math.sin(7.3 * ps + 1.1) + 0.12 * Math.sin(15 * ps),
    pal: MAT.cloth, palIn: MAT.lining, slope: 0.1, rimK: 1, topK: 1.0, botK: 0.8, m2: 28,
  };
}
function hoodNodes(V, o, d0) {
  const c = hoodCfg(V, o); const rib = loft(V, c);
  const back = rib.filter((r) => !r.outer).sort((a, b) => a.z - b.z);
  const front = rib.filter((r) => r.outer).sort((a, b) => a.z - b.z);
  const lips = [edgeLine(V, c, -1), edgeLine(V, c, 1)];
  return [
    { d: d0 - 0.5, f: (g) => back.forEach((r) => r.draw(g)) },
    { d: d0 + 0.5, f: (g) => {
      front.forEach((r) => r.draw(g));
      for (const lp of lips) {
        for (const [w, col] of [[0.075, 'rgba(0,10,6,0.55)'], [0.04, 'rgba(26,150,98,0.85)'], [0.014, 'rgba(120,255,190,0.55)']]) {
          g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); let on = false;
          lp.forEach((p) => { if (p.z > -0.15) { on ? g.lineTo(p.s[0], p.s[1]) : g.moveTo(p.s[0], p.s[1]); on = true; } else on = false; }); g.stroke();
        }
      }
    } },
  ];
}

export function headNodes(V0, cx, cy, r, o, d0 = 0) {
  const V = Object.assign({}, V0, { px: 1 / (r * (o.S || 1)) });
  const wrap = (fn) => (g) => { g.save(); g.translate(cx, cy); g.scale(r, r); if (o.tilt) g.rotate(o.tilt); fn(g); g.restore(); };
  const nodes = [];
  if (o.hood !== false) hoodNodes(V, o, d0).forEach((n) => nodes.push({ d: n.d, f: wrap(n.f) }));
  // Fix 1: Keep mask seated inside hood (0.14*V.s) rather than floating forward
  nodes.push({ d: d0, f: wrap((g) => { g.translate(0.14 * V.s, 0); drawMask(g, V, { eyeGlow: o.eyeGlow ?? 1, hood: o.hood !== false, pxr: r * (o.S || 1) }); }) });
  return nodes;
}

// =====================================================================================
//  BODY helpers
// =====================================================================================
const lightDir2 = norm3([-0.62, -0.55, 0]);
function limb(g, V, p0, p1, r0, r1, o = {}) {
  const a = P(V, p0), b = P(V, p1);
  let dx = b[0] - a[0], dy = b[1] - a[1]; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
  let nx = -dy, ny = dx; if (nx * lightDir2[0] + ny * lightDir2[1] < 0) { nx = -nx; ny = -ny; }
  const stops = o.mat || MAT.steel; const strength = 0.45 + 0.5 * Math.abs(nx * lightDir2[0] + ny * lightDir2[1]);
  const rm = Math.max(r0, r1), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  const gr = g.createLinearGradient(cx + nx * rm, cy + ny * rm, cx - nx * rm, cy - ny * rm);
  const dk = o.dark ?? 0;
  gr.addColorStop(0, rgb(ramp(stops, strength * 0.95 - dk)));
  gr.addColorStop(0.3, rgb(ramp(stops, strength * 0.78 - dk)));
  gr.addColorStop(0.7, rgb(ramp(stops, strength * 0.34 - dk)));
  gr.addColorStop(0.92, rgb(ramp(stops, 0.1)));
  gr.addColorStop(1, rgb(mix(ramp(stops, 0.12), EMERALD, o.rim === 0 ? 0 : 0.35)));
  const quad = [[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]];
  g.fillStyle = gr; g.strokeStyle = o.outline || '#050a12'; g.lineWidth = V.px * 1.7; g.lineJoin = 'round';
  poly(g, quad); g.fill();
  g.beginPath(); g.arc(a[0], a[1], r0, 0, PI * 2); g.fill(); g.beginPath(); g.arc(b[0], b[1], r1, 0, PI * 2); g.fill();
  g.beginPath(); g.moveTo(quad[0][0], quad[0][1]); g.lineTo(quad[1][0], quad[1][1]); g.moveTo(quad[2][0], quad[2][1]); g.lineTo(quad[3][0], quad[3][1]); g.stroke();
  const cl = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(r0, r1, t)];
  if (o.bands) for (const t of o.bands) {
    const [x, y, rr] = cl(t); const w = rr * 1.12, th = o.bandT || 2.6;
    const bq = [[x + nx * w - dx * th, y + ny * w - dy * th], [x + nx * w + dx * th, y + ny * w + dy * th], [x - nx * w + dx * th, y - ny * w + dy * th], [x - nx * w - dx * th, y - ny * w - dy * th]];
    const bg = g.createLinearGradient(x + nx * w, y + ny * w, x - nx * w, y - ny * w);
    bg.addColorStop(0, rgb(ramp(stops, strength + 0.12))); bg.addColorStop(0.5, rgb(ramp(stops, strength * 0.55))); bg.addColorStop(1, rgb(ramp(stops, 0.1)));
    poly(g, bq); g.fillStyle = bg; g.fill(); g.strokeStyle = 'rgba(3,7,13,0.9)'; g.lineWidth = V.px * 1.2; g.stroke();
  }
  if (o.spec !== false) {
    const s0 = cl(0.08), s1 = cl(0.92); const off = 0.42;
    g.lineCap = 'round'; g.strokeStyle = 'rgba(240,246,255,0.5)'; g.lineWidth = Math.max(V.px * 1.4, r0 * 0.2);
    g.beginPath(); g.moveTo(s0[0] + nx * s0[2] * off, s0[1] + ny * s0[2] * off); g.lineTo(s1[0] + nx * s1[2] * off, s1[1] + ny * s1[2] * off); g.stroke();
    if (o.rim !== 0) { g.strokeStyle = 'rgba(34,255,102,0.8)'; g.lineWidth = V.px * 1.5; g.beginPath(); g.moveTo(s0[0] - nx * s0[2] * 0.9, s0[1] - ny * s0[2] * 0.9); g.lineTo(s1[0] - nx * s1[2] * 0.9, s1[1] - ny * s1[2] * 0.9); g.stroke(); }
  }
  return { a, b, dx, dy, nx, ny };
}
function ball(g, x, y, rx, ry, V, stops, rot = 0) {
  const gr = g.createRadialGradient(x - rx * 0.4, y - ry * 0.45, rx * 0.1, x, y, Math.max(rx, ry) * 1.05);
  gr.addColorStop(0, rgb(ramp(stops, 0.95))); gr.addColorStop(0.45, rgb(ramp(stops, 0.55))); gr.addColorStop(0.85, rgb(ramp(stops, 0.16)));
  gr.addColorStop(1, rgb(mix(ramp(stops, 0.12), EMERALD, 0.3)));
  g.fillStyle = gr; g.strokeStyle = '#050a12'; g.lineWidth = V.px * 1.7;
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, PI * 2); g.fill(); g.stroke();
}
function rivet(g, x, y, r, V) {
  g.fillStyle = 'rgba(2,5,10,0.85)'; g.beginPath(); g.arc(x + V.px * 0.5, y + V.px * 0.6, r * 1.2, 0, PI * 2); g.fill();
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(0.5, '#7d8ca3'); gr.addColorStop(1, '#1b2434');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill();
}

function gauntlet(g, V, wr, dir, open, _glow, mat = MAT.steel, outCol = '#050a12') {
  const w = P(V, wr); const ang = Math.atan2(dir[1], dir[0]) - PI / 2;
  g.save(); g.translate(w[0], w[1]); g.rotate(ang);
  const steel = (x0, y0, x1, y1) => { const gg = g.createLinearGradient(x0, y0, x1, y1); gg.addColorStop(0, rgb(ramp(mat, 0.82))); gg.addColorStop(0.5, rgb(ramp(mat, 0.45))); gg.addColorStop(1, rgb(ramp(mat, 0.12))); return gg; };
  g.lineJoin = 'round'; g.strokeStyle = outCol; g.lineWidth = V.px * 1.6;
  rrect(g, -8.2, -1.5, 16.4, 5.2, 1.8); g.fillStyle = steel(-8, 0, 8, 3); g.fill(); g.stroke();
  if (!open) {
    rrect(g, -7.6, 3.2, 15.2, 8.6, 2.5); g.fillStyle = steel(-8, 4, 8, 12); g.fill(); g.stroke();
    for (let i = 0; i < 4; i++) {
      const x = -7.2 + i * 3.8; rrect(g, x, 10.3, 3.5, 6.3, 1.6); g.fillStyle = steel(x, 10, x + 3.5, 17); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(0,6,12,0.8)'; g.lineWidth = V.px; g.beginPath(); g.moveTo(x + 0.3, 13.4); g.lineTo(x + 3.2, 13.4); g.stroke(); g.strokeStyle = '#050a12'; g.lineWidth = V.px * 1.6;
    }
    rrect(g, 6.2, 4.2, 4.4, 8.2, 2); g.fillStyle = steel(6, 4, 11, 12); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(235,245,255,0.5)'; g.lineWidth = V.px * 1.3; g.beginPath(); g.moveTo(-6, 5.2); g.lineTo(6, 5.2); g.stroke();
  } else {
    rrect(g, -7.2, 3, 14.4, 9, 2.6); g.fillStyle = steel(-8, 3, 8, 12); g.fill(); g.stroke();
    const f = [[-0.42, 11], [-0.15, 14], [0.12, 13.5], [0.36, 10.5]];
    f.forEach(([an, len], i) => {
      g.save(); g.translate(-5 + i * 3.4, 11); g.rotate(an);
      rrect(g, -1.7, 0, 3.4, len, 1.7); g.fillStyle = steel(-2, 0, 2, len); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(0,6,12,0.8)'; g.lineWidth = V.px; g.beginPath(); g.moveTo(-1.5, len * 0.5); g.lineTo(1.5, len * 0.5); g.stroke(); g.strokeStyle = '#050a12'; g.lineWidth = V.px * 1.6;
      g.restore();
    });
    g.save(); g.translate(7, 6); g.rotate(-0.95); rrect(g, -1.9, 0, 3.8, 10, 1.9); g.fillStyle = steel(-2, 0, 2, 10); g.fill(); g.stroke(); g.restore();
  }
  g.restore();
}
function pauldron(g, V, S, sgn) {
  const x = S[0], y = S[1];
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x + 1, y + 4, 14, 10.5, 0, 0, PI * 2); g.fill();
  ball(g, x, y + 1, 13.5, 10.5, V, MAT.steel);
  for (let i = 0; i < 3; i++) {
    const yy = y + 1 + i * 4.2, rx = 12.8 - i * 1.0;
    g.strokeStyle = `rgba(3,7,13,${0.75 - i * 0.1})`; g.lineWidth = V.px * 1.6;
    g.beginPath(); g.ellipse(x, yy, rx, 7.8 - i * 0.5, 0, 0.15, PI - 0.15); g.stroke();
    g.strokeStyle = 'rgba(240,246,255,0.32)'; g.lineWidth = V.px * 1.1;
    g.beginPath(); g.ellipse(x, yy + 0.9, rx - 0.5, 7.8 - i * 0.5, 0, 0.35, PI - 0.9); g.stroke();
  }
  g.strokeStyle = 'rgba(34,255,102,0.7)'; g.lineWidth = V.px * 1.5; g.beginPath(); g.ellipse(x, y + 1, 13.5, 10.5, 0, -0.9, 0.7); g.stroke();
  rivet(g, x - 6 * sgn, y - 3, 1.5, V); rivet(g, x + 5 * sgn, y - 4, 1.3, V);
  g.strokeStyle = 'rgba(190,205,225,0.35)'; g.lineWidth = V.px; g.beginPath(); g.moveTo(x - 8, y - 6); g.quadraticCurveTo(x, y - 10, x + 8, y - 6); g.stroke();
}
function kneeCop(g, V, k3) {
  const s = P(V, k3); const x = s[0], y = s[1];
  const pts = [[x - 10, y - 7], [x, y - 11], [x + 10, y - 7], [x + 11, y + 4], [x, y + 11], [x - 11, y + 4]];
  const gg = g.createLinearGradient(x - 11, y - 10, x + 11, y + 11); gg.addColorStop(0, rgb(ramp(MAT.steel, 0.9))); gg.addColorStop(0.5, rgb(ramp(MAT.steel, 0.5))); gg.addColorStop(1, rgb(ramp(MAT.steel, 0.12)));
  poly(g, pts); g.fillStyle = gg; g.fill(); g.strokeStyle = '#050a12'; g.lineWidth = V.px * 1.7; g.stroke();
  g.strokeStyle = 'rgba(235,245,255,0.55)'; g.lineWidth = V.px * 1.3; g.beginPath(); g.moveTo(x - 8, y - 5); g.lineTo(x, y - 8.5); g.lineTo(x + 8, y - 5); g.stroke();
  g.strokeStyle = 'rgba(3,7,13,0.8)'; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x, y + 9); g.stroke();
  rivet(g, x - 6, y + 1, 1.3, V); rivet(g, x + 6, y + 1, 1.3, V);
}

// Fix 3: Articulated Sabaton Boot Plates + Ankle Strap & Rivet
function boot(g, V, cx, w, dark, pal = MAT.steel) {
  const prof = [[-6, -30], [7, -30], [9, -15], [14, -9], [24, -5], [26.5, -1.2], [24, 0], [-8.5, 0], [-9.5, -6], [-7.5, -15]];
  const faces = []; const mc = [cx, -14, 6];
  const side = (xs) => prof.map((p) => [cx + xs, p[1], p[0]]);
  faces.push({ pts: side(-w), tag: 'side' }); faces.push({ pts: side(w).reverse(), tag: 'side' });
  for (let i = 0; i < prof.length; i++) { const a = prof[i], b = prof[(i + 1) % prof.length]; faces.push({ pts: [[cx - w, a[1], a[0]], [cx + w, a[1], a[0]], [cx + w, b[1], b[0]], [cx - w, b[1], b[0]]], tag: i }); }
  const out = [];
  for (const f of faces) {
    let nrm = [0, 0, 0]; const pp = f.pts;
    for (let i = 0; i < pp.length; i++) { const a = pp[i], b = pp[(i + 1) % pp.length]; nrm[0] += (a[1] - b[1]) * (a[2] + b[2]); nrm[1] += (a[2] - b[2]) * (a[0] + b[0]); nrm[2] += (a[0] - b[0]) * (a[1] + b[1]); }
    nrm = norm3(nrm); const cen = pp.reduce((s, p) => [s[0] + p[0] / pp.length, s[1] + p[1] / pp.length, s[2] + p[2] / pp.length], [0, 0, 0]);
    if (dot3(nrm, [cen[0] - mc[0], cen[1] - mc[1], cen[2] - mc[2]]) < 0) nrm = [-nrm[0], -nrm[1], -nrm[2]];
    const nr = RN(V, nrm); if (nr[2] <= 0.02) continue;
    out.push({ z: Zd(V, cen), nr, q: pp.map((p) => P(V, p)), tag: f.tag });
  }
  out.sort((a, b) => a.z - b.z);
  for (const f of out) {
    let c = shadeMat(pal, f.nr, 1); if (dark) c = mix(c, [10, 16, 26], 0.45);
    if (f.tag === 5 || f.tag === 6) c = mix(c, [5, 8, 14], 0.45);
    poly(g, f.q); g.fillStyle = rgb(c); g.fill(); g.strokeStyle = '#050a12'; g.lineWidth = V.px * 1.5; g.lineJoin = 'round'; g.stroke();
  }
  // Articulated sabaton instep plate seams + specular edge
  for (const [yy, zz] of [[-12.5, 11], [-9.0, 15.5], [-5.8, 20.5]]) {
    const pL = P(V, [cx - w * 0.92, yy, zz]), pR = P(V, [cx + w * 0.92, yy, zz]);
    g.strokeStyle = 'rgba(3,7,14,0.85)'; g.lineWidth = V.px * 1.4; g.beginPath(); g.moveTo(pL[0], pL[1]); g.lineTo(pR[0], pR[1]); g.stroke();
    g.strokeStyle = 'rgba(235,245,255,0.4)'; g.lineWidth = V.px * 0.9; g.beginPath(); g.moveTo(pL[0], pL[1] + V.px); g.lineTo(pR[0], pR[1] + V.px); g.stroke();
  }
  // Ankle collar band & outer rivet
  const aL = P(V, [cx - w * 0.95, -22, 8]), aR = P(V, [cx + w * 0.95, -22, 8]);
  g.strokeStyle = 'rgba(3,7,14,0.85)'; g.lineWidth = V.px * 1.8; g.beginPath(); g.moveTo(aL[0], aL[1]); g.lineTo(aR[0], aR[1]); g.stroke();
  const rv = P(V, [cx + w * 0.72, -19, 4]);
  rivet(g, rv[0], rv[1], 1.1, V);
}

// =====================================================================================
//  POSE / RIG — Fix 4: Natural heroic elbow bend on raised arm
// =====================================================================================
function joints(pose) {
  const J = {};
  for (const sg of [-1, 1]) {
    const k = sg < 0 ? 'A' : 'B';
    J['sh' + k] = [sg * 37, -192, 0]; J['hip' + k] = [sg * 13, -118, 0]; J['kn' + k] = [sg * 14, -72, 3]; J['foot' + k] = [sg * 14, 0, 0];
    J['el' + k] = [sg * 43, -151, 3]; J['wr' + k] = [sg * 39, -112, 9];
  }
  if (pose === 'crossArms') {
    J.elA = [-31, -158, 22]; J.wrA = [14, -161, 28]; J.elB = [31, -156, 24]; J.wrB = [-14, -166, 34];
  } else if (pose === 'raise') {
    J.elA = [-54, -156, 18]; J.wrA = [-46, -198, 36];
  }
  return J;
}
const unit2 = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

// =====================================================================================
//  drawDoom
// =====================================================================================
export function drawDoom(g, o = {}) {
  const { x = 540, y = 1620, s = 1.5, facing = 1, angle = 'front', pose = 'stand', alpha: a = 1, sway = 0, arcane = 0, aura = 1, dagger = false, eyeGlow = 1 } = o;
  const yaw = o.yaw ?? ({ front: 0, threeQuarter: 0.62, side: PI / 2, back: PI }[angle] ?? 0);
  const dir = (angle === 'front' || angle === 'back') ? 1 : facing;
  const V = mkView(yaw, 1 / s);
  const J = joints(pose);

  g.save(); g.globalAlpha *= a;
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse(x, y + 3, 56 * s, 9 * s, 0, 0, PI * 2); g.fill();
  if (aura > 0) {
    g.save(); g.translate(x, y); g.scale(dir * s, s);
    const ag = g.createRadialGradient(0, -135, 10, 0, -135, 200);
    ag.addColorStop(0, `rgba(16,185,129,${0.17 * aura})`); ag.addColorStop(0.6, `rgba(16,185,129,${0.06 * aura})`); ag.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ag; g.fillRect(-220, -340, 440, 380); g.restore();
  }
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  g.lineJoin = 'round'; g.lineCap = 'round';

  const Q = [];
  const push = (d, f) => Q.push({ d, f });

  // ---------------- CAPE ----------------
  const capeCfg = {
    n: 46, m: 16, y: (t) => lerp(-200, -4, t),
    a: (t) => tbl([[0, 30], [0.06, 40], [0.15, 45], [0.5, 53], [1, 71]], t) + sway * t * 0.4,
    b: (t) => tbl([[0, 21], [0.06, 23], [0.15, 24], [0.5, 28], [1, 38]], t),
    zc: (t) => -(2 + 14 * t), xc: (t) => sway * t * t * 0.8,
    psi: (t) => [-(1.78 + 0.18 * t), 1.78 + 0.18 * t],
    fold: (ps, t) => 1 + 0.05 * t * Math.sin(5 * ps + 1.2) + 0.022 * t * Math.sin(11 * ps),
    yw: (ps, t) => 5 * Math.pow(t, 4) * Math.sin(ps * 6 + 0.8),
    wob: (ps) => 0.34 * Math.sin(6.3 * ps + 1.1) + 0.16 * Math.sin(13 * ps),
    pal: MAT.cloth, palIn: MAT.lining, slope: 0.15, hem: true, topK: 0.95, botK: 0.88,
  };
  const cape = loft(V, capeCfg);
  cape.filter((r) => !r.outer).sort((p, q) => p.z - q.z).forEach((r, i) => push(-900 + i * 0.01, (gg) => r.draw(gg)));
  const capeOuter = cape.filter((r) => r.outer);
  capeOuter.forEach((r) => { const pm = -1.78 + (r.k + 0.5) / 46 * 3.56; push(Math.abs(pm) > 1.0 ? -60 + r.z * 0.1 : r.z + 3, (gg) => r.draw(gg)); });

  // ---------------- TORSO ----------------
  const aT = (yy) => tbl([[-205, 17], [-198, 27], [-190, 36], [-170, 35], [-150, 30], [-132, 26], [-118, 28]], yy);
  const bT = (yy) => tbl([[-205, 15], [-198, 17], [-190, 19], [-170, 20], [-150, 18], [-132, 16.5], [-118, 17]], yy);
  const fz = (xx, yy) => bT(yy) * Math.sqrt(Math.max(0, 1 - (xx / aT(yy)) ** 2));
  const front = (xx, yy, lift = 0.6) => { const p = [xx, yy, fz(xx, yy) + lift]; return { s: P(V, p), z: Zd(V, p) }; };
  const facingFront = Math.cos(yaw) > 0.02;
  push(0, (gg) => {
    const L = [], Rr = [];
    for (let yy = -205; yy <= -116; yy += 3) { const hw = Math.hypot(aT(yy) * V.c, bT(yy) * V.s); L.push([-hw, yy]); Rr.push([hw, yy]); }
    const pp = L.concat(Rr.reverse());
    const hwm = 36; const gr = gg.createLinearGradient(-hwm, 0, hwm, 0);
    gr.addColorStop(0, rgb(ramp(MAT.tunic, 0.55))); gr.addColorStop(0.3, rgb(ramp(MAT.tunic, 0.78))); gr.addColorStop(0.62, rgb(ramp(MAT.tunic, 0.4))); gr.addColorStop(1, rgb(mix(ramp(MAT.tunic, 0.1), EMERALD, 0.22)));
    poly(gg, pp); gg.fillStyle = gr; gg.fill(); gg.strokeStyle = 'rgba(2,12,9,0.9)'; gg.lineWidth = V.px * 1.6; gg.stroke();
    if (!facingFront) return;
    const vis = clamp(V.c * 1.6);
    gg.globalAlpha = vis;
    const cols = [-27, -18, -9, 0, 9, 18, 27], rows = [-172, -163, -154, -145, -136];
    for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < cols.length - 1; c++) {
      const xs = [cols[c], cols[c + 1]], ys = [rows[r], rows[r + 1]];
      if (Math.abs(xs[0]) > aT(ys[0]) - 2 && Math.abs(xs[1]) > aT(ys[0]) - 2) continue;
      const q = [front(xs[0], ys[0]), front(xs[1], ys[0]), front(xs[1], ys[1]), front(xs[0], ys[1])].map((p) => p.s);
      const cxm = (xs[0] + xs[1]) / 2, nrm = RN(V, norm3([cxm / aT(ys[0]) * 0.8, 0.05, 1]));
      const t = shadeT(nrm);
      const gq = gg.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
      gq.addColorStop(0, rgb(ramp(MAT.tunic, t * 0.95 + 0.14))); gq.addColorStop(1, rgb(ramp(MAT.tunic, t * 0.55)));
      poly(gg, q); gg.fillStyle = gq; gg.fill(); gg.strokeStyle = 'rgba(1,22,15,0.85)'; gg.lineWidth = V.px * 1.3; gg.stroke();
      const cm = P(V, [cxm, (ys[0] + ys[1]) / 2, fz(cxm, (ys[0] + ys[1]) / 2) + 0.8]);
      gg.fillStyle = 'rgba(120,230,175,0.16)'; gg.beginPath(); gg.ellipse(cm[0] - 0.8, cm[1] - 1, 2.4 * V.c + 0.6, 1.3, 0, 0, PI * 2); gg.fill();
    }
    for (const xx of cols) for (const yy of rows) {
      if (Math.abs(xx) > aT(yy) - 3) continue; const p = front(xx, yy, 0.9).s;
      gg.fillStyle = 'rgba(0,14,9,0.9)'; gg.beginPath(); gg.arc(p[0], p[1], 0.9, 0, PI * 2); gg.fill();
    }
    const yk = [[-17, -204], [-27, -197], [-34, -189], [-27, -181], [-13, -173], [0, -169], [13, -173], [27, -181], [34, -189], [27, -197], [17, -204]].map((p) => front(p[0], p[1], 1.4).s);
    const yg = gg.createLinearGradient(-30, -205, 30, -170);
    yg.addColorStop(0, rgb(ramp(MAT.cloth, 0.75))); yg.addColorStop(0.5, rgb(ramp(MAT.cloth, 0.42))); yg.addColorStop(1, rgb(ramp(MAT.cloth, 0.14)));
    poly(gg, yk); gg.fillStyle = yg; gg.fill(); gg.strokeStyle = 'rgba(0,18,11,0.95)'; gg.lineWidth = V.px * 1.7; gg.stroke();
    gg.strokeStyle = 'rgba(80,230,160,0.45)'; gg.lineWidth = V.px * 1.3; gg.beginPath(); [[-27, -181], [-13, -173], [0, -169], [13, -173], [27, -181]].forEach((p, i) => { const q = front(p[0], p[1] + 0.8, 1.6).s; i ? gg.lineTo(q[0], q[1]) : gg.moveTo(q[0], q[1]); }); gg.stroke();
    for (const fx of [-20, -10, 0, 10, 20]) {
      const a0 = front(fx, -200, 1.6).s, a1 = front(fx * 0.9, -176 + Math.abs(fx) * 0.18, 1.6).s;
      gg.strokeStyle = 'rgba(0,25,16,0.5)'; gg.lineWidth = V.px * 1.1; gg.beginPath(); gg.moveTo(a0[0], a0[1]); gg.lineTo(a1[0], a1[1]); gg.stroke();
    }
    gg.globalAlpha = 1;
  });

  // ---------------- SKIRT + BELT ----------------
  const skirt = loft(V, {
    n: 72, m: 6, y: (t) => lerp(-124, -90, t), a: (t) => lerp(28, 34, t), b: (t) => lerp(18, 22, t), zc: () => 0,
    psi: () => [-PI, PI], fold: (ps, t) => 1 + 0.045 * t * Math.sin(18 * ps), wob: (ps) => 0.42 * Math.sin(18 * ps) + 0.1 * Math.sin(5 * ps),
    pal: MAT.tunic, slope: 0.1, seam: true, topK: 0.95, botK: 0.82, rimK: 0.7, yw: (ps, t) => 1.2 * t * Math.sin(ps * 9),
  });
  skirt.filter((r) => r.outer).forEach((r) => push(r.z + 6, (gg) => r.draw(gg)));
  const belt = loft(V, { n: 36, m: 2, y: (t) => lerp(-133, -119, t), a: () => 28.4, b: () => 18.4, zc: () => 0, psi: () => [-PI, PI], pal: MAT.leather, seam: false, wob: () => 0, rimK: 0.5 });
  belt.filter((r) => r.outer).forEach((r) => push(r.z + 7, (gg) => r.draw(gg)));
  push(30, (gg) => {
    if (!facingFront) return;
    const vis = clamp(V.c * 2); if (vis < 0.05) return;
    gg.globalAlpha = vis;
    const bx = 0, by = -126; const q = [[-9.5, -8.5], [9.5, -8.5], [9.5, 8.5], [-9.5, 8.5]].map((p) => P(V, [bx + p[0], by + p[1], 19.6]));
    const qq = q.map((p) => [p[0] - 1.5 * V.s, p[1] + 1.2]);
    poly(gg, qq); gg.fillStyle = '#2b1203'; gg.fill();
    const bg = gg.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); bg.addColorStop(0, rgb(ramp(MAT.gold, 0.98))); bg.addColorStop(0.45, rgb(ramp(MAT.gold, 0.62))); bg.addColorStop(1, rgb(ramp(MAT.gold, 0.28)));
    poly(gg, q); gg.fillStyle = bg; gg.fill(); gg.strokeStyle = '#2b1203'; gg.lineWidth = V.px * 1.6; gg.stroke();
    const iq = [[-5, -4.6], [5, -4.6], [5, 4.6], [-5, 4.6]].map((p) => P(V, [bx + p[0], by + p[1], 20.1]));
    poly(gg, iq); gg.fillStyle = '#1d0b03'; gg.fill(); gg.strokeStyle = 'rgba(255,225,140,0.8)'; gg.lineWidth = V.px * 1.2; gg.stroke();
    const pr = P(V, [bx, by, 20.4]); gg.strokeStyle = rgb(ramp(MAT.gold, 0.8)); gg.lineWidth = V.px * 2; gg.beginPath(); gg.moveTo(pr[0], pr[1] - 5); gg.lineTo(pr[0], pr[1] + 5); gg.stroke();
    for (const rx of [-7.6, 7.6]) for (const ry of [-6.4, 6.4]) { const p = P(V, [bx + rx, by + ry, 20]); rivet(gg, p[0], p[1], 0.95, V); }
    for (let xx = -26; xx <= 26; xx += 4.5) {
      if (Math.abs(xx) < 12) continue; for (const yy of [-130.5, -121.5]) { const bz = 18.4 * Math.sqrt(Math.max(0, 1 - (xx / 28.4) ** 2)); const pr2 = P(V, [xx, yy, bz + 0.3]);
        gg.fillStyle = 'rgba(255,210,150,0.5)'; gg.fillRect(pr2[0] - 0.8, pr2[1] - 0.3, 1.6, 0.7); } }
    if (dagger) {
      const hx = -24, hz = (xx2) => 17.5 * Math.sqrt(Math.max(0, 1 - (xx2 / 28.4) ** 2)) + 1.5;
      const pts = [[hx - 2.5, -126, 0], [hx + 2.5, -126, 0], [hx + 1.5, -92, 0], [hx - 1.5, -92, 0]].map((p) => P(V, [p[0], p[1], hz(hx)]));
      poly(gg, pts); gg.fillStyle = '#10182a'; gg.fill(); gg.strokeStyle = '#050a12'; gg.lineWidth = V.px * 1.4; gg.stroke();
      const hl = P(V, [hx - 0.8, -112, hz(hx) + 0.2]), hl2 = P(V, [hx - 0.8, -96, hz(hx) + 0.2]);
      gg.strokeStyle = 'rgba(200,215,235,0.5)'; gg.lineWidth = V.px * 1.2; gg.beginPath(); gg.moveTo(hl[0], hl[1]); gg.lineTo(hl2[0], hl2[1]); gg.stroke();
      const hi = [[hx - 3, -138], [hx + 3, -138], [hx + 3, -127], [hx - 3, -127]].map((p) => P(V, [p[0], p[1], hz(hx) + 1]));
      poly(gg, hi); gg.fillStyle = '#1b2434'; gg.fill(); gg.stroke();
      const cg = P(V, [hx, -127, hz(hx) + 1.5]); gg.fillStyle = rgb(ramp(MAT.gold, 0.6)); gg.fillRect(cg[0] - 5, cg[1] - 1.2, 10, 2.4);
    }
    gg.globalAlpha = 1;
  });

  // ---------------- CLASPS + FINE CHAINS (Fix 2) ----------------
  push(31, (gg) => {
    if (!facingFront) return; const vis = clamp(V.c * 2.2); if (vis < 0.05) return; gg.globalAlpha = vis;
    const cy = -188, cxs = [-23, 23];
    const links = (sag, w) => {
      const N = 14; for (let i = 1; i < N; i++) {
        const t = i / N, xx = lerp(cxs[0], cxs[1], t), yy = cy + 1 + sag * 4 * t * (1 - t);
        const p = P(V, [xx, yy, fz(xx, -176) + 2.6]);
        gg.save(); gg.translate(p[0], p[1]); gg.rotate((t - 0.5) * sag * 0.06);
        const hor = i % 2 === 0; const lw = hor ? 1.55 : 0.85, lh = hor ? 0.85 : 1.55;
        gg.strokeStyle = '#2b1203'; gg.lineWidth = w + 0.45; gg.beginPath(); gg.ellipse(0, 0, lw, lh, 0, 0, PI * 2); gg.stroke();
        gg.strokeStyle = rgb(ramp(MAT.gold, 0.65 + (i % 3) * 0.12)); gg.lineWidth = w; gg.beginPath(); gg.ellipse(0, 0, lw, lh, 0, 0, PI * 2); gg.stroke();
        gg.restore();
      }
    };
    links(4.5, 0.52); links(9.5, 0.48);
    for (const cx of cxs) {
      const cp = P(V, [cx, cy, fz(cx, -188) + 3]);
      const rx = 10.5 * Math.max(0.35, V.c), ry = 10.5;
      gg.fillStyle = 'rgba(0,0,0,0.4)'; gg.beginPath(); gg.ellipse(cp[0] + 1.4, cp[1] + 2, rx, ry, 0, 0, PI * 2); gg.fill();
      gg.fillStyle = '#2b1203'; gg.beginPath(); gg.ellipse(cp[0] - 1.5 * V.s, cp[1], rx + 1.3, ry + 1.3, 0, 0, PI * 2); gg.fill();
      const gr = gg.createRadialGradient(cp[0] - rx * 0.4, cp[1] - ry * 0.45, 1, cp[0], cp[1], ry * 1.1);
      gr.addColorStop(0, rgb(ramp(MAT.gold, 1))); gr.addColorStop(0.5, rgb(ramp(MAT.gold, 0.66))); gr.addColorStop(1, rgb(ramp(MAT.gold, 0.22)));
      gg.fillStyle = gr; gg.beginPath(); gg.ellipse(cp[0], cp[1], rx, ry, 0, 0, PI * 2); gg.fill();
      gg.strokeStyle = '#3a1805'; gg.lineWidth = V.px * 1.5; gg.stroke();
      gg.strokeStyle = 'rgba(255,240,170,0.7)'; gg.lineWidth = V.px * 1.3; gg.beginPath(); gg.ellipse(cp[0], cp[1], rx * 0.82, ry * 0.82, 0, 3.4, 5.2); gg.stroke();
      gg.strokeStyle = 'rgba(70,28,4,0.85)'; gg.lineWidth = V.px * 1.2;
      gg.beginPath(); gg.ellipse(cp[0], cp[1], rx * 0.62, ry * 0.62, 0, 0, PI * 2); gg.stroke();
      for (let k = 0; k < 8; k++) { const an = k * PI / 4; gg.beginPath(); gg.moveTo(cp[0] + Math.cos(an) * rx * 0.2, cp[1] + Math.sin(an) * ry * 0.2); gg.lineTo(cp[0] + Math.cos(an) * rx * 0.58, cp[1] + Math.sin(an) * ry * 0.58); gg.stroke(); }
      gg.fillStyle = rgb(ramp(MAT.gold, 0.9)); gg.beginPath(); gg.ellipse(cp[0] - 0.4, cp[1] - 0.4, rx * 0.2, ry * 0.2, 0, 0, PI * 2); gg.fill(); gg.strokeStyle = 'rgba(70,28,4,0.9)'; gg.stroke();
    }
    gg.globalAlpha = 1;
  });

  // ---------------- LEGS ----------------
  for (const k of ['A', 'B']) {
    const hip = J['hip' + k], kn = J['kn' + k], ft = J['foot' + k];
    push(Zd(V, kn) - 25, (gg) => {
      limb(gg, V, hip, kn, 11.5, 10, { mat: MAT.tunic, bands: [], spec: false, rim: 1, dark: 0.05 });
      limb(gg, V, kn, [ft[0], -28, ft[2]], 9.6, 7.4, { bands: [0.45, 0.62, 0.8], bandT: 2.2 });
      const s0 = P(V, [kn[0], -66, kn[2] + 6]), s1 = P(V, [ft[0], -34, ft[2] + 4]);
      gg.strokeStyle = 'rgba(240,246,255,0.5)'; gg.lineWidth = V.px * 2; gg.beginPath(); gg.moveTo(s0[0], s0[1]); gg.lineTo(s1[0], s1[1]); gg.stroke();
      kneeCop(gg, V, [kn[0], kn[1], kn[2] + 6]);
      const a0 = P(V, [ft[0], -29, 0]); ball(gg, a0[0], a0[1], 8.2, 4.2, V, MAT.steel);
      boot(gg, V, ft[0], 7.8, k === 'A' && Math.sin(yaw) > 0.5);
    });
  }

  // ---------------- ARMS ----------------
  for (const k of ['A', 'B']) {
    const sh = J['sh' + k], el = J['el' + k], wr = J['wr' + k]; const sgn = k === 'A' ? -1 : 1;
    const d = Zd(V, wr) * 0.6 + Zd(V, el) * 0.4 + (pose === 'crossArms' && k === 'B' ? 8 : 0);
    const raised = pose === 'raise' && k === 'A';
    push(d + 34, (gg) => {
      const farSide = Zd(V, sh) < -8;
      const dm = farSide ? 0.1 : 0;
      limb(gg, V, [sh[0], sh[1] - 4, sh[2]], el, 9.6, 8.4, { bands: [0.34, 0.6, 0.84], dark: dm, bandT: 2.4 });
      ball(gg, P(V, el)[0], P(V, el)[1], 8.8, 8.8, V, MAT.steel);
      const e = P(V, el); gg.strokeStyle = 'rgba(240,246,255,0.5)'; gg.lineWidth = V.px * 1.3; gg.beginPath(); gg.arc(e[0] - 1, e[1] - 1, 5.6, 3.5, 5.2); gg.stroke();
      limb(gg, V, el, wr, 8.6, 7.2, { bands: [0.3, 0.55, 0.8], dark: dm, bandT: 2.2 });
      const u = unit2(P(V, el), P(V, wr));
      gauntlet(gg, V, wr, u, raised);
      pauldron(gg, V, P(V, [sh[0], sh[1] + 1, sh[2]]), sgn);
      if (raised && arcane > 0) {
        const pc = P(V, wr); const hx = pc[0] + u[0] * 14, hy = pc[1] + u[1] * 14;
        gg.save(); gg.globalCompositeOperation = 'lighter';
        const rad = 34 * arcane;
        const ag = gg.createRadialGradient(hx, hy, 2, hx, hy, rad);
        ag.addColorStop(0, 'rgba(220,255,235,0.95)'); ag.addColorStop(0.3, 'rgba(34,255,102,0.62)'); ag.addColorStop(1, 'rgba(0,0,0,0)');
        gg.fillStyle = ag; gg.beginPath(); gg.arc(hx, hy, rad, 0, PI * 2); gg.fill();
        gg.strokeStyle = 'rgba(120,255,180,0.7)'; gg.lineWidth = V.px * 1.6;
        gg.beginPath(); gg.ellipse(hx, hy, 17 * arcane, 6 * arcane, -0.5, 0, PI * 2); gg.stroke();
        gg.beginPath(); gg.ellipse(hx, hy, 17 * arcane, 6 * arcane, 0.7, 0, PI * 2); gg.stroke();
        for (let i = 0; i < 12; i++) { const an = i * 0.5236 + 0.3, l0 = 9 * arcane, l1 = (16 + (i % 3) * 7) * arcane; gg.strokeStyle = 'rgba(160,255,200,0.55)'; gg.lineWidth = V.px * 1.1; gg.beginPath(); gg.moveTo(hx + Math.cos(an) * l0, hy + Math.sin(an) * l0); gg.lineTo(hx + Math.cos(an) * l1, hy + Math.sin(an) * l1); gg.stroke(); }
        gg.restore();
      }
    });
  }

  // ---------------- HEAD ----------------
  const Hc = [0, -232, 2]; const r = 22;
  headNodes(V, 0, Hc[1], r, { eyeGlow, S: s, hood: true }, 0.2).forEach((n) => push(n.d, n.f));

  Q.sort((p, q) => p.d - q.d).forEach((n) => n.f(g));
  g.restore(); g.restore();
}

export function drawDoomMaskCloseUp(g, cx, cy, r, opts = {}) {
  const { eyeGlow = 1.0, hood = true, tilt = 0, angle = 'front' } = opts;
  const yaw = opts.yaw ?? ({ front: 0, threeQuarter: 0.62, side: PI / 2 }[angle] ?? 0);
  const V = mkView(yaw, 1 / r);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const nodes = headNodes(V, cx, cy, r, { eyeGlow, hood, tilt, S: 1 }, 0);
  nodes.sort((p, q) => p.d - q.d).forEach((n) => n.f(g));
  g.restore();
}

export const RIG = {
  PI, clamp, lerp, sstep, norm3, H, mix, rgb, ramp, R, MAT,
  shadeT, rimOf, mkView, P, Zd, RN, tbl, rng, poly, loft, edgeLine,
  limb, ball, rivet, gauntlet, boot, unit2, setRim,
  get EMERALD() { return EMERALD; },
};
