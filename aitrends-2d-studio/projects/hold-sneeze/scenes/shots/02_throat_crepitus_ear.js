// scenes/shots/02_throat_crepitus_ear.js — s006..s009: Pharyngeal Tear, Neck/Chest Bubbles, Eustachian Rocket, Eardrum Rupture
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, FONTS } from '/engine/core.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { drawRealisticEar } from '/engine/longform.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawClinicalBackdrop, drawPharyngealWallTear } from '../sets/anatomy_sneeze.js';

// s006 (14.70 -> 17.15s): "ripping open the soft back of your throat"
registerShot('s006', {
  draw(g, lt, info) {
    const ripT = (wordTime('ripping', 14.7) ?? 14.84) - info.shot.start;
    const cam = cameraRig(lt, info.dur, 'impact', { at: Math.max(0.15, ripT), amt: 0.85 });
    const tearP = ease.power3Out(prog(lt, Math.max(0.12, ripT - 0.05), Math.max(1.2, ripT + 1.15)));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ef4444'));
    layer(g, cam, 1.0, gg => {
      drawPharyngealWallTear(gg, E.W / 2, 920, 1.28, lt, { strain: prog(lt, 0, 0.45), tear: tearP });
    });

    hudHeader(g, lt, { title: 'BMJ CASE TRAUMA', status: tearP > 0.25 ? 'PHARYNX RUPTURE' : 'WALL STRAIN', y: 240, dotColor: '#ef4444' });
    text(g, 'SUBCUTANEOUS GAS ESCAPE', E.W / 2, 1525, { size: 30, font: FONTS.ui, weight: 900, color: '#7ee8ff', alpha: clamp((tearP - 0.2) * 2), spacing: 2.5 });
  }
});

// s007 (17.15 -> 19.32s): "and pushing air bubbles into your neck and chest."
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.7 });
    const bubP = ease.power2Out(prog(lt, 0.1, info.dur - 0.15));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#38bdf8'));
    layer(g, cam, 1.0, gg => {
      drawHumanAnatomyLayer(gg, 'organs', E.W / 2, 1190, 1.62, lt, { ghostSkin: true });

      // Subcutaneous Cervical Emphysema & Pneumomediastinum gas pockets dissecting down trachea & mediastinum!
      const rB = rng(808);
      for (let i = 0; i < 24; i++) {
        const yTarget = lerp(690, 1085, (i / 24)); // spans neck (-300*1.62+1190=704) into chest (-100*1.62+1190=1028)!
        const xSpread = i < 8 ? 38 : 118;
        const bx = E.W / 2 + (rB() - 0.5) * xSpread + Math.sin(lt * 7 + i) * 5;
        const by = yTarget + Math.cos(lt * 5 + i * 1.3) * 6;
        const appear = clamp((bubP * 1.4 - (i / 24) * 0.75));
        const br = (7 + rB() * 11) * ease.outBack(appear);
        if (br > 0.5) {
          glow(gg, bx, by, br * 2.2, '#7ee8ff', 0.28 * appear);
          circle(gg, bx, by, br, alpha('#bae6fd', 0.42 * appear));
          ring(gg, bx, by, br, 2, alpha('#7ee8ff', 0.9 * appear));
          circle(gg, bx - br * 0.3, by - br * 0.3, br * 0.25, '#ffffff');
        }
      }
    });

    hudHeader(g, lt, { title: 'CREPITUS & PNEUMOMEDIASTINUM', status: 'AIR IN NECK & CHEST', y: 240, dotColor: '#7ee8ff' });
  }
});

// s008 (19.32 -> 22.25s): "Next, pressure rockets up your Eustachian tubes,"
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    const rocketP = ease.power3In(prog(lt, 0.2, info.dur - 0.2));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#fbbf24'));
    layer(g, cam, 1.0, gg => {
      // Coronal Temporal Bone & Nasopharynx Anatomical Context around the Ascending Eustachian Tube
      const ox = 240, oy = 1265, ex = 790, ey = 715;
      // Outer Craniofacial Translucent Anatomical Frame
      poly(gg, [[95, 1460], [110, 840], [340, 520], [955, 535], [965, 1180], [420, 1475]], 'rgba(15, 23, 42, 0.72)');
      gg.strokeStyle = 'rgba(125, 211, 252, 0.48)'; gg.lineWidth = 3;
      gg.beginPath(); gg.moveTo(95, 1460); gg.lineTo(110, 840); gg.quadraticCurveTo(210, 560, 420, 520);
      gg.lineTo(955, 535); gg.lineTo(965, 1180); gg.quadraticCurveTo(680, 1390, 420, 1475); gg.stroke();

      // Temporal Petrous Bone Mass (subtle stippled ivory/slate trabeculae around upper Eustachian segment!)
      poly(gg, [[460, 620], [925, 595], [925, 1020], [560, 1055]], 'rgba(148, 163, 184, 0.16)');
      const rT = rng(88);
      for (let i = 0; i < 45; i++) circle(gg, 510 + rT() * 380, 630 + rT() * 350, 2 + rT() * 4, 'rgba(203, 213, 225, 0.16)');

      // Nasopharyngeal Cavity + Muscular Salpingopharyngeus & Levator Veli Palatini Walls (Lower-Left)
      g.fillStyle = 'rgba(159, 18, 57, 0.34)'; g.strokeStyle = '#fb7185'; g.lineWidth = 2.8;
      g.beginPath(); gg.ellipse(ox - 24, oy + 24, 96, 118, 0.35, 0, Math.PI * 2); g.fill(); g.stroke();

      // Cartilaginous & Bony Eustachian Conduit with Ciliated Mucosa Rugae
      g.strokeStyle = '#475569'; g.lineWidth = 104; g.lineCap = 'round';
      g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(490, 975, ex, ey); g.stroke();
      g.strokeStyle = '#9f1239'; g.lineWidth = 68;
      g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(490, 975, ex, ey); g.stroke();
      g.strokeStyle = '#140c1c'; g.lineWidth = 42;
      g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(490, 975, ex, ey); g.stroke();

      // Middle Ear Tympanic Cavity + Distended Eardrum + Mini Ossicles at Exit!
      g.fillStyle = 'rgba(14, 165, 233, 0.18)'; g.strokeStyle = '#7ee8ff'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(ex + 35, ey - 20, 108, 92, -0.2, 0, Math.PI * 2); g.fill(); g.stroke();
      // Bulging Tympanic Membrane on outer wall of cavity
      g.strokeStyle = '#fda4af'; g.lineWidth = 6;
      g.beginPath(); g.arc(ex + 98, ey - 32, 48, -0.85, 0.85); g.stroke();
      seg(gg, [[ex + 50, ey - 42], [ex + 84, ey - 32], [ex + 62, ey - 10]], 3.5, '#f8fafc');

      // High-velocity pressurized shockwaves & droplets rocketing up the Eustachian slope!
      for (let w = 0; w < 6; w++) {
        const u = (lt * 1.9 + w * 0.166) % 1;
        const wx = lerp(ox, ex, u), wy = lerp(oy, ey, u) - Math.sin(u * Math.PI) * 18;
        glow(gg, wx, wy, 36, '#ffd026', 0.55);
        g.save(); g.translate(wx, wy); g.rotate(-0.78);
        g.strokeStyle = '#ffd026'; g.lineWidth = 5;
        g.beginPath(); g.arc(0, 0, 26, -0.7, 0.7); g.stroke();
        g.restore();
      }
      text(gg, 'NASOPHARYNX', ox - 20, oy + 155, { size: 28, font: FONTS.ui, weight: 900, color: '#fda4af' });
      text(gg, 'MIDDLE EAR CAVITY', ex - 10, ey - 145, { size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff' });
    });

    hudHeader(g, lt, { title: 'AUDITORY PRESSURE CONDUIT', status: 'EUSTACHIAN SURGE', y: 240, dotColor: '#ffd026' });
  }
});

// s009 (22.25 -> 23.70s): "blowing out your eardrum."
registerShot('s009', {
  draw(g, lt, info) {
    const blowT = (wordTime('eardrum', 22.0) ?? 22.96) - info.shot.start;
    const cam = cameraRig(lt, info.dur, 'impact', { at: Math.max(0.25, blowT - 0.1), amt: 0.95 });
    const burstP = ease.expoOut(prog(lt, Math.max(0.2, blowT - 0.25), Math.max(0.85, blowT + 0.35)));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ef4444'));
    layer(g, cam, 1.0, gg => {
      drawRealisticEar(gg, lt, { x: 560, y: 910, s: 1.95, strain: clamp(0.35 + burstP * 0.65), dbWave: 1.3 });

      // Medial pressure tearing tympanic membrane outward + blast shock rings
      const tmX = 582, tmY = 914;
      if (burstP > 0.1) {
        glow(gg, tmX, tmY, 130 * burstP, '#ef4444', 0.65);
        for (let r = 0; r < 3; r++) {
          const rp = (burstP + r * 0.25) % 1;
          ring(gg, tmX - rp * 85, tmY, lerp(16, 135, rp), 4, alpha('#ff4757', (1 - rp) * 0.9));
        }
        // Perforation fissure flash across tympanic membrane
        seg(gg, [[tmX - 8, tmY - 22], [tmX - 18, tmY + 4], [tmX - 6, tmY + 26]], 4.5, '#fde047');
      }
    });

    hudHeader(g, lt, { title: 'ACUTE BAROTRAUMA', status: burstP > 0.35 ? 'TYMPANIC RUPTURE' : 'MEMBRANE BULGE', y: 240, dotColor: '#ef4444' });
  }
});
