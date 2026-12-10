import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet, walkCycle } from '../sets/_dilemma_assets.js';

registerShot('s04_never_seen_you', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'dollyOut', { amt: 1.85 });
    const dark = lerp(0.3, 0.55, prog(lt, 0, dur || 3.0));
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: dark });

    layer(g, cam, 1.0, () => {
      const jx = lerp(740, 880, ease.power4Out(prog(lt, 0.8, 2.8)));
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(310, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(jx, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: 310, y: GY, s: 1.55, facing: 1,
        expr: lt > 1.5 ? 'sad' : 'worried',
        blink: blinkAt(lt),
        pose: posesAt(lt, [[0, 'reach'], [1.3, 'sad']], 0.4),
      });

      drawFigure(g, {
        outfit: JAKE, x: jx, y: GY, s: 1.55, facing: lt > 1.7 ? 1 : -1,
        expr: 'annoyed',
        blink: blinkAt(lt + 0.4),
        talk: talkAmount((info?.globalT ?? lt), 5.45, 8.2),
        pose: lt > 1.7 ? walkCycle(lt) : posesAt(lt, [[0, 'point'], [1.1, 'shrug']], 0.3),
      });
    });
  },
});
