import { registerShot, E, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { drawDayClinicSet } from '../sets/_pain_assets.js';

registerShot('s04_no_idea_day', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 2.0, 'dollyOut', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(320, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(710, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(860, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: 320, y: GY, s: 1.55, facing: 1,
        expr: lt > 1.2 ? 'worried' : 'happy',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 6.2, 8.2),
        pose: posesAt(lt, [[0, 'wave'], [1.0, 'relaxed']], 0.35),
      });
      drawFigure(g, {
        outfit: JAKE, x: 710, y: GY, s: 1.55, facing: -1,
        expr: 'happy',
        pose: posesAt(lt, [[0, 'cheer'], [1.0, 'wave']], 0.35),
      });
      drawFigure(g, {
        outfit: MAYA, x: 860, y: GY, s: 1.5, facing: -1,
        expr: 'happy',
        pose: posesAt(lt, [[0, 'stand'], [0.8, 'cheer']], 0.35),
      });
    });
  },
});
