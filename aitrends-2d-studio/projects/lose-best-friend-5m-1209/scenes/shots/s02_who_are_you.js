import { registerShot, E, lerp, prog, ease, shake, cameraRig, layer, talkAmount, FONTS, text } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet } from '../sets/_dilemma_assets.js';

registerShot('s02_who_are_you', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'dollyIn', { amt: 2.1 });
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: 0.25 });

    layer(g, cam, 1.0, () => {
      const hx = lerp(390, 325, ease.power4Out(prog(lt, 0, 0.45)));
      const [sx, sy] = shake(lt, 6 * (1 - prog(lt, 0, 0.55)), 18, 9);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(hx, GY + 2, 46, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(760, GY + 2, 46, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: hx + sx, y: GY + sy * 0.3, s: 1.65, facing: 1,
        expr: 'shocked',
        blink: blinkAt(lt),
        pose: posesAt(lt, [[0, 'wave'], [0.28, 'handsOnHead']], 0.22),
      });

      drawFigure(g, {
        outfit: JAKE, x: 760, y: GY, s: 1.65, facing: -1,
        expr: 'confused',
        blink: blinkAt(lt + 0.3),
        talk: talkAmount((info?.globalT ?? lt), 1.45, 2.75),
        pose: posesAt(lt, [[0, 'stand'], [0.4, 'shrug']], 0.28),
      });

      text(g, '"WHO ARE YOU?"', W / 2, 265, {
        size: 62, weight: 900, color: '#ef4444', font: FONTS.ui, align: 'center', shadow: 'rgba(0,0,0,0.9)',
      });
    });
  },
});
