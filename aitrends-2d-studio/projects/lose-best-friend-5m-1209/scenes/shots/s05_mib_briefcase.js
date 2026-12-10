import { registerShot, E, prog, ease, cameraRig, layer, talkAmount, FONTS, text } from '/engine/core.js';
import { drawFigure, POSES, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawMIBStranger, drawBriefcase5M, drawFlashbackRoom } from '../sets/_dilemma_assets.js';

registerShot('s05_mib_briefcase', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const GY = 1360;
    const cam = cameraRig(lt, dur, 'panRight', { amt: 1.85 });
    drawFlashbackRoom(g, W, H, cam, (info?.globalT ?? lt), { accent: 'rgba(126, 232, 255, 0.28)' });

    layer(g, cam, 1.0, () => {
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(290, GY + 2, 44, 8, 0, 0, Math.PI * 2); g.fill();

      drawFigure(g, {
        outfit: HERO, x: 290, y: GY, s: 1.55, facing: 1,
        expr: lt > 1.8 ? 'surprised' : 'worried',
        rim2: { color: '#7ee8ff' },
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 8.65, 12.2),
        pose: POSES.stand,
      });

      drawMIBStranger(g, 780, GY, 1.62, (info?.globalT ?? lt), { dir: -1, holdCase: true });

      const openK = ease.power4Out(prog(lt, 1.5, 2.5));
      drawBriefcase5M(g, 540, GY - 150, 1.25, (info?.globalT ?? lt), { open: openK });

      text(g, 'YESTERDAY', W / 2, 250, {
        size: 28, weight: 800, color: '#7ee8ff', font: FONTS.ui, align: 'center',
      });
    });
  },
});
