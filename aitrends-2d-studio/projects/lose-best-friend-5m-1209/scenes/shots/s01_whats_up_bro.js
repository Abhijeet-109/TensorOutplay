import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount, FONTS, text } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet, LOOP_STATE, walkCycle } from '../sets/_dilemma_assets.js';

registerShot('s01_whats_up_bro', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = LOOP_STATE.parkGy || (H - 160);
    const cam = cameraRig(lt, dur, 'dollyIn', { amt: 1.85 });
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: LOOP_STATE.darkness });

    layer(g, cam, 1.0, () => {
      const k = ease.power4Out(prog(lt, 0, 1.1));
      const hx = lerp(190, LOOP_STATE.heroX, k);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(hx, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(760, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: hx, y: GY, s: LOOP_STATE.heroS, facing: 1,
        expr: 'happy',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 0.0, 1.35),
        pose: walkCycle(lt, true),
      });

      drawFigure(g, {
        outfit: JAKE, x: 760, y: GY, s: 1.55, facing: -1,
        expr: lt > 1.0 ? 'confused' : 'neutral',
        blink: blinkAt(lt + 0.5),
        pose: posesAt(lt, [[0, 'relaxed'], [0.9, 'stand']], 0.35),
      });

      const pop = ease.outBack(prog(lt, 0, 0.25));
      g.save();
      g.translate(W / 2, 245);
      g.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
      text(g, '$5,000,000', 0, 0, {
        size: 86, weight: 900, color: '#22c55e', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.9)', isTitle: false,
      });
      text(g, 'WOULD YOU TAKE IT?', 0, 62, {
        size: 32, weight: 800, color: '#f8fafc', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.85)', isTitle: false,
      });
      g.restore();
    });
  },
});
