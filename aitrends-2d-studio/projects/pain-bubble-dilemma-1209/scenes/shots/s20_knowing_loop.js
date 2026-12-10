import { registerShot, E, prog, ease, shake, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawCollapsedFigure } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet, drawPainBubble, LOOP_STATE } from '../sets/_pain_assets.js';

registerShot('s20_knowing_loop', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = LOOP_STATE.gy;
    const safeDur = Number.isFinite(dur) && dur > 0 ? dur : 1.1;
    const k = ease.power4Out(prog(lt, 0.1, safeDur));
    // Zoom smoothly back to z=1.00 ('dollyOut') so final frame matches S01 Frame 0 while staying in motion!
    const cam = cameraRig(lt, safeDur, 'dollyOut', { amt: 1.85 });
    const tick3 = k > 0.45;
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), {
      gy: GY,
      hour: tick3 ? 3 : 2,
      min: tick3 ? 0 : 59,
      clockLabel: tick3 ? '3:00 AM' : '2:59 AM',
    });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = shake(lt, 3, 6, 11);
      drawCollapsedFigure(g, {
        outfit: HERO,
        x: LOOP_STATE.heroX + sx,
        y: GY + sy * 0.3,
        s: LOOP_STATE.heroS,
        facing: 1,
        expr: 'terrified',
        talk: talkAmount((info?.globalT ?? lt), 44.3, 45.4),
        rim: { color: '#ef4444' },
      });
      drawPainBubble(g, 380 + Math.sin(lt * 3) * 18, 1080 + Math.cos(lt * 2.5) * 14, 54, (info?.globalT ?? lt), { phase: 0 });
      drawPainBubble(g, 710 + Math.cos(lt * 2.7) * 18, 1040 + Math.sin(lt * 3.1) * 14, 42, (info?.globalT ?? lt), { phase: 1.4 });
    });
  },
});
