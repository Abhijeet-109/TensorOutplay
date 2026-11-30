// scenes/shots/05_climate.js — Shots s12, s13, s14: Worse. Lunar torque gone, tilt destabilizes -> ice ages & scorched equators
import {
  clamp, lerp, prog, ease, alpha, text, FONTS,
  cameraRig, layer, talkAmount, registerShot,
} from '/engine/core.js';
import { drawFigure, bigFace, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO } from '/project/scenes/cast.js';
import { cosmicBackdrop, drawAxialTiltEarth, measuredChip } from '/project/scenes/sets/_moon_props.js';

const W = 1080, H = 1920, GY = H - 160;

// s12 (29.00 - 30.15): "Worse."
registerShot('s12', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyIn', { amt: 1.2, drift: 0.2 });

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.9, moonWash: 0 }));
    layer(g, cam, 1.0, () => {
      bigFace(g, W / 2, 1020, 290, {
        outfit: HERO, expr: 'terrified', blink: blinkAt(t), talk: talkAmount(info.globalT),
        rimColor: '#ef4444', rim2: { color: '#7ee8ff' }, sway: Math.sin(t * 3) * 4,
      });
      const pop = ease.outBack(prog(t, 0.02, 0.24));
      g.save();
      g.translate(W / 2, 430);
      g.scale(pop, pop);
      text(g, 'WORSE.', 0, 0, {
        size: 132, font: FONTS.title, weight: 700, color: '#ef4444',
        glow: 30, glowColor: 'rgba(239,68,68,0.65)', spacing: 4,
      });
      g.restore();
    });
  },
});

// s13 (30.15 - 33.15): "Without lunar torque, Earth's tilt destabilizes,"
registerShot('s13', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyIn', { amt: 0.95, drift: 0.3 });
    const wob = ease.inOut(prog(t, 0.25, dur));
    const tiltDeg = 23.4 + Math.sin(t * 3.4) * 32 * wob;

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.85, moonWash: 0 }));
    layer(g, cam, 0.8, () => {
      drawAxialTiltEarth(g, W / 2, 930, 265, info.globalT, {
        tiltDeg, iceAmt: wob * 0.25, heatAmt: wob * 0.25, showProtractor: true,
      });
    });
    layer(g, cam, 1.0, () => {
      measuredChip(g, `AXIS: ${tiltDeg.toFixed(1)}° (UNSTABLE)`, W / 2, 1465, {
        size: 32, bg: '#140c18', border: '#fbbf24', color: '#fde68a',
      });
    });

    hudHeader(g, t, {
      title: 'LUNAR TORQUE LOST',
      status: 'AXIS DESTABILIZES',
      dotColor: '#fbbf24',
      y: 235,
    });
  },
});

// s14 (33.15 - 36.85): "swinging wildly toward extreme ice ages and scorched equators."
registerShot('s14', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'panLeft', { amt: 1.0, drift: 0.35 });
    const swing = Math.sin(t * 2.7);
    const tiltDeg = lerp(23.4, swing > 0 ? 78 : 4, Math.abs(swing));
    const iceAmt = clamp(prog(t, 0.5, 2.0), 0, 1);
    const heatAmt = clamp(prog(t, 1.2, 3.0), 0, 1);

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.9, moonWash: 0 }));
    layer(g, cam, 0.8, () => {
      drawAxialTiltEarth(g, W * 0.56, 910, 255, info.globalT, {
        tiltDeg, iceAmt, heatAmt, showProtractor: true,
      });
    });
    layer(g, cam, 1.0, () => {
      const mx = W * 0.18;
      const p = breathe(posesAt(t, [[0, 'shrug'], [1.5, 'handsOnHead']], 0.3), t, 1.25, 9);
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(mx, GY + 2, 52, 9, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: mx, y: GY, s: 1.45, facing: 1,
        expr: 'realization', pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#ff7043', dir: [0.85, -0.4] },
      });

      measuredChip(g, '0° ↔ 85° · EXTREME CLIMATE', W * 0.64, 1480, {
        size: 30, bg: '#170a10', border: '#ef4444', color: '#fecaca',
      });
    });

    hudHeader(g, t, {
      title: 'LONG-TERM COLLAPSE',
      status: 'ICE & SCORCHED EARTH',
      dotColor: '#ef4444',
      y: 235,
    });
  },
});
