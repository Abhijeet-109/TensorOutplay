// scenes/shots/04_loop_and_editorial_cta.js — s014..s015: Filter Tape Slam (IG Loop Point @ 35.12s) + Zero-Box Editorial Poll CTA (YT End)
import { registerShot, E, clamp, lerp, prog, ease, spring, nudgeCurve, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawNeuralBackdrop, drawBrainMascot } from '../sets/brain_mascot.js';
import { HERO } from '../cast.js';

// s014 (32.05 -> 35.25s): "You'd barely survive 10 seconds before realizing,"
// Clock hits 00.0s; Brain frantically slams silver FIX tape + cyan filter lock back over Sensory Gate -> clean IG Loop Hinge!
registerShot('s014', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.75 });
    const gT = info.globalT;
    const GY = 1480;
    const fixP = ease.power4Out(prog(lt, 0.35, 1.55));
    const relief = clamp((fixP - 0.5) * 2);

    layer(g, cam, 0.25, gg => drawNeuralBackdrop(gg, lt, relief > 0.5 ? '#4ade80' : '#ff4757', { alert: (1 - relief) * 0.5 }));

    layer(g, cam, 0.8, gg => {
      // Holographic Sensory Gate Shield snapping back together with Brain slapping metallic FIX tape cleanly below header!
      rr(gg, 240, 540, 600, 330, 22);
      gg.fillStyle = relief > 0.5 ? 'rgba(15, 23, 42, 0.86)' : 'rgba(69, 10, 10, 0.75)';
      gg.fill();
      gg.strokeStyle = relief > 0.5 ? '#4ade80' : '#ff4757';
      gg.lineWidth = 3.5;
      gg.stroke();
      text(gg, relief > 0.5 ? 'FILTERS RESTORED' : 'REBOOTING GATE...', 540, 625, { size: 40, font: FONTS.title, weight: 700, color: relief > 0.5 ? '#4ade80' : '#ffd026' });

      // Metallic silver tape diagonal slap cleanly below FILTERS RESTORED (zero collision!)
      if (fixP > 0.45) {
        const tp = spring(prog(lt, 0.9, 1.7), { stiffness: 280, damping: 16 });
        g.save();
        g.translate(540, 765);
        g.rotate(-0.14);
        g.scale(tp, tp);
        rr(g, -185, -34, 370, 68, 6);
        g.fillStyle = 'rgba(203, 213, 225, 0.92)'; g.fill();
        g.strokeStyle = '#94a3b8'; g.lineWidth = 2.5; g.stroke();
        text(g, 'BACK TO NORMAL', 0, 2, { size: 28, font: FONTS.ui, weight: 900, color: '#0f172a', spacing: 3 });
        g.restore();
      }

      // Brain Mascot slamming tape down then wiping sweat off brow!
      drawBrainMascot(gg, 755, 1185, 1.48, lt, {
        expr: relief > 0.6 ? 'shocked' : 'focus',
        pose: relief > 0.75 ? 'idle' : 'slam',
        prop: 'tape', propState: fixP, facing: -1,
        rimColor: relief > 0.5 ? '#7ee8ff' : '#ff4757', keyColor: '#ffaa00'
      });
    });

    layer(g, cam, 1.0, gg => {
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#131c31', '#070b14']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
      const pose = breathe(POSES.shrug, lt, 0.5);
      drawFigure(gg, {
        x: 270, y: GY + 16, s: 1.95, facing: 1, pose, outfit: HERO,
        expr: 'realization', talk: talkAmount(gT, 32.32, 35.00), blink: blinkAt(lt, 1.8),
        look: [0.3, -0.2], rim: { color: '#ffaa00', dir: [0.6, -0.7] }
      });
    });

    hudHeader(g, lt, { title: 'TIMER // 00.0s', status: relief > 0.5 ? 'REALITY EDITED AGAIN' : 'EMERGENCY RESTORE', y: 235, dotColor: relief > 0.5 ? '#4ade80' : '#ffd026' });
  }
});

// s015 (35.25 -> 39.471s): "which one breaks you first? Nose, eyes, or guts?"
// Sleek Zero-Box Editorial Luxury CTA: MC portrait + Smug Brain Mascot beside him, frosted hairline reticle, and word-synced Nose · Eyes · Guts typography!
registerShot('s015', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.45 });
    const gT = info.globalT;
    const noseT = (wordTime('Nose,', 35.25) ?? 37.54) - info.shot.start;
    const eyesT = (wordTime('eyes,', 35.25) ?? 38.00) - info.shot.start;
    const gutsT = (wordTime('guts?', 35.25) ?? 38.72) - info.shot.start;

    g.fillStyle = radGrad(g, E.W / 2, 610, 40, 960, ['#162440', '#0a1020', '#03060c']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

    // Subtle concentric hairline orbital reticle
    layer(g, cam, 0.35, gg => {
      glow(gg, E.W / 2, 600, 360, '#38bdf8', 0.14);
      ring(gg, E.W / 2, 600, 320, 1.2, 'rgba(126, 232, 255, 0.11)');
      gg.save();
      gg.translate(E.W / 2, 600);
      gg.rotate(lt * 0.25);
      gg.strokeStyle = 'rgba(255, 208, 38, 0.18)'; gg.lineWidth = 1.6;
      gg.beginPath(); gg.arc(0, 0, 355, -0.4, 1.1); gg.stroke();
      gg.beginPath(); gg.arc(0, 0, 355, Math.PI - 0.4, Math.PI + 1.1); gg.stroke();
      gg.restore();
    });

    // MC close portrait + cheeky Brain Mascot holding its pink eraser smiling with >110px lateral clearance!
    layer(g, cam, 1.0, gg => {
      const sway = Math.sin(lt * 3.8) * 4;
      bigFace(gg, 405, 595 + Math.sin(lt * 4.4) * 4, 198, {
        outfit: HERO, expr: 'skeptical', talk: talkAmount(gT, 35.54, 39.00),
        blink: blinkAt(lt, 1.7, 0.13, 0.2), look: [0.1, 0.05], sway,
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });

      drawBrainMascot(gg, 815, 745, 1.24, lt, {
        expr: 'smug', pose: 'idle', prop: 'eraser', facing: -1,
        rimColor: '#7ee8ff', keyColor: '#ffaa00'
      });
    });

    // Zero-Box Editorial Luxury Typography Poll (No clunky red/yellow pills!)
    const eyAlpha = ease.power3Out(prog(lt, 0.08, 0.35));
    const qAlpha = ease.power3Out(prog(lt, 0.20, 0.55));
    const ruleW = 460 * ease.expoOut(prog(lt, 0.12, 0.65));

    // Hairline gradient divider
    if (ruleW > 2) {
      const rg = linGrad(g, E.W / 2 - ruleW / 2, 955, E.W / 2 + ruleW / 2, 955, ['rgba(126,232,255,0)', 'rgba(126,232,255,0.45)', 'rgba(126,232,255,0)']);
      seg(g, [[E.W / 2 - ruleW / 2, 955], [E.W / 2 + ruleW / 2, 955]], 1.6, rg);
    }

    // Tracked cyan eyebrow + pulsing live dot (>= 26px crisp on mobile)
    if (eyAlpha > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(lt * 8);
      circle(g, 265, 1020, 6, alpha('#7ee8ff', eyAlpha * pulse));
      text(g, 'COMMENT YOUR BREAKING POINT', 560, 1020, { size: 26, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 3, alpha: eyAlpha });
    }

    // Hero mixed-case headline
    if (qAlpha > 0) {
      text(g, 'Which one breaks you first?', E.W / 2, 1110, { size: 54, font: FONTS.title, weight: 700, color: '#f8fafc', shadow: 'rgba(0,0,0,0.45)', alpha: qAlpha });
    }

    // Sequential word-synced highlighted options ("Nose · Eyes · Guts")
    const items = [
      { label: 'Nose', tAt: noseT, col: '#ffd026', x: 310 },
      { label: 'Eyes', tAt: eyesT, col: '#7ee8ff', x: 540 },
      { label: 'Guts', tAt: gutsT, col: '#fb7185', x: 770 },
    ];
    for (let idx = 0; idx < items.length; idx++) {
      const it = items[idx];
      const p = anticipationPop(lt, Math.max(0.3, it.tAt - 0.12), 0.28);
      const active = lt >= Math.max(0.3, it.tAt - 0.08);
      const a = active ? 1.0 : 0.62 * qAlpha;
      const sc = active ? Math.max(1.0, p * 1.12) : 1.0;
      g.save();
      g.translate(it.x, 1235);
      g.scale(sc, sc);
      if (active) glow(g, 0, 0, 95, it.col, 0.25);
      text(g, it.label, 0, 0, { size: 50, font: FONTS.title, weight: 700, color: active ? it.col : '#cbd5e1', alpha: a });
      g.restore();
      if (idx < 2) circle(g, it.x + 115, 1235, 4, alpha('#64748b', qAlpha * 0.7));
    }

    // Minimalist glass Like ring prompt calmly underneath
    const likeA = ease.power3Out(prog(lt, 0.45, 0.9));
    if (likeA > 0) {
      text(g, 'Tap Like if you just blinked manually', E.W / 2, 1380, { size: 30, font: FONTS.ui, weight: 800, color: 'rgba(148, 163, 184, 0.88)', alpha: likeA });
    }
  }
});
