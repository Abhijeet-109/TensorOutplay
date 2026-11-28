// scenes/shots/03_filter_breaks_chaos.js — s009..s013: Filter Shatter Meltdown (10s Timer) + 4 Kinetic Chaos Cuts
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { drawAnatomicalStomach } from '/engine/longform.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { hudHeader } from '/engine/ui2d.js';
import { speedLines } from '/engine/fx2d.js';
import { drawNeuralBackdrop, drawBrainMascot, drawBinocularNosePOV, drawAnatomicalEyeball } from '../sets/brain_mascot.js';
import { HERO } from '../cast.js';

// s009 (21.85 -> 25.58s): "Now imagine every filter breaks, for 10 seconds."
// Stillness beat (0.0-0.5s) -> Cyan Sensory Filter shield shatters red with flying shards + Brain & MC panic!
registerShot('s009', {
  draw(g, lt, info) {
    const breakT = (wordTime('breaks,', 21.85) ?? 23.68) - info.shot.start;
    const hit = ease.power4Out(prog(lt, Math.max(0.4, breakT - 0.55), Math.max(0.95, breakT)));
    const cam = lt > 0.55 ? cameraRig(lt, info.dur, 'impact', { amt: 1.15 }) : { x: 0, y: 0, z: 1.0, r: 0 };
    const GY = 1480;
    const gT = info.globalT;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, hit > 0.3 ? '#ff4757' : '#38bdf8', { alert: hit * 0.85 }));

    layer(g, cam, 0.75, gg => {
      // Holographic filter shield shattering into rotating debris pieces!
      if (hit < 0.95) {
        ring(gg, 650, 820, 220 * (1 + hit * 0.3), 6, alpha('#38bdf8', 1 - hit));
      }
      if (hit > 0.05) {
        const rS = rng(303);
        for (let k = 0; k < 20; k++) {
          const ang = rS() * Math.PI * 2;
          const dist = hit * (140 + rS() * 340);
          const sx = 650 + Math.cos(ang) * dist;
          const sy = 820 + Math.sin(ang) * dist + hit * hit * 180;
          gg.save();
          gg.translate(sx, sy);
          gg.rotate(ang + hit * (rS() - 0.5) * 6);
          poly(gg, [[-16, -8], [18, -4], [6, 14]], alpha(k % 3 ? '#7ee8ff' : '#ff4757', clamp(1 - hit * 0.6)));
          gg.restore();
        }
        speedLines(gg, lt, { cx: 650, cy: 820, count: 30, color: '#ff4757', a: 0.22 * hit, inner: 210 });
      }

      // Brain Mascot freaking out in full panic behind MC!
      drawBrainMascot(gg, 725, 1140, 1.52, lt, {
        expr: hit > 0.25 ? 'panic' : 'shocked',
        pose: hit > 0.25 ? 'panic' : 'idle',
        facing: -1, rimColor: '#ff4757', keyColor: '#ffd026'
      });
    });

    // Grounded MC reacting to sudden siren blast
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#1f1224', '#08050d']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      const pMix = hit;
      const pose = {
        ...POSES.ready,
        hF: [lerp(24, 16, pMix), lerp(-144, -226, pMix)],
        eF: [lerp(34, 42, pMix), lerp(-132, -196, pMix)],
        hB: [lerp(-22, -12, pMix), lerp(-136, -228, pMix)],
        eB: [lerp(-28, -36, pMix), lerp(-134, -198, pMix)]
      };
      drawFigure(gg, {
        x: 315, y: GY + 16, s: 2.05, facing: 1, pose, outfit: HERO,
        expr: hit > 0.25 ? 'panic' : 'surprised', talk: talkAmount(gT, 22.12, 25.62), blink: false,
        look: [0.35, -0.25], rim: { color: hit > 0.25 ? '#ff4757' : '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, {
      title: hit > 0.35 ? 'ALL FILTERS OFFLINE' : 'THALAMIC SENSORY GATE',
      status: hit > 0.35 ? '10.0s OVERLOAD' : 'SYSTEM BREACH',
      y: 235, dotColor: hit > 0.35 ? '#ff4757' : '#ffd026'
    });
  }
});

// s010 (25.58 -> 27.35s): "Blackout strobes,"
// Rapid shutter-strobe blindness hits POV while MC & Brain grip their heads as remaining countdown ticks down cleanly!
registerShot('s010', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.2 });
    const gT = info.globalT;
    const tLeft = clamp(10.0 - (gT - 25.58) * 1.35, 0, 10);
    // Sharp strobe cycle (blink blackouts every 0.38s)
    const st = (lt * 2.8) % 1;
    const isDark = st > 0.42 && st < 0.72;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#ff4757', { alert: 0.9 }));

    layer(g, cam, 0.85, gg => {
      // Strobe ocular viewport + Brain flinching wildly
      drawBrainMascot(gg, 760, 1215, 1.48, lt, {
        expr: 'panic', pose: 'panic', facing: -1, rimColor: '#ff4757', keyColor: '#ffd026'
      });

      bigFace(gg, 390, 860 + Math.sin(lt * 18) * 6, 220, {
        outfit: HERO, expr: 'terrified', blink: isDark,
        look: [Math.sin(lt * 14) * 0.2, 0.1], rimColor: '#ff4757', rim2: { color: '#ffd026' }
      });

      // Strobe optic shutter bars crashing down over viewport (`Y=385..1480`) during blackout pulses!
      if (isDark) {
        gg.fillStyle = 'rgba(2, 4, 10, 0.90)';
        gg.fillRect(40, 385, E.W - 80, 1090);
        text(gg, 'BLINK BLACKOUT', E.W / 2, 920, { size: 54, font: FONTS.title, weight: 700, color: '#ff4757', glow: 22, glowColor: '#ff4757' });
      }
    });

    hudHeader(g, lt, { title: `CHAOS TIMER // ${tLeft.toFixed(1)}s`, status: 'BLACKOUT STROBES', y: 235, dotColor: '#ff4757' });
  }
});

// s011 (27.35 -> 28.85s): "giant nose walls,"
// Twin anatomical nasal bridge shadows crush inward toward center screen (`wallScale` 1.0 -> 2.15) trapping MC & Brain!
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 1.1 });
    const gT = info.globalT;
    const tLeft = clamp(10.0 - (gT - 25.58) * 1.35, 0, 10);
    const swell = lerp(1.15, 2.05, ease.power4Out(prog(lt, 0.0, 1.1)));

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#ffd026', { alert: 0.75 }));

    // Giant looming Nose silhouettes closing horizontally around frightened characters!
    layer(g, cam, 0.8, gg => {
      // Hovering Brain cleanly 170px above MC's head so they never overlap!
      drawBrainMascot(gg, 540 + Math.sin(lt * 18) * 5, 975, 1.32, lt, {
        expr: 'panic', pose: 'panic', facing: -1, rimColor: '#ff4757', keyColor: '#ffd026'
      });
      drawBinocularNosePOV(gg, lt, { opacity: 0.96, wallScale: swell, vignette: 0.5, alert: 1 });
    });

    layer(g, cam, 1.0, gg => {
      const GY = 1545;
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#1f1224', '#08050d']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      const pose = breathe(POSES.handsOnHead, lt, 0.6);
      drawFigure(gg, {
        x: 540, y: GY + 10, s: 1.55, facing: 1, pose, outfit: HERO,
        expr: 'terrified', blink: false, look: [0, -0.2],
        rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: `CHAOS TIMER // ${tLeft.toFixed(1)}s`, status: 'GIANT NOSE WALLS', y: 235, dotColor: '#ffd026' });
  }
});

// s012 (28.85 -> 30.35s): "squeaking eye sockets,"
// Extreme macro eye globe jittering rapidly inside dry/noisy orbital socket with golden acoustic squeak shockwave rings!
registerShot('s012', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 1.1 });
    const gT = info.globalT;
    const tLeft = clamp(10.0 - (gT - 25.58) * 1.35, 0, 10);
    const jitterAngle = Math.sin(lt * 26) * 0.34;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#ff4757', { alert: 0.85 }));

    layer(g, cam, 0.9, gg => {
      drawAnatomicalEyeball(gg, 495, 760, 1.72, lt, {
        gazeAngle: jitterAngle, blinkClose: 0.15 + Math.abs(Math.sin(lt * 16)) * 0.25,
        nerveActive: true, frictionGlow: 1.0, soundWaves: 1.0
      });

      // Brain covering ears in agony at the high-pitched ocular squeaks!
      drawBrainMascot(gg, 765, 1340, 1.52, lt, {
        expr: 'panic', pose: 'panic', facing: -1, rimColor: '#ff4757', keyColor: '#ffd026'
      });

      // Comic acoustic "SQUEAK!" starburst indicators aligned cleanly to jitter peaks
      text(gg, 'SQUEAK!', 795, 595 + Math.sin(lt * 22) * 8, { size: 44, font: FONTS.title, weight: 700, color: '#ffd026', glow: 16, glowColor: '#ff4757' });
    });

    hudHeader(g, lt, { title: `CHAOS TIMER // ${tLeft.toFixed(1)}s`, status: 'RAW CORNEAL NOISE', y: 235, dotColor: '#ff4757' });
  }
});

// s013 (30.35 -> 32.05s): "and wet stomach squishes."
// Full Sobotta Ribcage + Vitruvian Organs + Realistic Animated Stomach actively squishing/sloshing against inner ribs!
registerShot('s013', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.0 });
    const gT = info.globalT;
    const tLeft = clamp(10.0 - (gT - 25.58) * 1.35, 0, 10);
    const squish = Math.sin(lt * 14);
    const sy = 1 + squish * 0.08, sx = 1 - squish * 0.06;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#ff4757', { alert: 0.85 }));

    layer(g, cam, 0.85, gg => {
      // Shaded skeleton + ribcage framing animated stomach slosh cleanly inside torso!
      drawHumanAnatomyLayer(gg, 'bones', 485, 895, 1.24, lt, { accent: '#38bdf8', showPin: false });

      // Animated pulsating & squishing anatomical stomach + acid splash inside thoracic/abdominal cavity!
      gg.save();
      gg.translate(505, 895);
      gg.scale(sx, sy);
      drawAnatomicalStomach(gg, lt, { x: 0, y: 0, s: 1.06, acidWave: true, alert: 0.85 });
      gg.restore();

      // Acoustic visceral thud ripples radiating out against the ribs
      for (let r = 0; r < 3; r++) {
        const u = (lt * 2.5 + r * 0.33) % 1;
        ring(gg, 505, 895, lerp(95, 275, u), 4, alpha('#fb7185', (1 - u) * 0.75));
      }

      // Brain Mascot reacting clearly outside rib/stomach area!
      drawBrainMascot(gg, 855, 1345, 1.38, lt, {
        expr: 'panic', pose: 'panic', facing: -1, rimColor: '#ff4757', keyColor: '#ffd026'
      });
    });

    layer(g, cam, 1.0, gg => {
      const pose = breathe(POSES.handsOnHead, lt, 0.6);
      drawFigure(gg, {
        x: 215, y: 1565, s: 1.72, facing: 1, pose, outfit: HERO,
        expr: 'panic', blink: false, look: [0.35, -0.4],
        rim: { color: '#ff4757', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: `CHAOS TIMER // ${tLeft.toFixed(1)}s`, status: 'AUDIBLE GUT SLOSHING', y: 235, dotColor: '#ff4757' });
  }
});
