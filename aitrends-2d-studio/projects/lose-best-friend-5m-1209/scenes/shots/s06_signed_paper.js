import { registerShot, E, lerp, prog, ease, cameraRig, layer, talkAmount } from '/engine/core.js';
import { drawFigure, posesAt, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawMIBStranger, drawPage3Contract, drawFlashbackRoom } from '../sets/_dilemma_assets.js';

registerShot('s06_signed_paper', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'dollyIn', { amt: 1.85 });
    drawFlashbackRoom(g, W, H, cam, (info?.globalT ?? lt), { accent: 'rgba(126, 232, 255, 0.24)' });

    layer(g, cam, 0.75, () => {
      drawMIBStranger(g, 800, GY, 1.55, (info?.globalT ?? lt), { dir: -1, holdCase: false });
    });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(270, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: HERO, x: 270, y: GY, s: 1.55, facing: 1,
        expr: 'worried',
        rim2: { color: '#7ee8ff' },
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 12.40, 15.40),
        pose: posesAt(lt, [[0, 'reach'], [0.9, 'point'], [2.0, 'holdFront']], 0.3),
      });

      const scale = lerp(0.50, 0.58, ease.power4Out(prog(lt, 0, dur || 3.0)));
      drawPage3Contract(g, 540, 560, scale, (info?.globalT ?? lt), { highlight: 0 });
    });
  },
});
