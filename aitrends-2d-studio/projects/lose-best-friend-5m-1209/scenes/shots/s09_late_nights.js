import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawGoldenParkSet, drawMemoryPolaroid, drawSplitMeters } from '../sets/_dilemma_assets.js';

registerShot('s09_late_nights', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'panLeft', { amt: 1.85 });
    const k = prog(lt, 0, dur || 3.0);
    drawGoldenParkSet(g, W, H, cam, (info?.globalT ?? lt), { gy: GY, darkness: lerp(0.78, 0.92, k) });

    layer(g, cam, 0.75, () => {
      drawSplitMeters(g, lerp(2600000, 5000000, ease.power4Out(k)), lerp(42, 0, k), 260);
      drawMemoryPolaroid(g, 380, 620 - lt * 16, 1.05, -0.08, 'LATE NIGHTS', ease.power4Out(prog(lt, 0.0, 1.5)), 44);
      drawMemoryPolaroid(g, 700, 650 - lt * 16, 1.05, 0.09, 'MY NAME', ease.power4Out(prog(lt, 0.8, 2.3)), 55);
    });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(540, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 540, y: GY, s: 1.55, facing: 1,
        expr: 'sad',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 23.85, 26.20),
        pose: posesAt(lt, [[0, 'sad'], [0.8, 'facepalm'], [1.9, 'sad']], 0.35),
      });
    });
  },
});
