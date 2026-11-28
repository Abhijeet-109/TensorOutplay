// scenes/shots/04_elbow_like_comment.js — s013..s015: Safe Elbow Release + Seamless Animated Like & Comment Lure CTA
import { registerShot, E, clamp, lerp, prog, ease, spring, nudgeCurve, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { dust, godRays, sun, windowFrame, tree } from '/engine/fx2d.js';
import { HERO } from '../cast.js';

// s013 (29.20 -> 30.70s): "Grab your elbow next time."
registerShot('s013', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.75, focusY: 1080 });
    const GY = E.H * 0.77;
    const relP = ease.expoOut(prog(lt, 0.25, 0.95));

    layer(g, cam, 0.25, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, GY, ['#162442', '#1f335c', '#294473']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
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
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#1f2937', '#0f172a']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      seg(gg, [[-E.W, GY], [E.W * 2, GY]], 5, '#334155');

      // HERO sneezes safely into bent raised elbow (strict local IK, face unobscured!)
      const elbowPose = breathe({ ...POSES.ready, hF: [-14, -206], eF: [46, -158], hB: [-28, -148], eB: [-42, -130] }, lt, 0.4);
      drawFigure(gg, {
        x: E.W / 2, y: GY + 24, s: 2.38, facing: 1, pose: elbowPose, outfit: HERO,
        expr: 'determined', blink: blinkAt(lt, 1.2), look: [0.3, 0.2],
        rim: { color: '#4ade80', dir: [0.6, -0.7] }
      });

      // Safe green dissipation mist arc at outer elbow crease below eyes
      if (relP > 0.1) {
        glow(gg, E.W / 2 + 88, GY - 352, 95, '#4ade80', 0.26 * relP);
        for (let k = 0; k < 5; k++) {
          const u = (lt * 2.4 + k * 0.2) % 1;
          circle(gg, E.W / 2 + 58 + u * 55, GY - 375 + u * 42, 5.5 * (1 - u * 0.5), alpha('#4ade80', (1 - u) * 0.8));
        }
      }
      dust(gg, lt, { count: 22, color: '#bbf7d0', a: 0.32 });
    });

    hudHeader(g, lt, { title: 'ZERO TRAPPED PRESSURE', status: 'SNEEZE INTO ELBOW', y: 240, dotColor: '#4ade80' });
  }
});

// s014 (30.70 -> 32.55s): "Hit like if you've held one in," — Minimalist Luxury Editorial Typography (Zero AI-Slop Boxes)
registerShot('s014', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.65 });
    const gT = info.globalT;
    const tapP = prog(lt, 0.26, 0.85);
    const iconPop = anticipationPop(lt, 0.14, 0.32);

    g.fillStyle = radGrad(g, E.W / 2, 620, 40, 920, ['#162440', '#0a1020', '#03060c']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

    // Subtle concentric hairline orbital reticle behind MC portrait
    layer(g, cam, 0.35, gg => {
      glow(gg, E.W / 2, 620, 340, '#38bdf8', 0.14);
      ring(gg, E.W / 2, 620, 310, 1.2, 'rgba(126, 232, 255, 0.10)');
      gg.save();
      gg.translate(E.W / 2, 620);
      gg.rotate(lt * 0.25);
      gg.strokeStyle = 'rgba(255, 208, 38, 0.18)'; gg.lineWidth = 1.6;
      gg.beginPath(); gg.arc(0, 0, 346, -0.4, 1.1); gg.stroke();
      gg.beginPath(); gg.arc(0, 0, 346, Math.PI - 0.4, Math.PI + 1.1); gg.stroke();
      gg.restore();
    });

    layer(g, cam, 1.0, gg => {
      const sway = Math.sin(lt * 4.2) * 4.5;
      bigFace(gg, E.W / 2, 620 + Math.sin(lt * 4.8) * 4, 214, {
        outfit: HERO, expr: 'smile', talk: talkAmount(gT, 30.7, 32.55),
        blink: blinkAt(lt, 1.4, 0.13, 0.25), look: [0, 0.04], sway,
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });
    });

    // Clean minimalist circular glass Like icon + pure bare typography (zero pill bars!)
    if (iconPop > 0) {
      const ix = E.W / 2, iy = 1040;
      const bounce = iconPop * (1 + (tapP > 0 && tapP < 0.4 ? 0.12 * Math.sin(tapP / 0.4 * Math.PI) : 0));
      g.save(); g.translate(ix, iy); g.scale(bounce, bounce);
      if (tapP > 0 && tapP < 1) {
        ring(g, 0, 0, lerp(48, 128, ease.power2Out(tapP)), 2.2, alpha('#ff4757', (1 - tapP) * 0.75));
      }
      glow(g, 0, 0, 110, '#ff4757', 0.22);
      circle(g, 0, 0, 48, 'rgba(255, 71, 87, 0.14)');
      ring(g, 0, 0, 48, 1.8, 'rgba(255, 255, 255, 0.34)');
      // Sleek minimal vector thumb silhouette (white cuff + coral/white thumb)
      rr(g, -16, -2, 8, 18, 2.5); g.fillStyle = '#ff4757'; g.fill();
      poly(g, [[-5, -2], [1, -18], [8, -18], [6, -5], [17, -5], [15, 16], [-5, 16]], '#f8fafc');
      g.restore();
    }

    const w0 = waterfall(lt, 0, 0.18, { offset: 36, dur: 0.18 });
    const w1 = waterfall(lt, 1, 0.28, { offset: 28, dur: 0.18 });
    if (w0.alpha > 0) {
      text(g, 'Hit Like', E.W / 2, 1156 + w0.y, { size: 62, font: FONTS.title, weight: 700, color: '#f8fafc', shadow: 'rgba(0,0,0,0.45)', alpha: w0.alpha });
    }
    if (w1.alpha > 0) {
      text(g, "if you've ever held one in", E.W / 2, 1222 + w1.y, { size: 34, font: FONTS.ui, weight: 800, color: 'rgba(203, 213, 225, 0.90)', alpha: w1.alpha });
    }
  }
});

// s015 (32.55 -> 35.85s): "and comment below, where were you when you risked it?" — Pure Minimalist Typography & Hairline Flow
registerShot('s015', {
  draw(g, lt, info) {
    // Exact zero-pop camera continuity from s014 end (dollyIn end z=1.091)
    const camT = 1.85 + lt;
    const cam = {
      x: Math.sin(camT * 0.7) * 6 * 0.4,
      y: Math.cos(camT * 0.55) * 4 * 0.4,
      z: lerp(1.091, 1.02, ease.power2Out(prog(lt, 0, 0.55))),
      r: 0
    };

    const gT = info.globalT;
    const nudge = nudgeCurve(lt, 0.0, 0.46);
    const oldFade = 1 - ease.power2Out(prog(lt, 0.0, 0.26));

    g.fillStyle = radGrad(g, E.W / 2, lerp(620, 560, nudge), 40, 920, ['#162440', '#0a1020', '#03060c']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

    layer(g, cam, 0.35, gg => {
      const cy = lerp(620, 560, nudge);
      glow(gg, E.W / 2, cy, 340, '#38bdf8', 0.14);
      ring(gg, E.W / 2, cy, 310, 1.2, 'rgba(126, 232, 255, 0.10)');
      gg.save();
      gg.translate(E.W / 2, cy);
      gg.rotate(camT * 0.25);
      gg.strokeStyle = 'rgba(255, 208, 38, 0.18)'; gg.lineWidth = 1.6;
      gg.beginPath(); gg.arc(0, 0, 346, -0.4, 1.1); gg.stroke();
      gg.beginPath(); gg.arc(0, 0, 346, Math.PI - 0.4, Math.PI + 1.1); gg.stroke();
      gg.restore();
    });

    layer(g, cam, 1.0, gg => {
      const sway = Math.sin(camT * 4.2) * 4.5;
      bigFace(gg, E.W / 2, lerp(620, 560, nudge) + Math.sin(camT * 4.8) * 4, lerp(214, 198, nudge), {
        outfit: HERO, expr: 'smile', talk: talkAmount(gT, 32.55, 35.4),
        blink: blinkAt(lt, 1.3, 0.13, 0.25), look: [0, 0.06], sway,
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });
    });

    // Smoothly dissolve Like beat during 0..0.26s as hairline divider sweeps open
    if (oldFade > 0.02) {
      g.save(); g.globalAlpha *= oldFade;
      const iy = 1040 - (1 - oldFade) * 30;
      circle(g, E.W / 2, iy, 48, 'rgba(255, 71, 87, 0.14)');
      ring(g, E.W / 2, iy, 48, 1.8, 'rgba(255, 255, 255, 0.34)');
      rr(g, E.W / 2 - 16, iy - 2, 8, 18, 2.5); g.fillStyle = '#ff4757'; g.fill();
      poly(g, [[E.W / 2 - 5, iy - 2], [E.W / 2 + 1, iy - 18], [E.W / 2 + 8, iy - 18], [E.W / 2 + 6, iy - 5], [E.W / 2 + 17, iy - 5], [E.W / 2 + 15, iy + 16], [E.W / 2 - 5, iy + 16]], '#f8fafc');
      text(g, 'Hit Like', E.W / 2, 1156 - (1 - oldFade) * 20, { size: 62, font: FONTS.title, weight: 700, color: '#f8fafc' });
      g.restore();
    }

    // Ultra-thin hairline divider growing symmetrically outward at Y = 928
    const lineW = 260 * ease.expoOut(prog(lt, 0.12, 0.65));
    if (lineW > 4) {
      g.strokeStyle = linGrad(g, E.W / 2 - lineW, 928, E.W / 2 + lineW, 928, ['rgba(126,232,255,0)', 'rgba(126,232,255,0.45)', 'rgba(126,232,255,0)']);
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(E.W / 2 - lineW, 928); g.lineTo(E.W / 2 + lineW, 928); g.stroke();
    }

    // Bare Tracked Eyebrow: pulsing cyan dot + COMMENT BELOW (zero pill fill or border!)
    const ebP = ease.power4Out(prog(lt, 0.18, 0.55));
    if (ebP > 0.02) {
      const dotPulse = 0.5 + 0.5 * Math.sin(lt * 8);
      g.save(); g.globalAlpha *= ebP;
      circle(g, E.W / 2 - 156, 1020 + (1 - ebP) * 18, 5, alpha('#7ee8ff', 0.6 + 0.4 * dotPulse));
      glow(g, E.W / 2 - 156, 1020 + (1 - ebP) * 18, 18, '#7ee8ff', 0.45);
      text(g, 'COMMENT BELOW', E.W / 2 + 12, 1021 + (1 - ebP) * 18, { size: 24, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 5.5 });
      g.restore();
    }

    // Clean Two-Line Kinetic Editorial Hook synced to "where were you when you risked it?"
    const qT = Math.max(0.55, (wordTime('where', 32.5) ?? 33.64) - info.shot.start);
    const l1 = waterfall(lt, 0, qT - 0.18, { offset: 44, dur: 0.18 });
    const l2 = waterfall(lt, 1, qT - 0.02, { offset: 48, dur: 0.20 });
    if (l1.alpha > 0) {
      text(g, 'Where were you', E.W / 2, 1135 + l1.y, { size: 70, font: FONTS.title, weight: 700, color: '#ffffff', alpha: l1.alpha });
    }
    if (l2.alpha > 0) {
      text(g, 'when you risked it?', E.W / 2, 1222 + l2.y, { size: 74, font: FONTS.title, weight: 700, color: '#ffd026', glow: 24, glowColor: 'rgba(255, 208, 38, 0.35)', alpha: l2.alpha });
    }

    // Whisper-light editorial prompt list (bare muted text w/ center dots — zero box clutter!)
    const exP = ease.power4Out(prog(lt, 1.15, 1.65));
    if (exP > 0.02) {
      text(g, 'Exam hall   ·   Elevator   ·   First date', E.W / 2, 1326 + (1 - exP) * 20, { size: 28, font: FONTS.ui, weight: 800, color: 'rgba(148, 163, 184, 0.82)', spacing: 1.2, alpha: exP });
    }

    // Minimalist single floating speech-bubble pulse accent at Y=1430 (zero fake text boxes!)
    const bPop = anticipationPop(lt, 1.35, 0.32);
    if (bPop > 0) {
      const ringP = (lt - 1.5) > 0 ? ((lt - 1.5) * 0.7) % 1 : 0;
      g.save(); g.translate(E.W / 2, 1435); g.scale(bPop, bPop);
      if (ringP > 0) ring(g, 0, 0, lerp(34, 78, ringP), 1.6, alpha('#7ee8ff', (1 - ringP) * 0.45));
      circle(g, 0, 0, 34, 'rgba(56, 189, 248, 0.12)');
      ring(g, 0, 0, 34, 1.6, 'rgba(126, 232, 255, 0.45)');
      // Featherlight minimal vector chat bubble outline inside circle
      g.strokeStyle = '#7ee8ff'; g.lineWidth = 2.4; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-13, -10); g.lineTo(13, -10); g.lineTo(13, 6); g.lineTo(-2, 6); g.lineTo(-10, 13); g.lineTo(-9, 6); g.lineTo(-13, 6); g.closePath(); g.stroke();
      g.restore();
    }
  }
});
