// Custom micro-detailed assets for age-transfer (9:16 1080x1920)
// Deterministic rendering: rng(seed) only, zero Math.random()

import { FONTS, clamp, lerp, ease, text, circle, ring, rr, seg, linGrad, radGrad, alpha } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { drawMotherBigFace } from '/shared_assets/cast/mother_CANONICAL.js';

/**
 * Head-clipped silver-grey hair streaks integrated cleanly inside the character's head circle
 * (zero detached tubes or floating tufts outside the silhouette).
 */
export function drawIntegratedSilverHair(g, cx, cy, r, amt = 1) {
  if (amt <= 0.03) return;
  const a = clamp(amt);
  g.save();
  g.translate(cx, cy);
  g.beginPath();
  g.arc(0, 0, r * 0.99, 0, Math.PI * 2);
  g.clip();

  // Subtle parted charcoal-silver hair cap inside top of cranium
  g.fillStyle = alpha('#334155', 0.90 * a);
  g.beginPath();
  g.moveTo(0, -r * 1.02);
  g.quadraticCurveTo(-r * 0.58, -r * 0.95, -r * 0.98, -r * 0.18);
  g.quadraticCurveTo(-r * 0.52, -r * 0.44, 0, -r * 0.62);
  g.closePath();
  g.fill();

  g.beginPath();
  g.moveTo(0, -r * 1.02);
  g.quadraticCurveTo(r * 0.58, -r * 0.95, r * 0.98, -r * 0.18);
  g.quadraticCurveTo(r * 0.52, -r * 0.44, 0, -r * 0.62);
  g.closePath();
  g.fill();

  // Fine silver-grey temple & crown streaks inside the hair
  g.strokeStyle = alpha('#e2e8f0', 0.88 * a);
  g.lineWidth = Math.max(1.5, r * 0.04);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-r * 0.12, -r * 0.85); g.quadraticCurveTo(-r * 0.55, -r * 0.68, -r * 0.82, -r * 0.28);
  g.moveTo(r * 0.12, -r * 0.85); g.quadraticCurveTo(r * 0.55, -r * 0.68, r * 0.82, -r * 0.28);
  g.moveTo(-r * 0.28, -r * 0.72); g.quadraticCurveTo(-r * 0.62, -r * 0.55, -r * 0.88, -r * 0.16);
  g.moveTo(r * 0.28, -r * 0.72); g.quadraticCurveTo(r * 0.62, -r * 0.55, r * 0.88, -r * 0.16);
  g.stroke();

  g.restore();
}

/**
 * Exact shared MC Loop Anchor used in BOTH s012 (end) and s001 (0.00s)
 * Guarantees Frame N-1 == Frame 0 pixel-for-pixel for an invisible loop seam.
 */
export function drawLoopMCAnchor(g, W, H, heroOutfit, t, talkAmt, expr = 'worried', zoomScale = 1.0) {
  // Deep dusk radial backdrop
  const bg = radGrad(g, W / 2, H * 0.48, 40, H * 0.65, ['#161e36', '#0c1020', '#060811']);
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Subtle ambient rim halo behind MC
  const halo = radGrad(g, W / 2, H * 0.52, 120, 480, ['rgba(255,170,0,0.16)', 'rgba(126,232,255,0.06)', 'rgba(0,0,0,0)']);
  g.fillStyle = halo;
  g.fillRect(0, 0, W, H);

  g.save();
  g.translate(W / 2, H * 0.53);
  g.scale(zoomScale, zoomScale);
  bigFace(g, 0, 0, 245, {
    outfit: heroOutfit,
    expr,
    talk: talkAmt,
    blink: blinkAt(t, 3.6, 0.12, 0.9),
    rimColor: '#ffaa00',
    rimSide: -1,
    rim2: { color: '#7ee8ff', side: 1 },
  });
  g.restore();
}

/**
 * Warm dusk living room with floor baseboard, lamp glow, sofa, and framed family photo
 */
export function drawLivingRoom(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0f1424', '#181e34', '#221c2e']);
  g.fillRect(-100, -100, W + 200, GY + 100);

  // Warm floor & baseboard
  g.fillStyle = linGrad(g, 0, GY, 0, H, ['#1c1622', '#100c14']);
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  g.fillStyle = '#2d2336';
  g.fillRect(-100, GY - 18, W + 200, 18);

  // Wall framed photo (warm nostalgia anchor)
  rr(g, 130, 560, 170, 210, 10);
  g.fillStyle = '#1e293b'; g.fill();
  g.strokeStyle = '#d97706'; g.lineWidth = 6; g.stroke();
  circle(g, 195, 650, 22, '#94a3b8');
  circle(g, 240, 665, 18, '#60a5fa');

  // Floor lamp on right with warm light cone
  seg(g, [[935, GY], [935, 720]], 8, '#334155');
  g.fillStyle = '#fbbf24';
  g.beginPath(); g.moveTo(890, 720); g.lineTo(980, 720); g.lineTo(960, 650); g.lineTo(910, 650); g.closePath(); g.fill();
  const cone = radGrad(g, 935, 840, 20, 420, ['rgba(251,191,36,0.20)', 'rgba(251,191,36,0)']);
  g.fillStyle = cone;
  g.fillRect(500, 650, 580, 820);
}

/**
 * Glowing Age Transfer Slider UI (1:1 simple trade: YOU vs MOM)
 */
export function drawAgeSlider(g, cx, cy, h, yearsGiven, locked = false, pulseT = 0) {
  g.save();
  g.translate(cx, cy);
  const frac = clamp(yearsGiven / 20, 0, 1);
  const col = locked ? '#ef4444' : yearsGiven >= 15 ? '#fbbf24' : '#38bdf8';

  // Frosted dark glass card
  rr(g, -135, -h / 2 - 58, 270, h + 135, 24);
  g.fillStyle = 'rgba(10, 14, 28, 0.88)'; g.fill();
  g.strokeStyle = alpha(col, locked ? 0.85 : 0.5); g.lineWidth = locked ? 4 : 2.5; g.stroke();

  // Top label (clear of 100% knob)
  text(g, locked ? 'LOCKED' : 'AGE TRANSFER', 0, -h / 2 - 42, {
    size: 24, weight: 900, color: locked ? '#f87171' : '#e2e8f0', align: 'center', font: FONTS.ui,
  });

  // Track + ticks
  const tw = 24;
  for (let i = 0; i <= 4; i++) {
    const ty = lerp(h / 2, -h / 2, i / 4);
    seg(g, [[-tw / 2 - 26, ty], [-tw / 2 - 6, ty]], 2.5, alpha('#cbd5e1', 0.65));
    seg(g, [[tw / 2 + 6, ty], [tw / 2 + 26, ty]], 2.5, alpha('#cbd5e1', 0.65));
  }
  rr(g, -tw / 2, -h / 2, tw, h, tw / 2);
  g.fillStyle = '#1e293b'; g.fill();

  const fillH = Math.max(18, h * frac);
  rr(g, -tw / 2, h / 2 - fillH, tw, fillH, tw / 2);
  g.fillStyle = col;
  g.shadowColor = col; g.shadowBlur = 18; g.fill(); g.shadowBlur = 0;

  // Draggable glowing knob
  const ky = h / 2 - fillH;
  const pulse = locked ? 1 + Math.sin(pulseT * 18) * 0.08 : 1;
  circle(g, 0, ky, 26 * pulse, '#ffffff');
  ring(g, 0, ky, 26 * pulse, 5, col);

  // Readout
  text(g, `+${Math.round(yearsGiven)} YRS`, 0, h / 2 + 44, {
    size: 34, weight: 900, color: col, align: 'center', font: FONTS.title,
  });
  g.restore();
}

/**
 * 4-Legged Aluminum Medical Walker with tennis-ball front glides & rubber rear tips
 */
export function drawMedicalWalker(g, x, y, s = 1, rot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  const metal = '#cbd5e1', dark = '#64748b';
  // Rear & front tubular legs
  seg(g, [[-44, 0], [-36, -155]], 8, dark);
  seg(g, [[34, 0], [30, -155]], 8, metal);
  seg(g, [[-36, -155], [30, -155]], 10, metal);
  // Padded foam handgrip
  seg(g, [[-18, -155], [22, -155]], 14, '#1e293b');
  // Cross brace
  seg(g, [[-40, -78], [32, -78]], 6, metal);
  // Rubber tip & yellow tennis ball glide
  circle(g, -44, 0, 7, '#0f172a');
  circle(g, 34, -2, 10, '#d9f99d');
  g.restore();
}

/**
 * Luminous youth energy stream flowing from HERO toward MOM
 */
export function drawYouthStream(g, x0, y0, x1, y1, t, strength = 1) {
  g.save();
  for (let i = 0; i < 10; i++) {
    const u = ((t * 0.85 + i * 0.1) % 1);
    const px = lerp(x0, x1, u);
    const py = lerp(y0, y1, u) - Math.sin(u * Math.PI) * 75 + Math.sin(u * 12 + i) * 14;
    const rad = (5 + Math.sin(u * Math.PI) * 8) * strength;
    circle(g, px, py, rad, alpha(i % 2 === 0 ? '#fbbf24' : '#7ee8ff', Math.sin(u * Math.PI) * 0.85));
  }
  g.restore();
}

/**
 * Micro-detailed Canonical Mother Hair Transformation Close-Up (silver-grey -> glossy black inside head & bun)
 */
export function drawMotherHairTransform(g, cx, cy, r, pYoung, t, expr = 'loving') {
  const aura = radGrad(g, cx, cy, r * 0.3, r * 2.1, [
    alpha('#fbbf24', 0.25 * pYoung), alpha('#38bdf8', 0.12 * (1 - pYoung)), 'rgba(0,0,0,0)',
  ]);
  g.fillStyle = aura;
  g.fillRect(cx - r * 2.5, cy - r * 2.5, r * 5, r * 5);

  drawMotherBigFace(g, cx, cy, r, {
    expr: pYoung > 0.65 ? 'loving' : expr,
    blink: blinkAt(t, 3.2, 0.13, 0.4) ? 1 : 0,
    rimColor: '#ffc68a',
    silverAmt: 1.0 - clamp(pYoung),
    glasses: pYoung < 0.35,
  });
}

/**
 * Ornate Hallway Wall Mirror + Micro-Detailed Aged MC Reflection (deep wrinkles + grey temples)
 */
export function drawMirrorScene(g, W, H, GY, ageProg, t, closeup = false) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0d111e', '#161b2e', '#1e1b2c']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = '#120e18';
  g.fillRect(-100, GY, W + 200, H - GY + 200);

  const mx = closeup ? 140 : 210, my = closeup ? 360 : 420;
  const mw = closeup ? 800 : 660, mh = closeup ? 1040 : 880;

  // Mirror glass & brass bevel frame
  g.save();
  rr(g, mx, my, mw, mh, 44);
  g.fillStyle = linGrad(g, mx, my, mx + mw, my + mh, ['#172033', '#243047', '#0f172a']);
  g.fill();
  g.clip();

  // Reflection inside mirror glass
  const rx = mx + mw / 2, ry = my + mh * (closeup ? 0.50 : 0.46), rrFace = closeup ? 230 : 175;
  bigFace(g, rx, ry, rrFace, {
    outfit: { id: 'mc', top: 'hoodie', color: '#1e56a0', color2: '#153e75', emblem: true },
    expr: ageProg > 0.45 ? 'terrified' : 'shocked',
    blink: false,
    rimColor: '#7ee8ff',
    rimSide: 1,
    rim2: { color: '#ffaa00', side: -1 },
  });

  // Micro-detailed aging overlay inside reflection (head-clipped silver hair, forehead furrows, crow's feet, nasolabial lines)
  if (ageProg > 0.05) {
    const a = clamp(ageProg);
    drawIntegratedSilverHair(g, rx, ry, rrFace, a);
    g.save();
    g.translate(rx, ry);

    // Forehead worry furrows
    g.strokeStyle = alpha('#94a3b8', 0.72 * a);
    g.lineWidth = Math.max(2.5, rrFace * 0.024);
    for (const dy of [-0.52, -0.62, -0.71]) {
      g.beginPath();
      g.moveTo(-rrFace * 0.34, rrFace * dy);
      g.quadraticCurveTo(0, rrFace * (dy - 0.04), rrFace * 0.34, rrFace * dy);
      g.stroke();
    }
    // Crow's feet & subtle under-eye bags (clear below white eye circles)
    for (const sx of [-1, 1]) {
      const ex = sx * rrFace * 0.34, ey = -rrFace * 0.14;
      g.beginPath(); g.arc(ex, ey + rrFace * 0.22, rrFace * 0.14, 0.35, Math.PI - 0.35); g.stroke();
      seg(g, [[ex + sx * rrFace * 0.24, ey - rrFace * 0.04], [ex + sx * rrFace * 0.38, ey - rrFace * 0.09]], rrFace * 0.02, alpha('#94a3b8', 0.7 * a));
      seg(g, [[ex + sx * rrFace * 0.24, ey + rrFace * 0.04], [ex + sx * rrFace * 0.37, ey + rrFace * 0.07]], rrFace * 0.02, alpha('#94a3b8', 0.7 * a));
    }
    // Nasolabial smile/worry creases
    for (const sx of [-1, 1]) {
      g.beginPath();
      g.moveTo(sx * rrFace * 0.16, rrFace * 0.08);
      g.quadraticCurveTo(sx * rrFace * 0.32, rrFace * 0.26, sx * rrFace * 0.26, rrFace * 0.44);
      g.stroke();
    }
    g.restore();
  }

  // Diagonal specular glass streaks
  g.strokeStyle = 'rgba(255,255,255,0.11)';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(mx + 60, my + 240); g.lineTo(mx + 290, my + 30);
  g.moveTo(mx + 70, my + 350); g.lineTo(mx + 390, my + 60);
  g.stroke();
  g.restore();

  // Outer brass frame
  rr(g, mx, my, mw, mh, 44);
  g.strokeStyle = '#d97706'; g.lineWidth = 14; g.stroke();
}
