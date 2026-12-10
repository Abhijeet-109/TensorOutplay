import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawDayClinicSet, drawMacroAnatomyInsert, drawPainBubble } from '../sets/_pain_assets.js';

registerShot('s09_back_pain', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 1.8, 'tiltUp', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 0.8, () => {
      drawMacroAnatomyInsert(g, 'spine', 540, 520, 0.9, (info?.globalT ?? lt), ease.power4Out(prog(lt, 0.2, 1.6)));
    });

    layer(g, cam, 1.0, () => {
      drawFigure(g, { outfit: HERO, x: 330, y: GY, s: 1.55, facing: 1, expr: 'thinking', talk: talkAmount((info?.globalT ?? lt), 18.6, 20.4),
        pose: posesAt(lt, [[0, 'reach'], [1.0, 'stand']], 0.35) });
      drawFigure(g, { outfit: JAKE, x: 750, y: GY, s: 1.55, facing: -1, expr: lt > 1.0 ? 'happy' : 'sad',
        pose: posesAt(lt, [[0, 'crouch'], [0.9, 'stand']], 0.4) });
      drawPainBubble(g, 720, lerp(1100, 680, prog(lt, 0, 1.7)), 46, (info?.globalT ?? lt), { phase: 0.3 });
    });
  },
});
