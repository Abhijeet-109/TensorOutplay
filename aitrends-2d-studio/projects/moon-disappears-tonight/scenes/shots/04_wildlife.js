// scenes/shots/04_wildlife.js — Shot s11: Turtles and coral reefs lose their spawning clock
import {
  ease, prog, cameraRig, layer, talkAmount, registerShot,
} from '/engine/core.js';
import { drawFigure, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { MAYA } from '/project/scenes/cast.js';
import { drawCoralAndTurtleScene, measuredChip } from '/project/scenes/sets/_moon_props.js';

const W = 1080, H = 1920, GY = H - 160;

// s11 (25.60 - 29.00): "Within days, turtles and coral reefs lose their spawning clock."
registerShot('s11', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'panLeft', { amt: 0.9, drift: 0.3 });
    const clockLost = ease.inOut(prog(t, 0.35, dur - 0.25));

    layer(g, cam, 0.6, () => {
      drawCoralAndTurtleScene(g, W, H, info.globalT, {
        darkProg: 0.8, clockLost, turtleX: W * 0.56, turtleY: H * 0.44, turtleScale: 1.75,
      });
    });
    layer(g, cam, 1.0, () => {
      // Maya observing from foreground pier edge / glass tank silhouette
      const mx = W * 0.20;
      const p = breathe(posesAt(t, [[0, 'point'], [1.5, 'crouch']], 0.35), t, 1.15, 8);
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(mx, GY + 2, 50, 9, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: MAYA, x: mx, y: GY, s: 1.45, facing: 1,
        expr: 'worried', pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#7ee8ff', dir: [0.8, -0.4] },
      });

      measuredChip(g, 'SPAWNING CLOCK BROKEN', W * 0.58, 1260, {
        size: 30, bg: '#091526', border: '#f43f5e', color: '#fda4af',
      });
    });

    hudHeader(g, t, {
      title: 'WITHIN DAYS',
      status: 'ECOSYSTEM COLLAPSE',
      dotColor: '#fb7185',
      y: 235,
    });
  },
});
