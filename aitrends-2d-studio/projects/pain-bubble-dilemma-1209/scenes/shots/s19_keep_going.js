import { registerShot, E, cameraRig, layer, talkAmount, FONTS, text, rr } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';
import { drawPainRoomSet } from '../sets/_pain_assets.js';

registerShot('s19_keep_going', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur || 1.5, 'dollyIn', { amt: 1.85 });
    drawPainRoomSet(g, W, H, cam, (info?.globalT ?? lt), { gy: 1360, hour: 2, min: 59, clockLabel: '2:59 AM' });

    layer(g, cam, 1.0, () => {
      bigFace(g, W / 2, 820, 230, {
        outfit: HERO,
        expr: 'worried',
        blink: blinkAt(lt),
        talk: talkAmount((info?.globalT ?? lt), 42.8, 44.3),
        rimColor: '#ef4444',
        rim2: { color: '#7ee8ff' },
      });

      const chipY = 1240;
      g.fillStyle = 'rgba(22, 163, 74, 0.24)';
      g.strokeStyle = '#22c55e';
      g.lineWidth = 4;
      rr(g, 80, chipY, 440, 108, 22); g.fill(); g.stroke();
      text(g, 'KEEP GOING', 300, chipY + 66, {
        size: 46, weight: 900, color: '#4ade80', font: FONTS.ui, align: 'center', isTitle: false,
      });

      g.fillStyle = 'rgba(239, 68, 68, 0.24)';
      g.strokeStyle = '#ef4444';
      rr(g, 560, chipY, 440, 108, 22); g.fill(); g.stroke();
      text(g, 'QUIT', 780, chipY + 66, {
        size: 46, weight: 900, color: '#f87171', font: FONTS.ui, align: 'center', isTitle: false,
      });
    });
  },
});
