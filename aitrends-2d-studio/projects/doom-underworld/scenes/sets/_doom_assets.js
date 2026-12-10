import { E, clamp, lerp, ease, rng, rr, seg, circle, ring, poly, text, linGrad, FONTS } from '/engine/core.js';

export function drawSanctumLibrary(g, W, H, GY, lt) {
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#090612');
  bg.addColorStop(0.55, '#191028');
  bg.addColorStop(1, '#08060e');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Gothic Sanctum Window (circular mystic Seal of the Vishanti)
  const wx = W * 0.56, wy = 640, wr = 210;
  const wg = g.createRadialGradient(wx, wy, 20, wx, wy, wr * 1.4);
  wg.addColorStop(0, 'rgba(255,175,70,0.28)');
  wg.addColorStop(0.6, 'rgba(139,92,246,0.14)');
  wg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = wg;
  circle(g, wx, wy, wr * 1.4, wg);

  circle(g, wx, wy, wr, '#0e0a1a');
  ring(g, wx, wy, wr, 8, '#78350f');
  ring(g, wx, wy, wr * 0.84, 3, 'rgba(251,191,36,0.45)');
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4;
    seg(g, [[wx + Math.cos(a) * wr, wy + Math.sin(a) * wr], [wx - Math.cos(a) * wr, wy - Math.sin(a) * wr]], 3, 'rgba(251,191,36,0.3)');
  }

  // Floating glowing spellbooks
  const r = rng(19);
  for (let i = 0; i < 5; i++) {
    const bx = 140 + r() * (W - 280);
    const by = 480 + r() * 520 + Math.sin(lt * 2 + i) * 14;
    g.save(); g.translate(bx, by); g.rotate((r() - 0.5) * 0.35);
    rr(g, -34, -22, 68, 44, 4);
    g.fillStyle = '#451a03'; g.fill();
    g.strokeStyle = '#fbbf24'; g.lineWidth = 2; g.stroke();
    rr(g, -28, -17, 26, 34, 2); g.fillStyle = '#fef3c7'; g.fill();
    rr(g, 2, -17, 26, 34, 2); g.fillStyle = '#fde68a'; g.fill();
    g.restore();
  }

  // Glowing floor ritual ring
  g.fillStyle = '#0c0814';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  g.strokeStyle = 'rgba(251,191,36,0.45)'; g.lineWidth = 4;
  g.beginPath(); g.ellipse(W * 0.5, GY + 34, 380, 36, 0, 0, Math.PI * 2); g.stroke();
}

export function drawUnderworldGates(g, W, H, GY, lt, opts = {}) {
  const { crack = 0.6, emerald = false } = opts;
  const col = emerald ? '#22ff66' : '#ef4444';
  const colSoft = emerald ? 'rgba(34,255,102,' : 'rgba(239,68,68,';

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#040308');
  bg.addColorStop(0.6, emerald ? '#061a11' : '#1c070b');
  bg.addColorStop(1, '#050408');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Volumetric light pouring through cracking gate seam
  const gapW = lerp(4, 150, clamp(crack));
  const glow = g.createRadialGradient(W * 0.5, GY - 440, 10, W * 0.5, GY - 440, 580);
  glow.addColorStop(0, `${colSoft}${0.55 * clamp(crack) + 0.15})`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.fillRect(0, 200, W, H - 200);

  // Glowing core seam
  g.fillStyle = emerald ? '#d1fae5' : '#fecaca';
  g.fillRect(W * 0.5 - gapW / 2, 360, gapW, GY - 360);

  // Left & Right monolithic obsidian stone doors
  const doorW = 390;
  const lx = W * 0.5 - gapW / 2 - doorW;
  const rx = W * 0.5 + gapW / 2;
  for (const dx of [lx, rx]) {
    g.fillStyle = linGrad(g, dx, 360, dx + doorW, GY, ['#1e293b', '#0f172a', '#020617']);
    g.fillRect(dx, 360, doorW, GY - 360);
    g.strokeStyle = col; g.lineWidth = 4;
    g.strokeRect(dx, 360, doorW, GY - 360);
    // Engraved glowing vertical rune lines
    for (let ry = 440; ry < GY - 80; ry += 140) {
      rr(g, dx + 70, ry, doorW - 140, 68, 8);
      g.strokeStyle = `${colSoft}0.35)`; g.lineWidth = 3; g.stroke();
    }
  }

  // Stone floor
  g.fillStyle = '#07060c';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 4, col);
}

export function drawDemonBargainSet(g, W, H, GY, lt) {
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#090306');
  bg.addColorStop(0.6, '#24080e');
  bg.addColorStop(1, '#080306');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // 3 Towering Horned Shadow Demons in background
  const demons = [
    { x: 230, y: GY - 30, s: 1.15 },
    { x: 540, y: GY - 60, s: 1.40 },
    { x: 850, y: GY - 30, s: 1.15 },
  ];
  for (const d of demons) {
    g.save(); g.translate(d.x, d.y); g.scale(d.s, d.s);
    g.fillStyle = '#050205';
    g.beginPath();
    g.moveTo(-110, 0); g.lineTo(-85, -300); g.lineTo(85, -300); g.lineTo(110, 0); g.closePath(); g.fill();
    circle(g, 0, -345, 52, '#050205');
    // Curved horns
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(side * 34, -372);
      g.quadraticCurveTo(side * 88, -425, side * 56, -468);
      g.quadraticCurveTo(side * 42, -415, side * 18, -382);
      g.closePath(); g.fill();
      // Glowing crimson eyes
      circle(g, side * 18, -345, 7, '#ef4444');
    }
    g.restore();
  }

  // Floor
  g.fillStyle = '#0c0408';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
}

export function drawSoulScale(g, cx, cy, scale, lt) {
  g.save(); g.translate(cx, cy); g.scale(scale, scale);
  const tilt = Math.sin(lt * 2.5) * 0.22 - 0.12;
  // Stand
  seg(g, [[0, -120], [0, 140]], 10, '#d97706');
  rr(g, -90, 140, 180, 22, 8); g.fillStyle = '#b45309'; g.fill();

  g.save(); g.translate(0, -110); g.rotate(tilt);
  seg(g, [[-170, 0], [170, 0]], 8, '#fbbf24');
  // Left pan (Glowing Soul Orb)
  seg(g, [[-160, 0], [-195, 110]], 3, '#fde68a');
  seg(g, [[-160, 0], [-125, 110]], 3, '#fde68a');
  rr(g, -205, 110, 90, 16, 8); g.fillStyle = '#fbbf24'; g.fill();
  circle(g, -160, 88, 28, '#38bdf8');
  circle(g, -160, 88, 16, '#e0f2fe');
  // Right pan (Crimson Pact)
  seg(g, [[160, 0], [125, 110]], 3, '#fde68a');
  seg(g, [[160, 0], [195, 110]], 3, '#fde68a');
  rr(g, 115, 110, 90, 16, 8); g.fillStyle = '#fbbf24'; g.fill();
  circle(g, 160, 88, 24, '#ef4444');
  g.restore();
  g.restore();
}

export function drawLatverianThroneSet(g, W, H, GY, lt, opts = {}) {
  const { lightning = true } = opts;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#020705');
  bg.addColorStop(0.55, '#071c14');
  bg.addColorStop(1, '#020605');
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Emerald backlight
  const eg = g.createRadialGradient(W * 0.5, GY - 380, 20, W * 0.5, GY - 380, 560);
  eg.addColorStop(0, 'rgba(34,255,102,0.28)');
  eg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = eg;
  g.fillRect(0, 200, W, H - 200);

  // Tall gothic obsidian pillars
  for (const px of [110, 910]) {
    g.fillStyle = '#07120e';
    g.fillRect(px, 240, 60, GY - 240);
    g.strokeStyle = 'rgba(34,255,102,0.35)'; g.lineWidth = 3;
    g.strokeRect(px, 240, 60, GY - 240);
  }

  // Deterministic emerald arcane lightning arcs
  if (lightning) {
    const r = rng(Math.floor(lt * 12) + 7);
    for (let k = 0; k < 4; k++) {
      let lx = r() * W, ly = 260 + r() * 400;
      g.strokeStyle = 'rgba(167,243,208,0.65)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(lx, ly);
      for (let s = 0; s < 5; s++) {
        lx += (r() - 0.5) * 160; ly += 60 + r() * 90;
        g.lineTo(lx, ly);
      }
      g.stroke();
    }
  }

  g.fillStyle = '#030806';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 4, '#22ff66');
}

export function drawKineticDoomCaption(g, word, y, lt, opts = {}) {
  const { size = 128, color = '#22ff66', scaleIn = true } = opts;
  const p = scaleIn ? ease.outBack(clamp(lt / 0.14)) : 1;
  g.save();
  g.translate(E.W * 0.5, y);
  g.scale(p, p);
  text(g, word, 6, 8, { size, weight: 900, color: '#000000', align: 'center', font: FONTS.title });
  text(g, word, 0, 0, { size, weight: 900, color, align: 'center', font: FONTS.title });
  g.restore();
}
