import { registerShot, E, lerp, prog, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, MAYA } from '../cast.js';
import { drawDayClinicSet, drawPainBubble } from '../sets/_pain_assets.js';

registerShot('s10_take_it_away', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 1.7, 'tiltUp', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 1.0, () => {
      drawFigure(g, { outfit: HERO, x: 370, y: GY, s: 1.55, facing: 1, expr: 'happy', blink: blinkAt(lt), talk: talkAmount((info?.globalT ?? lt), 20.4, 22.1),
        pose: posesAt(lt, [[0, 'relaxed'], [0.8, 'pointUp']], 0.35) });
      drawFigure(g, { outfit: MAYA, x: 740, y: GY, s: 1.5, facing: -1, expr: 'happy',
        pose: posesAt(lt, [[0, 'cheer'], [0.9, 'wave']], 0.35) });
      drawPainBubble(g, 540, lerp(920, 420, prog(lt, 0, 1.6)), 52, (info?.globalT ?? lt), { phase: 0.9 });
    });
  },
});
