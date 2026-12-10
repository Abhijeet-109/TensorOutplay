// Custom micro-detailed assets for height-slider
// Deterministic rendering: rng(seed) only, zero Math.random()

import { FONTS, clamp, lerp, text, circle, ring, rr, seg, linGrad, radGrad, alpha } from '/engine/core.js';

/**
 * Glowing Holographic Vertical Height Slider UI with ruler ticks & animated thumb
 */
export function drawHeightSliderUI(g, cx, cy, h, t, cmVal = 0, lockP = 0) {
  g.save();
  g.translate(cx, cy);

  const col = lockP > 0.3 ? '#ef4444' : cmVal > 2 ? '#fbbf24' : '#38bdf8';
  const trackW = 24;

  // Glow backdrop panel
  rr(g, -110, -h / 2 - 40, 220, h + 110, 22);
  g.fillStyle = 'rgba(10, 16, 32, 0.86)'; g.fill();
  g.strokeStyle = alpha(col, 0.45); g.lineWidth = 3; g.stroke();

  // Ruler tick marks on left & right of track
  for (let i = 0; i <= 10; i++) {
    const ty = lerp(h / 2, -h / 2, i / 10);
    const major = i % 2 === 0;
    seg(g, [[-trackW / 2 - (major ? 28 : 16), ty], [-trackW / 2 - 6, ty]], major ? 3 : 1.5, alpha('#e2e8f0', major ? 0.8 : 0.4));
    seg(g, [[trackW / 2 + 6, ty], [trackW / 2 + (major ? 28 : 16), ty]], major ? 3 : 1.5, alpha('#e2e8f0', major ? 0.8 : 0.4));
  }

  // Track background
  rr(g, -trackW / 2, -h / 2, trackW, h, trackW / 2);
  g.fillStyle = '#1e293b'; g.fill();

  // Active fill bar
  const frac = clamp(cmVal / 8, 0.05, 1);
  const fillH = h * frac;
  rr(g, -trackW / 2, h / 2 - fillH, trackW, fillH, trackW / 2);
  g.fillStyle = col;
  g.shadowColor = col; g.shadowBlur = 16;
  g.fill();
  g.shadowBlur = 0;

  // Draggable knob at current level
  const ky = h / 2 - fillH;
  circle(g, 0, ky, 26, '#ffffff');
  ring(g, 0, ky, 26, 5, col);

  // Digital readout at bottom of panel
  text(g, `+${Math.round(cmVal)} CM`, 0, h / 2 + 42, { size: 34, weight: 900, color: col, align: 'center', font: FONTS.title });

  g.restore();
}

/**
 * Sleek Boutique Full-Length Brass Mirror + Warm Spotlight
 */
export function drawBoutiqueMirror(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#140e08', '#261a0e', '#382412']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = '#1c1209';
  g.fillRect(-100, GY, W + 200, H - GY + 200);

  // Brass full-length arch mirror
  const mx = 560, my = GY - 560, mw = 280, mh = 560;
  g.fillStyle = linGrad(g, mx, my, mx + mw, my + mh, ['#1e293b', '#334155', '#0f172a']);
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 10;
  rr(g, mx, my, mw, mh, 140); g.fill(); g.stroke();

  // Diagonal glass reflection streaks
  g.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(mx + 40, my + 160); g.lineTo(mx + 180, my + 40);
  g.moveTo(mx + 45, my + 240); g.lineTo(mx + 230, my + 75);
  g.stroke();
}

/**
 * Kitchen Refrigerator + 2-Step Wooden Stool (Jake 8 cm too short!)
 */
export function drawKitchenFridgeGag(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0a101d', '#141e32', '#1b2942']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = '#0f172a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);

  // Stainless steel tall refrigerator on right
  const fx = 550, fy = GY - 600, fw = 320, fh = 600;
  g.fillStyle = linGrad(g, fx, fy, fx + fw, fy + fh, ['#cbd5e1', '#94a3b8', '#475569']);
  g.strokeStyle = '#e2e8f0'; g.lineWidth = 4;
  rr(g, fx, fy, fw, fh, 14); g.fill(); g.stroke();

  // Freezer / Fridge seam + tall handles
  seg(g, [[fx + 6, fy + 185], [fx + fw - 6, fy + 185]], 4, '#334155');
  rr(g, fx + 22, fy + 60, 14, 95, 6); g.fillStyle = '#334155'; g.fill();
  rr(g, fx + 22, fy + 215, 14, 165, 6); g.fill();

  // Magnetic notes on fridge
  rr(g, fx + 160, fy + 240, 48, 48, 3); g.fillStyle = '#fde047'; g.fill();
  rr(g, fx + 225, fy + 260, 44, 56, 3); g.fillStyle = '#38bdf8'; g.fill();

  // Wooden 2-step stool in front of fridge
  const sx = 390, sy = GY - 110;
  g.fillStyle = '#92400e';
  rr(g, sx, sy, 120, 20, 4); g.fill();
  rr(g, sx - 35, sy + 52, 85, 20, 4); g.fill();
  g.fillRect(sx + 10, sy + 20, 16, 90);
  g.fillRect(sx + 94, sy + 20, 16, 90);
}

/**
 * Tall wooden shelf with snack jar 8 cm above Jake's reach
 */
export function drawHighShelfGag(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0a101d', '#141e32', '#1b2942']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = '#0f172a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);

  // Tall wooden shelf unit
  const bx = 560, by = GY - 560, bw = 300, bh = 560;
  g.fillStyle = '#451a03';
  g.strokeStyle = '#78350f'; g.lineWidth = 5;
  rr(g, bx, by, bw, bh, 8); g.fill(); g.stroke();
  for (let sy = by + 130; sy < GY - 40; sy += 130) {
    g.fillStyle = '#78350f';
    g.fillRect(bx + 8, sy, bw - 16, 16);
  }
  // Glowing snack jar on TOP shelf (just out of Jake's reach!)
  g.fillStyle = '#fbbf24';
  rr(g, bx + 110, by - 76, 80, 76, 12); g.fill();
  g.fillStyle = '#ef4444';
  rr(g, bx + 104, by - 92, 92, 20, 6); g.fill();
  text(g, 'SNACKS', bx + 150, by - 36, { size: 18, weight: 900, color: '#0f172a', align: 'center', font: FONTS.ui });
}
