import { registerShot, E, lerp, prog, shake, cameraRig, layer, talkAmount } from '/engine/core.js';
import { bigFace } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet, drawPainMeter } from '../sets/_pain_assets.js';

registerShot('s16_it_hurts', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur || 3.1, 'handheld', { amt: 2.2 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: 1360, showClock: false, showDoor: false });

    layer(g, cam, 0.75, () => {
      drawPainMeter(g, lerp(88, 100, prog(lt, 0, 1.5)), 240, 540);
    });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = shake(lt, 10, 22, 45);
      const sc = lerp(1.0, 1.12, prog(lt, 0, dur || 3.1));
      g.save();
      g.translate(W / 2 + sx, 900 + sy);
      g.scale(sc, sc);
      bigFace(g, 0, 0, 255, {
        outfit: HERO,
        expr: 'terrified',
        talk: talkAmount((info?.globalT ?? lt), 36.5, 39.6),
        rimColor: '#ef4444',
      });
      g.restore();
    });
  },
});
