// scenes/shots/01_hook_pressure_slam.js — s001..s005: Pre-Sneeze Nose Pinch, X-Ray Lungs 30 MPH, Sagittal Clamp, 24x Spike, Rebound Slam
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { drawRealisticLungs } from '/engine/longform.js';
import { hudHeader } from '/engine/ui2d.js';
import { dust, godRays, sun, speedLines, fog, windowFrame, tree } from '/engine/fx2d.js';
import { drawClinicalBackdrop, drawSagittalAirway } from '../sets/anatomy_sneeze.js';
import { HERO } from '../cast.js';

// s001 (0.00 -> 3.06s): "Wait! Never pinch your nose to hold in a sneeze."
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.9, focusY: 1050 });
    const GY = E.H * 0.77;
    const pinchT = (wordTime('pinch', 0) ?? 1.10) - info.shot.start;
    const clamped = prog(lt, pinchT - 0.1, pinchT + 0.35);

    layer(g, cam, 0.25, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, GY, ['#162442', '#1f335c', '#294473']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      // Warm sunlit tall architectural window framed cleanly below top header safe zone
      windowFrame(gg, { x: 140, y: 390, w: 800, h: 740, cols: 2, rows: 2, frame: '#0b1224', bar: 12 }, (wg, x, y, w, h) => {
        wg.fillStyle = linGrad(wg, 0, y, 0, y + h, ['#2563eb', '#60a5fa', '#bae6fd']);
        wg.fillRect(x, y, w, h);
        sun(wg, x + w * 0.78, y + h * 0.22, 46, '#fff8e1', '#ffd078', 3.2);
        tree(wg, x + w * 0.2, y + h, 1.35, '#1e3a2f');
        tree(wg, x + w * 0.85, y + h, 1.2, '#1e3a2f');
      });
      godRays(gg, 760, 520, { count: 5, color: '#fff3c4', a: 0.12, len: 980 });
    });

    layer(g, cam, 1.0, gg => {
      // Grounded wood floor + baseboard
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#1f2937', '#0f172a']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 5, '#334155');

      // Animated swirling pollen/dust allergen motes spiraling straight into HERO nose before pinch!
      const rM = rng(77);
      for (let m = 0; m < 18; m++) {
        const u = (lt * 0.75 + rM()) % 1;
        const angle = rM() * Math.PI * 2 + lt * 2.5;
        const dist = lerp(260, 12, u) * (1 - clamped * 0.8);
        const mx = 540 + Math.cos(angle) * dist, my = GY - 395 + Math.sin(angle) * dist * 0.6;
        circle(gg, mx, my, 3.5 + rM() * 2.5, alpha('#fde047', (1 - clamped) * (0.4 + 0.5 * u)));
      }

      // HERO in strict local IK coords: front hand snaps cleanly forward in front of face to pinch nose bridge!
      const prePose = breathe({ ...POSES.ready, hF: [36, -138], eF: [42, -132], hB: [-28, -94], eB: [-26, -136] }, lt, 0.5);
      const pinchPose = { ...POSES.ready, hF: [24, -206], eF: [52, -168], hB: [-28, -94], eB: [-26, -136] };
      const pMix = clamped > 0.05 ? ease.power4Out(clamped) : 0;
      const pose = { ...prePose };
      for (const k of ['hF', 'eF', 'hB', 'eB']) {
        pose[k] = [lerp(prePose[k][0], pinchPose[k][0], pMix), lerp(prePose[k][1], pinchPose[k][1], pMix)];
      }
      drawFigure(gg, {
        x: E.W / 2 - 15, y: GY + 24, s: 2.38, facing: 1, pose, outfit: HERO,
        expr: pMix > 0.4 ? 'panic' : 'surprised', blink: blinkAt(lt, 2.5),
        look: [0.25, -0.05],
        rim: { color: pMix > 0.4 ? '#ff5c5c' : '#ffaa00', dir: [0.6, -0.7] }
      });

      if (pMix > 0.4) {
        const pulseR = 54 + 8 * Math.sin(lt * 16);
        glow(gg, E.W / 2 + 42, GY - 425, 110, '#ef4444', 0.32 * pMix);
        ring(gg, E.W / 2 + 42, GY - 425, pulseR, 4.5, alpha('#ff4757', 0.88 * pMix));
      }
      dust(gg, lt, { count: 24, color: '#fef08a', a: 0.35 });
    });

    const w0 = waterfall(lt, 0, 0.05), w1 = waterfall(lt, 1, 0.22);
    if (w0.alpha > 0) text(g, 'NEVER PINCH', E.W / 2, 232 + w0.y, { size: 68, font: FONTS.title, weight: 700, color: '#f8fafc', stroke: 12, strokeColor: '#060a14', alpha: w0.alpha });
    if (w1.alpha > 0) text(g, 'TO HOLD A SNEEZE!', E.W / 2, 314 + w1.y, { size: 66, font: FONTS.title, weight: 700, color: '#ffd026', stroke: 12, strokeColor: '#060a14', alpha: w1.alpha });
  }
});

// s002 (3.06 -> 6.80s): "Your lungs blast trapped air out at up to 30 miles per hour."
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    const speedT = (wordTime('30', 3.0) ?? 5.38) - info.shot.start;
    const blastP = ease.expoOut(prog(lt, 0.35, 2.2));
    const popSpeed = anticipationPop(lt, Math.max(0.5, speedT - 0.35), 0.32);

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#38bdf8'));
    layer(g, cam, 1.0, gg => {
      // 8-Head Vitruvian X-Ray Thorax + Lungs + High-Velocity 30 MPH Airway Plume
      drawHumanAnatomyLayer(gg, 'xray', E.W / 2, 950, 1.38, lt, { accent: '#38bdf8', showPin: false });
      drawRealisticLungs(gg, lt, { x: E.W / 2, y: 695, s: 0.65, rate: 2.1, accent: '#7ee8ff', inflamed: blastP * 0.35 });

      // Diaphragm upward expulsion arcs + turbulent tracheal jet droplets
      for (let i = 0; i < 16; i++) {
        const u = (lt * 2.1 + i * 0.0625) % 1;
        const jx = E.W / 2 + Math.sin(u * 14 + i) * lerp(48, 8, u);
        const jy = lerp(745, 420, u);
        circle(gg, jx, jy, 4.5 + (1 - u) * 3, alpha('#7ee8ff', 0.88 * (1 - u * 0.3)));
        if (i % 3 === 0) seg(gg, [[jx, jy], [jx, jy + 26]], 2.5, alpha('#bae6fd', 0.6));
      }
      speedLines(gg, lt, { cx: E.W / 2, cy: 520, count: 28, color: '#7ee8ff', a: 0.16 * blastP, inner: 240 });
    });

    hudHeader(g, lt, { title: 'RESPIRATORY EXPULSION', status: `${Math.round(lerp(6, 30, blastP))} MPH JET`, y: 240, dotColor: '#38bdf8' });
    if (popSpeed > 0) {
      g.save(); g.translate(E.W / 2, 1580); g.scale(popSpeed, popSpeed);
      rr(g, -305, -46, 610, 92, 18); g.fillStyle = 'rgba(14, 165, 233, 0.22)'; g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
      text(g, '~13.4 m/s AIRFLOW BLAST', 0, 2, { size: 36, font: FONTS.title, weight: 700, color: '#bae6fd', glow: 14, glowColor: '#38bdf8' });
      g.restore();
    }
  }
});

// s003 (6.80 -> 8.45s): "Clamp your mouth and nose shut,"
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.65 });
    const shutT = (wordTime('shut', 6.8) ?? 7.92) - info.shot.start;
    const clampAmt = ease.power4Out(prog(lt, 0.12, Math.max(0.65, shutT)));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#f59e0b'));
    layer(g, cam, 1.0, gg => {
      drawSagittalAirway(gg, 575, 920, 1.72, lt, { clampAmt, pressureP: clampAmt * 0.45, reboundP: clampAmt * 0.25, showClampFingers: true });
    });

    hudHeader(g, lt, { title: 'EXIT PATHWAYS SEALED', status: clampAmt > 0.55 ? 'NOSE + MOUTH LOCKED' : 'CLOSING AIRWAY', y: 240, dotColor: clampAmt > 0.55 ? '#ef4444' : '#ffd026' });
  }
});

// s004 (8.45 -> 11.68s): "and internal airway pressure spikes 24 times higher."
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    const s24 = (wordTime('24', 8.5) ?? 10.08) - info.shot.start;
    const sp = spring(Math.max(0, lt - 0.25), { stiffness: 135, damping: 13 });
    const mult = lerp(1, 24, clamp(sp, 0, 1.04));
    const kpa = lerp(1.5, 36.0, clamp(sp, 0, 1.04));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ef4444'));
    layer(g, cam, 1.0, gg => {
      drawSagittalAirway(gg, 610, 815, 1.65, lt, { clampAmt: 1, pressureP: clamp(sp), reboundP: 0.45, showClampFingers: true });

      // Damped Spring Barometer Arc Panel below sagittal head (Tier 3 safe zone Y=1430)
      const cx = E.W / 2, cy = 1435;
      rr(gg, cx - 340, cy - 175, 680, 350, 26);
      gg.fillStyle = 'rgba(8, 12, 24, 0.92)'; gg.fill();
      gg.strokeStyle = 'rgba(239, 68, 68, 0.58)'; gg.lineWidth = 3; gg.stroke();

      const ang = lerp(-Math.PI * 0.85, -Math.PI * 0.15, clamp(sp, 0, 1.05));
      gg.strokeStyle = 'rgba(148,163,184,0.28)'; gg.lineWidth = 10; gg.lineCap = 'round';
      gg.beginPath(); gg.arc(cx, cy - 25, 118, Math.PI * 1.15, Math.PI * 1.85); gg.stroke();
      gg.strokeStyle = '#ef4444'; gg.beginPath(); gg.arc(cx, cy - 25, 118, Math.PI * 1.15, lerp(Math.PI * 1.15, Math.PI * 1.85, clamp(sp, 0, 1))); gg.stroke();
      seg(gg, [[cx, cy - 25], [cx + Math.cos(ang) * 98, cy - 25 + Math.sin(ang) * 98]], 5, '#ffd026');
      circle(gg, cx, cy - 25, 8, '#f8fafc');

      text(gg, `${Math.round(mult)}× HIGHER PRESSURE`, cx, cy + 52, { size: 52, font: FONTS.title, weight: 700, color: mult > 16 ? '#ff4757' : '#ffd026', glow: 18, glowColor: '#ef4444' });
      text(gg, `AIRWAY PEAK: ~${kpa.toFixed(1)} kPa (UP FROM 1.5 kPa)`, cx, cy + 115, { size: 28, font: FONTS.ui, weight: 900, color: '#cbd5e1', spacing: 1.5 });
    });

    hudHeader(g, lt, { title: 'TRAPPED BAROTRAUMA', status: `${Math.round(mult)}× SURGE`, y: 240, dotColor: '#ef4444' });
  }
});

// s005 (11.68 -> 14.70s): "With no exit, that shockwave slams backward,"
registerShot('s005', {
  draw(g, lt, info) {
    const slamT = (wordTime('slams', 12.5) ?? 13.50) - info.shot.start;
    const cam = cameraRig(lt, info.dur, 'impact', { at: Math.max(0.5, slamT - 0.1), amt: 1.0 });
    const reboundP = ease.power3Out(prog(lt, 0.25, 2.2));

    layer(g, cam, 0.25, gg => drawClinicalBackdrop(gg, lt, '#ef4444'));
    layer(g, cam, 1.0, gg => {
      drawSagittalAirway(gg, 520, 920, 1.80, lt, { clampAmt: 1, pressureP: 1, reboundP, showClampFingers: false });
      // Bold Rebound Direction Indicator Vectors
      if (reboundP > 0.2) {
        for (let i = 0; i < 3; i++) {
          const ax = lerp(290, 560, (lt * 2.8 + i * 0.33) % 1), ay = 860 + i * 52;
          seg(gg, [[ax - 75, ay], [ax, ay]], 6, '#ffd026');
          poly(gg, [[ax, ay - 14], [ax + 26, ay], [ax, ay + 14]], '#ffd026');
        }
      }
    });

    hudHeader(g, lt, { title: 'ZERO ESCAPE ROUTE', status: 'SHOCKWAVE REBOUND', y: 240, dotColor: '#ef4444' });
  }
});
