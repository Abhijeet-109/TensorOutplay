// shared_assets/cast/strange_CANONICAL.js — Doctor Strange v1 "Sorcerer Supreme"
// Reuses the Doom rig (./doom_CANONICAL.js RIG): same mini-3D projection, loft cloth, limb + lighting code.
//   drawStrange(g, {x,y,s,facing,angle,pose,rimColor,alpha,sway,arcane,eye,aura,spin})
//     angle: 'front' | 'threeQuarter' | 'side' | 'back'   (or numeric yaw in radians)
//     pose : 'stand' | 'raise' (mandala shield, one hand) | 'dual' (two mandalas)
//   drawStrangeFaceCloseUp(g, cx, cy, r, {angle|yaw, collar, tilt})
// Head = sculpted face heightfield (nose, brow, lips, chin) + swept-back hair loft + stand collar.
import { RIG } from './doom_CANONICAL.js';
const { PI, clamp, lerp, sstep, norm3, H, mix, rgb, ramp, R, MAT, shadeT, rimOf, mkView, P, Zd, RN, tbl, rng, poly, loft, edgeLine, limb, ball, rivet, gauntlet, boot, unit2, setRim, EMERALD } = RIG;

const SM = {
  red: R(['#1c0306', '#4a0912', '#8a1019', '#c4202a', '#ec4a3a', '#ff8a6a']),
  redIn: R(['#12020a', '#2e050d', '#52080f', '#7a0f19', '#a31a22']),
  blue: R(['#040918', '#0b1536', '#15275c', '#223d84', '#3560b0', '#6a92dc']),
  navy: R(['#03060f', '#0a1124', '#131d3c', '#1f2d58', '#2e4380']),
  wrap: R(['#0a0f1c', '#1d2842', '#3a4a6e', '#6c7ea5', '#a9b9d6']),
  black: R(['#020203', '#0a0a0e', '#17171d', '#2a2a33', '#47475a', '#7c7c92']),
  sash: R(['#050405', '#12100f', '#221e1b', '#3a332d', '#5b5148']),
  skin: R(['#2a120d', '#5a2c22', '#9a5a46', '#d08c6c', '#efb594', '#fad6bc']),
  hair: R(['#07050400'.slice(0, 7), '#18110d', '#2d211a', '#4d3b2e', '#7a644f']),
  grey: R(['#2a2926', '#5a5853', '#8d8a84', '#bdb9b2', '#e6e2da']),
  boot: R(['#010102', '#060609', '#0d0d12', '#17171e', '#24242e', '#3a3a48']),
  gold: MAT.gold,
};
const OR = [255, 150, 60];

// =====================================================================================
//  FACE  (units: face r = 1; y down, z toward viewer)
// =====================================================================================
const sxF = (y) => 0.80 * (1 - 0.36 * sstep(0.05, 0.96, y) + 0.05 * Math.exp(-(((y - 0.10) / 0.18) ** 2)));
const wF = (y) => sxF(y) * Math.sqrt(Math.max(0, 1 - ((y - 0.02) / 1.08) ** 2));
function zfF(x, y) {
  const ax = Math.abs(x);
  const e = 1 - (x / sxF(y)) ** 2 - ((y - 0.02) / 1.08) ** 2;
  let z = 0.80 * Math.sqrt(Math.max(0, e));
  z += 0.055 * Math.exp(-(((y + 0.31) / 0.07) ** 2)) * sstep(0.05, 0.2, ax) * (1 - sstep(0.55, 0.7, ax));
  z -= 0.05 * Math.exp(-(((y + 0.17) / 0.08) ** 2)) * (sstep(0.08, 0.14, ax) * (1 - sstep(0.46, 0.56, ax)));
  const tN = clamp((y + 0.30) / 0.62), wN = 0.045 + 0.09 * tN;
  if (y > -0.32 && y < 0.40) z += (0.06 + 0.22 * tN) * Math.exp(-(ax * ax) / (wN * wN * 0.7)) * (1 - sstep(0.3, 0.4, y));
  // High sculpted cheekbones + subtle cheek hollow below
  z += 0.055 * Math.exp(-(((ax - 0.44) / 0.17) ** 2 + ((y - 0.08) / 0.16) ** 2));
  z -= 0.032 * Math.exp(-(((ax - 0.46) / 0.14) ** 2 + ((y - 0.38) / 0.18) ** 2));
  z += 0.05 * Math.exp(-((ax / 0.2) ** 2 + ((y - 0.585) / 0.05) ** 2)) + 0.045 * Math.exp(-((ax / 0.18) ** 2 + ((y - 0.68) / 0.05) ** 2));
  z -= 0.025 * Math.exp(-(((y - 0.635) / 0.015) ** 2)) * (1 - sstep(0.2, 0.3, ax));
  // Chiseled square chin
  z += 0.075 * Math.exp(-((ax / 0.18) ** 2 + ((y - 0.90) / 0.1) ** 2));
  z -= 0.03 * Math.exp(-((ax / 0.18) ** 2 + ((y - 0.76) / 0.04) ** 2));
  return z;
}
let FG = null;
function faceGrid(N, M) {
  if (FG && FG.N === N && FG.M === M) return FG;
  const v = [];
  for (let j = 0; j <= M; j++) {
    const y = lerp(-1.0, 1.02, j / M), w = wF(y);
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1, x = u * w * 0.998, z = zfF(x, y), h = 0.006;
      const fx = (zfF(x + h, y) - zfF(x - h, y)) / (2 * h), fy = (zfF(x, y + h) - zfF(x, y - h)) / (2 * h);
      v.push({ x, y, z, n: norm3([-fx, -fy, 1]), u });
    }
  }
  FG = { N, M, v }; return FG;
}
function fs(V, x, y, lift = 0) {
  const z = zfF(x, y) + lift, h = 0.006;
  const fx = (zfF(x + h, y) - zfF(x - h, y)) / (2 * h), fy = (zfF(x, y + h) - zfF(x, y - h)) / (2 * h);
  const p = [x, y, z]; return { s: P(V, p), z: Zd(V, p), nr: RN(V, norm3([-fx, -fy, 1])) };
}
const polyS = (V, pts, lift = 0.004) => pts.map((p) => fs(V, p[0], p[1], lift).s);

function drawFace(g, V, o) {
  const pxr = o.pxr || 100; const N = pxr > 220 ? 130 : pxr > 120 ? 84 : pxr > 60 ? 56 : 26, M = pxr > 220 ? 166 : pxr > 120 ? 108 : pxr > 60 ? 72 : 34; const G = faceGrid(N, M), W = N + 1;
  const quads = [];
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const a = G.v[j * W + i], b = G.v[j * W + i + 1], c = G.v[(j + 1) * W + i + 1], d = G.v[(j + 1) * W + i];
    const n = norm3([a.n[0] + b.n[0] + c.n[0] + d.n[0], a.n[1] + b.n[1] + c.n[1] + d.n[1], a.n[2] + b.n[2] + c.n[2] + d.n[2]]);
    const nr = RN(V, n); if (nr[2] < 0.01) continue;
    const q = [a, b, c, d].map((p) => P(V, [p.x, p.y, p.z]));
    quads.push({ z: Zd(V, [a.x, a.y, a.z]) + Zd(V, [c.x, c.y, c.z]), nr, q, y: (a.y + c.y) / 2, u: Math.abs(a.u + c.u) / 2, ax: Math.abs(a.x + c.x) / 2 });
  }
  quads.sort((p, q) => p.z - q.z);
  for (const q of quads) {
    const t = shadeT(q.nr);
    let c = ramp(SM.skin, t * 0.92 + 0.07);
    c = mix(c, [150, 50, 40], 0.18 * (1 - t));
    const rim = rimOf(q.nr); if (rim > 0.02) c = mix(c, OR, clamp(rim * 0.45));
    const occ = (1 - 0.3 * sstep(-0.62, -0.98, q.y)) * (1 - 0.25 * sstep(0.85, 1.0, q.u)) * (1 - 0.15 * sstep(0.9, 1.02, q.y));
    c = [c[0] * occ, c[1] * occ, c[2] * occ];
    poly(g, q.q); g.fillStyle = rgb(c); g.fill(); g.strokeStyle = rgb(c); g.lineWidth = V.px * 0.7; g.stroke();
  }
  const vis = (s) => clamp((s.nr[2] - 0.05) * 2.2);
  // Sculpted horseshoe goatee + mustache + signature vertical soul patch
  const outer = [[0, 0.48], [0.14, 0.49], [0.25, 0.56], [0.29, 0.68], [0.24, 0.85], [0.13, 0.98], [0, 1.01]];
  const inner = [[0, 0.585], [0.09, 0.595], [0.16, 0.625], [0.21, 0.67], [0.18, 0.77], [0.09, 0.84], [0.055, 0.84], [0.055, 0.73], [0, 0.73]];
  for (const sg of [-1, 1]) {
    const c0 = fs(V, 0.25 * sg, 0.72); const A = vis(c0); if (A < 0.02) continue;
    g.globalAlpha = A;
    poly(g, polyS(V, outer.concat(inner.slice().reverse()).map((p) => [p[0] * sg, p[1]]), 0.011));
    const bg = g.createLinearGradient(0, c0.s[1] - 0.28, 0, c0.s[1] + 0.34);
    bg.addColorStop(0, '#231812'); bg.addColorStop(0.5, '#35251b'); bg.addColorStop(1, '#1a110c');
    g.fillStyle = bg; g.fill();
    g.strokeStyle = 'rgba(20,12,8,0.45)'; g.lineWidth = V.px * 0.8; g.stroke();
    g.globalAlpha = 1;
  }
  // Fine groomed beard hair texture strokes
  {
    const c0 = fs(V, 0, 0.82); const A = vis(c0);
    if (A > 0.08) {
      const rb = rng(91); g.lineCap = 'round';
      for (let i = 0; i < 32; i++) {
        const bx = (rb() * 2 - 1) * 0.22, by = 0.78 + rb() * 0.16;
        const p0 = fs(V, bx, by, 0.013), p1 = fs(V, bx * 0.92, by + 0.05, 0.013);
        if (vis(p0) < 0.15) continue;
        g.strokeStyle = `rgba(90,68,52,${0.25 * A})`; g.lineWidth = V.px * 0.8;
        g.beginPath(); g.moveTo(p0.s[0], p0.s[1]); g.lineTo(p1.s[0], p1.s[1]); g.stroke();
      }
    }
  }
  // lips
  { const c0 = fs(V, 0, 0.66); const A = vis(c0);
    if (A > 0.02) {
      g.globalAlpha = A;
      const up = [[-0.2, 0.655], [-0.1, 0.60], [0, 0.615], [0.1, 0.60], [0.2, 0.655], [0, 0.64]];
      const lo = [[-0.2, 0.655], [0, 0.65], [0.2, 0.655], [0.14, 0.715], [0, 0.73], [-0.14, 0.715]];
      poly(g, polyS(V, lo, 0.014)); g.fillStyle = '#b86a62'; g.fill();
      poly(g, polyS(V, up, 0.014)); g.fillStyle = '#93474a'; g.fill();
      const m0 = fs(V, -0.2, 0.655, 0.016).s, m1 = fs(V, 0, 0.65, 0.016).s, m2 = fs(V, 0.2, 0.655, 0.016).s;
      g.strokeStyle = 'rgba(40,12,12,0.9)'; g.lineWidth = V.px * 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(m0[0], m0[1]); g.quadraticCurveTo(m1[0], m1[1] + 0.01, m2[0], m2[1]); g.stroke();
      const hl = fs(V, 0, 0.7, 0.02).s; g.fillStyle = 'rgba(255,235,225,0.25)'; g.beginPath(); g.ellipse(hl[0], hl[1], 0.06, 0.012, 0, 0, PI * 2); g.fill();
      g.globalAlpha = 1;
    } }
  // eyes + brows (calm, piercing Benedict Cumberbatch gaze)
  for (const sg of [-1, 1]) {
    const ctr = fs(V, 0.33 * sg, -0.16); const A = vis(ctr); if (A < 0.02) continue;
    g.globalAlpha = A;
    const ex = 0.33, ey = -0.16, ew = 0.165;
    const up = [], lo = [];
    for (let k = 0; k <= 8; k++) { const t = k / 8, xx = ex + (t - 0.5) * 2 * ew; const hh = Math.sin(t * PI);
      const tilt = (t - 0.5) * -0.018 * 2;
      up.push([xx * sg, ey + tilt - 0.056 * hh]); lo.push([xx * sg, ey + tilt + 0.032 * hh]); }
    const eye = polyS(V, up.concat(lo.slice().reverse()), 0.006);
    poly(g, eye); const sg2 = g.createLinearGradient(0, ctr.s[1] - 0.05, 0, ctr.s[1] + 0.04); sg2.addColorStop(0, '#c8bcb2'); sg2.addColorStop(1, '#f4ece4');
    g.fillStyle = sg2; g.fill();
    g.save(); poly(g, eye); g.clip();
    const ic = fs(V, (ex + 0.01 * sg) * sg, ey - 0.008, 0.01); const fw = Math.max(0.35, ic.nr[2]);
    g.translate(ic.s[0], ic.s[1]); g.scale(fw, 1);
    const ir = g.createRadialGradient(0, 0, 0.005, 0, 0, 0.062);
    ir.addColorStop(0, '#102830'); ir.addColorStop(0.38, '#7cc6d4'); ir.addColorStop(0.82, '#3d7e8c'); ir.addColorStop(1, '#123038');
    g.fillStyle = ir; g.beginPath(); g.arc(0, 0, 0.062, 0, PI * 2); g.fill();
    g.fillStyle = '#04080a'; g.beginPath(); g.arc(0, 0, 0.027, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(-0.018, -0.02, 0.012, 0, PI * 2); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(25,10,8,0.9)'; g.lineWidth = V.px * 2.0; g.lineCap = 'round'; g.beginPath(); up.forEach((p, i) => { const s = fs(V, p[0], p[1], 0.01).s; i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.stroke();
    g.strokeStyle = 'rgba(70,30,22,0.5)'; g.lineWidth = V.px * 1.1; g.beginPath(); lo.forEach((p, i) => { const s = fs(V, p[0], p[1] + 0.012, 0.01).s; i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.stroke();
    g.strokeStyle = 'rgba(60,26,20,0.42)'; g.lineWidth = V.px * 1.2; g.beginPath(); up.forEach((p, i) => { const s = fs(V, p[0], p[1] - 0.048, 0.01).s; i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.stroke();
    // sculpted masculine brow (level-arched, strong inner head)
    const bro = []; for (let k = 0; k <= 8; k++) { const t = k / 8; bro.push([(0.12 + t * 0.46) * sg, -0.285 - 0.045 * Math.sin(t * 2.2) - 0.01 * t]); }
    const top = bro.map((p, k) => [p[0], p[1] - 0.042 * (1 - Math.abs(k - 2) / 7)]), bot = bro.map((p, k) => [p[0], p[1] + 0.028 * (1 - k / 9)]);
    poly(g, polyS(V, top.concat(bot.reverse()), 0.012)); g.fillStyle = '#261a13'; g.fill();
    g.globalAlpha = 1;
  }
  // nose details: nostril shadows, nasolabial lines, forehead lines
  for (const sg of [-1, 1]) {
    const nn = fs(V, 0.075 * sg, 0.37); if (vis(nn) > 0.05) { g.fillStyle = `rgba(30,10,8,${0.5 * vis(nn)})`; g.beginPath(); g.ellipse(nn.s[0], nn.s[1], 0.03, 0.013, 0.3 * sg, 0, PI * 2); g.fill(); }
    const l = [[0.17, 0.30], [0.26, 0.42], [0.3, 0.52]].map((p) => fs(V, p[0] * sg, p[1], 0.004));
    if (vis(l[1]) > 0.1) { g.strokeStyle = `rgba(80,30,22,${0.35 * vis(l[1])})`; g.lineWidth = V.px * 1.5; g.lineCap = 'round'; g.beginPath(); l.forEach((p, i) => (i ? g.lineTo(p.s[0], p.s[1]) : g.moveTo(p.s[0], p.s[1]))); g.stroke(); }
  }
  { const c0 = fs(V, 0, -0.6); const A = vis(c0);
    if (A > 0.05) for (const yy of [-0.74, -0.66]) { const a = fs(V, -0.3, yy, 0.004).s, b = fs(V, 0.3, yy, 0.004).s; g.strokeStyle = `rgba(90,40,30,${0.18 * A})`; g.lineWidth = V.px * 1.2; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    const hl = fs(V, 0.02, 0.18, 0.01); if (vis(hl) > 0.2) { g.fillStyle = 'rgba(255,235,220,0.22)'; g.beginPath(); g.ellipse(hl.s[0], hl.s[1], 0.03, 0.11, 0, 0, PI * 2); g.fill(); } }
}

// =====================================================================================
//  HAIR + COLLAR  (lofts in head units)
// =====================================================================================
const HAIR_A = [[-1.32, 0], [-1.25, 0.4], [-1.1, 0.78], [-0.7, 0.93], [0, 0.96], [0.3, 0.9]];
const HAIR_W = [[-1.32, 0], [-1.05, 0], [-0.97, 0.34], [-0.82, 0.64], [-0.55, 0.78], [-0.1, 0.8], [0.3, 0.74]];
function hairCfg(V) {
  const yy = (t) => lerp(-1.32, 0.34, t);
  const th = (y) => { const a = tbl(HAIR_A, y); return a < 0.02 ? 0 : Math.asin(clamp(tbl(HAIR_W, y) / a, 0, 1)); };
  return { n: 72, m: 22, y: yy, a: (t) => tbl(HAIR_A, yy(t)), b: (t) => tbl(HAIR_A, yy(t)) * 1.02, zc: (t) => -0.12 + 0.06 * sstep(-1.0, -1.3, yy(t)),
    psi: (t) => { const q = PI - th(yy(t)); return [-q, q]; }, fold: (ps, t) => 1 + 0.025 * Math.sin(9 * ps + 2) * (0.5 + t),
    wob: (ps) => 0.35 * Math.sin(11 * ps + 0.4) + 0.2 * Math.sin(23 * ps), pal: SM.hair, slope: 0.3, rimK: 0.8, topK: 1.05, botK: 0.85, hemCol: OR };
}
function greyCfg(V, sg) {
  return { n: 4, m: 8, y: (t) => lerp(-0.82, -0.3, t), a: () => 0.962, b: () => 0.982, zc: () => -0.12, psi: () => (sg < 0 ? [-2.75, -2.3] : [2.3, 2.75]),
    fold: (ps, t) => 1 + 0.02 * Math.sin(20 * ps), wob: (ps) => 0.3 * Math.sin(30 * ps), pal: SM.grey.map((c) => mix(c, [60, 52, 44], 0.45)), slope: 0.3, rimK: 0.3, seam: true, hemCol: OR };
}
function collarCfg(V, tall = 1) {
  const yy = (t) => lerp(1.5, -0.42 * tall, t);
  return { n: 36, m: 14, y: yy, a: (t) => lerp(1.1, 1.32, Math.pow(t, 0.9)), b: (t) => lerp(0.95, 1.08, t), zc: (t) => -(0.2 + 0.08 * t),
    psi: (t) => { const q = 2.6 - 0.36 * t; return [-q, q]; },
    yw: (ps, t) => -0.3 * Math.pow(t, 2.2) * sstep(1.2, 2.1, Math.abs(ps)),
    fold: (ps, t) => 1 + 0.02 * t * Math.sin(7 * ps), wob: (ps) => 0.22 * Math.sin(5 * ps + 0.7), pal: SM.red, palIn: SM.redIn, slope: -0.2, hem: true, hemCol: [255, 150, 110], rimK: 1, topK: 0.95, botK: 0.8 };
}

function strangeHeadNodes(V0, cx, cy, r, o, d0 = 0) {
  const V = Object.assign({}, V0, { px: 1 / (r * (o.S || 1)) });
  const wrap = (fn) => (g) => { g.save(); g.translate(cx, cy); g.scale(r, r); if (o.tilt) g.rotate(o.tilt); fn(g); g.restore(); };
  const nodes = [];
  if (o.collar !== false) {
    const rib = loft(V, collarCfg(V, o.collarTall || 1));
    const back = rib.filter((q) => !q.outer).sort((a, b) => a.z - b.z), front = rib.filter((q) => q.outer).sort((a, b) => a.z - b.z);
    nodes.push({ d: d0 - 0.5, f: wrap((g) => back.forEach((q) => q.draw(g))) });
    nodes.push({ d: d0 + 0.5, f: wrap((g) => { front.forEach((q) => q.draw(g)); }) });
  }
  nodes.push({ d: d0, f: wrap((g) => {
    // skull underlay (prevents gaps), ears, face, hair
    const sk = P(V, [0, -0.42, -0.1]); g.fillStyle = '#1a120d'; g.beginPath(); g.ellipse(sk[0], sk[1], Math.hypot(0.9 * V.c, 0.96 * V.s), 0.95, 0, 0, PI * 2); g.fill();
    for (const sg of [-1, 1]) { // ears
      const e = [0.86 * sg, 0.08, -0.14]; const s = P(V, e); const z = Zd(V, e); if (z < -0.35) continue;
      const rx = 0.06 + 0.09 * Math.abs(V.s), gr = g.createLinearGradient(s[0] - rx, s[1], s[0] + rx, s[1]);
      gr.addColorStop(0, rgb(ramp(SM.skin, 0.55))); gr.addColorStop(1, rgb(ramp(SM.skin, 0.25)));
      g.fillStyle = gr; g.strokeStyle = 'rgba(40,15,10,0.8)'; g.lineWidth = V.px * 1.3; g.beginPath(); g.ellipse(s[0], s[1], rx, 0.2, 0, 0, PI * 2); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(70,28,20,0.55)'; g.beginPath(); g.ellipse(s[0] + 0.01 * sg, s[1], rx * 0.5, 0.11, 0, 0, PI * 2); g.stroke();
    }
    drawFace(g, V, { pxr: r * (o.S || 1) });
    // hair
    const hc = loft(V, hairCfg(V)).filter((q) => q.outer).sort((a, b) => a.z - b.z); hc.forEach((q) => q.draw(g));
    // Widow's peak + swept pompadour wave + signature hanging temple lock
    {
      const c0 = fs(V, 0, -0.78); const A = clamp((c0.nr[2] - 0.05) * 2.2);
      if (A > 0.05) {
        g.globalAlpha = A;
        const wp = [[-0.78, -0.38], [-0.74, -0.70], [-0.46, -0.84], [-0.14, -0.78], [0, -0.66], [0.14, -0.78], [0.46, -0.84], [0.74, -0.70], [0.78, -0.38], [0.64, -0.96], [0, -1.24], [-0.64, -0.96]];
        poly(g, polyS(V, wp, 0.035));
        const hg = g.createLinearGradient(0, -1.25, 0, -0.65);
        hg.addColorStop(0, '#3a281d'); hg.addColorStop(0.55, '#241812'); hg.addColorStop(1, '#150e0a');
        g.fillStyle = hg; g.fill();
        // Signature curved front hair lock sweeping over right temple
        const lk = [[0.18, -0.86], [0.40, -0.72], [0.44, -0.48], [0.30, -0.36], [0.34, -0.54], [0.22, -0.70]];
        poly(g, polyS(V, lk, 0.045)); g.fillStyle = '#241812'; g.fill();
        g.globalAlpha = 1;
      }
    }
    // grey temple strands
    const rg = rng(11); g.lineCap = 'round';
    for (const sg of [-1, 1]) for (let i = 0; i < 26; i++) {
      const ps = sg * (2.25 + rg() * 0.5), t0 = 0.28 + rg() * 0.1, t1 = t0 + 0.12 + rg() * 0.14; const c = hairCfg(V);
      const pts = []; for (let k = 0; k <= 5; k++) { const t = lerp(t0, t1, k / 5); const A = c.a(t) * 1.014, B = c.b(t) * 1.014; const p3 = [A * Math.sin(ps), c.y(t), c.zc(t) - B * Math.cos(ps)]; pts.push([P(V, p3), Zd(V, p3)]); }
      if (pts[2][1] < 0.05) continue;
      g.strokeStyle = `rgba(${150 + rg() * 60 | 0},${146 + rg() * 55 | 0},${140 + rg() * 50 | 0},${0.35 + rg() * 0.35})`; g.lineWidth = V.px * (1 + rg() * 1.4); g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0][0], p[0][1]) : g.moveTo(p[0][0], p[0][1]))); g.stroke();
    }
    // fine strand highlights swept back
    const rn = rng(5); g.lineCap = 'round';
    for (let i = 0; i < 60; i++) {
      const ps = (rn() * 2 - 1) * 2.6, t0 = rn() * 0.4, t1 = t0 + 0.2 + rn() * 0.3; const c = hairCfg(V);
      const pts = []; for (let k = 0; k <= 6; k++) { const t = lerp(t0, t1, k / 6); const A = c.a(t) * 1.012, B = c.b(t) * 1.012; const p3 = [A * Math.sin(ps + 0.1 * Math.sin(t * 9)), c.y(t), c.zc(t) - B * Math.cos(ps)]; pts.push([P(V, p3), Zd(V, p3)]); }
      if (pts[3][1] < 0.1) continue;
      g.strokeStyle = `rgba(${150 + rn() * 70 | 0},${125 + rn() * 50 | 0},${95 + rn() * 40 | 0},${0.1 + rn() * 0.12})`; g.lineWidth = V.px * (0.8 + rn()); g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0][0], p[0][1]) : g.moveTo(p[0][0], p[0][1]))); g.stroke();
    }
  }) });
  return nodes;
}
export function drawStrangeFaceCloseUp(g, cx, cy, r, opts = {}) {
  const { collar = true, tilt = 0, angle = 'front', rimColor } = opts;
  setRim(rimColor ? H(rimColor) : [255, 150, 60]);
  const yaw = opts.yaw ?? ({ front: 0, threeQuarter: 0.62, side: PI / 2 }[angle] ?? 0);
  const V = mkView(yaw, 1 / r);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  strangeHeadNodes(V, cx, cy, r, { collar, tilt, S: 1 }, 0).sort((a, b) => a.d - b.d).forEach((n) => n.f(g));
  g.restore();
}
export { strangeHeadNodes, SM, OR };

// =====================================================================================
//  MANDALA SHIELD (sling-ring rune disc)
// =====================================================================================
function mandala(g, x, y, Rr, V, o = {}) {
  const { spin = 0, k = 1, sx = 1 } = o;
  g.save(); g.translate(x, y); g.scale(Math.max(0.16, sx), 1); g.globalCompositeOperation = 'lighter';
  const disc = g.createRadialGradient(0, 0, Rr * 0.1, 0, 0, Rr);
  disc.addColorStop(0, `rgba(255,150,40,${0.12 * k})`); disc.addColorStop(0.7, `rgba(255,140,30,${0.2 * k})`); disc.addColorStop(1, `rgba(255,120,20,${0.42 * k})`);
  g.fillStyle = disc; g.beginPath(); g.arc(0, 0, Rr, 0, PI * 2); g.fill();
  const halo = g.createRadialGradient(0, 0, Rr * 0.9, 0, 0, Rr * 1.5); halo.addColorStop(0, `rgba(255,150,40,${0.35 * k})`); halo.addColorStop(1, 'rgba(255,120,20,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(0, 0, Rr * 1.5, 0, PI * 2); g.fill();
  const lw = V.px * 1.3, gold = (a) => `rgba(255,${200 + 40 * (a > 0.8) | 0},90,${a * k})`;
  const ring = (r, w, a) => { g.strokeStyle = gold(a); g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.stroke(); };
  ring(Rr, lw * 2.4, 0.95); ring(Rr * 0.955, lw, 0.8); ring(Rr * 0.8, lw * 1.4, 0.9); ring(Rr * 0.76, lw, 0.7); ring(Rr * 0.4, lw * 1.2, 0.85); ring(Rr * 0.18, lw, 0.8);
  const rn = rng(21); g.lineCap = 'round';
  g.save(); g.rotate(spin * 0.6);
  for (let i = 0; i < 64; i++) { // rune glyphs
    const a = (i / 64) * PI * 2, r0 = Rr * 0.82, r1 = Rr * 0.935; g.save(); g.rotate(a); g.strokeStyle = gold(0.75); g.lineWidth = lw * 0.9;
    g.beginPath(); const sg = 2 + (rn() * 3 | 0); let py = r0; g.moveTo(0, py);
    for (let q = 0; q < sg; q++) { const nx = (rn() - 0.5) * Rr * 0.05, ny = lerp(r0, r1, (q + 1) / sg); g.lineTo(nx, ny); }
    g.stroke(); g.restore();
  }
  g.restore();
  g.save(); g.rotate(-spin);
  const star = (n, m, r, a, w) => { g.strokeStyle = gold(a); g.lineWidth = w; g.beginPath(); for (let i = 0; i <= n; i++) { const an = (i * m / n) * PI * 2 - PI / 2; i ? g.lineTo(Math.cos(an) * r, Math.sin(an) * r) : g.moveTo(Math.cos(an) * r, Math.sin(an) * r); } g.stroke(); };
  star(7, 3, Rr * 0.72, 0.95, lw * 1.3); star(9, 4, Rr * 0.6, 0.8, lw); star(7, 2, Rr * 0.5, 0.7, lw);
  g.restore();
  g.save(); g.rotate(spin * 1.4); star(5, 2, Rr * 0.34, 0.9, lw * 1.2); g.restore();
  for (let i = 0; i < 28; i++) { const a = rn() * PI * 2, r = Rr * (1.0 + rn() * 0.5), l = Rr * (0.05 + rn() * 0.12); g.strokeStyle = `rgba(255,${170 + rn() * 70 | 0},60,${(0.3 + rn() * 0.5) * k})`; g.lineWidth = lw * (0.6 + rn()); g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a + 0.18) * (r + l), Math.sin(a + 0.18) * (r + l)); g.stroke(); }
  g.restore();
}

// =====================================================================================
//  POSE
// =====================================================================================
function jointsS(pose) {
  const J = {};
  for (const sg of [-1, 1]) {
    const k = sg < 0 ? 'A' : 'B';
    J['sh' + k] = [sg * 31, -184, 0]; J['hip' + k] = [sg * 11, -112, 0]; J['kn' + k] = [sg * 12, -64, 3]; J['foot' + k] = [sg * 12, 0, 0];
    J['el' + k] = [sg * 36, -147, 2]; J['wr' + k] = [sg * 33, -111, 9];
  }
  if (pose === 'raise') { J.elA = [-50, -170, 16]; J.wrA = [-54, -204, 34]; J.elB = [36, -147, 2]; }
  if (pose === 'dual') { J.elA = [-50, -168, 16]; J.wrA = [-70, -178, 36]; J.elB = [50, -170, 16]; J.wrB = [70, -180, 36]; }
  return J;
}

// =====================================================================================
//  drawStrange
// =====================================================================================
export function drawStrange(g, o = {}) {
  const { x = 540, y = 1620, s = 1.5, facing = 1, angle = 'front', pose = 'stand', rimColor = '#ff9a3c', alpha: a = 1, sway = 0, arcane = 1, eye = 0, aura = 1, spin = 0.4 } = o;
  const yaw = typeof angle === 'number' ? angle : (o.yaw ?? ({ front: 0, threeQuarter: 0.62, side: PI / 2, back: PI }[angle] ?? 0));
  const dir = (angle === 'front' || angle === 'back') ? 1 : facing;
  setRim(H(rimColor));
  const V = mkView(yaw, 1 / s); const J = jointsS(pose);
  g.save(); g.globalAlpha *= a;
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse(x, y + 3, 50 * s, 8 * s, 0, 0, PI * 2); g.fill();
  g.save(); g.translate(x, y); g.scale(dir * s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  if (aura > 0) { const ag = g.createRadialGradient(0, -125, 10, 0, -125, 190); ag.addColorStop(0, `rgba(255,120,40,${0.14 * aura})`); ag.addColorStop(0.6, `rgba(160,60,200,${0.05 * aura})`); ag.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ag; g.fillRect(-220, -330, 440, 380); }
  const Q = []; const push = (d, f) => Q.push({ d, f });

  // ---- cape (hangs from capelet) ----
  const capeCfg = {
    n: 46, m: 18, y: (t) => lerp(-172, -48, t),
    a: (t) => tbl([[0, 42], [0.12, 46], [0.55, 52], [1, 63]], t) + sway * t * 0.4, b: (t) => tbl([[0, 23], [0.2, 25], [0.6, 28], [1, 35]], t),
    zc: (t) => -(3 + 11 * t), xc: (t) => sway * t * t * 0.8, psi: (t) => [-(1.74 + 0.12 * t), 1.74 + 0.12 * t],
    fold: (ps, t) => 1 + 0.05 * t * Math.sin(5 * ps + 1.2) + 0.025 * t * Math.sin(11 * ps), yw: (ps, t) => 5 * Math.pow(t, 4) * Math.sin(ps * 6 + 0.8),
    wob: (ps) => 0.34 * Math.sin(6.3 * ps + 1.1) + 0.16 * Math.sin(13 * ps), pal: SM.red, palIn: SM.redIn, slope: 0.15, hem: true, hemCol: [255, 130, 100], topK: 0.95, botK: 0.88,
  };
  const cape = loft(V, capeCfg);
  cape.filter((r) => !r.outer).sort((p, q) => p.z - q.z).forEach((r, i) => push(-900 + i * 0.01, (gg) => r.draw(gg)));
  cape.filter((r) => r.outer).forEach((r) => { const pm = -1.8 + (r.k + 0.5) / 46 * 3.6; push(Math.abs(pm) > 1.0 ? -60 + r.z * 0.1 : r.z + 3, (gg) => r.draw(gg)); });
  // ---- capelet (shoulder mantle with embroidered band) ----
  const capeletCfg = {
    n: 44, m: 8, y: (t) => lerp(-189, -159, t), a: (t) => lerp(27, 47, Math.pow(t, 0.8)), b: (t) => lerp(19, 26, t), zc: (t) => -(2 + 3 * t),
    psi: (t) => [-(2.5 - 0.3 * t), 2.5 - 0.3 * t], fold: (ps, t) => 1 + 0.02 * t * Math.sin(8 * ps), wob: (ps) => 0.28 * Math.sin(8 * ps + 0.5),
    pal: SM.red, palIn: SM.redIn, slope: 0.4, hem: true, hemCol: [255, 150, 90], topK: 1.0, botK: 0.82,
  };
  const capelet = loft(V, capeletCfg);
  capelet.filter((r) => !r.outer).sort((p, q) => p.z - q.z).forEach((r, i) => push(-899 + i * 0.01, (gg) => r.draw(gg)));
  capelet.filter((r) => r.outer).forEach((r) => push(60 + r.z * 0.05, (gg) => r.draw(gg)));
  // embroidered band along the capelet hem
  push(61, (gg) => {
    const c = capeletCfg; const t = 0.86, n = 90; const pts = [];
    for (let i = 0; i <= n; i++) { const [p0, p1] = c.psi(t); const ps = lerp(p0, p1, i / n); const A = c.a(t) * 1.01, B = c.b(t) * 1.01; const p3 = [A * Math.sin(ps), c.y(t), c.zc(t) - B * Math.cos(ps)]; pts.push({ s: P(V, p3), z: Zd(V, p3), nz: RN(V, [Math.sin(ps) / A, 0, -Math.cos(ps) / B])[2] }); }
    gg.lineCap = 'round';
    gg.strokeStyle = 'rgba(60,4,10,0.85)'; gg.lineWidth = V.px * 2.4; gg.beginPath(); let on = false; pts.forEach((p) => { if (p.nz > 0.05) { on ? gg.lineTo(p.s[0], p.s[1]) : gg.moveTo(p.s[0], p.s[1]); on = true; } else on = false; }); gg.stroke();
    gg.strokeStyle = 'rgba(255,170,90,0.75)'; gg.lineWidth = V.px * 0.9; gg.beginPath(); on = false; pts.forEach((p) => { if (p.nz > 0.05) { on ? gg.lineTo(p.s[0], p.s[1] - 1.1) : gg.moveTo(p.s[0], p.s[1] - 1.1); on = true; } else on = false; }); gg.stroke();
    for (let i = 3; i < n; i += 3) { const p = pts[i]; if (p.nz < 0.2) continue; const sz = 1.5 * p.nz + 0.3;
      gg.fillStyle = i % 6 ? 'rgba(255,205,120,0.85)' : 'rgba(255,90,70,0.9)'; gg.beginPath(); gg.moveTo(p.s[0], p.s[1] - 3 - sz); gg.lineTo(p.s[0] + sz, p.s[1] - 3); gg.lineTo(p.s[0], p.s[1] - 3 + sz); gg.lineTo(p.s[0] - sz, p.s[1] - 3); gg.closePath(); gg.fill(); }
  });

  // ---- torso (blue robe) ----
  const aT = (yy) => tbl([[-192, 15], [-186, 28], [-176, 31], [-150, 28], [-128, 23.5], [-112, 25.5]], yy);
  const bT = (yy) => tbl([[-192, 14], [-186, 16], [-176, 18], [-150, 17], [-128, 15.5], [-112, 16.5]], yy);
  const fz = (xx, yy) => bT(yy) * Math.sqrt(Math.max(0, 1 - (xx / aT(yy)) ** 2));
  const front = (xx, yy, lift = 0.6) => { const p = [xx, yy, fz(xx, yy) + lift]; return { s: P(V, p), z: Zd(V, p) }; };
  const facingFront = Math.cos(yaw) > 0.02;
  push(0, (gg) => {
    const L = [], Rr = [];
    for (let yy = -192; yy <= -110; yy += 3) { const hw = Math.hypot(aT(yy) * V.c, bT(yy) * V.s); L.push([-hw, yy]); Rr.push([hw, yy]); }
    const gr = gg.createLinearGradient(-31, 0, 31, 0);
    gr.addColorStop(0, rgb(ramp(SM.blue, 0.5))); gr.addColorStop(0.3, rgb(ramp(SM.blue, 0.72))); gr.addColorStop(0.65, rgb(ramp(SM.blue, 0.38))); gr.addColorStop(1, rgb(mix(ramp(SM.blue, 0.1), EMERALD, 0.18)));
    poly(gg, L.concat(Rr.reverse())); gg.fillStyle = gr; gg.fill(); gg.strokeStyle = 'rgba(2,6,20,0.9)'; gg.lineWidth = V.px * 1.5; gg.stroke();
    if (!facingFront) return;
    const vis = clamp(V.c * 1.6); gg.globalAlpha = vis;
    // vertical pleats
    for (let xx = -26; xx <= 26; xx += 3.4) {
      if (Math.abs(xx) > aT(-160) - 1.5) continue; const dk = ((xx + 26) / 3.4 | 0) % 2 === 0;
      gg.strokeStyle = dk ? 'rgba(3,8,30,0.5)' : 'rgba(120,160,235,0.2)'; gg.lineWidth = V.px * (dk ? 1.4 : 1.1); gg.beginPath();
      for (let yy = -170; yy <= -112; yy += 6) { const p = front(xx * (1 - (yy + 170) / 600), yy, 0.8).s; yy === -170 ? gg.moveTo(p[0], p[1]) : gg.lineTo(p[0], p[1]); } gg.stroke();
    }
    // V opening with dark pleated undershirt
    const vo = [[-9, -190], [9, -190], [10, -176], [0, -146], [-10, -176]].map((p) => front(p[0], p[1], 1.4).s);
    poly(gg, vo); const vg = gg.createLinearGradient(0, -190, 0, -146); vg.addColorStop(0, '#0a0c16'); vg.addColorStop(1, '#161a2c'); gg.fillStyle = vg; gg.fill();
    gg.strokeStyle = 'rgba(70,95,170,0.8)'; gg.lineWidth = V.px * 1.5; gg.stroke();
    for (let yy = -186; yy < -150; yy += 4.2) { const wv = (1 - (yy + 190) / 44) * 9; const a0 = front(-wv, yy, 1.8).s, b0 = front(wv, yy, 1.8).s; gg.strokeStyle = 'rgba(90,100,150,0.35)'; gg.lineWidth = V.px * 1.1; gg.beginPath(); gg.moveTo(a0[0], a0[1]); gg.lineTo(b0[0], b0[1]); gg.stroke(); }
    gg.globalAlpha = 1;
  });

  // ---- robe skirt (front slit), sash ----
  const skirt = loft(V, {
    n: 56, m: 8, y: (t) => lerp(-112, -66, t), a: (t) => lerp(25, 34, t), b: (t) => lerp(16.5, 22, t), zc: () => 0, psi: () => [-(PI - 0.3), PI - 0.3],
    fold: (ps, t) => 1 + 0.03 * t * Math.sin(14 * ps), wob: (ps) => 0.34 * Math.sin(14 * ps) + 0.12 * Math.sin(4 * ps), pal: SM.blue, palIn: SM.navy, slope: 0.1,
    hem: true, hemCol: [110, 150, 235], topK: 0.95, botK: 0.8, rimK: 0.7,
  });
  skirt.filter((r) => !r.outer).sort((p, q) => p.z - q.z).forEach((r, i) => push(-3 + i * 0.001, (gg) => r.draw(gg)));
  skirt.filter((r) => r.outer).forEach((r) => push(r.z + 6, (gg) => r.draw(gg)));
  const sash = loft(V, { n: 40, m: 3, y: (t) => lerp(-128, -108, t), a: (t) => lerp(24.6, 25.8, t), b: (t) => lerp(16.4, 17.6, t), zc: () => 0, psi: () => [-PI, PI], pal: SM.sash, seam: false, wob: () => 0, rimK: 0.5 });
  sash.filter((r) => r.outer).forEach((r) => push(r.z + 7, (gg) => r.draw(gg)));
  push(30, (gg) => { // sash layers, buckles, tassel
    if (!facingFront) return; const vis = clamp(V.c * 2); if (vis < 0.05) return; gg.globalAlpha = vis;
    const sy = (yy) => { const hw = (xx) => fz(xx, yy); return hw; };
    for (const yy of [-124, -118, -112]) { gg.strokeStyle = 'rgba(0,0,0,0.55)'; gg.lineWidth = V.px * 1.3; gg.beginPath(); for (let xx = -24; xx <= 24; xx += 4) { const bz = 16.8 * Math.sqrt(Math.max(0, 1 - (xx / 25.2) ** 2)) + 0.4; const p = P(V, [xx, yy, bz]); xx === -24 ? gg.moveTo(p[0], p[1]) : gg.lineTo(p[0], p[1]); } gg.stroke();
      gg.strokeStyle = 'rgba(190,170,140,0.18)'; gg.beginPath(); for (let xx = -24; xx <= 24; xx += 4) { const bz = 16.8 * Math.sqrt(Math.max(0, 1 - (xx / 25.2) ** 2)) + 0.4; const p = P(V, [xx, yy + 0.9, bz]); xx === -24 ? gg.moveTo(p[0], p[1]) : gg.lineTo(p[0], p[1]); } gg.stroke(); }
    for (const bx of [-9, 9]) { const q = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map((p) => P(V, [bx + p[0], -118 + p[1], 18.4])); poly(gg, q);
      const bg = gg.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); bg.addColorStop(0, '#8d8d9c'); bg.addColorStop(1, '#2a2a33'); gg.fillStyle = bg; gg.fill(); gg.strokeStyle = '#050508'; gg.lineWidth = V.px * 1.4; gg.stroke();
      const pr = P(V, [bx, -118, 18.8]); gg.fillStyle = 'rgba(255,255,255,0.5)'; gg.fillRect(pr[0] - 1.2, pr[1] - 2.8, 2.4, 1); }
    const cp = P(V, [0, -118, 18.8]); ball(gg, cp[0], cp[1], 4, 4, V, SM.gold); gg.fillStyle = '#220c03'; gg.beginPath(); gg.arc(cp[0], cp[1], 1.4, 0, PI * 2); gg.fill();
    // tassel / sash tail
    const tx = 19, top = -110, bot = -74; const tp = (dx, yy) => P(V, [tx + dx, yy, 18 * Math.sqrt(Math.max(0, 1 - ((tx + dx) / 27) ** 2)) + 2]);
    poly(gg, [tp(-3.4, top), tp(3.4, top), tp(2.4, bot), tp(-2.4, bot)]); const tg = gg.createLinearGradient(0, top, 0, bot); tg.addColorStop(0, '#2b2622'); tg.addColorStop(1, '#0d0b0a'); gg.fillStyle = tg; gg.fill(); gg.strokeStyle = '#050403'; gg.lineWidth = V.px * 1.3; gg.stroke();
    for (let i = -4; i <= 4; i++) { const a0 = tp(i * 0.55, bot), b0 = tp(i * 0.7, bot + 9 + (i % 2) * 2); gg.strokeStyle = i % 2 ? '#2a2420' : '#41382f'; gg.lineWidth = V.px * 1.4; gg.beginPath(); gg.moveTo(a0[0], a0[1]); gg.lineTo(b0[0], b0[1]); gg.stroke(); }
    gg.globalAlpha = 1;
  });
  // ---- Eye of Agamotto amulet + cord + gold epaulets ----
  push(31, (gg) => {
    if (!facingFront) return; const vis = clamp(V.c * 2.2); if (vis < 0.05) return; gg.globalAlpha = vis;
    const ac = [0, -157, fz(0, -157) + 3];
    const cord = (sgn) => { gg.strokeStyle = '#2a0c0e'; gg.lineWidth = V.px * 2.4; gg.beginPath(); const a0 = P(V, [sgn * 8.5, -190, fz(sgn * 8.5, -190) + 1.6]), a1 = P(V, ac.map((v, i) => (i === 1 ? v - 7 : v))); gg.moveTo(a0[0], a0[1]); gg.quadraticCurveTo(a0[0] - sgn * 1, (a0[1] + a1[1]) / 2, a1[0], a1[1]); gg.stroke(); gg.strokeStyle = '#7a1d20'; gg.lineWidth = V.px * 0.9; gg.setLineDash([1.4, 1.4]); gg.stroke(); gg.setLineDash([]); };
    cord(-1); cord(1);
    const cp = P(V, ac), rx = 9.4 * Math.max(0.4, V.c), ry = 6.6;
    if (eye > 0) { // light beams
      gg.save(); gg.globalCompositeOperation = 'lighter';
      const bg = gg.createRadialGradient(cp[0], cp[1], 2, cp[0], cp[1], 46 * eye); bg.addColorStop(0, 'rgba(120,255,160,0.85)'); bg.addColorStop(0.35, 'rgba(40,220,110,0.35)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
      gg.fillStyle = bg; gg.beginPath(); gg.arc(cp[0], cp[1], 46 * eye, 0, PI * 2); gg.fill();
      for (let i = 0; i < 16; i++) { const an = i * PI / 8 + 0.2, l0 = 10, l1 = (22 + (i % 3) * 14) * eye; gg.strokeStyle = `rgba(150,255,190,${0.45 * eye})`; gg.lineWidth = V.px * 1.3; gg.beginPath(); gg.moveTo(cp[0] + Math.cos(an) * l0, cp[1] + Math.sin(an) * l0); gg.lineTo(cp[0] + Math.cos(an) * l1, cp[1] + Math.sin(an) * l1); gg.stroke(); }
      gg.restore();
    }
    gg.fillStyle = 'rgba(0,0,0,0.4)'; gg.beginPath(); gg.ellipse(cp[0] + 1, cp[1] + 1.6, rx, ry, 0, 0, PI * 2); gg.fill();
    const gr = gg.createLinearGradient(cp[0] - rx, cp[1] - ry, cp[0] + rx, cp[1] + ry); gr.addColorStop(0, rgb(ramp(SM.gold, 1))); gr.addColorStop(0.5, rgb(ramp(SM.gold, 0.62))); gr.addColorStop(1, rgb(ramp(SM.gold, 0.2)));
    gg.fillStyle = gr; gg.strokeStyle = '#2b1203'; gg.lineWidth = V.px * 1.5; gg.beginPath(); gg.ellipse(cp[0], cp[1], rx, ry, 0, 0, PI * 2); gg.fill(); gg.stroke();
    gg.strokeStyle = 'rgba(90,40,6,0.9)'; gg.lineWidth = V.px * 1.2; gg.beginPath(); gg.ellipse(cp[0], cp[1], rx * 0.78, ry * 0.76, 0, 0, PI * 2); gg.stroke();
    gg.strokeStyle = rgb(ramp(SM.gold, 0.9)); gg.lineWidth = V.px * 1.5; // bars / eye lids
    for (const sgn of [-1, 1]) { gg.beginPath(); gg.moveTo(cp[0] - rx * 0.7, cp[1] + sgn * ry * 0.05); gg.quadraticCurveTo(cp[0], cp[1] + sgn * ry * 1.15, cp[0] + rx * 0.7, cp[1] + sgn * ry * 0.05); gg.stroke(); }
    gg.beginPath(); gg.moveTo(cp[0] - rx * 0.45, cp[1] - ry * 0.7); gg.lineTo(cp[0] + rx * 0.45, cp[1] + ry * 0.7); gg.moveTo(cp[0] + rx * 0.45, cp[1] - ry * 0.7); gg.lineTo(cp[0] - rx * 0.45, cp[1] + ry * 0.7); gg.stroke();
    const gem = gg.createRadialGradient(cp[0] - 1, cp[1] - 1, 0.3, cp[0], cp[1], 3.4); gem.addColorStop(0, '#eafff0'); gem.addColorStop(0.35, eye > 0 ? '#7dffb0' : '#35d070'); gem.addColorStop(1, '#0b5a2a');
    gg.fillStyle = gem; gg.beginPath(); gg.arc(cp[0], cp[1], 3.3, 0, PI * 2); gg.fill(); gg.strokeStyle = '#1b0a02'; gg.lineWidth = V.px; gg.stroke();
    gg.globalAlpha = 1;
  });
  push(62, (gg) => {
    if (!facingFront) return; const vis = clamp(V.c * 2.2); if (vis < 0.05) return; gg.globalAlpha = vis;
    for (const sgn of [-1, 1]) {
      const c0 = capeletCfg; const t0 = 0.12; const ps = sgn * (2.5 - 0.3 * t0); const A = c0.a(t0), B = c0.b(t0);
      const ep = P(V, [A * Math.sin(ps), c0.y(t0), c0.zc(t0) - B * Math.cos(ps) + 1.5]);
      gg.save(); gg.translate(ep[0], ep[1]); gg.rotate(sgn * 0.55);
      const fan = []; for (let i = 0; i <= 8; i++) { const an = -0.8 + (i / 8) * 1.6; fan.push([Math.sin(an) * 12 * Math.max(0.5, V.c), Math.cos(an) * 12]); }
      poly(gg, [[0, 0]].concat(fan)); const eg = gg.createLinearGradient(-8, 0, 8, 12); eg.addColorStop(0, rgb(ramp(SM.gold, 0.95))); eg.addColorStop(1, rgb(ramp(SM.gold, 0.35))); gg.fillStyle = eg; gg.fill(); gg.strokeStyle = '#3a1805'; gg.lineWidth = V.px * 1.4; gg.stroke();
      gg.strokeStyle = 'rgba(90,40,6,0.8)'; gg.lineWidth = V.px * 1; for (let i = 1; i < 8; i++) { gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(fan[i][0], fan[i][1]); gg.stroke(); }
      gg.beginPath(); gg.arc(0, 0, 7.5, 0.5, PI - 0.5); gg.stroke();
      gg.restore();
    }
    gg.globalAlpha = 1;
  });

  // ---- legs ----
  for (const k of ['A', 'B']) {
    const hip = J['hip' + k], kn = J['kn' + k], ft = J['foot' + k];
    push(Zd(V, kn) - 25, (gg) => {
      limb(gg, V, hip, kn, 10.5, 9, { mat: SM.navy, spec: false, outline: '#02040a' });
      limb(gg, V, kn, [ft[0], -28, ft[2]], 8.8, 7.2, { mat: SM.boot, bands: [0.2, 0.42, 0.64, 0.84], bandT: 1.5, outline: '#000', rim: 1 });
      const sk = [kn[0], -66, kn[2] + 6], sb = P(V, [ft[0], -34, ft[2] + 5]), sa = P(V, sk);
      gg.strokeStyle = 'rgba(190,190,215,0.35)'; gg.lineWidth = V.px * 1.6; gg.beginPath(); gg.moveTo(sa[0], sa[1]); gg.lineTo(sb[0], sb[1]); gg.stroke();
      for (const t of [0.2, 0.42, 0.64]) { const bp = P(V, [kn[0] + 4.6, lerp(-64, -28, t), 6]); gg.fillStyle = rgb(ramp(MAT.steel, 0.55)); gg.fillRect(bp[0] - 1.6, bp[1] - 1.4, 3.2, 2.8); }
      boot(gg, V, ft[0], 7.3, false, SM.boot);
    });
  }
  // ---- arms ----
  for (const k of ['A', 'B']) {
    const sh = J['sh' + k], el = J['el' + k], wr = J['wr' + k];
    const raised = (pose === 'raise' && k === 'A') || pose === 'dual';
    const d = Zd(V, wr) * 0.6 + Zd(V, el) * 0.4;
    push(d + 34, (gg) => {
      const far = Zd(V, sh) < -8;
      limb(gg, V, [sh[0], sh[1] - 2, sh[2]], el, 7.6, 6.7, { mat: SM.blue, spec: false, dark: far ? 0.08 : 0, outline: '#020614' });
      const e = P(V, el); ball(gg, e[0], e[1], 6.6, 6.6, V, SM.blue);
      limb(gg, V, el, wr, 6.3, 5.3, { mat: SM.wrap, bands: [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82], bandT: 0.85, bandW: 1.04, spec: false, dark: far ? 0.05 : 0, outline: '#0a0f1c' });
      const u = unit2(P(V, el), P(V, wr));
      gauntlet(gg, V, wr, u, true, 0, SM.skin, '#2a0f08');
      if (raised) {
        const pc = P(V, wr); const hx = pc[0] + u[0] * 11, hy = pc[1] + u[1] * 11;
        mandala(gg, hx, hy, (pose === 'dual' ? 27 : 31) * arcane, V, { spin, k: 1, sx: clamp(Math.abs(V.c) * 0.8 + 0.2) });
      }
    });
  }
  // ---- head ----
  push(-0.5, (gg) => { const nk = limb(gg, V, [0, -208, -1], [0, -184, 0], 7.4, 8.4, { mat: SM.skin, spec: false, rim: 0, outline: '#2a0f08' }); });
  strangeHeadNodes(V, 0, -217, 19, { S: s, collar: true }, 0.2).forEach((n) => push(n.d, n.f));
  Q.sort((p, q) => p.d - q.d).forEach((n) => n.f(g));
  g.restore(); g.restore();
}
