// scenes/shots/05_coolant_closer.js — s022..s026: Stillness Water Droplet, Portal H2O Flush, Healthy Engine + Glass, 1-Week Challenge BigFace, Cast CTA
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, drawFigureFront, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, ecgMonitor } from '/engine/ui2d.js';
import { portalDoor, officeScene, rings, dust, sparkle } from '/engine/fx2d.js';
import { drawHandGrip } from '/engine/longform.js';
import { HERO, JAKE, MAYA } from '../cast.js';
import { bioIcon, drawWaterGlass } from '../sets/_bio_props.js';

// s022 (53.05 -> 53.65s): 0.6s Stillness-Before-Climax Beat — Single Cyan Droplet Ripple
registerShot('s022', {
  draw(g, lt, info) {
    g.fillStyle = '#040710'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const dropP = ease.power2In(prog(lt, 0.0, 0.35));
    const ripP = ease.power4Out(prog(lt, 0.32, info.dur));
    const cx = E.W / 2, cy = 960;
    if (dropP < 1) {
      const dy = lerp(640, cy, dropP);
      glow(g, cx, dy, 45, '#7ee8ff', 0.65);
      circle(g, cx, dy, 12, '#bae6fd');
    }
    if (ripP > 0) {
      ring(g, cx, cy, lerp(14, 240, ripP), 4 * (1 - ripP) + 1, `rgba(126, 232, 255, ${0.85 * (1 - ripP)})`);
    }
  }
});

// s023 (53.65 -> 55.55s): "Turns out, water wasn't boring." — Portal Dawn + Pure H2O Cleansing Wave
registerShot('s023', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.65 });
    const FY = E.H * 0.78;
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0c152d', '#1c2b4f', '#2f304e']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.65, gg => {
      portalDoor(gg, lt, { x: E.W / 2, y: FY, w: 360, h: 640, color: '#93c5fd', open: ease.power4Out(prog(lt, 0, 0.85)) });
    });
    layer(g, cam, 1.0, gg => {
      const sweep = ease.power4Out(prog(lt, 0.15, 1.4));
      circle(gg, E.W / 2, 940, 195 * sweep, 'rgba(8, 22, 48, 0.72)');
      glow(gg, E.W / 2, 920, 420, '#38bdf8', 0.38 * sweep);
      drawWaterGlass(gg, E.W / 2, 940, lerp(2.2, 2.5, sweep), { fill: lerp(0.3, 0.88, sweep), t: lt });
      sparkle(gg, E.W / 2 - 140, 810, 26, '#e0f2fe', sweep);
      sparkle(gg, E.W / 2 + 150, 860, 22, '#ffc68a', sweep);
    });
    hudHeader(g, lt, { title: 'HYDRATION', status: 'RESTORED', y: 240, dotColor: '#38bdf8' });
  }
});

// s024 (55.55 -> 58.50s): "It was the quiet coolant keeping your engine alive." — Healthy Organs + Steady 72 BPM + Hero Holding Water
registerShot('s024', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.6 });
    const FY = E.H * 0.84;
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0d162c', '#182647', '#262945']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      // Healthy glowing organs + steady 72 BPM monitor in mid-upper frame
      bioIcon(gg, 'heart-organ-outline', 330, 560, 175, { color: '#5fd39a', glowAmt: 18 });
      bioIcon(gg, 'kidneys-outline', 750, 560, 175, { color: '#7ee8ff', glowAmt: 18 });
      ecgMonitor(gg, lt, { x: 140, y: 710, w: 800, h: 270, bpm: 72, color: '#5fd39a', label: 'ENGINE COOLANT · 72 BPM' });
      // Front-facing Hero grounded at FY raising water glass
      gg.fillStyle = '#121728'; gg.fillRect(-E.W, FY, E.W * 3, E.H);
      drawFigureFront(gg, {
        x: E.W / 2, y: FY, s: 2.0, outfit: HERO, expr: 'smile', blink: blinkAt(lt),
        talk: talkAmount(info.globalT), waveR: 0.72, rim: { color: '#ffc68a' }
      });
      drawWaterGlass(gg, E.W / 2 + 82, FY - 294, 0.85, { fill: 0.86, t: lt });
    });
    const w = waterfall(lt, 0, 0.55);
    if (w.alpha > 0) text(g, 'YOUR BODY’S COOLANT', E.W / 2, 240 + w.y, { size: 32, font: FONTS.ui, weight: 900, color: '#7ee8ff', alpha: w.alpha, spacing: 3 });
  }
});

// s025 (58.50 -> 60.45s): "Could you last even one week?" — BigFace Direct Challenge (Clean Headroom)
registerShot('s025', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 980, 40, 800, ['#1b284f', '#0d1328', '#050710']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 1000, 285, {
        outfit: HERO, expr: 'skeptical', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        rimColor: '#ffc68a', rim2: { color: '#7ee8ff' }
      });
      const pop = anticipationPop(lt, 0.1, 0.28);
      if (pop > 0) {
        gg.save(); gg.translate(E.W / 2, 420); gg.scale(pop, pop);
        text(gg, '1 WEEK?', 0, 0, { size: 118, color: '#ffc68a', glow: 28, glowColor: 'rgba(255,198,110,0.65)', spacing: 3 });
        gg.restore();
      }
    });
  }
});

// s026 (60.45 -> 64.06s): "Hit like, and subscribe for the next experiment!" — Morning Office Cast CTA + Water Payoff Gag
registerShot('s026', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.6 });
    const FY = E.H * 0.82;
    layer(g, cam, 0.45, gg => officeScene(gg, lt, { godRay: true, lamp: true }));
    layer(g, cam, 1.0, gg => {
      const likeAt = Math.max(0.15, (wordTime('like', 60.0) ?? 60.68) - info.shot.start);
      const subAt  = Math.max(0.55, (wordTime('subscribe', 60.5) ?? 61.24) - info.shot.start);
      const pose = posesAt(lt, [[0, 'point'], [likeAt, 'cheer']], 0.3);
      drawFigure(gg, {
        x: 540, y: FY, s: 2.12, facing: 1, pose: breathe(pose, lt, 0.8),
        expr: 'joy', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#ffc68a' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      });
      // Jake holding clean water glass instead of energy drink (payoff gag!)
      drawFigure(gg, { x: 240, y: FY - 10, s: 1.78, facing: 1, pose: breathe(POSES.holdFront, lt, 1, 1), expr: 'happy', outfit: JAKE });
      drawWaterGlass(gg, 240 + 76, FY - 224, 0.75, { fill: 0.9, t: lt });
      drawFigure(gg, { x: 840, y: FY - 10, s: 1.78, facing: -1, pose: breathe(POSES.wave, lt, 1, 2), expr: 'happy', outfit: MAYA });

      const lp = anticipationPop(lt, likeAt, 0.34);
      if (lp > 0) {
        gg.save(); gg.translate(310, 460); gg.scale(lp, lp);
        rr(gg, -145, -42, 290, 84, 42); gg.fillStyle = '#2563eb'; gg.fill();
        gg.strokeStyle = '#93c5fd'; gg.lineWidth = 3; gg.stroke();
        text(gg, 'LIKE', 0, 2, { size: 36, font: FONTS.ui, weight: 900, color: '#fff', spacing: 3 });
        gg.restore();
      }
      const sp = anticipationPop(lt, subAt, 0.36);
      if (sp > 0) {
        gg.save(); gg.translate(740, 460); gg.scale(sp, sp);
        glow(gg, 0, 0, 160, '#ef4444', 0.35);
        rr(gg, -165, -42, 330, 84, 42); gg.fillStyle = '#e0302a'; gg.fill();
        gg.strokeStyle = '#fff'; gg.lineWidth = 3; gg.stroke();
        text(gg, 'SUBSCRIBE', 0, 2, { size: 34, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
    });
  }
});
