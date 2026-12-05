// Earth-grade micro-detailed assets for dog-or-stranger (9:16 1080x1920)
// Electric Locomotive (pantograph + bogies on rails), Beagle-ear Dog (zero spikes/trapezoids),
// Parallel straight catenary Rail Yard, Detailed Warm/Cool Doors, and Gloved Lever Mechanism.
// Deterministic rendering: rng(seed) only, zero Math.random().

import { FONTS, clamp, lerp, ease, text, circle, ring, rr, seg, poly, glow, linGrad, radGrad, alpha, rng } from '/engine/core.js';
import { blinkAt } from '/engine/rig2d.js';
import { drawHandGrip } from '/engine/longform.js';

// ============================================================================
// C) RAIL YARD ENVIRONMENT (Parallel Straight Catenary + Wet Reflections + Fog)
// ============================================================================

export function drawRailYardLayerSky(g, W, H, GY, t) {
  const flash = Math.pow(Math.max(0, Math.sin(t * 1.9) * Math.sin(t * 7.3)), 12);
  g.fillStyle = linGrad(g, 0, 0, 0, GY, [
    flash > 0.2 ? '#131f38' : '#03060e',
    flash > 0.2 ? '#1a2947' : '#081020',
    '#101b32',
  ]);
  g.fillRect(-150, -150, W + 300, GY + 150);

  for (let i = 0; i < 7; i++) {
    const cx = ((i * 210 + t * (10 + (i % 3) * 5)) % (W + 320)) - 160;
    const cy = 150 + (i % 4) * 110;
    const cr = 180 + (i % 3) * 65;
    g.fillStyle = radGrad(g, cx, cy, 10, cr, [alpha('#18243d', 0.45), 'rgba(8,14,28,0)']);
    g.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
  }
}

export function drawRailYardLayerFar(g, W, H, GY, t) {
  const vx = W * 0.5, vy = GY - 35;
  const r = rng(202);
  for (let i = 0; i < 14; i++) {
    const bx = i * 85 - 20, bh = 85 + r() * 160, bw = 62 + r() * 30;
    g.fillStyle = '#070c17';
    g.fillRect(bx, GY - bh, bw, bh);
    if (i % 3 === 0) {
      circle(g, bx + bw * 0.5, GY - bh - 12, 4, i % 2 === 0 ? '#fbbf24' : '#ef4444');
      glow(g, bx + bw * 0.5, GY - bh - 12, 26, i % 2 === 0 ? '#fbbf24' : '#ef4444', 0.24);
    }
  }

  // Drifting fog layer movement
  const fogX = Math.sin(t * 0.75) * 70;
  g.fillStyle = linGrad(g, 0, GY - 170, 0, GY + 35, ['rgba(15,23,42,0)', 'rgba(51,65,85,0.48)', 'rgba(15,23,42,0.12)']);
  g.fillRect(-140 + fogX, GY - 170, W + 280, 205);

  // Overhead steel gantry truss + TWO PARALLEL STRAIGHT contact wires converging to vanishing point + vertical droppers
  const gyTop = 430;
  seg(g, [[65, GY], [65, gyTop]], 12, '#1e293b');
  seg(g, [[W - 65, GY], [W - 65, gyTop]], 12, '#1e293b');
  seg(g, [[50, gyTop], [W - 50, gyTop]], 10, '#334155');
  seg(g, [[50, gyTop + 32], [W - 50, gyTop + 32]], 5, '#1e293b');
  for (let x = 85; x < W - 85; x += 75) {
    seg(g, [[x, gyTop], [x + 38, gyTop + 32]], 3, '#334155');
    seg(g, [[x + 38, gyTop + 32], [x + 75, gyTop]], 3, '#334155');
  }

  // Messenger cable & parallel straight contact wire converging straight to (vx, vy - 120)
  const wEndY = vy - 120;
  for (const [wxTop, wxEnd] of [[W * 0.24, vx - 18], [W * 0.76, vx + 18]]) {
    // Upper messenger wire (straight converging)
    seg(g, [[wxTop, gyTop + 32], [wxEnd, wEndY - 18]], 2.4, alpha('#94a3b8', 0.55));
    // Lower parallel contact wire (straight converging)
    seg(g, [[wxTop, gyTop + 86], [wxEnd, wEndY]], 2.8, alpha('#cbd5e1', 0.75));
    // Vertical droppers between messenger & contact wire
    for (let d = 0.15; d <= 0.85; d += 0.22) {
      const dx = lerp(wxTop, wxEnd, d);
      const y1 = lerp(gyTop + 32, wEndY - 18, d);
      const y2 = lerp(gyTop + 86, wEndY, d);
      seg(g, [[dx, y1], [dx, y2]], 1.6, alpha('#64748b', 0.75));
    }
  }
}

export function drawRailYardLayerMid(g, W, H, GY, t, leverAngle = -0.35) {
  const vx = W * 0.5, vy = GY - 35;

  // Signal Type 1: Tall 3-aspect yard signal
  seg(g, [[148, GY], [148, 520]], 11, '#334155');
  rr(g, 124, 495, 48, 126, 12); g.fillStyle = '#0f172a'; g.fill();
  g.strokeStyle = '#64748b'; g.lineWidth = 3; g.stroke();
  const sigBlink = Math.sin(t * 7.5) > 0;
  circle(g, 148, 525, 11, sigBlink ? '#ef4444' : '#450a0a');
  if (sigBlink) glow(g, 148, 525, 45, '#ef4444', 0.45);
  circle(g, 148, 560, 10, '#451a03');
  circle(g, 148, 595, 10, '#052e16');

  // Signal Type 2: Dwarf trackside switch indicator
  rr(g, 895, GY - 78, 42, 78, 8); g.fillStyle = '#1e293b'; g.fill();
  circle(g, 916, GY - 54, 10, '#fbbf24');
  glow(g, 916, GY - 54, 28, '#fbbf24', 0.35);

  // Crushed gravel ballast
  g.fillStyle = linGrad(g, 0, GY, 0, H, ['#161c28', '#090c13']);
  g.fillRect(-120, GY, W + 240, H - GY + 200);
  const r = rng(303);
  for (let i = 0; i < 140; i++) {
    const sx = r() * W, sy = GY + 6 + r() * (H - GY - 15), sz = 2.5 + r() * 4.5;
    g.fillStyle = i % 3 === 0 ? '#334155' : i % 2 === 0 ? '#1e293b' : '#475569';
    g.fillRect(sx, sy, sz, sz * 0.7);
  }

  // Wet rain puddles with reflections
  for (const [px, py, pw, ph, col] of [[270, GY + 95, 120, 22, '#fbbf24'], [800, GY + 115, 130, 24, '#7ee8ff'], [540, GY + 150, 160, 26, '#ef4444']]) {
    g.fillStyle = 'rgba(15, 23, 42, 0.82)';
    g.beginPath(); g.ellipse(px, py, pw, ph, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = alpha(col, 0.3 + 0.14 * Math.sin(t * 5 + px));
    g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(px, py, pw * 0.72, ph * 0.55, 0, 0, Math.PI * 2); g.stroke();
  }

  // Timber sleepers + tie plates
  for (let i = 0; i < 14; i++) {
    const u = i / 13, y = lerp(vy + 14, H - 30, u * u), span = lerp(110, 470, u), th = lerp(4, 18, u);
    rr(g, vx - span, y - th * 0.5, span * 2, th, 3); g.fillStyle = '#291c14'; g.fill();
    g.fillStyle = '#475569';
    g.fillRect(vx - span * 0.66, y - th * 0.5, lerp(6, 20, u), th);
    g.fillRect(vx + span * 0.54, y - th * 0.5, lerp(6, 20, u), th);
  }

  // Forking steel I-rails with wet-rail specular reflections
  for (const [xTarget, tint] of [[W * 0.18, '#fbbf24'], [W * 0.82, '#7ee8ff']]) {
    for (const dx of [-1, 1]) {
      seg(g, [[vx + dx * 26, vy], [xTarget + dx * 95, H]], 10, '#334155');
      seg(g, [[vx + dx * 26, vy], [xTarget + dx * 95, H]], 3.5, '#cbd5e1');
      seg(g, [[vx + dx * 26, vy], [xTarget + dx * 95, H]], 2, alpha(tint, 0.7));
    }
  }

  // Switch box + lever
  const lx = W * 0.5, ly = GY + 45;
  rr(g, lx - 44, ly - 18, 88, 36, 7); g.fillStyle = '#1e293b'; g.fill();
  g.strokeStyle = '#64748b'; g.lineWidth = 3; g.stroke();
  seg(g, [[lx - 90, ly], [lx + 90, ly]], 6, '#475569');
  g.save(); g.translate(lx, ly - 10); g.rotate(leverAngle);
  seg(g, [[0, 0], [0, -140]], 11, '#94a3b8');
  rr(g, -15, -162, 30, 38, 8); g.fillStyle = '#ef4444'; g.fill();
  g.restore();
}

export function drawRailYardLayerRain(g, W, H, t) {
  for (let depth = 0; depth < 3; depth++) {
    const count = depth === 0 ? 18 : depth === 1 ? 24 : 16;
    const speed = depth === 0 ? 700 : depth === 1 ? 1050 : 1450;
    const len = depth === 0 ? 24 : depth === 1 ? 38 : 54;
    g.strokeStyle = alpha('#cbd5e1', depth === 0 ? 0.10 : depth === 1 ? 0.16 : 0.22);
    g.lineWidth = depth === 2 ? 2.2 : 1.4;
    for (let i = 0; i < count; i++) {
      const rx = ((i * 113 + depth * 47 + t * (120 + depth * 60)) % (W + 160)) - 80;
      const ry = ((i * 191 + depth * 83 + t * speed) % (H + 160)) - 80;
      g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 14, ry + len); g.stroke();
    }
  }
}

export function drawRailYardFull(g, W, H, GY, t, cam = { x: 0, y: 0, zoom: 1 }, leverAngle = -0.35) {
  drawRailYardLayerSky(g, W, H, GY, t);
  g.save(); g.translate(cam.x * 0.25, cam.y * 0.25); drawRailYardLayerFar(g, W, H, GY, t); g.restore();
  g.save(); g.translate(cam.x * 0.70, cam.y * 0.70); drawRailYardLayerMid(g, W, H, GY, t, leverAngle); g.restore();
  drawRailYardLayerRain(g, W, H, t);
}

// ============================================================================
// A) ELECTRIC LOCOMOTIVE (Pantograph + Bogie Wheel Discs Seated ON Rails, Zero Smoke)
// ============================================================================

export function drawElectricLocomotive(g, cx, cy, scale = 1.0, t = 0, silhouette = false) {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);
  const fill = (c) => (silhouette ? '#05070c' : c);

  if (!silhouette) {
    // Volumetric headlight beam in rain
    const cone = linGrad(g, 0, -145, -180, 190, ['rgba(254,243,199,0.72)', 'rgba(251,191,36,0.16)', 'rgba(0,0,0,0)']);
    g.fillStyle = cone;
    g.beginPath(); g.moveTo(-24, -155); g.lineTo(-340, 220); g.lineTo(240, 220); g.lineTo(24, -155); g.closePath(); g.fill();
  }

  // 1. Roof Pantograph touching overhead catenary wire + electric arc sparks
  seg(g, [[-26, -262], [-44, -305], [0, -342]], 5, fill('#94a3b8'));
  seg(g, [[26, -262], [44, -305], [0, -342]], 5, fill('#94a3b8'));
  seg(g, [[-52, -342], [52, -342]], 6, fill('#cbd5e1'));
  if (!silhouette && Math.sin(t * 23) > 0.25) {
    glow(g, 0, -342, 42, '#7ee8ff', 0.85);
    const r = rng(Math.floor(t * 20));
    for (let s = 0; s < 6; s++) {
      const a = r() * Math.PI * 2, d = 10 + r() * 24;
      seg(g, [[0, -342], [Math.cos(a) * d, -342 + Math.sin(a) * d]], 2, '#e0f2fe');
    }
  }

  // 2. Bogie wheel discs seated flush ON the rails (y = 0) under the body (ZERO floating!)
  rr(g, -82, -38, 164, 34, 6); g.fillStyle = fill('#0f172a'); g.fill();
  for (const wx of [-62, -26, 26, 62]) {
    circle(g, wx, -14, 15, fill('#1e293b'));
    if (!silhouette) ring(g, wx, -14, 14, 3.5, '#94a3b8');
  }
  // Receding 3/4 side bogie wheels seated along receding rail
  for (let wi = 0; wi < 3; wi++) {
    const wx = 102 + wi * 32, wy = -16 - wi * 8, wr = 14 - wi * 1.5;
    circle(g, wx, wy, wr, fill('#090d16'));
    if (!silhouette) ring(g, wx, wy, wr, 3, '#64748b');
  }

  // 3. Receding 3/4 Side Body Panel
  poly(g, [[86, -252], [206, -276], [206, -54], [86, -24]], fill('#0f172a'));
  if (!silhouette) {
    seg(g, [[98, -220], [198, -244]], 3.5, '#475569');
    rr(g, 118, -210, 56, 36, 4); g.fillStyle = '#1e293b'; g.fill();
  }

  // 4. Main Front Electric Cab + Nose + Roof Marker Lights
  rr(g, -94, -260, 184, 232, 16);
  g.fillStyle = silhouette ? '#05070c' : linGrad(g, -94, -260, 90, -28, ['#334155', '#1e293b', '#0f172a']); g.fill();
  if (!silhouette) { g.strokeStyle = '#64748b'; g.lineWidth = 3.5; g.stroke(); }

  // Roof marker lights
  for (const lx of [-58, 0, 58]) {
    circle(g, lx, -250, 6, fill('#fbbf24'));
  }

  // Dual Windshields + Windshield Wipers
  for (const dx of [-64, 12]) {
    rr(g, dx, -234, 52, 42, 6);
    g.fillStyle = silhouette ? '#05070c' : linGrad(g, dx, -234, dx, -192, ['#475569', '#fbbf24']); g.fill();
    if (!silhouette) {
      g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5; g.stroke();
      const wip = Math.sin(t * 7) * 0.45;
      seg(g, [[dx + 26, -194], [dx + 26 + Math.sin(wip) * 28, -194 - Math.cos(wip) * 32]], 2.5, '#0f172a');
    }
  }

  // Red hazard stripe + number plate
  g.fillStyle = fill('#dc2626');
  g.fillRect(-94, -108, 184, 28);
  if (!silhouette) {
    rr(g, -38, -104, 76, 20, 4); g.fillStyle = '#fef3c7'; g.fill();
    text(g, '4082', 0, -94, { size: 15, weight: 900, color: '#0f172a', align: 'center', font: FONTS.ui });
  }

  // Front handrails
  for (const hx of [-84, 82]) seg(g, [[hx, -182], [hx, -38]], 3.5, fill('#cbd5e1'));

  // Front Skirt / Pilot + Coupler seated flush down to y = 0
  poly(g, [[-94, -28], [90, -28], [104, 0], [-108, 0]], fill('#1e293b'));
  rr(g, -18, -36, 36, 22, 5); g.fillStyle = fill('#475569'); g.fill();

  if (!silhouette) {
    // Central Headlight + Bloom + Flare
    circle(g, 0, -152, 24, '#fef08a'); ring(g, 0, -152, 24, 4, '#cbd5e1');
    glow(g, 0, -152, 92, '#fef08a', 0.85);
    seg(g, [[-130, -152], [130, -152]], 3, alpha('#fef9c3', 0.65));

    // Wheel-rail brake spark particles + rain spray (ZERO smoke!)
    const r = rng(Math.floor(t * 30) + 7);
    for (const rx of [-66, 66]) {
      glow(g, rx, -2, 30, '#fbbf24', 0.72);
      for (let i = 0; i < 22; i++) {
        const ang = -Math.PI * (0.08 + r() * 0.84), dist = 10 + r() * 72;
        const px = rx + Math.cos(ang) * dist, py = -2 + Math.sin(ang) * dist + dist * dist * 0.004;
        const col = i < 7 ? '#ffffff' : i < 15 ? '#fbbf24' : '#ef4444';
        seg(g, [[px, py], [px - Math.cos(ang) * 10, py - Math.sin(ang) * 10]], 2.2, col);
      }
    }
  }
  g.restore();
}

// ============================================================================
// B) BEAGLE-EAR DOG RIG (Zero Spikes, Real Sit Pose, Rounded Ears, Curved Neck)
// ============================================================================

export function drawDogFull(g, x, y, s = 1, t = 0, expr = 'sit', pose = 'sit', facing = 1, silhouette = false) {
  g.save();
  g.translate(x, y);
  g.scale(facing * s, s);
  const fill = (c) => (silhouette ? '#05070c' : c);
  const br = Math.sin(t * 3.8) * 1.5;
  const isSit = pose === 'sit' || expr === 'sit';
  const wagSpeed = expr === 'whimper' ? 4 : 13;
  const wag = Math.sin(t * wagSpeed) * (expr === 'whimper' ? 0.14 : 0.42);

  if (!silhouette) {
    g.fillStyle = 'rgba(0,0,0,0.36)';
    g.beginPath(); g.ellipse(0, 2, 46, 8, 0, 0, Math.PI * 2); g.fill();
  }

  // Tapered curling tail
  g.save();
  g.translate(isSit ? -26 : -36, isSit ? -22 : -44 + br);
  g.rotate(-0.65 + wag);
  seg(g, [[0, 0], [-18, -24], [-26, -34]], 8, fill('#d97706'));
  if (!silhouette) seg(g, [[-18, -24], [-26, -34]], 4.5, '#fef3c7');
  g.restore();

  if (isSit) {
    // REAL SIT POSE: tucked haunches down on ground, angled spine, straight front legs
    poly(g, [[-34, -2], [-22, -40], [18, -62 + br], [28, -42 + br], [16, -8], [-10, -2]], fill('#d97706'));
    // Haunch thigh + rear paw tucked flush at y=0
    circle(g, -18, -18, 17, fill('#b45309'));
    rr(g, -22, -10, 22, 10, 5); g.fillStyle = fill('#92400e'); g.fill();
    // Straight front legs + rounded paws
    seg(g, [[14, -46 + br], [18, -3]], 10, fill('#f59e0b'));
    circle(g, 21, -3, 6, fill('#fef3c7'));
    // Curved chest fur tuft
    if (!silhouette) poly(g, [[18, -56 + br], [32, -40 + br], [20, -24 + br]], '#fef3c7');
  } else {
    // Stand / walk cycle
    const stride = pose === 'walk' ? Math.sin(t * 10) * 12 : 0;
    rr(g, -38, -56 + br, 68, 38, 18); g.fillStyle = fill('#d97706'); g.fill();
    seg(g, [[-24, -24], [-26 - stride, -3]], 10, fill('#92400e'));
    seg(g, [[16, -24], [18 + stride, -3]], 10, fill('#f59e0b'));
    circle(g, -26 - stride, -3, 6, fill('#fef3c7'));
    circle(g, 19 + stride, -3, 6, fill('#fef3c7'));
  }

  // Red collar + engraved 8 YRS brass disc
  const hx = isSit ? 20 : 28, hy = (isSit ? -74 : -68) + br;
  seg(g, [[hx - 16, hy + 16], [hx + 8, hy + 24]], 8, fill('#dc2626'));
  circle(g, hx + 6, hy + 31, 6.5, fill('#fbbf24'));

  // Rounded dog head (ZERO triangle spikes!)
  circle(g, hx, hy, 24, fill('#d97706'));
  // Rounded floppy beagle ear hanging from side of head
  const earLag = (expr === 'whimper' || expr === 'earsDown') ? -0.25 : Math.sin(t * 5) * 0.06;
  g.save();
  g.translate(hx - 10, hy - 8);
  g.rotate(earLag);
  g.fillStyle = fill('#78350f');
  g.beginPath(); g.ellipse(0, 18, 10, 20, 0.15, 0, Math.PI * 2); g.fill();
  g.restore();

  // Muzzle + wet nose + eye
  g.fillStyle = fill('#fef3c7');
  g.beginPath(); g.ellipse(hx + 16, hy + 6, 12, 9, 0, 0, Math.PI * 2); g.fill();
  circle(g, hx + 25, hy + 2, 5, fill('#09070d'));
  if (!silhouette) {
    circle(g, hx + 8, hy - 6, 6.2, '#09070d');
    circle(g, hx + 10, hy - 8, 2.2, '#ffffff');
    if (expr === 'whimper' || expr === 'earsDown') {
      seg(g, [[hx + 1, hy - 14], [hx + 14, hy - 17]], 2.5, '#451a03');
    }
  }
  g.restore();
}

/**
 * Dog Portrait — 5 distinct expressions ('lensContact', 'earsDown', 'headTilt', 'tearDrip', 'sit')
 * ZERO triangle spikes, ZERO trapezoid neck slab, ZERO closed-mouth tongue!
 */
export function drawDogFace(g, cx, cy, r, t = 0, mode = 'lensContact', showTag = false, silhouette = false) {
  const fill = (c) => (silhouette ? '#05070c' : c);
  if (!silhouette) glow(g, cx, cy, r * 1.85, '#fbbf24', 0.25);

  const br = Math.sin(t * 3.5) * 4;
  const tilt = mode === 'headTilt' ? 0.18 : mode === 'earsDown' ? -0.07 : Math.sin(t * 2.2) * 0.03;

  g.save();
  g.translate(cx, cy + br);
  g.rotate(tilt);

  // 1. Curved organic shoulders & chest fur tuft (NO trapezoid slab!)
  g.fillStyle = fill('#b45309');
  g.beginPath(); g.ellipse(0, r * 1.48, r * 0.88, r * 0.72, 0, Math.PI, Math.PI * 2); g.fill();
  if (!silhouette) {
    g.fillStyle = '#fef3c7';
    g.beginPath(); g.ellipse(0, r * 1.25, r * 0.34, r * 0.32, 0, 0, Math.PI * 2); g.fill();
  }

  // 2. Rounded floppy beagle ears hanging from sides with spring physics lag
  const earAng = (mode === 'earsDown' || mode === 'tearDrip') ? 0.38 : 0.16;
  for (const sx of [-1, 1]) {
    g.save();
    g.translate(sx * r * 0.86, -r * 0.22);
    g.rotate(sx * (earAng + Math.sin(t * 4.2 - tilt * 4) * 0.05));
    g.fillStyle = fill('#78350f');
    g.beginPath(); g.ellipse(0, r * 0.56, r * 0.30, r * 0.68, 0, 0, Math.PI * 2); g.fill();
    if (!silhouette) {
      g.strokeStyle = alpha('#fbbf24', 0.45); g.lineWidth = 3;
      g.beginPath(); g.arc(0, r * 0.56, r * 0.29, -Math.PI * 0.35, Math.PI * 0.35); g.stroke();
    }
    g.restore();
  }

  // 3. Smooth rounded head + stroke-based fur texture (ZERO triangle spikes!)
  circle(g, 0, 0, r, silhouette ? '#05070c' : radGrad(g, -r * 0.2, -r * 0.25, r * 0.1, r * 1.15, ['#fbbf24', '#d97706', '#92400e']));
  if (!silhouette) {
    const fr = rng(55);
    g.lineCap = 'round';
    for (let i = 0; i < 24; i++) {
      const fx = (fr() - 0.5) * r * 1.35, fy = (fr() - 0.6) * r * 1.0;
      seg(g, [[fx, fy], [fx + (fx > 0 ? 7 : -7), fy + 11]], 2.2, alpha('#fde68a', 0.28));
    }
    // 4. 3D Muzzle + Wet Nose + Whiskers (clean closed worried mouth, NO tongue!)
    g.fillStyle = radGrad(g, 0, r * 0.35, r * 0.05, r * 0.55, ['#fffbeb', '#fef3c7', '#fde68a']);
    g.beginPath(); g.ellipse(0, r * 0.42, r * 0.48, r * 0.35, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#78350f'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(0, r * 0.38); g.lineTo(0, r * 0.54);
    g.moveTo(-r * 0.15, r * 0.60); g.quadraticCurveTo(0, r * 0.52, r * 0.15, r * 0.60); g.stroke();

    g.fillStyle = '#09070d';
    g.beginPath(); g.ellipse(0, r * 0.26, r * 0.20, r * 0.13, 0, 0, Math.PI * 2); g.fill();
    circle(g, -r * 0.06, r * 0.22, r * 0.045, 'rgba(255,255,255,0.75)');
    for (const sx of [-1, 1]) {
      for (let w = 0; w < 3; w++) seg(g, [[sx * r * 0.28, r * (0.36 + w * 0.07)], [sx * r * 0.68, r * (0.30 + w * 0.10)]], 1.8, alpha('#78350f', 0.65));
    }

    // 5. Begging Puppy Eyes (2 catchlights + blink + worried brows + tear drip)
    const bl = blinkAt(t, 3.2, 0.12);
    const eyeY = -r * 0.14;
    for (const sx of [-1, 1]) {
      const ex = sx * r * 0.36;
      if (bl) seg(g, [[ex - r * 0.16, eyeY], [ex + r * 0.16, eyeY]], r * 0.05, '#09070d');
      else {
        circle(g, ex, eyeY, r * 0.21, '#09070d');
        circle(g, ex - r * 0.06, eyeY - r * 0.07, r * 0.075, '#ffffff');
        circle(g, ex + r * 0.06, eyeY + r * 0.06, r * 0.032, 'rgba(255,255,255,0.8)');
      }
      if (mode === 'tearDrip' || mode === 'earsDown' || mode === 'lensContact') {
        g.fillStyle = 'rgba(186,230,253,0.88)';
        g.beginPath(); g.ellipse(ex + sx * r * 0.12, eyeY + r * 0.22, r * 0.04, r * 0.065, 0.2, 0, Math.PI * 2); g.fill();
      }
      seg(g, [[ex - sx * r * 0.17, eyeY - r * 0.32], [ex + sx * r * 0.15, eyeY - r * 0.23]], r * 0.055, '#451a03');
    }
  }

  // 6. Red collar + engraved 8 YRS metal disc
  seg(g, [[-r * 0.56, r * 0.88], [r * 0.56, r * 0.88]], r * 0.15, fill('#dc2626'));
  if (showTag) {
    const sw = Math.sin(t * 5.2) * 0.16;
    g.save(); g.translate(0, r * 0.96); g.rotate(sw);
    circle(g, 0, r * 0.25, r * 0.23, fill('#fbbf24'));
    if (!silhouette) {
      ring(g, 0, r * 0.25, r * 0.23, 4, '#92400e');
      text(g, '8 YRS', 0, r * 0.25, { size: r * 0.12, weight: 900, color: '#451a03', align: 'center', font: FONTS.ui });
    }
    g.restore();
  }
  g.restore();
}

// ============================================================================
// D) DOORS & E) LEVER MECHANISM (Supports Neutral Grey & Silhouette)
// ============================================================================

export function drawDetailedDoor(g, cx, cy, s = 1, t = 0, variant = 'dog', lightOn = true, silhouette = false) {
  const warm = variant === 'dog';
  const fill = (c) => (silhouette ? '#05070c' : c);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  // Door frame & wooden door
  const dw = 240, dh = 460;
  rr(g, -dw * 0.5 - 10, -dh - 10, dw + 20, dh + 10, 10); g.fillStyle = fill(warm ? '#29170c' : '#0f172a'); g.fill();
  rr(g, -dw * 0.5, -dh, dw, dh, 8); g.fillStyle = fill(warm ? '#452614' : '#1e293b'); g.fill();
  if (!silhouette) {
    for (let gx = -dw * 0.5 + 24; gx < dw * 0.5; gx += 32) seg(g, [[gx, -dh + 10], [gx, -10]], 2, alpha('#09070d', 0.28));
    for (const hy of [-dh + 80, -dh * 0.5, -90]) { rr(g, -dw * 0.5 - 4, hy, 12, 28, 2); g.fillStyle = '#94a3b8'; g.fill(); }
    circle(g, dw * 0.5 - 32, -dh * 0.46, 11, '#fbbf24');

    // Window
    rr(g, -75, -dh + 48, 150, 130, 8);
    g.fillStyle = lightOn ? (warm ? '#fde68a' : '#1e3a5f') : '#090d16'; g.fill();
    g.strokeStyle = '#94a3b8'; g.lineWidth = 4; g.stroke();
    if (warm && lightOn) {
      poly(g, [[-75, -dh + 48], [-32, -dh + 48], [-52, -dh + 178], [-75, -dh + 178]], alpha('#d97706', 0.55));
      poly(g, [[75, -dh + 48], [32, -dh + 48], [52, -dh + 178], [75, -dh + 178]], alpha('#d97706', 0.55));
    } else if (!warm) {
      rr(g, -30, -dh + 82, 60, 70, 3); g.fillStyle = '#f8fafc'; g.fill();
      circle(g, -10, -dh + 105, 6, '#3b82f6'); circle(g, 12, -dh + 112, 5, '#ef4444');
      seg(g, [[-10, -dh + 111], [-10, -dh + 132]], 2, '#3b82f6'); seg(g, [[12, -dh + 117], [12, -dh + 134]], 2, '#ef4444');
    }

    // Porch lamp + moths
    if (lightOn) {
      glow(g, 0, -dh - 42, 170, warm ? '#fbbf24' : '#7ee8ff', 0.30);
      circle(g, 0, -dh - 42, 13, warm ? '#fef08a' : '#bae6fd');
      for (let m = 0; m < 3; m++) circle(g, Math.cos(t * (3 + m) + m * 2) * (22 + m * 8), -dh - 42 + Math.sin(t * (4 + m)) * 12, 2.5, '#fef3c7');
    } else {
      circle(g, 0, -dh - 42, 13, '#334155');
    }
    if (warm) {
      for (let sc = 0; sc < 4; sc++) seg(g, [[-75 + sc * 12, -95], [-70 + sc * 12, -45]], 2.5, '#78350f');
      rr(g, -170, -22, 60, 22, 6); g.fillStyle = '#94a3b8'; g.fill();
    }
  } else {
    // Silhouette details (lamp + bowl + mailbox)
    circle(g, 0, -dh - 42, 13, '#05070c');
    rr(g, dw * 0.5 + 16, -dh * 0.65, 36, 56, 4); g.fillStyle = '#05070c'; g.fill();
  }
  g.restore();
}

export function drawLeverMechanism(g, cx, cy, s = 1, t = 0, silhouette = false) {
  const fill = (c) => (silhouette ? '#05070c' : c);
  const shakeX = Math.sin(t * 36) * 4;
  g.save();
  g.translate(cx + shakeX, cy);
  g.scale(s, s);

  // Heavy bolted iron base plate + linkage tie-rod + pivot bolt
  rr(g, -130, 80, 260, 52, 10); g.fillStyle = fill('#1e293b'); g.fill();
  if (!silhouette) { g.strokeStyle = '#64748b'; g.lineWidth = 3; g.stroke(); }
  seg(g, [[0, 92], [185, 114]], 14, fill('#475569'));
  circle(g, 0, 92, 18, fill('#334155'));

  // Rusted shaft + red handle + aligned gloved hand
  const ang = -0.22 + Math.sin(t * 24) * 0.04;
  g.rotate(ang);
  seg(g, [[0, 92], [0, -180]], 24, fill('#475569'));
  if (!silhouette) seg(g, [[-6, 92], [-6, -180]], 5, '#94a3b8');
  rr(g, -30, -220, 60, 115, 20); g.fillStyle = fill('#dc2626'); g.fill();

  if (!silhouette) {
    drawHandGrip(g, 0, -162, { s: 1.5, sleeveColor: '#1e56a0', skin: '#0e0b12', rim: '#ffaa00' });
    const sy = lerp(-185, -105, (t * 0.8) % 1);
    circle(g, 30, sy, 6.5, '#93c5fd'); circle(g, 28, sy - 2, 2.2, '#ffffff');
  } else {
    rr(g, -42, -190, 84, 58, 16); g.fillStyle = '#05070c'; g.fill();
  }
  g.restore();
}
