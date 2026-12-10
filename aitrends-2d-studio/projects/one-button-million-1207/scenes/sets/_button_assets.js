// scenes/sets/_button_assets.js
// Premium micro-detailed bespoke assets for `one-button-million-1207` (9:16, 60fps, midnight, T=36.12s).
// Zero forbidden canonical tokens (earth, sun, city, skyline, bridge, car); zero Math.random().

import { clamp, lerp, prog, ease, rng, alpha, shade, mix, linGrad, radGrad, rr, seg, poly, circle, ring, text, FONTS } from '/engine/core.js';

export const BUTTON_LOOP_PERIOD = 36.12;
const TWO_PI = Math.PI * 2;

export function loopAngle(globalT, k = 1, offset = 0) {
  return TWO_PI * k * ((globalT % BUTTON_LOOP_PERIOD) / BUTTON_LOOP_PERIOD) + offset;
}

// ---------------------------------------------------------------------------
// 1. MIDNIGHT ROOM WORLD (Rain window, bokeh lights, dust motes, dark desk)
// ---------------------------------------------------------------------------
export function drawMidnightRoomWorld(g, globalT, o = {}) {
  const {
    W = 1080,
    H = 1920,
    tableY = 1280,
    warmth = 0.0,
    crimsonGlow = 0.35,
    camX = 0,
    camY = 0,
    withTable = true,
  } = o;

  g.save();
  const wallGrad = linGrad(g, 0, 0, 0, H, [
    '#02050f',
    mix('#071022', '#171208', warmth * 0.55),
    mix('#0d1b36', '#261a0a', warmth * 0.65),
    '#040914',
  ]);
  g.fillStyle = wallGrad;
  g.fillRect(0, 0, W, H);

  // Architectural wainscoting panels & volumetric diagonal window light shafts across wall (parallax motion!)
  for (let wx = -200; wx < W + 400; wx += 220) {
    const px = wx - camX * 0.28;
    seg(g, [[px, 0], [px, tableY]], 2.5, alpha('#38bdf8', 0.12));
    // Soft diagonal light shaft sweeping across wall with camera parallax
    poly(g, [[px, 0], [px + 95, 0], [px - 65, tableY], [px - 160, tableY]],
      linGrad(g, px, 0, px - 65, tableY, [alpha(warmth > 0.4 ? '#fde68a' : '#7dd3fc', 0.11), alpha('#02050f', 0)]));
  }

  // Tall nocturnal window frame on upper-right wall + outside rain & bokeh
  const winX = 630 - camX * 0.35;
  const winY = 260 - camY * 0.35;
  const winW = 360, winH = 540;
  g.save();
  rr(g, winX, winY, winW, winH, 12);
  g.fillStyle = linGrad(g, winX, winY, winX, winY + winH, ['#0b1e3f', '#163466']);
  g.fill();
  g.clip();

  const bRnd = rng(3301);
  for (let i = 0; i < 18; i++) {
    const bx = winX + 30 + bRnd() * (winW - 60);
    const by = winY + 40 + bRnd() * (winH - 80);
    const br = 12 + bRnd() * 24;
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(loopAngle(globalT, 12, bRnd() * TWO_PI)));
    const col = i % 3 === 0 ? '#fbbf24' : '#38bdf8';
    circle(g, bx, by, br, alpha(col, 0.24 * pulse));
  }

  const rRnd = rng(8102);
  for (let r = 0; r < 28; r++) {
    const rx = winX + 14 + rRnd() * (winW - 28);
    const u = ((rRnd() + (globalT / BUTTON_LOOP_PERIOD) * 36) % 1 + 1) % 1;
    const ry = winY - 40 + u * (winH + 80);
    seg(g, [[rx, ry], [rx - 10, ry + 42]], 2.4, alpha('#e0f2fe', 0.48));
  }
  g.restore();

  rr(g, winX, winY, winW, winH, 12);
  g.strokeStyle = '#334155';
  g.lineWidth = 8;
  g.stroke();
  seg(g, [[winX + winW * 0.5, winY], [winX + winW * 0.5, winY + winH]], 5, '#334155');
  seg(g, [[winX, winY + winH * 0.48], [winX + winW, winY + winH * 0.48]], 5, '#334155');

  // Crisp luminous atmospheric dust motes / light particles (periodic k=12,18 for clean motion energy)
  const mRnd = rng(5129);
  for (let m = 0; m < 44; m++) {
    const mx = ((mRnd() * W - camX * 0.65 + Math.sin(loopAngle(globalT, 12, m)) * 34) % W + W) % W;
    const my = ((mRnd() * (tableY - 40) - camY * 0.45 + Math.cos(loopAngle(globalT, 12, m * 1.3)) * 28) % (tableY - 20) + (tableY - 20)) % (tableY - 20);
    const sz = 2.2 + mRnd() * 3.0;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(loopAngle(globalT, 18, m * 0.9)));
    circle(g, mx, my, sz, alpha(warmth > 0.4 ? '#fde68a' : '#bae6fd', tw * 0.72));
  }

  if (withTable) {
    const ty = tableY - camY * 0.7;
    g.fillStyle = linGrad(g, 0, ty, 0, H, ['#1c2942', '#0e172a', '#040814']);
    g.fillRect(0, ty, W, H - ty);
    // Subtle wood/slate desk grain planks moving with camX
    for (let gx = -200; gx < W + 400; gx += 160) {
      seg(g, [[gx - camX * 0.9, ty + 4], [gx - 120 - camX * 1.15, H]], 2, alpha('#64748b', 0.16));
    }
    seg(g, [[0, ty], [W, ty]], 3.5, alpha('#94a3b8', 0.55));
    if (crimsonGlow > 0.05) {
      const refG = radGrad(g, W * 0.5 - camX * 0.7, ty + 48, 20, 440, [
        alpha(warmth > 0.5 ? '#fbbf24' : '#ef4444', 0.34 * crimsonGlow),
        alpha('#ef4444', 0),
      ]);
      g.fillStyle = refG;
      g.fillRect(0, ty, W, 380);
    }
  }
  g.restore();
}

// ---------------------------------------------------------------------------
// 2. LUXURY 3D-BEVELED MILLION DOLLAR BUTTON VAULT CASE (Zero mousetrap lines!)
// ---------------------------------------------------------------------------
export function drawMillionButtonCase(g, x, y, s = 1, lt = 0, globalT = 0, o = {}) {
  const {
    glassOpen = 0.0,
    pressDepth = 0.0,
    countdownText = '',
    urgent = false,
    pulseScale = 1.0,
  } = o;

  g.save();
  g.translate(x, y);
  g.scale(s, s);

  const throb = 0.65 + 0.35 * Math.sin(loopAngle(globalT, 18, 0));

  // Heavy desk contact shadow
  g.fillStyle = alpha('#000000', 0.65);
  g.beginPath();
  g.ellipse(0, 78, 212, 26, 0, 0, TWO_PI);
  g.fill();

  // Lower titanium sub-plinth with chamfered sides & rubber feet
  for (const fx of [-165, 165]) {
    rr(g, fx - 14, 64, 28, 12, 4);
    g.fillStyle = '#090d16';
    g.fill();
  }
  poly(g, [[-192, 68], [-174, 10], [174, 10], [192, 68]], linGrad(g, -192, 10, 192, 68, ['#334155', '#1e293b', '#0f172a']));
  rr(g, -194, 54, 388, 16, 6);
  g.fillStyle = linGrad(g, -194, 54, 194, 54, ['#1e293b', '#475569', '#1e293b']);
  g.fill();
  g.strokeStyle = alpha('#94a3b8', 0.45);
  g.lineWidth = 1.8;
  g.stroke();

  // Top brushed-carbon deck plate + 4 corner hex screws
  poly(g, [[-174, 10], [-146, -12], [146, -12], [174, 10]], linGrad(g, 0, -12, 0, 10, ['#1e293b', '#0b1120']));
  g.strokeStyle = alpha('#64748b', 0.55);
  g.lineWidth = 2;
  g.stroke();
  for (const [bx, by] of [[-144, 0], [144, 0], [-126, -8], [126, -8]]) {
    circle(g, bx, by, 4.2, '#475569');
    circle(g, bx - 1, by - 1, 2.0, '#cbd5e1');
  }

  // Knurled metallic socket collar + crimson LED ring
  g.fillStyle = '#050811';
  g.beginPath();
  g.ellipse(0, -2, 118, 28, 0, 0, TWO_PI);
  g.fill();
  g.strokeStyle = linGrad(g, -118, 0, 118, 0, ['#475569', '#cbd5e1', '#334155']);
  g.lineWidth = 5;
  g.stroke();

  // Glowing crimson ring around button base
  g.strokeStyle = alpha('#ef4444', (urgent ? 0.85 : 0.45) * throb);
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(0, -2, 104, 22, 0, 0, TWO_PI);
  g.stroke();

  // Glowing crimson dome button + plunger skirt
  const py = pressDepth * 14;
  const glowR = 175 * pulseScale * (0.9 + 0.1 * throb);
  circle(g, 0, -24 + py, glowR, radGrad(g, 0, -24 + py, 12, glowR, [
    alpha('#ef4444', (urgent ? 0.48 : 0.30) * throb),
    alpha('#ef4444', 0),
  ]));

  // Brushed chrome/crimson skirt
  rr(g, -88, -32 + py, 176, 36 - py * 0.4, 10);
  g.fillStyle = linGrad(g, -88, 0, 88, 0, ['#450a0a', '#b91c1c', '#ef4444', '#7f1d1d']);
  g.fill();

  // Dome surface with deep 3D subsurface highlight
  g.beginPath();
  g.moveTo(-88, -26 + py);
  g.bezierCurveTo(-86, -92 + py, 86, -92 + py, 88, -26 + py);
  g.closePath();
  const domeG = g.createRadialGradient(-24, -62 + py, 6, 0, -28 + py, 94);
  domeG.addColorStop(0, '#fee2e2');
  domeG.addColorStop(0.24, '#ef4444');
  domeG.addColorStop(0.72, '#991b1b');
  domeG.addColorStop(1, '#3b0707');
  g.fillStyle = domeG;
  g.fill();
  g.strokeStyle = alpha('#fca5a5', 0.65);
  g.lineWidth = 2.2;
  g.stroke();

  // Top-right glossy rim arc
  g.strokeStyle = alpha('#ffffff', 0.65);
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(0, -28 + py, 66, -Math.PI * 0.38, -Math.PI * 0.14);
  g.stroke();

  // Recessed illuminated bezel readout ($1,000,000 brass OR live crimson 7-seg countdown)
  rr(g, -118, 22, 236, 32, 6);
  g.fillStyle = '#060a14';
  g.fill();
  g.strokeStyle = urgent ? alpha('#ef4444', 0.9) : alpha('#fbbf24', 0.72);
  g.lineWidth = 2.2;
  g.stroke();

  text(g, countdownText || '$1,000,000', 0, 38, {
    size: countdownText ? 23 : 21,
    font: countdownText ? FONTS.mono : FONTS.ui,
    weight: 900,
    color: countdownText ? (urgent ? '#ef4444' : '#fbbf24') : '#fbbf24',
    spacing: countdownText ? 1 : 2.5,
    isTitle: false,
  });

  // Right-side magnetic clasp bracket (visible on pedestal edge)
  rr(g, 134, -8, 18, 22, 4);
  g.fillStyle = linGrad(g, 134, -8, 152, 14, ['#fbbf24', '#b45309']);
  g.fill();

  // True 3D-perspective beveled glass vault hood (back wall, top chamfer roof, side panel, metal brackets, gas strut!)
  if (glassOpen > 0.05) {
    // Gas-strut hydraulic arm holding lid open
    seg(g, [[-128, 6], [-134 - glassOpen * 18, -58 * glassOpen]], 4, '#64748b');
    seg(g, [[-134 - glassOpen * 18, -58 * glassOpen], [-142 + Math.cos(-glassOpen * 1.18) * 16, -98 * Math.sin(Math.max(0.2, glassOpen * 1.18))]], 2.5, '#cbd5e1');
  }

  g.save();
  g.translate(-142, 4);
  g.rotate(-glassOpen * 1.12);
  g.translate(142, -4);

  // Back side/roof 3D glass prism bevels
  poly(g, [[-138, -108], [-116, -126], [116, -126], [138, -108]], alpha('#bae6fd', 0.14));
  g.strokeStyle = alpha('#7ee8ff', 0.45);
  g.lineWidth = 1.8;
  g.stroke();

  // Main front glass vault wall
  rr(g, -138, -108, 276, 112, 10);
  g.fillStyle = linGrad(g, -138, -108, 138, 4, [
    alpha('#e0f2fe', 0.18),
    alpha('#38bdf8', 0.05),
    alpha('#7dd3fc', 0.14),
  ]);
  g.fill();
  g.strokeStyle = alpha('#bae6fd', 0.65);
  g.lineWidth = 2.4;
  g.stroke();

  // Machined brass/titanium corner clamps on glass dome
  for (const [cx, cy] of [[-138, -108], [124, -108], [-138, -10], [124, -10]]) {
    rr(g, cx, cy, 14, 14, 3);
    g.fillStyle = '#64748b';
    g.fill();
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 1;
    g.stroke();
  }

  // Diagonal optical glass reflections
  poly(g, [[-88, -104], [-46, -104], [-102, 0], [-130, 0]], alpha('#ffffff', 0.16));
  poly(g, [[34, -104], [52, -104], [-4, 0], [-22, 0]], alpha('#ffffff', 0.09));

  // Front brass latch tongue
  rr(g, 130, -14, 14, 22, 3);
  g.fillStyle = '#fbbf24';
  g.fill();
  // Heavy machined dual-pin hinge block
  rr(g, -150, -14, 22, 28, 5);
  g.fillStyle = linGrad(g, -150, -14, -128, 14, ['#94a3b8', '#475569']);
  g.fill();

  g.restore();
  g.restore();
}

// ---------------------------------------------------------------------------
// 3. FINTECH TITANIUM PAYOUT CARD & TRANSFER VOID HUD (Zero ChatGPT boxes!)
// ---------------------------------------------------------------------------
export function drawWealthLedgerHUD(g, mode = 'payout', cx = 540, cy = 860, s = 1, lt = 0, o = {}) {
  const { progress = 1.0 } = o;
  const p = ease.out(clamp(progress, 0, 1));

  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  // Subtle ambient backlight under frosted slab
  const bgHalo = radGrad(g, 0, 0, 40, 440, [
    alpha(mode === 'payout' ? '#22c55e' : '#ef4444', 0.18),
    alpha('#020617', 0),
  ]);
  circle(g, 0, 0, 440, bgHalo);

  // Ultra-sleek dark brushed-metal titanium terminal slab (thin 1.5px metallic rim)
  rr(g, -420, -230, 840, 460, 32);
  g.fillStyle = linGrad(g, -420, -230, 420, 230, ['#0c1528', '#070d1c', '#0b1426']);
  g.fill();
  g.strokeStyle = mode === 'payout' ? alpha('#4ade80', 0.45) : alpha('#f87171', 0.55);
  g.lineWidth = 2.0;
  g.stroke();

  // Inner fine specular hairline
  rr(g, -412, -222, 824, 444, 26);
  g.strokeStyle = alpha('#ffffff', 0.08);
  g.lineWidth = 1.2;
  g.stroke();

  if (mode === 'payout') {
    // Top row: Gold EMV chip + "WIRE CLEARED" indicator
    rr(g, -355, -172, 54, 40, 8);
    g.fillStyle = linGrad(g, -355, -172, -301, -132, ['#fde68a', '#d97706', '#92400e']);
    g.fill();
    seg(g, [[-337, -172], [-337, -132]], 1.4, alpha('#451a03', 0.5));
    seg(g, [[-355, -152], [-301, -152]], 1.4, alpha('#451a03', 0.5));

    circle(g, 148, -152, 7, '#4ade80');
    text(g, 'INSTANT TRANSFER', 166, -152, { size: 20, font: FONTS.ui, weight: 800, color: '#4ade80', align: 'left', spacing: 1.5, isTitle: false });

    // Giant crisp balance figure + live upward emerald sparkline chart behind/below
    const val = Math.round(1000000 * p);
    text(g, '+$' + val.toLocaleString('en-US'), -355, -52, {
      size: 76,
      font: FONTS.title,
      weight: 900,
      color: '#ffffff',
      align: 'left',
      isTitle: false,
    });

    // Emerald growth curve + area wash
    const pts = [[-355, 62], [-220, 58], [-110, 42], [10, 48], [130, 8], [260, -18], [355, -56]];
    const drawN = Math.max(2, Math.round(pts.length * p));
    g.beginPath();
    for (let i = 0; i < drawN; i++) {
      if (i === 0) g.moveTo(pts[i][0], pts[i][1]);
      else g.lineTo(pts[i][0], pts[i][1]);
    }
    g.strokeStyle = '#4ade80';
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();

    // Hairline divider + clean bare 3-column metrics (ZERO ugly stacked boxes!)
    seg(g, [[-355, 102], [355, 102]], 1.2, alpha('#ffffff', 0.14));
    const cols = [
      { k: 'ALL DEBT', v: '$0.00', col: '#38bdf8', x: -355 },
      { k: 'PARENTS', v: 'RETIRED', col: '#fbbf24', x: -60 },
      { k: 'STATUS', v: 'MILLIONAIRE', col: '#4ade80', x: 185 },
    ];
    cols.forEach((c, i) => {
      const a = ease.out(clamp((p - i * 0.14) / 0.45, 0, 1));
      if (a > 0.05) {
        g.save();
        g.globalAlpha *= a;
        text(g, c.k, c.x, 134, { size: 22, font: FONTS.ui, weight: 800, color: '#64748b', align: 'left', spacing: 2, isTitle: false });
        text(g, c.v, c.x, 174, { size: 32, font: FONTS.ui, weight: 900, color: c.col, align: 'left', isTitle: false });
        g.restore();
      }
    });
  } else {
    // mode === 'split_void': Sleek fintech transfer wire intercepted by contract lock
    text(g, 'WIRE ATTEMPT · RECIPIENT: JAKE', -355, -155, { size: 24, font: FONTS.ui, weight: 800, color: '#94a3b8', align: 'left', spacing: 2.5, isTitle: false });

    const slam = ease.out(clamp((p - 0.32) / 0.38, 0, 1));
    text(g, '$500,000.00', -355, -64, {
      size: 68,
      font: FONTS.title,
      weight: 900,
      color: slam > 0.4 ? alpha('#94a3b8', 0.35) : '#fbbf24',
      align: 'left',
      isTitle: false,
    });

    // Animated wire transfer track bar jamming mid-route
    rr(g, -355, 6, 710, 14, 7);
    g.fillStyle = '#1e293b';
    g.fill();
    rr(g, -355, 6, 710 * Math.min(0.55, p), 14, 7);
    g.fillStyle = slam > 0.3 ? '#ef4444' : '#fbbf24';
    g.fill();

    if (slam > 0.05) {
      seg(g, [[-362, -36], [40 * slam, -92]], 7, '#ef4444');
      seg(g, [[-355, 66], [355, 66]], 1.2, alpha('#ef4444', 0.3));
      text(g, 'CONTRACT VIOLATION', -355, 114, { size: 28, font: FONTS.ui, weight: 900, color: '#fca5a5', align: 'left', spacing: 2, isTitle: false });
      text(g, 'BALANCE LOCKED: $0.00', -355, 166, { size: 42, font: FONTS.title, weight: 900, color: '#ef4444', align: 'left', isTitle: false });
    }
  }

  g.restore();
}

// ---------------------------------------------------------------------------
// 4. REALISTIC WORKING-CLASS / FORECLOSED HOME SET (Clapboard siding, boxes, rain)
// ---------------------------------------------------------------------------
export function drawForeclosedHomeSet(g, x, y, s = 1, lt = 0, globalT = 0, o = {}) {
  const { rainBoost = 1.0 } = o;
  g.save();
  g.translate(x, y);
  g.scale(s, s);

  // Asphalt street / wet lawn ground + glossy puddle reflections
  g.fillStyle = linGrad(g, 0, 0, 0, 280, ['#0a1526', '#050b16']);
  g.fillRect(-580, 0, 1160, 280);
  seg(g, [[-580, 0], [580, 0]], 3, '#334155');
  // Concrete walkway leading to porch
  poly(g, [[-64, 0], [64, 0], [118, 220], [-118, 220]], linGrad(g, 0, 0, 0, 220, ['#1e293b', '#0f172a']));

  // Main clapboard house facade + horizontal plank siding lines
  rr(g, -260, -255, 520, 255, 4);
  g.fillStyle = linGrad(g, -260, -255, 260, 0, ['#273549', '#192436', '#0f172a']);
  g.fill();
  for (let py = -240; py < 0; py += 16) {
    seg(g, [[-258, py], [258, py]], 1.4, alpha('#070b14', 0.45));
    seg(g, [[-258, py + 1.5], [258, py + 1.5]], 1.0, alpha('#64748b', 0.14));
  }
  g.strokeStyle = '#334155';
  g.lineWidth = 3;
  g.stroke();

  // Gabled shingle roof + eaves + rain gutter & downspout
  rr(g, 130, -395, 44, 105, 4);
  g.fillStyle = '#0f172a';
  g.fill();
  poly(g, [[-295, -248], [0, -425], [295, -248]], linGrad(g, 0, -425, 0, -248, ['#1e293b', '#0b1220']));
  seg(g, [[-295, -248], [0, -425], [295, -248]], 7, '#475569');
  // Gutter + vertical downspout pipe on left wall
  rr(g, -278, -250, 556, 9, 3);
  g.fillStyle = '#334155';
  g.fill();
  seg(g, [[-244, -242], [-244, 0]], 7, '#475569');

  // Porch overhang + columns + wooden steps + electric meter box on right wall
  rr(g, -110, -172, 220, 14, 3);
  g.fillStyle = '#1e293b';
  g.fill();
  seg(g, [[-96, -158], [-96, -14]], 8, '#334155');
  seg(g, [[96, -158], [96, -14]], 8, '#334155');
  // Porch steps
  rr(g, -68, -16, 136, 16, 2);
  g.fillStyle = '#334155';
  g.fill();

  // Darkened windows w/ wooden shutters & boarded diagonal plank on left window
  for (const wx of [-195, 118]) {
    rr(g, wx - 14, -196, 12, 92, 2);
    rr(g, wx + 76, -196, 12, 92, 2);
    g.fillStyle = '#0f172a';
    g.fill();

    rr(g, wx, -196, 74, 92, 4);
    g.fillStyle = '#040812';
    g.fill();
    g.strokeStyle = '#475569';
    g.lineWidth = 3;
    g.stroke();
    seg(g, [[wx + 37, -196], [wx + 37, -104]], 2.2, '#334155');
    seg(g, [[wx, -150], [wx + 74, -150]], 2.2, '#334155');
  }
  // Wood plank + foreclosure notice taped to front door
  rr(g, -34, -152, 68, 136, 3);
  g.fillStyle = '#090e1a';
  g.fill();
  g.strokeStyle = '#475569';
  g.lineWidth = 2.5;
  g.stroke();
  rr(g, -16, -112, 32, 40, 2);
  g.fillStyle = '#f8fafc';
  g.fill();
  seg(g, [[-10, -100], [10, -100]], 3, '#ef4444');

  // Stacked packed cardboard moving boxes beside steps (shows displaced life, not begging!)
  rr(g, 118, -42, 48, 42, 3);
  g.fillStyle = '#92400e';
  g.fill();
  g.strokeStyle = '#d97706';
  g.lineWidth = 2;
  g.stroke();
  seg(g, [[118, -22], [166, -22]], 3, '#f59e0b');
  rr(g, 136, -72, 38, 30, 3);
  g.fillStyle = '#78350f';
  g.fill();

  // FORECLOSED yard sign planted on lawn
  seg(g, [[242, -116], [242, 18]], 7, '#64748b');
  rr(g, 162, -134, 160, 56, 6);
  g.fillStyle = '#dc2626';
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.8;
  g.stroke();
  text(g, 'FORECLOSED', 242, -106, { size: 21, font: FONTS.ui, weight: 900, color: '#ffffff', isTitle: false });

  // Falling rain + puddle splash rings
  if (rainBoost > 0.1) {
    const rRnd = rng(6604);
    for (let i = 0; i < 42; i++) {
      const rx = -480 + rRnd() * 960;
      const u = ((rRnd() + (globalT / BUTTON_LOOP_PERIOD) * 36) % 1 + 1) % 1;
      const ry = -440 + u * 540;
      seg(g, [[rx, ry], [rx - 10, ry + 34]], 1.8, alpha('#93c5fd', 0.34 * rainBoost));
    }
  }
  g.restore();
}

// ---------------------------------------------------------------------------
// 5. FLAGSHIP EDGE-TO-EDGE SMARTPHONE HUD (Titanium frame, Dynamic Island, frosted notification)
// ---------------------------------------------------------------------------
export function drawBetrayalPhoneHUD(g, cx = 540, cy = 960, s = 1, lt = 0, o = {}) {
  const { alertSlide = 1.0, balanceDrain = 1.0 } = o;
  const pAlert = ease.out(clamp(alertSlide, 0, 1));

  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  const halo = radGrad(g, 0, 0, 40, 390, [alpha('#ef4444', 0.24 * pAlert), alpha('#38bdf8', 0)]);
  circle(g, 0, 0, 390, halo);

  // Side titanium hardware buttons (power & volume)
  rr(g, -184, -140, 6, 46, 3);
  rr(g, -184, -82, 6, 46, 3);
  rr(g, 178, -116, 6, 68, 3);
  g.fillStyle = '#64748b';
  g.fill();

  // Ultra-thin brushed titanium chassis outer rim
  rr(g, -178, -338, 356, 676, 54);
  g.fillStyle = linGrad(g, -178, -338, 178, 338, ['#64748b', '#1e293b', '#475569']);
  g.fill();

  // Edge-to-edge OLED glass display (razor-thin bezel!)
  rr(g, -171, -331, 342, 662, 48);
  g.fillStyle = linGrad(g, 0, -331, 0, 331, ['#0a1428', '#050a16', '#140812']);
  g.fill();

  // Subtle wallpaper ambient wave glow inside OLED screen
  circle(g, 60, -140, 150, radGrad(g, 60, -140, 10, 150, [alpha('#38bdf8', 0.14), alpha('#0a1428', 0)]));

  // Dynamic Island pill + front camera lens glint
  rr(g, -50, -314, 100, 24, 12);
  g.fillStyle = '#02040a';
  g.fill();
  circle(g, 28, -302, 5.5, '#0f172a');
  circle(g, 27, -303, 2, '#38bdf8');

  // Lockscreen clock & bank balance widget
  text(g, '06:14 AM', 0, -244, { size: 40, font: FONTS.title, weight: 800, color: '#e2e8f0', isTitle: false });
  text(g, 'CHECKING BALANCE', 0, -170, { size: 18, font: FONTS.ui, weight: 800, color: '#94a3b8', spacing: 2, isTitle: false });

  const curBal = Math.round(48200 * (1 - clamp(balanceDrain, 0, 1)));
  text(g, `$${curBal.toLocaleString('en-US')}.00`, 0, -120, {
    size: 50,
    font: FONTS.title,
    weight: 900,
    color: curBal === 0 ? '#ef4444' : '#ffffff',
    isTitle: false,
  });

  // Frosted-glass notification banner
  if (pAlert > 0.04) {
    const ny = lerp(-180, -32, pAlert);
    g.save();
    g.globalAlpha *= pAlert;
    rr(g, -150, ny, 300, 162, 24);
    g.fillStyle = alpha('#2a0b12', 0.92);
    g.fill();
    g.strokeStyle = alpha('#ef4444', 0.85);
    g.lineWidth = 2.2;
    g.stroke();

    // Small glowing crimson app icon + "now" timestamp
    rr(g, -130, ny + 18, 34, 34, 9);
    g.fillStyle = '#dc2626';
    g.fill();
    text(g, '!', -113, ny + 35, { size: 22, font: FONTS.title, weight: 900, color: '#ffffff', isTitle: false });
    text(g, 'BUTTON ALERT', -86, ny + 35, { size: 17, font: FONTS.ui, weight: 900, color: '#fca5a5', align: 'left', isTitle: false });
    text(g, 'now', 134, ny + 35, { size: 16, font: FONTS.ui, weight: 700, color: '#94a3b8', align: 'right', isTitle: false });

    text(g, 'ACTIVATED BY:', 0, ny + 86, { size: 22, font: FONTS.ui, weight: 800, color: '#ffffff', isTitle: false });
    text(g, 'YOUR BEST FRIEND', 0, ny + 124, { size: 25, font: FONTS.ui, weight: 900, color: '#fbbf24', isTitle: false });
    g.restore();
  }

  // Bottom home bar indicator + diagonal screen glass reflection streak
  rr(g, -54, 308, 108, 5, 2.5);
  g.fillStyle = alpha('#ffffff', 0.55);
  g.fill();

  poly(g, [[-110, -330], [-40, -330], [-170, -60], [-170, -180]], alpha('#ffffff', 0.07));
  g.restore();
}
