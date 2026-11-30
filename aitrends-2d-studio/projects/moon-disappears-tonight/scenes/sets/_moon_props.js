// projects/moon-disappears-tonight/scenes/sets/_moon_props.js
// Micro-detailed, deterministic 2D Canvas props & environments for "What If The Moon Disappeared Tonight?"
import {
  E, clamp, lerp, ease, mix, alpha, shade, rng,
  seg, poly, circle, ring, rr, glow, linGrad, radGrad, text, measure, FONTS,
} from '/engine/core.js';
import { drawDetailedMoon } from '/shared_assets/moon/moon_detailed.js';
import { drawDetailedEarth } from '/shared_assets/earth/earth_detailed_CANONICAL.js';

export { drawDetailedMoon, drawDetailedEarth };

// ============================================================================
// PRECOMPUTED DETERMINISTIC MODULE DATA (ZERO Math.random() IN DRAW CALLS)
// ============================================================================

const _stars = (() => {
  const rand = rng(424201);
  const arr = [];
  for (let i = 0; i < 280; i++) {
    arr.push({
      x: rand(),
      y: rand(),
      r: 0.65 + rand() * 2.1,
      tw: rand() * Math.PI * 2,
      sp: 1.4 + rand() * 3.6,
      tint: rand() > 0.82 ? '#bae6fd' : rand() > 0.66 ? '#fde68a' : '#ffffff',
      bright: rand() > 0.88,
    });
  }
  return arr;
})();

const _buildings = (() => {
  const defs = [
    { x: -10, w: 145, h: 560, cols: 4, rows: 13, seed: 101, roof: 'hvac' },
    { x: 125, w: 175, h: 770, cols: 5, rows: 18, seed: 202, roof: 'watertower' },
    { x: 290, w: 135, h: 510, cols: 3, rows: 12, seed: 303, roof: 'flat' },
    { x: 415, w: 195, h: 890, cols: 6, rows: 21, seed: 404, spire: true, setback: 0.18 },
    { x: 600, w: 155, h: 650, cols: 4, rows: 15, seed: 505, roof: 'hvac' },
    { x: 745, w: 175, h: 745, cols: 5, rows: 17, seed: 606, spire: true },
    { x: 910, w: 180, h: 615, cols: 4, rows: 14, seed: 707, roof: 'watertower' },
  ];
  for (const b of defs) {
    const rand = rng(b.seed);
    b.windows = [];
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        b.windows.push({
          r,
          c,
          on: rand() > 0.36,
          warm: rand() > 0.32,
          emg: rand() > 0.88,
          flickerPhase: rand() * Math.PI * 2,
        });
      }
    }
  }
  return defs;
})();

const _boardwalkGrain = (() => {
  const rand = rng(31415);
  const planks = [];
  for (let i = 0; i < 22; i++) {
    planks.push({
      tone: (rand() - 0.5) * 0.14,
      knotX: 0.15 + rand() * 0.7,
      knotY: 0.25 + rand() * 0.5,
      hasKnot: rand() > 0.55,
    });
  }
  return planks;
})();

const _tsunamiSpray = (() => {
  const rand = rng(9907);
  const drops = [];
  for (let i = 0; i < 65; i++) {
    drops.push({
      u: rand(),
      v: rand(),
      r: 2 + rand() * 6.5,
      sp: 0.6 + rand() * 1.4,
      phase: rand() * Math.PI * 2,
    });
  }
  return drops;
})();

const _waterDust = (() => {
  const rand = rng(6021);
  const pts = [];
  for (let i = 0; i < 55; i++) {
    pts.push({
      x: rand(),
      y: rand(),
      r: 1.2 + rand() * 2.8,
      sp: 0.4 + rand() * 1.1,
      ph: rand() * Math.PI * 2,
    });
  }
  return pts;
})();

const _staghornBranches = (() => {
  const rand = rng(7741);
  const branches = [];
  for (let i = 0; i < 9; i++) {
    branches.push({
      x: -70 + i * 18 + (rand() - 0.5) * 8,
      h: 75 + rand() * 75,
      lean: (rand() - 0.5) * 0.55,
      fork: 0.42 + rand() * 0.28,
      w: 7 + rand() * 5,
    });
  }
  return branches;
})();

const _shockParticles = (() => {
  const rand = rng(1888);
  const arr = [];
  for (let i = 0; i < 28; i++) {
    arr.push({
      a: (i / 28) * Math.PI * 2 + (rand() - 0.5) * 0.15,
      rOff: 0.85 + rand() * 0.35,
      sz: 2 + rand() * 3.5,
    });
  }
  return arr;
})();

// ============================================================================
// 1. UI & BACKDROP HELPERS
// ============================================================================

export function measuredChip(g, label, x, y, o = {}) {
  const size = o.size ?? 32;
  const weight = o.weight ?? 800;
  const font = o.font ?? FONTS.ui;
  const w = Math.max(o.minW ?? 80, measure(g, label, size, font, weight) + (o.padX ?? 44));
  const h = o.h ?? Math.round(size * 1.65);
  g.save();
  g.fillStyle = o.bg ?? '#0b1222';
  g.globalAlpha = o.alpha ?? 0.92;
  rr(g, x - w / 2, y - h / 2, w, h, o.radius ?? 12);
  g.fill();
  if (o.border) {
    g.strokeStyle = o.border;
    g.lineWidth = o.borderW ?? 2;
    g.stroke();
  }
  g.globalAlpha = 1;
  text(g, label, x, y, {
    size,
    weight,
    font,
    color: o.color ?? '#f8fafc',
    align: 'center',
    base: 'middle',
  });
  g.restore();
  return w;
}

export function cosmicBackdrop(g, W, H, t, o = {}) {
  const darkProg = clamp(o.darkProg ?? 0, 0, 1);
  const starAlpha = (o.starAlpha ?? 1) * lerp(0.82, 1.15, darkProg);

  const topCol = mix(o.top ?? '#040917', '#010207', darkProg);
  const midCol = mix(o.mid ?? '#0b1630', '#02040b', darkProg);
  const botCol = mix(o.bot ?? '#060c1c', '#010206', darkProg);

  const bg = linGrad(g, 0, 0, 0, H, [
    [0, topCol],
    [0.55, midCol],
    [1, botCol],
  ]);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Milky Way diagonal nebula band
  g.save();
  g.globalCompositeOperation = 'lighter';
  const neb = radGrad(g, W * 0.62, H * 0.34, 30, W * 0.85, [
    [0, alpha('#3b82f6', 0.14 * starAlpha)],
    [0.45, alpha('#7c3aed', 0.08 * starAlpha)],
    [1, 'rgba(0,0,0,0)'],
  ]);
  g.fillStyle = neb;
  g.fillRect(0, 0, W, H);

  // Subtle moonlight atmospheric wash before Moon vanishes
  if (darkProg < 0.98 && (o.moonWash ?? 1) > 0) {
    const washA = (1 - darkProg) * 0.11 * (o.moonWash ?? 1);
    const mw = radGrad(g, W * 0.72, H * 0.22, 20, W * 0.9, [
      [0, alpha('#dbeafe', washA)],
      [0.5, alpha('#60a5fa', washA * 0.4)],
      [1, 'rgba(0,0,0,0)'],
    ]);
    g.fillStyle = mw;
    g.fillRect(0, 0, W, H);
  }

  for (const st of _stars) {
    const tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(t * st.sp + st.tw));
    const a = clamp(tw * starAlpha, 0, 1);
    g.fillStyle = alpha(st.tint, a);
    g.beginPath();
    g.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
    g.fill();
    if (st.bright && a > 0.6) {
      g.strokeStyle = alpha(st.tint, a * 0.45);
      g.lineWidth = 1;
      const cr = st.r * 3.2;
      g.beginPath();
      g.moveTo(st.x * W - cr, st.y * H);
      g.lineTo(st.x * W + cr, st.y * H);
      g.moveTo(st.x * W, st.y * H - cr);
      g.lineTo(st.x * W, st.y * H + cr);
      g.stroke();
    }
  }
  g.restore();
}

export function citySkyline(g, W, GY, t, o = {}) {
  const H = o.H ?? E.H ?? 1920;
  const darkProg = clamp(o.darkProg ?? 0, 0, 1); // 0 = moonlit silver-blue, 1 = 5x pitch-black
  const blackout = clamp(o.blackout ?? 0, 0, 1);

  // Distant atmospheric silhouette layer behind hero buildings
  g.save();
  g.fillStyle = mix('#0f1a33', '#02040a', darkProg);
  for (let i = 0; i < 6; i++) {
    const bx = i * (W / 5.5) - 20;
    const bh = 360 + ((i * 137) % 240);
    g.fillRect(bx, GY - bh, W / 5, bh);
  }
  g.restore();

  // Foreground detailed skyscrapers
  for (const b of _buildings) {
    const topY = GY - b.h;
    const wallMain = mix('#18243d', '#03050a', darkProg);
    const wallRim = mix('#47628a', '#060a14', darkProg);
    const wallShadow = mix('#0c1322', '#010205', darkProg);

    // Building body with 3D side gradient
    const bGrad = linGrad(g, b.x, topY, b.x + b.w, topY, [
      [0, wallRim],
      [0.12, wallMain],
      [0.85, wallMain],
      [1, wallShadow],
    ]);
    g.fillStyle = bGrad;
    g.fillRect(b.x, topY, b.w, b.h);

    // Moonlit top roof ledge highlight
    g.fillStyle = mix('#647fa8', '#090e1a', darkProg);
    g.fillRect(b.x, topY, b.w, 6);

    // Optional architectural setback
    if (b.setback) {
      const sw = b.w * (1 - b.setback * 2);
      const sx = b.x + b.w * b.setback;
      g.fillStyle = wallMain;
      g.fillRect(sx, topY - 64, sw, 64);
      g.fillStyle = mix('#647fa8', '#090e1a', darkProg);
      g.fillRect(sx, topY - 64, sw, 4);
    }

    // Rooftop details (water tower, HVAC, or spire + blinking beacon)
    const roofTop = b.setback ? topY - 64 : topY;
    if (b.roof === 'watertower') {
      const tx = b.x + b.w * 0.35;
      g.strokeStyle = wallShadow;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(tx - 12, roofTop); g.lineTo(tx - 8, roofTop - 24);
      g.moveTo(tx + 12, roofTop); g.lineTo(tx + 8, roofTop - 24);
      g.stroke();
      g.fillStyle = mix('#2b3b57', '#050810', darkProg);
      g.fillRect(tx - 15, roofTop - 52, 30, 28);
      poly(g, [[tx - 18, roofTop - 52], [tx, roofTop - 66], [tx + 18, roofTop - 52]], wallRim);
    } else if (b.roof === 'hvac') {
      g.fillStyle = mix('#27354f', '#050810', darkProg);
      g.fillRect(b.x + 22, roofTop - 22, 42, 22);
      g.fillRect(b.x + 76, roofTop - 16, 28, 16);
    }

    if (b.spire) {
      const sx = b.x + b.w * 0.5;
      g.strokeStyle = mix('#475569', '#0f172a', darkProg);
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(sx, roofTop);
      g.lineTo(sx, roofTop - 92);
      g.stroke();
      const pulse = Math.sin(t * 4.5 + b.seed) > 0.1;
      if (pulse) glow(g, sx, roofTop - 92, 18, '#ef4444', 0.65);
      circle(g, sx, roofTop - 92, 4.5, pulse ? '#ef4444' : '#450a0a');
    }

    // Uneven seeded lit windows
    const padX = 16, padY = 26;
    const cw = (b.w - padX * 2) / b.cols;
    const ch = (b.h - padY * 2) / b.rows;
    for (const win of b.windows) {
      const wx = b.x + padX + win.c * cw + 4;
      const wy = topY + padY + win.r * ch + 4;
      const ww = Math.max(4, cw - 9);
      const wh = Math.max(5, ch - 11);

      const lit = win.on && blackout < 0.72;
      const emg = blackout >= 0.72 && win.emg;
      if (lit) {
        const flick = 0.85 + 0.15 * Math.sin(t * 2 + win.flickerPhase);
        g.fillStyle = alpha(win.warm ? '#fde68a' : '#bae6fd', flick * (1 - blackout * 0.5));
      } else if (emg) {
        g.fillStyle = '#ef4444';
      } else {
        g.fillStyle = mix('#0a101d', '#010204', darkProg);
      }
      g.fillRect(wx, wy, ww, wh);
    }
  }

  // Grounded street & moonlit sidewalk
  g.fillStyle = mix('#111827', '#020307', darkProg);
  g.fillRect(0, GY, W, H - GY);
  g.fillStyle = mix('#3b4c6b', '#090d16', darkProg);
  g.fillRect(0, GY, W, 6);
}

// ============================================================================
// 2. TIDAL EARTH (WRAPS drawDetailedEarth + DUAL TIDAL BULGES + 3D TETHERS)
// ============================================================================

export function drawTidalEarth(g, cx, cy, r, t, o = {}) {
  const {
    bulgeAmt = 1,
    collapseProg = 0,
    moonAngle = -0.35, // Direction toward the Moon
    tetherAlpha = 0.85,
  } = o;

  const ba = clamp(bulgeAmt, 0, 1) * (1 - clamp(collapseProg, 0, 1) * 0.92);
  const cp = clamp(collapseProg, 0, 1);

  // Back half of 3D gravity tether coil (clipped/behind Earth)
  if (tetherAlpha > 0.02) {
    g.save();
    g.translate(cx, cy);
    g.rotate(moonAngle);
    g.globalAlpha *= tetherAlpha * (1 - cp);
    for (let i = -1; i <= 1; i++) {
      g.strokeStyle = alpha('#7dd3fc', 0.25);
      g.lineWidth = 3;
      g.setLineDash([10, 10]);
      g.lineDashOffset = -t * 55;
      g.beginPath();
      g.ellipse(r * 0.55, i * r * 0.24, r * 1.15, r * 0.42, 0, Math.PI * 0.75, Math.PI * 1.65);
      g.stroke();
    }
    g.restore();
  }

  // Dual translucent ocean tidal bulges hugging Earth (aligned with Moon axis)
  if (ba > 0.02) {
    g.save();
    g.translate(cx, cy);
    g.rotate(moonAngle);

    const pulse = 1 + 0.03 * Math.sin(t * 3.5);
    const rx = r * (1 + 0.34 * ba * pulse);
    const ry = r * (1 - 0.04 * ba);

    // Outer translucent ocean halo bulge
    const bulgeGrad = radGrad(g, 0, 0, r * 0.85, rx * 1.06, [
      [0, alpha('#0ea5e9', 0)],
      [0.45, alpha('#38bdf8', 0.42 * ba)],
      [0.78, alpha('#7dd3fc', 0.58 * ba)],
      [1, alpha('#e0f2fe', 0)],
    ]);
    g.fillStyle = bulgeGrad;
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.fill();

    // Crisp tidal crest rim arcs on both near-side & far-side bulges
    g.strokeStyle = alpha('#bae6fd', 0.65 * ba);
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, rx * 0.96, ry * 0.98, 0, -0.65, 0.65);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, rx * 0.96, ry * 0.98, 0, Math.PI - 0.65, Math.PI + 0.65);
    g.stroke();

    // Tidal height callout arrows
    const arrowDist = rx + 18;
    for (const dir of [-1, 1]) {
      const ax = dir * arrowDist;
      g.strokeStyle = alpha('#38bdf8', 0.85 * ba);
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(dir * (r + 8), 0);
      g.lineTo(ax, 0);
      g.stroke();
      poly(
        g,
        [
          [ax + dir * 12, 0],
          [ax - dir * 2, -8],
          [ax - dir * 2, 8],
        ],
        alpha('#bae6fd', 0.9 * ba)
      );
    }
    g.restore();
  }

  // Core micro-detailed Earth
  drawDetailedEarth(g, cx, cy, r, t, o);

  // Front half of 3D gravity tether coil + directional pull arrows
  if (tetherAlpha > 0.02 && cp < 0.95) {
    g.save();
    g.translate(cx, cy);
    g.rotate(moonAngle);
    g.globalAlpha *= tetherAlpha * (1 - cp);
    for (let i = -1; i <= 1; i++) {
      g.strokeStyle = alpha('#bae6fd', 0.6);
      g.lineWidth = 3.2;
      g.setLineDash([12, 10]);
      g.lineDashOffset = -t * 65;
      g.beginPath();
      g.ellipse(r * 0.55, i * r * 0.24, r * 1.15, r * 0.42, 0, -Math.PI * 0.35, Math.PI * 0.65);
      g.stroke();
    }
    g.setLineDash([]);
    g.restore();
  }

  // Inward water-collapse shockwave rings when Moon vanishes
  if (cp > 0.02) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const phase = clamp((cp - i * 0.18) / 0.64, 0, 1);
      if (phase <= 0 || phase >= 1) continue;
      const ringR = r * lerp(1.52, 0.96, ease.power3In(phase));
      const a = Math.sin(phase * Math.PI) * 0.78;
      ring(g, cx, cy, ringR, lerp(6, 2, phase), alpha('#7dd3fc', a));
    }
    // Splash impact burst at Earth's surface
    if (cp > 0.45) {
      const burst = Math.sin(clamp((cp - 0.45) / 0.55, 0, 1) * Math.PI);
      for (const p of _shockParticles) {
        const pr = r * (1.02 + burst * 0.25 * p.rOff);
        circle(g, cx + Math.cos(p.a) * pr, cy + Math.sin(p.a) * pr, p.sz * burst, alpha('#e0f2fe', burst * 0.85));
      }
    }
    g.restore();
  }
}

// ============================================================================
// 3. BEACH BOARDWALK, LOUNGE CHAIR & MEGA-TSUNAMI
// ============================================================================

export function drawBeachBoardwalk(g, W, H, GY, t, o = {}) {
  const {
    darkProg = 0,
    tsunamiProg = 0, // 0 = calm moonlit ocean, 0..1 = towering curling mega-wave
    chairX = W * 0.32,
    chairScale = 1,
    showChair = true,
  } = o;

  const horizonY = GY - 230;
  const sandY = GY - 55;
  const tp = clamp(tsunamiProg, 0, 1);

  // 1. Ocean Surface (calm moonlit ripples vs receding/surging sea)
  const oceanGrad = linGrad(g, 0, horizonY, 0, sandY, [
    [0, mix('#08203e', '#020612', darkProg)],
    [0.5, mix('#0c335e', '#040c1f', darkProg)],
    [1, mix('#154c79', '#071429', darkProg)],
  ]);
  g.fillStyle = oceanGrad;
  g.fillRect(0, horizonY, W, sandY - horizonY + 10);

  // Moonlit water shimmer path (fades when darkProg rises)
  if (darkProg < 0.92 && tp < 0.5) {
    g.save();
    g.globalAlpha = (1 - darkProg) * (1 - tp * 1.8) * 0.55;
    for (let i = 0; i < 16; i++) {
      const y = lerp(horizonY + 8, sandY - 12, i / 15);
      const w = lerp(34, 180, i / 15) + Math.sin(t * 2.5 + i) * 14;
      const ox = W * 0.65 + Math.sin(t * 1.8 + i * 1.3) * 10;
      g.fillStyle = '#dbeafe';
      rr(g, ox - w / 2, y, w, 3.5, 2);
      g.fill();
    }
    g.restore();
  }

  // Calm shore foam lines
  if (tp < 0.35) {
    g.save();
    g.globalAlpha = 1 - tp * 2.5;
    for (let i = 0; i < 4; i++) {
      const wy = sandY - 8 - i * 24 + Math.sin(t * 1.6 + i) * 4;
      g.strokeStyle = alpha('#bae6fd', 0.35 - i * 0.07);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, wy);
      for (let x = 0; x <= W; x += 60) {
        g.lineTo(x, wy + Math.sin(x * 0.015 + t * 2 + i) * 4);
      }
      g.stroke();
    }
    g.restore();
  }

  // 2. Towering Multi-Layer Curling Mega-Tsunami (tsunamiProg > 0)
  if (tp > 0.01) {
    const waveH = lerp(20, 620, ease.power2Out(tp));
    const waveX = lerp(W * 1.05, W * 0.42, ease.snappy(tp));
    const crestY = sandY - waveH;

    g.save();
    // Deep translucent wave wall
    const wGrad = linGrad(g, waveX - 240, crestY, waveX + 360, sandY, [
      [0, '#38bdf8'],
      [0.35, '#0284c7'],
      [0.75, '#0c4a6e'],
      [1, '#041e38'],
    ]);
    g.fillStyle = wGrad;
    g.beginPath();
    g.moveTo(W + 60, sandY + 20);
    g.lineTo(W + 60, crestY + 40);
    // Outer sweeping back of wave
    g.quadraticCurveTo(waveX + 260, crestY - 30, waveX + 30, crestY);
    // Curling hook lip
    g.bezierCurveTo(
      waveX - 180, crestY - 10,
      waveX - 210, crestY + waveH * 0.36,
      waveX - 95, crestY + waveH * 0.44
    );
    // Inner barrel shadow curve down to shore
    g.bezierCurveTo(
      waveX - 10, crestY + waveH * 0.42,
      waveX - 40, sandY - 25,
      waveX - 260, sandY + 15
    );
    g.closePath();
    g.fill();

    // Inner dark barrel shadow
    const barrelGrad = radGrad(g, waveX - 75, crestY + waveH * 0.45, 10, waveH * 0.45, [
      [0, 'rgba(2, 12, 28, 0.85)'],
      [0.65, 'rgba(7, 45, 82, 0.55)'],
      [1, 'rgba(14, 116, 144, 0)'],
    ]);
    g.fillStyle = barrelGrad;
    g.beginPath();
    g.ellipse(waveX - 65, crestY + waveH * 0.48, 120, waveH * 0.3, -0.2, 0, Math.PI * 2);
    g.fill();

    // Frothing white foam crest along the curling lip
    g.strokeStyle = '#f0f9ff';
    g.lineWidth = Math.max(6, 18 * tp);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(waveX + 70, crestY + 4);
    g.bezierCurveTo(
      waveX - 150, crestY - 12,
      waveX - 195, crestY + waveH * 0.34,
      waveX - 95, crestY + waveH * 0.44
    );
    g.stroke();

    // Deterministic flying spray droplets
    for (const d of _tsunamiSpray) {
      const sx = waveX - 120 + (d.u - 0.5) * 260 + Math.sin(t * 5 * d.sp + d.phase) * 18;
      const sy = crestY + d.v * waveH * 0.55 - Math.abs(Math.cos(t * 4 * d.sp + d.phase)) * 28;
      circle(g, sx, sy, d.r * tp, alpha('#e0f2fe', 0.72 * tp));
    }
    g.restore();
  }

  // 3. Sandy Shoreline
  const sandGrad = linGrad(g, 0, sandY, 0, GY, [
    [0, mix('#475569', '#111827', darkProg)],
    [0.35, mix('#786b59', '#1c1813', darkProg)],
    [1, mix('#5c5042', '#14110e', darkProg)],
  ]);
  g.fillStyle = sandGrad;
  g.fillRect(0, sandY, W, GY - sandY + 10);

  // 4. Wooden Boardwalk Deck (GY down to H)
  const deckH = H - GY;
  const plankCount = _boardwalkGrain.length;
  const plankW = W / 10;

  g.fillStyle = mix('#3b281c', '#120b07', darkProg);
  g.fillRect(0, GY, W, deckH);

  for (let i = 0; i < 12; i++) {
    const px = i * plankW - (i % 2) * 15;
    const gr = _boardwalkGrain[i % plankCount];
    const baseWood = mix('#593d2b', '#1b120c', darkProg);
    const pCol = shade(baseWood, gr.tone * 40);
    g.fillStyle = pCol;
    g.fillRect(px + 2, GY + 4, plankW - 4, deckH - 4);
    // Plank top edge highlight
    g.fillStyle = alpha('#e2c7a8', lerp(0.16, 0.04, darkProg));
    g.fillRect(px + 2, GY + 4, plankW - 4, 4);
    // Wood grain lines & nail heads
    g.strokeStyle = alpha('#1c1008', 0.35);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(px + 12, GY + 24);
    g.lineTo(px + plankW - 14, GY + 24);
    g.stroke();
    circle(g, px + 14, GY + 16, 2.5, '#1e293b');
    circle(g, px + plankW - 16, GY + 16, 2.5, '#1e293b');
  }

  // Boardwalk railing posts & warm swaying string lights
  const postXs = [W * 0.08, W * 0.36, W * 0.64, W * 0.92];
  for (const px of postXs) {
    g.fillStyle = mix('#4a3223', '#140d09', darkProg);
    g.fillRect(px - 10, GY - 125, 20, 129);
    g.fillStyle = mix('#6b4a35', '#21150e', darkProg);
    g.fillRect(px - 13, GY - 132, 26, 10);
  }
  // Horizontal rail
  g.fillStyle = mix('#5c3f2d', '#19100a', darkProg);
  g.fillRect(0, GY - 105, W, 12);

  // String lights sagging between posts
  for (let i = 0; i < postXs.length - 1; i++) {
    const x0 = postXs[i], x1 = postXs[i + 1];
    const mx = (x0 + x1) * 0.5;
    const sag = GY - 82 + Math.sin(t * 2 + i) * 3;
    g.strokeStyle = '#1e293b';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0, GY - 122);
    g.quadraticCurveTo(mx, sag, x1, GY - 122);
    g.stroke();

    for (let b = 1; b <= 4; b++) {
      const u = b / 5;
      const bx = lerp(x0, x1, u);
      const by = (1 - u) * (1 - u) * (GY - 122) + 2 * (1 - u) * u * sag + u * u * (GY - 122);
      const bulbAlpha = lerp(0.95, 0.35, darkProg);
      glow(g, bx, by + 6, 24, '#fbbf24', 0.45 * bulbAlpha);
      circle(g, bx, by + 6, 5, alpha('#fef3c7', bulbAlpha));
    }
  }

  // 5. Striped Beach Lounge Chair (legs flush on GY, clean seat for drawSeatedFigure)
  if (showChair) {
    g.save();
    g.translate(chairX, GY);
    g.scale(chairScale, chairScale);

    // Contact shadow on boardwalk
    g.fillStyle = 'rgba(0,0,0,0.42)';
    g.beginPath();
    g.ellipse(0, 2, 72, 9, 0, 0, Math.PI * 2);
    g.fill();

    // Aluminum/wood legs touching y = 0 cleanly
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-48, 0); g.lineTo(-34, -56);
    g.moveTo(46, 0); g.lineTo(32, -56);
    g.stroke();

    // Angled backrest frame
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-58, -148);
    g.lineTo(-34, -56);
    g.lineTo(48, -56);
    g.stroke();

    // Striped canvas sling (navy & cream)
    g.strokeStyle = '#1e3a8a';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(-55, -142);
    g.quadraticCurveTo(-30, -56, 46, -58);
    g.stroke();

    g.strokeStyle = '#f8fafc';
    g.lineWidth = 14;
    g.setLineDash([14, 14]);
    g.beginPath();
    g.moveTo(-55, -142);
    g.quadraticCurveTo(-30, -56, 46, -58);
    g.stroke();
    g.setLineDash([]);

    // Wooden armrest
    g.fillStyle = '#b45309';
    rr(g, -40, -86, 84, 10, 4);
    g.fill();
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(28, -76);
    g.lineTo(28, -56);
    g.stroke();

    g.restore();
  }
}

// ============================================================================
// 4. CORAL REEF & SEA TURTLE SCENE (BIOLUMINESCENCE + LUNAR CLOCK)
// ============================================================================

export function drawSeaTurtle(g, cx, cy, s, t, o = {}) {
  const { flip = 1, disoriented = 0 } = o;
  const swim = Math.sin(t * 3.4);
  const rearKick = Math.cos(t * 3.4);

  g.save();
  g.translate(cx, cy);
  g.scale(flip * s, s);
  if (disoriented > 0) {
    g.rotate(Math.sin(t * 2.2) * 0.14 * disoriented);
  }

  // Far flipper (darker)
  g.save();
  g.translate(18, 12);
  g.rotate(0.4 + swim * 0.42);
  g.fillStyle = '#1e4d3b';
  g.beginPath();
  g.ellipse(18, 22, 16, 44, -0.35, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Rear flipper
  g.save();
  g.translate(-52, 18);
  g.rotate(-0.4 + rearKick * 0.25);
  g.fillStyle = '#2a6b52';
  g.beginPath();
  g.ellipse(-12, 12, 12, 24, 0.5, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Head & neck
  g.save();
  g.translate(64, -4);
  g.rotate(Math.sin(t * 2) * 0.08);
  g.fillStyle = '#3b8c6c';
  g.beginPath();
  g.ellipse(8, 2, 24, 15, -0.1, 0, Math.PI * 2);
  g.fill();
  // Cheek & beak markings
  g.fillStyle = '#6ee7b7';
  g.beginPath();
  g.ellipse(14, 6, 10, 6, 0, 0, Math.PI * 2);
  g.fill();
  // Eye
  circle(g, 18, -3, 4.2, '#0f172a');
  circle(g, 19.5, -4.5, 1.5, '#ffffff');
  g.restore();

  // Domed Carapace (Shell) with 3D gradient
  const shellGrad = radGrad(g, 0, -22, 8, 72, [
    [0, '#4d7c5b'],
    [0.55, '#2b5442'],
    [1, '#112922'],
  ]);
  g.fillStyle = shellGrad;
  g.beginPath();
  g.ellipse(0, 0, 64, 38, -0.08, 0, Math.PI * 2);
  g.fill();

  // Hexagonal scute pattern
  g.strokeStyle = alpha('#a7f3d0', 0.45);
  g.lineWidth = 2;
  const scutes = [
    [-26, -8, 13], [0, -11, 15], [26, -7, 13],
    [-14, 10, 12], [14, 10, 12],
  ];
  for (const [sx, sy, sr] of scutes) {
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const px = sx + Math.cos(a) * sr;
      const py = sy + Math.sin(a) * sr * 0.72;
      k === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();
  }

  // Shell rim light
  g.strokeStyle = alpha('#7dd3fc', 0.55);
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(0, 0, 63, 37, -0.08, -Math.PI * 0.85, -Math.PI * 0.15);
  g.stroke();

  // Near swimming front flipper
  g.save();
  g.translate(14, 14);
  g.rotate(-0.2 + swim * 0.55);
  const fGrad = linGrad(g, 0, 0, 10, 56, [
    [0, '#3b8c6c'],
    [1, '#1b4d3e'],
  ]);
  g.fillStyle = fGrad;
  g.beginPath();
  g.ellipse(8, 28, 15, 42, -0.25, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = alpha('#6ee7b7', 0.45);
  g.lineWidth = 1.8;
  g.stroke();
  g.restore();

  // Disorientation bubbles when lost
  if (disoriented > 0.1) {
    for (let b = 0; b < 3; b++) {
      const bt = (t * 0.9 + b * 0.33) % 1;
      circle(
        g,
        74 + Math.sin(t * 5 + b) * 6,
        -12 - bt * 48,
        (3 + b) * (1 - bt * 0.4),
        alpha('#bae6fd', (1 - bt) * 0.65 * disoriented)
      );
    }
  }

  g.restore();
}

export function drawCoralAndTurtleScene(g, W, H, t, o = {}) {
  const {
    darkProg = 0,
    clockLost = 0, // 0 = rhythmic bioluminescent pulse, 1 = flickering/dimming + cracked lunar ring
    turtleX = W * 0.48,
    turtleY = H * 0.46,
    turtleScale = 1.65,
  } = o;

  const dp = clamp(darkProg, 0, 1);
  const cl = clamp(clockLost, 0, 1);

  // 1. Deep-night underwater ocean gradient
  const seaGrad = linGrad(g, 0, 0, 0, H, [
    [0, mix('#083358', '#020712', dp)],
    [0.5, mix('#041c38', '#01040b', dp)],
    [1, mix('#020c1c', '#000103', dp)],
  ]);
  g.fillStyle = seaGrad;
  g.fillRect(0, 0, W, H);

  // Underwater moonbeam caustics (fade as darkProg rises)
  if (dp < 0.95) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const ca = (1 - dp) * 0.16;
    for (let i = 0; i < 5; i++) {
      const bx = W * (0.15 + i * 0.18) + Math.sin(t * 0.7 + i) * 28;
      const beam = linGrad(g, bx, 0, bx - 90, H * 0.75, [
        [0, alpha('#7dd3fc', ca)],
        [1, 'rgba(0,0,0,0)'],
      ]);
      g.fillStyle = beam;
      poly(g, [[bx - 35, 0], [bx + 35, 0], [bx + 110, H * 0.78], [bx - 130, H * 0.78]], beam);
    }
    g.restore();
  }

  // Floating underwater plankton / particulate dust
  for (const p of _waterDust) {
    const px = p.x * W + Math.sin(t * p.sp + p.ph) * 14;
    const py = ((p.y * H - t * 18 * p.sp) % H + H) % H;
    circle(g, px, py, p.r, alpha('#7dd3fc', 0.28 * (1 - cl * 0.5)));
  }

  // Bioluminescence flicker & dimming factor as clockLost rises
  const bioFlicker = cl > 0.1 ? (Math.sin(t * 19) > -0.2 ? 1 : 0.25) : 1;
  const bioIntensity = clamp(1 - cl * 0.72, 0.18, 1) * bioFlicker;

  // 2. Subtle Cracking Lunar-Cycle Biological Clock Ring
  const ringX = W * 0.5, ringY = H * 0.44, ringR = 260;
  g.save();
  const ringAlpha = lerp(0.55, 0.25, cl);
  ring(g, ringX, ringY, ringR, 3, alpha('#38bdf8', ringAlpha));
  ring(g, ringX, ringY, ringR - 14, 1.5, alpha('#f472b6', ringAlpha * 0.7));
  // Lunar phase tick marks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const crack = cl > 0.3 && i % 2 === 1 ? Math.sin(t * 14 + i) * 8 * cl : 0;
    const rx = ringX + Math.cos(a) * (ringR + crack);
    const ry = ringY + Math.sin(a) * (ringR + crack);
    circle(g, rx, ry, 7, alpha(i % 2 === 0 ? '#38bdf8' : '#f472b6', bioIntensity * 0.85));
  }
  if (cl > 0.2) {
    // Fracture lines across the lunar-cycle ring
    g.strokeStyle = alpha('#f43f5e', cl * 0.75);
    g.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      const a = k * 1.4 + 0.5;
      const sx = ringX + Math.cos(a) * (ringR - 22);
      const sy = ringY + Math.sin(a) * (ringR - 22);
      seg(g, [[sx, sy], [sx + Math.cos(a + 0.3) * 26, sy + Math.sin(a + 0.3) * 26], [sx + Math.cos(a - 0.1) * 48, sy + Math.sin(a - 0.1) * 48]], 2.5, alpha('#fb7185', cl * 0.8));
    }
  }
  g.restore();

  // 3. Detailed Sea Turtle
  drawSeaTurtle(
    g,
    turtleX + Math.sin(t * 1.4) * 18,
    turtleY + Math.cos(t * 1.1) * 14,
    turtleScale,
    t,
    { disoriented: cl }
  );

  // 4. Multi-Species Bioluminescent Coral Reef Floor
  const floorY = H * 0.78;
  g.fillStyle = mix('#071f36', '#020812', dp);
  g.beginPath();
  g.moveTo(0, floorY + 25);
  g.quadraticCurveTo(W * 0.3, floorY - 25, W * 0.65, floorY + 15);
  g.quadraticCurveTo(W * 0.85, floorY - 15, W, floorY + 10);
  g.lineTo(W, H);
  g.lineTo(0, H);
  g.closePath();
  g.fill();

  const pulseCyan = bioIntensity * (0.7 + 0.3 * Math.sin(t * 3.1));
  const pulseMag = bioIntensity * (0.7 + 0.3 * Math.sin(t * 2.6 + 1.5));
  const pulseGold = bioIntensity * (0.7 + 0.3 * Math.sin(t * 3.8 + 3.0));

  // Left: Staghorn Coral (Cyan glow)
  g.save();
  g.translate(W * 0.22, floorY + 20);
  glow(g, 0, -50, 140, '#22d3ee', 0.38 * pulseCyan);
  for (const br of _staghornBranches) {
    const tipX = br.x + br.lean * br.h;
    const tipY = -br.h;
    seg(g, [[br.x, 0], [br.x + br.lean * br.h * 0.4, -br.h * 0.5], [tipX, tipY]], br.w, '#0891b2');
    seg(g, [[br.x + br.lean * br.h * br.fork, -br.h * br.fork], [tipX + 24, tipY + 18]], br.w * 0.7, '#22d3ee');
    circle(g, tipX, tipY, br.w * 0.55, alpha('#a5f3fc', pulseCyan));
  }
  g.restore();

  // Center: Brain Coral (Gold/Amber bioluminescent ridges)
  g.save();
  g.translate(W * 0.52, floorY + 28);
  glow(g, 0, -25, 130, '#fbbf24', 0.32 * pulseGold);
  const bcGrad = radGrad(g, -18, -32, 10, 95, [
    [0, '#f59e0b'],
    [0.65, '#92400e'],
    [1, '#451a03'],
  ]);
  g.fillStyle = bcGrad;
  g.beginPath();
  g.ellipse(0, 0, 92, 66, 0, Math.PI, Math.PI * 2);
  g.fill();
  // Labyrinthine ridges
  g.strokeStyle = alpha('#fde68a', 0.85 * pulseGold);
  g.lineWidth = 3.5;
  for (let row = -45; row <= -12; row += 14) {
    g.beginPath();
    g.moveTo(-64, row + 15);
    g.bezierCurveTo(-24, row - 10, 24, row + 20, 64, row + 10);
    g.stroke();
  }
  g.restore();

  // Right: Sea Fan Coral (Magenta/Pink pulsing polyps)
  g.save();
  g.translate(W * 0.80, floorY + 18);
  glow(g, 0, -70, 150, '#f472b6', 0.38 * pulseMag);
  for (let i = -3; i <= 3; i++) {
    const ang = i * 0.22 + Math.sin(t * 1.8 + i) * 0.04;
    const ex = Math.sin(ang) * 125;
    const ey = -Math.cos(ang) * 125;
    seg(g, [[0, 0], [ex * 0.5, ey * 0.55], [ex, ey]], 4.5, '#db2777');
    circle(g, ex, ey, 5.5, alpha('#fbcfe8', pulseMag));
    circle(g, ex * 0.65, ey * 0.65, 4, alpha('#f472b6', pulseMag * 0.9));
  }
  g.restore();
}

// ============================================================================
// 5. AXIAL TILT EARTH (GYROSCOPIC POLE ROD + PROTRACTOR + ICE/HEAT EXTREMES)
// ============================================================================

export function drawAxialTiltEarth(g, cx, cy, r, t, o = {}) {
  const {
    tiltDeg = 23.4,
    iceAmt = 0,   // 0..1 polar ice-age frost expansion
    heatAmt = 0,  // 0..1 scorched equatorial heat shimmer
    showProtractor = true,
  } = o;

  const tiltRad = (tiltDeg * Math.PI) / 180;
  const ia = clamp(iceAmt, 0, 1);
  const ha = clamp(heatAmt, 0, 1);

  // 1. Back half of Gyroscopic Orbital Ring
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = alpha('#64748b', 0.45);
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, 0, r * 1.38, r * 0.42, -0.18, Math.PI, Math.PI * 2);
  g.stroke();
  g.restore();

  // 2. Back half of Axial Pole Rod (south/north extension behind Earth)
  g.save();
  g.translate(cx, cy);
  g.rotate(tiltRad);
  seg(g, [[0, r * 0.95], [0, r * 1.46]], 7, '#64748b');
  circle(g, 0, r * 1.48, 9, '#94a3b8');
  g.restore();

  // 3. Tilted Earth + Ice-Age Frost & Scorched Equator Overlays
  g.save();
  g.translate(cx, cy);
  g.rotate(tiltRad);
  drawDetailedEarth(g, 0, 0, r, t, o);

  // Clip polar ice & equatorial heat cleanly to Earth sphere
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.clip();

  if (ia > 0.02) {
    const iceDepth = lerp(0.18, 0.62, ia) * r;
    // North & South encroaching glacial frost
    const nIce = linGrad(g, 0, -r, 0, -r + iceDepth, [
      [0, alpha('#f8fafc', 0.95 * ia)],
      [0.65, alpha('#bae6fd', 0.78 * ia)],
      [1, alpha('#38bdf8', 0)],
    ]);
    g.fillStyle = nIce;
    g.fillRect(-r, -r, r * 2, iceDepth);

    const sIce = linGrad(g, 0, r, 0, r - iceDepth, [
      [0, alpha('#f8fafc', 0.95 * ia)],
      [0.65, alpha('#bae6fd', 0.78 * ia)],
      [1, alpha('#38bdf8', 0)],
    ]);
    g.fillStyle = sIce;
    g.fillRect(-r, r - iceDepth, r * 2, iceDepth);
  }

  if (ha > 0.02) {
    const bandH = r * lerp(0.22, 0.54, ha);
    const heatGrad = linGrad(g, 0, -bandH, 0, bandH, [
      [0, alpha('#f97316', 0)],
      [0.35, alpha('#ef4444', 0.42 * ha)],
      [0.5, alpha('#fbbf24', 0.62 * ha)],
      [0.65, alpha('#ef4444', 0.42 * ha)],
      [1, alpha('#f97316', 0)],
    ]);
    g.fillStyle = heatGrad;
    g.fillRect(-r, -bandH, r * 2, bandH * 2);

    // Rising equatorial heat shimmer waves
    g.strokeStyle = alpha('#fde047', 0.5 * ha);
    g.lineWidth = 2.5;
    for (let w = -1; w <= 1; w++) {
      g.beginPath();
      for (let x = -r * 0.85; x <= r * 0.85; x += 20) {
        const y = w * 18 + Math.sin(x * 0.05 + t * 8 + w) * 6;
        x === -r * 0.85 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  g.restore(); // end sphere clip

  // Front North Axial Pole Rod protruding from North Pole
  seg(g, [[0, -r * 0.96], [0, -r * 1.48]], 8, '#cbd5e1');
  seg(g, [[-2, -r * 0.96], [-2, -r * 1.48]], 2.5, '#f8fafc');
  glow(g, 0, -r * 1.50, 22, '#38bdf8', 0.5);
  circle(g, 0, -r * 1.50, 10, '#f8fafc');
  g.restore();

  // 4. Front half of Gyroscopic Orbital Ring
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = alpha('#94a3b8', 0.72);
  g.lineWidth = 4.5;
  g.beginPath();
  g.ellipse(0, 0, r * 1.38, r * 0.42, -0.18, 0, Math.PI);
  g.stroke();
  g.restore();

  // 5. Glowing Protractor Degree Arc (shows 23.4° stable vs live tiltDeg)
  if (showProtractor) {
    g.save();
    g.translate(cx, cy);
    const arcR = r * 1.54;
    // Vertical 0° reference dashed line
    g.strokeStyle = alpha('#94a3b8', 0.4);
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(0, -r * 1.15);
    g.lineTo(0, -arcR - 18);
    g.stroke();
    g.setLineDash([]);

    // Outer protractor arc (-10° to 90°)
    g.strokeStyle = alpha('#38bdf8', 0.45);
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, arcR, -Math.PI / 2 - 0.15, 0.08);
    g.stroke();

    // 23.4° golden safe-zone tick
    const safeA = -Math.PI / 2 + (23.4 * Math.PI) / 180;
    seg(
      g,
      [[Math.cos(safeA) * (arcR - 12), Math.sin(safeA) * (arcR - 12)],
       [Math.cos(safeA) * (arcR + 12), Math.sin(safeA) * (arcR + 12)]],
      3.5,
      '#4ade80'
    );

    // Swept angle wedge from 0° to current tiltDeg
    const curA = -Math.PI / 2 + tiltRad;
    const sweepCol = Math.abs(tiltDeg - 23.4) > 8 ? '#f43f5e' : '#38bdf8';
    g.strokeStyle = sweepCol;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, arcR, Math.min(-Math.PI / 2, curA), Math.max(-Math.PI / 2, curA));
    g.stroke();

    circle(g, Math.cos(curA) * arcR, Math.sin(curA) * arcR, 8, '#ffffff');
    text(g, `${tiltDeg.toFixed(1)}°`, Math.cos(curA) * (arcR + 42), Math.sin(curA) * (arcR + 42), {
      size: 32,
      weight: 900,
      font: FONTS.ui,
      color: sweepCol,
      glow: 10,
      glowColor: sweepCol,
    });
    g.restore();
  }
}
