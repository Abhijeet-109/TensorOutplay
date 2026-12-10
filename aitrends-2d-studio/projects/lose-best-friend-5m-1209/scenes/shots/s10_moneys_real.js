import { registerShot, E, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawGoldenParkSet, drawBriefcase5M, drawSplitMeters } from '../sets/_dilemma_assets.js';

registerShot('s10_moneys_real', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'dollyIn', { amt: 1.85 });
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: 0.88 });

    layer(g, cam, 0.75, () => {
      drawSplitMeters(g, 5000000, 0, 260);
    });

    layer(g, cam, 1.0, () => {
      drawBriefcase5M(g, 710, GY - 140, 1.2, (info?.globalT ?? lt), { open: 1 });
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(370, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 370, y: GY, s: 1.55, facing: 1,
        expr: 'sad',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 26.45, 29.50),
        pose: posesAt(lt, [[0, 'sad'], [1.0, 'think'], [2.2, 'sad']], 0.4),
      });
    });
  },
});
