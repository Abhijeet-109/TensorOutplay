// scenes/shots/01_hook_nose_troxler.js — s001..s004: MC snitches on Brain scrubbing your nose out in the background
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawNeuralBackdrop, drawBrainMascot, drawBinocularNosePOV } from '../sets/brain_mascot.js';
import { HERO } from '../cast.js';

// s001 (0.00 -> 2.72s): "Your brain is lying to you right now."
// MC stands foreground speaking straight to camera while behind him the sentient Brain character stealthily erases a glowing "NOSE" reality layer!
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75, focusY: 1020 });
    const gT = info.globalT;
    const GY = 1455;
    const pointP = ease.power4Out(prog(lt, 0.35, 1.1));

    layer(g, cam, 0.25, gg => {
      drawNeuralBackdrop(gg, lt, '#38bdf8');
    });

    // Mid-depth glass projection screen + Brain Mascot caught red-handed erasing behind MC!
    layer(g, cam, 0.65, gg => {
      // Translucent floating glass monitor behind MC
      rr(gg, 180, 445, 720, 470, 22);
      gg.fillStyle = 'rgba(15, 23, 42, 0.74)';
      gg.fill();
      gg.strokeStyle = 'rgba(126, 232, 255, 0.42)';
      gg.lineWidth = 2.5;
      gg.stroke();

      // Half-erased nasal visual feed inside monitor
      const eraseSweep = 0.35 + 0.45 * ease.inOut(prog(lt, 0.2, 2.5));
      gg.save();
      rr(gg, 195, 460, 690, 440, 16); gg.clip();
      text(gg, 'VISUAL FEED // LIVE', 540, 515, { size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 3 });
      // Nose bridge target inside visual feed fading under eraser strokes
      gg.globalAlpha = clamp(1 - eraseSweep * 0.75);
      poly(gg, [[490, 810], [540, 595], [590, 810]], '#d99b78');
      gg.globalAlpha = 1;
      // Diagonal scrubbed erase mask stripes
      for (let i = 0; i < 6; i++) {
        seg(gg, [[430 + i * 28, 600 + Math.sin(lt * 12 + i) * 18], [580 + i * 22, 740]], 16, 'rgba(15, 23, 42, 0.85)');
      }
      gg.restore();

      // Sneaky Brain Mascot with eyes, arms, legs, sneakers & pink/blue rubber eraser actively scrubbing!
      drawBrainMascot(gg, 725, 975, 1.48, lt, {
        expr: 'smug', pose: 'erase', prop: 'eraser', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00'
      });
    });

    // Foreground floor + MC dictating directly to viewer & pointing back over shoulder at sneaky Brain!
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#131c31', '#070b14']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 4, 'rgba(126, 232, 255, 0.28)');

      // Local IK: Left/back arm thumb-points over shoulder toward Brain at [410, 880], front hand gestures at viewer!
      const basePose = breathe({
        ...POSES.talk,
        eF: [36, -158], hF: [72, -168],
        eB: [-38, -172], hB: [-66, -214]
      }, lt, 0.5);
      const pose = {
        ...basePose,
        eB: [lerp(-18, -38, pointP), lerp(-144, -174, pointP)],
        hB: [lerp(-24, -68, pointP), lerp(-124, -220, pointP)]
      };
      drawFigure(gg, {
        x: 345, y: GY + 16, s: 2.25, facing: 1, pose, outfit: HERO,
        expr: 'skeptical', talk: talkAmount(gT, 0.0, 2.48), blink: blinkAt(lt, 2.2),
        look: [0.25, -0.05], rim: { color: '#ffaa00', dir: [0.6, -0.7] }, rim2: { color: '#7ee8ff' }
      });
    });

    const w0 = waterfall(lt, 0, 0.05, { offset: 36, dur: 0.2 });
    const w1 = waterfall(lt, 1, 0.22, { offset: 30, dur: 0.2 });
    if (w0.alpha > 0) text(g, 'YOUR BRAIN IS', E.W / 2, 226 + w0.y, { size: 58, font: FONTS.title, weight: 700, color: '#f8fafc', stroke: 10, strokeColor: '#040812', alpha: w0.alpha });
    if (w1.alpha > 0) text(g, 'LYING RIGHT NOW', E.W / 2, 298 + w1.y, { size: 60, font: FONTS.title, weight: 700, color: '#ffd026', stroke: 10, strokeColor: '#040812', alpha: w1.alpha });
  }
});

// s002 (2.72 -> 4.90s): "And you just looked at your nose, didn't you?"
// Giant portrait catch-out: pupils dart cross-eyed inward at nose, then snap right back pointing directly at camera!
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.1 });
    const gT = info.globalT;
    const lookedT = (wordTime('nose,', 2.72) ?? 3.74) - info.shot.start;
    const crossP = Math.sin(clamp(prog(lt, 0.15, lookedT + 0.15)) * Math.PI);
    const smugP = ease.power4Out(prog(lt, Math.max(0.6, lookedT - 0.15), Math.max(1.1, lookedT + 0.3)));

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#ffd026'));

    // Tiny Brain peeking smugly well clear of MC's golden rim light (>110px clearance)!
    layer(g, cam, 0.55, gg => {
      drawBrainMascot(gg, 855, 1185, 1.24, lt, {
        expr: 'smug', pose: 'idle', prop: 'eraser', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00'
      });
    });

    layer(g, cam, 1.0, gg => {
      const lookX = lerp(0.0, -0.82, crossP) * (1 - smugP);
      const lookY = lerp(0.0, 0.45, crossP) * (1 - smugP);
      const fx = 420, fy = 840 + Math.sin(lt * 5) * 4;
      bigFace(gg, fx, fy, 225, {
        outfit: HERO, expr: smugP > 0.4 ? 'smirk' : 'surprised',
        talk: talkAmount(gT, 2.90, 4.66), blink: blinkAt(lt, 1.9),
        look: [lookX, lookY], rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });

      // Dotted optical gaze laser snapping toward nose tip when viewer catches themselves looking!
      if (crossP > 0.15) {
        for (const ex of [-70, 70]) {
          seg(gg, [[fx + ex, fy - 18], [fx, fy + 82]], 3.5, alpha('#ffd026', crossP * 0.75));
        }
        circle(gg, fx, fy + 86, 11 + crossP * 7, alpha('#ffd026', crossP * 0.85));
      }

      // 4th-wall foreshortened pointing hand emerging toward camera on "didn't you?"
      const handA = ease.power3Out(prog(lt, Math.max(0.75, lookedT + 0.05), Math.max(1.15, lookedT + 0.35)));
      if (handA > 0.05) {
        const px = lerp(740, 680, handA);
        const py = lerp(1520, 1215, handA);
        gg.save();
        gg.globalAlpha = handA;
        gg.translate(px, py);
        const hs = lerp(0.85, 1.32, handA);
        gg.scale(hs, hs);
        gg.rotate(-0.22);
        glow(gg, 0, -20, 95, '#ffd026', 0.25);
        // Royal-blue hoodie forearm sleeve receding downward
        poly(gg, [[-34, 95], [-24, 18], [26, 18], [42, 95]], '#1e56a0');
        seg(gg, [[-24, 18], [26, 18]], 4, '#153e75');
        // Dark ink clenched palm + curled fingers + raised thumb + pointing index tip
        rr(gg, -28, -18, 56, 44, 18); gg.fillStyle = '#0e0b12'; gg.fill();
        rr(gg, -32, -32, 18, 30, 9); gg.fillStyle = '#1b1624'; gg.fill();
        for (let k = 0; k < 3; k++) {
          rr(gg, 4 + k * 8, -14, 11, 22, 5); gg.fillStyle = '#1f1929'; gg.fill();
          rr(gg, 4 + k * 8, -14, 11, 22, 5); gg.strokeStyle = '#ffaa00'; gg.lineWidth = 1.1; gg.stroke();
        }
        // Pointing index finger foreshortened forward toward viewer!
        rr(gg, -14, -42, 26, 36, 13); gg.fillStyle = '#0e0b12'; gg.fill();
        gg.strokeStyle = '#ffaa00'; gg.lineWidth = 2.6; gg.stroke();
        circle(gg, -1, -34, 9, '#1f1929');
        ring(gg, -1, -34, 24 + Math.sin(lt * 14) * 5, 2.5, alpha('#ffd026', 0.72));
        gg.restore();
      }
    });

    hudHeader(g, lt, { title: 'CAUGHT IN REAL TIME', status: "LOOKED AT YOUR NOSE?", y: 235, dotColor: '#ffd026' });
  }
});

// s003 (4.90 -> 6.62s): "Your nose is always there."
// Binocular POV visual frame showing real persistent nasal geometry directly in your lower peripheral vision!
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.75 });
    const gT = info.globalT;
    const revP = ease.expoOut(prog(lt, 0.1, 0.85));

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#7ee8ff'));

    layer(g, cam, 0.7, gg => {
      drawBinocularNosePOV(gg, lt, { opacity: revP, wallScale: 1.0, vignette: 0.45 });
      // Target lock reticles pulsing over left/right peripheral nose bumps
      for (const side of [-1, 1]) {
        const tx = E.W / 2 + side * 215, ty = 1040;
        ring(gg, tx, ty, 52 + Math.sin(lt * 10) * 6, 3, alpha('#ffd026', revP * 0.85));
        seg(gg, [[tx - 65, ty], [tx - 38, ty]], 3, '#ffd026');
        seg(gg, [[tx + 38, ty], [tx + 65, ty]], 3, '#ffd026');
      }
    });

    // MC bottom corner reacting & dictating up toward POV frame
    layer(g, cam, 1.0, gg => {
      const GY = 1650;
      const pose = breathe({ ...POSES.pointUp, eF: [28, -206], hF: [38, -252] }, lt, 0.4);
      drawFigure(gg, {
        x: 245, y: GY, s: 1.55, facing: 1, pose, outfit: HERO,
        expr: 'determined', talk: talkAmount(gT, 5.06, 6.42), blink: blinkAt(lt, 1.5),
        look: [0.35, -0.5], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'LOWER NASAL FIELD', status: '100% VISIBLE TO EYES', y: 235, dotColor: '#7ee8ff' });
  }
});

// s004 (6.62 -> 9.52s): "Your brain just edits it out using Troxler fading."
// MC stands foreground left pointing back as the Brain character vigorously scrubs the visible nose layer away with its eraser + falling dust!
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    const gT = info.globalT;
    const GY = 1480;
    const fadeT = (wordTime('Troxler', 6.62) ?? 8.36) - info.shot.start;
    const wipeP = ease.power4Out(prog(lt, 0.25, fadeT + 0.55));

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#38bdf8'));

    // Mid-layer: Floating POV Nose Canvas actively fading out as Brain scrubs!
    layer(g, cam, 0.72, gg => {
      drawBinocularNosePOV(gg, lt, { opacity: clamp(1 - wipeP * 0.92), wallScale: 1.0, vignette: 0.35 });

      // Animated Brain Mascot hovering on step-stool / jumping across canvas scrubbing the nose contours away!
      const bx = lerp(740, 390, Math.sin(lt * 2.2) * 0.5 + 0.5);
      drawBrainMascot(gg, bx, 1140, 1.58, lt, {
        expr: 'focus', pose: 'erase', prop: 'eraser', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00', shavingSeed: 44
      });
    });

    // Foreground MC pointing straight at Brain's eraser crime!
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#131c31', '#070b14']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 4, 'rgba(126, 232, 255, 0.25)');

      const pose = breathe({ ...POSES.point, eF: [36, -182], hF: [72, -196], eB: [-22, -142], hB: [-42, -124] }, lt, 0.45);
      drawFigure(gg, {
        x: 220, y: GY + 16, s: 1.95, facing: 1, pose, outfit: HERO,
        expr: 'angry', talk: talkAmount(gT, 6.76, 9.18), blink: blinkAt(lt, 2.1),
        look: [0.55, -0.35], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'NEURAL ADAPTATION', status: 'TROXLER FADING', y: 235, dotColor: '#38bdf8' });
  }
});
