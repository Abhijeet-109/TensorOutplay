import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { drawDayClinicSet, drawPainBubble, drawMacroAnatomyInsert } from '../sets/_pain_assets.js';

registerShot('s08_broken_bones', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 2.3, 'panLeft', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 0.75, () => {
      drawMacroAnatomyInsert(g, 'bone', 540, 520, 0.9, (info?.globalT ?? lt), ease.power4Out(prog(lt, 0.3, 2.0)));
    });

    layer(g, cam, 1.0, () => {
      drawFigure(g, { outfit: HERO, x: 320, y: GY, s: 1.55, facing: 1, expr: 'thinking', talk: talkAmount((info?.globalT ?? lt), 16.3, 18.6),
        pose: posesAt(lt, [[0, 'reach'], [1.1, 'pointUp']], 0.35) });
      drawFigure(g, { outfit: JAKE, x: 700, y: GY, s: 1.55, facing: -1, expr: lt > 1.2 ? 'happy' : 'scared',
        pose: posesAt(lt, [[0, 'holdFront'], [1.2, 'cheer']], 0.35) });
      drawFigure(g, { outfit: MAYA, x: 870, y: GY, s: 1.5, facing: -1, expr: lt > 1.5 ? 'happy' : 'worried',
        pose: posesAt(lt, [[0, 'sad'], [1.5, 'relaxed']], 0.35) });
      drawPainBubble(g, 540, lerp(1080, 740, prog(lt, 0.2, 2.2)), 44, (info?.globalT ?? lt), { phase: 1.1 });
    });
  },
});
