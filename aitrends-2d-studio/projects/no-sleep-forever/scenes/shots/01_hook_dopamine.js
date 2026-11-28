// scenes/shots/01_hook_dopamine.js — s001..s006: Bedroom Jump, +3000 Hrs, Superpower Hologram, 24h Office, Brain Dopamine X-Ray, Focus BigFace
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, hologramBox, xrayFrame } from '/engine/ui2d.js';
import { bed, windowFrame, stars, moon, clock, officeScene, dust, sparkle, rings, godRays } from '/engine/fx2d.js';
import { HERO } from '../cast.js';

function drawBrainOutline(g, cx, cy, s = 1, col = '#7ee8ff') {
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.strokeStyle = col; g.lineWidth = 4; g.fillStyle = 'rgba(20, 48, 86, 0.45)';
  g.beginPath();
  g.moveTo(-20, 120);
  g.bezierCurveTo(-150, 110, -185, -30, -110, -110);
  g.bezierCurveTo(-50, -165, 65, -165, 125, -95);
  g.bezierCurveTo(185, -30, 165, 95, 45, 105);
  g.bezierCurveTo(25, 155, -20, 165, -20, 120);
  g.closePath(); g.fill(); g.stroke();
  // Sulci folds
  g.strokeStyle = 'rgba(126, 232, 255, 0.45)'; g.lineWidth = 2.5;
  g.beginPath(); g.arc(-45, -35, 42, 0.2, 2.8); g.stroke();
  g.beginPath(); g.arc(45, -45, 48, 0.5, 3.2); g.stroke();
  g.beginPath(); g.arc(10, 35, 38, 3.3, 6.0); g.stroke();
  g.restore();
}

// s001 (0.00 -> 2.10s): Bedroom at midnight — Hero leaps wide awake out of bed
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.9, focusY: 1180 });
    g.fillStyle = '#0c1124'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.5, gg => {
      const FY = E.H * 0.78;
      windowFrame(gg, { x: 110, y: 420, w: 420, h: 460, cols: 2, rows: 2, frame: '#080b18', bar: 10 }, (wg, x, y, w, h) => {
        wg.fillStyle = linGrad(wg, 0, y, 0, y + h, ['#070b1a', '#16244a']); wg.fillRect(x, y, w, h);
        stars(wg, lt, { count: 30, area: [x, y, w, h] });
        moon(wg, x + w * 0.72, y + h * 0.28, 36, '#e2ecff');
      });
      clock(gg, 820, 560, 74, lt * 12, { face: '#e2ecff', ink: '#0a0c16', red: '#ff8a5c' });
      gg.fillStyle = '#090d1c'; gg.fillRect(-E.W, FY, E.W * 3, E.H);
    });
    layer(g, cam, 1.0, gg => {
      const FY = E.H * 0.78;
      bed(gg, { x: 120, y: FY, w: 500, color: '#1e3a6e', frame: '#0a0f1f', pillow: '#cbd5e1' });
      const jump = ease.power4Out(prog(lt, 0.15, 1.1));
      const arcY = -Math.sin(jump * Math.PI) * 140;
      const hx = lerp(340, 760, jump);
      const pose = posesAt(lt, [[0.15, 'jump'], [0.9, 'ready']], 0.25);
      drawFigure(gg, {
        x: hx, y: FY + arcY, s: 2.05, facing: 1, pose, expr: 'determined', blink: blinkAt(lt),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#a9b8ff' }, rim2: { dir: [0.8, -0.2], color: '#ffc66e' }
      });
      dust(gg, lt, { count: 24, color: '#a9b8ff', a: 0.3 });
    });
    hudHeader(g, lt, { title: 'SLEEP DISABLED', status: '00:00', y: 240, dotColor: '#ffc66e' });
  }
});

// s002 (2.10 -> 5.30s): "+3,000 EXTRA HOURS / YEAR" orbital counter
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 920, 60, 880, ['#132145', '#080e20', '#04060e']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.4, gg => stars(gg, lt, { count: 120, area: [0, 0, E.W, E.H] }));
    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 940;
      const hrsAt = Math.max(0.2, (wordTime('three', 2.0) ?? 2.54) - info.shot.start);
      const p = ease.expoOut(prog(lt, hrsAt - 0.2, hrsAt + 1.4));
      const val = Math.round(3000 * p);
      glow(gg, cx, cy, 440, '#60a5fa', 0.25);
      ring(gg, cx, cy, 330, 3, 'rgba(148,180,255,0.18)');
      ring(gg, cx, cy, 260, 2, 'rgba(148,180,255,0.1)');
      // Fast spinning clock arc
      gg.strokeStyle = '#ffc66e'; gg.lineWidth = 14; gg.lineCap = 'round';
      gg.beginPath(); gg.arc(cx, cy, 330, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.04, p)); gg.stroke();
      text(gg, `+${val.toLocaleString()}`, cx, cy - 18, { size: 138, color: '#ffc66e', glow: 28, glowColor: 'rgba(255,198,110,0.65)' });
      text(gg, 'EXTRA HOURS / YEAR', cx, cy + 88, { size: 26, font: FONTS.ui, weight: 900, color: '#e2ecff', spacing: 4 });
    });
    const w = waterfall(lt, 0, 0.25);
    if (w.alpha > 0) text(g, 'TIME UNLOCKED', E.W / 2, 240 + w.y, { size: 22, font: FONTS.ui, weight: 900, color: '#7ee8ff', alpha: w.alpha, spacing: 4 });
  }
});

// s003 (5.30 -> 7.60s): "At first, it feels like a superpower." -> Hologram Hero Aura
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = '#070b18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      hologramBox(gg, lt, { x: E.W / 2, y: 940, w: 680, h: 660, color: '#7ee8ff' }, (hg, x, y) => {
        rings(hg, x, y + 20, lt, { count: 3, r0: 60, r1: 280, color: '#ffc66e', a: 0.45, speed: 1.1, w: 4 });
        drawFigure(hg, {
          x, y: y + 185 - Math.sin(lt * 3) * 14, s: 1.8, pose: POSES.cheer, expr: 'joy', blink: blinkAt(lt),
          outfit: HERO, rim: { color: '#ffc66e' }, rim2: { color: '#7ee8ff' }, shadow: false
        });
        sparkle(hg, x - 140, y - 100, 26, '#ffc66e', 0.85);
        sparkle(hg, x + 150, y - 60, 22, '#7ee8ff', 0.85);
      });
    });
    hudHeader(g, lt, { title: 'FIRST IMPRESSION', status: 'SUPERPOWER', y: 240, dotColor: '#ffc66e' });
  }
});

// s004 (7.60 -> 9.60s): "Twenty-four hours in," -> Office late-night productivity spin
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.7 });
    layer(g, cam, 0.5, gg => officeScene(gg, lt, { godRay: true, lamp: true }));
    layer(g, cam, 1.0, gg => {
      const FY = E.H * 0.82;
      drawFigure(gg, {
        x: 560, y: FY, s: 2.05, facing: 1, pose: breathe(POSES.talk, lt * 1.8, 1.2),
        expr: 'determined', blink: blinkAt(lt), outfit: HERO,
        rim: { dir: [-0.8, -0.4], color: '#a9b8ff' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      });
    });
    hudHeader(g, lt, { title: 'ELAPSED TIME', status: '24 HOURS', x: 760, y: 240, dotColor: '#7ee8ff' });
  }
});

// s005 (9.60 -> 12.40s): "...your brain floods with dopamine to fight exhaustion." -> X-Ray Neural Surge
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    xrayFrame(g, lt, { title: 'NEURAL SCAN · C1', rightLabel: 'DOPAMINE', color: '#7ee8ff' }, gg => {
      layer(gg, cam, 1.0, bgg => {
        const cx = E.W / 2, cy = 940;
        const floodAt = Math.max(0.2, (wordTime('dopamine', 9.0) ?? 10.62) - info.shot.start);
        const surge = ease.expoOut(prog(lt, floodAt - 0.4, floodAt + 1.0));
        glow(bgg, cx, cy, 380, '#ffc66e', 0.15 + 0.4 * surge);
        drawBrainOutline(bgg, cx, cy, 2.0, surge > 0.3 ? '#ffc66e' : '#7ee8ff');
        // Synaptic nodes firing across lobes
        const r = rng(19);
        for (let i = 0; i < 18; i++) {
          const nx = cx + (r() - 0.5) * 380, ny = cy + (r() - 0.5) * 260;
          const on = prog(lt, (i / 18) * 1.4, (i / 18) * 1.4 + 0.35);
          if (on > 0) {
            circle(bgg, nx, ny, 8 * on, '#ffc66e');
            glow(bgg, nx, ny, 38 * on, '#ffc66e', 0.65);
          }
        }
        rings(bgg, cx, cy - 20, lt, { count: 3, r0: 40, r1: 320, color: '#ffc66e', a: 0.45 * surge, speed: 1.2, w: 4 });
      });
    });
    text(g, 'DOPAMINE FLOOD', E.W / 2, 1460, { size: 32, font: FONTS.ui, weight: 900, color: '#ffc66e', glow: 14, glowColor: 'rgba(255,198,110,0.5)', spacing: 3 });
  }
});

// s006 (12.40 -> 15.80s): "Your focus sharpens, and you feel unstoppable." -> Hyper-Focus Reticle BigFace
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 920, 40, 820, ['#16264f', '#0a1026', '#04060f']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.5, gg => dust(gg, lt, { count: 40, color: '#7ee8ff', a: 0.5 }));
    layer(g, cam, 1.0, gg => {
      const sharpAt = Math.max(0.15, (wordTime('sharpens', 12.0) ?? 12.94) - info.shot.start);
      const p = ease.power4Out(prog(lt, sharpAt - 0.2, sharpAt + 0.5));
      bigFace(gg, E.W / 2, 940, 275, {
        outfit: HERO, expr: 'determined', blink: blinkAt(lt),
        rimColor: '#ffc66e', rim2: { color: '#7ee8ff' }
      });
      // Precision focus reticles locking around eyes
      const rrRad = lerp(220, 74, p);
      for (const dx of [-94, 94]) {
        ring(gg, E.W / 2 + dx, 895, rrRad, 3, `rgba(126, 232, 255, ${0.8 * p})`);
      }
      ring(gg, E.W / 2, 940, lerp(440, 340, p), 2, 'rgba(255, 198, 110, 0.45)');
    });
    hudHeader(g, lt, { title: 'ADRENALINE PEAK', status: 'UNSTOPPABLE', y: 240, dotColor: '#7ee8ff' });
  }
});
