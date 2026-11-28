// scenes/shots/03_day14_arrhythmia.js — s013..s016: Day 14 Adenosine Flood, Exhausted Overdrive Office + Vibrating Jake, Sleep Fractures, Heart Misfire
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, drawSeatedFigure, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, ecgMonitor, xrayFrame } from '/engine/ui2d.js';
import { officeScene, counter, chair, bed, clock, crtScanlines, lightning, dust } from '/engine/fx2d.js';
import { drawHandGrip } from '/engine/longform.js';
import { HERO, JAKE } from '../cast.js';
import { bioIcon, drawSynapse, drawEnergyCan } from '../sets/_bio_props.js';

// s013 (30.15 -> 33.05s): "By day 14, adenosine floods back in," — Caffeine Unbinds + Adenosine Flood
registerShot('s013', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    g.fillStyle = '#090817'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      drawSynapse(gg, E.W / 2, 950, lt, { mode: 'flood', actionAt: 0.3 });
    });
    const pop = anticipationPop(lt, 0.15, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 260); g.scale(pop, pop);
      text(g, 'DAY 14', 0, 0, { size: 96, color: '#c084fc', glow: 28, glowColor: 'rgba(192,132,252,0.65)', spacing: 3 });
      g.restore();
    }
    text(g, 'ADENOSINE FLOOD', E.W / 2, 1480, { size: 30, font: FONTS.ui, weight: 900, color: '#c084fc', spacing: 3 });
  }
});

// s014 (33.05 -> 35.85s): "locking your brain in exhausted overdrive." — Desk Two-Shot + Vibrating Jake Callback
registerShot('s014', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 0.95 });
    const FY = E.H * 0.82;
    layer(g, cam, 0.45, gg => officeScene(gg, lt, { wall: '#100c1e', godRay: false, lamp: true }));
    layer(g, cam, 1.0, gg => {
      // Visible chair & seated MC behind foreground counter (strict clipY binding)
      chair(gg, 290, FY, 2.0, '#1e293b');
      drawSeatedFigure(gg, {
        x: 340, y: FY + 28, s: 2.05, facing: 1, pose: POSES.facepalm, expr: 'crunchy',
        blink: blinkAt(lt, 2.2), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#ffc68a' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      }, FY - 134);
      // Jake seated on right vibrating rapidly with energy can in his hand (comedy callback)
      const jitter = Math.sin(lt * 48) * 5;
      chair(gg, 810, FY, 1.9, '#1e293b');
      drawSeatedFigure(gg, {
        x: 780 + jitter, y: FY + 28, s: 1.95, facing: -1, pose: POSES.holdFront, expr: 'panic',
        blink: false, outfit: JAKE,
        rim: { dir: [0.8, -0.4], color: '#84cc16' }
      }, FY - 134);
      // Foreground desk counter covering clipped legs + pile of empty cans clear of arms
      counter(gg, { x: 80, y: FY, w: 920, h: 132, color: '#141122', top: '#2b223d', doors: 6 });
      const topY = FY - 140;
      [155, 220, 480, 545, 610].forEach((cx, i) => {
        drawEnergyCan(gg, cx, topY - 38, 0.72, i % 3 === 1 ? 1.48 : 0, {
          accent: i % 2 ? '#22d3ee' : '#84cc16'
        });
      });
      // Energy can clutched inside Jake's vibrating hand
      drawEnergyCan(gg, 698 + jitter, FY - 190, 0.68, -0.18, { accent: '#84cc16', open: true, fizzT: lt });
    });
    hudHeader(g, lt, { title: 'CENTRAL NERVOUS SYSTEM', status: 'EXHAUSTED OVERDRIVE', y: 210, dotColor: '#c084fc' });
  }
});

// s015 (35.85 -> 37.30s): "Sleep fractures." — Bolt Upright on Bed + Horizontal Glitch Slice
registerShot('s015', {
  draw(g, lt, info) {
    const fracAt = Math.max(0.2, (wordTime('fractures', 35.8) ?? 36.30) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: fracAt, amt: 1.1 });
    const FY = E.H * 0.78;
    g.fillStyle = '#090b18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.6, gg => {
      clock(gg, 820, 620, 84, lt * 18, { face: '#e2ecff', ink: '#0a0c16', red: '#ef4444' });
    });
    layer(g, cam, 1.0, gg => {
      bed(gg, { x: 160, y: FY, w: 720, color: '#1e3a6e', frame: '#0a0f1f', pillow: '#cbd5e1' });
      // Seated MC upright in bed clipped cleanly at mattress blanket top
      drawSeatedFigure(gg, {
        x: 340, y: FY + 76, s: 2.05, facing: 1, pose: POSES.handsOnHead, expr: 'terrified',
        blink: false, outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#ffc68a' }, rim2: { dir: [0.85, -0.2], color: '#ef4444' }
      }, FY - 96);
      // Blanket top band sealing seated occlusion
      rr(gg, 310, FY - 98, 560, 44, 14); g.fillStyle = '#264785'; g.fill();
    });
    if (lt >= fracAt) {
      crtScanlines(g, 0, 0, E.W, E.H, 0.35, 8);
      // Horizontal fracture flash lines
      for (let i = 0; i < 4; i++) {
        const yy = 480 + i * 260 + Math.sin(lt * 40 + i) * 30;
        seg(g, [[0, yy], [E.W, yy]], 4, 'rgba(239,68,68,0.65)');
      }
    }
    hudHeader(g, lt, { title: 'CIRCADIAN RHYTHM', status: 'FRACTURED', y: 240, dotColor: '#ef4444' });
  }
});

// s016 (37.30 -> 40.45s): "Your heart starts misfiring erratic electrical beats." — Anatomical Heart + Purkinje Lightning + Erratic ECG
registerShot('s016', {
  draw(g, lt, info) {
    const misAt = Math.max(0.3, (wordTime('misfiring', 37.0) ?? 38.08) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: misAt, amt: 0.85 });
    xrayFrame(g, lt, { title: 'CARDIAC CONDUCTION', rightLabel: lt >= misAt ? 'ARRHYTHMIA' : '155 BPM', color: '#ef4444' }, gg => {
      layer(gg, cam, 1.0, hgg => {
        const cx = E.W / 2, cy = 680;
        const jolt = lt >= misAt ? Math.sin(lt * 34) * 0.06 : 0.04 * Math.sin(lt * 12);
        glow(hgg, cx, cy, 300, '#ef4444', 0.38);
        hgg.save(); hgg.translate(cx, cy); hgg.scale(1 + jolt, 1 + jolt);
        bioIcon(hgg, 'heart-organ-outline', 0, 0, 340, { color: '#ef4444', glowAmt: 22 });
        hgg.restore();
        // SA/AV node electrical conduction spark + Purkinje branches firing irregularly
        ring(hgg, cx - 42, cy - 84, 22 + 8 * Math.sin(lt * 18), 3, '#fde047');
        if (lt >= misAt && Math.sin(lt * 29) > -0.1) {
          lightning(hgg, { x0: cx - 42, y0: cy - 84, x1: cx + 52, y1: cy + 78, color: '#fde047', w: 6, seed: Math.floor(lt * 12) });
          lightning(hgg, { x0: cx + 12, y0: cy - 20, x1: cx - 58, y1: cy + 75, color: '#fde047', w: 4, seed: Math.floor(lt * 12) + 7 });
          circle(hgg, cx - 42, cy - 84, 15, '#fde047');
        }
        ecgMonitor(hgg, lt * (lt >= misAt ? 1.85 : 1.2), {
          x: 110, y: 980, w: 860, h: 400, bpm: lt >= misAt ? 178 : 148,
          flatAt: lt >= misAt + 0.9 && lt <= misAt + 1.25 ? misAt + 0.9 : null,
          color: '#ef4444', label: 'SA / AV NODE · PVC MISFIRE'
        });
      });
    });
  }
});
