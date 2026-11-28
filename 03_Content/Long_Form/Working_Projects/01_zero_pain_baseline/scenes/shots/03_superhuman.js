// shots/03_superhuman.js — Shots s013 - s015: Ghost pepper diagram, Jake stunned, Barefoot winter sprint
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { street } from '../sets/street.js';
import { indoorRoom } from '../sets/indoor.js';
import { HERO, JAKE } from '../cast.js';

// s013: "You crunch ghost peppers like sweet candy." — Capsaicin & Heat Receptor Blueprint (Crisp & High-Contrast)
registerShot('s013', { draw(g, t, info) {
  UI.blueprint(g, { grid: 60, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.48;

  // Left Node 1: Red Chili Pepper Card (Capsaicin)
  const px1 = CX - 340, py1 = CY - 100;
  rr(g, px1 - 120, py1 - 45, 240, 90, 16);
  g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = '#ef4444'; g.lineWidth = 2.5; g.stroke();
  // Chili icon
  seg(g, [[px1 - 70, py1 + 10], [px1 - 45, py1 - 10], [px1 - 35, py1 - 20]], 12, '#ef4444');
  circle(g, px1 - 32, py1 - 22, 4, '#22c55e'); // stem
  text(g, 'CAPSAICIN', px1 + 25, py1 - 6, { size: 21, color: '#f87171', font: FONTS.ui, weight: 900, align: 'center' });
  text(g, 'CHEMICAL HEAT', px1 + 25, py1 + 18, { size: 14, color: '#94a3b8', font: FONTS.ui, weight: 800, align: 'center' });

  // Left Node 2: Flame Card (Physical Heat)
  const px2 = CX - 340, py2 = CY + 110;
  rr(g, px2 - 120, py2 - 45, 240, 90, 16);
  g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = '#f97316'; g.lineWidth = 2.5; g.stroke();
  // Flame icon
  circle(g, px2 - 60, py2 + 8, 16, '#f97316');
  circle(g, px2 - 60, py2 - 6, 10, '#fde047');
  text(g, 'HEAT (>43°C)', px2 + 25, py2 - 6, { size: 21, color: '#fb923c', font: FONTS.ui, weight: 900, align: 'center' });
  text(g, 'THERMAL SENSOR', px2 + 25, py2 + 18, { size: 14, color: '#94a3b8', font: FONTS.ui, weight: 800, align: 'center' });

  // Central Glowing Receptor Node: SAME HEAT SENSOR (TRPV1)
  const cx0 = CX + 180, cy0 = CY + 5;
  rr(g, cx0 - 170, cy0 - 75, 340, 150, 22);
  g.fillStyle = 'rgba(15, 23, 42, 0.92)'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
  glow(g, cx0, cy0, 140, 'rgba(2, 132, 199, 0.45)', 0.5);

  circle(g, cx0 - 100, cy0, 26, '#38bdf8');
  glow(g, cx0 - 100, cy0, 40, '#0284c7', 0.8);
  text(g, 'SAME HEAT SENSOR', cx0 + 28, cy0 - 20, { size: 24, color: '#f0f9ff', font: FONTS.ui, weight: 900, align: 'center' });
  text(g, 'TRPV1 ION CHANNEL', cx0 + 28, cy0 + 12, { size: 18, color: '#7dd3fc', font: FONTS.ui, weight: 800, align: 'center' });
  text(g, 'ACTIVATION: SILENCED', cx0 + 28, cy0 + 38, { size: 14, color: '#38bdf8', font: FONTS.ui, weight: 800, align: 'center' });

  // Animated dashed connecting lines feeding into central receptor
  for (const [sx, sy] of [[px1 + 120, py1], [px2 + 120, py2]]) {
    g.save();
    g.setLineDash([12, 10]);
    g.lineDashOffset = -t * 40;
    seg(g, [[sx, sy], [cx0 - 170, cy0]], 3, 'rgba(255, 255, 255, 0.65)');
    g.restore();
    // Traveling pulse dot
    const ku = (t * 1.5) % 1;
    const dotX = lerp(sx, cx0 - 170, ku), dotY = lerp(sy, cy0, ku);
    circle(g, dotX, dotY, 7, '#ffffff');
    glow(g, dotX, dotY, 22, '#38bdf8', 0.8);
  }
}});

// s014: "The catch? Your best friend stares... stunned." — Cafe Two-shot with kinetic shock
registerShot('s014', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'cafe');

  layer(g, cam, 1, (g) => {
    // Contact shadows
    circle(g, CX - 180, GY - 2, 38, 'rgba(0,0,0,0.4)');
    circle(g, CX + 180, GY - 2, 38, 'rgba(0,0,0,0.4)');

    // Jake shock recoil animation (body tilts back, trembling)
    const recoil = ease.outBack(prog(t, 0.15, 0.65));
    const shakeX = (Math.random() - 0.5) * (1 - prog(t, 0.15, 1.2)) * 6;
    const jakeX = CX - 180 - recoil * 24 + shakeX;

    drawFigure(g, {
      x: jakeX,
      y: GY,
      s: 1.45,
      rot: -0.12 * recoil,
      facing: 1,
      outfit: JAKE,
      pose: POSES.handsOnHead,
      expr: 'shocked',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 4.5 }
    });

    // Exclamation / shock lines from Jake
    if (recoil > 0.4) {
      for (let i = -1; i <= 1; i++) {
        const lx = jakeX + i * 28, ly = GY - 275 - Math.abs(i) * 12;
        seg(g, [[lx, ly], [lx + i * 16, ly - 28]], 3, '#fde047');
      }
    }

    // Hero on right smirking comfortably while eating
    drawFigure(g, {
      x: CX + 180,
      y: GY,
      s: 1.45,
      facing: -1,
      outfit: HERO,
      pose: breathe(POSES.stand, t),
      expr: 'smirk',
      rim: { color: M.rim, dir: [0.8, -0.6], w: 4 }
    });

    // Ghost pepper in Hero hand
    circle(g, CX + 130, GY - 170, 9, '#ef4444');
    glow(g, CX + 130, GY - 170, 20, '#dc2626', 0.5);
  });
  FX.dust(g, t, { count: 30, color: '#ffd599', a: 0.3 });
}});

// s015: "How did you sprint barefoot across jagged winter ice?" — Midnight Ice Sprint
registerShot('s015', { draw(g, t, info) {
  const cam = { z: 1.08, x: -30 * t };
  const { GY, CX, M } = street(g, t, cam, { mood: 'midnight', ice: true });

  layer(g, cam, 1, (g) => {
    // Hero sprinting across the ice with run cycle
    const run = walkPose(t * 3.8 * Math.PI * 2, { run: true, stride: 52, lift: 38 });
    drawFigure(g, {
      x: CX + 40,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: run,
      expr: 'determined',
      rim: { color: '#93c5fd', dir: [0.8, -0.6], w: 5 }
    });

    // Flying frost ice shards kick up behind feet
    for (let i = 0; i < 7; i++) {
      const ix = CX - 30 - ((t * 180 + i * 40) % 220);
      const iy = GY - 8 - ((t * 120 + i * 35) % 80);
      circle(g, ix, iy, 3, '#e0f2fe');
      glow(g, ix, iy, 12, '#38bdf8', 0.4);
    }
  });
  FX.snow(g, t, { count: 80, speed: 45, color: '#dbeafe' });
}});
