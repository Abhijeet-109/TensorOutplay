import { registerShot, E, cameraRig, layer, talkAmount, FONTS, text } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { drawDayClinicSet } from '../sets/_pain_assets.js';

registerShot('s11_hero_god_savior', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 3.7, 'dollyIn', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 1.0, () => {
      // Smile cracks briefly right before the condition twist
      const crack = lt > 2.9 && lt < 3.15;
      drawFigure(g, {
        outfit: HERO, x: 540, y: GY, s: 1.65, facing: 1,
        expr: crack ? 'worried' : 'happy',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 22.1, 25.8),
        pose: posesAt(lt, [[0, 'stand'], [1.4, 'wave'], [2.8, 'relaxed']], 0.35),
      });
      drawFigure(g, { outfit: JAKE, x: 240, y: GY, s: 1.45, facing: 1, expr: 'happy',
        pose: posesAt(lt, [[0, 'cheer'], [1.8, 'kneel']], 0.4) });
      drawFigure(g, { outfit: MAYA, x: 840, y: GY, s: 1.45, facing: -1, expr: 'happy',
        pose: posesAt(lt, [[0, 'cheer'], [1.8, 'kneel']], 0.4) });

      const lbl = lt < 1.3 ? 'HERO.' : (lt < 2.4 ? 'GOD.' : 'SAVIOR.');
      text(g, lbl, W / 2, 260, {
        size: 72, weight: 900, color: '#fef08a', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.9)',
      });
    });
  },
});
