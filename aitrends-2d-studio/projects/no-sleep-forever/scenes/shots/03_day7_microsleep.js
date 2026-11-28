// scenes/shots/03_day7_microsleep.js — s011..s015: Day 7 Cortisol 4x, 188 BPM ECG, Immune Fracture, 5s Micro-Sleep, Wide-Open Blackout
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { hudHeader, thermometerCompare, ecgMonitor, xrayFrame, hologramBox } from '/engine/ui2d.js';
import { crtScanlines } from '/engine/fx2d.js';
import { HERO } from '../cast.js';

// s011 (27.15 -> 30.20s): "By Day Seven, stress hormones surge." -> 4x Cortisol Surge Comparison
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = '#090c18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      thermometerCompare(gg, lt, {
        left: { label: 'RESTED', val: '100% CORTISOL', ratio: 0.24, color: '#7ee8ff' },
        right: { label: 'DAY 7', val: '400% CORTISOL', ratio: 0.96, color: '#ef4444' },
        badgeText: '4x', badgeSub: 'STRESS', y: 980, start: 0.25
      });
    });
    const pop = anticipationPop(lt, 0.2, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 270); g.scale(pop, pop);
      text(g, 'DAY 7', 0, 0, { size: 92, color: '#ff8a5c', glow: 28, glowColor: 'rgba(255,138,92,0.65)', spacing: 3 });
      g.restore();
    }
  }
});

// s012 (30.20 -> 32.15s): "Your heart races uncontrollably," -> Macro Tachycardia ECG
registerShot('s012', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { at: 0.35, amt: 0.7 });
    g.fillStyle = '#0b0812'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const bpm = Math.round(lerp(135, 192, prog(lt, 0, info.dur)));
      ecgMonitor(gg, lt * 1.4, { x: 110, y: 660, w: 860, h: 520, bpm, color: '#ef4444', label: 'TACHYCARDIA' });
      // Red danger vignette pulse on heartbeats
      const p = 0.5 + 0.5 * Math.sin(lt * 19);
      glow(gg, E.W / 2, 920, 560, '#ef4444', 0.14 * p);
    });
    hudHeader(g, lt, { title: 'CARDIAC STRESS', status: 'DANGER ZONE', y: 240, dotColor: '#ef4444' });
  }
});

// s013 (32.15 -> 33.90s): "your immune system collapses," -> X-Ray Hexagonal Shield Fracture
registerShot('s013', {
  draw(g, lt, info) {
    const colAt = Math.max(0.4, (wordTime('collapses', 32.0) ?? 32.94) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: colAt, amt: 0.95 });
    xrayFrame(g, lt, { title: 'IMMUNE SHIELD', rightLabel: lt >= colAt ? 'BREACHED' : 'FAILING', color: '#7ee8ff' }, gg => {
      layer(gg, cam, 1.0, sgg => {
        const cx = E.W / 2, cy = 940, R = 280;
        const frac = ease.power4Out(prog(lt, colAt - 0.15, colAt + 0.45));
        // Hexagon Shield Perimeter shattering outward
        for (let i = 0; i < 6; i++) {
          const a0 = (i * Math.PI) / 3, a1 = ((i + 1) * Math.PI) / 3, mid = (a0 + a1) / 2;
          const drift = frac * 110;
          const ox = Math.cos(mid) * drift, oy = Math.sin(mid) * drift;
          seg(sgg, [[cx + ox + Math.cos(a0) * R, cy + oy + Math.sin(a0) * R], [cx + ox + Math.cos(a1) * R, cy + oy + Math.sin(a1) * R]], 8, frac > 0.3 ? '#ef4444' : '#7ee8ff');
        }
        // Central cell + invading red pathogen spikes
        circle(sgg, cx, cy, 85, 'rgba(126,232,255,0.22)');
        ring(sgg, cx, cy, 85, 5, '#7ee8ff');
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + 0.2;
          const dist = lerp(420, 125, ease.power2In(prog(lt, 0.2, colAt + 0.35)));
          circle(sgg, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 18, '#ef4444');
        }
      });
    });
    text(g, 'IMMUNE COLLAPSE', E.W / 2, 1460, { size: 32, font: FONTS.ui, weight: 900, color: '#ef4444', spacing: 3 });
  }
});

// s014 (33.90 -> 36.85s): "...brain starts forcing five-second micro-sleeps," -> Neural Power Brownout
registerShot('s014', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = '#070a14'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      hologramBox(gg, lt, { x: E.W / 2, y: 900, w: 720, h: 520, color: '#ff8a5c' }, (hg, x, y) => {
        const drop = ease.power4In(prog(lt, 0.8, 2.2));
        const pwr = Math.round(lerp(42, 0, drop));
        text(hg, 'CORTEX POWER', x, y - 130, { size: 24, font: FONTS.ui, weight: 900, color: '#cbd5e1', spacing: 3 });
        rr(hg, x - 260, y - 60, 520, 64, 16); hg.fillStyle = 'rgba(255,255,255,0.08)'; hg.fill();
        rr(hg, x - 252, y - 52, Math.max(24, 504 * (pwr / 100)), 48, 12); hg.fillStyle = pwr < 15 ? '#ef4444' : '#ffc66e'; hg.fill();
        text(hg, `${pwr}% · FORCED SLEEP`, x, y + 65, { size: 34, font: FONTS.ui, weight: 900, color: pwr < 15 ? '#ef4444' : '#ffc66e' });
        if (lt > 1.3 && Math.sin(lt * 38) > 0.2) crtScanlines(hg, x - 360, y - 260, 720, 520, 0.45, 8);
      });
    });
    hudHeader(g, lt, { title: 'BRAIN OVERRIDE', status: '5s MICRO-SLEEPS', y: 240, dotColor: '#ff8a5c' });
  }
});

// s015 (36.85 -> 39.65s): "...shutting down while your eyes are wide open." -> Haunting BigFace Blackout Curtain
registerShot('s015', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.9 });
    g.fillStyle = radGrad(g, E.W / 2, 920, 40, 760, ['#131b36', '#060914', '#020307']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 940, 290, {
        outfit: HERO, expr: 'terrified', blink: false, // Eyes stay WIDE OPEN!
        rimColor: '#a9b8ff', rim2: { color: '#ef4444' }
      });
    });
    // Brain blackout shutters closing from top/bottom while eyes remain open in center slit!
    const shut = ease.power2In(prog(lt, 0.3, info.dur - 0.2));
    const hCover = shut * 760;
    g.fillStyle = '#020307';
    g.fillRect(-E.W, 0, E.W * 3, hCover);
    g.fillRect(-E.W, E.H - hCover, E.W * 3, hCover + 100);
    hudHeader(g, lt, { title: 'CONSCIOUSNESS', status: 'OFFLINE', y: 240, dotColor: '#ef4444' });
  }
});
