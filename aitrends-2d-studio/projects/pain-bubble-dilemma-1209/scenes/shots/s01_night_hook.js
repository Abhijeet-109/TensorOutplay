import { registerShot, E, shake, cameraRig, layer } from '/engine/core.js';
import { drawCollapsedFigure } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet, drawPainBubble, LOOP_STATE } from '../sets/_pain_assets.js';

registerShot('s01_night_hook', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = LOOP_STATE.gy;
    const cam = cameraRig(lt, dur || 1.5, 'dollyIn', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, hour: 3, min: 0, clockLabel: '3:00 AM' });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = shake(lt, 3, 6, 11);
      drawCollapsedFigure(g, {
        outfit: HERO,
        x: LOOP_STATE.heroX + sx,
        y: GY + sy * 0.3,
        s: LOOP_STATE.heroS,
        facing: 1,
        expr: 'terrified',
        rim: { color: '#ef4444' },
      });
      drawPainBubble(g, 380 + Math.sin(lt * 3) * 18, 1080 + Math.cos(lt * 2.5) * 14, 54, (info?.globalT ?? lt), { phase: 0 });
      drawPainBubble(g, 710 + Math.cos(lt * 2.7) * 18, 1040 + Math.sin(lt * 3.1) * 14, 42, (info?.globalT ?? lt), { phase: 1.4 });
    });
  },
});
