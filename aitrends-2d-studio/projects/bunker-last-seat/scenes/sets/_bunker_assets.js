// Custom micro-detailed assets for bunker-last-seat (9:16 1080x1920)
// Uses canonical HERO, JAKE, SARA (sara_CANONICAL.js), and cityVertical (city_vertical_CANONICAL.js).
// Deterministic rendering: rng(seed) only, zero Math.random().

import { FONTS, clamp, lerp, ease, text, circle, ring, rr, seg, linGrad, radGrad, alpha, rng } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';

/**
 * Shared Loop Anchor used in BOTH s008 (end) and s001 (0.00s)
 * Guarantees Frame N-1 == Frame 0 pixel-for-pixel for an invisible loop seam.
 */
export function drawBunkerLoopAnchor(g, W, H, heroOutfit, t, talkAmt, expr = 'worried', zoomScale = 1.0) {
  const bg = radGrad(g, W / 2, H * 0.48, 40, H * 0.65, ['#1a1020', '#0d0914', '#05040a']);
  g.fillStyle = bg;
  g.fillRect(-100, -100, W + 200, H + 200);

  // Subtle bunker red/amber emergency ambient halo
  const halo = radGrad(g, W / 2, H * 0.52, 120, 480, ['rgba(239,68,68,0.14)', 'rgba(255,170,0,0.08)', 'rgba(0,0,0,0)']);
  g.fillStyle = halo;
  g.fillRect(0, 0, W, H);

  g.save();
  g.translate(W / 2, H * 0.53);
  g.scale(zoomScale, zoomScale);
  bigFace(g, 0, 0, 240, {
    outfit: heroOutfit,
    expr,
    talk: talkAmt,
    blink: blinkAt(t, 3.4, 0.12, 0.8),
    rimColor: '#ffaa00',
    rimSide: -1,
    rim2: { color: '#ef4444', side: 1 },
  });
  g.restore();
}

/**
 * Falling missiles, red air-raid strobe & realistic fire/smoke plumes over cityVertical
 */
export function drawAttackFX(g, W, H, GY, t) {
  // Flashing red air-raid sky pulse
  const siren = 0.5 + 0.5 * Math.sin(t * 9.0);
  g.fillStyle = alpha('#ef4444', 0.14 * siren);
  g.fillRect(-100, -100, W + 200, H + 200);

  // 3 incoming missile trails + warheads
  for (let i = 0; i < 3; i++) {
    const r = rng(100 + i * 17);
    const u = ((t * 0.65 + i * 0.33) % 1);
    const mx = lerp(180 + i * 260, 260 + i * 240, u);
    const my = lerp(120, GY - 120, u);
    seg(g, [[mx - 45, my - 110], [mx, my]], 6, alpha('#fbbf24', 0.75));
    seg(g, [[mx - 22, my - 55], [mx, my]], 11, alpha('#ef4444', 0.85));
    circle(g, mx, my, 8, '#fef3c7');
  }

  // Distant fire & smoke glow at horizon
  for (let i = 0; i < 2; i++) {
    const fx = 220 + i * 520, fy = GY - 30;
    const fGlow = radGrad(g, fx, fy, 10, 170, ['rgba(251,146,60,0.45)', 'rgba(239,68,68,0.18)', 'rgba(0,0,0,0)']);
    g.fillStyle = fGlow;
    g.fillRect(fx - 180, fy - 180, 360, 260);
  }
}

/**
 * Reinforced Underground Bunker Interior (riveted steel walls, ladder, 2 bolted seats, red emergency beacon)
 */
export function drawUndergroundBunker(g, W, H, GY, t, seat2Taken = false) {
  // Concrete/steel bunker walls
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#0b0f19', '#141b2d', '#1c2438']);
  g.fillRect(-100, -100, W + 200, GY + 100);

  // Vertical steel panel seams & rivets
  for (let x = 90; x < W; x += 180) {
    seg(g, [[x, 0], [x, GY]], 4, '#090d16');
    for (let y = 320; y < GY; y += 160) {
      circle(g, x + 14, y, 4, '#475569');
      circle(g, x - 14, y, 4, '#475569');
    }
  }

  // Overhead blinking red emergency beacon
  const pulse = 0.5 + 0.5 * Math.sin(t * 10);
  const beacon = radGrad(g, 540, 360, 15, 420, [alpha('#ef4444', 0.25 * pulse), 'rgba(239,68,68,0)']);
  g.fillStyle = beacon;
  g.fillRect(100, 320, 880, 620);
  rr(g, 505, 340, 70, 26, 8);
  g.fillStyle = pulse > 0.5 ? '#ef4444' : '#7f1d1d'; g.fill();

  // Steel hatch opening at top-left + vertical ladder
  g.fillStyle = '#050811';
  g.fillRect(140, 0, 220, 340);
  for (let ly = 360; ly <= GY; ly += 85) {
    seg(g, [[185, ly], [315, ly]], 8, '#64748b');
  }
  seg(g, [[185, 340], [185, GY]], 10, '#94a3b8');
  seg(g, [[315, 340], [315, GY]], 10, '#94a3b8');

  // Heavy steel floor
  g.fillStyle = '#0f172a';
  g.fillRect(-100, GY, W + 200, H - GY + 200);
  seg(g, [[-100, GY], [W + 100, GY]], 6, '#334155');

  // 2 Bolted Bunker Seats (Seat 1 = Occupied by MC, Seat 2 = Empty/Glowing!)
  for (const [idx, sx] of [[1, 560], [2, 820]]) {
    const col = idx === 2 && !seat2Taken ? '#fbbf24' : '#475569';
    // Seat frame
    seg(g, [[sx - 45, GY], [sx - 45, GY - 110]], 12, '#334155');
    seg(g, [[sx + 45, GY], [sx + 45, GY - 110]], 12, '#334155');
    rr(g, sx - 65, GY - 125, 130, 26, 8);
    g.fillStyle = '#1e293b'; g.fill();
    g.strokeStyle = col; g.lineWidth = 3; g.stroke();
    // Backrest
    rr(g, sx - 58, GY - 270, 116, 140, 14);
    g.fillStyle = '#1e293b'; g.fill();
    g.strokeStyle = col; g.lineWidth = 3; g.stroke();

    if (idx === 2 && !seat2Taken) {
      text(g, '1 SEAT LEFT', sx, GY - 310, {
        size: 30, weight: 900, color: '#fbbf24', align: 'center', font: FONTS.title,
      });
    }
  }
}

/**
 * Heavy Steel Bunker Hatch Door Framing (for exterior/interior hatch confrontation)
 */
export function drawHatchDoorFrame(g, W, H, GY, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, GY, ['#1c1118', '#2a161b', '#140c10']);
  g.fillRect(-100, -100, W + 200, GY + 100);
  g.fillStyle = '#110e16';
  g.fillRect(-100, GY, W + 200, H - GY + 200);

  // Heavy steel bunker bulkhead & open circular/arched hatch behind characters
  rr(g, 190, 440, 700, GY - 440, 28);
  g.fillStyle = '#1e293b'; g.fill();
  g.strokeStyle = '#64748b'; g.lineWidth = 10; g.stroke();

  // Dark underground shaft
  rr(g, 280, 520, 520, GY - 520, 18);
  g.fillStyle = '#070a12'; g.fill();

  // Hazard yellow/black stripes on threshold
  for (let x = 280; x < 780; x += 48) {
    g.fillStyle = (Math.floor(x / 48) % 2 === 0) ? '#fbbf24' : '#0f172a';
    g.fillRect(x, GY - 18, 48, 18);
  }
}

/**
 * VHS / Tape Rewind Scanline HUD Overlay ("<< REWIND | 10 MINUTES EARLIER")
 */
export function drawRewindHUD(g, W, H, p) {
  g.save();
  // Subtle CRT scanlines
  g.fillStyle = 'rgba(126, 232, 255, 0.06)';
  for (let y = 0; y < H; y += 14) {
    g.fillRect(0, y, W, 3);
  }
  // Tracking noise bar sweeping upward
  const barY = lerp(H, 0, p);
  g.fillStyle = 'rgba(255, 255, 255, 0.14)';
  g.fillRect(0, barY - 22, W, 44);

  // Clean editorial Rewind indicator in Header Tier
  text(g, '<< REWIND', W / 2, 215, {
    size: 46, weight: 900, color: '#7ee8ff', align: 'center', font: FONTS.title,
  });
  const mins = Math.round(lerp(0, 10, p));
  text(g, `${mins} MINUTES EARLIER`, W / 2, 272, {
    size: 32, weight: 800, color: '#f8fafc', align: 'center', font: FONTS.ui,
  });
  g.restore();
}
