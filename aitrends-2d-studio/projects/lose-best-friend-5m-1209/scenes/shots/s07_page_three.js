import { registerShot, E, lerp, prog, ease, shake, cameraRig, layer, talkAmount } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPage3Contract, drawFlashbackRoom } from '../sets/_dilemma_assets.js';

registerShot('s07_page_three', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur, 'dollyIn', { amt: 1.85 });
    drawFlashbackRoom(g, W, H, cam, (info?.globalT ?? lt), { accent: 'rgba(239, 68, 68, 0.30)' });

    layer(g, cam, 0.9, () => {
      const hl = ease.power4Out(prog(lt, 1.4, 3.0));
      const sc = lerp(1.02, 1.32, ease.power4Out(prog(lt, 0, dur || 3.0)));
      drawPage3Contract(g, W / 2, 760, sc, (info?.globalT ?? lt), { highlight: hl });
    });

    layer(g, cam, 1.0, () => {
      const [sx, sy] = lt > 2.4 ? shake(lt, 5, 22, 17) : [0, 0];
      bigFace(g, 780 + sx, 1320 + sy, 195, {
        outfit: HERO,
        expr: lt > 2.4 ? 'scared' : 'realization',
        blink: blinkAt(lt),
        rim2: { color: '#ef4444' },
        talk: talkAmount((info?.globalT ?? lt), 15.60, 20.60),
      });
    });
  },
});
