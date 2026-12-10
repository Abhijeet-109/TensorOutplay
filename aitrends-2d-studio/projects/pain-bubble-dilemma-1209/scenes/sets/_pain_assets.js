// scenes/sets/_pain_assets.js — Micro-detailed assets for pain-bubble-dilemma-1209
// Deterministic (seeded rng only), cam.x/y/z/r applied, paw-shaped translucent Pain Bubble, real anatomy & architecture.
import { rng, clamp, lerp, rr, FONTS, text, layer } from '/engine/core.js';

export const LOOP_STATE = {
  gy: 1360,
  heroX: 540,
  heroS: 1.55,
  clockMin: 0,
};

export function walkCycle(t) {
  const ph = t * 7.5;
  const s = Math.sin(ph), c = Math.cos(ph);
  const bob = Math.abs(c) * 4;
  return {
    head: [5, -208 - bob], sh: [2, -174 - bob], hip: [0, -100 - bob],
    eF: [9 - s * 16, -137 - bob], hF: [13 - s * 24, -101 - bob + Math.abs(s) * 7],
    eB: [-7 + s * 16, -136 - bob], hB: [-9 + s * 24, -100 - bob + Math.abs(s) * 7],
    kF: [6 + s * 18, -50 - Math.max(0, s) * 9], fF: [3 + s * 24, -Math.max(0, c) * 9],
    kB: [-6 - s * 18, -50 - Math.max(0, -s) * 9], fB: [-11 - s * 24, -Math.max(0, -c) * 9],
  };
}

export function drawWallClock(g, x, y, r = 54, hour = 3, min = 0) {
  g.save();
  g.translate(x, y);
  // Subtle drop shadow
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.beginPath(); g.arc(3, 5, r + 3, 0, Math.PI * 2); g.fill();
  // Metallic bezel
  const bz = g.createLinearGradient(-r, -r, r, r);
  bz.addColorStop(0, '#94a3b8'); bz.addColorStop(1, '#334155');
  g.fillStyle = '#0f172a';
  g.strokeStyle = bz;
  g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.strokeStyle = i % 3 === 0 ? '#f8fafc' : '#64748b';
    g.lineWidth = i % 3 === 0 ? 3 : 1.5;
    g.beginPath();
    g.moveTo(Math.cos(a) * (r - 11), Math.sin(a) * (r - 11));
    g.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
    g.stroke();
  }
  const ha = ((hour % 12) + min / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const ma = (min / 60) * Math.PI * 2 - Math.PI / 2;
  g.strokeStyle = '#f8fafc'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ha) * r * 0.5, Math.sin(ha) * r * 0.5); g.stroke();
  g.strokeStyle = '#ef4444'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ma) * r * 0.76, Math.sin(ma) * r * 0.76); g.stroke();
  g.fillStyle = '#ef4444';
  g.beginPath(); g.arc(0, 0, 4.5, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawPainRoomSet(g, W, H, cam, t, opt = {}) {
  const safeT = Number.isFinite(t) ? t : 0;
  const gy = opt.gy ?? 1360;
  const cz = cam?.z || 1;
  const redPulse = 0.24 + 0.12 * Math.sin(safeT * 4.5);

  g.save();
  g.translate(W / 2 + (cam?.x || 0) * 0.4, H / 2 + (cam?.y || 0) * 0.4);
  if (cam?.r) g.rotate(cam.r);
  g.scale(cz, cz);
  g.translate(-W / 2, -H / 2);

  // Dark red-black clinic/bedroom wall
  const wall = g.createLinearGradient(0, 0, 0, gy);
  wall.addColorStop(0, '#07060d');
  wall.addColorStop(0.55, '#140b18');
  wall.addColorStop(1, '#240c16');
  g.fillStyle = wall;
  g.fillRect(-260, -260, W + 520, H + 520);

  // Mid Plane: Wainscoting, curtains + moonlight window, wall clock, bed/desk, clinic door
  layer(g, cam, 0.55, () => {
    // Subtle vertical wallpaper lines
    g.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    g.lineWidth = 2;
    for (let x = -120; x <= W + 120; x += 96) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, gy); g.stroke();
    }
    // Wainscot wood paneling
    g.fillStyle = '#120c18';
    g.fillRect(-200, gy - 190, W + 400, 190);
    g.strokeStyle = 'rgba(239, 68, 68, 0.25)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-200, gy - 190); g.lineTo(W + 400, gy - 190); g.stroke();

    // Tall Moonlight Window (left-center) + drapes
    const wx = 170, wy = 430, ww = 230, wh = 400;
    const wg = g.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, '#0f172a');
    wg.addColorStop(1, '#4c0f22');
    g.fillStyle = wg;
    rr(g, wx, wy, ww, wh, 10); g.fill();
    g.strokeStyle = '#334155'; g.lineWidth = 8;
    rr(g, wx, wy, ww, wh, 10); g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh);
    g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2);
    g.stroke();
    // Side drapes
    g.fillStyle = '#1f1224';
    rr(g, wx - 28, wy - 10, 44, wh + 30, 8); g.fill();
    rr(g, wx + ww - 16, wy - 10, 44, wh + 30, 8); g.fill();

    // Window light beam onto floor
    const beam = g.createLinearGradient(wx, wy + wh, wx + 180, gy);
    beam.addColorStop(0, `rgba(239, 68, 68, ${redPulse * 0.65})`);
    beam.addColorStop(1, 'rgba(239, 68, 68, 0)');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx + ww, wy + wh);
    g.lineTo(wx + ww + 230, gy);
    g.lineTo(wx - 40, gy);
    g.closePath();
    g.fill();

    // Clinic/Bedroom Cot on left-mid floor for lived-in scale
    g.fillStyle = '#1e1626';
    rr(g, 90, gy - 95, 290, 42, 8); g.fill();
    g.fillStyle = '#33243f';
    rr(g, 98, gy - 115, 76, 26, 10); g.fill(); // pillow
    g.fillStyle = '#0f0b14';
    g.fillRect(102, gy - 55, 14, 55);
    g.fillRect(354, gy - 55, 14, 55);

    // Clinic Door (right side) with paneled recesses & brass knob
    if (opt.showDoor !== false) {
      const dx = 770, dy = gy - 430;
      g.fillStyle = '#1a1426';
      rr(g, dx, dy, 195, 430, 8); g.fill();
      g.strokeStyle = '#334155'; g.lineWidth = 6;
      rr(g, dx, dy, 195, 430, 8); g.stroke();
      g.strokeStyle = 'rgba(148, 163, 184, 0.22)'; g.lineWidth = 2.5;
      rr(g, dx + 26, dy + 32, 143, 150, 4); g.stroke();
      rr(g, dx + 26, dy + 215, 143, 175, 4); g.stroke();
      g.fillStyle = '#fbbf24';
      g.beginPath(); g.arc(dx + 28, dy + 225, 8, 0, Math.PI * 2); g.fill();
    }

    // Wall Clock (placed cleanly at y=490 inside safe headroom!)
    if (opt.showClock !== false) {
      drawWallClock(g, 565, 490, 54, opt.hour ?? 3, opt.min ?? 0);
      text(g, opt.clockLabel ?? '3:00 AM', 565, 570, {
        size: 22, weight: 800, color: '#ef4444', font: FONTS.ui, align: 'center', isTitle: false,
      });
    }
  });

  // Hardwood floor planks + ambient crimson pain motes
  layer(g, cam, 1.0, () => {
    const fl = g.createLinearGradient(0, gy, 0, H);
    fl.addColorStop(0, '#1e101b');
    fl.addColorStop(1, '#060409');
    g.fillStyle = fl;
    g.fillRect(-260, gy, W + 520, H - gy + 260);
    g.strokeStyle = 'rgba(239, 68, 68, 0.35)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-260, gy); g.lineTo(W + 520, gy); g.stroke();

    // Subtle perspective floorboards
    g.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    g.lineWidth = 1.5;
    for (let i = -3; i <= 10; i++) {
      const fx = i * 130;
      g.beginPath(); g.moveTo(fx, gy); g.lineTo(fx + (fx - W / 2) * 0.45, H + 100); g.stroke();
    }

    const r = rng(303);
    for (let i = 0; i < 34; i++) {
      const px = ((r() * W + safeT * (75 + r() * 65)) % (W + 100)) - 50;
      const py = ((r() * gy - safeT * (45 + r() * 40)) % gy + gy) % gy;
      const a = 0.25 + 0.35 * Math.sin(safeT * 4 + i);
      g.fillStyle = `rgba(248, 113, 113, ${a})`;
      g.beginPath(); g.arc(px, py, 3.5 + r() * 5, 0, Math.PI * 2); g.fill();
    }
  });
  g.restore();
}

export function drawDayClinicSet(g, W, H, cam, t, opt = {}) {
  const safeT = Number.isFinite(t) ? t : 0;
  const gy = opt.gy ?? 1360;
  const cz = cam?.z || 1;

  g.save();
  g.translate(W / 2 + (cam?.x || 0) * 0.4, H / 2 + (cam?.y || 0) * 0.4);
  if (cam?.r) g.rotate(cam.r);
  g.scale(cz, cz);
  g.translate(-W / 2, -H / 2);

  // Warm golden-day sky
  const sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, '#1e40af');
  sky.addColorStop(0.55, '#60a5fa');
  sky.addColorStop(1, '#fef08a');
  g.fillStyle = sky;
  g.fillRect(-260, -260, W + 520, H + 520);

  // Far Plane: Sunburst, drifting clouds, distant sunlit trees/town silhouettes
  layer(g, cam, 0.3, () => {
    const sg = g.createRadialGradient(840, 360, 20, 840, 360, 440);
    sg.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
    sg.addColorStop(0.35, 'rgba(253, 224, 71, 0.48)');
    sg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    g.fillStyle = sg;
    g.beginPath(); g.arc(840, 360, 440, 0, Math.PI * 2); g.fill();

    g.fillStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 5; i++) {
      const cx = ((120 + i * 260 + safeT * (75 + i * 15)) % (W + 360)) - 180;
      const cy = 250 + (i % 3) * 95;
      g.beginPath();
      g.ellipse(cx, cy, 165, 32, 0, 0, Math.PI * 2);
      g.ellipse(cx + 62, cy - 14, 98, 24, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Distant sunlit trees & town skyline on right
    g.fillStyle = '#3b5278';
    g.fillRect(620, gy - 340, 140, 340);
    g.fillRect(780, gy - 420, 160, 420);
    g.fillRect(960, gy - 290, 140, 290);
    g.fillStyle = '#2d4b3e';
    g.beginPath(); g.arc(640, gy - 110, 110, 0, Math.PI * 2); g.arc(920, gy - 130, 130, 0, Math.PI * 2); g.fill();
  });

  // Mid Plane: Detailed Clinic Architecture (brick/stone courses, cornice, striped awning, windows, double glass doors, planters)
  layer(g, cam, 0.65, () => {
    const bx = 65, bw = 490, bh = 620;
    const bld = g.createLinearGradient(bx, gy - bh, bx + bw, gy);
    bld.addColorStop(0, '#f8fafc');
    bld.addColorStop(1, '#cbd5e1');
    g.fillStyle = bld;
    rr(g, bx, gy - bh, bw, bh, 8); g.fill();

    // Subtle stone masonry courses
    g.strokeStyle = 'rgba(100, 116, 139, 0.16)';
    g.lineWidth = 1.5;
    for (let y = gy - bh + 60; y < gy; y += 52) {
      g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + bw, y); g.stroke();
    }

    // Roof parapet & warm cornice trim
    g.fillStyle = '#1e293b';
    rr(g, bx - 18, gy - bh - 34, bw + 36, 40, 6); g.fill();
    g.fillStyle = '#475569';
    g.fillRect(bx - 10, gy - bh - 8, bw + 20, 10);

    // Illuminated Red Medical Cross Signboard
    g.fillStyle = '#0f172a';
    rr(g, bx + bw / 2 - 58, gy - bh + 28, 116, 116, 16); g.fill();
    g.strokeStyle = '#ef4444'; g.lineWidth = 3;
    rr(g, bx + bw / 2 - 58, gy - bh + 28, 116, 116, 16); g.stroke();
    g.fillStyle = '#ef4444';
    rr(g, bx + bw / 2 - 12, gy - bh + 50, 24, 72, 4); g.fill();
    rr(g, bx + bw / 2 - 36, gy - bh + 74, 72, 24, 4); g.fill();

    // Multi-pane side windows with sky reflection
    for (const wx of [bx + 34, bx + bw - 124]) {
      g.fillStyle = '#0f172a';
      rr(g, wx, gy - bh + 185, 90, 125, 6); g.fill();
      g.fillStyle = 'rgba(125, 211, 252, 0.35)';
      rr(g, wx + 8, gy - bh + 193, 74, 109, 4); g.fill();
      g.strokeStyle = '#e2e8f0'; g.lineWidth = 3;
      g.beginPath();
      g.moveTo(wx + 45, gy - bh + 193); g.lineTo(wx + 45, gy - bh + 302);
      g.moveTo(wx + 8, gy - bh + 247); g.lineTo(wx + 82, gy - bh + 247);
      g.stroke();
    }

    // Striped Clinic Canopy/Awning over Entrance
    const awX = bx + bw / 2 - 105, awY = gy - 360, awW = 210, awH = 44;
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 === 0 ? '#dc2626' : '#f8fafc';
      g.fillRect(awX + i * (awW / 6), awY, awW / 6, awH);
    }
    g.strokeStyle = '#7f1d1d'; g.lineWidth = 2;
    g.strokeRect(awX, awY, awW, awH);

    // Double Glass Clinic Doors + Brass Handles
    const dx = bx + bw / 2 - 78, dy = gy - 315, dw = 156, dh = 315;
    g.fillStyle = '#0f172a';
    rr(g, dx, dy, dw, dh, 6); g.fill();
    g.fillStyle = 'rgba(253, 224, 71, 0.25)';
    rr(g, dx + 10, dy + 14, dw / 2 - 14, dh - 45, 4); g.fill();
    rr(g, dx + dw / 2 + 4, dy + 14, dw / 2 - 14, dh - 45, 4); g.fill();
    g.fillStyle = '#fbbf24';
    g.fillRect(dx + dw / 2 - 10, dy + 150, 5, 36);
    g.fillRect(dx + dw / 2 + 5, dy + 150, 5, 36);

    // Potted Planters flanking doorway
    for (const px of [dx - 46, dx + dw + 14]) {
      g.fillStyle = '#78350f';
      rr(g, px, gy - 44, 34, 44, 4); g.fill();
      g.fillStyle = '#16a34a';
      g.beginPath(); g.arc(px + 17, gy - 58, 22, 0, Math.PI * 2); g.fill();
    }
  });

  // Ground Plane: Warm sunlit pavement & cobblestone step
  layer(g, cam, 1.0, () => {
    const grd = g.createLinearGradient(0, gy, 0, H);
    grd.addColorStop(0, '#475569');
    grd.addColorStop(1, '#0f172a');
    g.fillStyle = grd;
    g.fillRect(-260, gy, W + 520, H - gy + 260);
    g.strokeStyle = '#fde047';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-260, gy); g.lineTo(W + 520, gy); g.stroke();

    const r = rng(515);
    for (let i = 0; i < 28; i++) {
      const lx = ((r() * W + safeT * (110 + r() * 80)) % (W + 100)) - 50;
      const ly = 200 + r() * (gy - 200);
      g.fillStyle = `rgba(254, 240, 138, ${0.35 + 0.35 * Math.sin(safeT * 4 + i)})`;
      g.beginPath(); g.arc(lx, ly, 4 + r() * 4, 0, Math.PI * 2); g.fill();
    }
  });
  g.restore();
}

// Translucent Cat/Bear-Paw Shaped Pain Bubble (matched to user's reference!)
export function drawPainBubble(g, x, y, r = 64, t = 0, opt = {}) {
  const safeT = Number.isFinite(t) ? t : 0;
  const baseR = Number.isFinite(r) && r > 1 ? r : 40;
  const sx = Number.isFinite(x) ? x : 540;
  const sy = Number.isFinite(y) ? y : 960;
  const pulse = 1 + 0.05 * Math.sin(safeT * 7.5 + (opt.phase || 0));
  const rad = baseR * pulse;
  g.save();
  g.translate(sx, sy);

  // Toe-pad offsets arcing cleanly along top of the main bubble
  const toes = [
    { a: -2.35, dist: 1.08, tr: 0.32 },
    { a: -1.82, dist: 1.12, tr: 0.34 },
    { a: -1.32, dist: 1.12, tr: 0.34 },
    { a: -0.79, dist: 1.08, tr: 0.32 },
  ];

  // Outer crimson-pink glow aura
  const aura = g.createRadialGradient(0, 0, rad * 0.5, 0, 0, rad * 1.95);
  aura.addColorStop(0, 'rgba(244, 63, 94, 0.42)');
  aura.addColorStop(1, 'rgba(244, 63, 94, 0)');
  g.fillStyle = aura;
  g.beginPath(); g.arc(0, 0, rad * 1.95, 0, Math.PI * 2); g.fill();

  // Helper to paint translucent Fresnel glass sphere (transparent center!)
  const paintOrb = (ox, oy, orad) => {
    const body = g.createRadialGradient(ox - orad * 0.25, oy - orad * 0.25, orad * 0.1, ox, oy, orad);
    body.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    body.addColorStop(0.55, 'rgba(244, 63, 94, 0.22)');
    body.addColorStop(0.84, 'rgba(225, 29, 72, 0.62)');
    body.addColorStop(1, 'rgba(254, 205, 211, 0.92)');
    g.fillStyle = body;
    g.beginPath(); g.arc(ox, oy, orad, 0, Math.PI * 2); g.fill();

    // Specular highlight crescent
    g.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    g.lineWidth = Math.max(1.5, orad * 0.065);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(ox, oy, orad * 0.80, Math.PI * 1.12, Math.PI * 1.46);
    g.stroke();
  };

  // Draw 4 toe pads behind/merged into top edge, then main palm sphere
  for (const tp of toes) {
    const tx = Math.cos(tp.a) * rad * tp.dist;
    const ty = Math.sin(tp.a) * rad * tp.dist;
    paintOrb(tx, ty, rad * tp.tr);
  }
  paintOrb(0, 0, rad);

  // Subtle internal crimson pain pulse wisp inside main sphere
  g.strokeStyle = 'rgba(253, 164, 175, 0.45)';
  g.lineWidth = Math.max(1.5, rad * 0.045);
  const a0 = safeT * 2.6;
  g.beginPath(); g.arc(0, 0, rad * 0.45, a0, a0 + 1.7); g.stroke();

  g.restore();
}

export function drawMacroAnatomyInsert(g, kind, cx, cy, s = 1, t = 0, progVal = 0.5) {
  const k = clamp(progVal, 0, 1);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  // Dark medical glass medallion
  g.fillStyle = 'rgba(10, 15, 28, 0.94)';
  g.strokeStyle = k > 0.6 ? '#22c55e' : '#ef4444';
  g.lineWidth = 4;
  g.beginPath(); g.arc(0, 0, 175, 0, Math.PI * 2); g.fill(); g.stroke();

  if (kind === 'bone') {
    // Real Anatomical Femur/Humerus Silhouette (condyle knobs + narrow diaphysis + cortical shading)
    const boneGrad = g.createLinearGradient(0, -45, 0, 45);
    boneGrad.addColorStop(0, '#f8fafc');
    boneGrad.addColorStop(0.55, '#e2e8f0');
    boneGrad.addColorStop(1, '#94a3b8');
    g.fillStyle = boneGrad;
    g.beginPath();
    // Top contour from left condyles across shaft to right condyles
    g.moveTo(-105, -24);
    g.bezierCurveTo(-132, -48, -142, -12, -120, 0);
    g.bezierCurveTo(-142, 12, -132, 48, -105, 24);
    g.quadraticCurveTo(-78, 14, -40, 14);
    g.lineTo(40, 14);
    g.quadraticCurveTo(78, 14, 105, 24);
    g.bezierCurveTo(132, 48, 142, 12, 120, 0);
    g.bezierCurveTo(142, -12, 132, -48, 105, -24);
    g.quadraticCurveTo(78, -14, 40, -14);
    g.lineTo(-40, -14);
    g.quadraticCurveTo(-78, -14, -105, -24);
    g.closePath();
    g.fill();

    // Jagged fracture crack knitting closed
    if (k < 0.85) {
      g.strokeStyle = k > 0.55 ? '#4ade80' : '#ef4444';
      g.lineWidth = 4 * (1 - k * 0.75);
      g.beginPath(); g.moveTo(-8, -16); g.lineTo(6, -3); g.lineTo(-4, 6); g.lineTo(5, 16); g.stroke();
    }
    text(g, k > 0.7 ? 'BONE HEALED' : 'FRACTURE', 0, 102, {
      size: 24, weight: 900, color: k > 0.7 ? '#4ade80' : '#ef4444', font: FONTS.ui, align: 'center', isTitle: false,
    });
  } else if (kind === 'fever') {
    // Graduated glass thermometer dropping 104.2F -> 98.6F
    g.fillStyle = '#1e293b';
    rr(g, -22, -110, 44, 175, 22); g.fill();
    g.strokeStyle = '#64748b'; g.lineWidth = 2;
    for (let i = -85; i <= 35; i += 20) {
      g.beginPath(); g.moveTo(10, i); g.lineTo(22, i); g.stroke();
    }
    const fillH = lerp(130, 58, k);
    g.fillStyle = k > 0.6 ? '#22c55e' : '#ef4444';
    rr(g, -10, 52 - fillH, 20, fillH, 10); g.fill();
    g.beginPath(); g.arc(0, 62, 26, 0, Math.PI * 2); g.fill();
    text(g, `${lerp(104.2, 98.6, k).toFixed(1)}°F`, 0, 125, {
      size: 28, weight: 900, color: '#f8fafc', font: FONTS.ui, align: 'center', isTitle: false,
    });
  } else if (kind === 'spine') {
    // Anatomical vertebrae with spinous processes & intervertebral discs
    for (let i = -3; i <= 3; i++) {
      const bend = (1 - k) * (1 - (i * i) / 12) * 38;
      const vx = -16 + bend, vy = i * 26 - 8;
      g.fillStyle = i === 0 && k < 0.65 ? '#ef4444' : '#e2e8f0';
      rr(g, vx, vy, 38, 16, 5); g.fill();
      // Spinous process protruding back
      g.fillStyle = i === 0 && k < 0.65 ? '#dc2626' : '#cbd5e1';
      rr(g, vx + 36, vy + 4, 18, 8, 3); g.fill();
    }
  }
  g.restore();
}

export function drawPainMeter(g, pct = 0, y = 240, cx = 540) {
  const p = clamp(Number.isFinite(pct) ? pct : 0, 0, 100);
  text(g, 'PAIN ABSORBED', cx, y - 34, {
    size: 24, weight: 800, color: '#94a3b8', font: FONTS.ui, align: 'center', isTitle: false,
  });
  text(g, `${Math.round(p)}%`, cx, y + 18, {
    size: 52, weight: 900, color: p > 60 ? '#ef4444' : '#f59e0b', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.85)', isTitle: false,
  });
  g.fillStyle = 'rgba(15, 23, 42, 0.85)';
  rr(g, cx - 200, y + 50, 400, 14, 7); g.fill();
  if (p > 0.5) {
    g.fillStyle = p > 60 ? '#ef4444' : '#f59e0b';
    rr(g, cx - 200, y + 50, 400 * (p / 100), 14, 7); g.fill();
  }
}
