import { registerShot, E, lerp, prog, cameraRig, layer, rng, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet, drawPainBubble, drawPainMeter } from '../sets/_pain_assets.js';

registerShot('s14_come_back', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 3.6, 'dollyIn', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 0.75, () => {
      drawPainMeter(g, lerp(0, 35, prog(lt, 0, dur || 3.6)), 240, 540);
    });

    layer(g, cam, 1.0, () => {
      drawFigure(g, {
        outfit: HERO, x: 540, y: GY, s: 1.55, facing: 1,
        expr: lt > 1.8 ? 'terrified' : 'worried',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 30.2, 33.8),
        rim: { color: '#ef4444' },
        pose: posesAt(lt, [[0, 'stand'], [1.5, 'kneel'], [2.8, 'ready']], 0.4),
      });

      const r = rng(140);
      for (let i = 0; i < 8; i++) {
        const k = prog(lt, i * 0.25, 3.4);
        const sx = 180 + r() * 720;
        const sy = lerp(240 + r() * 180, 1080, k);
        drawPainBubble(g, lerp(sx, 540, k * 0.85), sy, 36 + r() * 18, (info?.globalT ?? lt), { phase: i });
      }
    });
  },
});
