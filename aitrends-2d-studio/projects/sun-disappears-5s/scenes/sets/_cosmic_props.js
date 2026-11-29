// scenes/sets/_cosmic_props.js — Micro-Detailed Cosmic, Daylight, Night & Aurora Environments
import { E, clamp, lerp, mix, alpha, shade, rng, rr, text, measure, FONTS } from '/engine/core.js';

const _stars = (() => {
  const rand = rng(4242);
  const s = [];
  for (let i = 0; i < 240; i++) {
    s.push({
      x: rand(), y: rand(),
      r: 0.7 + rand() * 2.1,
      tw: rand() * Math.PI * 2,
      sp: 1.5 + rand() * 3.5,
      tint: rand() > 0.8 ? '#a5d8ff' : rand() > 0.65 ? '#ffe6b3' : '#ffffff',
    });
  }
  return s;
})();

const _clouds = (() => {
  const rand = rng(8812);
  const c = [];
  for (let i = 0; i < 8; i++) {
    c.push({ x: rand() * 1100, y: 220 + rand() * 520, w: 180 + rand() * 180, sp: 14 + rand() * 22 });
  }
  return c;
})();

const _buildings = [
  { x: 0, w: 155, h: 610, cols: 4, rows: 14, seed: 11 },
  { x: 145, w: 180, h: 790, cols: 5, rows: 18, seed: 22 },
  { x: 315, w: 140, h: 540, cols: 3, rows: 12, seed: 33 },
  { x: 445, w: 205, h: 900, cols: 6, rows: 20, seed: 44, spire: true },
  { x: 640, w: 150, h: 660, cols: 4, rows: 15, seed: 55 },
  { x: 780, w: 175, h: 740, cols: 5, rows: 16, seed: 66 },
  { x: 945, w: 150, h: 590, cols: 4, rows: 13, seed: 77 },
];

export function measuredChip(g, label, x, y, o = {}) {
  const size = o.size ?? 32;
  const weight = o.weight ?? 800;
  const font = o.font ?? FONTS.ui;
  const w = Math.max(o.minW ?? 80, measure(g, label, size, font, weight) + (o.padX ?? 44));
  const h = o.h ?? Math.round(size * 1.65);
  g.save();
  g.fillStyle = o.bg ?? '#0b1222';
  g.globalAlpha = o.alpha ?? 0.92;
  rr(g, x - w / 2, y - h / 2, w, h, o.radius ?? 12);
  g.fill();
  if (o.border) {
    g.strokeStyle = o.border;
    g.lineWidth = o.borderW ?? 2;
    g.stroke();
  }
  g.globalAlpha = 1;
  text(g, label, x, y, { size, weight, font, color: o.color ?? '#f8fafc', align: 'center', baseline: 'middle' });
  g.restore();
  return w;
}

export function cosmicBackdrop(g, W, H, t, o = {}) {
  const starAlpha = o.starAlpha ?? 1;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, o.top ?? '#02040c');
  bg.addColorStop(0.55, o.mid ?? '#060c1d');
  bg.addColorStop(1, o.bot ?? '#02040a');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Subtle Milky Way / cosmic nebula band
  g.save();
  g.globalCompositeOperation = 'lighter';
  const neb = g.createRadialGradient(W * 0.65, H * 0.35, 30, W * 0.55, H * 0.4, W * 0.85);
  neb.addColorStop(0, `rgba(56, 110, 195, ${0.14 * starAlpha})`);
  neb.addColorStop(0.5, `rgba(110, 60, 165, ${0.07 * starAlpha})`);
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = neb;
  g.fillRect(0, 0, W, H);

  for (const st of _stars) {
    const a = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.sp + st.tw))) * starAlpha;
    g.fillStyle = alpha(st.tint, a);
    g.beginPath();
    g.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function daylightParkBackdrop(g, W, H, GY, t, darkT = 0) {
  const k = clamp(darkT, 0, 1);
  const sky = g.createLinearGradient(0, 0, 0, GY);
  sky.addColorStop(0, mix('#1f7ae0', '#020510', k));
  sky.addColorStop(0.55, mix('#60b6f7', '#070f24', k));
  sky.addColorStop(1, mix('#cfe9ff', '#0c1630', k));
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  // Stars snapping on when darkT > 0.15
  if (k > 0.15) {
    const sa = clamp((k - 0.15) / 0.85);
    g.save();
    for (const st of _stars) {
      if (st.y * H > GY * 0.92) continue;
      const a = sa * (0.45 + 0.55 * Math.sin(t * st.sp + st.tw));
      g.fillStyle = alpha(st.tint, a);
      g.beginPath();
      g.arc(st.x * W, st.y * H, st.r * 1.05, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  // Warm daylight sunbeams
  if (k < 0.85) {
    g.save();
    g.globalAlpha = (1 - k) * 0.24;
    const sunG = g.createRadialGradient(W * 0.82, 260, 15, W * 0.82, 260, 520);
    sunG.addColorStop(0, '#fff7cc');
    sunG.addColorStop(0.3, '#ffd275');
    sunG.addColorStop(1, 'rgba(255,210,117,0)');
    g.fillStyle = sunG;
    g.fillRect(0, 0, W, GY);
    g.restore();
  }

  // Soft volumetric layered clouds (sunlit top + cool underside)
  g.save();
  for (const cl of _clouds) {
    const cx = ((cl.x + t * cl.sp) % (W + 360)) - 180;
    g.globalAlpha = lerp(0.88, 0.28, k);
    g.fillStyle = mix('#cbd5e1', '#0f172a', k);
    g.beginPath();
    g.ellipse(cx, cl.y + 8, cl.w * 0.52, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = mix('#fffdf5', '#1e293b', k);
    g.beginPath();
    g.ellipse(cx, cl.y - 2, cl.w * 0.46, 26, 0, 0, Math.PI * 2);
    g.ellipse(cx - cl.w * 0.22, cl.y - 16, cl.w * 0.26, 24, 0, 0, Math.PI * 2);
    g.ellipse(cx + cl.w * 0.16, cl.y - 14, cl.w * 0.24, 22, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Distant park trees & hills
  g.fillStyle = mix('#2d6a4f', '#071412', k);
  g.beginPath();
  g.moveTo(0, GY - 110);
  g.quadraticCurveTo(W * 0.3, GY - 185, W * 0.65, GY - 120);
  g.quadraticCurveTo(W * 0.85, GY - 165, W, GY - 105);
  g.lineTo(W, GY);
  g.lineTo(0, GY);
  g.closePath();
  g.fill();

  // Grounded grass & paved sidewalk
  g.fillStyle = mix('#3a8756', '#091a14', k);
  g.fillRect(0, GY - 48, W, 50);
  g.fillStyle = mix('#475569', '#0f172a', k);
  g.fillRect(0, GY, W, H - GY);
  g.fillStyle = mix('#64748b', '#1e293b', k);
  g.fillRect(0, GY, W, 6);
}

export function drawSingingBirds(g, cx, cy, s, t) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);

  // Oak tree branch
  g.strokeStyle = '#4a2e1b';
  g.lineWidth = 22;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-340, 90);
  g.quadraticCurveTo(-40, 20, 320, 45);
  g.stroke();

  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(40, 32);
  g.quadraticCurveTo(130, -35, 220, -45);
  g.stroke();

  // Leaves
  const leaves = [[-230, 45, -0.4], [-180, 75, 0.3], [190, -55, -0.3], [240, -35, 0.5], [290, 38, 0.2]];
  for (const [lx, ly, rot] of leaves) {
    g.save();
    g.translate(lx, ly + Math.sin(t * 2.5 + lx) * 3);
    g.rotate(rot);
    g.fillStyle = '#22c55e';
    g.beginPath();
    g.ellipse(0, 0, 24, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  const drawBird = (bx, by, flip, phase, col) => {
    g.save();
    g.translate(bx, by);
    g.scale(flip, 1);
    const chirp = Math.max(0, Math.sin(t * 8.5 + phase));
    // Legs
    g.strokeStyle = '#f59e0b';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-6, 18); g.lineTo(-8, 34);
    g.moveTo(6, 18); g.lineTo(8, 34);
    g.stroke();
    // Tail
    g.fillStyle = shade(col, -25);
    g.beginPath();
    g.moveTo(-26, 4); g.lineTo(-58, -10); g.lineTo(-52, 8); g.closePath(); g.fill();
    // Body
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(0, 4, 30, 22, -0.15, 0, Math.PI * 2);
    g.fill();
    // Belly highlight
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.ellipse(6, 11, 18, 12, -0.1, 0, Math.PI);
    g.fill();
    // Wing flutter
    g.save();
    g.translate(-4, 0);
    g.rotate(-0.15 - chirp * 0.28);
    g.fillStyle = shade(col, -15);
    g.beginPath();
    g.ellipse(-8, 2, 20, 11, 0.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Head
    g.fillStyle = col;
    g.beginPath();
    g.arc(22, -14, 16, 0, Math.PI * 2);
    g.fill();
    // Eye
    g.fillStyle = '#0f172a';
    g.beginPath(); g.arc(27, -17, 3.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(28, -18, 1.3, 0, Math.PI * 2); g.fill();
    // Animated singing beak
    g.fillStyle = '#fbbf24';
    g.beginPath();
    g.moveTo(35, -16); g.lineTo(50, -18 - chirp * 6); g.lineTo(35, -12);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(35, -12); g.lineTo(48, -10 + chirp * 5); g.lineTo(35, -8);
    g.closePath(); g.fill();
    // Singing soundwave arcs
    if (chirp > 0.35) {
      for (let w = 1; w <= 3; w++) {
        g.strokeStyle = alpha('#fde047', (1 - w * 0.25) * chirp);
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(54, -14, w * 14, -0.55, 0.55);
        g.stroke();
      }
    }
    g.restore();
  };

  drawBird(-80, 0, 1, 0, '#38bdf8');
  drawBird(110, 6, -1, 1.8, '#fb7185');
  g.restore();
}

export function drawCafeTableAndCoffee(g, tx, ty, s, t) {
  g.save();
  g.translate(tx, ty);
  g.scale(s, s);

  // Ground contact shadow for table
  g.fillStyle = 'rgba(0,0,0,0.32)';
  g.beginPath(); g.ellipse(0, 2, 130, 14, 0, 0, Math.PI * 2); g.fill();

  // Table pedestal & base
  g.fillStyle = '#334155';
  g.fillRect(-10, -140, 20, 140);
  g.fillStyle = '#1e293b';
  rr(g, -65, -12, 130, 12, 5); g.fill();

  // Wooden tabletop
  g.fillStyle = '#7c4a2d';
  rr(g, -130, -158, 260, 20, 8); g.fill();
  g.fillStyle = '#9a5f3b';
  rr(g, -130, -158, 260, 8, 6); g.fill();

  // Saucer
  g.fillStyle = '#e2e8f0';
  g.beginPath(); g.ellipse(0, -160, 38, 7, 0, 0, Math.PI * 2); g.fill();

  // Ceramic Coffee Mug with RIGHT-FACING handle
  g.fillStyle = '#f8fafc';
  rr(g, -22, -210, 44, 50, 8); g.fill();
  // Right-facing handle
  g.strokeStyle = '#f8fafc';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(24, -186, 12, -Math.PI * 0.5, Math.PI * 0.5);
  g.stroke();
  // Coffee surface
  g.fillStyle = '#451a03';
  g.beginPath(); g.ellipse(0, -208, 19, 5, 0, 0, Math.PI * 2); g.fill();

  // Rising warm steam curls
  for (let i = 0; i < 3; i++) {
    const cy = (t * 0.9 + i * 0.33) % 1;
    const sy = -218 - cy * 68;
    const sx = (i - 1) * 11 + Math.sin(t * 4 + i * 2) * 7;
    g.strokeStyle = alpha('#ffffff', Math.sin(cy * Math.PI) * 0.65);
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(sx, sy);
    g.quadraticCurveTo(sx + 8, sy - 12, sx - 4, sy - 24);
    g.stroke();
  }
  g.restore();
}

export function drawCitySkyline(g, W, H, GY, t, o = {}) {
  const darkT = clamp(o.darkT ?? 1, 0, 1);
  const blackout = clamp(o.blackout ?? 0, 0, 1);

  for (const b of _buildings) {
    const rand = rng(b.seed);
    const topY = GY - b.h;
    g.fillStyle = mix('#334155', '#090f1e', darkT);
    g.fillRect(b.x, topY, b.w, b.h);
    g.fillStyle = mix('#475569', '#111b33', darkT);
    g.fillRect(b.x, topY, 10, b.h);

    if (b.spire) {
      g.strokeStyle = '#475569';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(b.x + b.w * 0.5, topY);
      g.lineTo(b.x + b.w * 0.5, topY - 85);
      g.stroke();
      // Red aviation beacon
      g.fillStyle = Math.sin(t * 5) > 0 ? '#ef4444' : '#7f1d1d';
      g.beginPath(); g.arc(b.x + b.w * 0.5, topY - 85, 5, 0, Math.PI * 2); g.fill();
    }

    const padX = 16, padY = 24;
    const cw = (b.w - padX * 2) / b.cols;
    const ch = (b.h - padY * 2) / b.rows;
    for (let r = 0; r < b.rows; r++) {
      for (let c = 0; c < b.cols; c++) {
        const lit = rand() > 0.35 && blackout < 0.7;
        const emg = blackout >= 0.7 && rand() > 0.86;
        g.fillStyle = lit
          ? (darkT > 0.5 ? '#fde68a' : '#bae6fd')
          : emg
            ? '#ef4444'
            : '#0f172a';
        g.fillRect(b.x + padX + c * cw + 4, topY + padY + r * ch + 4, cw - 8, ch - 10);
      }
    }
  }

  // Ground road
  g.fillStyle = '#0f172a';
  g.fillRect(0, GY, W, H - GY);
  g.fillStyle = '#334155';
  g.fillRect(0, GY, W, 5);
}

export function drawSolarFarm(g, W, H, GY, t, deadT = 0) {
  const k = clamp(deadT, 0, 1);
  // 3 rows of perspective solar panel arrays
  const rows = [
    { y: GY - 340, s: 0.62, count: 4 },
    { y: GY - 200, s: 0.80, count: 4 },
    { y: GY - 40, s: 1.0, count: 3 },
  ];
  for (const row of rows) {
    const gap = W / (row.count + 0.4);
    for (let i = 0; i < row.count; i++) {
      const px = gap * (i + 0.7);
      const pw = 230 * row.s;
      const ph = 115 * row.s;
      g.save();
      g.translate(px, row.y);
      // Support pole
      g.fillStyle = '#475569';
      g.fillRect(-6 * row.s, 0, 12 * row.s, 70 * row.s);
      // Tilted solar panel frame
      g.fillStyle = '#94a3b8';
      g.beginPath();
      g.moveTo(-pw * 0.45, -ph);
      g.lineTo(pw * 0.45, -ph);
      g.lineTo(pw * 0.55, 0);
      g.lineTo(-pw * 0.55, 0);
      g.closePath();
      g.fill();
      // Silicon cells
      g.fillStyle = mix('#1d4ed8', '#090f1f', k);
      g.beginPath();
      g.moveTo(-pw * 0.41, -ph + 7);
      g.lineTo(pw * 0.41, -ph + 7);
      g.lineTo(pw * 0.50, -7);
      g.lineTo(-pw * 0.50, -7);
      g.closePath();
      g.fill();
      // Cell grid lines
      g.strokeStyle = mix('#60a5fa', '#1e293b', k);
      g.lineWidth = 1.5;
      for (let c = -2; c <= 2; c++) {
        const fx = c * 0.16;
        g.beginPath();
        g.moveTo(pw * fx * 0.82, -ph + 7);
        g.lineTo(pw * fx, -7);
        g.stroke();
      }
      // Status LED
      g.fillStyle = k > 0.5 ? '#ef4444' : '#22c55e';
      g.beginPath(); g.arc(pw * 0.35, -16, 5 * row.s, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }
}

export function drawSpacetimeGrid(g, W, H, sunX, sunY, flatT = 0, waveR = 0) {
  const cols = 15, rows = 22;
  const warpStrength = (1 - clamp(flatT, 0, 1)) * 115;

  const project = (ix, iy) => {
    let x = (ix / (cols - 1)) * (W + 120) - 60;
    let y = 320 + (iy / (rows - 1)) * (H - 520);
    const dx = x - sunX, dy = y - sunY;
    const dist = Math.hypot(dx, dy);
    const pull = warpStrength * Math.exp(-(dist * dist) / (2 * 220 * 220));
    y += pull;
    if (waveR > 20) {
      const ringD = Math.abs(dist - waveR);
      if (ringD < 75) {
        y -= Math.cos((ringD / 75) * Math.PI * 0.5) * 26;
      }
    }
    return [x, y];
  };

  g.save();
  g.lineWidth = 1.6;
  for (let iy = 0; iy < rows; iy++) {
    g.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    g.beginPath();
    for (let ix = 0; ix < cols; ix++) {
      const [x, y] = project(ix, iy);
      if (ix === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let ix = 0; ix < cols; ix++) {
    g.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    g.beginPath();
    for (let iy = 0; iy < rows; iy++) {
      const [x, y] = project(ix, iy);
      if (iy === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }

  if (waveR > 10) {
    g.strokeStyle = 'rgba(126, 232, 255, 0.85)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(sunX, sunY, waveR, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

export function drawAuroraSky(g, W, H, t, intensity = 1) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  const ribbons = [
    { yBase: 420, amp: 85, col1: 'rgba(16, 185, 129, 0.42)', col2: 'rgba(168, 85, 247, 0.20)', sp: 1.1 },
    { yBase: 540, amp: 65, col1: 'rgba(34, 211, 238, 0.36)', col2: 'rgba(16, 185, 129, 0.14)', sp: 1.5 },
  ];
  for (const rb of ribbons) {
    const gr = g.createLinearGradient(0, rb.yBase - 140, 0, rb.yBase + 220);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(0.45, rb.col1);
    gr.addColorStop(0.75, rb.col2);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.globalAlpha = intensity;
    g.beginPath();
    g.moveTo(0, rb.yBase - 160);
    for (let x = 0; x <= W; x += 60) {
      const y = rb.yBase + Math.sin(x * 0.005 + t * rb.sp) * rb.amp + Math.cos(x * 0.011 - t * 0.8) * 35;
      g.lineTo(x, y);
    }
    g.lineTo(W, rb.yBase + 240);
    g.lineTo(0, rb.yBase + 240);
    g.closePath();
    g.fill();
  }
  g.restore();
}
