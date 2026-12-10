import { registerShot, E, lerp, prog, cameraRig, layer, talkAmount } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet } from '../sets/_pain_assets.js';

registerShot('s18_blame_me', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur || 1.5, 'dollyIn', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: 1360, hour: 2, min: 59, clockLabel: '2:59 AM' });

    layer(g, cam, 1.0, () => {
      const sc = lerp(0.98, 1.10, prog(lt, 0, dur || 1.5));
      g.save();
      g.translate(W / 2, 920);
      g.scale(sc, sc);
      bigFace(g, 0, 0, 240, {
        outfit: HERO,
        expr: 'sad',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 41.3, 42.8),
        rimColor: '#ef4444',
        rim2: { color: '#7ee8ff' },
      });
      g.restore();
    });
  },
});
