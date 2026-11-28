// scenes/shots/02_whisper_panic.js — s007..s012: Peaceful Door Seal, Whisper Hello, Dead Sound Gag, Cranial Panic, Starved Ear, Cortex Max Gain
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, drawFigureFront, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame } from '/engine/ui2d.js';
import { drawHumanAnatomySilhouette, drawNervousSystemAnatomy } from '/engine/longform.js';
import { HERO } from '../cast.js';
import { drawAnechoicChamber, drawAuditoryAnatomy } from '../sets/_chamber_props.js';

// s007 (16.15 -> 18.50s): "At first, it feels peaceful." — Door Seals Shut, Calm Hero
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.65 });
    const FY = E.H * 0.78;
    const closeP = clamp(1 - ease.power4Out(prog(lt, 0.25, 1.2)));
    layer(g, cam, 0.6, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: closeP }));
    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 540, y: FY, s: 1.98, facing: 1, pose: breathe(POSES.relaxed, lt, 0.8),
        expr: 'smile', blink: blinkAt(lt), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#7ee8ff' }
      });
    });
    hudHeader(g, lt, { title: 'CHAMBER SEALED', status: 'PEACEFUL', y: 215, dotColor: '#5fd39a' });
  }
});

// s008 (18.50 -> 20.10s): "You whisper hello..." — Front-Facing Whisper + Soft Wave Arcs
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    const FY = E.H * 0.82;
    layer(g, cam, 0.55, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: 0 }));
    layer(g, cam, 1.0, gg => {
      const hAt = Math.max(0.2, (wordTime('hello', 18.5) ?? 19.08) - info.shot.start);
      drawFigureFront(gg, {
        x: E.W / 2, y: FY, s: 2.15, outfit: HERO, expr: 'smile', blink: blinkAt(lt),
        talk: talkAmount(info.globalT), waveR: 0.42, rim: { color: '#ffc68a' }
      });
      if (lt >= hAt - 0.1) {
        const u = prog(lt, hAt - 0.1, hAt + 0.9);
        for (let k = 0; k < 3; k++) {
          const rad = 45 + u * (80 + k * 48);
          ring(gg, E.W / 2, FY - 445, rad, 3.5, `rgba(255, 241, 220, ${0.75 * (1 - u)})`);
        }
        text(gg, '“hello...”', E.W / 2, FY - 580, { size: 44, font: FONTS.ui, weight: 800, color: '#fff1dc', alpha: clamp(1 - u * 0.4) });
      }
    });
  }
});

// s009 (20.10 -> 24.75s): "...and the sound dies instantly, swallowed whole without a single echo." — Fizzle Gag + Deadpan MC
registerShot('s009', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.72 });
    const FY = E.H * 0.78;
    layer(g, cam, 0.55, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: 0 }));
    layer(g, cam, 1.0, gg => {
      // MC facing right, speaking ripples dying 75px from mouth before reaching wall
      drawFigure(gg, {
        x: 340, y: FY, s: 2.02, facing: 1, pose: POSES.stand,
        expr: lt > 1.2 ? 'deadpan' : 'thinking', blink: blinkAt(lt), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#7ee8ff' }
      });
      const dieP = ease.power4Out(prog(lt, 0.1, 1.25));
      for (let k = 0; k < 3; k++) {
        const ax = lerp(420, 560, dieP) + k * 28;
        const al = clamp(1 - dieP);
        if (al > 0.04) {
          g.strokeStyle = `rgba(255, 241, 220, ${al})`; g.lineWidth = 4;
          g.beginPath(); g.arc(ax - 35, FY - 350, 42 + k * 14, -0.5, 0.5); g.stroke();
        }
      }
      if (dieP > 0.5) {
        const pop = anticipationPop(lt, 0.7, 0.28);
        if (pop > 0) {
          g.save(); g.translate(680, FY - 350); g.scale(pop, pop);
          text(gg, '0.00 ECHO', 0, 0, { size: 42, font: FONTS.ui, weight: 900, color: '#ef4444', spacing: 2 });
          gg.restore();
        }
      }
    });
    hudHeader(g, lt, { title: 'ACOUSTIC DECAY', status: 'INSTANT ABSORPTION', y: 215, dotColor: '#ef4444' });
  }
});

// s010 (24.75 -> 26.55s): "Then your brain panics." — Sculpted Cranial Bio-Scan + Temporal Alert
registerShot('s010', {
  draw(g, lt, info) {
    const panAt = Math.max(0.2, (wordTime('panics', 25.0) ?? 25.98) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: panAt - 0.1, amt: 0.95 });
    xrayFrame(g, lt, { title: 'NEURAL RESPONSE', rightLabel: 'PANIC', color: '#ef4444' }, gg => {
      layer(gg, cam, 1.0, bgg => {
        drawHumanAnatomySilhouette(bgg, E.W / 2, 1340, 1.55, { color: 'rgba(126,232,255,0.45)', skeleton: true });
        // Auditory cortex glowing crimson inside cranial dome
        const cx = E.W / 2, cy = 795;
        glow(bgg, cx, cy, 165, '#ef4444', 0.55);
        circle(bgg, cx - 32, cy + 12, 24, '#ef4444');
        circle(bgg, cx + 32, cy + 12, 24, '#ef4444');
        const pulse = (lt * 2.2) % 1;
        ring(bgg, cx, cy, lerp(45, 220, pulse), 4, `rgba(239, 68, 68, ${0.8 * (1 - pulse)})`);
      });
    });
  }
});

// s011 (26.55 -> 28.55s): "Starved of outside sound," — Ear Anatomy Starved of Input
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.78 });
    g.fillStyle = '#070b17'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      drawAuditoryAnatomy(gg, lt, { x: E.W / 2 - 20, y: 890, s: 1.35, gain: 0.25, active: false });
      text(gg, 'EXTERNAL INPUT: 0%', E.W / 2, 1350, { size: 34, font: FONTS.ui, weight: 900, color: '#ef4444', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'SENSORY DEPRIVATION', status: 'SIGNAL STARVED', y: 215, dotColor: '#ff8a5c' });
  }
});

// s012 (28.55 -> 32.30s): "your auditory cortex cranks its internal volume to maximum." — Gain Dial 1x -> 100x + Neural Surge
registerShot('s012', {
  draw(g, lt, info) {
    const maxAt = Math.max(0.5, (wordTime('maximum', 28.5) ?? 31.40) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = '#0a0816'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const p = ease.expoOut(prog(lt, 0.2, maxAt + 0.2));
    const gain = Math.round(lerp(1, 100, p));
    layer(g, cam, 1.0, gg => {
      drawAuditoryAnatomy(gg, lt, { x: E.W / 2 - 20, y: 740, s: 1.12, gain: p, active: true });
      // Internal Volume Gain Bar strictly below ear schematic
      rr(gg, 180, 1180, 720, 44, 22); gg.fillStyle = 'rgba(255,255,255,0.08)'; gg.fill();
      rr(gg, 186, 1186, Math.max(32, 708 * p), 32, 16); gg.fillStyle = p > 0.7 ? '#ef4444' : '#ffc68a'; gg.fill();
      text(gg, `INTERNAL GAIN: ${gain}x`, E.W / 2, 1290, { size: 46, font: FONTS.ui, weight: 900, color: p > 0.7 ? '#ef4444' : '#ffc68a', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'AUDITORY CORTEX', status: 'MAX AMPLIFICATION', y: 215, dotColor: '#ef4444' });
  }
});
