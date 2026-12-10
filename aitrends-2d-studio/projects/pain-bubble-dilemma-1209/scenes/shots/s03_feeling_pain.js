import { registerShot, E, shake, cameraRig, layer } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { drawPainRoomSet, drawPainBubble } from '../sets/_pain_assets.js';

registerShot('s03_feeling_pain', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 3.0, 'dollyOut', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    // Faint ghosted patient silhouettes around HERO
    layer(g, cam, 0.75, () => {
      g.save();
      g.globalAlpha = 0.38;
      drawFigure(g, { outfit: JAKE, x: 210, y: GY, s: 1.45, facing: 1, expr: 'sad',
        pose: posesAt(lt, [[0, 'stand'], [1.5, 'holdFront']], 0.5) });
      drawFigure(g, { outfit: MAYA, x: 870, y: GY, s: 1.45, facing: -1, expr: 'sad',
        pose: posesAt(lt, [[0, 'stand'], [1.5, 'sad']], 0.5) });
      g.restore();
    });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = shake(lt, 4, 8, 5);
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(540, GY + 2, 46, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 540 + sx, y: GY + sy * 0.3, s: 1.55, facing: 1,
        expr: 'terrified',
        blink: blinkAt(lt),
        rim: { color: '#ef4444' },
        pose: posesAt(lt, [[0, 'kneel'], [1.4, 'handsOnHead']], 0.4),
      });
      for (let i = 0; i < 4; i++) {
        const ang = lt * 1.9 + (i * Math.PI) / 2;
        drawPainBubble(g, 540 + Math.cos(ang) * 230, 960 + Math.sin(ang) * 95, 36, (info?.globalT ?? lt), { phase: i });
      }
    });
  },
});
