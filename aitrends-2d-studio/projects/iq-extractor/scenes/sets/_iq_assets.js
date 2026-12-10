// Custom micro-detailed assets for iq-extractor
// Deterministic rendering: rng(seed) only, zero Math.random()

import { FONTS, clamp, lerp, rng, text, circle, ring, rr, seg, linGrad, radGrad, alpha } from '/engine/core.js';

/**
 * Futuristic Holographic IQ Transfer Dial with rotating gear ticks, arc meter & lock ring
 */
export function drawIQDial(g, cx, cy, r, t, iqVal = 100, lockP = 0) {
  g.save();
  g.translate(cx, cy);

  const isLow = iqVal < 80;
  const isHigh = iqVal > 120;
  const col = lockP > 0.3 ? '#ef4444' : isLow ? '#ef4444' : isHigh ? '#fbbf24' : '#38bdf8';

  // Outer aura
  const aura = radGrad(g, 0, 0, r * 0.2, r * 1.45, [alpha(col, 0.35), alpha(col, 0.08), 'rgba(0,0,0,0)']);
  circle(g, 0, 0, r * 1.45, aura);

  // Matte dial face
  circle(g, 0, 0, r, radGrad(g, -r * 0.2, -r * 0.2, r * 0.1, r, ['#1e293b', '#0f172a', '#050814']));
  ring(g, 0, 0, r, 6, col);

  // Rotating mechanical gear ticks
  g.save();
  g.rotate(t * (lockP > 0.3 ? 1.8 : 0.45));
  g.strokeStyle = alpha(col, 0.55);
  g.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const len = i % 3 === 0 ? 0.14 : 0.07;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * (0.88 - len), Math.sin(a) * r * (0.88 - len));
    g.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
    g.stroke();
  }
  g.restore();

  // Progress arc (0..200 IQ scale)
  const frac = clamp((iqVal - 20) / 160, 0.08, 0.96);
  g.strokeStyle = col;
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.shadowColor = col;
  g.shadowBlur = 18;
  g.beginPath();
  g.arc(0, 0, r * 0.72, -Math.PI * 0.85, -Math.PI * 0.85 + frac * Math.PI * 1.7);
  g.stroke();
  g.shadowBlur = 0;

  // Digital IQ Readout
  text(g, `${Math.round(iqVal)}`, 0, -8, { size: r * 0.52, weight: 900, color: '#ffffff', align: 'center', font: FONTS.title });
  text(g, 'IQ LEVEL', 0, r * 0.36, { size: r * 0.15, weight: 800, color: col, align: 'center', font: FONTS.ui, spacing: 3 });

  g.restore();
}

/**
 * Classroom chalkboard + exam desk + glowing A+ papers
 */
export function drawExamRoom(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0b1322', '#132038', '#1a2c48']);
  g.fillRect(-100, -100, W + 200, GY + 100);

  // Chalkboard with calculus/physics formulas
  g.fillStyle = '#0f2e22';
  g.strokeStyle = '#78350f';
  g.lineWidth = 10;
  rr(g, 110, 420, W - 220, 420, 10); g.fill(); g.stroke();
  text(g, 'E = mc²   ∫ f(x)dx   Δp·Δx ≥ ħ/2', W * 0.5, 540, { size: 34, weight: 700, color: 'rgba(248, 250, 252, 0.75)', align: 'center', font: FONTS.ui });
  text(g, 'SCORE: 100%  A+', W * 0.5, 690, { size: 64, weight: 900, color: '#22ff99', align: 'center', font: FONTS.title });

  // Floor & Exam Desk
  g.fillStyle = '#111827';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  g.fillStyle = '#92400e';
  rr(g, 240, GY - 185, 600, 28, 6); g.fill();
  g.fillStyle = '#475569';
  g.fillRect(280, GY - 157, 20, 157);
  g.fillRect(780, GY - 157, 20, 157);

  // Glowing A+ test sheets on desk
  g.fillStyle = '#f8fafc';
  rr(g, 450, GY - 200, 160, 18, 3); g.fill();
}

/**
 * Sleek glass kitchen counter + sparking microwave with ice-cream tub (lid on!)
 */
export function drawMicrowaveGag(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0a101d', '#151e32', '#1d2942']);
  g.fillRect(-100, -100, W + 200, GY + 100);

  // Floor & Kitchen Counter
  g.fillStyle = '#0f172a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  g.fillStyle = '#334155';
  rr(g, 380, GY - 210, 620, 210, 10); g.fill();
  g.fillStyle = '#cbd5e1';
  rr(g, 365, GY - 225, 650, 24, 6); g.fill();

  // Microwave Oven on counter
  const mx = 540, my = GY - 420, mw = 340, mh = 195;
  g.fillStyle = '#475569';
  g.strokeStyle = '#94a3b8';
  g.lineWidth = 4;
  rr(g, mx, my, mw, mh, 12); g.fill(); g.stroke();

  // Glowing amber microwave window
  g.fillStyle = '#78350f';
  rr(g, mx + 22, my + 24, 215, 145, 8); g.fill();
  // Ice cream tub inside WITH LID ON!
  g.fillStyle = '#f472b6';
  rr(g, mx + 88, my + 94, 82, 58, 6); g.fill();
  g.fillStyle = '#f8fafc';
  rr(g, mx + 82, my + 82, 94, 16, 4); g.fill();
  text(g, 'ICE CREAM', mx + 129, my + 124, { size: 15, weight: 900, color: '#ffffff', align: 'center', font: FONTS.ui });

  // Electric sparks inside microwave!
  const rand = rng(Math.floor(t * 14) + 55);
  g.strokeStyle = '#fde047';
  g.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const sx = mx + 60 + rand() * 140;
    const sy = my + 50 + rand() * 90;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - 0.5) * 45, sy + (rand() - 0.5) * 45); g.stroke();
  }

  // Keypad
  g.fillStyle = '#0f172a';
  rr(g, mx + 252, my + 24, 68, 145, 6); g.fill();
  text(g, '99:99', mx + 286, my + 52, { size: 18, weight: 800, color: '#ef4444', align: 'center', font: FONTS.ui });
}

/**
 * Dining table with steaming soup bowl + shiny 4-prong silver fork
 */
export function drawSoupForkGag(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0b1120', '#162036', '#1e2c48']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = '#0f172a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);

  // Dining table
  g.fillStyle = '#78350f';
  rr(g, 200, GY - 200, 680, 32, 8); g.fill();
  g.fillRect(250, GY - 168, 26, 168);
  g.fillRect(804, GY - 168, 26, 168);

  // Big steaming soup bowl in center
  g.fillStyle = '#f8fafc';
  g.beginPath(); g.arc(W * 0.5, GY - 235, 90, 0, Math.PI); g.fill();
  g.fillStyle = '#f59e0b';
  g.beginPath(); g.ellipse(W * 0.5, GY - 235, 90, 22, 0, 0, Math.PI * 2); g.fill();

  // Giant shiny silver FORK dipping into soup
  g.save();
  g.translate(W * 0.5 + 35, GY - 290 + Math.sin(t * 5) * 8);
  g.rotate(0.45);
  g.fillStyle = '#e2e8f0';
  g.fillRect(-6, -120, 12, 140);
  // Fork tines
  for (const fx of [-16, -6, 4, 14]) {
    g.fillRect(fx, 18, 5, 42);
  }
  g.fillRect(-16, 12, 35, 10);
  g.restore();
}
