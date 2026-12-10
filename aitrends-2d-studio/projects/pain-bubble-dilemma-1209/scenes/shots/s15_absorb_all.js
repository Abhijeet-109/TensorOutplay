import { registerShot, E, lerp, prog, shake, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet, drawPainBubble, drawPainMeter } from '../sets/_pain_assets.js';

registerShot('s15_absorb_all', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 2.7, 'impact', { amt: 2.2, at: 0.1 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 0.75, () => {
      drawPainMeter(g, lerp(35, 88, prog(lt, 0, dur || 2.7)), 240, 540);
    });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = shake(lt, 9, 20, 33);
      drawFigure(g, {
        outfit: HERO, x: 540 + sx, y: GY + sy * 0.3, s: 1.6, facing: 1,
        expr: 'terrified',
        talk: talkAmount((info?.globalT ?? lt), 33.8, 36.5),
        rim: { color: '#ef4444' },
        pose: posesAt(lt, [[0, 'ready'], [0.7, 'handsOnHead'], [1.6, 'fall']], 0.25),
      });

      const bRad = lerp(75, 22, prog(lt, 0, 1.4));
      drawPainBubble(g, 540, lerp(780, 1140, prog(lt, 0, 1.2)), bRad, (info?.globalT ?? lt), { phase: 0 });
      drawPainBubble(g, lerp(880, 540, prog(lt, 0.6, 2.2)), 1080, 52, (info?.globalT ?? lt), { phase: 1.5 });
    });
  },
});
