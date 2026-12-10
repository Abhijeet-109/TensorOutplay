// shared_assets/cast/mother_CANONICAL.js — Canonical Micro-Detailed Caring Mother Character
// Single source of truth for Mother across all studio projects.
// Features: soft parted silver-streaked hair + low bun + gold hairpin, pearl earrings,
// gentle curved caring eyebrows (NEVER villain slant), eyelashes, rosy cheek warmth,
// and consistent dusty-rose knitted cardigan/shawl + cream collar.

import { seg, circle, ring, rr, linGrad, radGrad, alpha, shade } from '/engine/core.js';
import { POSES, drawFigure } from '/engine/rig2d.js';

const MOM_OUTFIT = {
  id: 'mom',
  top: 'hoodie',
  color: '#b84b6e',     // warm dusty-rose knitted cardigan
  color2: '#8a2f4d',
  head: 'none',
  shoes: true,
  shoeColor: '#7c2944',
  emblem: false
};

/**
 * Shared female hair, bun, pearl earrings, eyelashes & caring facial features
 */
function drawMotherHeadFeatures(g, r, o = {}) {
  const { expr = 'loving', talk = 0, blink = 0, rimColor = '#ffc68a', tear = false, silverAmt = 1.0, glasses = false } = o;
  const sa = Math.max(0, Math.min(1, silverAmt));

  // 1. Soft low hair bun (morphs smoothly from silver-grey -> glossy dark black as sa goes 1 -> 0)
  const bx = -r * 0.90;
  const by = r * 0.06;
  circle(g, bx, by, r * 0.42, rimColor);
  const bunCols = sa > 0.5
    ? ['#cbd5e1', '#64748b', '#1e293b']
    : ['#334155', '#181424', '#09070d'];
  circle(g, bx, by, r * 0.39, radGrad(g, bx - r * 0.08, by - r * 0.08, r * 0.05, r * 0.42, bunCols));
  g.strokeStyle = sa > 0.5 ? `rgba(241, 245, 249, ${0.45 + 0.45 * sa})` : 'rgba(148, 163, 184, 0.35)';
  g.lineWidth = Math.max(1.5, r * 0.032);
  g.beginPath(); g.arc(bx, by, r * 0.25, -2.0, 0.7); g.stroke();
  // Gold hairpin
  seg(g, [[bx - r * 0.14, by - r * 0.20], [bx + r * 0.16, by + r * 0.18]], Math.max(1.5, r * 0.028), '#fbbf24');

  // 2. Warm rim + soft matte head
  circle(g, -r * 0.04, -r * 0.02, r * 1.03, rimColor);
  circle(g, 0, 0, r, radGrad(g, -r * 0.22, -r * 0.25, r * 0.1, r * 1.08, ['#1e1b29', '#0f0c14', '#08060b']));

  // 3. Soft parted bangs (silver-grey at sa=1 -> glossy charcoal-black at sa=0, integrated cleanly inside head!)
  g.fillStyle = sa > 0.5 ? '#475569' : '#14111d';
  // Left curtain bang
  g.beginPath();
  g.moveTo(0, -r * 1.02);
  g.quadraticCurveTo(-r * 0.58, -r * 0.95, -r * 0.98, -r * 0.18);
  g.quadraticCurveTo(-r * 0.55, -r * 0.42, 0, -r * 0.62);
  g.closePath();
  g.fill();
  // Right curtain bang
  g.beginPath();
  g.moveTo(0, -r * 1.02);
  g.quadraticCurveTo(r * 0.58, -r * 0.95, r * 0.98, -r * 0.18);
  g.quadraticCurveTo(r * 0.55, -r * 0.42, 0, -r * 0.62);
  g.closePath();
  g.fill();
  // Silver hair streaks (fade out smoothly as hair turns jet black!)
  if (sa > 0.04) {
    g.strokeStyle = `rgba(241, 245, 249, ${(0.88 * sa).toFixed(2)})`;
    g.lineWidth = Math.max(1.5, r * (0.036 + 0.02 * sa));
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-r * 0.14, -r * 0.84); g.quadraticCurveTo(-r * 0.56, -r * 0.68, -r * 0.80, -r * 0.30);
    g.moveTo(r * 0.14, -r * 0.84); g.quadraticCurveTo(r * 0.54, -r * 0.68, r * 0.78, -r * 0.32);
    g.stroke();
  }

  // 4. Pearl stud earrings (female/mother cue)
  for (const side of [-1, 1]) {
    const ex = side * r * 0.96;
    const ey = r * 0.18;
    circle(g, ex, ey, r * 0.075, '#fef3c7');
    circle(g, ex - r * 0.02, ey - r * 0.02, r * 0.028, '#ffffff');
  }

  // 5. Soft rosy cheek warmth
  for (const side of [-1, 1]) {
    const cx = side * r * 0.44;
    const cy = r * 0.16;
    circle(g, cx, cy, r * 0.16, 'rgba(244, 114, 182, 0.22)');
  }

  // 6. Gentle caring eyes + outer eyelashes + caring brows (ALWAYS gentle / \, NEVER angry \ /)
  const eyeY = -r * 0.06;
  const eyeX = r * 0.32;
  const eyeH = r * 0.125 * (1 - blink * 0.92);
  for (const side of [-1, 1]) {
    // Soft eye
    g.fillStyle = '#f8f4ec';
    g.beginPath();
    g.ellipse(side * eyeX, eyeY, r * 0.115, Math.max(1.5, eyeH), 0, 0, Math.PI * 2);
    g.fill();
    if (blink < 0.6) {
      circle(g, side * eyeX, eyeY + r * 0.01, r * 0.045, '#110d16');
      circle(g, side * eyeX - r * 0.02, eyeY - r * 0.02, r * 0.018, '#ffffff');
    }
    // Delicate outer eyelashes (2 short curved strokes on outer corner)
    if (r >= 24) {
      g.strokeStyle = '#f8f4ec';
      g.lineWidth = Math.max(1.2, r * 0.022);
      g.beginPath();
      g.moveTo(side * (eyeX + r * 0.10), eyeY - r * 0.04);
      g.lineTo(side * (eyeX + r * 0.17), eyeY - r * 0.10);
      g.moveTo(side * (eyeX + r * 0.11), eyeY + r * 0.01);
      g.lineTo(side * (eyeX + r * 0.18), eyeY - r * 0.02);
      g.stroke();
    }

    // Caring eyebrows: inner end is HIGHER, outer end gently slopes DOWN (/ \) — warm empathy!
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = Math.max(1.5, r * 0.036);
    g.lineCap = 'round';
    const innerY = eyeY - r * (expr === 'sad' || expr === 'bittersweet' ? 0.24 : 0.21);
    const outerY = eyeY - r * (expr === 'sad' || expr === 'bittersweet' ? 0.16 : 0.17);
    g.beginPath();
    g.moveTo(side * (eyeX - r * 0.13), innerY);
    g.quadraticCurveTo(side * eyeX, eyeY - r * 0.25, side * (eyeX + r * 0.14), outerY);
    g.stroke();
  }

  // Optional thin gold-rimmed reading glasses (aligned cleanly to Mother's eyes)
  if (glasses) {
    g.strokeStyle = '#fde68a';
    g.lineWidth = Math.max(1.5, r * 0.055);
    for (const side of [-1, 1]) {
      g.beginPath(); g.arc(side * eyeX, eyeY, r * 0.18, 0, Math.PI * 2); g.stroke();
    }
    seg(g, [[-eyeX + r * 0.18, eyeY], [eyeX - r * 0.18, eyeY]], Math.max(1.2, r * 0.045), '#fde68a');
  }

  // Optional glistening tear on lower cheek
  if (tear && r >= 30) {
    g.fillStyle = 'rgba(186, 230, 253, 0.85)';
    g.beginPath();
    g.ellipse(eyeX + r * 0.08, eyeY + r * 0.18, r * 0.032, r * 0.052, 0.2, 0, Math.PI * 2);
    g.fill();
  }

  // 7. Gentle loving smile / soft speaking mouth
  const my = r * 0.34;
  if (talk > 0.12) {
    g.fillStyle = '#f8f4ec';
    g.beginPath();
    g.ellipse(0, my, r * 0.11, r * (0.045 + talk * 0.075), 0, 0, Math.PI * 2);
    g.fill();
  } else {
    g.strokeStyle = '#f8f4ec';
    g.lineWidth = Math.max(1.5, r * 0.042);
    g.lineCap = 'round';
    g.beginPath();
    if (expr === 'sad') {
      g.arc(0, my + r * 0.08, r * 0.14, Math.PI * 1.18, Math.PI * 1.82);
    } else {
      // Warm caring smile (gentle curve, bittersweet or loving)
      g.arc(0, my - r * 0.05, r * 0.17, 0.22, Math.PI - 0.22);
    }
    g.stroke();
  }
}

/**
 * Full-body canonical Mother (consistent cardigan, pearl necklace, silver-streaked hair + bun)
 */
export function drawMother(g, o = {}) {
  const {
    x = 540, y = 1620, s = 1.5, facing = 1, rot = 0,
    pose = POSES.stand, expr = 'loving', talk = 0, blink = 0,
    rimColor = '#ffc68a', tear = false, silverAmt = 1.0, glasses = false, alpha: a = 1
  } = o;

  g.save();
  g.globalAlpha *= a;
  if (rot) {
    g.translate(x, y);
    g.rotate(rot);
    g.translate(-x, -y);
  }

  drawFigure(g, {
    x, y, s, facing, pose, outfit: MOM_OUTFIT,
    expr: 'neutral', talk: 0, blink: 0,
    rim: { dir: [facing > 0 ? -0.8 : 0.8, -0.5], color: rimColor }
  });

  // Pearl necklace on chest
  const sx = x + facing * pose.sh[0] * s;
  const sy = y + pose.sh[1] * s + 10 * s;
  for (let i = -2; i <= 2; i++) {
    circle(g, sx + i * 5 * s, sy + (4 - Math.abs(i)) * 2 * s, 2.4 * s, '#fef3c7');
  }

  // Overdraw refined Mother head features cleanly
  const hx = x + facing * pose.head[0] * s;
  const hy = y + pose.head[1] * s;
  g.save();
  g.translate(hx, hy);
  g.scale(facing, 1);
  drawMotherHeadFeatures(g, 26 * s, { expr, talk, blink, rimColor, tear, silverAmt, glasses });
  g.restore();

  g.restore();
}

/**
 * Canonical Mother Close-Up Portrait (consistent rose cardigan/shawl, cream collar, pearls & caring eyes)
 */
export function drawMotherBigFace(g, cx, cy, r, o = {}) {
  const { expr = 'loving', talk = 0, blink = 0, rimColor = '#ffc68a', tilt = 0, tear = false, silverAmt = 1.0, glasses = false } = o;
  g.save();
  g.translate(cx, cy);
  if (tilt) g.rotate(tilt);

  // Consistent warm dusty-rose knitted cardigan/shawl
  const sg = linGrad(g, -r * 1.2, r * 0.9, r * 1.2, r * 1.8, ['#7c2944', '#b84b6e', '#6d213a']);
  g.fillStyle = sg;
  g.beginPath();
  g.ellipse(0, r * 1.65, r * 1.30, r * 0.88, 0, Math.PI, Math.PI * 2);
  g.fill();

  // Cream lace collar + pearl strand
  g.fillStyle = '#f8f4ec';
  g.beginPath();
  g.ellipse(0, r * 0.96, r * 0.74, r * 0.24, 0, 0, Math.PI * 2);
  g.fill();
  for (let i = -3; i <= 3; i++) {
    circle(g, i * r * 0.10, r * (1.14 - Math.abs(i) * 0.025), r * 0.036, '#fef3c7');
  }

  drawMotherHeadFeatures(g, r, { expr, talk, blink, rimColor, tear, silverAmt, glasses });
  g.restore();
}
