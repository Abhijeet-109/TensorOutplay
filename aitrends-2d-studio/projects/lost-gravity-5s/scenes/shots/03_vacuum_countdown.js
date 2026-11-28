// scenes/shots/03_vacuum_countdown.js — s010..s014: Pressure Drop, ECG+Ebullism, Zero-G Freeze, BigFace, 3-2-1 Clock
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, ecgMonitor, readout } from '/engine/ui2d.js';
import { stars, snow, speedLines, dust } from '/engine/fx2d.js';
import { HERO } from '../cast.js';

// s010 (27.70 -> 30.50s): Pressure crashes 1013 hPa -> 0 hPa (Dial + Vertical Drop Meter)
registerShot('s010', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    g.fillStyle = '#070b14'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const drop = ease.expoOut(prog(lt, 0.15, 1.9));
      const hpa = Math.round(lerp(1013, 0, drop));
      const cx = E.W / 2, cy = 760, r = 240;
      glow(gg, cx, cy, 420, hpa < 150 ? '#ef4444' : '#38bdf8', 0.28);
      circle(gg, cx, cy, r, 'rgba(13, 22, 38, 0.94)');
      ring(gg, cx, cy, r, 5, '#334155');
      // Colored gauge arc
      const sweepAng = Math.PI * 1.45 * (1 - drop);
      gg.strokeStyle = hpa < 200 ? '#ef4444' : '#38bdf8'; gg.lineWidth = 18; gg.lineCap = 'round';
      gg.beginPath(); gg.arc(cx, cy, r - 28, Math.PI * 0.78, Math.PI * 0.78 + Math.max(0.05, sweepAng)); gg.stroke();
      // Needle
      const na = Math.PI * 0.78 + sweepAng;
      seg(gg, [[cx, cy], [cx + Math.cos(na) * (r - 58), cy + Math.sin(na) * (r - 58)]], 7, '#ffd47e');
      circle(gg, cx, cy, 16, '#ffd47e');
      // Inscribed safe pill below needle
      rr(gg, cx - 120, cy + 52, 240, 56, 14); gg.fillStyle = '#070b14'; gg.fill();
      gg.strokeStyle = hpa < 200 ? '#ef4444' : '#38bdf8'; gg.lineWidth = 3; gg.stroke();
      text(gg, `${hpa} hPa`, cx, cy + 80, { size: 34, font: FONTS.ui, weight: 900, color: hpa < 200 ? '#ef4444' : '#fff' });
      // Vacuum bar underneath
      const bx = 180, by = 1140, bw = 720;
      text(gg, 'SEA LEVEL: 1013 hPa', bx, by - 38, { size: 22, font: FONTS.ui, weight: 900, color: '#94a3b8', align: 'left', spacing: 2 });
      rr(gg, bx, by, bw, 28, 14); gg.fillStyle = 'rgba(255,255,255,0.08)'; gg.fill();
      rr(gg, bx, by, Math.max(28, bw * (1 - drop)), 28, 14); gg.fillStyle = hpa < 200 ? '#ef4444' : '#38bdf8'; gg.fill();
      if (hpa === 0) {
        const pop = anticipationPop(lt, 1.85, 0.25);
        if (pop > 0) {
          gg.save(); gg.translate(cx, by + 95); gg.scale(pop, pop);
          text(gg, 'ABSOLUTE VACUUM', 0, 0, { size: 38, color: '#ef4444', glow: 16, glowColor: 'rgba(239,68,68,0.6)', spacing: 3 });
          gg.restore();
        }
      }
    });
    hudHeader(g, lt, { title: 'BAROMETRIC PRESSURE', status: '0.00 hPa', y: 240, dotColor: '#ef4444' });
  }
});

// s011 (30.50 -> 34.50s): ECG Heartbeat Monitor + Boiling Bloodstream Macro (Ebullism)
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.65 });
    g.fillStyle = '#090d16'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      ecgMonitor(gg, lt, { x: 140, y: 360, w: 800, h: 400, bpm: 168, color: '#ef4444', label: 'VITALS · HYPOXIA' });
      // Macro Blood Vessel Cross-Section below ECG
      const vx = 140, vy = 900, vw = 800, vh = 320;
      rr(gg, vx, vy, vw, vh, 44); gg.fillStyle = '#3a0a12'; gg.fill();
      gg.strokeStyle = '#ef4444'; gg.lineWidth = 6; gg.stroke();
      gg.save(); gg.beginPath(); rr(gg, vx + 6, vy + 6, vw - 12, vh - 12, 38); gg.clip();
      gg.fillStyle = linGrad(gg, 0, vy, 0, vy + vh, ['#991b1b', '#5c0c14']); gg.fillRect(vx, vy, vw, vh);
      const boilAt = Math.max(0.5, (wordTime('boil', 30) ?? 33.4) - info.shot.start);
      const boilBoost = 1 + 1.8 * ease.power2Out(prog(lt, boilAt - 0.6, boilAt + 0.6));
      const r = rng(42);
      for (let i = 0; i < 34; i++) {
        const bx = vx + 40 + ((r() * (vw - 80) + lt * 140 * (0.6 + r())) % (vw - 80));
        const by = vy + vh - ((r() * vh + lt * 190 * boilBoost * (0.5 + r())) % vh);
        const rad = (7 + r() * 14) * (0.85 + 0.3 * boilBoost);
        circle(gg, bx, by, rad, 'rgba(255, 226, 200, 0.88)');
        ring(gg, bx, by, rad, 2.5, '#fca5a5');
      }
      gg.restore();
      text(gg, 'BLOOD OXYGEN BOILING (EBULLISM)', E.W / 2, vy + vh + 58, { size: 28, font: FONTS.ui, weight: 900, color: '#fca5a5', spacing: 2 });
    });
    hudHeader(g, lt, { title: 'BIOMETRIC TRAUMA', status: 'CRITICAL', y: 240, dotColor: '#ef4444' });
  }
});

// s012 (34.50 -> 37.96s): Tumbling through freezing chaos in zero-G space
registerShot('s012', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 0.9 });
    g.fillStyle = radGrad(g, E.W / 2, 900, 80, 960, ['#102542', '#070f1e', '#03060c']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.35, gg => stars(gg, lt, { count: 190, area: [0, 0, E.W, E.H] }));
    layer(g, cam, 0.75, gg => snow(gg, lt, { count: 110, color: '#bae6fd', speed: 95 }));
    layer(g, cam, 1.0, gg => {
      const mx = lerp(380, 620, ease.sine(prog(lt, 0, info.dur)));
      const my = lerp(820, 1020, ease.sine(prog(lt, 0, info.dur)));
      glow(gg, mx, my, 320, '#38bdf8', 0.25);
      drawFigure(gg, {
        x: mx, y: my, s: 2.3, rot: -0.4 + lt * 0.95,
        pose: POSES.fall, expr: 'scared', blink: blinkAt(lt),
        outfit: HERO, rim: { dir: [-0.8, -0.5], color: '#ffaa00' }, rim2: { dir: [0.9, 0.2], color: '#7ee8ff' }, shadow: false
      });
    });
    hudHeader(g, lt, { title: 'THERMAL FREEZE', status: '-65 °C', y: 240, dotColor: '#7ee8ff' });
  }
});

// s013 (37.96 -> 40.40s): Intense BigFace Climax ("completely unable to breathe")
registerShot('s013', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.9 });
    g.fillStyle = radGrad(g, E.W / 2, 920, 60, 760, ['#162642', '#080e1c', '#03050a']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.5, gg => dust(gg, lt, { count: 45, color: '#bae6fd', a: 0.45 }));
    layer(g, cam, 1.0, gg => {
      const tremor = lt > 0.8 ? Math.sin(lt * 48) * 3 : 0;
      bigFace(gg, E.W / 2 + tremor, 940, 295, {
        outfit: HERO, expr: lt > 1.0 ? 'terrified' : 'realization', blink: blinkAt(lt, 2.2, 0.12, 0.3),
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });
    });
    hudHeader(g, lt, { title: 'OXYGEN LEVEL', status: '0% O₂', y: 240, dotColor: '#ef4444' });
  }
});

// s014 (40.40 -> 44.50s): "Three... two... one. Five seconds are up." + dramatic stillness before climax
registerShot('s014', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    g.fillStyle = '#070a12'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const t3 = (wordTime('Three', 40) ?? 40.72) - info.shot.start;
    const t2 = (wordTime('two', 40) ?? 41.42) - info.shot.start;
    const t1 = (wordTime('one', 40) ?? 42.46) - info.shot.start;
    const tEnd = (wordTime('Five', 42) ?? 43.46) - info.shot.start;
    let label = '3', beatAt = t3, col = '#ffd47e';
    if (lt >= tEnd) { label = '0.00'; beatAt = tEnd; col = '#ef4444'; }
    else if (lt >= t1) { label = '1'; beatAt = t1; col = '#ff8844'; }
    else if (lt >= t2) { label = '2'; beatAt = t2; col = '#ffd47e'; }

    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 880;
      const pop = anticipationPop(lt, beatAt, 0.28);
      const frac = clamp(1 - lt / Math.max(0.1, tEnd));
      glow(gg, cx, cy, 420, col, 0.25);
      ring(gg, cx, cy, 320, 4, 'rgba(255,255,255,0.12)');
      ring(gg, cx, cy, 240, 3, 'rgba(255,255,255,0.08)');
      gg.strokeStyle = col; gg.lineWidth = 16; gg.lineCap = 'round';
      gg.beginPath(); gg.arc(cx, cy, 320, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.02, frac)); gg.stroke();
      gg.save(); gg.translate(cx, cy); gg.scale(Math.max(0.8, pop), Math.max(0.8, pop));
      text(gg, label, 0, 8, { size: label.length > 1 ? 150 : 220, color: col, glow: 34, glowColor: col });
      gg.restore();
    });
    hudHeader(g, lt, { title: 'ZERO-G TIMER', status: lt >= tEnd ? 'RESTORING' : 'ACTIVE', y: 240, dotColor: col });
  }
});
