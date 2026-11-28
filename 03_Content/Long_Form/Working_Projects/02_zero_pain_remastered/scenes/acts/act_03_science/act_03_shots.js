import { registerShot, cameraRig, layer, prog, ease, lerp, seg, circle, rr, glow, text, FONTS, talkAmount } from '/engine/core.js';
import { drawFigureFront, bigFace, blinkAt } from '/engine/rig2d.js';
import { classroomChalkboard } from '/engine/fx2d.js';
import { hologramBox, xrayFrame, ecgMonitor } from '/engine/ui2d.js';
import { preloadWorldMap, preloadIcons, drawWorldMap, drawIconProp, citationStrip, dotMatrix } from '/engine/longform.js';
import { CAST } from '../../cast.js';

await preloadIcons('lucide');
await preloadWorldMap();

// s19: Heroic Front View MC framed neatly inside golden Holographic Shield (eyes unobstructed!)
registerShot('s19_pain_shield', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyOut', { amt: 0.22 });
    const GY = 860;
    layer(g, cam, 0.75, () => {
      const gr = g.createLinearGradient(0, -200, 0, GY);
      gr.addColorStop(0, '#0f1629'); gr.addColorStop(1, '#1d2747');
      g.fillStyle = gr; g.fillRect(-400, -200, 2720, 1480);
      g.fillStyle = '#12182b'; g.fillRect(-400, GY, 2720, 320);
      glow(g, 960, GY - 230, 520, '#fbbf24', 0.28);
    });
    layer(g, cam, 1.0, () => {
      hologramBox(g, t, { x: 960, y: 500, w: 640, h: 480, color: '#fbbf24' });
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(960, GY + 2, 48, 8, 0, 0, Math.PI * 2); g.fill();
      drawFigureFront(g, { x: 960, y: GY, s: 1.28, outfit: CAST.mc, expr: 'determined', blink: blinkAt(t), talk: talkAmount(info.globalT) });
      const shieldPop = ease.outBack(prog(t, 0.12, 0.65));
      if (shieldPop > 0) {
        drawIconProp(g, 'shield', 960, 680, 128 * shieldPop, { color: '#ffd026', glowAmt: 26, a: 0.9 });
      }
      text(g, 'YOUR BIOLOGICAL ALARM SYSTEM', 960, 130, { size: 38, color: '#fde68a', spacing: 4 });
    });
  }
});

// s20: Offline d3-geo World Map highlighting ultra-rare SCN9A CIP clusters + medical arcs
registerShot('s20_world_cases', {
  draw(g, t, info) {
    drawWorldMap(g, t, {
      projection: 'natural',
      rotate: [-12, -8, 0],
      bg: '#081222',
      land: '#1e3a5f',
      border: '#3b6a9c',
      highlight: ['Pakistan', 'Sweden', 'Japan', 'United Kingdom', 'United States of America'],
      pins: [
        { lon: 73.0, lat: 33.7, label: 'ISLAMABAD CLUSTER', color: '#ffd026' },
        { lon: 20.9, lat: 67.8, label: 'VITTANGI (SWEDEN)', color: '#ff5252' },
        { lon: 139.7, lat: 35.7, label: 'TOKYO CASE STUDY', color: '#7ee8ff' },
        { lon: -0.1, lat: 51.5, label: 'CAMBRIDGE GENETICS', color: '#7ee8ff' },
      ],
      arcs: [
        { from: [-0.1, 51.5], to: [73.0, 33.7], start: 0.1, dur: 1.2, color: '#ffd026' },
        { from: [-0.1, 51.5], to: [20.9, 67.8], start: 0.25, dur: 1.2, color: '#ff5252' },
        { from: [73.0, 33.7], to: [139.7, 35.7], start: 0.4, dur: 1.2, color: '#7ee8ff' },
      ],
    });
    text(g, 'CONGENITAL INSENSITIVITY TO PAIN', 960, 82, { size: 32, color: '#f8fafc', spacing: 3, stroke: 6, strokeColor: '#070f1d' });
    citationStrip(g, t, { str: 'Source: Cox et al., 2006 · Nature (SCN9A Loss-of-Function Mutations)' });
  }
});

// s21: Classroom Chalkboard Charcot Joints Medical Lecture + Progressive DotMatrix
registerShot('s21_charcot_chalk', {
  draw(g, t, info) {
    const cam = cameraRig(t, info.dur, 'dollyIn', { amt: 0.18 });
    layer(g, cam, 1.0, () => {
      classroomChalkboard(g, t, {}, (gg, x, y, w, h) => {
        const grind = ease.inOut(prog(t, 0.3, 4.8));
        text(gg, 'CHARCOT NEUROPATHIC ARTHROPATHY', x + w / 2, y + 68, { size: 34, color: '#f8fafc', spacing: 3 });
        const kx = x + 360, ky = y + 360;
        drawIconProp(gg, 'bone', kx, ky - 75 + grind * 18, 175, { color: '#e2e8f0', rot: -0.15 });
        drawIconProp(gg, 'bone', kx, ky + 75 - grind * 18, 175, { color: '#e2e8f0', rot: 0.15 });
        glow(gg, kx, ky, 95 * Math.max(0.2, grind), '#ef4444', 0.55);
        for (let i = 0; i < Math.floor(grind * 8); i++) {
          const ang = i * 0.85;
          seg(gg, [[kx + Math.cos(ang) * 20, ky + Math.sin(ang) * 20], [kx + Math.cos(ang) * 78, ky + Math.sin(ang) * 78]], 4, '#ef4444');
        }
        text(gg, 'MICROFRACTURE ACCUMULATION', kx, y + 575, { size: 22, color: '#fca5a5', spacing: 2 });
        dotMatrix(gg, t, { x: x + 1140, y: y + 370, w: 620, h: 360, count: 140, cols: 14, start: 0.4, dur: 4.5, color: '#ef4444', hiColor: '#ffd026', hiCount: 16 });
      });
    });
    citationStrip(g, t, { str: 'Source: Rosemberg et al. · Pediatric Radiology (Charcot Joint Progression)' });
  }
});

// s22: Deadpan Skeptical Silence Beat — "Scary, right?"
registerShot('s22_scary_beat', {
  draw(g, t, info) {
    g.fillStyle = '#0c111e'; g.fillRect(0, 0, 1920, 1080);
    glow(g, 960, 626, 480, '#7ee8ff', 0.16);
    bigFace(g, 960, 626, 275, { outfit: CAST.mc, expr: 'skeptical', blink: blinkAt(t), rimColor: '#7ee8ff' });
    text(g, 'SCARY, RIGHT?', 330, 440, { size: 46, color: '#ffd026', glow: 14 });
  }
});

// s23: Hospital Exam Room Monitor — Appendix Inflammation X-Ray + ECG Telemetry
registerShot('s23_appendix_xray', {
  draw(g, t, info) {
    xrayFrame(g, t, { title: 'ABDOMINAL SCAN · APPENDICITIS', rightLabel: 'CRITICAL SWELLING', color: '#7ee8ff', top: 120, bottom: 100 }, (gg) => {
      const swell = ease.inOut(prog(t, 0.3, 4.5));
      // Torso ribcage/pelvis X-ray silhouette on left
      rr(gg, 340, 210, 380, 560, 100); gg.strokeStyle = 'rgba(126,232,255,0.45)'; gg.lineWidth = 4; gg.stroke();
      for (let ry = 290; ry <= 440; ry += 42) {
        seg(gg, [[390, ry], [670, ry]], 5, 'rgba(126,232,255,0.28)');
      }
      const ax = 440, ay = 590, ar = lerp(18, 66, swell);
      glow(gg, ax, ay, ar * 2.2, '#ef4444', 0.65);
      circle(gg, ax, ay, ar, '#ef4444');
      seg(gg, [[ax + ar, ay], [790, ay - 75]], 3, '#fca5a5');
      text(gg, 'APPENDIX SWELLING', 805, ay - 75, { size: 24, color: '#fca5a5', align: 'left' });

      ecgMonitor(gg, t, { x: 1150, y: 210, w: 630, h: 300, bpm: 132, color: '#ef4444', label: 'AUTONOMIC STRESS' });
      rr(gg, 1150, 560, 630, 210, 14); gg.fillStyle = '#0d1829'; gg.fill();
      gg.strokeStyle = '#334155'; gg.lineWidth = 3; gg.stroke();
      text(gg, 'FEVER ACHE: ABSENT', 1200, 630, { size: 30, color: '#94a3b8', align: 'left' });
      text(gg, 'WARNING STAB: SILENCED', 1200, 700, { size: 30, color: '#ef4444', align: 'left' });
    });
  }
});
