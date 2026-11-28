// scenes/shots/01_chamber_hook.js — s001..s006: Vault Entry, Horror Movie BigFace, Wedge Architecture, Wedge Absorption, -20 dBA Meter, Ear Threshold
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, walkPose, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame } from '/engine/ui2d.js';
import { lightCone, dust, rings } from '/engine/fx2d.js';
import { drawAnatomicalHeart } from '/engine/longform.js';
import { HERO } from '../cast.js';
import { drawAnechoicChamber, drawWedgeAbsorption, drawAcousticMeter, drawAuditoryAnatomy } from '../sets/_chamber_props.js';

// s001 (0.00 -> 3.05s): "Step inside the quietest room on Earth..." — Heavy Vault Door + MC Walking Onto Wire Mesh
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.9, focusY: 1120 });
    const FY = E.H * 0.78;
    layer(g, cam, 0.55, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: ease.power4Out(prog(lt, 0.0, 1.1)) }));
    layer(g, cam, 1.0, gg => {
      lightCone(gg, E.W / 2, FY - 410, { angle: Math.PI / 2, spread: 0.75, len: 760, color: '#ffe2a8', a: 0.28 });
      const walkP = prog(lt, 0.1, 2.4);
      const hx = lerp(390, 560, ease.power2Out(walkP));
      drawFigure(gg, {
        x: hx, y: FY, s: 2.0, facing: 1, pose: walkPose(lt * Math.PI * 1.6),
        expr: 'thinking', blink: blinkAt(lt), outfit: HERO,
        rim: { dir: [0, -1], color: '#ffc68a' }, rim2: { dir: [-0.8, 0.2], color: '#7ee8ff' }
      });
      dust(gg, lt, { count: 24, color: '#ffc68a', a: 0.28 });
    });
    hudHeader(g, lt, { title: 'ANECHOIC CHAMBER', status: '-20.6 dBA', y: 215, dotColor: '#7ee8ff' });
  }
});

// s002 (3.05 -> 5.95s): "...and your own body turns into a horror movie." — BigFace Realization + Heartbeat Shockwaves
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.75 });
    g.fillStyle = radGrad(g, E.W / 2, 950, 40, 820, ['#1b1224', '#0b0c18', '#04050a']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.5, gg => {
      for (let k = 0; k < 2; k++) {
        const pulse = (lt * 1.45 + k * 0.5) % 1;
        ring(gg, E.W / 2, 960, lerp(280, 640, pulse), 5 * (1 - pulse) + 1.5, `rgba(239, 68, 68, ${0.48 * (1 - pulse)})`);
      }
    });
    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 960, 280, {
        outfit: HERO, expr: 'realization', blink: blinkAt(lt, 2.8),
        rimColor: '#ffc68a', rim2: { color: '#ef4444' }
      });
    });
  }
});

// s003 (5.95 -> 8.65s): "Every wall, floor, and ceiling is packed" — Full Wedge Stack Pan
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'tiltUp', { amt: 0.95 });
    const FY = E.H * 0.78;
    layer(g, cam, 0.7, gg => drawAnechoicChamber(gg, lt, { floorY: FY, doorOpen: 0 }));
    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 540, y: FY, s: 1.72, facing: 1, pose: POSES.think, expr: 'awe', blink: blinkAt(lt),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#7ee8ff' }
      });
    });
    hudHeader(g, lt, { title: 'ACOUSTIC ISOLATION', status: '360° WEDGES', y: 215, dotColor: '#ffc68a' });
  }
});

// s004 (8.65 -> 10.95s): "with meter-deep fiberglass wedges," — Wedge Macro Absorption
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    g.fillStyle = '#090c18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      drawWedgeAbsorption(gg, lt, { cx: E.W / 2, cy: 940 });
      text(gg, '1 METER FIBERGLASS', E.W / 2, 1450, { size: 34, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'SOUND REFLECTION', status: '0.01% ECHO', y: 215, dotColor: '#7ee8ff' });
  }
});

// s005 (10.95 -> 13.45s): "dropping noise to minus 20 decibels—" — Acoustic dBA Gauge
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.78 });
    g.fillStyle = '#070a14'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      drawAcousticMeter(gg, lt, { x: E.W / 2, y: 870, r: 245, db: -20.6, start: 0.15 });
      text(gg, 'RECORD-SETTING SILENCE', E.W / 2, 1340, { size: 32, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'AMBIENT NOISE FLOOR', status: 'SUB-ZERO dBA', y: 215, dotColor: '#7ee8ff' });
  }
});

// s006 (13.45 -> 16.15s): "quieter than human ears can even detect." — Multi-Layer Ear & Cochlea Anatomy
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    xrayFrame(g, lt, { title: 'AUDITORY THRESHOLD', rightLabel: '0.0 dBA LIMIT', color: '#7ee8ff' }, gg => {
      layer(gg, cam, 1.0, egg => {
        drawAuditoryAnatomy(egg, lt, { x: E.W / 2 - 20, y: 880, s: 1.32, gain: 0.12, active: false });
        text(egg, 'EARDRUM', 380, 740, { size: 30, font: FONTS.ui, weight: 900, color: '#ffc68a', spacing: 1.5 });
        text(egg, 'COCHLEA', 670, 720, { size: 30, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 1.5 });
        // Flat zeroed wave line below ear schematic
        seg(egg, [[160, 1300], [920, 1300]], 4, '#7ee8ff');
        text(egg, 'BELOW HUMAN HEARING', E.W / 2, 1380, { size: 32, font: FONTS.ui, weight: 900, color: '#ffc68a', spacing: 2 });
      });
    });
  }
});
