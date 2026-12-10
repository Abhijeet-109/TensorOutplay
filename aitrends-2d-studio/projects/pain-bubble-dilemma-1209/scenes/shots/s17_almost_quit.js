import { registerShot, E, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet } from '../sets/_pain_assets.js';

registerShot('s17_almost_quit', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 1.7, 'dollyIn', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(710, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 710, y: GY, s: 1.55, facing: 1,
        expr: 'sad',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 39.6, 41.3),
        rim: { color: '#ef4444' },
        pose: posesAt(lt, [[0, 'reach'], [0.9, 'sad']], 0.4),
      });
    });
  },
});
