// scenes/shots/02_day3_hallucination.js — s007..s010: Day 3 Crash, Glymphatic Wash, Toxic Overload, Paranoia Hallucinations
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, dnaHelix } from '/engine/ui2d.js';
import { officeScene, conspiracyBoard, dust } from '/engine/fx2d.js';
import { HERO } from '../cast.js';

// s007 (15.80 -> 18.60s): "By Day Three, the high crashes." -> Steep crash trajectory curve + DAY 3 impact
registerShot('s007', {
  draw(g, lt, info) {
    const crashAt = Math.max(0.4, (wordTime('crashes', 15.8) ?? 17.48) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: crashAt, amt: 1.0 });
    g.fillStyle = '#090d1c'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const gx = 140, gy = 560, gw = 800, gh = 680;
      for (let i = 0; i <= 4; i++) seg(gg, [[gx, gy + i * gh / 4], [gx + gw, gy + i * gh / 4]], 1.5, 'rgba(148,180,255,0.12)');
      const p = ease.power2In(prog(lt, 0.2, crashAt + 0.35));
      gg.strokeStyle = p > 0.55 ? '#ef4444' : '#ffc66e'; gg.lineWidth = 10; gg.lineCap = 'round';
      const curveY = u => u < 0.35 ? lerp(gy + gh * 0.28, gy + gh * 0.12, u / 0.35) : gy + gh * 0.12 + ((u - 0.35) / 0.65) ** 2.2 * (gh * 0.85);
      gg.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = (i / 80) * p, px = gx + u * gw, py = curveY(u);
        i ? gg.lineTo(px, py) : gg.moveTo(px, py);
      }
      gg.stroke();
      const hx = gx + p * gw, hy = curveY(p);
      glow(gg, hx, hy, 85, p > 0.55 ? '#ef4444' : '#ffc66e', 0.75);
      circle(gg, hx, hy, 12, '#fff');
      // Clean opaque chip positioned cleanly to the left of the curve
      if (p > 0.75) {
        rr(gg, hx - 205, hy - 22, 165, 44, 10); gg.fillStyle = '#0f172a'; gg.fill();
        text(gg, 'CRASH!', hx - 122, hy, { size: 26, font: FONTS.ui, weight: 900, color: '#ef4444' });
      }
    });
    const pop = anticipationPop(lt, 0.25, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 270); g.scale(pop, pop);
      text(g, 'DAY 3', 0, 0, { size: 92, color: '#ff8a5c', glow: 28, glowColor: 'rgba(255,138,92,0.65)', spacing: 3 });
      g.restore();
    }
  }
});

// s008 (18.60 -> 22.10s): "While you sleep, your brain flushes out toxic proteins." -> Glymphatic Cyan Wash
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = '#060c1a'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      dnaHelix(gg, lt, { x: E.W / 2, y: 940, h: 720, w: 170, c1: '#7ee8ff', c2: '#5fd39a' });
      // Horizontal cleansing wave sweeping right, clearing purple waste dots
      const sweepX = lerp(-150, E.W + 150, ease.power2Out(prog(lt, 0.3, 2.8)));
      gg.fillStyle = linGrad(gg, sweepX - 240, 0, sweepX, 0, ['rgba(95,211,154,0)', 'rgba(126,232,255,0.28)']);
      gg.fillRect(0, 420, sweepX, 1060);
      const r = rng(31);
      for (let i = 0; i < 24; i++) {
        const px = 140 + r() * 800, py = 500 + r() * 860;
        if (px > sweepX - 30) {
          circle(gg, px, py, 14 + r() * 10, '#a855f7');
          glow(gg, px, py, 36, '#a855f7', 0.45);
        }
      }
    });
    hudHeader(g, lt, { title: 'SLEEP CLEANUP', status: 'FLUSHING TOXINS', y: 240, dotColor: '#5fd39a' });
  }
});

// s009 (22.10 -> 24.30s): "Without sleep, that waste builds up," -> Darkened Neural Clog
registerShot('s009', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.9 });
    g.fillStyle = '#080712'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      dnaHelix(gg, lt * 0.25, { x: E.W / 2, y: 940, h: 720, w: 170, c1: '#a855f7', c2: '#ef4444' });
      const buildup = ease.power2In(prog(lt, 0.1, info.dur));
      const count = Math.round(lerp(12, 46, buildup));
      const r = rng(77);
      for (let i = 0; i < count; i++) {
        const px = 220 + r() * 640, py = 520 + r() * 820, rad = 16 + r() * 22;
        circle(gg, px, py, rad, i % 3 === 0 ? '#ef4444' : '#9333ea');
        glow(gg, px, py, rad * 2.4, '#ef4444', 0.35);
      }
      const pct = Math.round(lerp(80, 340, buildup));
      hudHeader(g, lt, { title: 'TOXIC PROTEINS', status: `+${pct}%`, y: 240, dotColor: '#ef4444' });
    });
  }
});

// s010 (24.30 -> 27.15s): "...triggering paranoia and vivid hallucinations." -> Conspiracy Board + Phantom Silhouettes
registerShot('s010', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 1.15 });
    layer(g, cam, 0.45, gg => officeScene(gg, lt, { wall: '#0e0b1a', godRay: false, lamp: true }));
    layer(g, cam, 0.8, gg => conspiracyBoard(gg, lt, { count: 14, area: [E.W * 0.16, 370, E.W * 0.72, E.H * 0.34] }));
    layer(g, cam, 1.0, gg => {
      const FY = E.H * 0.82;
      // Flickering ghostly shadow silhouettes flanking Hero
      const flick = Math.sin(lt * 22) > -0.2 ? 0.48 : 0.14;
      drawFigure(gg, { x: 170, y: FY - 12, s: 1.9, facing: 1, pose: POSES.stand, expr: 'angry', ink: '#040308', alpha: flick, rim: { color: '#ef4444' } });
      drawFigure(gg, { x: 910, y: FY - 12, s: 1.9, facing: -1, pose: POSES.reach, expr: 'angry', ink: '#040308', alpha: flick * 0.85, rim: { color: '#a855f7' } });
      drawFigure(gg, {
        x: 540 + Math.sin(lt * 34) * 3, y: FY, s: 2.05, facing: 1, pose: POSES.handsOnHead,
        expr: 'panic', blink: blinkAt(lt), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#ef4444' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      });
    });
    hudHeader(g, lt, { title: 'DAY 3 · PSYCHOSIS', status: 'HALLUCINATING', y: 240, dotColor: '#ef4444' });
  }
});
