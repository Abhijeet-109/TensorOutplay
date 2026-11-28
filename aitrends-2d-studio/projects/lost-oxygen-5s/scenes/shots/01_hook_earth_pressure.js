// scenes/shots/01_hook_earth_pressure.js — s001..s004: Bright Daytime Hook, Orbital Earth, X-Ray Lungs, Barometer Plunge
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, measure, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { drawRealisticLungs } from '/engine/longform.js';
import { hudHeader, readout } from '/engine/ui2d.js';
import { stars, dust, speedLines, fog, tree } from '/engine/fx2d.js';
import { drawSkyState, drawMicroCityscape, drawDetailedEarth, drawClockChip } from '../sets/world_oxygen.js';
import { HERO } from '../cast.js';

// s001 (0.00 -> 2.25s): "Wait! Don't hold your breath!" — Bright Sunny Daytime City Hook
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.95, focusY: 1120 });
    const GY = E.H * 0.76;
    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness: 0, gy: GY, sunX: 840, sunY: 360 }));
    layer(g, cam, 0.5, gg => {
      drawMicroCityscape(gg, lt, { gy: GY, blackness: 0 });
      tree(gg, 110, GY, 1.35, '#1e3a2f');
      tree(gg, 965, GY, 1.2, '#1e3a2f');
    });
    layer(g, cam, 1.0, gg => {
      // Sunlit green park ground + crisp concrete sidewalk
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#3f6236', '#253b22']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      gg.fillStyle = '#475569'; gg.fillRect(-E.W, GY, E.W * 3, 56);
      seg(gg, [[-E.W, GY + 56], [E.W * 2, GY + 56]], 4, '#64748b');

      // MC holds breath facing viewer (hands gripping throat/collar cleanly below face so nothing overlaps!)
      const breathT = wordTime('breath', 0) ?? 1.52;
      const crack = prog(info.globalT, breathT - 0.1, breathT + 0.35);
      const breathPose = { ...POSES.ready, hF: [18, -162], eF: [36, -142], hB: [-18, -162], eB: [-36, -142] };
      const pose = breathe(breathPose, lt, 0.45);
      drawFigure(gg, {
        x: E.W / 2, y: GY + 34, s: 2.35, facing: 1, pose, outfit: HERO,
        expr: crack > 0.2 ? 'shocked' : 'surprised', blink: blinkAt(lt, 2.2),
        talk: 0, look: [0, -0.1],
        rim: { color: crack > 0.2 ? '#ff5c5c' : '#ffaa00', dir: [0.6, -0.7] }
      });

      // Glowing Oxygen Ring pulsing cleanly around chest + O2 telemetry placed neatly in safe lower tier (Y = 1585)
      const rCol = crack > 0.2 ? '#ef4444' : '#38bdf8';
      const pulseR = 114 + 9 * Math.sin(lt * 8);
      glow(gg, E.W / 2, GY - 295, 165, rCol, 0.34);
      ring(gg, E.W / 2, GY - 295, pulseR, 7, alpha(rCol, 0.85));
      dust(gg, lt, { count: 28, color: '#fff8dc', a: 0.4 });
    });

    const breathT = wordTime('breath', 0) ?? 1.52;
    const crack = prog(info.globalT, breathT - 0.1, breathT + 0.35);
    const rCol = crack > 0.2 ? '#ff5c5c' : '#7ee8ff';
    const valStr = crack > 0.2 ? '0%' : '21%';
    const restStr = ` LEVEL : ${valStr}`;
    const wO = measure(g, 'O', 48, FONTS.title, 700), w2 = measure(g, '2', 30, FONTS.title, 700), wR = measure(g, restStr, 46, FONTS.title, 700);
    const sx = E.W / 2 - (wO + w2 + 8 + wR) / 2;
    text(g, 'O', sx, 1584, { size: 48, font: FONTS.title, weight: 700, color: rCol, align: 'left', stroke: 9, strokeColor: '#050810', glow: 18, glowColor: rCol });
    text(g, '2', sx + wO + 2, 1598, { size: 30, font: FONTS.title, weight: 700, color: rCol, align: 'left', stroke: 7, strokeColor: '#050810' });
    text(g, restStr, sx + wO + w2 + 8, 1584, { size: 46, font: FONTS.title, weight: 700, color: '#ffffff', align: 'left', stroke: 9, strokeColor: '#050810', glow: 16, glowColor: rCol });

    // High-contrast kinetic hook banner clear of top Shorts zone (Y = 230..310)
    const w0 = waterfall(lt, 0, 0.05), w1 = waterfall(lt, 1, 0.22);
    if (w0.alpha > 0) text(g, "DON'T HOLD", E.W / 2, 235 + w0.y, { size: 70, font: FONTS.title, weight: 700, color: '#f8fafc', stroke: 12, strokeColor: '#090d16', alpha: w0.alpha });
    if (w1.alpha > 0) text(g, 'YOUR BREATH!', E.W / 2, 318 + w1.y, { size: 78, font: FONTS.title, weight: 700, color: '#ffd026', stroke: 12, strokeColor: '#090d16', alpha: w1.alpha });
  }
});

// s002 (2.25 -> 5.30s): "If Earth lost oxygen for five seconds," — Orbital Earth stripping O2 shell
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = '#030610'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.25, gg => stars(gg, lt, { seed: 9, count: 220, area: [0, 0, E.W, E.H] }));
    layer(g, cam, 1.0, gg => {
      const peel = ease.power2Out(prog(lt, 0.45, info.dur - 0.15));
      drawDetailedEarth(gg, E.W / 2, 960, 325, lt, { peelAmt: peel });
      speedLines(gg, lt, { cx: E.W / 2, cy: 960, count: 38, color: '#7ee8ff', a: 0.18 * peel, inner: 380 });
    });
    const o2Pct = lerp(21.0, 0.0, ease.expoOut(prog(lt, 0.65, 2.3))).toFixed(1);
    hudHeader(g, lt, { title: 'EARTH ATMOSPHERE · 5s', status: `OXYGEN: ${o2Pct}%`, y: 245, dotColor: +o2Pct < 2 ? '#ef4444' : '#38bdf8' });
    const w = waterfall(lt, 0, 0.5);
    if (w.alpha > 0) text(g, 'ATMOSPHERIC COLLAPSE', E.W / 2, 1520 + w.y, { size: 32, font: FONTS.ui, weight: 900, color: '#94a3b8', alpha: w.alpha, spacing: 3 });
  }
});

// s003 (5.30 -> 7.72s): "suffocating isn't even what kills you." — Vitruvian X-Ray Silhouette + Realistic Lungs
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = '#070c18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.3, gg => {
      gg.strokeStyle = 'rgba(126, 232, 255, 0.06)'; gg.lineWidth = 1.5;
      for (let x = 0; x <= E.W; x += 60) { gg.beginPath(); gg.moveTo(x, 0); gg.lineTo(x, E.H); gg.stroke(); }
      for (let y = 0; y <= E.H; y += 60) { gg.beginPath(); gg.moveTo(0, y); gg.lineTo(E.W, y); gg.stroke(); }
    });
    layer(g, cam, 1.0, gg => {
      // Locked 8-head X-Ray anatomy + breathing alveoli/capillary blood cells flowing inside ribcage
      drawHumanAnatomyLayer(gg, 'xray', E.W / 2, 930, 1.32, lt, { accent: '#38bdf8', showPin: false });
      drawRealisticLungs(gg, lt, { x: E.W / 2, y: 660, s: 0.44, rate: 1.15, accent: '#7ee8ff', inflamed: 0 });
      // Capillary loop + single-file biconcave Red Blood Cells subtly pulsing bright oxygenated -> dark
      const oxShift = prog(lt, 0.3, info.dur);
      const rbcCol = lerp(0, 1, oxShift) > 0.5 ? '#dc2626' : '#ef4444';
      gg.strokeStyle = 'rgba(248, 113, 113, 0.38)'; gg.lineWidth = 5;
      gg.beginPath(); gg.moveTo(468, 700); gg.bezierCurveTo(492, 650, 588, 650, 612, 700); gg.stroke();
      for (let b = 0; b < 5; b++) {
        const u = ((lt * 0.45 + b * 0.2) % 1), bx = lerp(472, 608, u), by = 700 - Math.sin(u * Math.PI) * 38;
        gg.fillStyle = rbcCol; gg.beginPath(); gg.ellipse(bx, by, 5.2, 3.2, 0, 0, Math.PI * 2); gg.fill();
        circle(gg, bx, by, 1.6, '#7f1d1d'); // biconcave center dimple
      }
    });

    const killT = (wordTime('kills', 5.0) ?? 6.76) - info.shot.start;
    const hitP = anticipationPop(lt, Math.max(0.4, killT - 0.5), 0.32);
    // Fixed per FACTS.md: zero confusing "~15 SECONDS LEFT" inside a "5 Seconds" Short!
    hudHeader(g, lt, { title: 'LUNG OXYGEN RESERVE', status: 'SAFE PAST 5 SEC', y: 235, dotColor: '#4ade80' });
    if (hitP > 0) {
      g.save(); g.translate(E.W / 2, 1590); g.scale(hitP, hitP);
      rr(g, -330, -48, 660, 96, 18); g.fillStyle = 'rgba(239, 68, 68, 0.2)'; g.fill();
      g.strokeStyle = '#ef4444'; g.lineWidth = 3; g.stroke();
      text(g, 'NOT SUFFOCATION', 0, 2, { size: 42, font: FONTS.title, weight: 700, color: '#fca5a5', glow: 14, glowColor: '#ef4444' });
      g.restore();
    }
  }
});

// s004 (7.72 -> 10.95s): "At second one, air pressure plunges 21%," — ISA-Accurate 80.1 kPa (-21% / ~1,950m) + Inertia Gauge Needle
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.75 });
    const GY = E.H * 0.78;
    layer(g, cam, 0.25, gg => drawSkyState(gg, lt, { blackness: 0.18, gy: GY, sunX: 830, sunY: 360 }));
    layer(g, cam, 0.55, gg => drawMicroCityscape(gg, lt, { gy: GY, blackness: 0.18 }));
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = '#0f172a'; gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      const r = rng(44);
      const dropP = ease.power3In(prog(lt, 0.35, 2.3));
      for (let i = 0; i < 42; i++) {
        const mx = 110 + r() * 860, my = lerp(1380 - r() * 480, 320 - r() * 200, dropP);
        circle(gg, mx, my, 5 + r() * 7, alpha('#bae6fd', (1 - dropP * 0.6) * 0.7));
      }

      // Pressure panel with real ISA settlement (`101.3 -> 80.1 kPa`, `-21%`, `~1,950m`) + Inertia Barometer Needle
      const cx = E.W / 2, cy = 875;
      rr(gg, cx - 340, cy - 340, 680, 680, 28);
      gg.fillStyle = 'rgba(8, 13, 24, 0.90)'; gg.fill();
      gg.strokeStyle = 'rgba(248, 113, 113, 0.45)'; gg.lineWidth = 3; gg.stroke();

      // Analog pressure arc gauge w/ damped spring needle overshoot
      const settle = spring(Math.max(0, lt - 0.35), { stiffness: 120, damping: 14 });
      const kpa = lerp(101.3, 80.1, clamp(settle, 0, 1.05));
      const dropPct = Math.round(lerp(0, -21, clamp(settle, 0, 1.05)));
      const needleAng = lerp(-Math.PI * 0.18, -Math.PI * 0.82, clamp(settle, 0, 1.06));
      gg.strokeStyle = 'rgba(148,163,184,0.28)'; gg.lineWidth = 10; gg.lineCap = 'round';
      gg.beginPath(); gg.arc(cx, cy - 175, 115, Math.PI * 1.15, Math.PI * 1.85); gg.stroke();
      gg.strokeStyle = '#ef4444'; gg.beginPath(); gg.arc(cx, cy - 175, 115, Math.PI * 1.15, lerp(Math.PI * 1.85, Math.PI * 1.25, clamp(settle, 0, 1))); gg.stroke();
      seg(gg, [[cx, cy - 175], [cx + Math.cos(needleAng) * 95, cy - 175 + Math.sin(needleAng) * 95]], 5, '#ffd026');
      circle(gg, cx, cy - 175, 9, '#f8fafc');

      text(gg, 'ATMOSPHERIC PRESSURE', cx, cy - 295, { size: 28, font: FONTS.ui, weight: 900, color: '#94a3b8', spacing: 2.5 });
      text(gg, `${kpa.toFixed(1)} kPa`, cx, cy - 75, { size: 84, font: FONTS.title, weight: 700, color: dropPct <= -18 ? '#ef4444' : '#7ee8ff', glow: 22, glowColor: '#ef4444' });

      rr(gg, cx - 260, cy + 5, 520, 40, 14); gg.fillStyle = 'rgba(255,255,255,0.08)'; gg.fill();
      const barFrac = lerp(1.0, 0.79, clamp(settle, 0, 1));
      rr(gg, cx - 260, cy + 5, 520 * barFrac, 40, 14); gg.fillStyle = barFrac < 0.85 ? '#ef4444' : '#38bdf8'; gg.fill();

      text(gg, `${dropPct}% INSTANT DROP`, cx, cy + 115, { size: 46, font: FONTS.title, weight: 700, color: '#ffd026' });
      text(gg, 'EQUIVALENT TO ~1,950m ALTITUDE', cx, cy + 205, { size: 30, font: FONTS.ui, weight: 900, color: '#e2e8f0', spacing: 1.5 });
    });

    drawClockChip(g, lt, { sec: '00:01', label: 'SECOND ONE', color: '#ef4444', y: 225 });
  }
});
