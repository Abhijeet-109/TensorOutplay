import { registerShot, E, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { drawDayClinicSet, walkCycle } from '../sets/_pain_assets.js';

registerShot('s07_line_up_door', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 2.3, 'dollyOut', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        outfit: HERO, x: 260, y: GY, s: 1.5, facing: 1,
        expr: 'happy',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 14.0, 16.3),
        pose: posesAt(lt, [[0, 'wave'], [1.1, 'point']], 0.35),
      });
      const q = [
        { o: JAKE, x: 530, ex: 'worried' },
        { o: MAYA, x: 690, ex: 'sad' },
        { o: JAKE, x: 840, ex: 'worried' },
        { o: MAYA, x: 970, ex: 'sad' },
      ];
      q.forEach((p, idx) => {
        g.fillStyle = 'rgba(0,0,0,0.3)';
        g.beginPath(); g.ellipse(p.x, GY + 2, 38, 7, 0, 0, Math.PI * 2); g.fill();
        drawFigure(g, {
          outfit: p.o, x: p.x - lt * 18, y: GY, s: 1.4, facing: -1,
          expr: p.ex,
          pose: idx % 2 === 0 ? walkCycle(lt + idx * 0.3) : posesAt(lt, [[0, 'sad'], [1.0, 'stand']], 0.4),
        });
      });
    });
  },
});
