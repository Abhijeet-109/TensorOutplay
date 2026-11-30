// scenes/shots/02_darkness.js — Shots s04, s05: Full moon outshines stars -> nights turn 5x darker
import {
  clamp, lerp, prog, ease, alpha, seg, circle, ring, glow, text, FONTS,
  cameraRig, layer, talkAmount, registerShot,
} from '/engine/core.js';
import { drawFigure, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, compareBars } from '/engine/ui2d.js';
import { MAYA } from '/project/scenes/cast.js';
import { cosmicBackdrop, citySkyline, drawDetailedMoon, measuredChip } from '/project/scenes/sets/_moon_props.js';

const W = 1080, H = 1920, GY = H - 160;

// s04 (8.05 - 10.60): "A full moon outshines every star combined,"
registerShot('s04', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'panRight', { amt: 0.9, drift: 0.3 });

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.05, moonWash: 1.0 }));
    layer(g, cam, 0.55, () => {
      drawDetailedMoon(g, W * 0.5, 535, 195, info.globalT, { glow: 1.0 });
      measuredChip(g, '0.32 LUX · FULL MOON', W * 0.5, 790, {
        size: 32, bg: '#0c162b', border: '#93c5fd', color: '#e0f2fe',
      });
    });
    layer(g, cam, 0.9, () => {
      citySkyline(g, W, GY, info.globalT, { H, darkProg: 0.05 });
      g.fillStyle = '#060a14'; g.fillRect(-100, GY, W + 200, H - GY + 100);
    });
    layer(g, cam, 1.0, () => {
      const mx = W * 0.35;
      const p = breathe(posesAt(t, [[0, 'pointUp'], [1.1, 'explain']], 0.3), t, 1.2, 4);
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.beginPath(); g.ellipse(mx, GY + 2, 56, 10, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: MAYA, x: mx, y: GY, s: 1.6, facing: 1,
        expr: 'awe', pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#d7bde2', dir: [0.8, -0.5] },
      });
    });

    hudHeader(g, t, {
      title: 'NIGHT SKY BRIGHTNESS',
      status: 'MOON OUTSHINES STARS',
      dotColor: '#bae6fd',
      y: 235,
    });
  },
});

// s05 (10.60 - 13.70): "so nights instantly turn five times darker."
registerShot('s05', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyOut', { amt: 0.9, drift: 0.3 });
    const darkP = ease.out(prog(t, 0.25, 1.1));

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: darkP, moonWash: 1 - darkP }));
    layer(g, cam, 0.85, () => {
      citySkyline(g, W, GY, info.globalT, { H, darkProg: darkP });
      g.fillStyle = '#04070f'; g.fillRect(-100, GY, W + 200, H - GY + 100);
    });
    layer(g, cam, 1.0, () => {
      // Telemetry bars placed cleanly in empty upper sky with zero label/bar collision
      const rows = [
        { label: 'MOONLIT · 0.32 LUX', v: 0.95, color: '#bae6fd', y: 440 },
        { label: 'STARLIGHT · 0.001 LUX', v: 0.16, color: '#ef4444', y: 545 },
      ];
      rows.forEach((r, i) => {
        const bp = ease.out(prog(t, 0.12 + i * 0.25, 0.95 + i * 0.25));
        text(g, r.label, 120, r.y, {
          size: 30, color: '#e2e8f0', font: FONTS.ui, weight: 900, align: 'left', spacing: 2,
        });
        g.fillStyle = alpha(r.color, 0.16);
        g.beginPath(); g.roundRect(120, r.y + 24, 840, 26, 13); g.fill();
        g.fillStyle = r.color;
        g.beginPath(); g.roundRect(120, r.y + 24, Math.max(26, 840 * r.v * bp), 26, 13); g.fill();
      });
      measuredChip(g, '5× DARKER NIGHTS', W / 2, 680, {
        size: 34, bg: '#160b16', border: '#ef4444', color: '#fca5a5',
      });

      const mx = W * 0.56;
      const p = breathe(posesAt(t, [[0, 'handsOnHead'], [1.4, 'crouch']], 0.35), t, 1.25, 5);
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(mx, GY + 2, 58, 10, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: MAYA, x: mx, y: GY, s: 1.65, facing: -1,
        expr: 'scared', pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#ef4444', dir: [-0.8, -0.4] },
      });
    });

    hudHeader(g, t, {
      title: 'SURFACE ILLUMINATION',
      status: '5× DARKER',
      dotColor: '#ef4444',
      y: 235,
    });
  },
});
