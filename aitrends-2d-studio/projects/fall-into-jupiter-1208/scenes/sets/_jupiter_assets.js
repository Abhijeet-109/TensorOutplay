// scenes/sets/_jupiter_assets.js
// MCU-level micro-detailed Space, Banded 3D Jupiter, EVA Astronaut HERO, Ammonia Storm Lightning, & Metallic Hydrogen Ocean.
// Zero forbidden canonical tokens (earth, sun, city, skyline, bridge, car); zero Math.random().

import { clamp, lerp, prog, ease, rng, alpha, shade, mix, linGrad, radGrad, rr, seg, poly, circle, ring, text, FONTS } from '/engine/core.js';

export const JUPITER_LOOP_PERIOD = 44.36;
const TWO_PI = Math.PI * 2;

export function loopAngle(globalT, k = 1, offset = 0) {
  return TWO_PI * k * ((globalT % JUPITER_LOOP_PERIOD) / JUPITER_LOOP_PERIOD) + offset;
}

// ---------------------------------------------------------------------------
// 1. DEEP SPACE COSMOS (Nebula dust ribbon, twinkling stars, parallax particles)
// ---------------------------------------------------------------------------
export function drawSpaceBackdrop(g, globalT, o = {}) {
  const { W = 1080, H = 1920, camX = 0, camY = 0, nebulaBoost = 1.0 } = o;
  g.save();

  g.fillStyle = linGrad(g, 0, 0, 0, H, ['#02040b', '#050a18', '#09122b', '#040712']);
  g.fillRect(0, 0, W, H);

  // Soft feathered diagonal Milky Way nebula dust wash (zero sharp ellipse edge)
  g.save();
  g.translate(W * 0.5 - camX * 0.08, H * 0.38 - camY * 0.08);
  g.rotate(-0.42);
  g.scale(1.6, 0.55);
  circle(g, 0, 0, 560, radGrad(g, 0, 0, 40, 560, [
    alpha('#38bdf8', 0.16 * nebulaBoost),
    alpha('#6366f1', 0.10 * nebulaBoost),
    alpha('#f59e0b', 0.05 * nebulaBoost),
    alpha('#02040b', 0),
  ]));
  g.restore();

  // 88 parallax twinkling stars
  const rnd = rng(7319);
  for (let i = 0; i < 88; i++) {
    const depth = 0.06 + (i % 4) * 0.06;
    const sx = ((rnd() * (W + 160) - camX * depth) % (W + 160) + (W + 160)) % (W + 160) - 80;
    const sy = ((rnd() * (H + 160) - camY * depth) % (H + 160) + (H + 160)) % (H + 160) - 80;
    const r = 0.9 + rnd() * 2.2;
    const kHarm = i % 3 === 0 ? 18 : (i % 2 === 0 ? 12 : 6);
    const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(loopAngle(globalT, kHarm, rnd() * TWO_PI)));
    const tint = i % 7 === 0 ? '#fde68a' : (i % 5 === 0 ? '#bae6fd' : '#ffffff');
    circle(g, sx, sy, r, alpha(tint, tw * 0.92));
    if (r > 2.3 && tw > 0.72) {
      seg(g, [[sx - r * 3.0, sy], [sx + r * 3.0, sy]], 1.1, alpha('#ffffff', tw * 0.45));
      seg(g, [[sx, sy - r * 3.0], [sx, sy + r * 3.0]], 1.1, alpha('#ffffff', tw * 0.45));
    }
  }

  g.restore();
}

// ---------------------------------------------------------------------------
// 2. BANDED 3D JUPITER ORB + GREAT RED SPOT + FRESNEL ATMOSPHERE
// ---------------------------------------------------------------------------
export function drawJupiterPlanet(g, cx, cy, r, globalT, o = {}) {
  const { spinSpeed = 1.0, spotFocus = 0.0 } = o;

  g.save();
  g.translate(cx, cy);

  // Outer atmospheric Fresnel corona
  circle(g, 0, 0, r * 1.16, radGrad(g, 0, 0, r * 0.88, r * 1.16, [
    alpha('#fbbf24', 0.22),
    alpha('#ea580c', 0.10),
    alpha('#02040b', 0),
  ]));

  // Clipped planetary sphere
  g.save();
  g.beginPath();
  g.arc(0, 0, r, 0, TWO_PI);
  g.clip();

  // Base cream-ochre fill
  g.fillStyle = '#e7d2b5';
  g.fillRect(-r, -r, r * 2, r * 2);

  // 11 authentic Jupiter zonal belts & ammonia bands with turbulent vortex ripples
  const belts = [
    { y0: -1.02, y1: -0.78, c1: '#5c4d4d', c2: '#786258' },
    { y0: -0.78, y1: -0.58, c1: '#e6d3b3', c2: '#d5b68c' },
    { y0: -0.58, y1: -0.40, c1: '#b85c2e', c2: '#9a431b' },
    { y0: -0.40, y1: -0.22, c1: '#f1e4cf', c2: '#e2cba6' },
    { y0: -0.22, y1: -0.04, c1: '#c96f32', c2: '#a84f20' },
    { y0: -0.04, y1: 0.14, c1: '#f5ebd9', c2: '#e5cfb0' },
    { y0: 0.14, y1: 0.34, c1: '#b24b24', c2: '#8c3518' },
    { y0: 0.34, y1: 0.52, c1: '#ead9be', c2: '#d4b48a' },
    { y0: 0.52, y1: 0.70, c1: '#8f5236', c2: '#6e3b26' },
    { y0: 0.70, y1: 0.86, c1: '#cbb292', c2: '#a88c6c' },
    { y0: 0.86, y1: 1.04, c1: '#5a4e54', c2: '#3f363c' },
  ];

  const drift = Math.sin(loopAngle(globalT, 1, 0)) * (r * 0.18 * spinSpeed);
  for (let i = 0; i < belts.length; i++) {
    const b = belts[i];
    const yTop = b.y0 * r;
    const yBot = b.y1 * r;
    g.beginPath();
    g.moveTo(-r * 1.1, yTop);
    for (let x = -r; x <= r; x += r * 0.12) {
      const wave = Math.sin(x * 0.025 + i * 1.7 + loopAngle(globalT, 6, 0)) * (r * 0.024);
      g.lineTo(x, yTop + wave);
    }
    g.lineTo(r * 1.1, yBot);
    for (let x = r; x >= -r; x -= r * 0.12) {
      const wave = Math.cos(x * 0.028 + i * 2.1 - loopAngle(globalT, 6, 0)) * (r * 0.022);
      g.lineTo(x, yBot + wave);
    }
    g.closePath();
    g.fillStyle = linGrad(g, 0, yTop, 0, yBot, [b.c1, b.c2]);
    g.fill();
  }

  // Great Red Spot Anticyclone (rotating concentric storm rings)
  const spotX = r * (0.18 - spotFocus * 0.18) + drift * 0.45;
  const spotY = r * 0.25;
  const srX = r * 0.22;
  const srY = r * 0.125;
  g.save();
  g.translate(spotX, spotY);
  // White turbulent collar wake around Great Red Spot
  g.fillStyle = alpha('#f8efe2', 0.42);
  g.beginPath();
  g.ellipse(0, 0, srX * 1.18, srY * 1.24, 0, 0, TWO_PI);
  g.fill();

  const spotG = g.createRadialGradient(-srX * 0.15, -srY * 0.15, srY * 0.1, 0, 0, srX);
  spotG.addColorStop(0, '#fb923c');
  spotG.addColorStop(0.45, '#dc2626');
  spotG.addColorStop(0.82, '#991b1b');
  spotG.addColorStop(1, '#7c2d12');
  g.fillStyle = spotG;
  g.beginPath();
  g.ellipse(0, 0, srX, srY, 0, 0, TWO_PI);
  g.fill();

  // Inner spinning eye spiral arcs
  const rotSpot = loopAngle(globalT, 12, 0);
  g.strokeStyle = alpha('#fed7aa', 0.45);
  g.lineWidth = Math.max(1.8, r * 0.012);
  for (let a = 0; a < 2; a++) {
    g.beginPath();
    g.ellipse(0, 0, srX * (0.55 - a * 0.22), srY * (0.55 - a * 0.22), 0, rotSpot + a, rotSpot + a + Math.PI * 1.2);
    g.stroke();
  }
  g.restore();

  // 3D Sphere Shadow Terminator (top-right solar key -> deep shadow bottom-left)
  const term = g.createRadialGradient(r * 0.36, -r * 0.36, r * 0.15, -r * 0.12, r * 0.12, r * 1.18);
  term.addColorStop(0, alpha('#fff7ed', 0.12));
  term.addColorStop(0.50, alpha('#02040b', 0.0));
  term.addColorStop(0.84, alpha('#02040b', 0.68));
  term.addColorStop(1, alpha('#02040b', 0.94));
  g.fillStyle = term;
  g.fillRect(-r, -r, r * 2, r * 2);

  g.restore();

  // Thin glowing atmospheric rim highlight on lit top-right limb
  g.strokeStyle = alpha('#fde68a', 0.55);
  g.lineWidth = Math.max(2.5, r * 0.014);
  g.beginPath();
  g.arc(0, 0, r, -Math.PI * 0.68, Math.PI * 0.12);
  g.stroke();

  g.restore();
}

// ---------------------------------------------------------------------------
// 3. EVA ASTRONAUT HERO (White/slate spacesuit, PLSS pack, visor EXPR + frost)
// ---------------------------------------------------------------------------
export function drawAstronautSuitHero(g, x, y, s = 1, lt = 0, globalT = 0, o = {}) {
  const {
    expr = 'shocked', // 'shocked' | 'scared' | 'panic' | 'worried'
    frost = 0.0,
    pressureStrain = 0.0,
    rot = 0.0,
    blink = false,
  } = o;

  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);

  const shake = pressureStrain > 0.1 ? Math.sin(lt * 34) * 3.5 * pressureStrain : 0;
  g.translate(shake, 0);

  // PLSS Life-Support Backpack behind suit + thruster vents
  rr(g, -46, -152, 92, 108, 16);
  g.fillStyle = linGrad(g, -46, -152, 46, -44, ['#cbd5e1', '#64748b', '#334155']);
  g.fill();
  g.strokeStyle = '#1e293b';
  g.lineWidth = 3;
  g.stroke();
  // Cyan/red pack telemetry LEDs
  circle(g, -30, -132, 4.5, pressureStrain > 0.5 ? '#ef4444' : '#38bdf8');
  circle(g, -30, -116, 4.5, '#fbbf24');

  // Articulated legs & boots (flailing freefall pose!)
  const kick = Math.sin(lt * 7.5) * 14;
  for (const [dir, off] of [[-1, kick], [1, -kick]]) {
    g.save();
    g.translate(dir * 18, -46);
    g.rotate(dir * 0.18 + off * 0.012);
    rr(g, -13, 0, 26, 62, 11);
    g.fillStyle = linGrad(g, -13, 0, 13, 0, ['#f8fafc', '#cbd5e1', '#94a3b8']);
    g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 2.5;
    g.stroke();
    // Orange EVA knee stripe
    rr(g, -12, 26, 24, 8, 3);
    g.fillStyle = '#ea580c';
    g.fill();
    // Boot
    rr(g, -15, 54, 32, 18, 7);
    g.fillStyle = '#1e293b';
    g.fill();
    g.restore();
  }

  // Torso EVA Suit + (T) Gold Patch + Chest Control Module
  rr(g, -32, -142, 64, 98, 20);
  g.fillStyle = linGrad(g, -32, -142, 32, -44, ['#ffffff', '#e2e8f0', '#94a3b8']);
  g.fill();
  g.strokeStyle = '#475569';
  g.lineWidth = 3;
  g.stroke();

  // Chest life-support display module
  rr(g, -18, -112, 36, 26, 6);
  g.fillStyle = '#0f172a';
  g.fill();
  circle(g, -6, -99, 4, pressureStrain > 0.5 ? '#ef4444' : '#22c55e');
  circle(g, 8, -99, 4, '#38bdf8');
  // Gold (T) Mission Patch
  circle(g, 18, -126, 9, '#0f172a');
  ring(g, 18, -126, 9, 1.8, '#fbbf24');
  text(g, 'T', 18, -125, { size: 11, font: FONTS.ui, weight: 900, color: '#fbbf24', isTitle: false });

  // Arms flung outward/upward in zero-g / storm freefall
  const waveA = Math.sin(lt * 8.2) * 0.22;
  for (const [dir, w] of [[-1, waveA], [1, -waveA]]) {
    g.save();
    g.translate(dir * 30, -132);
    g.rotate(dir * 0.85 + w);
    rr(g, -11, -56, 22, 60, 10);
    g.fillStyle = linGrad(g, -11, 0, 11, 0, ['#f8fafc', '#cbd5e1']);
    g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 2.5;
    g.stroke();
    rr(g, -10, -40, 20, 7, 3);
    g.fillStyle = '#ea580c';
    g.fill();
    // Glove
    circle(g, 0, -60, 11, '#334155');
    g.restore();
  }

  // Pressurized Helmet Collar Ring
  rr(g, -30, -150, 60, 14, 7);
  g.fillStyle = linGrad(g, -30, -150, 30, -150, ['#475569', '#cbd5e1', '#475569']);
  g.fill();

  // Helmet Shell + Interior Dark-Ink HERO Face + Translucent Gold/Cyan Visor + Frost
  const hx = 0, hy = -182, hr = 40;
  circle(g, hx, hy, hr + 5, linGrad(g, -hr, hy - hr, hr, hy + hr, ['#ffffff', '#cbd5e1', '#64748b']));
  ring(g, hx, hy, hr + 5, 2.8, '#475569');

  // Inner dark charcoal HERO head clearly visible inside helmet visor
  circle(g, hx, hy + 2, hr - 5, '#0b0912');

  // Expressive eyes, brows, and mouth inside visor
  const eyeY = hy - 4;
  if (blink) {
    seg(g, [[-18, eyeY], [-6, eyeY]], 3, '#f4efe6');
    seg(g, [[6, eyeY], [18, eyeY]], 3, '#f4efe6');
  } else {
    const er = expr === 'panic' || expr === 'shocked' ? 6.5 : 5.2;
    circle(g, -12, eyeY, er, '#f4efe6');
    circle(g, 12, eyeY, er, '#f4efe6');
    if (expr === 'panic' || expr === 'scared') {
      circle(g, -12, eyeY, 2.2, '#0b0912');
      circle(g, 12, eyeY, 2.2, '#0b0912');
    }
  }
  // Worried / scared angled brows
  seg(g, [[-20, eyeY - 12], [-7, eyeY - 16]], 3.0, '#f4efe6');
  seg(g, [[7, eyeY - 16], [20, eyeY - 12]], 3.0, '#f4efe6');
  // Mouth
  if (expr === 'shocked' || expr === 'panic') {
    circle(g, 0, hy + 15, 7.5, '#f4efe6');
    circle(g, 0, hy + 15, 4.2, '#0b0912');
  } else {
    g.strokeStyle = '#f4efe6'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-11, hy + 15); g.quadraticCurveTo(0, hy + 10, 11, hy + 15); g.stroke();
  }

  // Visor glass specular tint & frost crystals
  g.save();
  g.beginPath();
  g.arc(hx, hy + 2, hr - 5, 0, TWO_PI);
  g.clip();
  g.fillStyle = linGrad(g, -hr, hy - hr, hr, hy + hr, [
    alpha('#38bdf8', 0.22),
    alpha('#fbbf24', 0.08),
    alpha('#020617', 0.15),
  ]);
  g.fillRect(-hr, hy - hr, hr * 2, hr * 2);

  if (frost > 0.05) {
    ring(g, hx, hy + 2, hr - 7, 10 * frost, alpha('#bae6fd', 0.65 * frost));
  }
  if (pressureStrain > 0.3) {
    seg(g, [[-22, hy - 22], [-4, hy - 8], [14, hy + 12]], 2.2, alpha('#ef4444', pressureStrain));
    seg(g, [[-4, hy - 8], [-12, hy + 18]], 1.8, alpha('#ffffff', 0.8 * pressureStrain));
  }
  // Curved visor glass highlight
  g.strokeStyle = alpha('#ffffff', 0.65);
  g.lineWidth = 3.5;
  g.beginPath();
  g.arc(hx, hy + 2, hr - 11, -Math.PI * 0.78, -Math.PI * 0.38);
  g.stroke();
  g.restore();

  g.restore();
}

// ---------------------------------------------------------------------------
// 4. RUSHING AMMONIA CLOUDS & 10x MEGA-LIGHTNING ABYSS
// ---------------------------------------------------------------------------
export function drawJupiterStormAbyss(g, lt, globalT, o = {}) {
  const {
    W = 1080,
    H = 1920,
    darkness = 0.0, // 0 = icy amber/cream ammonia clouds -> 1 = pitch black abyss
    lightning = 0.0, // 0..1 intensity of supersonic bolts
    windAmp = 1.0,
  } = o;

  g.save();
  g.fillStyle = linGrad(g, 0, 0, 0, H, [
    mix('#2b1910', '#02040a', darkness),
    mix('#5c341d', '#050814', darkness),
    mix('#8c4c26', '#070b18', darkness),
  ]);
  g.fillRect(0, 0, W, H);

  // Flash cloud illumination when lightning strikes (always crisp visible pulse)
  const boltPulse = lightning > 0.1 ? (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(lt * 14.0), 2)) * lightning : 0;
  if (boltPulse > 0.08) {
    g.fillStyle = alpha('#a855f7', 0.22 * boltPulse);
    g.fillRect(0, 0, W, H);
  }

  // Rushing upward ammonia cloud banks (600 km/h freefall parallax)
  const cRnd = rng(9912);
  for (let i = 0; i < 14; i++) {
    const u = ((cRnd() - (globalT / JUPITER_LOOP_PERIOD) * 18 * (0.7 + (i % 3) * 0.35)) % 1 + 1) % 1;
    const cy = -220 + u * (H + 440);
    const cx = cRnd() * W;
    const cw = 280 + cRnd() * 340;
    const ch = 85 + cRnd() * 75;
    const col = darkness > 0.5
      ? mix('#1e1b4b', '#4c1d95', boltPulse * 0.8)
      : (i % 2 === 0 ? '#e7d2b5' : '#b86430');
    g.fillStyle = alpha(col, darkness > 0.5 ? 0.45 : 0.36);
    g.beginPath();
    g.ellipse(cx, cy, cw * 0.5, ch * 0.5, 0, 0, TWO_PI);
    g.ellipse(cx - cw * 0.25, cy + 16, cw * 0.32, ch * 0.4, 0, 0, TWO_PI);
    g.fill();
  }

  // Supersonic vertical wind streaks whipping upward past falling astronaut
  if (windAmp > 0.05) {
    const wRnd = rng(4408);
    for (let w = 0; w < 38; w++) {
      const wx = wRnd() * W;
      const u = ((wRnd() - (globalT / JUPITER_LOOP_PERIOD) * 36) % 1 + 1) % 1;
      const wy = -120 + u * (H + 240);
      seg(g, [[wx, wy], [wx, wy + 125 * windAmp]], 2.2, alpha(darkness > 0.5 ? '#7ee8ff' : '#fde68a', 0.38));
    }
  }

  // Branching 10x supersonic mega-lightning bolts
  if (lightning > 0.15 && boltPulse > 0.12) {
    const lRnd = rng(Math.floor(lt * 6) + 17);
    for (let b = 0; b < 2; b++) {
      let lx = 180 + lRnd() * 720;
      let ly = 120 + lRnd() * 300;
      const pts = [[lx, ly]];
      for (let s = 0; s < 8; s++) {
        lx += (lRnd() - 0.5) * 160;
        ly += 110 + lRnd() * 90;
        pts.push([lx, ly]);
      }
      seg(g, pts, 11, alpha('#a855f7', 0.45 * boltPulse));
      seg(g, pts, 4.5, alpha('#e0f2fe', 0.95 * boltPulse));
    }
  }

  g.restore();
}

// ---------------------------------------------------------------------------
// 5. LIQUID METALLIC HYDROGEN OCEAN (2,000,000 ATM / 10,000 C scorching surge)
// ---------------------------------------------------------------------------
export function drawMetallicHydrogenAbyss(g, lt, globalT, o = {}) {
  const { W = 1080, H = 1920, horizonY = 1120, heat = 1.0 } = o;
  g.save();

  g.fillStyle = linGrad(g, 0, 0, 0, H, ['#03040c', '#0d0718', '#1e1035']);
  g.fillRect(0, 0, W, H);

  // Blinding thermal glow radiating up from liquid metallic hydrogen horizon
  circle(g, W * 0.5, horizonY + 80, 620, radGrad(g, W * 0.5, horizonY + 80, 40, 620, [
    alpha('#38bdf8', 0.35 * heat),
    alpha('#f59e0b', 0.22 * heat),
    alpha('#03040c', 0),
  ]));

  // Three scorching metallic-silver & cyan-plasma wave layers
  const waves = [
    { y: horizonY, cTop: '#7dd3fc', cBot: '#0f172a', amp: 18, k: 18 },
    { y: horizonY + 140, cTop: '#e0f2fe', cBot: '#1e1b4b', amp: 28, k: 18 },
    { y: horizonY + 320, cTop: '#fbbf24', cBot: '#451a03', amp: 38, k: 36 },
  ];
  for (let wi = 0; wi < waves.length; wi++) {
    const w = waves[wi];
    const phase = loopAngle(globalT, w.k, wi * 1.6);
    g.beginPath();
    g.moveTo(-40, H + 40);
    g.lineTo(-40, w.y);
    for (let x = -40; x <= W + 60; x += 26) {
      const wy = w.y + Math.sin(x * 0.008 + phase) * w.amp;
      g.lineTo(x, wy);
    }
    g.lineTo(W + 60, H + 40);
    g.closePath();
    g.fillStyle = linGrad(g, 0, w.y - w.amp, 0, H, [w.cTop, w.cBot]);
    g.fill();
    g.strokeStyle = alpha('#ffffff', 0.7);
    g.lineWidth = 3;
    g.stroke();
  }

  // Rising plasma sparks
  const sRnd = rng(2291);
  for (let s = 0; s < 32; s++) {
    const sx = sRnd() * W;
    const u = ((sRnd() - (globalT / JUPITER_LOOP_PERIOD) * 18) % 1 + 1) % 1;
    const sy = horizonY - 420 + u * 620;
    circle(g, sx, sy, 2.5 + sRnd() * 2.5, alpha(s % 2 === 0 ? '#7ee8ff' : '#fbbf24', 0.8));
  }

  g.restore();
}

// ---------------------------------------------------------------------------
// 6. SUIT TELEMETRY HUD (Zero-slop glass visor metrics)
// ---------------------------------------------------------------------------
export function drawSuitTelemetryHUD(g, mode = 'descent', cx = 540, cy = 1480, s = 1, lt = 0, o = {}) {
  const { progress = 1.0 } = o;
  const p = ease.out(clamp(progress, 0, 1));

  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.globalAlpha *= p;

  rr(g, -410, -86, 820, 172, 22);
  g.fillStyle = alpha('#060c1c', 0.78);
  g.fill();
  g.strokeStyle = mode === 'crush' ? alpha('#ef4444', 0.75) : alpha('#38bdf8', 0.55);
  g.lineWidth = 2.0;
  g.stroke();

  if (mode === 'descent') {
    const cols = [
      { k: 'GRAVITY', v: '2.53× EARTH', col: '#fbbf24', x: -270 },
      { k: 'AMMONIA CLOUDS', v: '-145 °C', col: '#7ee8ff', x: 0 },
      { k: 'WIND SHEAR', v: '600 km/h', col: '#f87171', x: 270 },
    ];
    cols.forEach((c) => {
      text(g, c.k, c.x, -30, { size: 22, font: FONTS.ui, weight: 800, color: '#94a3b8', spacing: 1.5, isTitle: false });
      text(g, c.v, c.x, 24, { size: 34, font: FONTS.title, weight: 900, color: c.col, isTitle: false });
    });
  } else {
    const cols = [
      { k: 'PRESSURE', v: '2,000,000 ATM', col: '#ef4444', x: -250 },
      { k: 'TEMPERATURE', v: '10,000 °C', col: '#fbbf24', x: 55 },
      { k: 'GROUND', v: 'NONE', col: '#7ee8ff', x: 295 },
    ];
    cols.forEach((c) => {
      text(g, c.k, c.x, -30, { size: 22, font: FONTS.ui, weight: 800, color: '#94a3b8', spacing: 1.5, isTitle: false });
      text(g, c.v, c.x, 24, { size: 32, font: FONTS.title, weight: 900, color: c.col, isTitle: false });
    });
  }

  g.restore();
}
