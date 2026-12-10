import { registerShot, E, lerp, prog, ease, shake, cameraRig, layer, talkAmount } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet, drawPainBubble } from '../sets/_pain_assets.js';

registerShot('s02_suffer_alone', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur || 1.7, 'handheld', { amt: 2.0 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: 1360, showClock: false, showDoor: false });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = shake(lt, 6, 12, 21);
      const sc = lerp(0.95, 1.12, ease.power4Out(prog(lt, 0, dur || 1.7)));
      g.save();
      g.translate(W / 2 + sx, 920 + sy);
      g.scale(sc, sc);
      bigFace(g, 0, 0, 260, {
        outfit: HERO,
        expr: 'terrified',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 1.5, 3.2),
        rimColor: '#ef4444',
        rim2: { color: '#7ee8ff' },
      });
      g.restore();
      drawPainBubble(g, 210, 560 + Math.sin(lt * 3) * 16, 48, (info?.globalT ?? lt), { phase: 0.4 });
      drawPainBubble(g, 870, 520 + Math.cos(lt * 2.8) * 16, 44, (info?.globalT ?? lt), { phase: 2.0 });
    });
  },
});
