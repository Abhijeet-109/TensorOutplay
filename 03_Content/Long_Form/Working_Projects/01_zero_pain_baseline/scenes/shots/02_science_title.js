// shots/02_science_title.js — Shots s009 - s012: Thermometer gauge, Giant face alarm, Title card, Godhood
import { E, V, registerShot, mood, layer, blurLayer, backdrop, veil, ease, prog, seg, circle, ring, rr, glow, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { street } from '../sets/street.js';
import { HERO } from '../cast.js';

// s009: "Normal brains scream at forty-five degrees." — Vertical Thermometer Infographic
registerShot('s009', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });
  const CX = E.W * 0.46, CY = E.H * 0.52;
  const p = ease.out(prog(t, 0.2, 1.8));

  // Stick figure on left holding hand toward flame
  UI.lineFigure(g, { x: CX - 310, y: CY + 180, s: 1.25, pose: POSES.reach, color: '#38bdf8' });

  // Dedicated Status Badge Pill (top-left) - crisp, padded, no overlapping
  rr(g, CX - 370, CY - 240, 310, 68, 16);
  g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = p > 0.6 ? '#ef4444' : '#38bdf8'; g.lineWidth = 2.5; g.stroke();
  text(g, 'ALARM STATUS:', CX - 350, CY - 218, { size: 18, color: '#94a3b8', font: FONTS.ui, weight: 800, align: 'left' });
  text(g, p > 0.6 ? 'SCREAMING (45°C)' : 'RISING...', CX - 350, CY - 192, { size: 24, color: p > 0.6 ? '#ef4444' : '#38bdf8', font: FONTS.ui, weight: 900, align: 'left' });

  // Stylized flame under thermometer
  const flX = CX - 90, flY = CY + 150;
  for (let i = -2; i <= 2; i++) {
    const fx = flX + i * 14, fh = 35 + Math.sin(t * 18 + i) * 12;
    circle(g, fx, flY - fh * 0.4, 10, '#f97316');
  }
  glow(g, flX, flY - 20, 100, '#ea580c', 0.5);

  // Vertical Glass Thermometer
  const thX = CX + 110, thY = CY - 180, thW = 28, thH = 340;
  // Glass outer tube
  rr(g, thX - thW / 2, thY, thW, thH, thW / 2);
  g.fillStyle = 'rgba(255, 255, 255, 0.08)'; g.fill();
  g.strokeStyle = 'rgba(255, 255, 255, 0.45)'; g.lineWidth = 3; g.stroke();

  // Bulb at bottom
  circle(g, thX, thY + thH + 15, 35, '#ef4444');
  glow(g, thX, thY + thH + 15, 60, '#dc2626', 0.6);

  // Mercury rising
  const fillH = thH * (0.15 + 0.55 * p);
  rr(g, thX - 8, thY + thH - fillH, 16, fillH + 20, 8);
  g.fillStyle = '#ef4444'; g.fill();
  glow(g, thX, thY + thH - fillH, 30, '#f87171', 0.8);

  // Temperature tick marks & labels
  for (let c = 0; c <= 100; c += 20) {
    const markY = thY + thH - (thH * (c / 100));
    seg(g, [[thX + thW / 2 + 4, markY], [thX + thW / 2 + 16, markY]], 2, 'rgba(255, 255, 255, 0.5)');
    text(g, c + '°C', thX + thW / 2 + 28, markY, { size: 20, color: '#e2e8f0', font: FONTS.ui, weight: 800, align: 'left' });
  }

  // Flashing Warning Threshold Tag at 45°C
  const mark45Y = thY + thH - (thH * 0.45);
  seg(g, [[thX - 35, mark45Y], [thX + thW / 2 + 30, mark45Y]], 3, '#f87171');
  if (p > 0.3) {
    rr(g, thX + 90, mark45Y - 22, 280, 44, 12);
    g.fillStyle = '#ef4444'; g.fill();
    text(g, 'NORMAL THRESHOLD: 45°C', thX + 230, mark45Y, { size: 19, color: '#ffffff', font: FONTS.ui, weight: 900, align: 'center' });
  }
}});

// s010: "You? Nothing." — Giant Face Close-up with PAIN: 0 / 10 HUD readout
registerShot('s010', { draw(g, t, info) {
  blurLayer(g, 14, (g) => street(g, t, { z: 1.5, x: 0 }, { mood: 'dusk' }));
  veil(g, '#100b14', 0.4);

  const M = mood('dusk');
  const r = V(280, 310) * (1 + 0.02 * ease.inOut(t / info.dur));

  // Hero face curious/calm, pupils looking up-right toward meter
  bigFace(g, E.W / 2, E.H * 0.58, r, {
    outfit: HERO,
    expr: 'thinking',
    look: [0.35, -0.4],
    rimColor: M.rim,
    rimSide: -1
  });

  // Futuristic HUD Pain Meter on the left
  const mx = V(160, 80), my = E.H * 0.32;
  text(g, 'PAIN SENSITIVITY', mx, my - 24, { size: 26, color: '#94a3b8', font: FONTS.ui, weight: 800, align: 'left' });
  rr(g, mx, my, 280, 22, 6); g.fillStyle = 'rgba(255, 255, 255, 0.08)'; g.fill();
  // Zero fill (silent indicator)
  circle(g, mx + 12, my + 11, 8, '#38bdf8');
  glow(g, mx + 12, my + 11, 24, '#38bdf8', 0.8);
  text(g, '0.0 / 10 (SILENT)', mx + 310, my + 18, { size: 32, color: '#38bdf8', font: FONTS.ui, weight: 900, align: 'left' });
}});

// s011: "What if you felt zero physical pain?" — Cinematic Title Card
registerShot('s011', { draw(g, t, info) {
  const M = mood('dusk'), cam = { z: 1.05 - 0.04 * ease.inOut(t / info.dur), y: -15 * t };

  layer(g, cam, 0.2, (g) => {
    backdrop(g, M.sky);
    FX.sun(g, E.W / 2, E.H * 0.62, V(90, 110), '#fff3dc', M.key, 4);
    FX.godRays(g, E.W / 2, E.H * 0.62, { count: 14, angle: -Math.PI / 2, spread: Math.PI * 1.6, len: 1600, a: 0.07, t });
  });
  layer(g, cam, 0.5, (g) => FX.skyline(g, { x: -200, y: E.H * 0.74, w: E.W + 400, maxH: V(280, 480), color: '#241a32', windowColor: alpha(M.practical, 0.75), seed: 21 }));
  layer(g, cam, 0.8, (g) => {
    g.fillStyle = '#140e1c'; g.fillRect(-E.W, E.H * 0.74, E.W * 3, E.H);
    FX.skyline(g, { x: -200, y: E.H * 0.8, w: E.W + 400, minH: 50, maxH: V(160, 240), color: '#100a16', windowColor: alpha(M.practical, 0.9), lit: 0.3, seed: 5 });
  });

  FX.dust(g, t, { count: 35, color: '#ffd9b0', a: 0.4 });

  // Vibrant high-contrast Title Card
  const a = ease.out(prog(t, 0.2, 0.8));
  g.save();
  g.translate(E.W / 2, E.H * 0.36);
  // Title glow backdrop
  glow(g, 0, 0, 420, 'rgba(255, 120, 40, 0.55)', a * 0.7);

  // Main Title Lines (Bright Creamy-Gold #ffeaa7, razor sharp)
  text(g, 'WHAT IF YOU FELT', 0, -45, { size: 52, color: '#fef08a', font: FONTS.title, weight: 900, glow: 18, glowColor: 'rgba(255, 180, 50, 0.8)' });
  text(g, 'ZERO PHYSICAL PAIN?', 0, 25, { size: 76, color: '#ffffff', font: FONTS.title, weight: 900, glow: 28, glowColor: 'rgba(255, 120, 40, 0.9)' });

  // Subtitle in sleek dark glass pill with gold stroke
  rr(g, -240, 78, 480, 44, 22);
  g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = 'rgba(250, 204, 21, 0.8)'; g.lineWidth = 2; g.stroke();
  text(g, 'THE CURSE OF SILENT BIOLOGY', 0, 100, { size: 21, color: '#fef08a', font: FONTS.ui, weight: 900, spacing: 2 });
  g.restore();
}});

// s012: "At first... it feels like godhood." — Rooftop sunset silhouette
registerShot('s012', { draw(g, t, info) {
  const cam = { z: 1.1 + 0.06 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'golden', rooftop: true });

  layer(g, cam, 1, (g) => {
    // Hero triumphant pose high above the city
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.55,
      facing: 1,
      outfit: HERO,
      pose: breathe(POSES.cheer, t),
      expr: 'smile',
      rim: { color: '#ffd59a', dir: [0, -1], w: 6 }
    });
  });
  FX.dust(g, t, { count: 40, color: '#ffe4b5', a: 0.4 });
  FX.lensStreak(g, CX, GY - 300, E.W * 1.1, '#ffd59a', 0.25);
}});
