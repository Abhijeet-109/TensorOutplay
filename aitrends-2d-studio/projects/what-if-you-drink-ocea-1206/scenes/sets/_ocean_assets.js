// scenes/sets/_ocean_assets.js
// Micro-detailed bespoke assets for `what-if-you-drink-ocea-1206` (60fps, 9:16 midnight ocean).
// All continuous ocean/sky cycles phase-lock cleanly to LOOP_PERIOD = 27.70s via integer harmonics.

import { clamp, lerp, prog, ease, rng, alpha, shade, mix, linGrad, radGrad, glow, rr, seg, poly, circle, ring, text, FONTS } from '/engine/core.js';
import { drawMolecularSphere } from '/engine/longform.js';

export const OCEAN_LOOP_PERIOD = 27.70;
const TWO_PI = Math.PI * 2;

export function loopAngle(globalT, k = 1, offset = 0) {
  return TWO_PI * k * ((globalT % OCEAN_LOOP_PERIOD) / OCEAN_LOOP_PERIOD) + offset;
}

// ---------------------------------------------------------------------------
// 1. MIDNIGHT OCEAN WORLD (L0 sky/stars/lunar glow, L1 clouds/horizon, L2 waves, L3 spray)
// ---------------------------------------------------------------------------
export function drawMidnightOceanWorld(g, globalT, o = {}) {
  const {
    W = 1080,
    H = 1920,
    horizonY = 860,
    storm = 0.25,
    lunarBoost = 1.0,
    macroBlur = 0,
    swellAmp = 1.0,
    camX = 0,
    camY = 0,
  } = o;

  g.save();

  // L0: Deep midnight atmosphere gradient (top-right lunar key)
  const skyGrad = linGrad(g, 0, 0, 0, horizonY + 80, [
    '#020611',
    mix('#071124', '#0b192c', storm),
    mix('#0f223d', '#142d4c', lunarBoost * 0.45),
    mix('#183659', '#1e4268', lunarBoost * 0.55),
  ]);
  g.fillStyle = skyGrad;
  g.fillRect(0, 0, W, H);

  // Subtle top-right atmospheric corona behind upper sky
  const moonX = W * 0.80 - camX * 0.06;
  const moonY = Math.max(250, horizonY * 0.34) - camY * 0.06;
  const corona = radGrad(g, moonX, moonY, 18, 460, [
    alpha('#e0f2fe', 0.24 * lunarBoost),
    alpha('#38bdf8', 0.11 * lunarBoost),
    alpha('#0f223d', 0),
  ]);
  circle(g, moonX, moonY, 460, corona);

  // Twinkling starfield (strict periodic harmonics k = 6, 12, 18)
  const rnd = rng(4109);
  for (let i = 0; i < 64; i++) {
    const sx = ((rnd() * (W + 120) - camX * 0.04) % (W + 120) + (W + 120)) % (W + 120) - 60;
    const sy = rnd() * (horizonY * 0.82);
    const sz = 1.1 + rnd() * 2.1;
    const kHarm = (i % 3 === 0) ? 18 : (i % 2 === 0 ? 12 : 6);
    const tw = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(loopAngle(globalT, kHarm, rnd() * TWO_PI)));
    const tint = i % 5 === 0 ? '#bae6fd' : (i % 7 === 0 ? '#fef3c7' : '#f8fafc');
    circle(g, sx, sy, sz, alpha(tint, tw * 0.88 * (1 - macroBlur * 0.45)));
    if (sz > 2.5 && tw > 0.72) {
      seg(g, [[sx - sz * 2.4, sy], [sx + sz * 2.4, sy]], 1.0, alpha('#ffffff', tw * 0.45));
      seg(g, [[sx, sy - sz * 2.4], [sx, sy + sz * 2.4]], 1.0, alpha('#ffffff', tw * 0.45));
    }
  }

  // Crisp glowing lunar disc with subtle mare texture + specular rim
  g.save();
  g.translate(moonX, moonY);
  const mr = 54 * (0.85 + 0.15 * lunarBoost);
  const discGrad = g.createRadialGradient(-mr * 0.28, -mr * 0.28, mr * 0.1, 0, 0, mr);
  discGrad.addColorStop(0, '#ffffff');
  discGrad.addColorStop(0.55, '#e0f2fe');
  discGrad.addColorStop(1, '#94a3b8');
  circle(g, 0, 0, mr, discGrad);
  // Subtle seeded craters
  circle(g, -mr * 0.25, mr * 0.12, mr * 0.24, alpha('#64748b', 0.22));
  circle(g, mr * 0.18, -mr * 0.22, mr * 0.16, alpha('#64748b', 0.18));
  circle(g, mr * 0.08, mr * 0.34, mr * 0.12, alpha('#64748b', 0.16));
  ring(g, 0, 0, mr + 2, 2.2, alpha('#bae6fd', 0.55 * lunarBoost));
  g.restore();

  // L1: Drifting midnight cloud ribbons (periodic seamless horizontal wrap k = 1, 2)
  const cloudRnd = rng(9203);
  for (let c = 0; c < 6; c++) {
    const kWrap = c % 2 === 0 ? 1 : 2;
    const baseU = cloudRnd();
    const uShift = ((baseU + kWrap * (globalT / OCEAN_LOOP_PERIOD)) % 1 + 1) % 1;
    const cx = -280 + uShift * (W + 560) - camX * 0.12;
    const cy = horizonY * (0.28 + 0.42 * cloudRnd()) - camY * 0.10;
    const cw = 240 + cloudRnd() * 260;
    const ch = 26 + cloudRnd() * 24;
    const cGrad = linGrad(g, cx, cy - ch, cx, cy + ch, [
      alpha('#7dd3fc', 0.09 + 0.06 * lunarBoost),
      alpha('#0c1b33', 0.55 + 0.2 * storm),
    ]);
    g.fillStyle = cGrad;
    g.beginPath();
    g.ellipse(cx, cy, cw * 0.5, ch * 0.55, 0, 0, TWO_PI);
    g.ellipse(cx - cw * 0.24, cy + 8, cw * 0.32, ch * 0.42, 0, 0, TWO_PI);
    g.ellipse(cx + cw * 0.26, cy + 6, cw * 0.34, ch * 0.44, 0, 0, TWO_PI);
    g.fill();
  }

  // Horizon volumetric sea mist glow
  const mistGrad = linGrad(g, 0, horizonY - 95, 0, horizonY + 55, [
    alpha('#38bdf8', 0),
    alpha('#38bdf8', 0.16 * lunarBoost),
    alpha('#0f2744', 0.85),
  ]);
  g.fillStyle = mistGrad;
  g.fillRect(0, horizonY - 95, W, 150);

  // L2: Deep pelagic water body
  const waterGrad = linGrad(g, 0, horizonY, 0, H, [
    '#0d2847',
    '#081d36',
    '#041122',
    '#020914',
  ]);
  g.fillStyle = waterGrad;
  g.fillRect(0, horizonY, W, H - horizonY);

  // Vertical broken moonlight glitter corridor across water toward camera
  for (let s = 0; s < 26; s++) {
    const tNorm = s / 25;
    const ry = lerp(horizonY + 12, H - 140, Math.pow(tNorm, 1.35));
    const rw = lerp(38, 220, tNorm);
    const sway = Math.sin(loopAngle(globalT, 18, s * 0.7)) * lerp(10, 48, tNorm);
    const shimmer = 0.25 + 0.75 * (0.5 + 0.5 * Math.cos(loopAngle(globalT, 18, s * 1.15)));
    rr(g, moonX - rw * 0.5 + sway - camX * lerp(0.18, 0.55, tNorm), ry, rw, lerp(3.5, 9, tNorm), 4);
    g.fillStyle = alpha(tNorm < 0.4 ? '#e0f2fe' : '#7dd3fc', shimmer * (0.28 - 0.14 * storm) * lunarBoost);
    g.fill();
  }

  // L2/L3: Five sculpted ocean wave bands with gradient bodies, subsurface rim & crest foam
  const bands = [
    { y: horizonY + 26, amp: 8, k: 9, colTop: '#163c66', colBot: '#091f38', rim: 0.28, depth: 0.22 },
    { y: horizonY + 125, amp: 14, k: 9, colTop: '#184775', colBot: '#081b33', rim: 0.36, depth: 0.36 },
    { y: horizonY + 275, amp: 22, k: 18, colTop: '#1b5385', colBot: '#07172b', rim: 0.45, depth: 0.52 },
    { y: horizonY + 490, amp: 32, k: 18, colTop: '#154470', colBot: '#051224', rim: 0.55, depth: 0.72 },
    { y: horizonY + 760, amp: 44, k: 18, colTop: '#0e3257', colBot: '#020914', rim: 0.65, depth: 0.94 },
  ];

  for (let bi = 0; bi < bands.length; bi++) {
    const b = bands[bi];
    const amp = b.amp * swellAmp;
    const phase = loopAngle(globalT, b.k, bi * 1.4);
    const phase2 = loopAngle(globalT, b.k === 18 ? 36 : 18, bi * 2.1);
    const px = -camX * b.depth;
    const py = -camY * (b.depth * 0.5);

    g.save();
    g.beginPath();
    g.moveTo(-60, H + 40);
    g.lineTo(-60, b.y + py);
    for (let x = -60; x <= W + 80; x += 28) {
      const nX = (x - px) * (0.0055 + bi * 0.0014);
      const wy = b.y + py + Math.sin(nX + phase) * amp + Math.cos(nX * 1.9 - phase2) * (amp * 0.36);
      g.lineTo(x, wy);
    }
    g.lineTo(W + 80, H + 40);
    g.closePath();
    g.fillStyle = linGrad(g, 0, b.y + py - amp, 0, b.y + py + 280, [b.colTop, b.colBot]);
    g.fill();

    // Specular crest highlight + intermittent seafoam caps
    g.beginPath();
    for (let x = -60; x <= W + 80; x += 28) {
      const nX = (x - px) * (0.0055 + bi * 0.0014);
      const wy = b.y + py + Math.sin(nX + phase) * amp + Math.cos(nX * 1.9 - phase2) * (amp * 0.36);
      if (x === -60) g.moveTo(x, wy);
      else g.lineTo(x, wy);
    }
    g.strokeStyle = alpha('#7dd3fc', b.rim * (1 - macroBlur * 0.5));
    g.lineWidth = 2.4 + bi * 0.9;
    g.stroke();

    // Seafoam crests & foreground spray beads on outer 3 wave tiers
    if (bi >= 2) {
      for (let f = 0; f < 10; f++) {
        const fxBase = ((f * 137 + bi * 73) % (W + 120)) - 60;
        const nX = (fxBase - px) * (0.0055 + bi * 0.0014);
        const crestSlope = Math.cos(nX + phase);
        if (crestSlope > 0.25) {
          const wy = b.y + py + Math.sin(nX + phase) * amp + Math.cos(nX * 1.9 - phase2) * (amp * 0.36);
          const foamW = 28 + 38 * crestSlope;
          rr(g, fxBase - foamW * 0.5, wy - 3, foamW, 6 + bi, 4);
          g.fillStyle = alpha('#e0f2fe', 0.42 * crestSlope * (1 - macroBlur * 0.4));
          g.fill();
          // Tiny floating spray droplets above crest
          const dLift = Math.abs(Math.sin(loopAngle(globalT, 18, f * 0.9 + bi))) * (10 + bi * 4);
          circle(g, fxBase + 8, wy - 7 - dLift, 2.2 + bi * 0.5, alpha('#bae6fd', 0.58));
        }
      }
    }
    g.restore();
  }

  g.restore();
}

// Utility: compute deterministic periodic vertical swell + slope at any world (x, globalT)
export function oceanSwellAt(x, globalT, amp = 26) {
  const phase = loopAngle(globalT, 18, 0);
  const phase2 = loopAngle(globalT, 36, 1.3);
  const nX = x * 0.0068;
  const yOff = Math.sin(nX + phase) * amp + Math.cos(nX * 1.8 - phase2) * (amp * 0.32);
  const slope = Math.cos(nX + phase) * 0.065;
  return { yOff, slope };
}

// ---------------------------------------------------------------------------
// 2. SURVIVAL LIFEBOAT (Inflatable raft, pontoons, grab-lines, paddle, empty canteen)
// ---------------------------------------------------------------------------
export function drawSurvivalLifeboat(g, x, y, s = 1, globalT = 0, o = {}) {
  const {
    heave = 1.0,
    emptyCanteen = true,
    withPaddle = true,
    topDown = false,
    withPassengerFn = null,
  } = o;

  const wave = oceanSwellAt(x, globalT, 22 * heave);
  const bobY = y + wave.yOff;
  const tilt = wave.slope * heave;

  g.save();
  g.translate(x, bobY);
  g.rotate(tilt);
  g.scale(s, s);

  if (topDown) {
    // Aerial/drone view survival raft floating in dark water
    circle(g, 0, 8, 175, alpha('#020814', 0.55));
    // Soft ripple ring outside hull
    const rip = 0.5 + 0.5 * Math.sin(loopAngle(globalT, 18, 0.4));
    ring(g, 0, 0, 172 + rip * 14, 2.5, alpha('#7dd3fc', 0.25 * (1 - rip * 0.5)));

    // Outer inflated hull pontoon
    rr(g, -155, -88, 310, 176, 84);
    g.fillStyle = linGrad(g, 0, -88, 0, 88, ['#fb923c', '#ea580c', '#9a3412']);
    g.fill();
    g.strokeStyle = alpha('#fde68a', 0.55);
    g.lineWidth = 3;
    g.stroke();

    // Inner deck cavity with wet reflection
    rr(g, -110, -48, 220, 96, 46);
    g.fillStyle = '#0f172a';
    g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 3;
    g.stroke();

    // Ribbed inflatable floorboards
    for (let rx = -75; rx <= 75; rx += 37.5) {
      seg(g, [[rx, -44], [rx, 44]], 2, alpha('#334155', 0.7));
    }
    if (withPassengerFn) withPassengerFn(g);
    g.restore();
    return;
  }

  // Side-3/4 cinematic view of inflated survival raft
  // Water cast shadow & turquoise/slate wet hull reflection underneath
  g.fillStyle = alpha('#020814', 0.62);
  g.beginPath();
  g.ellipse(0, 42, 236, 26, 0, 0, TWO_PI);
  g.fill();

  // Soft waterline foam collar
  const foamPulse = 0.5 + 0.5 * Math.sin(loopAngle(globalT, 18, 0.9));
  g.strokeStyle = alpha('#bae6fd', 0.38 + 0.2 * foamPulse);
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, 32, 226 + foamPulse * 10, 16, 0, 0.05, Math.PI - 0.05);
  g.stroke();

  // Back gunwale wall + interior dark floor (drawn behind passenger)
  rr(g, -206, -42, 412, 66, 30);
  g.fillStyle = linGrad(g, 0, -42, 0, 24, ['#9a3412', '#7c2d12', '#431407']);
  g.fill();
  // Top-right warm key rim along back rim
  seg(g, [[-170, -41], [178, -41]], 2.5, alpha('#fde68a', 0.45));

  // Inner cabin well
  rr(g, -165, -24, 330, 44, 16);
  g.fillStyle = '#0f172a';
  g.fill();

  // Collapsible orange-blade survival paddle stowed diagonally inside raft
  if (withPaddle) {
    g.save();
    g.translate(45, -18);
    g.rotate(-0.14);
    seg(g, [[-120, 0], [115, 0]], 6, '#94a3b8');
    seg(g, [[-120, -1], [115, -1]], 2, '#e2e8f0');
    rr(g, 102, -16, 52, 32, 8);
    g.fillStyle = linGrad(g, 102, -16, 154, 16, ['#fbbf24', '#d97706']);
    g.fill();
    g.restore();
  }

  // Crushed empty silver emergency canteen on the floor
  if (emptyCanteen) {
    g.save();
    g.translate(-86, -6);
    g.rotate(0.28);
    rr(g, -18, -10, 36, 20, 6);
    g.fillStyle = linGrad(g, -18, -10, 18, 10, ['#94a3b8', '#475569', '#1e293b']);
    g.fill();
    circle(g, 20, 0, 4, '#cbd5e1');
    g.restore();
  }

  // Render hero / props seated inside the cockpit well, clipped above the bottom floor so legs tuck behind pontoon!
  if (withPassengerFn) {
    g.save();
    g.beginPath();
    g.rect(-210, -420, 420, 422); // clips anything below y = +2 inside the boat well
    g.clip();
    withPassengerFn(g);
    g.restore();
  }

  // Front inflatable hull pontoon (8-layer gradient, form shadow, seam ribs, specular sheen)
  rr(g, -220, -6, 440, 56, 28);
  g.fillStyle = linGrad(g, 0, -6, 0, 50, ['#fb923c', '#ea580c', '#c2410c', '#7c2d12']);
  g.fill();
  g.strokeStyle = alpha('#0f172a', 0.75);
  g.lineWidth = 2.5;
  g.stroke();

  // Seam baffle grooves + AO creases along the pontoon
  for (const bx of [-135, -45, 45, 135]) {
    g.strokeStyle = alpha('#431407', 0.65);
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(bx, -5);
    g.quadraticCurveTo(bx - 6, 22, bx, 49);
    g.stroke();
    g.strokeStyle = alpha('#fdba74', 0.35);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(bx + 3, -4);
    g.quadraticCurveTo(bx - 3, 22, bx + 3, 47);
    g.stroke();
  }

  // Vinyl specular highlight strip (top-right key)
  rr(g, -165, 1, 330, 8, 4);
  g.fillStyle = alpha('#fef3c7', 0.30);
  g.fill();

  // Braided nylon safety grab-line rope catenary loops
  for (let i = 0; i < 4; i++) {
    const x0 = -175 + i * 112;
    const x1 = x0 + 98;
    const xm = (x0 + x1) * 0.5;
    circle(g, x0, 12, 5.5, '#334155');
    ring(g, x0, 12, 5.5, 1.5, '#cbd5e1');
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(x0, 14);
    g.quadraticCurveTo(xm, 38, x1, 14);
    g.stroke();
  }
  circle(g, -175 + 4 * 112 - 14, 12, 5.5, '#334155');
  ring(g, -175 + 4 * 112 - 14, 12, 5.5, 1.5, '#cbd5e1');

  // High-contrast stencil hazard chevron + hull patch
  rr(g, -28, 12, 56, 22, 5);
  g.fillStyle = '#0f172a';
  g.fill();
  ring(g, 0, 23, 8, 2.2, '#f59e0b');

  g.restore();
}

// ---------------------------------------------------------------------------
// 3. SEAWATER CUP (Steel/glass camp cup, swirling wave meniscus, visible Na+/Cl- crystals)
// ---------------------------------------------------------------------------
export function drawSeawaterCup(g, x, y, s = 1, t = 0, globalT = 0, o = {}) {
  const {
    fill = 0.80,
    showIons = 0.75,
    tremor = 0.0,
    tilt = 0.0,
    rim = '#7ee8ff',
    glowBoost = 1.0,
  } = o;

  const jx = tremor > 0 ? Math.sin(loopAngle(globalT, 72, 0.2)) * 3.5 * tremor : 0;
  const jy = tremor > 0 ? Math.cos(loopAngle(globalT, 90, 1.1)) * 2.5 * tremor : 0;
  const jRot = tremor > 0 ? Math.sin(loopAngle(globalT, 54, 0.7)) * 0.03 * tremor : 0;

  g.save();
  g.translate(x + jx, y + jy);
  g.rotate(tilt + jRot);
  g.scale(s, s);

  const cupW = 128;
  const cupBotW = 94;
  const cupH = 156;
  const halfT = cupW * 0.5;
  const halfB = cupBotW * 0.5;

  // Ambient shadow under base
  g.fillStyle = alpha('#020617', 0.45);
  g.beginPath();
  g.ellipse(0, cupH * 0.5 + 8, halfB * 0.96, 12, 0, 0, TWO_PI);
  g.fill();

  // Rolled brushed-aluminum handle on right side
  g.strokeStyle = linGrad(g, halfT - 8, -42, halfT + 46, 36, ['#e2e8f0', '#64748b', '#334155']);
  g.lineWidth = 11;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(halfT - 8, -36);
  g.bezierCurveTo(halfT + 48, -36, halfT + 48, 42, halfT - 12, 42);
  g.stroke();
  g.strokeStyle = alpha('#ffffff', 0.45);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(halfT + 14, -30);
  g.bezierCurveTo(halfT + 40, -18, halfT + 40, 22, halfT + 10, 35);
  g.stroke();

  // Outer glass/tumbler silhouette clip for refractive seawater interior
  const traceCupBody = () => {
    g.beginPath();
    g.moveTo(-halfT, -cupH * 0.5);
    g.lineTo(halfT, -cupH * 0.5);
    g.lineTo(halfB, cupH * 0.44);
    g.quadraticCurveTo(0, cupH * 0.53, -halfB, cupH * 0.44);
    g.closePath();
  };

  // Back wall fill (frosted dark slate glass)
  traceCupBody();
  g.fillStyle = linGrad(g, -halfT, 0, halfT, 0, [
    alpha('#0f172a', 0.85),
    alpha('#1e293b', 0.72),
    alpha('#334155', 0.88),
  ]);
  g.fill();

  // Clipped liquid ocean water + dissolved sodium/chloride crystal shimmer
  if (fill > 0.04) {
    g.save();
    traceCupBody();
    g.clip();

    const liqTop = lerp(cupH * 0.42, -cupH * 0.34, clamp(fill, 0, 1));
    const slosh = Math.sin(loopAngle(globalT, 18, t * 2.5)) * 7;

    g.beginPath();
    g.moveTo(-halfT - 10, cupH * 0.6);
    g.lineTo(-halfT - 10, liqTop + slosh);
    g.quadraticCurveTo(0, liqTop - slosh * 1.15, halfT + 10, liqTop - slosh);
    g.lineTo(halfT + 10, cupH * 0.6);
    g.closePath();
    g.fillStyle = linGrad(g, 0, liqTop - 15, 0, cupH * 0.5, [
      alpha('#38bdf8', 0.82 * glowBoost),
      '#0284c7',
      '#075985',
      '#082f49',
    ]);
    g.fill();

    // Glowing meniscus ellipse at water top
    g.fillStyle = linGrad(g, -halfT, liqTop, halfT, liqTop, [
      alpha('#7dd3fc', 0.55),
      alpha('#e0f2fe', 0.85),
      alpha('#0ea5e9', 0.65),
    ]);
    g.beginPath();
    g.ellipse(0, liqTop, halfT * 0.92, 11, -tilt * 0.6, 0, TWO_PI);
    g.fill();

    // Swirling salt ions & micro bubbles inside seawater
    if (showIons > 0.05) {
      const ionRnd = rng(7741);
      for (let i = 0; i < 14; i++) {
        const phase = loopAngle(globalT, 18, ionRnd() * TWO_PI);
        const ix = Math.sin(phase) * (halfB * 0.68);
        const iy = lerp(liqTop + 16, cupH * 0.38, ionRnd()) + Math.cos(phase * 2) * 5;
        const isNa = i % 2 === 0;
        const rIon = isNa ? 4.2 : 5.4;
        const col = isNa ? '#f59e0b' : '#7ee8ff';
        circle(g, ix, iy, rIon, alpha(col, showIons * 0.85));
        circle(g, ix - rIon * 0.25, iy - rIon * 0.25, rIon * 0.35, alpha('#ffffff', showIons * 0.7));
      }
    }
    g.restore();
  }

  // Glass rim specular glare + vertical top-right reflection bar
  rr(g, halfT * 0.35, -cupH * 0.42, 14, cupH * 0.78, 7);
  g.fillStyle = alpha('#ffffff', 0.22);
  g.fill();
  rr(g, -halfT * 0.72, -cupH * 0.42, 6, cupH * 0.72, 3);
  g.fillStyle = alpha('#7dd3fc', 0.14);
  g.fill();

  // Cold exterior condensation droplets
  for (const [dx, dy, dr] of [[-26, -8, 2.5], [18, 22, 3.0], [-14, 44, 2.2], [32, -22, 2.4]]) {
    circle(g, dx, dy, dr, alpha('#e0f2fe', 0.45));
  }

  // Cup perimeter rim & top rolled aluminum lip
  traceCupBody();
  g.strokeStyle = alpha(rim, 0.78);
  g.lineWidth = 3.2;
  g.stroke();

  g.fillStyle = linGrad(g, -halfT, -cupH * 0.5, halfT, -cupH * 0.5, ['#64748b', '#e2e8f0', '#94a3b8']);
  g.beginPath();
  g.ellipse(0, -cupH * 0.5, halfT, 12, 0, 0, TWO_PI);
  g.fill();
  g.fillStyle = '#071326';
  g.beginPath();
  g.ellipse(0, -cupH * 0.5 + 1, halfT - 5, 8.5, 0, 0, TWO_PI);
  g.fill();

  g.restore();
}

// ---------------------------------------------------------------------------
// 4. CELLULAR OSMOSIS & CRENATION (Hypertonic plasma Na+/Cl- pulling H2O out)
// ---------------------------------------------------------------------------
export function drawCellularOsmosis(g, cx, cy, s = 1, lt = 0, globalT = 0, o = {}) {
  const {
    crenation = 0.0, // 0 = healthy smooth biconcave -> 1 = shriveled spiked red cell
    ionDensity = 1.0,
    waterEfflux = 1.0,
    showChamber = true,
  } = o;

  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  if (showChamber) {
    // Sleek dark microscopic lens chamber (zero AI-slop thick boxes)
    const cg = radGrad(g, 0, 0, 20, 340, ['#122645', '#0b182e', '#050b16']);
    circle(g, 0, 0, 330, cg);
    ring(g, 0, 0, 330, 3.0, alpha('#38bdf8', 0.45));
    ring(g, 0, 0, 314, 1.2, alpha('#7ee8ff', 0.18));
  }

  // Helper: draw 1 micro-detailed red blood cell with crenation deformation
  const drawRBC = (rx, ry, rad, rot, shriv) => {
    g.save();
    g.translate(rx, ry);
    g.rotate(rot);

    const spikes = 14;
    const shrink = 1 - 0.28 * shriv;
    const spkAmp = shriv * rad * 0.17;

    g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TWO_PI;
      const rWave = Math.cos(a * spikes) * spkAmp + Math.sin(a * 5 + 1.2) * (spkAmp * 0.25);
      const r = rad * shrink + rWave;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.86;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();

    const cellGrad = g.createRadialGradient(-rad * 0.25, -rad * 0.25, rad * 0.1, 0, 0, rad);
    cellGrad.addColorStop(0, mix('#f87171', '#fca5a5', 0.35));
    cellGrad.addColorStop(0.55, mix('#dc2626', '#b91c1c', shriv));
    cellGrad.addColorStop(1, mix('#7f1d1d', '#450a0a', shriv));
    g.fillStyle = cellGrad;
    g.fill();
    g.strokeStyle = alpha(mix('#fca5a5', '#fb923c', shriv), 0.72);
    g.lineWidth = 2.6;
    g.stroke();

    // Inner biconcave dimple AO (pinches darker/wrinkled when dehydrated)
    const dimpR = rad * 0.44 * shrink;
    const dimpGrad = radGrad(g, 0, 0, 2, dimpR, [
      alpha('#450a0a', 0.78 + 0.18 * shriv),
      alpha('#991b1b', 0.35),
      alpha('#dc2626', 0),
    ]);
    g.fillStyle = dimpGrad;
    g.beginPath();
    g.ellipse(0, 0, dimpR, dimpR * 0.78, 0, 0, TWO_PI);
    g.fill();

    // Membrane rim specular arc
    g.strokeStyle = alpha('#fee2e2', 0.42 * (1 - 0.4 * shriv));
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(0, 0, rad * shrink * 0.78, -Math.PI * 0.85, -Math.PI * 0.35);
    g.stroke();

    g.restore();
  };

  // Secondary background flanking RBCs + Hero Center RBC
  drawRBC(-155, -92, 66, -0.35, clamp(crenation * 1.1, 0, 1));
  drawRBC(158, 95, 62, 0.42, clamp(crenation * 1.05, 0, 1));
  drawRBC(0, 0, 118, Math.sin(lt * 1.4) * 0.05, clamp(crenation, 0, 1));

  // Animated H2O efflux molecules & osmotic directional flow arrows leaving center cell
  if (waterEfflux > 0.05) {
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * TWO_PI + 0.32;
      const pFlow = ((lt * 0.95 + a * 0.17) % 1 + 1) % 1;
      const rStart = 104;
      const rEnd = 248;
      const rCur = lerp(rStart, rEnd, ease.out(pFlow));
      const mx = Math.cos(ang) * rCur;
      const my = Math.sin(ang) * rCur;
      const fade = Math.sin(pFlow * Math.PI) * waterEfflux;

      // Directional efflux chevron trail
      const ax0 = Math.cos(ang) * (rCur - 42);
      const ay0 = Math.sin(ang) * (rCur - 42);
      seg(g, [[ax0, ay0], [mx, my]], 3.6, alpha('#38bdf8', fade * 0.85));
      drawMolecularSphere(g, mx, my, 15, '#0ea5e9', 'H2O', '#ffffff');
    }
  }

  // Hypertonic extracellular Na+ (amber, smaller 102pm radius) & Cl- (cyan, larger 181pm radius)
  if (ionDensity > 0.05) {
    const rndIon = rng(5521);
    const count = Math.round(18 * ionDensity);
    for (let i = 0; i < count; i++) {
      const baseA = (i / count) * TWO_PI + rndIon() * 0.4;
      const baseR = 175 + rndIon() * 110;
      const jitter = Math.sin(loopAngle(globalT, 36, i * 1.3)) * 10;
      const ix = Math.cos(baseA + Math.sin(lt + i) * 0.08) * (baseR + jitter);
      const iy = Math.sin(baseA + Math.cos(lt + i) * 0.08) * (baseR + jitter);
      const isNa = i % 2 === 0;
      if (isNa) {
        drawMolecularSphere(g, ix, iy, 13, '#f59e0b', 'Na+', '#1e1b4b');
      } else {
        drawMolecularSphere(g, ix, iy, 17, '#38bdf8', 'Cl-', '#082f49');
      }
    }
  }

  g.restore();
}

// ---------------------------------------------------------------------------
// 5. DEHYDRATION & FLUID BALANCE HUD (Zero-slop glass telemetry meters, >=30px 9:16 labels)
// ---------------------------------------------------------------------------
export function drawDehydrationHUD(g, mode = 'fluid_balance', cx = 540, cy = 920, s = 1, lt = 0, o = {}) {
  const { progress = 1.0 } = o;
  const p = ease.out(clamp(progress, 0, 1));

  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  // Clean dark glass container (subtle 1.5px border, zero loud banner boxes)
  rr(g, -430, -230, 860, 460, 28);
  g.fillStyle = alpha('#071226', 0.86);
  g.fill();
  g.strokeStyle = alpha('#38bdf8', 0.35);
  g.lineWidth = 2.0;
  g.stroke();

  if (mode === 'fluid_balance') {
    // Left beaker: 1.0 L SEAWATER IN
    const inFill = clamp(p * 1.3, 0, 1);
    const bW = 148, bH = 210;
    const lx = -245, by = 60;

    rr(g, lx - bW * 0.5, by - bH, bW, bH, 16);
    g.fillStyle = '#0b182e';
    g.fill();
    if (inFill > 0.02) {
      const fh = bH * 0.62 * inFill;
      rr(g, lx - bW * 0.5 + 4, by - fh - 4, bW - 8, fh, 12);
      g.fillStyle = linGrad(g, lx, by - fh, lx, by, ['#38bdf8', '#0369a1']);
      g.fill();
    }
    rr(g, lx - bW * 0.5, by - bH, bW, bH, 16);
    g.strokeStyle = '#7dd3fc';
    g.lineWidth = 3;
    g.stroke();

    text(g, '1.0 L IN', lx, by - bH - 36, { size: 34, font: FONTS.ui, weight: 900, color: '#7dd3fc', isTitle: false });
    text(g, '35 g SALT', lx, by + 38, { size: 30, font: FONTS.ui, weight: 800, color: '#f59e0b', isTitle: false });

    // Center arrow flow
    seg(g, [[-110, -45], [-40, -45]], 5, alpha('#94a3b8', 0.85));
    poly(g, [[-44, -58], [-20, -45], [-44, -32]], '#94a3b8');

    // Right beaker: 1.5 L URINE OUT (taller fill -> visible net drain)
    const outFill = clamp((p - 0.15) / 0.85, 0, 1);
    const rx = 60;
    rr(g, rx - bW * 0.5, by - bH, bW, bH, 16);
    g.fillStyle = '#0b182e';
    g.fill();
    if (outFill > 0.02) {
      const fh = bH * 0.92 * outFill;
      rr(g, rx - bW * 0.5 + 4, by - fh - 4, bW - 8, fh, 12);
      g.fillStyle = linGrad(g, rx, by - fh, rx, by, ['#fbbf24', '#ea580c', '#dc2626']);
      g.fill();
    }
    rr(g, rx - bW * 0.5, by - bH, bW, bH, 16);
    g.strokeStyle = '#fb923c';
    g.lineWidth = 3;
    g.stroke();

    text(g, '1.5 L OUT', rx, by - bH - 36, { size: 34, font: FONTS.ui, weight: 900, color: '#fb923c', isTitle: false });
    text(g, '~1,200 mOsm/L', rx, by + 38, { size: 30, font: FONTS.ui, weight: 800, color: '#94a3b8', isTitle: false });

    // Rightmost Deficit Gauge
    const nx = 285;
    text(g, 'NET LOSS', nx, -84, { size: 30, font: FONTS.ui, weight: 800, color: '#94a3b8', isTitle: false });
    const lossVal = Math.round(500 * outFill);
    text(g, `-${lossVal} mL`, nx, -20, { size: 54, font: FONTS.title, weight: 900, color: '#ef4444', isTitle: false });
    // Mini vertical drain meter
    rr(g, nx - 18, 22, 36, 98, 12);
    g.fillStyle = '#1e293b';
    g.fill();
    const drainH = 90 * (1 - 0.72 * outFill);
    rr(g, nx - 14, 116 - drainH, 28, drainH, 9);
    g.fillStyle = outFill > 0.5 ? '#ef4444' : '#38bdf8';
    g.fill();
  } else {
    // mode === 'survival_clock' (DRY 3-7 DAYS vs SEAWATER 2-3 DAYS)
    text(g, 'SURVIVAL WINDOW', 0, -162, { size: 32, font: FONTS.ui, weight: 900, color: '#cbd5e1', isTitle: false });

    // Bar 1: No Water (3-7 Days)
    const barX = -345, barW = 445;
    text(g, 'NO WATER', barX, -76, { size: 32, font: FONTS.ui, weight: 800, color: '#e2e8f0', align: 'left', isTitle: false });
    rr(g, barX, -44, barW, 42, 14);
    g.fillStyle = '#1e293b';
    g.fill();
    rr(g, barX, -44, Math.max(24, barW * 0.90 * p), 42, 14);
    g.fillStyle = linGrad(g, barX, 0, barX + barW, 0, ['#22c55e', '#16a34a']);
    g.fill();
    text(g, '3–7 DAYS', barX + barW + 32, -23, { size: 34, font: FONTS.ui, weight: 900, color: '#4ade80', align: 'left', isTitle: false });

    // Bar 2: Seawater (2-3 Days)
    text(g, 'SEAWATER', barX, 66, { size: 32, font: FONTS.ui, weight: 800, color: '#fca5a5', align: 'left', isTitle: false });
    rr(g, barX, 98, barW, 42, 14);
    g.fillStyle = '#1e293b';
    g.fill();
    rr(g, barX, 98, Math.max(24, barW * 0.40 * p), 42, 14);
    g.fillStyle = linGrad(g, barX, 0, barX + barW * 0.4, 0, ['#f97316', '#ef4444']);
    g.fill();
    text(g, '2–3 DAYS', barX + barW + 32, 119, { size: 34, font: FONTS.ui, weight: 900, color: '#ef4444', align: 'left', isTitle: false });
  }

  g.restore();
}
