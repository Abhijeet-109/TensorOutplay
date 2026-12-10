import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO, JAKE } from '../cast.js';
import { drawGoldenParkSet, drawMemoryPolaroid, drawSplitMeters, walkCycle } from '../sets/_dilemma_assets.js';

registerShot('s08_memory_gone', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'dollyOut', { amt: 1.85 });
    const k = prog(lt, 0, dur || 3.0);
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: lerp(0.55, 0.78, k) });

    layer(g, cam, 0.75, () => {
      drawSplitMeters(g, lerp(0, 2600000, ease.power4Out(k)), lerp(100, 42, k), 260);
      drawMemoryPolaroid(g, 540, 620 - lt * 18, 1.15, -0.06, 'BIKE RIDES', ease.power4Out(prog(lt, 0.4, 2.5)), 31);
    });

    layer(g, cam, 1.0, () => {
      const jx = lerp(680, 940, k);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(270, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(jx, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: 270, y: GY, s: 1.55, facing: 1,
        expr: 'sad',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 20.80, 23.80),
        pose: posesAt(lt, [[0, 'reach'], [1.1, 'sad']], 0.4),
      });

      drawFigure(g, {
        outfit: JAKE, x: jx, y: GY, s: 1.5, facing: 1,
        expr: 'neutral',
        pose: walkCycle(lt),
      });
    });
  },
});
