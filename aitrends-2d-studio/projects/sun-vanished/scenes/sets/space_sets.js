// scenes/sets/space_sets.js — Micro-detailed reusable sets for "What If the Sun Vanished?"
import { E, clamp, lerp, prog, ease, rng, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';

// Deep space starfield with subtle nebula & parallax drift
export function drawSpaceBackdrop(g, lt, o = {}) {
  const { bgTop = '#02040c', bgBot = '#070b1a', starCount = 260, drift = 12, nebulaCol = '#1e3a8a' } = o;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [bgTop, bgBot]);
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

  // Subtle nebula glow
  glow(g, 280, 520, 460, nebulaCol, 0.14);
  glow(g, 820, 1280, 420, '#311042', 0.12);

  const r = rng(404);
  for (let i = 0; i < starCount; i++) {
    const sx = ((r() * (E.W + 240) - 120) + lt * drift * (0.3 + r() * 0.7)) % (E.W + 240) - 120;
    const sy = r() * E.H;
    const sz = 0.6 + r() * 2.1;
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(lt * (1.5 + r() * 3) + i));
    const col = i % 9 === 0 ? '#bae6fd' : i % 13 === 0 ? '#fde68a' : '#ffffff';
    circle(g, sx, sy, sz, alpha(col, twinkle));
  }
}

// Micro-detailed Sun with corona, prominences & instant wink-out animation
export function drawSun(g, cx, cy, r, lt, vanishP = 0) {
  const s = clamp(1 - (vanishP * vanishP * vanishP));
  if (s <= 0.01) {
    // Dying afterimage ring
    if (vanishP < 1.35) {
      const ringA = clamp(1 - (vanishP - 0.85) * 2) * 0.45;
      if (ringA > 0) ring(g, cx, cy, r * (1 + vanishP * 0.8), 3, alpha('#ffd026', ringA));
    }
    return;
  }
  const rrCur = r * s;
  glow(g, cx, cy, rrCur * 2.6, '#ffaa00', 0.35 * s);
  glow(g, cx, cy, rrCur * 1.5, '#ff5500', 0.45 * s);

  // Solar flares / prominences
  g.save();
  g.translate(cx, cy);
  g.rotate(lt * 0.18);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const fl = rrCur * (1.08 + 0.14 * Math.sin(lt * 4 + i * 1.7));
    g.strokeStyle = alpha('#ffaa00', 0.4 * s);
    g.lineWidth = 4 * s;
    g.beginPath();
    g.moveTo(Math.cos(a) * rrCur * 0.95, Math.sin(a) * rrCur * 0.95);
    g.quadraticCurveTo(
      Math.cos(a + 0.15) * fl * 1.1, Math.sin(a + 0.15) * fl * 1.1,
      Math.cos(a + 0.25) * rrCur * 0.96, Math.sin(a + 0.25) * rrCur * 0.96
    );
    g.stroke();
  }
  g.restore();

  const sg = radGrad(g, cx - rrCur * 0.25, cy - rrCur * 0.25, rrCur * 0.1, rrCur, ['#fffbeb', '#fde047', '#f97316', '#dc2626']);
  circle(g, cx, cy, rrCur, sg);
}

// Micro-detailed Smartphone with bezels, camera notch, specular glass & custom screen callback
export function drawSmartphone(g, cx, cy, w, h, lt, drawScreen) {
  const x = cx - w / 2, y = cy - h / 2;
  // Drop shadow
  rr(g, x + 10, y + 16, w, h, 36);
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fill();

  // Metallic chassis
  rr(g, x, y, w, h, 36);
  g.fillStyle = linGrad(g, x, y, x + w, y + h, ['#334155', '#0f172a', '#1e293b']);
  g.fill();
  g.strokeStyle = 'rgba(148, 163, 184, 0.55)';
  g.lineWidth = 3;
  g.stroke();

  // Side buttons
  rr(g, x - 4, y + h * 0.22, 4, 44, 2); g.fillStyle = '#475569'; g.fill();
  rr(g, x - 4, y + h * 0.32, 4, 44, 2); g.fill();
  rr(g, x + w, y + h * 0.26, 4, 64, 2); g.fill();

  // Inner screen area
  const pad = 12;
  const sx = x + pad, sy = y + pad, sw = w - pad * 2, sh = h - pad * 2;
  g.save();
  rr(g, sx, sy, sw, sh, 26);
  g.clip();
  g.fillStyle = '#090d16';
  g.fillRect(sx, sy, sw, sh);
  if (drawScreen) drawScreen(g, sx, sy, sw, sh, lt);

  // Subtle diagonal glass reflection
  g.fillStyle = 'rgba(255,255,255,0.04)';
  poly(g, [[sx, sy], [sx + sw * 0.55, sy], [sx, sy + sh * 0.45]], 'rgba(255,255,255,0.04)');
  g.restore();

  // Dynamic Island / camera pill
  rr(g, cx - w * 0.16, sy + 10, w * 0.32, 18, 9);
  g.fillStyle = '#020617'; g.fill();
  circle(g, cx + w * 0.08, sy + 19, 4, '#1e293b');
}

// Frost crystals creeping across corners/edges
export function drawFrostOverlay(g, lt, amount = 0.5) {
  if (amount <= 0.01) return;
  const a = clamp(amount);
  const corners = [[0, 0, 1, 1], [E.W, 0, -1, 1], [0, E.H, 1, -1], [E.W, E.H, -1, -1]];
  const r = rng(909);
  g.save();
  for (const [cx, cy, dx, dy] of corners) {
    const rad = 320 * a;
    const fg = radGrad(g, cx, cy, 10, rad, [alpha('#bae6fd', 0.32 * a), alpha('#7dd3fc', 0.12 * a), 'rgba(125,211,252,0)']);
    circle(g, cx, cy, rad, fg);
    // Crystalline frost needles
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * (Math.PI * 0.48) + 0.04;
      const len = (90 + r() * 180) * a;
      const ex = cx + dx * Math.cos(ang) * len;
      const ey = cy + dy * Math.sin(ang) * len;
      seg(g, [[cx, cy], [ex, ey]], 1.8, alpha('#e0f2fe', 0.38 * a));
      // Branch
      const mx = lerp(cx, ex, 0.6), my = lerp(cy, ey, 0.6);
      seg(g, [[mx, my], [mx + dx * 28 * a, my + dy * 10 * a]], 1.2, alpha('#e0f2fe', 0.28 * a));
    }
  }
  g.restore();
}

// Detailed Night City Blackout Skyline (with flickering windows, streetlamps & emergency strobes)
export function drawBlackoutCity(g, lt, o = {}) {
  const { blackoutP = 0.5, horizonY = 1280 } = o;
  // Night sky with faint cold starlight
  g.fillStyle = linGrad(g, 0, 0, 0, horizonY, ['#02040a', '#070c18', '#0f172a']);
  g.fillRect(-E.W, -E.H, E.W * 3, horizonY + E.H);

  // Dimming Moon (no sunlight to reflect!)
  const moonA = clamp(1 - blackoutP * 0.75);
  circle(g, 830, 380, 48, alpha('#e2e8f0', 0.25 + 0.65 * moonA));
  circle(g, 815, 368, 12, alpha('#94a3b8', 0.25 * moonA));
  circle(g, 845, 396, 8, alpha('#94a3b8', 0.22 * moonA));

  // Distant skyscraper layer
  const r = rng(777);
  const blds = [
    [20, 460, 120], [130, 580, 110], [230, 420, 130], [350, 660, 140],
    [480, 510, 120], [590, 720, 135], [715, 480, 125], [830, 610, 130], [950, 440, 140]
  ];
  for (let i = 0; i < blds.length; i++) {
    const [bx, bh, bw] = blds[i];
    const by = horizonY - bh;
    g.fillStyle = i % 2 === 0 ? '#0b1120' : '#0f172a';
    g.fillRect(bx, by, bw, bh);
    g.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    g.lineWidth = 1.5;
    g.strokeRect(bx, by, bw, bh);

    // Rooftop antenna / beacon
    if (i % 3 === 0) {
      seg(g, [[bx + bw * 0.5, by], [bx + bw * 0.5, by - 48]], 2.5, '#334155');
      const blink = Math.sin(lt * 5 + i) > 0.2 ? 0.9 : 0.15;
      circle(g, bx + bw * 0.5, by - 50, 4, alpha('#ef4444', blink));
    }

    // Building windows flickering out as grid fails
    const cols = 3, rows = Math.floor(bh / 36);
    for (let row = 1; row < rows - 1; row++) {
      for (let col = 0; col < cols; col++) {
        const seed = r();
        const flick = seed > blackoutP * 0.85 && (Math.sin(lt * 18 + row * 7 + col) > -0.6 || seed > 0.7);
        if (flick) {
          const wx = bx + 16 + col * ((bw - 32) / cols);
          const wy = by + row * 34;
          g.fillStyle = seed > 0.6 ? 'rgba(253, 224, 71, 0.72)' : 'rgba(126, 232, 255, 0.45)';
          g.fillRect(wx, wy, 16, 20);
        }
      }
    }
  }

  // Asphalt street + wet reflections
  g.fillStyle = linGrad(g, 0, horizonY, 0, E.H, ['#0f172a', '#050811']);
  g.fillRect(-E.W, horizonY, E.W * 3, E.H - horizonY);
  seg(g, [[-E.W, horizonY], [E.W * 2, horizonY]], 3, 'rgba(148, 163, 184, 0.2)');

  // Emergency strobe glow on wet asphalt
  const strobeR = 0.5 + 0.5 * Math.sin(lt * 16);
  const strobeB = 0.5 + 0.5 * Math.cos(lt * 16);
  glow(g, 260, horizonY + 18, 160, '#ef4444', 0.22 * strobeR);
  glow(g, 310, horizonY + 18, 160, '#3b82f6', 0.22 * strobeB);
}
