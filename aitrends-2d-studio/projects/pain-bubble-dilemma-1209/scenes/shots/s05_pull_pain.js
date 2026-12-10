import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawDayClinicSet, drawPainBubble } from '../sets/_pain_assets.js';

registerShot('s05_pull_pain', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur || 3.2, 'dollyIn', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY });

    layer(g, cam, 1.0, () => {
      const k = ease.power4Out(prog(lt, 0.6, 2.6));
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(340, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(730, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: 340, y: GY, s: 1.55, facing: 1,
        expr: 'thinking',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 8.2, 11.4),
        pose: posesAt(lt, [[0, 'stand'], [0.6, 'reach']], 0.35),
      });
      drawFigure(g, {
        outfit: JAKE, x: 730, y: GY, s: 1.55, facing: -1,
        expr: k > 0.65 ? 'happy' : 'worried',
        pose: posesAt(lt, [[0, 'sad'], [2.0, 'relaxed']], 0.4),
      });

      // Paw-shaped pain bubble pulled out of JAKE's shoulder toward HERO's palm
      const bx = lerp(700, 490, k);
      const by = lerp(1110, 960, k);
      drawPainBubble(g, bx, by, 48, (info?.globalT ?? lt), { phase: 0.7 });
    });
  },
});
