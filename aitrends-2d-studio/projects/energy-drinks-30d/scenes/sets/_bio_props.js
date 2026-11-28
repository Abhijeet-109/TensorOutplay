// scenes/sets/_bio_props.js — Preloaded HealthIcons medical vectors + animated biological & prop primitives
import { clamp, lerp, prog, ease, spring, alpha, shade, mix, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { preloadIcons, drawIconProp } from '/engine/longform.js';

await preloadIcons('healthicons');

export function bioIcon(g, name, x, y, size = 320, o = {}) {
  drawIconProp(g, name, x, y, size, { pack: 'healthicons', color: '#7ee8ff', glowAmt: 18, ...o });
}

export function drawEnergyCan(g, x, y, s = 1, rot = 0, o = {}) {
  const { body = '#111827', accent = '#84cc16', rim = '#d9f99d', open = false, fizzT = 0 } = o;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(s, s);
  // Subtle contact glow
  glow(g, 0, 0, 70, accent, 0.28);
  // Aluminum body
  const gr = linGrad(g, -28, 0, 28, 0, [shade(body, -0.3), body, '#1e293b', shade(body, -0.4)]);
  rr(g, -28, -56, 56, 112, 8);
  g.fillStyle = gr;
  g.fill();
  // Neon stripe & lightning bolt emblem
  g.fillStyle = accent;
  g.fillRect(-28, -22, 56, 42);
  poly(g, [[4, -18], [-10, 2], [-1, 2], [-6, 17], [11, -4], [2, -4]], '#090d16');
  // Top & bottom silver rims
  rr(g, -26, -62, 52, 9, 4); g.fillStyle = '#cbd5e1'; g.fill();
  rr(g, -26, 53, 52, 8, 4); g.fillStyle = '#94a3b8'; g.fill();
  // Rim highlight
  seg(g, [[-21, -50], [-21, 48]], 3, alpha(rim, 0.7));
  if (open) {
    // Tilted pull tab + seeded neon fizz droplets
    seg(g, [[-4, -62], [10, -72]], 3, '#e2e8f0');
    const r = rng(42);
    for (let i = 0; i < 10; i++) {
      const ph = ((fizzT * 1.9 + r()) % 1);
      const dx = (r() - 0.5) * 46 * ph;
      const dy = -66 - ph * (48 + r() * 34);
      circle(g, dx, dy, (1 - ph) * 5 + 1.5, alpha(rim, (1 - ph) * 0.9));
    }
  }
  g.restore();
}

export function drawWaterGlass(g, x, y, s = 1, o = {}) {
  const { fill = 0.78, t = 0, color = '#7ee8ff' } = o;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  glow(g, 0, -10, 80, color, 0.28);
  // Tapered clear glass silhouette
  poly(g, [[-26, -54], [26, -54], [20, 48], [-20, 48]], 'rgba(186, 230, 253, 0.14)');
  // Water volume inside
  const h = 88 * clamp(fill, 0.05, 0.95), topY = 44 - h;
  const wave = Math.sin(t * 5) * 3;
  g.fillStyle = linGrad(g, 0, topY, 0, 44, [alpha('#38bdf8', 0.72), alpha('#0284c7', 0.85)]);
  g.beginPath();
  g.moveTo(-20 - 4 * fill, topY);
  g.quadraticCurveTo(0, topY + wave, 20 + 4 * fill, topY);
  g.lineTo(18, 44);
  g.lineTo(-18, 44);
  g.closePath();
  g.fill();
  // Meniscus & floating ice highlight
  seg(g, [[-20 - 3 * fill, topY], [20 + 3 * fill, topY]], 2.5, '#e0f2fe');
  rr(g, -10, topY + 6, 13, 13, 3); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill();
  // Glass outline & rim highlight
  g.strokeStyle = 'rgba(224, 242, 254, 0.78)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-26, -54); g.lineTo(-20, 48); g.lineTo(20, 48); g.lineTo(26, -54); g.stroke();
  seg(g, [[-17, -42], [-14, 34]], 2.5, 'rgba(255,255,255,0.55)');
  g.restore();
}

export function drawHexMolecule(g, x, y, r = 24, color = '#ffc66e', label = '') {
  g.save();
  g.translate(x, y);
  glow(g, 0, 0, r * 2.1, color, 0.45);
  g.fillStyle = alpha(color, 0.25);
  g.strokeStyle = color;
  g.lineWidth = 3.5;
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath();
  g.fill();
  g.stroke();
  if (label) text(g, label, 0, 1, { size: r * 0.72, font: FONTS.ui, weight: 900, color: '#fff' });
  g.restore();
}

export function drawBloodVessel(g, x, y, w, h, lt, o = {}) {
  const { constriction = 0, viscosity = 0, speed = 1, seed = 17, label = '', labelCol = '#7ee8ff', glucose = false } = o;
  const x0 = x - w / 2, x1 = x + w / 2;
  const wallT = lerp(18, 18 + h * 0.24, clamp(constriction));
  const lumenTop = y - h / 2 + wallT, lumenBot = y + h / 2 - wallT;
  const lumenH = Math.max(24, lumenBot - lumenTop);

  // Outer smooth-muscle vessel wall
  rr(g, x0, y - h / 2, w, h, 24);
  g.fillStyle = '#3b0f1b';
  g.fill();
  g.strokeStyle = '#be123c';
  g.lineWidth = 3;
  g.stroke();

  // Inner lumen plasma (bright crimson -> thick dark syrup when dehydrated)
  rr(g, x0 + 6, lumenTop, w - 12, lumenH, 14);
  g.fillStyle = mix('#7f1d1d', '#28070d', clamp(viscosity));
  g.fill();

  // Flowing erythrocytes + optional glucose crystals clipped inside lumen
  g.save();
  rr(g, x0 + 6, lumenTop, w - 12, lumenH, 14);
  g.clip();
  const r = rng(seed);
  const count = 18;
  for (let i = 0; i < count; i++) {
    const baseU = r(), row = r();
    const px = x0 + ((baseU + lt * 0.38 * speed * (0.7 + row * 0.4)) % 1.15 - 0.08) * w;
    const py = lerp(lumenTop + 18, lumenBot - 18, row);
    const rx = lerp(22, 16, clamp(viscosity * 0.5)), ry = lerp(12, 14, clamp(viscosity * 0.5));
    g.fillStyle = mix('#ef4444', '#991b1b', clamp(viscosity));
    g.beginPath();
    g.ellipse(px, py, rx, ry, (r() - 0.5) * 0.4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#fca5a5';
    g.lineWidth = 2;
    g.stroke();
  }
  if (glucose) {
    for (let i = 0; i < 12; i++) {
      const baseU = r(), row = r();
      const px = x0 + ((baseU + lt * 0.55 * speed * (0.8 + row * 0.3)) % 1.15 - 0.08) * w;
      const py = lerp(lumenTop + 14, lumenBot - 14, row);
      poly(g, [[px, py - 8], [px + 8, py], [px, py + 8], [px - 8, py]], 'rgba(254, 240, 138, 0.85)');
    }
  }
  g.restore();

  if (label) {
    text(g, label, x, y - h / 2 - 28, { size: 22, font: FONTS.ui, weight: 900, color: labelCol, spacing: 2 });
  }
}

export function drawAnatomicalTorso(g, cx, cy, s = 1, o = {}) {
  const { color = 'rgba(126, 232, 255, 0.48)' } = o;
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.strokeStyle = color;
  g.fillStyle = 'rgba(14, 34, 62, 0.36)';
  g.lineWidth = 4;
  // Cranium + jaw + neck + shoulders + tapered ribcage + hips + upper legs
  g.beginPath();
  g.arc(0, -330, 62, Math.PI * 0.68, Math.PI * 2.32);
  g.lineTo(30, -258);
  g.lineTo(148, -226);
  g.quadraticCurveTo(182, -214, 192, -162);
  g.lineTo(205, 30);
  g.lineTo(165, 34);
  g.lineTo(142, -135);
  g.lineTo(132, 85);
  g.lineTo(118, 320);
  g.lineTo(42, 320);
  g.lineTo(22, 125);
  g.lineTo(-22, 125);
  g.lineTo(-42, 320);
  g.lineTo(-118, 320);
  g.lineTo(-132, 85);
  g.lineTo(-142, -135);
  g.lineTo(-165, 34);
  g.lineTo(-205, 30);
  g.lineTo(-192, -162);
  g.quadraticCurveTo(-182, -214, -148, -226);
  g.lineTo(-30, -258);
  g.closePath();
  g.fill();
  g.stroke();
  // Subtle ribcage arcs inside chest
  g.strokeStyle = alpha('#7ee8ff', 0.18);
  g.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const ry = -195 + i * 32;
    g.beginPath(); g.moveTo(-102, ry); g.quadraticCurveTo(-52, ry + 14, -14, ry + 4); g.stroke();
    g.beginPath(); g.moveTo(102, ry); g.quadraticCurveTo(52, ry + 14, 14, ry + 4); g.stroke();
  }
  g.restore();
}

export function drawSynapse(g, cx, cy, lt, o = {}) {
  const { mode = 'block', actionAt = 0.5 } = o;
  const p = ease.power4Out(prog(lt, actionAt, actionAt + 0.9));
  // Presynaptic terminal dome (top)
  g.fillStyle = 'rgba(30, 58, 118, 0.45)';
  g.strokeStyle = '#7ee8ff';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx - 240, cy - 310);
  g.bezierCurveTo(cx - 260, cy - 110, cx - 180, cy - 70, cx, cy - 68);
  g.bezierCurveTo(cx + 180, cy - 70, cx + 260, cy - 110, cx + 240, cy - 310);
  g.stroke();
  g.fill();

  // Postsynaptic dendrite membrane (bottom) with 4 receptor cups
  g.fillStyle = 'rgba(36, 28, 72, 0.55)';
  g.strokeStyle = '#a9b8ff';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx - 280, cy + 300);
  g.lineTo(cx - 280, cy + 120);
  const cups = [-180, -60, 60, 180];
  for (const dx of cups) {
    g.lineTo(cx + dx - 30, cy + 120);
    g.arc(cx + dx, cy + 120, 30, Math.PI, 0, true);
  }
  g.lineTo(cx + 280, cy + 120);
  g.lineTo(cx + 280, cy + 300);
  g.stroke();
  g.fill();

  if (mode === 'block') {
    // Caffeine hexagons snap into receptor cups and bounce purple Adenosine away
    cups.forEach((dx, i) => {
      const lock = ease.outBack(prog(lt, 0.15 + i * 0.14, 0.55 + i * 0.14));
      const mx = cx + dx, my = lerp(cy - 120, cy + 112, lock);
      drawHexMolecule(g, mx, my, 24, '#ffc66e', 'CAF');
      // Bouncing adenosine sphere deflected upward
      const hitT = prog(lt, 0.5 + i * 0.18, 1.8 + i * 0.18);
      const ax = cx + dx + (i % 2 ? 1 : -1) * hitT * 75;
      const ay = hitT < 0.4
        ? lerp(cy - 50, cy + 72, hitT / 0.4)
        : lerp(cy + 72, cy - 45, ease.power2Out((hitT - 0.4) / 0.6));
      glow(g, ax, ay, 36, '#a855f7', 0.5);
      circle(g, ax, ay, 18, '#a855f7');
      circle(g, ax - 5, ay - 5, 5, '#e9d5ff');
    });
  } else {
    // Flood mode: caffeine pops loose and tidal wave of purple adenosine locks every receptor
    cups.forEach((dx, i) => {
      const popOut = ease.power2Out(prog(lt, 0.2 + i * 0.1, 0.8 + i * 0.1));
      if (popOut < 0.95) {
        drawHexMolecule(g, cx + dx + (i - 1.5) * 35 * popOut, cy + 112 - popOut * 190, 22, alpha('#ffc66e', 1 - popOut), 'CAF');
      }
      const dock = ease.power4Out(prog(lt, 0.45 + i * 0.12, 1.05 + i * 0.12));
      const ay = lerp(cy - 180, cy + 112, dock);
      glow(g, cx + dx, ay, 42, '#a855f7', 0.65);
      circle(g, cx + dx, ay, 21, '#a855f7');
      circle(g, cx + dx - 6, ay - 6, 6, '#f3e8ff');
    });
    // Extra flooding spheres descending
    const r = rng(91);
    for (let k = 0; k < 14; k++) {
      const sx = cx + (r() - 0.5) * 440;
      const sy = lerp(cy - 280, cy + 65, clamp(p * (0.6 + r() * 0.5)));
      circle(g, sx, sy, 12 + r() * 6, alpha('#c084fc', 0.72));
    }
  }
}
