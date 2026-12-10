// shared_assets/cast/sara_CANONICAL.js — Canonical Micro-Detailed Girlfriend Character (SARA)
// Upgraded 2.5D hourglass rig: sculpted sweetheart crop-top, bust contour & rim highlight,
// high-waisted mini-skirt w/ gold belt, heeled boots, layered auburn waves, winged lashes,
// rose-tinted lips & cheeks, gold hoops & necklace. Supports front / threeQuarter / side / back
// and romantic / flirty / wink / guilty / smirk / pleading / shocked expressions.

import { clamp, seg, circle, ring, rr, linGrad, radGrad, alpha } from '/engine/core.js';
import { POSES } from '/engine/rig2d.js';

const PAL = {
  ink: '#0e0b12',
  inkFar: '#261e30',
  skinDark: '#1b1524',
  hairBase: '#271311',
  hairMid: '#3f1c16',
  hairHi: 'rgba(251, 146, 60, 0.48)',
  topBright: '#fb7185',
  topMain: '#e11d48',
  topDark: '#881337',
  skirtMain: '#171426',
  skirtDark: '#0b0914',
  gold: '#fbbf24',
  lipMain: '#fb7185',
  lipDeep: '#e11d48',
  blush: 'rgba(244, 63, 94, 0.34)',
  bootMain: '#9f1239',
  bootSole: '#f8f4ec',
};

function drawLimb(g, a, b, c, w1, w2, col, rimCol = null) {
  if (rimCol) {
    g.strokeStyle = rimCol;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = w1 + 2.4;
    g.beginPath(); g.moveTo(a[0] - 1, a[1]); g.lineTo(b[0] - 1, b[1]); g.stroke();
    g.lineWidth = w2 + 2.2;
    g.beginPath(); g.moveTo(b[0] - 1, b[1]); g.lineTo(c[0] - 1, c[1]); g.stroke();
  }
  g.strokeStyle = col;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = w1;
  g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  g.lineWidth = w2;
  g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.stroke();
}

function drawHeeledBoot(g, foot, dir, isBack, rimColor) {
  const [fx, fy] = foot;
  g.save();
  g.translate(fx, fy);
  g.scale(dir, 1);
  // Subtle stiletto heel + pointed boot silhouette flush at y=0
  g.fillStyle = isBack ? '#6b0f2a' : PAL.bootMain;
  g.beginPath();
  g.moveTo(-9, -22);
  g.lineTo(7, -22);
  g.lineTo(19, -5);
  g.lineTo(19, 0);
  g.lineTo(3, 0);
  g.lineTo(-1, -6);
  g.lineTo(-6, -6);
  g.lineTo(-7, 0);
  g.lineTo(-11, 0);
  g.lineTo(-9, -22);
  g.closePath();
  g.fill();
  // Cream sole accent
  g.fillStyle = PAL.bootSole;
  g.fillRect(3, -2, 16, 2);
  // Gold ankle buckle
  g.fillStyle = PAL.gold;
  g.fillRect(-6, -19, 11, 2.5);
  if (!isBack) {
    g.strokeStyle = rimColor;
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-9, -22); g.lineTo(-9, -6); g.stroke();
  }
  g.restore();
}

export function drawSaraHeadFeatures(g, r, o = {}) {
  const { expr = 'smile', talk = 0, blink = 0, rimColor = '#ffc68a', angle = 'side', sway = 0 } = o;
  const isBack = angle === 'back';
  const isFront = angle === 'front';

  // 1. Flowing layered waves behind head
  g.save();
  if (!o.skipBackHair) {
    g.fillStyle = PAL.hairBase;
    g.beginPath();
    if (isFront || isBack) {
      g.moveTo(-r * 1.15, -r * 0.15);
      g.quadraticCurveTo(-r * 1.35 + sway * 0.4, r * 0.85, -r * 0.92 + sway * 0.6, r * 1.45);
      g.quadraticCurveTo(0, r * 1.28, r * 0.92 + sway * 0.6, r * 1.45);
      g.quadraticCurveTo(r * 1.35 + sway * 0.4, r * 0.85, r * 1.15, -r * 0.15);
      g.arc(0, -r * 0.12, r * 1.12, 0, Math.PI, true);
    } else {
      g.ellipse(-r * 0.34, r * 0.34, r * 1.14, r * 1.16, -0.18, 0, Math.PI * 2);
    }
    g.closePath();
    g.fill();
  }

  // Hair rim & glossy auburn wave strands
  g.strokeStyle = rimColor;
  g.lineWidth = Math.max(1.8, r * 0.04);
  g.beginPath();
  g.arc(0, -r * 0.04, r * 1.04, Math.PI * 0.88, Math.PI * 1.92);
  g.stroke();

  if (isBack) {
    // Back of head: full cascading layered hair + highlight waves
    circle(g, 0, 0, r * 1.02, PAL.hairMid);
    g.strokeStyle = PAL.hairHi;
    g.lineWidth = Math.max(1.6, r * 0.045);
    for (const wx of [-0.45, 0, 0.45]) {
      g.beginPath();
      g.moveTo(r * wx, -r * 0.72);
      g.quadraticCurveTo(r * (wx - 0.16), r * 0.2, r * (wx + 0.08) + sway * 0.4, r * 1.25);
      g.stroke();
    }
    g.restore();
    return;
  }

  // 2. Warm rim + matte 2.5D head
  circle(g, -r * 0.04, -r * 0.02, r * 1.03, rimColor);
  circle(g, 0, 0, r, radGrad(g, -r * 0.22, -r * 0.25, r * 0.1, r * 1.08, ['#221d2e', '#100c16', '#08060b']));

  // 3. Soft rose cheek blush
  const eyeX = isFront ? r * 0.34 : r * 0.31;
  const blushY = r * 0.16;
  for (const side of isFront ? [-1, 1] : [-1, 1]) {
    g.fillStyle = PAL.blush;
    g.beginPath();
    g.ellipse(side * (eyeX + r * 0.06), blushY, r * 0.16, r * 0.08, 0, 0, Math.PI * 2);
    g.fill();
  }

  // 4. Side-swept bangs + auburn highlight streak
  g.fillStyle = PAL.hairMid;
  g.beginPath();
  g.moveTo(-r * 0.18, -r * 1.02);
  g.quadraticCurveTo(r * 0.62, -r * 0.96, r * 1.00, -r * 0.16);
  g.quadraticCurveTo(r * 0.48, -r * 0.48, -r * 0.22, -r * 0.62);
  g.closePath();
  g.fill();

  g.beginPath();
  g.moveTo(-r * 0.18, -r * 1.02);
  g.quadraticCurveTo(-r * 0.76, -r * 0.92, -r * 1.00, -r * 0.12);
  g.quadraticCurveTo(-r * 0.56, -r * 0.44, -r * 0.18, -r * 0.62);
  g.closePath();
  g.fill();

  g.strokeStyle = PAL.hairHi;
  g.lineWidth = Math.max(1.4, r * 0.036);
  g.beginPath();
  g.moveTo(-r * 0.05, -r * 0.86); g.quadraticCurveTo(r * 0.52, -r * 0.68, r * 0.78, -r * 0.28);
  g.stroke();

  // 5. Gold hoop earrings
  for (const side of [-1, 1]) {
    g.strokeStyle = PAL.gold;
    g.lineWidth = Math.max(1.5, r * 0.038);
    g.beginPath();
    g.arc(side * r * 0.96, r * 0.24, r * 0.12, 0, Math.PI * 2);
    g.stroke();
  }

  // 6. Expressive eyes + winged eyelashes + brows
  const eyeY = -r * 0.04;
  const isWink = expr === 'wink' || expr === 'flirty';
  const isGuilty = expr === 'guilty' || expr === 'smirk';
  const isSad = expr === 'sad' || expr === 'pleading';
  const isShocked = expr === 'shocked';
  const eyeH = r * (isShocked ? 0.17 : 0.135) * (1 - blink * 0.92);

  for (const side of [-1, 1]) {
    const ex = side * eyeX;
    // Right eye winks in flirty/wink mode
    if (isWink && side === 1) {
      g.strokeStyle = '#f8f4ec';
      g.lineWidth = Math.max(1.8, r * 0.05);
      g.lineCap = 'round';
      g.beginPath();
      g.arc(ex, eyeY + r * 0.03, r * 0.12, Math.PI * 1.15, Math.PI * 1.85);
      g.stroke();
    } else {
      g.fillStyle = '#f8f4ec';
      g.beginPath();
      g.ellipse(ex, eyeY, r * 0.125, Math.max(1.5, eyeH), 0, 0, Math.PI * 2);
      g.fill();
      if (blink < 0.6) {
        const pupilShift = isGuilty ? r * 0.045 : 0;
        circle(g, ex + pupilShift, eyeY, r * 0.052, '#110d16');
        circle(g, ex + pupilShift - r * 0.02, eyeY - r * 0.02, r * 0.020, '#ffffff');
      }
      // Winged outer eyelash flick
      if (r >= 20) {
        g.strokeStyle = '#f8f4ec';
        g.lineWidth = Math.max(1.3, r * 0.028);
        g.beginPath();
        g.moveTo(ex + side * r * 0.09, eyeY - r * 0.05);
        g.lineTo(ex + side * r * 0.19, eyeY - r * 0.13);
        g.moveTo(ex + side * r * 0.07, eyeY - r * 0.09);
        g.lineTo(ex + side * r * 0.15, eyeY - r * 0.17);
        g.stroke();
      }
    }

    // Shaped feminine eyebrows
    g.strokeStyle = '#f8f4ec';
    g.lineWidth = Math.max(1.5, r * 0.036);
    g.lineCap = 'round';
    g.beginPath();
    if (isSad) {
      g.moveTo(ex - side * r * 0.13, eyeY - r * 0.25);
      g.lineTo(ex + side * r * 0.13, eyeY - r * 0.17);
    } else if (isGuilty && side === 1) {
      g.moveTo(ex - r * 0.13, eyeY - r * 0.26);
      g.lineTo(ex + r * 0.13, eyeY - r * 0.28);
    } else if (isShocked) {
      g.moveTo(ex - r * 0.13, eyeY - r * 0.27);
      g.quadraticCurveTo(ex, eyeY - r * 0.34, ex + r * 0.13, eyeY - r * 0.27);
    } else {
      g.moveTo(ex - r * 0.13, eyeY - r * 0.21);
      g.quadraticCurveTo(ex, eyeY - r * 0.26, ex + r * 0.13, eyeY - r * 0.20);
    }
    g.stroke();
  }

  // 7. Full rose-tinted lips & expressions
  const my = r * 0.36;
  if (talk > 0.12) {
    g.fillStyle = PAL.lipMain;
    g.beginPath();
    g.ellipse(0, my, r * 0.14, r * (0.06 + talk * 0.07), 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#140c14';
    g.beginPath();
    g.ellipse(0, my, r * 0.09, r * (0.02 + talk * 0.05), 0, 0, Math.PI * 2);
    g.fill();
  } else if (isShocked) {
    g.fillStyle = PAL.lipMain;
    g.beginPath();
    g.ellipse(0, my + r * 0.02, r * 0.10, r * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    circle(g, 0, my + r * 0.02, r * 0.055, '#140c14');
  } else if (isSad) {
    g.strokeStyle = PAL.lipMain;
    g.lineWidth = Math.max(1.8, r * 0.052);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, my + r * 0.10, r * 0.14, Math.PI * 1.18, Math.PI * 1.82);
    g.stroke();
  } else if (isGuilty) {
    // Sly asymmetric smirk
    g.strokeStyle = PAL.lipMain;
    g.lineWidth = Math.max(2.0, r * 0.056);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-r * 0.14, my + r * 0.02);
    g.quadraticCurveTo(r * 0.05, my + r * 0.08, r * 0.18, my - r * 0.05);
    g.stroke();
  } else {
    // Full glossy cupid's-bow smile (romantic / flirty / smile)
    g.fillStyle = PAL.lipDeep;
    g.beginPath();
    g.moveTo(-r * 0.18, my - r * 0.02);
    g.quadraticCurveTo(-r * 0.07, my - r * 0.09, 0, my - r * 0.04);
    g.quadraticCurveTo(r * 0.07, my - r * 0.09, r * 0.18, my - r * 0.02);
    g.quadraticCurveTo(0, my + r * 0.16, -r * 0.18, my - r * 0.02);
    g.closePath();
    g.fill();
    // Subtle lip gloss highlight
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath();
    g.ellipse(0, my + r * 0.04, r * 0.07, r * 0.022, 0, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

export function drawSara(g, o = {}) {
  const {
    x = 540, y = 1620, s = 1.5, facing = 1, angle = 'side',
    pose = POSES.stand, expr = 'smile', talk = 0, blink = 0,
    rimColor = '#ffc68a', alpha: a = 1, sway = 0,
  } = o;

  const isFront = angle === 'front';
  const isBack = angle === 'back';
  const isThreeQ = angle === 'threeQuarter';
  const dir = (isFront || isBack) ? 1 : facing;

  g.save();
  g.globalAlpha *= a;

  // Grounded contact shadow
  g.fillStyle = 'rgba(0,0,0,0.36)';
  g.beginPath();
  g.ellipse(x, y + 2, 32 * s, 6 * s, 0, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.translate(x, y);
  g.scale(dir * s, s);

  const p = pose;
  // Determine limb coordinates for front/back vs side/3Q
  const sh = p.sh || [0, -174];
  const hip = p.hip || [0, -100];
  const head = p.head || [3, -208];

  let eB = p.eB, hB = p.hB, eF = p.eF, hF = p.hF;
  let kB = p.kB, fB = p.fB, kF = p.kF, fF = p.fF;

  if (isFront || isBack) {
    eB = [-22, -138]; hB = [-26, -98];
    eF = [22, -138];  hF = [26, -98];
    kB = [-11, -50];  fB = [-12, 0];
    kF = [11, -50];   fF = [12, 0];
  }

  // Far arm & far leg
  drawLimb(g, isFront || isBack ? [-14, sh[1] + 8] : sh, eB, hB, 7, 6, PAL.inkFar);
  drawLimb(g, isFront || isBack ? [-10, hip[1]] : hip, kB, fB, 9.5, 7.5, PAL.inkFar);
  drawHeeledBoot(g, fB, 1, !isFront && !isBack, rimColor);

  // Hourglass Torso (Sweetheart Crop Top + Waist + Mini-Skirt)
  if (isFront || isBack) {
    // Neck & collarbone
    g.strokeStyle = PAL.ink; g.lineWidth = 8.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, head[1] + 22); g.lineTo(0, sh[1]); g.stroke();

    // Fitted sweetheart crop-top
    const topG = linGrad(g, -20, sh[1], 20, hip[1] - 18, [PAL.topBright, PAL.topMain, PAL.topDark]);
    g.fillStyle = topG;
    g.beginPath();
    g.moveTo(-18, sh[1] + 6);
    if (!isBack) {
      g.quadraticCurveTo(-8, sh[1] + 18, 0, sh[1] + 13);
      g.quadraticCurveTo(8, sh[1] + 18, 18, sh[1] + 6);
    } else {
      g.lineTo(18, sh[1] + 6);
    }
    g.quadraticCurveTo(23, sh[1] + 28, 11, sh[1] + 54); // bust to narrow waist
    g.lineTo(-11, sh[1] + 54);
    g.quadraticCurveTo(-23, sh[1] + 28, -18, sh[1] + 6);
    g.closePath();
    g.fill();

    // Sculpted bust curve shading (front / 3Q)
    if (!isBack) {
      g.strokeStyle = 'rgba(255,255,255,0.28)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(-8, sh[1] + 28, 8.5, 0.25, Math.PI - 0.15);
      g.stroke();
      g.beginPath();
      g.arc(8, sh[1] + 28, 8.5, 0.15, Math.PI - 0.25);
      g.stroke();

      // Gold pendant necklace
      g.strokeStyle = PAL.gold; g.lineWidth = 1.3;
      g.beginPath(); g.arc(0, sh[1] + 4, 8, 0.2, Math.PI - 0.2); g.stroke();
      circle(g, 0, sh[1] + 13, 2.2, PAL.gold);
    }

    // Subtle midriff gap
    g.fillStyle = PAL.skinDark;
    g.fillRect(-10.5, sh[1] + 54, 21, 10);

    // High-waisted mini-skirt with hip flare
    g.fillStyle = linGrad(g, -22, hip[1] - 10, 22, hip[1] + 34, ['#27223d', PAL.skirtMain, PAL.skirtDark]);
    g.beginPath();
    g.moveTo(-12, hip[1] - 10);
    g.lineTo(12, hip[1] - 10);
    g.quadraticCurveTo(24, hip[1] + 10, 24, hip[1] + 32);
    g.quadraticCurveTo(0, hip[1] + 36, -24, hip[1] + 32);
    g.quadraticCurveTo(-24, hip[1] + 10, -12, hip[1] - 10);
    g.closePath();
    g.fill();

    // Gold belt trim & buckle
    g.fillStyle = PAL.gold;
    g.fillRect(-12.5, hip[1] - 10, 25, 3);
    if (!isBack) rr(g, -4, hip[1] - 11.5, 8, 6, 1.5), g.fill();
  } else {
    // Side / 3Q hourglass profile with clear bust + hip curve
    const bustBoost = isThreeQ ? 17 : 20;
    g.strokeStyle = PAL.ink; g.lineWidth = 8.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(head[0], head[1] + 22); g.lineTo(sh[0], sh[1]); g.stroke();

    const topG = linGrad(g, -14, sh[1], 18, hip[1] - 16, [PAL.topBright, PAL.topMain, PAL.topDark]);
    g.fillStyle = topG;
    g.beginPath();
    g.moveTo(sh[0] - 12, sh[1] + 4);
    g.lineTo(sh[0] + 10, sh[1] + 4);
    g.quadraticCurveTo(sh[0] + bustBoost + 5, sh[1] + 24, sh[0] + 8, sh[1] + 54);
    g.lineTo(hip[0] - 8, sh[1] + 54);
    g.quadraticCurveTo(sh[0] - 14, sh[1] + 28, sh[0] - 12, sh[1] + 4);
    g.closePath();
    g.fill();

    // Bust specular highlight
    g.strokeStyle = rimColor; g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(sh[0] + 9, sh[1] + 9);
    g.quadraticCurveTo(sh[0] + bustBoost + 4, sh[1] + 24, sh[0] + 9, sh[1] + 42);
    g.stroke();

    // Midriff
    g.fillStyle = PAL.skinDark;
    g.fillRect(hip[0] - 8, sh[1] + 54, 16, 10);

    // Mini-skirt side profile with feminine hip curve
    g.fillStyle = linGrad(g, -14, hip[1] - 10, 18, hip[1] + 34, ['#27223d', PAL.skirtMain, PAL.skirtDark]);
    g.beginPath();
    g.moveTo(hip[0] - 11, hip[1] - 10);
    g.lineTo(hip[0] + 11, hip[1] - 10);
    g.quadraticCurveTo(hip[0] + 19, hip[1] + 12, hip[0] + 20, hip[1] + 32);
    g.lineTo(hip[0] - 20, hip[1] + 32);
    g.quadraticCurveTo(hip[0] - 20, hip[1] + 10, hip[0] - 11, hip[1] - 10);
    g.closePath();
    g.fill();

    // Skirt rim highlight
    g.strokeStyle = rimColor; g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(hip[0] - 11, hip[1] - 10);
    g.quadraticCurveTo(hip[0] - 20, hip[1] + 10, hip[0] - 20, hip[1] + 32);
    g.stroke();

    // Gold belt
    g.fillStyle = PAL.gold;
    g.fillRect(hip[0] - 11, hip[1] - 10, 22, 3);
  }

  // Near leg + heeled boot (with subtle rim highlight)
  drawLimb(g, isFront || isBack ? [10, hip[1]] : hip, kF, fF, 10, 8, PAL.ink, rimColor);
  drawHeeledBoot(g, fF, 1, false, rimColor);

  // Near arm + gold wrist bracelet (with subtle rim highlight)
  drawLimb(g, isFront || isBack ? [14, sh[1] + 8] : sh, eF, hF, 7.5, 6.5, PAL.ink, rimColor);
  circle(g, hF[0], hF[1] - 4, 3.2, PAL.gold);

  // Head
  g.save();
  g.translate(head[0], head[1]);
  drawSaraHeadFeatures(g, 26, { expr, talk, blink, rimColor, angle, sway });
  g.restore();

  g.restore();
  g.restore();
}

export function drawSaraBigFace(g, cx, cy, r, o = {}) {
  const { expr = 'smile', talk = 0, blink = 0, rimColor = '#ffc68a', tilt = 0, sway = 0 } = o;
  g.save();
  g.translate(cx, cy);
  if (tilt) g.rotate(tilt);

  // Back hair behind shoulders
  g.fillStyle = PAL.hairBase;
  g.beginPath();
  g.moveTo(-r * 1.15, -r * 0.15);
  g.quadraticCurveTo(-r * 1.35 + sway * 0.4, r * 0.85, -r * 0.92 + sway * 0.6, r * 1.55);
  g.quadraticCurveTo(0, r * 1.35, r * 0.92 + sway * 0.6, r * 1.55);
  g.quadraticCurveTo(r * 1.35 + sway * 0.4, r * 0.85, r * 1.15, -r * 0.15);
  g.arc(0, -r * 0.12, r * 1.12, 0, Math.PI, true);
  g.closePath();
  g.fill();

  // Off-shoulder / plunging sweetheart crop top in front of back hair
  const sg = linGrad(g, -r * 1.2, r * 0.9, r * 1.2, r * 1.85, [PAL.topDark, PAL.topMain, PAL.topBright]);
  g.fillStyle = sg;
  g.beginPath();
  g.ellipse(0, r * 1.68, r * 1.30, r * 0.90, 0, Math.PI, Math.PI * 2);
  g.fill();

  // Thin shoulder straps
  g.strokeStyle = PAL.topBright;
  g.lineWidth = Math.max(3, r * 0.045);
  g.beginPath();
  g.moveTo(-r * 0.72, r * 0.92); g.lineTo(-r * 0.84, r * 1.26);
  g.moveTo(r * 0.72, r * 0.92);  g.lineTo(r * 0.84, r * 1.26);
  g.stroke();

  // Deep plunging neckline skin/chest area
  const skinG = radGrad(g, 0, r * 1.25, r * 0.08, r * 0.75, ['#2a2138', '#1b1524', '#120d19']);
  g.fillStyle = skinG;
  g.beginPath();
  g.moveTo(-r * 0.66, r * 0.96);
  g.quadraticCurveTo(-r * 0.28, r * 1.30, 0, r * 1.48);
  g.quadraticCurveTo(r * 0.28, r * 1.30, r * 0.66, r * 0.96);
  g.closePath();
  g.fill();

  // Sculpted 2.5D bust curves + cleavage contour + warm rim highlight
  for (const side of [-1, 1]) {
    const bx = side * r * 0.24, by = r * 1.42;
    const bustG = radGrad(g, bx - side * r * 0.04, by - r * 0.08, r * 0.03, r * 0.28, ['#3a2b4a', '#21192c', '#120d19']);
    g.fillStyle = bustG;
    g.beginPath();
    g.arc(bx, by, r * 0.25, Math.PI * 0.95, Math.PI * 2.05);
    g.fill();

    // Subtle upper-curve specular highlight
    g.strokeStyle = 'rgba(255, 198, 138, 0.42)';
    g.lineWidth = Math.max(1.5, r * 0.016);
    g.beginPath();
    g.arc(bx, by, r * 0.24, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();

    // Crimson sweetheart top cup edge tracing the bust
    g.strokeStyle = PAL.topBright;
    g.lineWidth = Math.max(2.2, r * 0.024);
    g.beginPath();
    g.arc(bx, by + r * 0.02, r * 0.27, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
  }

  // Delicate cleavage shadow line
  g.strokeStyle = '#09060e';
  g.lineWidth = Math.max(2, r * 0.02);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, r * 1.34); g.lineTo(0, r * 1.54);
  g.stroke();

  // Delicate gold pendant necklace resting above cleavage
  g.strokeStyle = PAL.gold;
  g.lineWidth = Math.max(2, r * 0.020);
  g.beginPath();
  g.arc(0, r * 0.88, r * 0.36, 0.28, Math.PI - 0.28);
  g.stroke();
  circle(g, 0, r * 1.24, r * 0.038, PAL.gold);

  drawSaraHeadFeatures(g, r, { expr, talk, blink, rimColor, angle: 'front', sway, skipBackHair: true });
  g.restore();
}
