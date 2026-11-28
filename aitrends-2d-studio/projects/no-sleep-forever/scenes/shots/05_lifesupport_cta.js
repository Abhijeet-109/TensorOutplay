// scenes/shots/05_lifesupport_cta.js — s021..s023: Nightly Life Support Recovery, 3-Day Challenge BigFace, Dawn Office CTA
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { ecgMonitor } from '/engine/ui2d.js';
import { portalDoor, officeScene, dust } from '/engine/fx2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';

// s021 (50.35 -> 54.15s): "Sleep isn't wasted time. It's nightly life support." -> Dawn Portal + Steady 72 BPM Recovery
registerShot('s021', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.7 });
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0a1328', '#142648', '#1d3557']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.7, gg => {
      const FY = E.H * 0.78;
      portalDoor(gg, lt, { x: E.W / 2, y: FY, w: 340, h: 620, color: '#93c5fd', open: ease.power4Out(prog(lt, 0.0, 0.9)) });
      drawFigure(gg, {
        x: E.W / 2, y: FY, s: 2.15, facing: 1, pose: posesAt(lt, [[0, 'kneel'], [1.1, 'stand']], 0.6),
        expr: lt > 1.2 ? 'smile' : 'neutral', blink: blinkAt(lt),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#ffc66e' }, rim2: { dir: [0.8, -0.2], color: '#7ee8ff' }
      });
    });
    layer(g, cam, 1.0, gg => {
      ecgMonitor(gg, lt, { x: 180, y: 310, w: 720, h: 270, bpm: 72, color: '#5fd39a', label: 'LIFE SUPPORT · RESTORED' });
    });
  }
});

// s022 (54.15 -> 55.34s): "Would you survive three days?" -> Direct Challenge BigFace
registerShot('s022', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 920, 40, 780, ['#182952', '#0a1126', '#040610']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 980, 290, {
        outfit: HERO, expr: 'skeptical', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        rimColor: '#ffc66e', rim2: { color: '#7ee8ff' }
      });
      const pop = anticipationPop(lt, 0.1, 0.28);
      if (pop > 0) {
        gg.save(); gg.translate(E.W / 2, 420); gg.scale(pop, pop);
        text(gg, '3 DAYS?', 0, 0, { size: 120, color: '#ffc66e', glow: 28, glowColor: 'rgba(255,198,110,0.6)', spacing: 3 });
        gg.restore();
      }
    });
  }
});

// s023 (55.34 -> 58.28s): "Hit like, and subscribe for the next experiment!" -> Morning Office Cast CTA
registerShot('s023', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.6 });
    layer(g, cam, 0.5, gg => officeScene(gg, lt, { godRay: true, lamp: true }));
    layer(g, cam, 1.0, gg => {
      const FY = E.H * 0.82;
      const likeAt = Math.max(0.2, (wordTime('like', 55.0) ?? 55.98) - info.shot.start);
      const subAt  = Math.max(0.6, (wordTime('subscribe', 55.5) ?? 56.58) - info.shot.start);
      const pose = posesAt(lt, [[0, 'point'], [likeAt, 'cheer']], 0.3);
      drawFigure(gg, {
        x: 540, y: FY, s: 2.15, facing: 1, pose: breathe(pose, lt, 0.8),
        expr: 'joy', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#ffc66e' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      });
      drawFigure(gg, { x: 250, y: FY - 10, s: 1.75, facing: 1, pose: breathe(POSES.cheer, lt, 1, 1), expr: 'happy', outfit: JAKE });
      drawFigure(gg, { x: 830, y: FY - 10, s: 1.75, facing: -1, pose: breathe(POSES.wave, lt, 1, 2), expr: 'happy', outfit: MAYA });

      const lp = anticipationPop(lt, likeAt, 0.34);
      if (lp > 0) {
        gg.save(); gg.translate(310, 460); gg.scale(lp, lp);
        rr(gg, -145, -42, 290, 84, 42); gg.fillStyle = '#2563eb'; gg.fill();
        gg.strokeStyle = '#93c5fd'; gg.lineWidth = 3; gg.stroke();
        text(gg, '👍  LIKE', 0, 2, { size: 34, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
      const sp = anticipationPop(lt, subAt, 0.36);
      if (sp > 0) {
        gg.save(); gg.translate(740, 460); gg.scale(sp, sp);
        glow(gg, 0, 0, 160, '#ef4444', 0.35);
        rr(gg, -165, -42, 330, 84, 42); gg.fillStyle = '#e0302a'; gg.fill();
        gg.strokeStyle = '#fff'; gg.lineWidth = 3; gg.stroke();
        text(gg, '▶  SUBSCRIBE', 0, 2, { size: 32, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
    });
  }
});
