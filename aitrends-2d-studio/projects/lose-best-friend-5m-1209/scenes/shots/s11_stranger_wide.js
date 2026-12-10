import { registerShot, E, lerp, prog, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet, drawSplitMeters, walkCycle } from '../sets/_dilemma_assets.js';

registerShot('s11_stranger_wide', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'panRight', { amt: 1.85 });
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: 0.92 });

    layer(g, cam, 0.75, () => {
      drawSplitMeters(g, 5000000, 0, 260);
    });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(270, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 270, y: GY, s: 1.55, facing: 1,
        expr: 'sad',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 29.85, 33.0),
        pose: posesAt(lt, [[0, 'sad'], [1.4, 'reach'], [2.6, 'sad']], 0.45),
      });

      g.save();
      g.globalAlpha = lerp(0.55, 0.22, prog(lt, 0, dur || 3.0));
      drawFigure(g, {
        outfit: JAKE, x: lerp(830, 940, prog(lt, 0, dur || 3.0)), y: GY, s: 1.15, facing: 1,
        expr: 'neutral',
        pose: walkCycle(lt),
      });
      g.restore();
    });
  },
});
