// scenes/shots/04_day11_collapse.js — s016..s020: Day 11 Speech Break, Memory Wipe, Organ Failure, Spotlight Kneel, Top-Down Shutoff
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, drawFigureTopDown, POSES, posesAt, blinkAt } from '/engine/rig2d.js';
import { hudHeader, xrayFrame } from '/engine/ui2d.js';
import { lightCone, dust } from '/engine/fx2d.js';
import { HERO } from '../cast.js';

// s016 (39.65 -> 42.20s): "Around Day Eleven, your speech breaks down," -> Oscilloscope Speech Shatter
registerShot('s016', {
  draw(g, lt, info) {
    const brkAt = Math.max(0.5, (wordTime('breaks', 39.5) ?? 41.32) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: brkAt, amt: 0.7 });
    g.fillStyle = '#070a16'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const broken = lt >= brkAt;
      const cy = 920;
      gg.save();
      gg.strokeStyle = broken ? '#ef4444' : '#7ee8ff'; gg.lineWidth = 6;
      gg.shadowColor = broken ? '#ef4444' : '#7ee8ff'; gg.shadowBlur = 18;
      gg.beginPath();
      for (let i = 0; i <= 140; i++) {
        const u = i / 140, x = 110 + u * 860;
        const env = Math.sin(u * Math.PI);
        const y = broken
          ? cy + (Math.sin(i * 41 + lt * 55) * 190 * env) * (i % 4 === 0 ? 0.2 : 1)
          : cy + Math.sin(u * 26 - lt * 10) * 110 * env;
        i ? gg.lineTo(x, y) : gg.moveTo(x, y);
      }
      gg.stroke(); gg.restore();
      text(g, broken ? 'SPEECH CORRUPTED' : 'SPEECH SIGNAL', E.W / 2, 1240, { size: 30, font: FONTS.ui, weight: 900, color: broken ? '#ef4444' : '#7ee8ff', spacing: 3 });
    });
    const pop = anticipationPop(lt, 0.2, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 270); g.scale(pop, pop);
      text(g, 'DAY 11', 0, 0, { size: 92, color: '#ef4444', glow: 28, glowColor: 'rgba(239,68,68,0.65)', spacing: 3 });
      g.restore();
    }
  }
});

// s017 (42.20 -> 44.20s): "your memory wipes in real time," -> 3x3 Memory Blocks Erasing
registerShot('s017', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.65 });
    g.fillStyle = '#080c18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const labels = ['NAMES', 'FACES', 'WORDS', 'DATES', 'VOICES', 'PLACES', 'SKILLS', 'TODAY', 'SELF'];
    layer(g, cam, 1.0, gg => {
      const sz = 230, gap = 28, x0 = E.W / 2 - (sz * 1.5 + gap), y0 = 580;
      labels.forEach((lb, i) => {
        const col = i % 3, row = Math.floor(i / 3), bx = x0 + col * (sz + gap), by = y0 + row * (sz + gap);
        const wipeT = 0.25 + i * 0.16;
        const alive = clamp(1 - prog(lt, wipeT, wipeT + 0.22));
        rr(gg, bx, by, sz, sz, 20);
        gg.fillStyle = alive > 0.2 ? 'rgba(30, 64, 128, 0.45)' : 'rgba(20, 20, 30, 0.35)'; gg.fill();
        gg.strokeStyle = alive > 0.2 ? '#7ee8ff' : 'rgba(239,68,68,0.35)'; gg.lineWidth = 3; gg.stroke();
        if (alive > 0.05) {
          text(gg, lb, bx + sz / 2, by + sz / 2, { size: 28, font: FONTS.ui, weight: 900, color: '#e2ecff', alpha: alive, spacing: 2 });
        } else {
          text(gg, 'NULL', bx + sz / 2, by + sz / 2, { size: 22, font: FONTS.ui, weight: 900, color: 'rgba(239,68,68,0.55)', spacing: 2 });
        }
      });
    });
    hudHeader(g, lt, { title: 'HIPPOCAMPUS', status: 'MEMORY WIPING', y: 240, dotColor: '#ef4444' });
  }
});

// s018 (44.20 -> 46.15s): "and organ failure begins." -> Anatomical X-Ray Silhouette
registerShot('s018', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.75 });
    xrayFrame(g, lt, { title: 'BIO-SCAN · SYSTEM', rightLabel: 'FAILURE', color: '#ef4444' }, gg => {
      layer(gg, cam, 1.0, sgg => {
        // Stylized anatomical outline + failing glowing organs (Brain, Heart, Lungs)
        const cx = E.W / 2, cy = 890;
        drawFigure(sgg, { x: cx, y: cy + 370, s: 3.05, pose: POSES.stand, expr: 'terrified', ink: 'rgba(126,232,255,0.22)', rim: { color: '#7ee8ff' }, shadow: false });
        const organs = [
          { x: cx + 8,  y: cy - 255, r: 40, at: 0.15, lbl: 'BRAIN' },
          { x: cx + 20, y: cy - 90,  r: 32, at: 0.55, lbl: 'HEART' },
          { x: cx - 8,  y: cy + 5,   r: 36, at: 0.95, lbl: 'ORGANS' }
        ];
        for (const o of organs) {
          const fail = prog(lt, o.at, o.at + 0.35);
          const col = fail > 0.3 ? '#ef4444' : '#7ee8ff';
          glow(sgg, o.x, o.y, o.r * 2.5, col, 0.55);
          circle(sgg, o.x, o.y, o.r, col);
        }
      });
    });
    text(g, 'ORGAN FAILURE', E.W / 2, 1520, { size: 34, font: FONTS.ui, weight: 900, color: '#ef4444', spacing: 3 });
  }
});

// s019 (46.15 -> 47.60s): "You don't just get tired." -> Spotlight Kneel
registerShot('s019', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    g.fillStyle = '#04060d'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const FY = E.H * 0.78;
      lightCone(gg, E.W / 2, 120, { angle: Math.PI / 2, spread: 0.45, len: 1450, color: '#a9b8ff', a: 0.25 });
      const pose = posesAt(lt, [[0, 'sad'], [0.45, 'kneel']], 0.55);
      drawFigure(gg, {
        x: E.W / 2, y: FY, s: 2.2, facing: 1, pose, expr: 'sad', blink: blinkAt(lt),
        outfit: HERO, rim: { dir: [0, -1], color: '#a9b8ff' }
      });
    });
  }
});

// s020 (47.60 -> 50.35s): "Your nervous system simply shuts off." -> Overhead Top-Down Collapse + Power-Off Line
registerShot('s020', {
  draw(g, lt, info) {
    const shutAt = Math.max(0.8, (wordTime('shuts', 47.5) ?? 48.94) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.7 });
    g.fillStyle = '#060811'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 960;
      drawFigureTopDown(gg, { x: cx, y: cy, s: 2.3, rot: -0.25, outfit: HERO, expr: lt >= shutAt ? 'sleepy' : 'sad', rim: { color: '#7ee8ff' } });
      // Glowing nervous spine power draining downward -> blackout on shutAt
      const pwr = clamp(1 - prog(lt, shutAt - 0.5, shutAt + 0.25));
      if (pwr > 0) {
        glow(gg, cx, cy - 40, 260 * pwr, '#7ee8ff', 0.35 * pwr);
        seg(gg, [[cx, cy - 110], [cx, cy - 110 + 180 * pwr]], 8, '#7ee8ff');
      }
    });
    if (lt >= shutAt + 0.15) {
      const k = ease.power4Out(prog(lt, shutAt + 0.15, shutAt + 0.45));
      g.fillStyle = '#020307'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      if (k < 0.95) {
        const w = lerp(E.W, 12, k);
        seg(g, [[E.W / 2 - w / 2, E.H / 2], [E.W / 2 + w / 2, E.H / 2]], lerp(8, 2, k), '#fff');
      }
    }
  }
});
