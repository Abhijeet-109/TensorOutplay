// scenes/sets/_dilemma_assets.js — Micro-detailed assets for lose-best-friend-5m-1209
// Deterministic (seeded rng only), local-coordinate safe, 8-layer micro-detail stack.
import { rng, clamp, lerp, ease, rr, FONTS, text, layer } from '/engine/core.js';

export const LOOP_STATE = {
  parkGy: 1360,
  heroX: 390,
  heroS: 1.55,
  darkness: 0,
};

export function walkCycle(t, waveArm = false) {
  const ph = t * 8.5;
  const s = Math.sin(ph), c = Math.cos(ph);
  const bob = Math.abs(c) * 4;
  return {
    head: [5, -208 - bob],
    sh: [2, -174 - bob],
    hip: [0, -100 - bob],
    eF: waveArm ? [28, -196 - bob] : [9 - s * 18, -137 - bob],
    hF: waveArm ? [36 + Math.sin(t * 14) * 14, -236 - bob + Math.cos(t * 14) * 10] : [13 - s * 28, -101 - bob + Math.abs(s) * 8],
    eB: [-7 + s * 18, -136 - bob],
    hB: [-9 + s * 28, -100 - bob + Math.abs(s) * 8],
    kF: [6 + s * 20, -50 - Math.max(0, s) * 10],
    fF: [3 + s * 26, -Math.max(0, c) * 10],
    kB: [-6 - s * 20, -50 - Math.max(0, -s) * 10],
    fB: [-11 - s * 26, -Math.max(0, -c) * 10],
  };
}

export function drawGoldenParkSet(g, W, H, cam, t, opt = {}) {
  const darkShift = Number.isFinite(opt.darkness) ? clamp(opt.darkness, 0, 1) : 0;
  const safeT = Number.isFinite(t) ? t : 0;
  const gy = opt.gy ?? 1360;
  const cz = cam?.z || 1;

  g.save();
  g.translate(W / 2 + (cam?.x || 0) * 0.35, H / 2 + (cam?.y || 0) * 0.35);
  if (cam?.r) g.rotate(cam.r);
  g.scale(cz, cz);
  g.translate(-W / 2, -H / 2);

  // Sky gradient (warm golden-hour shifting cooler/moodier as memory fades)
  const sky = g.createLinearGradient(0, 0, 0, gy);
  sky.addColorStop(0, darkShift > 0.4 ? '#0b1022' : '#181436');
  sky.addColorStop(0.45, darkShift > 0.4 ? '#1e223d' : '#5b2848');
  sky.addColorStop(0.82, darkShift > 0.4 ? '#2c2944' : '#c2593f');
  sky.addColorStop(1, darkShift > 0.4 ? '#35314d' : '#f59e0b');
  g.fillStyle = sky;
  g.fillRect(-260, -260, W + 520, H + 520);

  // Far Plane (0.35x parallax): Sun glow, drifting clouds, distant treeline
  layer(g, cam, 0.35, () => {
    const sunX = 760 - safeT * 12, sunY = 640 + Math.sin(safeT * 1.4) * 18;
    const sunAlpha = lerp(0.95, 0.32, darkShift);
    const rg = g.createRadialGradient(sunX, sunY, 18, sunX, sunY, 480);
    rg.addColorStop(0, `rgba(255, 244, 200, ${sunAlpha})`);
    rg.addColorStop(0.25, `rgba(251, 191, 36, ${sunAlpha * 0.6})`);
    rg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(sunX, sunY, 480, 0, Math.PI * 2); g.fill();

    // Crisp drifting clouds
    g.fillStyle = `rgba(255, 220, 185, ${lerp(0.28, 0.14, darkShift)})`;
    for (let i = 0; i < 6; i++) {
      const cx = ((100 + i * 240 + safeT * (145 + i * 25)) % (W + 420)) - 210;
      const cy = 280 + (i % 3) * 110;
      g.beginPath();
      g.ellipse(cx, cy, 180, 34, 0, 0, Math.PI * 2);
      g.ellipse(cx + 68, cy - 16, 110, 26, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Distant treeline silhouette
    g.fillStyle = darkShift > 0.4 ? '#111526' : '#2a1830';
    g.beginPath();
    g.moveTo(-120, gy - 110);
    for (let x = -120; x <= W + 160; x += 48) {
      const r = rng(100 + x)();
      g.lineTo(x, gy - 145 - r * 55);
    }
    g.lineTo(W + 160, gy);
    g.lineTo(-120, gy);
    g.closePath();
    g.fill();
  });

  // Mid Plane (0.55x parallax): Trees, park bench, glowing lamppost
  layer(g, cam, 0.55, () => {
    // Tree trunks + foliage clusters
    const treeXs = [130, 950];
    for (let idx = 0; idx < treeXs.length; idx++) {
      const tx = treeXs[idx];
      g.fillStyle = '#1f1422';
      g.fillRect(tx - 16, gy - 410, 32, 410);
      const canopy = g.createRadialGradient(tx, gy - 430, 20, tx, gy - 430, 170);
      canopy.addColorStop(0, darkShift > 0.4 ? '#1c2538' : '#4a2538');
      canopy.addColorStop(1, darkShift > 0.4 ? '#0e1320' : '#261428');
      g.fillStyle = canopy;
      g.beginPath();
      g.arc(tx, gy - 430, 145, 0, Math.PI * 2);
      g.arc(tx - 65, gy - 390, 95, 0, Math.PI * 2);
      g.arc(tx + 65, gy - 390, 95, 0, Math.PI * 2);
      g.fill();
    }

    // Vintage park lamppost at x=820
    const lx = 820;
    g.strokeStyle = '#141824';
    g.lineWidth = 10;
    g.beginPath(); g.moveTo(lx, gy); g.lineTo(lx, gy - 470); g.stroke();
    // Lamp head
    g.fillStyle = '#1e2436';
    rr(g, lx - 22, gy - 505, 44, 38, 8); g.fill();
    const lampGlow = g.createRadialGradient(lx, gy - 486, 4, lx, gy - 486, 130);
    lampGlow.addColorStop(0, 'rgba(255, 224, 130, 0.95)');
    lampGlow.addColorStop(0.35, 'rgba(255, 190, 80, 0.28)');
    lampGlow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    g.fillStyle = lampGlow;
    g.beginPath(); g.arc(lx, gy - 486, 130, 0, Math.PI * 2); g.fill();

    // Wooden park bench (left-center)
    const bx = 250, by = gy;
    g.fillStyle = '#161925';
    g.fillRect(bx + 18, by - 88, 12, 88);
    g.fillRect(bx + 230, by - 88, 12, 88);
    const wood = g.createLinearGradient(bx, by - 140, bx, by - 75);
    wood.addColorStop(0, '#78442a');
    wood.addColorStop(1, '#4a2818');
    g.fillStyle = wood;
    rr(g, bx, by - 145, 260, 18, 4); g.fill();
    rr(g, bx, by - 120, 260, 18, 4); g.fill();
    rr(g, bx - 6, by - 92, 272, 16, 4); g.fill();
  });

  // Ground Plane (1.0x parallax): Grass strip + stone path + drifting golden leaves
  layer(g, cam, 1.0, () => {
    const grd = g.createLinearGradient(0, gy, 0, H);
    grd.addColorStop(0, darkShift > 0.4 ? '#151b2b' : '#2a2232');
    grd.addColorStop(1, '#090b12');
    g.fillStyle = grd;
    g.fillRect(-100, gy, W + 200, H - gy + 100);

    // Warm rim highlight along path edge
    g.strokeStyle = `rgba(251, 191, 36, ${lerp(0.45, 0.14, darkShift)})`;
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-100, gy); g.lineTo(W + 200, gy); g.stroke();

    // Drifting golden leaves / bright bokeh orbs for rich foreground motion
    const r = rng(409);
    for (let i = 0; i < 42; i++) {
      const lx = ((r() * W + safeT * (180 + r() * 140)) % (W + 140)) - 70;
      const ly = 180 + r() * (gy - 180) + Math.sin(safeT * 4.2 + i) * 32;
      const alpha = lerp(0.85, 0.5, darkShift) * (0.5 + 0.5 * Math.sin(safeT * 5.0 + i));
      g.fillStyle = i % 3 === 0 ? `rgba(253, 224, 71, ${alpha})` : `rgba(251, 146, 60, ${alpha})`;
      g.save();
      g.translate(lx, ly);
      g.rotate(safeT * 2.5 + i);
      g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  });
  g.restore();
}

export function drawFlashbackRoom(g, W, H, cam, t, opt = {}) {
  const safeT = Number.isFinite(t) ? t : 0;
  const accent = opt.accent ?? 'rgba(126, 232, 255, 0.34)';
  const cz = cam?.z || 1;
  const gy = opt.gy ?? 1360;
  g.save();
  g.translate(W / 2 + (cam?.x || 0) * 0.45, H / 2 + (cam?.y || 0) * 0.45);
  if (cam?.r) g.rotate(cam.r);
  g.scale(cz, cz);
  g.translate(-W / 2, -H / 2);

  // Midnight city sky
  const bg = g.createLinearGradient(0, 0, 0, gy);
  bg.addColorStop(0, '#050814');
  bg.addColorStop(0.55, '#0c1529');
  bg.addColorStop(1, '#162442');
  g.fillStyle = bg;
  g.fillRect(-260, -260, W + 520, H + 520);

  // Far Plane (0.25x): City buildings with lit windows
  layer(g, cam, 0.25, () => {
    const rb = rng(888);
    const blds = [
      { x: -80, w: 230, h: 680 },
      { x: 165, w: 210, h: 540 },
      { x: 390, w: 260, h: 740 },
      { x: 670, w: 220, h: 610 },
      { x: 905, w: 250, h: 700 },
    ];
    for (const b of blds) {
      g.fillStyle = '#090f1e';
      g.fillRect(b.x, gy - b.h, b.w, b.h);
      g.strokeStyle = 'rgba(126, 232, 255, 0.12)';
      g.lineWidth = 2;
      g.strokeRect(b.x, gy - b.h, b.w, b.h);
      for (let wy = gy - b.h + 36; wy < gy - 120; wy += 48) {
        for (let wx = b.x + 24; wx < b.x + b.w - 34; wx += 42) {
          if (rb() > 0.42) {
            g.fillStyle = rb() > 0.7 ? 'rgba(251, 191, 36, 0.35)' : 'rgba(126, 232, 255, 0.22)';
            g.fillRect(wx, wy, 22, 28);
          }
        }
      }
    }
  });

  // Mid Plane (0.55x): Streetlamp + parked black MIB sedan silhouette
  layer(g, cam, 0.55, () => {
    // Sleek black MIB sedan behind right side
    const cx = 690, cy = gy;
    g.fillStyle = '#060911';
    g.beginPath();
    g.moveTo(cx - 170, cy - 18);
    g.lineTo(cx - 155, cy - 68);
    g.lineTo(cx - 85, cy - 108);
    g.lineTo(cx + 65, cy - 108);
    g.lineTo(cx + 145, cy - 64);
    g.lineTo(cx + 170, cy - 18);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(126, 232, 255, 0.35)';
    g.lineWidth = 2.5;
    g.stroke();
    // Wheels + headlight glow
    g.fillStyle = '#020306';
    g.beginPath(); g.arc(cx - 95, cy - 16, 26, 0, Math.PI * 2); g.arc(cx + 95, cy - 16, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(186, 230, 253, 0.75)';
    rr(g, cx - 168, cy - 52, 16, 12, 4); g.fill();

    // Tall streetlamp on left
    const lx = 170;
    g.strokeStyle = '#1e293b'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(lx, gy); g.lineTo(lx, gy - 540); g.lineTo(lx + 70, gy - 540); g.stroke();
    const cone = g.createLinearGradient(lx + 70, gy - 535, lx + 70, gy);
    cone.addColorStop(0, 'rgba(126, 232, 255, 0.35)');
    cone.addColorStop(1, 'rgba(126, 232, 255, 0.02)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(lx + 52, gy - 535);
    g.lineTo(lx + 88, gy - 535);
    g.lineTo(lx + 240, gy);
    g.lineTo(lx - 100, gy);
    g.closePath();
    g.fill();
  });

  // Ground Plane: Wet asphalt + cyan reflection + sweeping mist/bokeh
  layer(g, cam, 1.0, () => {
    const grd = g.createLinearGradient(0, gy, 0, H);
    grd.addColorStop(0, '#0f172a');
    grd.addColorStop(1, '#04060c');
    g.fillStyle = grd;
    g.fillRect(-260, gy, W + 520, H - gy + 260);
    g.strokeStyle = 'rgba(126, 232, 255, 0.35)';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(-260, gy); g.lineTo(W + 520, gy); g.stroke();

    const sx = 540 + Math.sin(safeT * 1.8) * 160;
    const rg = g.createRadialGradient(sx, 860, 20, sx, 860, 620);
    rg.addColorStop(0, accent);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath(); g.arc(sx, 860, 620, 0, Math.PI * 2); g.fill();

    const r = rng(707);
    for (let i = 0; i < 36; i++) {
      const px = ((r() * W + safeT * (160 + r() * 130)) % (W + 140)) - 70;
      const py = ((r() * gy - safeT * (65 + r() * 50)) % gy + gy) % gy;
      const a = 0.32 + 0.35 * Math.sin(safeT * 4.5 + i);
      g.fillStyle = `rgba(186, 230, 253, ${a})`;
      g.beginPath(); g.arc(px, py, 4 + r() * 6, 0, Math.PI * 2); g.fill();
    }
  });
  g.restore();
}

export function drawMIBStranger(g, x, y, s = 1, t = 0, opt = {}) {
  const dir = opt.dir ?? -1; // -1 faces left toward HERO
  const holdCase = opt.holdCase ?? true;
  g.save();
  g.translate(x, y);

  // Ground contact shadow
  g.fillStyle = 'rgba(0, 0, 0, 0.45)';
  g.beginPath(); g.ellipse(0, 3, 44 * s, 9 * s, 0, 0, Math.PI * 2); g.fill();

  g.scale(s * dir, s);

  // Far leg + polished dress shoe
  g.strokeStyle = '#141722'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-10, -86); g.lineTo(-18, -6); g.stroke();
  g.fillStyle = '#090a0f';
  rr(g, -28, -11, 28, 12, 5); g.fill();

  // Near leg + polished dress shoe with specular
  g.strokeStyle = '#0b0d14'; g.lineWidth = 18;
  g.beginPath(); g.moveTo(10, -86); g.lineTo(15, -5); g.stroke();
  g.fillStyle = '#07080c';
  rr(g, 6, -11, 30, 12, 5); g.fill();
  g.strokeStyle = 'rgba(126, 232, 255, 0.35)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(12, -8); g.lineTo(28, -8); g.stroke();

  // Tailored Suit Jacket (gradient + lapels + shirt V + silk tie)
  const suitGrad = g.createLinearGradient(-28, -182, 28, -76);
  suitGrad.addColorStop(0, '#1c2130');
  suitGrad.addColorStop(0.5, '#0e111a');
  suitGrad.addColorStop(1, '#07080d');
  g.fillStyle = suitGrad;
  g.beginPath();
  g.moveTo(-27, -176);
  g.quadraticCurveTo(0, -184, 27, -176);
  g.lineTo(29, -80);
  g.quadraticCurveTo(0, -74, -29, -80);
  g.closePath();
  g.fill();

  // Cool cyan key rim on suit shoulder/back
  g.strokeStyle = '#7ee8ff';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-27, -175);
  g.lineTo(-29, -82);
  g.stroke();

  // Crisp white shirt V-front
  g.fillStyle = '#f1f5f9';
  g.beginPath();
  g.moveTo(-10, -178);
  g.lineTo(14, -178);
  g.lineTo(4, -134);
  g.closePath();
  g.fill();

  // Black silk tie + silver tie clip
  g.fillStyle = '#090b10';
  g.beginPath();
  g.moveTo(0, -176);
  g.lineTo(6, -176);
  g.lineTo(8, -138);
  g.lineTo(3, -126);
  g.lineTo(-2, -138);
  g.closePath();
  g.fill();
  g.fillStyle = '#cbd5e1';
  g.fillRect(-1, -152, 9, 2.5);

  // Notched lapels
  g.fillStyle = '#181d2b';
  g.beginPath(); g.moveTo(-12, -178); g.lineTo(-2, -140); g.lineTo(-16, -148); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(15, -178); g.lineTo(5, -140); g.lineTo(19, -148); g.closePath(); g.fill();

  // Two subtle suit buttons
  g.fillStyle = '#334155';
  g.beginPath(); g.arc(4, -118, 2.5, 0, Math.PI * 2); g.arc(4, -102, 2.5, 0, Math.PI * 2); g.fill();

  // Head + Slicked Charcoal Contour + MIB Rim
  const headY = -216;
  const hGrad = g.createRadialGradient(8, headY - 8, 6, 0, headY, 36);
  hGrad.addColorStop(0, '#1e2433');
  hGrad.addColorStop(1, '#090b11');
  g.fillStyle = hGrad;
  g.beginPath(); g.arc(0, headY, 34, 0, Math.PI * 2); g.fill();

  // Cool rim along back of head
  g.strokeStyle = '#7ee8ff'; g.lineWidth = 3.5;
  g.beginPath(); g.arc(0, headY, 34, Math.PI * 0.65, Math.PI * 1.45); g.stroke();

  // Wireless MIB earpiece + faint cyan LED
  g.strokeStyle = '#94a3b8'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-24, headY + 6); g.quadraticCurveTo(-28, headY + 24, -18, headY + 34); g.stroke();
  g.fillStyle = '#22d3ee';
  g.beginPath(); g.arc(-24, headY + 5, 3, 0, Math.PI * 2); g.fill();

  // Signature MIB Wrap-Around Sunglasses + diagonal specular reflection
  g.fillStyle = '#030407';
  rr(g, -6, headY - 12, 22, 14, 4); g.fill();
  rr(g, 18, headY - 12, 18, 14, 4); g.fill();
  g.strokeStyle = '#94a3b8'; g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-22, headY - 6); g.lineTo(-6, headY - 6);
  g.moveTo(16, headY - 7); g.lineTo(18, headY - 7);
  g.stroke();

  // Specular glint sweep across sunglasses
  const glint = ((t * 0.7) % 1);
  g.strokeStyle = 'rgba(224, 242, 254, 0.75)'; g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(0 + glint * 8, headY - 10); g.lineTo(-4 + glint * 8, headY);
  g.moveTo(23 + glint * 6, headY - 10); g.lineTo(19 + glint * 6, headY);
  g.stroke();

  // Stoic flat mouth
  g.strokeStyle = '#cbd5e1'; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(6, headY + 14); g.lineTo(20, headY + 13); g.stroke();

  // Extended arm holding briefcase or pen
  g.strokeStyle = '#0e111a'; g.lineWidth = 15; g.lineCap = 'round';
  if (holdCase) {
    g.beginPath(); g.moveTo(22, -166); g.lineTo(38, -124); g.lineTo(44, -92); g.stroke();
    // White cuff peek
    g.strokeStyle = '#f1f5f9'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(42, -96); g.lineTo(44, -90); g.stroke();
  } else {
    g.beginPath(); g.moveTo(22, -166); g.lineTo(48, -152); g.lineTo(66, -158); g.stroke();
  }

  g.restore();
}

export function drawBriefcase5M(g, x, y, s = 1, t = 0, opt = {}) {
  const openAmt = clamp(opt.open ?? 0, 0, 1);
  g.save();
  g.translate(x, y);
  g.scale(s, s);

  // Shadow underneath
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.beginPath(); g.ellipse(0, 52, 84, 12, 0, 0, Math.PI * 2); g.fill();

  // Brushed titanium body
  const bg = g.createLinearGradient(-80, -45, 80, 45);
  bg.addColorStop(0, '#475569');
  bg.addColorStop(0.5, '#1e293b');
  bg.addColorStop(1, '#0f172a');
  g.fillStyle = bg;
  rr(g, -80, -42, 160, 88, 10); g.fill();
  g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5;
  rr(g, -80, -42, 160, 88, 10); g.stroke();

  // Corner guards + chrome latches
  g.fillStyle = '#cbd5e1';
  rr(g, -82, -44, 18, 18, 4); g.fill();
  rr(g, 64, -44, 18, 18, 4); g.fill();
  rr(g, -46, -46, 18, 10, 3); g.fill();
  rr(g, 28, -46, 18, 10, 3); g.fill();

  // Handle
  g.strokeStyle = '#090b10'; g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-22, -42); g.lineTo(-22, -56); g.lineTo(22, -56); g.lineTo(22, -42);
  g.stroke();

  if (openAmt > 0.1) {
    // Glowing green cash stacks inside
    const glow = g.createRadialGradient(0, -35, 8, 0, -35, 95);
    glow.addColorStop(0, `rgba(34, 197, 94, ${0.45 * openAmt})`);
    glow.addColorStop(1, 'rgba(34, 197, 94, 0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(0, -35, 95, 0, Math.PI * 2); g.fill();

    for (let i = -2; i <= 2; i++) {
      g.fillStyle = '#16a34a';
      rr(g, i * 26 - 11, -36 - openAmt * 22, 22, 26, 3); g.fill();
      g.fillStyle = '#facc15';
      g.fillRect(i * 26 - 11, -26 - openAmt * 22, 22, 5);
    }
  }

  // "$5M" badge on front
  text(g, '$5,000,000', 0, 8, {
    size: 24, weight: 900, color: '#22c55e', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.8)',
  });

  // Specular sweep
  const sp = ((t * 0.6) % 1.4) - 0.2;
  const sx = lerp(-75, 75, clamp(sp, 0, 1));
  g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(sx, -38); g.lineTo(sx - 18, 42); g.stroke();

  g.restore();
}

export function drawPage3Contract(g, x, y, s = 1, t = 0, opt = {}) {
  const hl = clamp(opt.highlight ?? 1, 0, 1);
  g.save();
  g.translate(x, y);
  g.scale(s, s);

  // Parchment shadow + sheet
  g.fillStyle = 'rgba(0,0,0,0.55)';
  rr(g, -222, -288, 460, 590, 16); g.fill();
  const paper = g.createLinearGradient(-230, -295, 230, 295);
  paper.addColorStop(0, '#fcfaf2');
  paper.addColorStop(1, '#e7e0cf');
  g.fillStyle = paper;
  rr(g, -230, -295, 460, 590, 16); g.fill();

  // Header
  text(g, 'PAGE 3 — AGREEMENT', 0, -242, {
    size: 26, weight: 900, color: '#0f172a', font: FONTS.ui, align: 'center',
  });
  g.strokeStyle = '#cbd5e1'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-185, -212); g.lineTo(185, -212); g.stroke();

  // Top legal boilerplate lines
  g.fillStyle = '#94a3b8';
  for (let i = 0; i < 4; i++) {
    rr(g, -180, -185 + i * 26, 360 - (i === 3 ? 90 : 0), 10, 4); g.fill();
  }

  // Crimson Highlight Sweep behind Clause 3.4
  if (hl > 0.01) {
    g.fillStyle = 'rgba(239, 68, 68, 0.24)';
    rr(g, -190, -58, 380 * hl, 94, 10); g.fill();
    g.strokeStyle = `rgba(239, 68, 68, ${0.85 * hl})`; g.lineWidth = 3;
    rr(g, -190, -58, 380 * hl, 94, 10); g.stroke();
  }

  text(g, 'YOUR BEST FRIEND', 0, -26, {
    size: 32, weight: 900, color: '#b91c1c', font: FONTS.ui, align: 'center',
  });
  text(g, 'FORGETS YOU. FOREVER.', 0, 16, {
    size: 28, weight: 900, color: '#dc2626', font: FONTS.ui, align: 'center',
  });

  // Bottom boilerplate lines
  g.fillStyle = '#94a3b8';
  for (let i = 0; i < 3; i++) {
    rr(g, -180, 74 + i * 26, 340 - i * 35, 10, 4); g.fill();
  }

  // Green $5,000,000 APPROVED Stamp
  g.save();
  g.translate(82, 200);
  g.rotate(-0.18);
  g.strokeStyle = '#16a34a'; g.lineWidth = 4;
  rr(g, -110, -32, 220, 64, 8); g.stroke();
  text(g, '$5,000,000', 0, 2, {
    size: 28, weight: 900, color: '#15803d', font: FONTS.ui, align: 'center',
  });
  g.restore();

  // Signature line
  g.strokeStyle = '#334155'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-180, 220); g.lineTo(-40, 220); g.stroke();
  text(g, 'SIGNED', -110, 242, {
    size: 16, weight: 800, color: '#64748b', font: FONTS.ui, align: 'center',
  });

  g.restore();
}

export function drawMemoryPolaroid(g, x, y, s = 1, rot = 0, label = '12 YEARS', dissolve = 0, seed = 11) {
  const d = clamp(dissolve, 0, 1);
  if (d >= 0.99) return;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  g.globalAlpha = 1 - d;

  // Polaroid frame
  g.fillStyle = '#f8fafc';
  rr(g, -105, -125, 210, 250, 10); g.fill();
  // Inner scene box
  const inner = g.createLinearGradient(-88, -108, 88, 60);
  inner.addColorStop(0, '#1e3a8a');
  inner.addColorStop(1, '#f59e0b');
  g.fillStyle = inner;
  rr(g, -88, -108, 176, 168, 6); g.fill();

  // Two tiny silhouette friends inside photo
  g.fillStyle = '#0e0b12';
  g.beginPath(); g.arc(-28, -32, 18, 0, Math.PI * 2); g.arc(28, -32, 18, 0, Math.PI * 2); g.fill();
  g.fillRect(-42, -12, 28, 52);
  g.fillRect(14, -12, 28, 52);

  text(g, label, 0, 94, {
    size: 22, weight: 900, color: '#0f172a', font: FONTS.ui, align: 'center',
  });

  // Dissolving ash/ember specks as memory fades
  if (d > 0.05) {
    const r = rng(seed);
    for (let i = 0; i < 24; i++) {
      const px = (r() - 0.5) * 210;
      const py = (r() - 0.5) * 240 - d * 95;
      g.fillStyle = `rgba(248, 250, 252, ${(1 - d) * 0.85})`;
      g.beginPath(); g.arc(px, py, 2 + r() * 3, 0, Math.PI * 2); g.fill();
    }
  }

  g.restore();
}

export function drawSplitMeters(g, cashAmt, friendPct, y = 260) {
  const safeCash = Number.isFinite(cashAmt) ? cashAmt : 0;
  const safePct = Number.isFinite(friendPct) ? friendPct : 0;
  // Editorial twin columns in upper open sky (zero overlap with characters below)
  // Left: Cash Counter
  text(g, 'CASH BALANCE', 290, y - 34, {
    size: 22, weight: 800, color: '#94a3b8', font: FONTS.ui, align: 'center',
  });
  text(g, `$${Math.round(safeCash).toLocaleString('en-US')}`, 290, y + 18, {
    size: 46, weight: 900, color: '#22c55e', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.85)', isTitle: false,
  });

  // Right: Friendship Memory Meter
  text(g, 'JAKE MEMORY', 790, y - 34, {
    size: 22, weight: 800, color: '#94a3b8', font: FONTS.ui, align: 'center', isTitle: false,
  });
  const pct = clamp(safePct, 0, 100);
  text(g, `${Math.round(pct)}%`, 790, y + 18, {
    size: 46, weight: 900, color: pct > 30 ? '#38bdf8' : '#ef4444', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.85)', isTitle: false,
  });
  // Thin bar underneath
  g.fillStyle = 'rgba(15, 23, 42, 0.85)';
  rr(g, 670, y + 48, 240, 12, 6); g.fill();
  if (pct > 0.5) {
    g.fillStyle = pct > 30 ? '#38bdf8' : '#ef4444';
    rr(g, 670, y + 48, 240 * (pct / 100), 12, 6); g.fill();
  }
}
