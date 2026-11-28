// scenes/shots/03_eye_brain_rib.js — s010..s012: Subconjunctival Eye Bleed, Circle of Willis Brain Arteries, Costal Rib Fracture
import { registerShot, E, clamp, lerp, prog, ease, wordTime, cameraRig, layer, seg, circle, ring, rr, glow, alpha, text, FONTS } from '/engine/core.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawClinicalBackdrop, drawEyeAnatomy, drawCranialArteries } from '../sets/anatomy_sneeze.js';

// s010 (23.70 -> 25.82s): "Eye capillaries can snap crimson,"
registerShot('s010', {
  draw(g, lt, info) {
    const snapT = (wordTime('snap', 23.8) ?? 24.76) - info.shot.start;
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    const stressP = prog(lt, 0.0, snapT);
    const ruptureP = ease.power3Out(prog(lt, Math.max(0.35, snapT - 0.15), info.dur - 0.1));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ef4444'));
    layer(g, cam, 1.0, gg => {
      drawEyeAnatomy(gg, E.W / 2, 915, 1.68, lt, { stressP, ruptureP });
    });

    hudHeader(g, lt, { title: 'CONJUNCTIVAL VESSELS', status: ruptureP > 0.2 ? 'HEMORRHAGE SNAP' : 'PRESSURE BUILDUP', y: 240, dotColor: '#ef4444' });
    text(g, 'SUBCONJUNCTIVAL HEMORRHAGE', E.W / 2, 1495, { size: 30, font: FONTS.ui, weight: 900, color: '#fda4af', alpha: clamp(ruptureP * 1.6), spacing: 2 });
  }
});

// s011 (25.82 -> 27.20s): "brain arteries spike,"
registerShot('s011', {
  draw(g, lt, info) {
    const spikeT = (wordTime('spike', 25.8) ?? 26.44) - info.shot.start;
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    const spikeP = ease.expoOut(prog(lt, 0.1, Math.max(0.85, spikeT + 0.2)));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ef4444'));
    layer(g, cam, 1.0, gg => {
      drawCranialArteries(gg, E.W / 2, 880, 1.72, lt, { spikeP });

      // Crisp Arterial Pressure Spike Waveform Bar at Y=1470
      const bx = E.W / 2, by = 1490;
      rr(gg, bx - 320, by - 78, 640, 156, 22);
      gg.fillStyle = 'rgba(8, 12, 24, 0.92)'; gg.fill();
      gg.strokeStyle = 'rgba(239, 68, 68, 0.55)'; gg.lineWidth = 3; gg.stroke();
      gg.strokeStyle = '#ff4757'; gg.lineWidth = 4; gg.beginPath();
      for (let x = -280; x <= 280; x += 12) {
        const ph = (x / 90 - lt * 6) % 2;
        const amp = Math.exp(-((ph + 0.5) ** 2) * 8) * (42 * spikeP);
        const py = by + 20 - amp;
        x === -280 ? gg.moveTo(bx + x, py) : gg.lineTo(bx + x, py);
      }
      gg.stroke();
      text(gg, 'INTRACRANIAL ARTERIAL WAVEFORM', bx, by - 45, { size: 24, font: FONTS.ui, weight: 900, color: '#94a3b8', spacing: 2 });
    });

    hudHeader(g, lt, { title: 'CEREBROVASCULAR LOAD', status: 'INTRACRANIAL SPIKE', y: 240, dotColor: '#ef4444' });
  }
});

// s012 (27.20 -> 29.20s): "and the recoil can crack a rib."
registerShot('s012', {
  draw(g, lt, info) {
    const crackT = (wordTime('crack', 27.2) ?? 28.18) - info.shot.start;
    const cam = cameraRig(lt, info.dur, 'impact', { at: Math.max(0.3, crackT - 0.05), amt: 0.95 });
    const crackP = ease.power3Out(prog(lt, Math.max(0.2, crackT - 0.15), Math.max(1.2, crackT + 0.35)));
    const recoilScale = 1 - 0.045 * Math.sin(clamp(prog(lt, 0.1, crackT + 0.1)) * Math.PI);

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ffd026'));
    layer(g, cam, 1.0, gg => {
      gg.save();
      gg.translate(E.W / 2, 1210);
      gg.scale(recoilScale, 1 + (1 - recoilScale) * 0.4);
      gg.translate(-E.W / 2, -1210);
      drawHumanAnatomyLayer(gg, 'bones', E.W / 2, 1210, 1.92, lt, { bone: '#f1f5f9', shadow: '#64748b', ghostSkin: true });
      gg.restore();

      // Right 7th Costal Arch Osteal Fracture Flash & Callout at ribcage offset (+116, -328 rel to 1210 -> 656, 882)
      const rx = 656, ry = 886;
      if (crackP > 0.05) {
        glow(gg, rx, ry, 105 * crackP, '#ef4444', 0.78);
        seg(gg, [[rx - 18, ry - 22], [rx + 6, ry - 3], [rx - 10, ry + 16], [rx + 14, ry + 30]], 6, '#dc2626');
        seg(gg, [[rx - 16, ry - 20], [rx + 5, ry - 2], [rx - 9, ry + 15], [rx + 12, ry + 28]], 2.5, '#fde047');
        ring(gg, rx, ry, lerp(14, 110, crackP), 3.5, alpha('#ffd026', (1 - crackP) * 0.95));
      }
    });

    hudHeader(g, lt, { title: 'THORACIC RECOIL STRESS', status: crackP > 0.25 ? 'COSTAL RIB FRACTURE' : 'MUSCULAR COMPRESSION', y: 240, dotColor: crackP > 0.25 ? '#ef4444' : '#ffd026' });
  }
});
