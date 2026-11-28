// scenes/shots/05_world_closer.js — s023..s025: Door Opens to World Sound, 45-Min Challenge BigFace, Office Cast Headphones CTA
import { registerShot, E, S, clamp, lerp, prog, ease, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, drawFigureFront, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { portalDoor, officeScene, godRays, dust } from '/engine/fx2d.js';
import { HERO, JAKE, MAYA } from '../cast.js';

// s023 (52.80 -> 54.95s): "Your brain needs the world to talk back." — Vault Portal Opens + Warm Ambient Sound Ripples
registerShot('s023', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.68 });
    const FY = E.H * 0.80;
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0c152d', '#1c2a4d', '#2b2944']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.6, gg => {
      portalDoor(gg, lt, { x: E.W / 2, y: FY, w: 360, h: 640, color: '#ffd59a', open: ease.power4Out(prog(lt, 0.0, 0.9)) });
    });
    layer(g, cam, 1.0, gg => {
      gg.fillStyle = '#121526'; gg.fillRect(-E.W, FY, E.W * 3, E.H);
      for (let k = 0; k < 3; k++) {
        const ph = (lt * 0.95 + k / 3) % 1;
        ring(gg, E.W / 2, FY - 340, lerp(110, 480, ph), 3.5, `rgba(255, 213, 154, ${0.55 * (1 - ph)})`);
      }
      drawFigureFront(gg, {
        x: E.W / 2, y: FY, s: 2.05, outfit: HERO, expr: 'smile', blink: blinkAt(lt),
        talk: talkAmount(info.globalT), rim: { color: '#ffc68a' }
      });
      dust(gg, lt, { count: 26, color: '#ffd59a', a: 0.35 });
    });
    hudHeader(g, lt, { title: 'SENSORY ANCHOR', status: 'THE WORLD TALKS BACK', y: 215, dotColor: '#ffc68a' });
  }
});

// s024 (54.95 -> 56.95s): "How long would you survive?" — Direct Challenge BigFace (Clean Headroom)
registerShot('s024', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85 });
    g.fillStyle = radGrad(g, E.W / 2, 980, 40, 800, ['#1b284f', '#0d1328', '#050710']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 1000, 285, {
        outfit: HERO, expr: 'skeptical', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        rimColor: '#ffc68a', rim2: { color: '#7ee8ff' }
      });
      const pop = anticipationPop(lt, 0.1, 0.28);
      if (pop > 0) {
        gg.save(); gg.translate(E.W / 2, 420); gg.scale(pop, pop);
        text(gg, '45 MIN?', 0, 0, { size: 118, color: '#ffc68a', glow: 28, glowColor: 'rgba(255,198,110,0.65)', spacing: 3 });
        gg.restore();
      }
    });
  }
});

// s025 (56.95 -> 60.66s): "Hit like, and subscribe for the next experiment!" — Morning Office Cast CTA + Jake Headphones Gag
registerShot('s025', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.6 });
    const FY = E.H * 0.82;
    layer(g, cam, 0.45, gg => officeScene(gg, lt, { godRay: true, lamp: true }));
    layer(g, cam, 1.0, gg => {
      const likeAt = Math.max(0.15, (wordTime('like', 57.0) ?? 57.16) - info.shot.start);
      const subAt  = Math.max(0.55, (wordTime('subscribe', 57.5) ?? 57.78) - info.shot.start);
      const pose = posesAt(lt, [[0, 'point'], [likeAt, 'cheer']], 0.3);
      drawFigure(gg, {
        x: 540, y: FY, s: 2.12, facing: 1, pose: breathe(pose, lt, 0.8),
        expr: 'joy', blink: blinkAt(lt), talk: talkAmount(info.globalT),
        outfit: HERO, rim: { dir: [-0.8, -0.4], color: '#ffc68a' }, rim2: { dir: [0.85, -0.2], color: '#7ee8ff' }
      });
      // Jake jamming with studio headphones resting cleanly around his neck collar (face/cap stay 100% unobstructed)
      const jx = 240, jy = FY - 10;
      drawFigure(gg, { x: jx, y: jy, s: 1.78, facing: 1, pose: breathe(POSES.wave, lt * 1.4, 1, 1), expr: 'happy', outfit: JAKE });
      gg.strokeStyle = '#7ee8ff'; gg.lineWidth = 5;
      gg.beginPath(); gg.arc(jx + 2, jy - 305, 24, 0.2, Math.PI - 0.2); gg.stroke();
      rr(gg, jx - 24, jy - 310, 14, 22, 6); gg.fillStyle = '#0f172a'; gg.fill();
      gg.strokeStyle = '#7ee8ff'; gg.lineWidth = 2.5; gg.stroke();
      rr(gg, jx + 12, jy - 310, 14, 22, 6); gg.fillStyle = '#0f172a'; gg.fill();
      gg.strokeStyle = '#7ee8ff'; gg.lineWidth = 2.5; gg.stroke();

      drawFigure(gg, { x: 840, y: FY - 10, s: 1.78, facing: -1, pose: breathe(POSES.wave, lt, 1, 2), expr: 'happy', outfit: MAYA });

      const lp = anticipationPop(lt, likeAt, 0.34);
      if (lp > 0) {
        gg.save(); gg.translate(310, 460); gg.scale(lp, lp);
        rr(gg, -145, -42, 290, 84, 42); gg.fillStyle = '#2563eb'; gg.fill();
        gg.strokeStyle = '#93c5fd'; gg.lineWidth = 3; gg.stroke();
        text(gg, 'LIKE', 0, 2, { size: 36, font: FONTS.ui, weight: 900, color: '#fff', spacing: 3 });
        gg.restore();
      }
      const sp = anticipationPop(lt, subAt, 0.36);
      if (sp > 0) {
        gg.save(); gg.translate(740, 460); gg.scale(sp, sp);
        glow(gg, 0, 0, 160, '#ef4444', 0.35);
        rr(gg, -165, -42, 330, 84, 42); gg.fillStyle = '#e0302a'; gg.fill();
        gg.strokeStyle = '#fff'; gg.lineWidth = 3; gg.stroke();
        text(gg, 'SUBSCRIBE', 0, 2, { size: 34, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
    });
  }
});
