import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount, FONTS, text } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet } from '../sets/_pain_assets.js';

registerShot('s12_one_condition', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur || 2.2, 'pushFast', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: 1360, showClock: false, showDoor: false });

    layer(g, cam, 1.0, () => {
      const sc = lerp(0.95, 1.18, ease.power4Out(prog(lt, 0, dur || 2.2)));
      g.save();
      g.translate(W / 2, 860);
      g.scale(sc, sc);
      bigFace(g, 0, 0, 245, {
        outfit: HERO,
        expr: 'worried',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 25.8, 28.0),
        rimColor: '#ef4444',
      });
      g.restore();

      text(g, 'ONE CONDITION.', W / 2, 250, {
        size: 64, weight: 900, color: '#ef4444', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.9)',
      });
    });
  },
});
