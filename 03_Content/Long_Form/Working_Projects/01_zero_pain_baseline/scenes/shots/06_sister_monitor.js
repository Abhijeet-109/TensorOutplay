// shots/06_sister_monitor.js — Shots s029 - s032: Sister spots cuts, Fastening wrist monitor, Pleading look, Gauge macro
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { indoorRoom } from '../sets/indoor.js';
import { HERO, MAYA } from '../cast.js';

// s029: "Your sister spots your bleeding hands." — Living Room Maya Panic
registerShot('s029', { draw(g, t, info) {
  const cam = { z: 1.08 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'livingRoom');

  layer(g, cam, 1, (g) => {
    // Maya on left backing up, hands raised in horror
    drawFigure(g, {
      x: CX - 160,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: MAYA,
      pose: breathe(POSES.handsOnHead, t),
      expr: 'shocked',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 4 }
    });

    // Hero on right showing cut/bleeding hands
    drawFigure(g, {
      x: CX + 160,
      y: GY,
      s: 1.45,
      facing: -1,
      outfit: HERO,
      pose: breathe(POSES.reach, t),
      expr: 'neutral',
      rim: { color: M.rim, dir: [0.8, -0.6], w: 4 }
    });

    // Blood droplets on Hero hands
    circle(g, CX + 105, GY - 170, 5, '#dc2626');
    circle(g, CX + 115, GY - 165, 4, '#dc2626');
  });
  FX.dust(g, t, { count: 30, color: '#ffd599', a: 0.3 });
}});

// s030: "She weeps... fastening a glowing monitor to your wrist." — Wrist Fastening Close-up
registerShot('s030', { draw(g, t, info) {
  const CX = E.W / 2, CY = E.H * 0.52;
  g.fillStyle = '#140f1a'; g.fillRect(0, 0, E.W, E.H);

  // Soft warm ambient glow
  glow(g, CX, CY, 300, '#c084fc', 0.25);

  // Hero arm in blue sleeve extending from right
  seg(g, [[CX + 320, CY + 40], [CX, CY]], 52, HERO.color);
  seg(g, [[CX, CY], [CX - 90, CY - 20]], 36, '#0e0b12'); // bare wrist/hand

  // Maya delicate hands clasping around Hero wrist
  circle(g, CX - 30, CY - 40, 28, '#0e0b12');
  circle(g, CX + 30, CY + 40, 28, '#0e0b12');
  seg(g, [[CX - 120, CY - 140], [CX - 30, CY - 40]], 36, MAYA.color); // Maya violet sleeve

  // Glowing Cyan/Teal Wrist Monitor Strap
  rr(g, CX - 22, CY - 35, 44, 70, 10);
  g.fillStyle = '#0f172a'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
  glow(g, CX, CY, 50, '#38bdf8', 0.8 + Math.sin(t * 8) * 0.2);

  // Monitor screen display
  rr(g, CX - 14, CY - 24, 28, 48, 6);
  g.fillStyle = '#0284c7'; g.fill();
  circle(g, CX, CY, 4, '#ffffff');
}});

// s031: "Promise me you check the screen." — Emotional Over-the-shoulder
registerShot('s031', { draw(g, t, info) {
  const cam = { z: 1.15, x: 0 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'livingRoom');

  layer(g, cam, 1, (g) => {
    // Maya facing camera, pleading expression with tears
    drawFigure(g, {
      x: CX - 80,
      y: GY,
      s: 1.55,
      facing: 1,
      outfit: MAYA,
      pose: breathe(POSES.holdFront, t),
      expr: 'sad',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 5 }
    });

    // Hero in foreground over-the-shoulder silhouette
    drawFigure(g, {
      x: CX + 180,
      y: GY,
      s: 1.65,
      facing: -1,
      outfit: HERO,
      pose: POSES.stand,
      expr: 'neutral',
      rim: { color: M.rim, dir: [0.8, -0.6], w: 3 }
    });
  });
  FX.dust(g, t, { count: 30, color: '#ffd599', a: 0.3 });
}});

// s032: "Can a pulsing gauge... ever replace human instinct?" — Macro Wrist Gauge HUD
registerShot('s032', { draw(g, t, info) {
  UI.blueprint(g, { grid: 45, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.5;

  // Outer circular smartwatch / wrist monitor housing
  ring(g, CX, CY, 190, 8, '#334155');
  circle(g, CX, CY, 185, '#090d16');
  glow(g, CX, CY, 220, '#38bdf8', 0.3);

  // Digital Heart Rate Waveform (ECG)
  g.strokeStyle = '#22c55e'; g.lineWidth = 3; g.beginPath();
  for (let x = CX - 140; x <= CX + 140; x += 4) {
    const u = (x - (CX - 140)) / 280;
    const beat = (u * 3 - t * 2.5) % 1;
    let dy = 0;
    if (beat > 0.4 && beat < 0.45) dy = -35;
    else if (beat > 0.45 && beat < 0.5) dy = 25;
    g.lineTo(x, CY - 20 + dy);
  }
  g.stroke();

  // Metrics readouts on smartwatch screen
  text(g, 'BPM: 78', CX - 60, CY - 70, { size: 24, color: '#4ade80', font: FONTS.ui, weight: 900 });
  text(g, '36.8°C', CX + 60, CY - 70, { size: 24, color: '#38bdf8', font: FONTS.ui, weight: 900 });
  
  // Tissue integrity circular meter
  ring(g, CX, CY + 70, 35, 6, '#334155');
  ring(g, CX, CY + 70, 35, 6, '#38bdf8', { from: -Math.PI / 2, to: Math.PI * 0.8 });
  text(g, 'DAMAGE: 0%', CX, CY + 130, { size: 20, color: '#94a3b8', font: FONTS.ui, weight: 800, align: 'center' });
}});
