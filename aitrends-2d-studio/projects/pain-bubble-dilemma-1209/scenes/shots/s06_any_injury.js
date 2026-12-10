import { registerShot, E, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawDayClinicSet, drawMacroAnatomyInsert } from '../sets/_pain_assets.js';

registerShot('s06_any_injury', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 2.6, 'panRight', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 0.8, () => {
      const k = ease.power4Out(prog(lt, 0.2, 2.2));
      drawMacroAnatomyInsert(g, 'bone', 330, 560, 0.85, (info?.globalT ?? lt), k);
      drawMacroAnatomyInsert(g, 'fever', 750, 560, 0.85, (info?.globalT ?? lt), k);
    });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(540, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 540, y: GY, s: 1.5, facing: 1,
        expr: 'thinking',
        talk: talkAmount((info?.globalT ?? lt), 11.4, 14.0),
        pose: posesAt(lt, [[0, 'pointUp'], [1.2, 'explain']], 0.3),
      });
    });
  },
});
