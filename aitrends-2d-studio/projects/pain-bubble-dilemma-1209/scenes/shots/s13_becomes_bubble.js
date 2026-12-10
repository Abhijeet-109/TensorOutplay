import { registerShot, E, lerp, prog, ease, cameraRig, layer, rng } from '/engine/core.js';
import { drawDayClinicSet, drawPainBubble } from '../sets/_pain_assets.js';

registerShot('s13_becomes_bubble', {
  draw(g, lt, dur, info) {
    const { W, H } = E;
    const cam = cameraRig(lt, dur || 2.2, 'dollyOut', { amt: 1.85 });
    drawDayClinicSet(g, W, H, cam, (info?.globalT ?? lt), { gy: 1360 });

    // Desaturating dusk veil + swarm of paw bubbles filling the sky
    g.fillStyle = `rgba(15, 10, 25, ${lerp(0.1, 0.55, prog(lt, 0, dur || 2.2))})`;
    g.fillRect(0, 0, W, H);

    layer(g, cam, 0.85, () => {
      const r = rng(913);
      for (let i = 0; i < 12; i++) {
        const bx = 120 + r() * 840 + Math.sin(lt * 2 + i) * 20;
        const by = 260 + r() * 680 - lt * 55;
        drawPainBubble(g, bx, by, 28 + r() * 32, (info?.globalT ?? lt), { phase: i * 0.7 });
      }
    });

    layer(g, cam, 1.0, () => {
      const mr = lerp(130, 82, ease.power4Out(prog(lt, 0, dur || 2.2)));
      drawPainBubble(g, W / 2, 840, mr, (info?.globalT ?? lt), { phase: 0 });
    });
  },
});
