// scenes/sets/_earth_props.js — Micro-detailed physics, orbital & disaster set props (seeded rng only)
import { E, clamp, lerp, prog, ease, rng, alpha, shade, rr, seg, poly, circle, ring, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';

/** Deep-space cosmos with subtle nebula gradient & deterministic parallax starfield */
export function spaceCosmos(g, t, o = {}) {
  const { shift = 0, tint = '#1e3a8a', speed = 12 } = o;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#040711', '#091024', '#050814']);
  g.fillRect(-100, -100, E.W + 200, E.H + 200);
  glow(g, E.W * 0.28, E.H * 0.25, 620, tint, 0.22);
  glow(g, E.W * 0.78, E.H * 0.65, 520, '#0f172a', 0.18);

  const rand = rng(907);
  for (let i = 0; i < 95; i++) {
    const bx = rand() * E.W;
    const by = rand() * E.H;
    const depth = 0.25 + rand() * 0.9;
    const r = 0.8 + rand() * 1.9;
    const twinkle = 0.45 + 0.55 * Math.sin(t * (1.5 + rand() * 2.5) + i);
    const sx = ((bx - shift * depth * speed) % (E.W + 40) + (E.W + 40)) % (E.W + 40) - 20;
    circle(g, sx, by, r, alpha('#e2e8f0', twinkle * 0.8));
  }
}

/** Crisp tangential velocity vector arrow + glowing tip + floating KM/H tag */
export function velocityVectorArrow(g, x0, y0, len, angle = 0, t = 0, o = {}) {
  const { color = '#ff5757', label = '1,670 KM/H', sub = 'EASTWARD', pulse = true } = o;
  g.save();
  g.translate(x0, y0);
  g.rotate(angle);

  const p = pulse ? 0.85 + 0.15 * Math.sin(t * 9) : 1;
  glow(g, len, 0, 52 * p, color, 0.45);

  // Tapered shaft
  g.strokeStyle = color;
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(len - 18, 0);
  g.stroke();

  // Inner bright core
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(4, 0);
  g.lineTo(len - 22, 0);
  g.stroke();

  // Arrowhead
  poly(g, [[len, 0], [len - 28, -15], [len - 22, 0], [len - 28, 15]], color);
  g.restore();

  if (label) {
    const tx = clamp(x0 + Math.cos(angle) * (len * 0.5), 240, E.W - 240);
    const ty = y0 + Math.sin(angle) * (len * 0.5) - 56;
    const w = Math.max(240, label.length * 22 + 44);
    rr(g, tx - w / 2, ty - 24, w, sub ? 72 : 46, 12);
    g.fillStyle = alpha('#050914', 0.86);
    g.fill();
    g.strokeStyle = alpha(color, 0.55);
    g.lineWidth = 2;
    g.stroke();
    text(g, label, tx, ty - 2, { size: 34, font: FONTS.ui, weight: 900, color: '#ffffff' });
    if (sub) text(g, sub, tx, ty + 28, { size: 22, font: FONTS.ui, weight: 800, color, spacing: 2 });
  }
}

/** Ceramic mug with steam wisps & specular rim (launches dynamically on brake!) */
export function coffeeMug(g, x, y, s = 1, rot = 0, t = 0, o = {}) {
  const { spill = 0 } = o;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);

  // Handle
  g.strokeStyle = '#e2dcd0';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(16, 0, 10, -Math.PI * 0.55, Math.PI * 0.55);
  g.stroke();

  // Body
  g.fillStyle = linGrad(g, -16, 0, 16, 0, ['#f4efe6', '#d6cfc2', '#9b9387']);
  rr(g, -16, -18, 32, 36, 5);
  g.fill();

  // Coffee surface
  g.fillStyle = '#3b1f0e';
  g.beginPath();
  g.ellipse(0, -15, 14, 4.5, 0, 0, Math.PI * 2);
  g.fill();

  // Steam wisps when calm
  if (spill < 0.2) {
    for (let i = -1; i <= 1; i += 2) {
      g.strokeStyle = alpha('#f4efe6', 0.45);
      g.lineWidth = 2.2;
      g.beginPath();
      const ox = i * 5;
      g.moveTo(ox, -20);
      g.quadraticCurveTo(ox + Math.sin(t * 4 + i) * 7, -34, ox - Math.cos(t * 3 + i) * 5, -48);
      g.stroke();
    }
  } else {
    // Spilling coffee droplets flying out!
    for (let k = 0; k < 6; k++) {
      const dx = 12 + k * 14 * spill;
      const dy = -14 + Math.sin(k * 1.7) * 14 * spill + 18 * spill * spill;
      circle(g, dx, dy, 3.2 - k * 0.3, '#4a2511');
    }
  }
  g.restore();
}

/** Mach 1.35 conical shockwave rings + pressure wake */
export function machShockCone(g, cx, cy, angle = 0, t = 0, o = {}) {
  const { r = 420, color = '#7ee8ff' } = o;
  g.save();
  g.translate(cx, cy);
  g.rotate(angle);

  for (let i = 0; i < 3; i++) {
    const phase = ((t * 2.2 + i * 0.33) % 1);
    const spread = 0.34 + i * 0.11;
    const len = r * (0.65 + phase * 0.55);
    const a = (1 - phase) * 0.65;
    g.strokeStyle = alpha(color, a);
    g.lineWidth = 4 - i;
    g.beginPath();
    g.moveTo(-len, -len * Math.tan(spread));
    g.quadraticCurveTo(22, 0, -len, len * Math.tan(spread));
    g.stroke();
  }

  // Glowing nose compression flash
  glow(g, 18, 0, 95, '#ffffff', 0.45);
  glow(g, 18, 0, 140, color, 0.3);
  g.restore();
}

/** Micro-detailed city skyline with lit windows, rooftops & shear debris */
export function detailedCitySkyline(g, groundY, t = 0, o = {}) {
  const { shear = 0, dir = 1, scrollX = 0 } = o;
  const rand = rng(404);
  const count = 14;
  for (let i = 0; i < count; i++) {
    const w = 78 + rand() * 75;
    const h = 190 + rand() * 320;
    const baseX = i * 95 - 120 + scrollX;
    const tilt = shear * (0.18 + rand() * 0.45) * dir;
    const flyX = shear * shear * (180 + rand() * 480) * dir;
    const flyY = -shear * (40 + rand() * 210);

    g.save();
    g.translate(baseX + w / 2 + flyX, groundY + flyY);
    g.rotate(tilt);

    // Building silhouette + rim light
    g.fillStyle = linGrad(g, -w / 2, -h, w / 2, 0, ['#151d32', '#0b1020']);
    g.fillRect(-w / 2, -h, w, h);
    g.strokeStyle = alpha('#ffc68a', 0.32);
    g.lineWidth = 2;
    g.strokeRect(-w / 2, -h, w, h);

    // Antenna / water tower detail
    if (i % 3 === 0) {
      seg(g, [[0, -h], [0, -h - 38]], 2.5, '#64748b');
      circle(g, 0, -h - 40, 3.5, '#ef4444');
    }

    // Lit window grid
    const cols = Math.floor((w - 18) / 18);
    const rows = Math.floor((h - 28) / 26);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (rand() > 0.38) {
          const lit = shear > 0.35 ? rand() > 0.6 : rand() > 0.2;
          g.fillStyle = lit ? alpha('#ffd166', 0.72) : '#1e293b';
          g.fillRect(-w / 2 + 10 + c * 18, -h + 16 + r * 26, 10, 14);
        }
      }
    }
    g.restore();
  }
}

/** Multi-layered foaming megatsunami wave wall */
export function megatsunamiWave(g, x, groundY, h = 420, t = 0, o = {}) {
  const { dir = 1 } = o;
  g.save();
  g.translate(x, groundY);
  g.scale(dir, 1);

  // Deep ocean body
  const grad = linGrad(g, 0, -h, 0, 0, ['#0ea5e9', '#0369a1', '#082f49']);
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(-900, 0);
  g.lineTo(-900, -h * 0.55);
  g.bezierCurveTo(-420, -h * 0.6, -180, -h * 1.15, 65, -h);
  g.bezierCurveTo(-60, -h * 0.65, -45, -h * 0.25, 160, 0);
  g.closePath();
  g.fill();

  // Frothy curling lip + spray droplets
  g.strokeStyle = '#e0f2fe';
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-140, -h * 0.88);
  g.quadraticCurveTo(-15, -h * 1.08, 68, -h);
  g.stroke();

  const rand = rng(771);
  for (let i = 0; i < 24; i++) {
    const px = 20 + rand() * 130 + Math.sin(t * 8 + i) * 14;
    const py = -h * (0.4 + rand() * 0.65) + Math.cos(t * 6 + i) * 10;
    circle(g, px, py, 3 + rand() * 6, alpha('#f0f9ff', 0.75));
  }
  g.restore();
}

/** Cracked ground + polar aurora sky for North/South Pole scene */
export function polarCampBackdrop(g, groundY, t = 0) {
  // Polar night gradient + shimmering aurora borealis ribbons
  g.fillStyle = linGrad(g, 0, 0, 0, groundY, ['#040b18', '#082038', '#0f3654']);
  g.fillRect(-100, -100, E.W + 200, groundY + 120);

  for (let r = 0; r < 3; r++) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const col = r === 1 ? '#38bdf8' : '#34d399';
    g.strokeStyle = alpha(col, 0.22);
    g.lineWidth = 55 - r * 12;
    g.lineCap = 'round';
    g.beginPath();
    for (let x = -60; x <= E.W + 60; x += 40) {
      const y = 320 + r * 85 + Math.sin(x * 0.005 + t * 1.4 + r) * 55;
      if (x === -60) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.restore();
  }

  // Snow terrain & icebergs
  g.fillStyle = linGrad(g, 0, groundY - 40, 0, E.H, ['#e2e8f0', '#cbd5e1', '#94a3b8']);
  g.beginPath();
  g.moveTo(-100, groundY + 10);
  g.quadraticCurveTo(E.W * 0.25, groundY - 35, E.W * 0.5, groundY);
  g.quadraticCurveTo(E.W * 0.78, groundY + 25, E.W + 100, groundY - 20);
  g.lineTo(E.W + 100, E.H + 100);
  g.lineTo(-100, E.H + 100);
  g.closePath();
  g.fill();

  // North Pole striped sign post
  const sx = E.W * 0.74, sy = groundY - 12;
  seg(g, [[sx, sy], [sx, sy - 175]], 10, '#ef4444');
  circle(g, sx, sy - 182, 16, '#fbbf24');
  rr(g, sx - 125, sy - 150, 250, 56, 10);
  g.fillStyle = '#0f172a';
  g.fill();
  g.strokeStyle = '#7ee8ff';
  g.lineWidth = 2.5;
  g.stroke();
  text(g, '90° N · 0 KM/H', sx, sy - 122, { size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff' });
}

/** Sleek 5-second countdown dial (no chunky boxes) */
export function fiveSecDial(g, cx, cy, r, remSec, t = 0) {
  const frac = clamp(remSec / 5.0);
  circle(g, cx, cy, r, alpha('#070b16', 0.86));
  ring(g, cx, cy, r, 4, alpha('#94a3b8', 0.25));

  g.strokeStyle = remSec <= 1.2 ? '#ef4444' : '#ffaa00';
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, r - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  g.stroke();

  text(g, `${remSec.toFixed(1)}s`, cx, cy - 4, {
    size: r * 0.56, font: FONTS.ui, weight: 900,
    color: remSec <= 1.2 ? '#ff6b6b' : '#ffffff'
  });
  text(g, 'STOPPED', cx, cy + r * 0.42, {
    size: r * 0.2, font: FONTS.ui, weight: 800, color: '#94a3b8', spacing: 2.5
  });
}
