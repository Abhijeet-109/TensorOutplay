// shots/09_resolution.js — Shots s044 - s046: SCN9A Data Card, Sunlit Window, and End Screen
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, linGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { indoorRoom } from '../sets/indoor.js';
import { HERO, MAYA, JAKE, DOC, KID } from '../cast.js';

// s044: "Real patients with SCN9A mutations... survive only through constant caution. Worth it?" — High-Tech Data Card
registerShot('s044', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });

  UI.dataCard(g, t, {
    title: 'SCN9A CHANNEL MUTATION',
    subtitle: 'CONGENITAL INSENSITIVITY TO PAIN (CIP)',
    from: 0,
    to: 100,
    unit: '%',
    decimals: 0,
    start: 0.3,
    dur: 2.2,
    labels: [
      [0.2, 'NERVES: SILENT'],
      [0.6, 'ALARMS: ZERO'],
      [1.0, 'RISK: FATAL']
    ]
  });
}});

// s045: "Look closely at your hands right now. What if a cut... was already bleeding? Would you give up pain... forever?" — Sunlit Window (Direct Audience Address)
registerShot('s045', { draw(g, t, info) {
  const cam = { z: 1.08 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'livingRoom');

  layer(g, cam, 1, (g) => {
    // Floor contact shadows
    circle(g, CX - 220, GY - 2, 38, 'rgba(0,0,0,0.4)');
    circle(g, CX, GY - 2, 42, 'rgba(0,0,0,0.4)');
    circle(g, CX + 220, GY - 2, 38, 'rgba(0,0,0,0.4)');

    // Maya on left sitting gently, listening
    drawFigure(g, {
      x: CX - 220,
      y: GY,
      s: 1.4,
      facing: 1,
      outfit: MAYA,
      pose: breathe(POSES.sit, t),
      expr: 'smile',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 4 }
    });

    // Hero in center turning forward and pointing hand toward audience
    const pointPose = {
      ...POSES.stand,
      eF: [32, -155],
      hF: [55, -165] // points toward camera/viewer
    };

    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: breathe(pointPose, t),
      expr: 'thinking',
      rim: { color: M.rim, dir: [0, -1], w: 5 }
    });

    // White bandage wrap on wrist
    circle(g, CX + 40, GY - 165, 12, '#ffffff');

    // Jake on right leaning supportively
    drawFigure(g, {
      x: CX + 220,
      y: GY,
      s: 1.4,
      facing: -1,
      outfit: JAKE,
      pose: breathe(POSES.relaxed, t),
      expr: 'smile',
      rim: { color: M.rim, dir: [0.8, -0.6], w: 4 }
    });
  });
  FX.dust(g, t, { count: 35, color: '#ffd599', a: 0.35 });
}});

// s046: "Tell us below. Hit like and subscribe for more!" — Premium Animated End Screen
registerShot('s046', { draw(g, t, info) {
  // Rich backdrop gradient
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#161022', '#281734', '#441d24']);
  g.fillRect(0, 0, E.W, E.H);
  glow(g, E.W / 2, E.H * 0.9, E.W * 0.45, '#ff9a5a', 0.35);

  // Premium Serif Question Headline
  const a1 = ease.out(prog(t, 0.1, 0.7));
  text(g, 'Would YOU give up pain forever?', E.W / 2, 130, {
    size: 58,
    font: FONTS.serif,
    weight: 900,
    italic: true,
    color: '#fef08a',
    alpha: a1,
    glow: 20,
    glowColor: 'rgba(255, 170, 90, 0.6)'
  });

  // Animated LIKE Pill (pops in at t >= 0.8s on "like" voiceover beat)
  if (t >= 0.8) {
    const pLike = ease.outBack(prog(t, 0.8, 1.4));
    g.save();
    g.translate(E.W / 2 - 170, 260);
    g.scale(pLike, pLike);
    rr(g, -110, -32, 220, 64, 32);
    g.fillStyle = '#ffffff'; g.fill();
    g.strokeStyle = '#f59e0b'; g.lineWidth = 2.5; g.stroke();
    glow(g, 0, 0, 30, 'rgba(245, 158, 11, 0.5)', 0.6);
    // Thumbs-up icon
    text(g, '👍', -55, 0, { size: 30, align: 'center' });
    text(g, 'LIKE', 25, 0, { size: 28, color: '#0f172a', font: FONTS.ui, weight: 900, align: 'center' });
    g.restore();
  }

  // Animated SUBSCRIBE Button (pops in at t >= 2.0s on "subscribe" voiceover beat)
  if (t >= 1.8) {
    const pSub = ease.outBack(prog(t, 1.8, 2.4));
    g.save();
    g.translate(E.W / 2 + 170, 260);
    g.scale(pSub, pSub);
    // Red pill button
    rr(g, -140, -34, 280, 68, 34);
    g.fillStyle = '#e11d48'; g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.stroke();
    glow(g, 0, 0, 35, 'rgba(225, 29, 72, 0.6)', 0.8);
    // YouTube Play triangle
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(-75, -14);
    g.lineTo(-75, 14);
    g.lineTo(-45, 0);
    g.closePath();
    g.fill();
    text(g, 'SUBSCRIBE', 32, 0, { size: 26, color: '#ffffff', font: FONTS.ui, weight: 900, align: 'center' });
    g.restore();
  }

  // Full Cast Lineup below
  const cast = [HERO, MAYA, JAKE, DOC, KID];
  const n = cast.length, gap = 150, y0 = E.H - 180;
  cast.forEach((of, i) => {
    const k = ease.out(prog(t, 0.3 + i * 0.08, 0.8 + i * 0.08));
    drawFigure(g, {
      x: E.W / 2 + (i - (n - 1) / 2) * gap,
      y: y0 + (1 - k) * 40,
      s: 1.05,
      facing: 1,
      outfit: of,
      pose: POSES.relaxed,
      expr: 'smile',
      alpha: k,
      rim: { color: '#ffd59a', dir: [0, 1] }
    });
  });
}});
