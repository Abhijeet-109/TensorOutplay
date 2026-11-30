// scenes/shots/01_vanish.js — Shots s01, s02, s03: Moon vanishes, 1.28s light delay, sky snaps black
import {
  E, clamp, lerp, prog, ease, alpha, rng,
  seg, circle, ring, glow, text, measure, FONTS,
  cameraRig, layer, wordTime, talkAmount, registerShot,
} from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO } from '/project/scenes/cast.js';
import { cosmicBackdrop, citySkyline, drawDetailedMoon, measuredChip } from '/project/scenes/sets/_moon_props.js';

const W = 1080, H = 1920, GY = H - 160;

// s01 (0.00 - 2.18): "If the Moon vanished right now,"
registerShot('s01', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyIn', { amt: 1.0, drift: 0.35 });
    const vanishAt = Math.max(0.55, wordTime('vanished', 0.1) - info.shot.start);
    const vp = ease.out(prog(t, vanishAt, vanishAt + 0.42));

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: vp * 0.25, moonWash: 1 - vp }));
    layer(g, cam, 0.55, () => {
      drawDetailedMoon(g, W * 0.52, 540, 175, info.globalT, { glow: 0.95, vanishProg: vp });
    });
    layer(g, cam, 0.9, () => {
      citySkyline(g, W, GY, info.globalT, { H, darkProg: vp * 0.2 });
      g.fillStyle = '#070b14';
      g.fillRect(-100, GY, W + 200, H - GY + 100);
    });
    layer(g, cam, 1.0, () => {
      const mx = W * 0.36;
      const p = breathe(posesAt(t, [[0, 'stand'], [0.45, 'pointUp'], [1.3, 'handsOnHead']], 0.28), t, 1.2, 1);
      const ex = t < vanishAt ? 'awe' : 'shocked';
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(mx, GY + 2, 58, 10, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: mx, y: GY, s: 1.65, facing: 1,
        expr: ex, pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#ffaa00', dir: [0.8, -0.5] },
      });
    });

    hudHeader(g, t, {
      title: 'LUNAR EVENT · T+0.00s',
      status: vp > 0.4 ? 'MOON VANISHED' : 'FULL MOON',
      dotColor: vp > 0.4 ? '#ff5c5c' : '#dbeafe',
      y: 235,
    });
  },
});

// s02 (2.18 - 5.50): "you wouldn't know for 1.28 seconds,"
registerShot('s02', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyIn', { amt: 1.15, drift: 0.3 });
    const lightP = ease.inOut(prog(t, 0.2, dur - 0.15));
    const timer = (lightP * 1.28).toFixed(2);

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.35, moonWash: 0.4 }));
    layer(g, cam, 0.8, () => {
      const topY = 470, botY = 1230;
      // Ghost afterimage ring where Moon was
      ring(g, W / 2, topY, 95, 3, alpha('#93c5fd', 0.35 + 0.2 * Math.sin(t * 4)));
      ring(g, W / 2, topY, 95 + (t * 40) % 60, 2, alpha('#7ee8ff', 0.25 * (1 - ((t * 0.7) % 1))));
      text(g, 'MOON GONE', W / 2, topY, { size: 32, font: FONTS.ui, weight: 900, color: '#93c5fd', spacing: 2 });

      // Light travel beam (384,400 km)
      seg(g, [[W / 2, topY + 110], [W / 2, botY - 120]], 4, alpha('#38bdf8', 0.28));
      const pulseY = lerp(topY + 110, botY - 120, lightP);
      glow(g, W / 2, pulseY, 90, '#7ee8ff', 0.8);
      circle(g, W / 2, pulseY, 16, '#e0f2fe');
      circle(g, W / 2, pulseY, 8, '#ffffff');

      // Distance chip in empty side space
      measuredChip(g, '384,400 KM', W * 0.76, lerp(topY + 140, botY - 150, 0.42), {
        size: 30, bg: '#0b1426', border: '#38bdf8', color: '#bae6fd',
      });

      // Tiny Earth target below
      circle(g, W / 2, botY, 74, '#1d4ed8');
      glow(g, W / 2, botY, 110, '#38bdf8', 0.45);
      text(g, 'EARTH', W / 2, botY, { size: 30, font: FONTS.ui, weight: 900, color: '#f8fafc' });
    });

    layer(g, cam, 1.0, () => {
      citySkyline(g, W, GY, info.globalT, { H, darkProg: 0.25 });
      g.fillStyle = '#070b14'; g.fillRect(-100, GY, W + 200, H - GY + 100);
      const mx = W * 0.24;
      const p = breathe(posesAt(t, [[0, 'pointUp'], [1.5, 'explain']], 0.3), t, 1.2, 2);
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(mx, GY + 2, 50, 9, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: mx, y: GY, s: 1.45, facing: 1,
        expr: 'worried', pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#ffaa00', dir: [0.8, -0.4] },
      });

      measuredChip(g, `SIGNAL DELAY · ${timer}s / 1.28s`, W / 2, 1465, {
        size: 32, bg: '#0c162b', border: '#fbbf24', color: '#fde68a',
      });
    });

    hudHeader(g, t, {
      title: 'SPEED OF LIGHT',
      status: `${timer} SECONDS`,
      dotColor: '#7ee8ff',
      y: 235,
    });
  },
});

// s03 (5.50 - 8.05): "then the sky snaps black."
registerShot('s03', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const snapT = Math.max(0.45, wordTime('snaps', 0) - info.shot.start);
    const snapP = ease.out(prog(t, snapT, snapT + 0.22));
    const cam = cameraRig(t, dur, snapP > 0.1 ? 'impact' : 'dollyIn', { amt: 1.0, drift: 0.3 });

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: snapP, moonWash: 1 - snapP }));
    layer(g, cam, 0.85, () => {
      citySkyline(g, W, GY, info.globalT, { H, darkProg: snapP });
      g.fillStyle = '#050811'; g.fillRect(-100, GY, W + 200, H - GY + 100);
      // Radial shockwave ring when sky snaps black
      if (snapP > 0 && snapP < 0.98) {
        ring(g, W / 2, 560, 80 + snapP * 760, 6 * (1 - snapP), alpha('#ef4444', 0.7 * (1 - snapP)));
      }
    });
    layer(g, cam, 1.0, () => {
      const mx = W * 0.5;
      const p = breathe(posesAt(t, [[0, 'stand'], [snapT, 'handsOnHead']], 0.18), t, 1.3, 3);
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(mx, GY + 2, 62, 10, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: mx, y: GY, s: 1.75, facing: 1,
        expr: snapP > 0.2 ? 'terrified' : 'worried',
        pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: snapP > 0.2 ? '#ff5c5c' : '#ffaa00', dir: [0.85, -0.4] },
      });
    });

    hudHeader(g, t, {
      title: 'T+1.28 SECONDS',
      status: snapP > 0.3 ? 'PITCH BLACK' : 'LIGHT ARRIVES',
      dotColor: snapP > 0.3 ? '#ef4444' : '#fbbf24',
      y: 235,
    });
  },
});
