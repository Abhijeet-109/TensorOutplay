import { registerShot, E, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet, drawMemoryPolaroid } from '../sets/_dilemma_assets.js';

registerShot('s03_best_friend', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'panLeft', { amt: 1.85 });
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: 0.3 });

    layer(g, cam, 0.65, () => {
      const f1 = Math.sin(lt * 18) > -0.6 ? 0.15 : 0.65;
      const f2 = Math.cos(lt * 15) > -0.6 ? 0.2 : 0.7;
      drawMemoryPolaroid(g, 330, 520 + Math.sin(lt * 3) * 12, 1.05, -0.1, '12 YEARS', f1, 12);
      drawMemoryPolaroid(g, 740, 490 + Math.cos(lt * 2.6) * 12, 1.05, 0.09, 'BEST BROS', f2, 24);
    });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(340, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(760, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: 340, y: GY, s: 1.55, facing: 1,
        expr: lt > 1.2 ? 'scared' : 'worried',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 2.85, 5.45),
        pose: posesAt(lt, [[0, 'talk'], [0.9, 'reach'], [1.8, 'handsOnHead']], 0.35),
      });

      drawFigure(g, {
        outfit: JAKE, x: 760, y: GY, s: 1.55, facing: -1,
        expr: 'confused',
        blink: blinkAt(lt + 0.7),
        pose: posesAt(lt, [[0, 'stand'], [0.8, 'shrug'], [1.9, 'crossArms']], 0.35),
      });
    });
  },
});
