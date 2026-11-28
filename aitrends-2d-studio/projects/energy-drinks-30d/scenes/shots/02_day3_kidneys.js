// scenes/shots/02_day3_kidneys.js — s008..s012: Day 3 Crash Graph, Blood Syrup Viscosity, Kidneys Burn Overtime, Constricted Arteries, 140+ BPM Heart
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, rng, text, FONTS } from '/engine/core.js';
import { hudHeader, xrayFrame, ecgMonitor, hologramBox } from '/engine/ui2d.js';
import { bioIcon, drawBloodVessel } from '../sets/_bio_props.js';

// s008 (15.90 -> 18.70s): "By day 3, the crash hits hard." — Trajectory Crash Curve + Opaque Label Chip
registerShot('s008', {
  draw(g, lt, info) {
    const crashAt = Math.max(0.4, (wordTime('crash', 15.8) ?? 17.24) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: crashAt, amt: 0.95 });
    g.fillStyle = '#0c0d1c'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      const gx = 130, gy = 560, gw = 820, gh = 680;
      for (let i = 0; i <= 4; i++) seg(gg, [[gx, gy + i * gh / 4], [gx + gw, gy + i * gh / 4]], 1.5, 'rgba(148,180,255,0.12)');
      const p = ease.power2In(prog(lt, 0.2, crashAt + 0.35));
      gg.strokeStyle = p > 0.5 ? '#ef4444' : '#84cc16';
      gg.lineWidth = 10; gg.lineCap = 'round';
      const curveY = u => u < 0.32 ? lerp(gy + gh * 0.28, gy + gh * 0.1, u / 0.32) : gy + gh * 0.1 + ((u - 0.32) / 0.68) ** 2.2 * (gh * 0.86);
      gg.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = (i / 80) * p, px = gx + u * gw, py = curveY(u);
        i ? gg.lineTo(px, py) : gg.moveTo(px, py);
      }
      gg.stroke();
      const hx = gx + p * gw, hy = curveY(p);
      glow(gg, hx, hy, 90, p > 0.5 ? '#ef4444' : '#84cc16', 0.75);
      circle(gg, hx, hy, 12, '#fff');
      // Opaque rounded chip strictly left of curve tip (zero cut-through)
      if (p > 0.7) {
        rr(gg, hx - 210, hy - 22, 168, 44, 10); gg.fillStyle = '#0f172a'; gg.fill();
        gg.strokeStyle = '#ef4444'; gg.lineWidth = 2; gg.stroke();
        text(gg, 'CRASH!', hx - 126, hy, { size: 26, font: FONTS.ui, weight: 900, color: '#ef4444' });
      }
    });
    const pop = anticipationPop(lt, 0.2, 0.28);
    if (pop > 0) {
      g.save(); g.translate(E.W / 2, 260); g.scale(pop, pop);
      text(g, 'DAY 3', 0, 0, { size: 96, color: '#ff8a5c', glow: 28, glowColor: 'rgba(255,138,92,0.65)', spacing: 3 });
      g.restore();
    }
  }
});

// s009 (18.70 -> 22.25s): "With zero pure water, your blood thickens like syrup." — Dual Viscosity Blood Scan
registerShot('s009', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75 });
    const thickAt = Math.max(0.5, (wordTime('thickens', 18.7) ?? 20.80) - info.shot.start);
    const visc = ease.power2Out(prog(lt, thickAt - 0.6, thickAt + 0.8));
    xrayFrame(g, lt, { title: 'HEMATOCRIT · VISCOSITY', rightLabel: visc > 0.5 ? 'SYRUP STATE' : 'THICKENING', color: '#ff8a5c' }, gg => {
      layer(gg, cam, 1.0, vgg => {
        drawBloodVessel(vgg, E.W / 2, 690, 820, 210, lt, {
          constriction: 0.05, viscosity: 0.0, speed: 1.5, seed: 41,
          label: 'HYDRATED PLASMA · NORMAL', labelCol: '#7ee8ff'
        });
        drawBloodVessel(vgg, E.W / 2, 1080, 820, 210, lt, {
          constriction: lerp(0.1, 0.25, visc), viscosity: lerp(0.35, 0.95, visc), speed: lerp(0.7, 0.16, visc), seed: 53,
          label: '0% WATER · THICK SLUDGE', labelCol: '#ef4444'
        });
        // Erythrocyte icon + viscosity metric cleanly in lower graphic zone
        bioIcon(vgg, 'blood-cells-outline', 250, 1370, 140, { color: '#ef4444', glowAmt: 14 });
        text(vgg, `VISCOSITY +${Math.round(lerp(18, 68, visc))}%`, 610, 1370, { size: 36, font: FONTS.ui, weight: 900, color: '#ff8a5c', spacing: 2 });
      });
    });
  }
});

// s010 (22.25 -> 25.60s): "Your kidneys burn overtime filtering acid and taurine," — Renal Anatomy & Nephron Overload
registerShot('s010', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    xrayFrame(g, lt, { title: 'RENAL FILTRATION', rightLabel: 'OVERLOAD', color: '#ff8a5c' }, gg => {
      layer(gg, cam, 1.0, rgg => {
        const cx = E.W / 2, cy = 830;
        glow(rgg, cx, cy, 360, '#f59e0b', 0.3);
        bioIcon(rgg, 'kidneys-outline', cx, cy, 460, { color: '#f59e0b', glowAmt: 24 });
        // Acid & taurine toxic filtrate droplets passing through left/right renal pelvis
        const r = rng(64);
        for (let i = 0; i < 16; i++) {
          const side = i % 2 ? 1 : -1;
          const ph = (lt * 1.1 + r()) % 1;
          const px = cx + side * lerp(155, 42, ph) + Math.sin(ph * 10 + i) * 14;
          const py = lerp(cy - 90, cy + 280, ph);
          circle(rgg, px, py, 9, i % 3 ? '#f59e0b' : '#84cc16');
          glow(rgg, px, py, 24, '#f59e0b', 0.4);
        }
        // Bottom filtrate strain meter
        const p = ease.power2Out(prog(lt, 0.2, 2.2));
        rr(rgg, 220, 1280, 640, 28, 14); rgg.fillStyle = 'rgba(255,255,255,0.08)'; rgg.fill();
        rr(rgg, 220, 1280, 640 * lerp(0.45, 0.96, p), 28, 14); rgg.fillStyle = '#f59e0b'; rgg.fill();
        text(rgg, 'ACID + TAURINE LOAD', cx, 1240, { size: 22, font: FONTS.ui, weight: 900, color: '#ffd47e', spacing: 2 });
      });
    });
  }
});

// s011 (25.60 -> 27.60s): "while constricted arteries" — Vasoconstriction Squeezing Lumen
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = '#0c0814'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const p = ease.power4Out(prog(lt, 0.15, 1.35));
    layer(g, cam, 1.0, gg => {
      drawBloodVessel(gg, E.W / 2, 940, 920, 380, lt, {
        constriction: lerp(0.15, 0.78, p),
        viscosity: 0.65,
        speed: 1.9,
        seed: 71
      });
      text(gg, 'VASOCONSTRICTION', E.W / 2, 640, { size: 24, font: FONTS.ui, weight: 900, color: '#ef4444', spacing: 2 });
      // Inward arterial squeeze arrows strictly outside the vessel exterior & below title
      const squeezeOffset = lerp(0, 26, p);
      for (const dx of [-280, 0, 280]) {
        const ax = E.W / 2 + dx;
        poly(gg, [[ax, 732 + squeezeOffset], [ax - 22, 690 + squeezeOffset], [ax + 22, 690 + squeezeOffset]], '#ff8a5c');
        poly(gg, [[ax, 1148 - squeezeOffset], [ax - 22, 1190 - squeezeOffset], [ax + 22, 1190 - squeezeOffset]], '#ff8a5c');
      }
    });
    hudHeader(g, lt, { title: 'ARTERIAL LUMEN', status: `-${Math.round(lerp(12, 54, p))}% WIDTH`, y: 240, dotColor: '#ef4444' });
  }
});

// s012 (27.60 -> 30.15s): "force your heart past 140 beats a minute." — Anatomical Heart + 145 BPM ECG
registerShot('s012', {
  draw(g, lt, info) {
    const hitAt = Math.max(0.2, (wordTime('140', 27.0) ?? 27.94) - info.shot.start);
    const cam = cameraRig(lt, info.dur, 'impact', { at: hitAt, amt: 0.65 });
    g.fillStyle = '#0c0812'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    const p = ease.power2Out(prog(lt, 0.1, hitAt + 0.7));
    const bpm = Math.round(lerp(118, 154, p));
    const beat = 1 + 0.08 * Math.max(0, Math.sin(lt * (bpm / 60) * Math.PI * 2)) ** 4;
    layer(g, cam, 1.0, gg => {
      // Anatomical Heart Organ above ECG monitor (strictly separated tiers!)
      glow(gg, E.W / 2, 650, 280, '#ef4444', 0.35);
      gg.save();
      gg.translate(E.W / 2, 650);
      gg.scale(beat, beat);
      bioIcon(gg, 'heart-organ-outline', 0, 0, 340, { color: '#ff5c5c', glowAmt: 22 });
      gg.restore();
      ecgMonitor(gg, lt * 1.25, { x: 110, y: 980, w: 860, h: 420, bpm, color: '#ef4444', label: 'CARDIAC OUTPUT' });
    });
    hudHeader(g, lt, { title: 'HEART RATE', status: `${bpm} BPM`, y: 240, dotColor: '#ef4444' });
  }
});
