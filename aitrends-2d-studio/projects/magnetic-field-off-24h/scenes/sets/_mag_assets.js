// Custom micro-detailed assets for magnetic-field-off-24h
// Deterministic rendering: uses core.js rng(seed), zero Math.random()

import { rng, lerp, clamp } from '/engine/core.js';
import { realisticFire } from '/engine/fx2d.js';

/**
 * Multi-layer dipole magnetosphere + collapsing field lines + 500 km/s solar wind plasma streams
 */
export function drawMagnetosphere(g, cx, cy, earthR, t, shieldP = 1, solarWindP = 0) {
  g.save();
  const s = clamp(shieldP, 0, 1);

  // 1. Dipole magnetic field loops (3 nested shells on left & right)
  if (s > 0.02) {
    const shells = [1.55, 2.05, 2.65];
    for (let i = 0; i < shells.length; i++) {
      const k = shells[i] * (0.45 + 0.55 * s);
      const rx = earthR * k;
      const ry = earthR * (0.95 + i * 0.28) * (0.5 + 0.5 * s);
      const alpha = (0.52 - i * 0.12) * s;

      for (const side of [-1, 1]) {
        g.save();
        g.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        g.lineWidth = (3.2 - i * 0.6) * Math.max(0.4, s);
        g.shadowColor = '#38bdf8';
        g.shadowBlur = 12 * s;
        g.beginPath();
        g.ellipse(cx + side * earthR * 0.55 * k, cy, rx * 0.68, ry, 0, 0, Math.PI * 2);
        g.stroke();

        // Traveling flux pulse dots along field lines
        const phase = (t * (0.65 + i * 0.15) + i * 0.33) % 1;
        const ang = phase * Math.PI * 2 * side;
        const px = cx + side * earthR * 0.55 * k + Math.cos(ang) * rx * 0.68;
        const py = cy + Math.sin(ang) * ry;
        g.fillStyle = `rgba(126, 232, 255, ${0.85 * s})`;
        g.beginPath();
        g.arc(px, py, 3.5, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }

    // Outer bow-shock magnetopause arc (sunward left side)
    g.save();
    g.strokeStyle = `rgba(126, 232, 255, ${0.65 * s})`;
    g.lineWidth = 4;
    g.shadowColor = '#7ee8ff';
    g.shadowBlur = 18 * s;
    g.beginPath();
    g.arc(cx + earthR * 0.4, cy, earthR * (2.6 * s + 0.8), Math.PI * 0.62, Math.PI * 1.38);
    g.stroke();
    g.restore();
  }

  // 2. Solar wind plasma streams (coming from left -> right)
  if (solarWindP > 0.01) {
    const rand = rng(9042);
    const count = 48;
    for (let i = 0; i < count; i++) {
      const yNorm = (rand() - 0.5) * 2;
      const speed = 420 + rand() * 340;
      const offset = rand() * 1400;
      const len = 55 + rand() * 90;
      const rawX = ((t * speed + offset) % 1400) - 200;
      const py = cy + yNorm * earthR * 2.75;

      // Deflection around bow shock if shield is up; direct slam if shield is down
      const distY = Math.abs(py - cy);
      let xEnd = cx - 560 + rawX;
      let deflectY = 0;
      if (s > 0.25 && distY < earthR * 2.2) {
        const hitX = cx - earthR * (2.1 * s + 0.35);
        if (xEnd > hitX) {
          const push = (xEnd - hitX) * 0.55 * s;
          deflectY = (py >= cy ? 1 : -1) * push;
        }
      }

      const alpha = solarWindP * (0.45 + rand() * 0.45);
      const grad = g.createLinearGradient(xEnd - len, py + deflectY, xEnd, py + deflectY);
      grad.addColorStop(0, 'rgba(255, 170, 0, 0)');
      grad.addColorStop(0.65, `rgba(255, 190, 60, ${alpha * 0.7})`);
      grad.addColorStop(1, `rgba(255, 245, 200, ${alpha})`);
      g.strokeStyle = grad;
      g.lineWidth = 2.4 + rand() * 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(xEnd - len, py + deflectY * 0.7);
      g.lineTo(xEnd, py + deflectY);
      g.stroke();
    }
  }

  g.restore();
}

/**
 * Volumetric multi-curtain green & violet aurora ribbons across night/dusk sky
 */
export function drawAuroraSky(g, W, H, t, intensity = 1, seed = 412) {
  g.save();
  const rand = rng(seed);
  const curtains = 4;
  for (let c = 0; c < curtains; c++) {
    const baseY = H * (0.19 + c * 0.075);
    const amp = 26 + c * 10;
    const freq = 0.0045 + c * 0.0012;
    const phase = t * (0.85 + c * 0.22) + rand() * 6;
    const hCurtain = 150 + c * 35;

    for (let x = -20; x <= W + 20; x += 18) {
      const wave = Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 1.7 - phase * 0.6) * (amp * 0.45);
      const yTop = baseY + wave - hCurtain;
      const yBot = baseY + wave;
      const shimmer = 0.55 + 0.45 * Math.sin(x * 0.02 + t * 2.1 + c);

      const grad = g.createLinearGradient(x, yBot, x, yTop);
      grad.addColorStop(0, `rgba(34, 255, 153, ${0.42 * intensity * shimmer})`);
      grad.addColorStop(0.45, `rgba(0, 229, 255, ${0.24 * intensity * shimmer})`);
      grad.addColorStop(0.82, `rgba(168, 85, 247, ${0.14 * intensity * shimmer})`);
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');

      g.strokeStyle = grad;
      g.lineWidth = 20;
      g.beginPath();
      g.moveTo(x, yBot);
      g.lineTo(x, yTop);
      g.stroke();
    }
  }
  g.restore();
}

/**
 * Micro-detailed LEO satellite with Kapton gold foil, solar wings, dish, and bit-flip glitch arcs
 */
export function drawDetailedSatellite(g, cx, cy, s = 1, t = 0, glitchP = 0) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.rotate(Math.sin(t * 1.4) * 0.04 + glitchP * Math.sin(t * 28) * 0.05);

  // Solar panel wings (left & right)
  for (const side of [-1, 1]) {
    g.save();
    g.translate(side * 68, 0);
    // Strut boom
    g.fillStyle = '#94a3b8';
    g.fillRect(side > 0 ? -36 : 16, -5, 22, 10);

    // Wing frame
    const wx = side > 0 ? -14 : -226;
    const wy = -46;
    const ww = 240;
    const wh = 92;
    const wingGrad = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
    wingGrad.addColorStop(0, '#0f294a');
    wingGrad.addColorStop(0.5, '#1d4ed8');
    wingGrad.addColorStop(1, '#0b1930');
    g.fillStyle = wingGrad;
    g.strokeStyle = '#64748b';
    g.lineWidth = 3;
    g.fillRect(wx, wy, ww, wh);
    g.strokeRect(wx, wy, ww, wh);

    // Photovoltaic grid lines
    g.strokeStyle = 'rgba(126, 232, 255, 0.35)';
    g.lineWidth = 1.2;
    for (let gx = wx + 30; gx < wx + ww; gx += 30) {
      g.beginPath(); g.moveTo(gx, wy); g.lineTo(gx, wy + wh); g.stroke();
    }
    for (let gy = wy + 23; gy < wy + wh; gy += 23) {
      g.beginPath(); g.moveTo(wx, gy); g.lineTo(wx + ww, gy); g.stroke();
    }
    g.restore();
  }

  // Main hexagonal Kapton gold foil bus
  const busGrad = g.createLinearGradient(-46, -54, 46, 54);
  busGrad.addColorStop(0, '#fde047');
  busGrad.addColorStop(0.45, '#d97706');
  busGrad.addColorStop(1, '#78350f');
  g.fillStyle = busGrad;
  g.strokeStyle = '#fef08a';
  g.lineWidth = 2.5;
  g.beginPath();
  g.roundRect(-48, -56, 96, 112, 10);
  g.fill();
  g.stroke();

  // Specular foil creases
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(-42, -25); g.lineTo(42, -12);
  g.moveTo(-42, 18); g.lineTo(42, 30);
  g.stroke();

  // High-gain parabolic dish on bottom
  g.fillStyle = '#e2e8f0';
  g.strokeStyle = '#475569';
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(0, 74, 40, 14, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(-14, 74); g.lineTo(0, 98); g.lineTo(14, 74);
  g.stroke();

  // Status beacon / star tracker
  const blink = glitchP > 0.2 ? (Math.sin(t * 24) > 0 ? '#ef4444' : '#7f1d1d') : '#22ff99';
  g.fillStyle = blink;
  g.shadowColor = blink;
  g.shadowBlur = 14;
  g.beginPath();
  g.arc(0, -24, 8, 0, Math.PI * 2);
  g.fill();
  g.shadowBlur = 0;

  // Bit-flip electrical glitch arcs
  if (glitchP > 0.05) {
    const rand = rng(Math.floor(t * 15) + 77);
    g.strokeStyle = `rgba(239, 68, 68, ${0.85 * glitchP})`;
    g.lineWidth = 3;
    g.shadowColor = '#ef4444';
    g.shadowBlur = 14;
    for (let a = 0; a < 5; a++) {
      let ax = (rand() - 0.5) * 140;
      let ay = (rand() - 0.5) * 110;
      g.beginPath();
      g.moveTo(ax, ay);
      for (let seg = 0; seg < 4; seg++) {
        ax += (rand() - 0.5) * 65;
        ay += (rand() - 0.5) * 55;
        g.lineTo(ax, ay);
      }
      g.stroke();
    }
  }

  g.restore();
}

/**
 * Industrial power grid substation + lattice towers + glowing overheated transformers + GIC arcs
 */
export function drawPowerGridSubstation(g, W, H, GY, t, overloadP = 0) {
  g.save();
  const o = clamp(overloadP, 0, 1);

  // Ground concrete pad
  g.fillStyle = '#1e293b';
  g.fillRect(0, GY, W, H - GY);
  g.strokeStyle = '#334155';
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, GY); g.lineTo(W, GY); g.stroke();

  // Background lattice pylons
  for (const tx of [210, 870]) {
    g.save();
    g.strokeStyle = '#475569';
    g.lineWidth = 4;
    // A-frame lattice
    g.beginPath();
    g.moveTo(tx - 65, GY); g.lineTo(tx - 16, GY - 480);
    g.moveTo(tx + 65, GY); g.lineTo(tx + 16, GY - 480);
    g.moveTo(tx - 95, GY - 340); g.lineTo(tx + 95, GY - 340);
    g.moveTo(tx - 78, GY - 430); g.lineTo(tx + 78, GY - 430);
    g.stroke();
    g.restore();
  }

  // Sagging high-voltage cables
  g.strokeStyle = o > 0.4 ? `rgba(255, ${Math.floor(180 - o * 120)}, 60, 0.85)` : 'rgba(148, 163, 184, 0.65)';
  g.lineWidth = 3;
  for (const hy of [GY - 340, GY - 430]) {
    g.beginPath();
    g.moveTo(120, hy);
    g.quadraticCurveTo(W * 0.5, hy + 55, W - 120, hy);
    g.stroke();
  }

  // Central substation transformer unit (glows cherry-red on overload)
  const bx = W * 0.5 - 150;
  const by = GY - 235;
  const bw = 300;
  const bh = 235;

  // Heat glow halo
  if (o > 0.15) {
    const halo = g.createRadialGradient(W * 0.5, by + 110, 20, W * 0.5, by + 110, 280);
    halo.addColorStop(0, `rgba(239, 68, 68, ${0.42 * o})`);
    halo.addColorStop(1, 'rgba(239, 68, 68, 0)');
    g.fillStyle = halo;
    g.fillRect(bx - 160, by - 160, bw + 320, bh + 220);
  }

  // Steel body + cooling fins
  const bodyGrad = g.createLinearGradient(bx, by, bx + bw, by + bh);
  bodyGrad.addColorStop(0, o > 0.5 ? '#7f1d1d' : '#334155');
  bodyGrad.addColorStop(1, '#0f172a');
  g.fillStyle = bodyGrad;
  g.strokeStyle = o > 0.4 ? '#f87171' : '#64748b';
  g.lineWidth = 3.5;
  g.beginPath();
  g.roundRect(bx, by, bw, bh, 10);
  g.fill();
  g.stroke();

  // Cooling fins
  for (let fx = bx + 26; fx < bx + bw - 20; fx += 24) {
    g.fillStyle = o > 0.5 ? `rgba(239, 68, 68, ${0.4 + o * 0.5})` : '#1e293b';
    g.fillRect(fx, by + 35, 10, bh - 60);
  }

  // Ceramic HV bushings on top
  for (const ix of [bx + 65, bx + 150, bx + 235]) {
    g.fillStyle = '#94a3b8';
    g.fillRect(ix - 10, by - 68, 20, 68);
    for (let r = 0; r < 4; r++) {
      g.fillStyle = '#cbd5e1';
      g.fillRect(ix - 18, by - 58 + r * 14, 36, 6);
    }
    // GIC arc discharges on bushings
    if (o > 0.35) {
      const rand = rng(Math.floor(t * 18) + ix);
      g.strokeStyle = '#fde047';
      g.lineWidth = 3;
      g.shadowColor = '#f59e0b';
      g.shadowBlur = 14;
      g.beginPath();
      g.moveTo(ix, by - 68);
      g.lineTo(ix + (rand() - 0.5) * 70, by - 115 - rand() * 40);
      g.stroke();
      g.shadowBlur = 0;
    }
  }

  // Realistic fire at peak overload
  if (o > 0.65) {
    realisticFire(g, W * 0.5 + 65, by + 10, 0.9 * o, t);
  }

  g.restore();
}

/**
 * Spinning brass/glass compass HUD
 */
export function drawSpinningCompass(g, cx, cy, r, t, spinP = 1) {
  g.save();
  g.translate(cx, cy);

  // Brass bezel
  const rimGrad = g.createLinearGradient(-r, -r, r, r);
  rimGrad.addColorStop(0, '#fde047');
  rimGrad.addColorStop(0.5, '#b45309');
  rimGrad.addColorStop(1, '#78350f');
  g.fillStyle = '#0f172a';
  g.strokeStyle = rimGrad;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.stroke();

  // Cardinal ticks
  g.strokeStyle = 'rgba(248, 250, 252, 0.55)';
  g.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * (r * 0.78), Math.sin(a) * (r * 0.78));
    g.lineTo(Math.cos(a) * (r * 0.92), Math.sin(a) * (r * 0.92));
    g.stroke();
  }

  // Needle spinning wildly when field is off
  const ang = spinP > 0.1
    ? t * 11 + Math.sin(t * 17) * 1.4
    : -Math.PI / 2 + Math.sin(t * 2) * 0.04;
  g.rotate(ang);

  // North (red)
  g.fillStyle = '#ef4444';
  g.beginPath();
  g.moveTo(0, -r * 0.72);
  g.lineTo(r * 0.14, 0);
  g.lineTo(-r * 0.14, 0);
  g.closePath();
  g.fill();

  // South (cream)
  g.fillStyle = '#f8fafc';
  g.beginPath();
  g.moveTo(0, r * 0.72);
  g.lineTo(r * 0.14, 0);
  g.lineTo(-r * 0.14, 0);
  g.closePath();
  g.fill();

  g.fillStyle = '#fbbf24';
  g.beginPath();
  g.arc(0, 0, r * 0.11, 0, Math.PI * 2);
  g.fill();

  g.restore();
}
