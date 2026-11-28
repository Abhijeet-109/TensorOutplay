// scenes/shots/02_blinks_saccades_gating.js — s005..s008: Brain pulling Saccadic Shutter Lever,
// Sobotta Anatomical Eyeball Cutaway, Eyelid Friction Mute Console, and 8-Head Vitruvian Thoracic Organs!
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawNeuralBackdrop, drawBrainMascot, drawAnatomicalEyeball } from '../sets/brain_mascot.js';
import { HERO } from '../cast.js';

// s005 (9.52 -> 11.20s): "Same reason blinks vanish,"
// Twin cinema-shutter eyelid silhouettes slam closed — Brain swipes the black blink frames straight off your mental timeline!
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.7 });
    const gT = info.globalT;
    const blinkCycle = (lt * 1.45) % 1;
    const blinkAmt = blinkCycle < 0.35 ? Math.sin((blinkCycle / 0.35) * Math.PI) : 0;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#7ee8ff'));

    // Floating timeline strip showing black blink frames being painted cyan/transparent by Brain!
    layer(g, cam, 0.75, gg => {
      const stripY = 690;
      rr(gg, 110, stripY - 120, 860, 240, 20);
      gg.fillStyle = 'rgba(15, 23, 42, 0.85)'; gg.fill();
      gg.strokeStyle = 'rgba(126, 232, 255, 0.45)'; gg.lineWidth = 3; gg.stroke();

      for (let f = 0; f < 5; f++) {
        const fx = 155 + f * 165;
        const isBlackout = f === 2;
        const erasedP = ease.power4Out(prog(lt, 0.45, 1.35));
        rr(gg, fx, stripY - 75, 130, 150, 12);
        gg.fillStyle = isBlackout ? alpha('#020617', 1 - erasedP * 0.88) : 'rgba(56, 189, 248, 0.16)';
        gg.fill();
        gg.strokeStyle = isBlackout ? '#ff4757' : '#38bdf8'; gg.lineWidth = 2.5; gg.stroke();
        if (isBlackout) {
          text(gg, erasedP > 0.6 ? 'CUT' : 'BLINK', fx + 65, stripY, { size: 30, font: FONTS.ui, weight: 900, color: erasedP > 0.6 ? '#4ade80' : '#ff4757' });
        } else {
          // Mini visual eye reticle inside healthy feed frames
          ring(gg, fx + 65, stripY, 26 * (1 - blinkAmt * 0.5), 2.5, '#7ee8ff');
          circle(gg, fx + 65, stripY, 10 * (1 - blinkAmt * 0.7), '#7ee8ff');
        }
      }

      // Brain Mascot hovering right beside timeline scrubbing frame #3 away!
      drawBrainMascot(gg, 610, 1185, 1.58, lt, {
        expr: 'smug', pose: 'erase', prop: 'eraser', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00', shavingSeed: 88
      });
    });

    // Foreground MC dictating bottom-left
    layer(g, cam, 1.0, gg => {
      const pose = breathe({ ...POSES.explain, eF: [28, -162], hF: [52, -182] }, lt, 0.5);
      drawFigure(gg, {
        x: 210, y: 1580, s: 1.85, facing: 1, pose, outfit: HERO,
        expr: 'determined', talk: talkAmount(gT, 9.80, 11.00), blink: blinkAt(lt, 1.6),
        look: [0.4, -0.3], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'BLINK SUPPRESSION', status: '15–20x / MIN ERASED', y: 235, dotColor: '#7ee8ff' });
  }
});

// s006 (11.20 -> 15.10s): "and saccadic masking blacks out your eyes between every glance."
// Giant 8-layer Anatomical Eyeball rotating in rapid saccades + Brain pulling industrial Shutter Switch shutting CN II optic nerve!
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panRight', { amt: 0.7 });
    const gT = info.globalT;
    // Alternating saccade jumps every ~1.1s
    const cycle = (lt * 0.92) % 1;
    const moving = cycle > 0.25 && cycle < 0.52;
    const gaze = cycle < 0.25 ? -0.38 : cycle < 0.52 ? lerp(-0.38, 0.38, ease.inOut((cycle - 0.25) / 0.27)) : 0.38;
    const leverDown = moving ? 1 : 0;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, moving ? '#ff4757' : '#38bdf8', { alert: moving ? 0.35 : 0 }));

    // Hero Macro Eyeball Socket (Upper Stage Y=690)
    layer(g, cam, 0.85, gg => {
      drawAnatomicalEyeball(gg, 610, 690, 1.48, lt, {
        gazeAngle: gaze, blinkClose: 0.08, nerveActive: !moving,
        frictionGlow: 0, soundWaves: 0
      });

      // Industrial Saccadic Shutter Switchboard operated by Brain Mascot (Lower-Mid Y=1260)
      rr(gg, 610, 995, 290, 180, 18);
      gg.fillStyle = 'rgba(15, 23, 42, 0.90)'; gg.fill();
      gg.strokeStyle = moving ? '#ff4757' : '#38bdf8'; gg.lineWidth = 3; gg.stroke();
      text(gg, moving ? 'SIGNAL CUT' : 'LIVE FEED', 755, 1045, { size: 30, font: FONTS.ui, weight: 900, color: moving ? '#ff4757' : '#4ade80' });
      // Knife-switch pivot arm
      const swY = lerp(1090, 1148, leverDown);
      seg(gg, [[680, 1120], [775, swY]], 10, '#cbd5e1');
      circle(gg, 775, swY, 16, moving ? '#ff4757' : '#38bdf8');

      drawBrainMascot(gg, 865, 1345, 1.45, lt, {
        expr: moving ? 'focus' : 'smug', pose: 'lever', propState: leverDown, facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00'
      });
    });

    // Foreground MC bottom-left pointing right at the eye & Brain switch!
    layer(g, cam, 1.0, gg => {
      const GY = 1560;
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#131c31', '#070b14']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      const pose = breathe({ ...POSES.point, eF: [36, -184], hF: [76, -200] }, lt, 0.4);
      drawFigure(gg, {
        x: 225, y: GY + 16, s: 1.85, facing: 1, pose, outfit: HERO,
        expr: 'surprised', talk: talkAmount(gT, 11.36, 14.44), blink: blinkAt(lt, 2.3),
        look: [0.55, -0.4], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'SACCADIC MASKING', status: moving ? 'OPTIC FEED BLACKOUT' : '~500°/s EYE SNAP', y: 235, dotColor: moving ? '#ff4757' : '#38bdf8' });
  }
});

// s007 (15.10 -> 19.25s): "Meanwhile, sensory gating mutes eyelids scraping, eyeballs sliding,"
// Eyelid glides across wet cornea emitting friction sparks -> Brain drops MUTE faders on glowing Sensory Gate Mixer!
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 0.7 });
    const gT = info.globalT;
    const scrapeP = (lt * 1.4) % 1;
    const blinkClose = Math.abs(Math.sin(scrapeP * Math.PI));
    const slideT = (wordTime('sliding,', 15.10) ?? 18.52) - info.shot.start;
    const isSliding = lt >= Math.max(1.5, slideT - 0.6);

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#38bdf8'));

    layer(g, cam, 0.85, gg => {
      drawAnatomicalEyeball(gg, 535, 675, 1.42, lt, {
        gazeAngle: isSliding ? Math.sin(lt * 10) * 0.36 : 0.08,
        blinkClose: isSliding ? 0.12 : blinkClose * 0.85,
        nerveActive: true,
        frictionGlow: 0.9,
        soundWaves: 0.25
      });

      // Audio Mute Mixer Console shifted right of MC head (X=305..775) — zero overlap on BLINK label!
      rr(gg, 305, 965, 470, 225, 18);
      gg.fillStyle = 'rgba(15, 23, 42, 0.90)'; gg.fill();
      gg.strokeStyle = '#38bdf8'; gg.lineWidth = 3; gg.stroke();
      text(gg, 'SENSORY GATE MIXER', 540, 1012, { size: 30, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 2 });

      // 3 Fader channels locked at bottom (MUTED) with >= 26px crisp labels
      const chNames = ['BLINK', 'SLIDE', 'ORGANS'];
      for (let c = 0; c < 3; c++) {
        const cx = 385 + c * 155;
        seg(gg, [[cx, 1052], [cx, 1142]], 6, '#334155');
        const fy = lerp(1062, 1135, ease.power4Out(prog(lt, 0.1 + c * 0.25, 0.9 + c * 0.25)));
        rr(gg, cx - 22, fy - 10, 44, 20, 6); gg.fillStyle = '#38bdf8'; gg.fill();
        text(gg, chNames[c], cx, 1168, { size: 26, font: FONTS.ui, weight: 900, color: '#cbd5e1' });
      }

      drawBrainMascot(gg, 885, 1275, 1.38, lt, {
        expr: 'smug', pose: 'mixer', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00'
      });
    });

    // MC bottom-left warning audience (head clearly left of X=305 mixer)
    layer(g, cam, 1.0, gg => {
      const pose = breathe({ ...POSES.explain, eF: [30, -162], hF: [56, -180] }, lt, 0.5);
      drawFigure(gg, {
        x: 185, y: 1625, s: 1.75, facing: 1, pose, outfit: HERO,
        expr: 'skeptical', talk: talkAmount(gT, 15.40, 18.98), blink: blinkAt(lt, 1.8),
        look: [0.35, -0.3], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'SENSORY GATING', status: isSliding ? 'EYEBALL DRAG MUTED' : 'CORNEAL FRICTION MUTED', y: 235, dotColor: '#38bdf8' });
  }
});

// s008 (19.25 -> 21.85s): "and organs sloshing against your ribs."
// Full Vitruvian 8-Head Organ Cutaway (lungs, coronary heart, rugae stomach, 20-haustra colon) subtly moving behind cyan MUTE glass as Brain holds finger to lips!
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    const gT = info.globalT;
    const slosh = Math.sin(lt * 5.2) * 5;

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, '#38bdf8'));

    layer(g, cam, 0.8, gg => {
      // Translucent cyan sensory-shield glass grid muffling visceral oscillations (label cleanly above crown!)
      rr(gg, 225, 395, 480, 965, 26);
      gg.fillStyle = 'rgba(56, 189, 248, 0.08)'; gg.fill();
      gg.strokeStyle = 'rgba(126, 232, 255, 0.48)'; gg.lineWidth = 3; gg.stroke();
      text(gg, 'INTEROCEPTION // MUTED', 465, 434, { size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 2 });

      // Vitruvian 8-head ribcage (faint) + organs centered below header bar (crown at Y=492)
      gg.save();
      gg.globalAlpha = 0.28;
      drawHumanAnatomyLayer(gg, 'bones', 465, 935, 1.12, lt, { accent: '#38bdf8', showPin: false });
      gg.globalAlpha = 1;
      gg.translate(slosh * 0.4, slosh);
      drawHumanAnatomyLayer(gg, 'organs', 465, 935, 1.12, lt, { accent: '#38bdf8', showPin: false });
      gg.restore();

      // Brain Mascot hovering right next to shielded organs smirking!
      drawBrainMascot(gg, 855, 1315, 1.42, lt, {
        expr: 'smug', pose: 'idle', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00'
      });
    });

    layer(g, cam, 1.0, gg => {
      const pose = breathe({ ...POSES.point, eF: [36, -182], hF: [72, -196] }, lt, 0.4);
      drawFigure(gg, {
        x: 165, y: 1615, s: 1.68, facing: 1, pose, outfit: HERO,
        expr: 'worried', talk: talkAmount(gT, 19.48, 21.54), blink: blinkAt(lt, 2.1),
        look: [0.45, -0.35], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'VISCERAL ATTENUATION', status: 'ORGANS SILENCED', y: 235, dotColor: '#38bdf8' });
  }
});
