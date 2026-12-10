// scenes/02_consequence.js — s005-s009
import {
  E, FONTS, clamp, lerp, prog, ease, alpha, radGrad, ring, text, registerShot,
} from '/engine/core.js';
import { blinkAt, bigFace, drawFigure, POSES } from '/engine/rig2d.js';
import { HERO, JAKE } from '/project/scenes/cast.js';
import { drawHandGrip } from '/engine/longform.js';
import {
  drawMidnightRoomWorld,
  drawMillionButtonCase,
  drawWealthLedgerHUD,
  drawForeclosedHomeSet,
} from '/project/scenes/sets/_button_assets.js';
import { editorialHeader } from '/project/scenes/_loop.js';

registerShot('s005', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    // Finger slams button at lt ~ 1.15s ("press it")
    const pSlam = ease.power3In(prog(lt, 0.65, 1.22));
    const pressDepth = clamp(pSlam, 0, 1);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1320, warmth: 0.0, crimsonGlow: 0.65 + 0.35 * pressDepth,
      camX: lerp(-100, 100, prog(lt, 0, dur)),
      camY: pressDepth > 0.8 ? Math.sin(lt * 45) * 10 * (1 - prog(lt, 1.22, dur)) : lerp(25, -25, prog(lt, 0, dur)),
    });

    g.save();
    g.translate(540, 1080);
    g.scale(lerp(0.96, 1.16, prog(lt, 0, dur)), lerp(0.96, 1.16, prog(lt, 0, dur)));
    drawMillionButtonCase(g, 0, 140, 2.05, lt, gt, {
      glassOpen: 0.95,
      pressDepth,
      urgent: pressDepth > 0.5,
      pulseScale: 1.15 + 0.35 * pressDepth,
    });

    // Impact shockwave ring when finger hits dome
    if (pressDepth > 0.85) {
      const pRing = prog(lt, 1.18, dur);
      ring(g, 0, 75, 110 + pRing * 320, 6 * (1 - pRing), alpha('#ef4444', 0.8 * (1 - pRing)));
    }

    const handY = lerp(-285, -135, pressDepth);
    g.save();
    g.translate(0, handY);
    g.rotate(Math.PI);
    drawHandGrip(g, 0, 0, { s: 2.05, sleeveColor: HERO.color, rim: HERO.rim });
    g.restore();
    g.restore();

    editorialHeader(g, lt, dur, 'THE EXACT SECOND', 'YOU PRESS IT', {
      kColor: '#fbbf24',
      hColor: '#ef4444',
      start: 0.08,
      endFade: 0.14,
    });
  },
});

registerShot('s006', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pCam = ease.power3Out(prog(lt, 0, dur));

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1620, warmth: 0.0, crimsonGlow: 0.48, camX: lerp(65, -65, pCam), camY: 0, withTable: false,
    });
    drawForeclosedHomeSet(g, 540 + lerp(45, -45, pCam), 1340, 1.15, lt, gt, { rainBoost: 1.4 });

    g.fillStyle = radGrad(g, 540, 880, 140, 920, [alpha('#020617', 0.12), alpha('#020617', 0.72)]);
    g.fillRect(0, 0, W, H);

    // Distinct emotional close-up on JAKE (backwards green cap) reacting in shock
    g.save();
    g.translate(540, 910);
    g.scale(lerp(0.96, 1.08, pCam), lerp(0.96, 1.08, pCam));
    bigFace(g, 0, 0, 290, {
      outfit: JAKE,
      expr: lt > 0.5 ? 'scared' : 'shocked',
      blink: blinkAt(lt, 1.1),
      look: [0.2, 0.25],
      rimColor: '#ef4444',
      rim2: { color: '#7ee8ff', side: 1 },
    });
    g.restore();

    editorialHeader(g, lt, dur, 'YOUR BEST FRIEND', 'LOSES EVERYTHING', {
      kColor: '#fca5a5',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s007', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pProg = prog(lt, 0.06, dur - 0.16);
    const pCam = prog(lt, 0, dur);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1460, warmth: 0.90, crimsonGlow: 0.0, camX: lerp(120, -120, pCam), camY: lerp(-35, 35, pCam),
    });
    g.fillStyle = alpha('#070a14', 0.28);
    g.fillRect(0, 0, W, H);

    // Animated debt bills dissolving upward into warm golden light
    for (let i = 0; i < 6; i++) {
      const u = clamp((pProg * 1.4 - i * 0.11), 0, 1);
      const bx = 210 + i * 130 + Math.sin(lt * 3 + i) * 18;
      const by = lerp(1280, 560, ease.out(u));
      const ba = Math.sin(u * Math.PI);
      if (ba > 0.04) {
        g.save();
        g.translate(bx, by);
        g.rotate(Math.sin(lt * 2 + i) * 0.22);
        g.globalAlpha = ba * 0.85;
        g.fillStyle = '#f8fafc';
        g.fillRect(-44, -26, 88, 52);
        text(g, 'PAID', 0, 0, { size: 22, font: FONTS.ui, weight: 900, color: '#16a34a', isTitle: false });
        g.restore();
      }
    }

    drawWealthLedgerHUD(g, 'payout', 540, lerp(1030, 990, pCam), lerp(0.92, 1.02, pCam), lt, { progress: 1.0 });

    editorialHeader(g, lt, dur, 'ONE NIGHT LATER', 'EVERY BILL CLEARED', {
      kColor: '#fbbf24',
      hColor: '#4ade80',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s008', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPush = prog(lt, 0, dur);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1380, warmth: 0.92, crimsonGlow: 0.0, camX: lerp(-120, 120, pPush), camY: lerp(35, -35, pPush),
    });

    // Grounded contact shadow + HERO smiling in golden light (switch away from 'happy' at tail so zero horror bleed!)
    const hx = lerp(520, 560, pPush);
    const hs = lerp(2.0, 2.42, pPush);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(hx, 1382, 72, 12, 0, 0, Math.PI * 2); g.fill();
    drawFigure(g, {
      x: hx,
      y: 1380,
      s: hs,
      pose: lt > 1.2 ? POSES.cheer : POSES.relaxed,
      expr: lt > dur - 0.16 ? 'thinking' : 'happy',
      blink: blinkAt(lt, 1.2),
      look: [0.0, -0.15],
      outfit: HERO,
      faceDir: 1,
    });

    editorialHeader(g, lt, dur, 'PARENTS RETIRE', 'RICH BEFORE MORNING', {
      kColor: '#fde68a',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s009', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPull = prog(lt, 0, dur);
    const zoom = lerp(1.26, 0.90, pPull);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1620, warmth: 0.0, crimsonGlow: 0.28, camX: lerp(-105, 105, pPull), camY: 0, withTable: false,
    });

    g.save();
    g.translate(540, 1180);
    g.scale(zoom, zoom);
    g.translate(-540, -1180);

    drawForeclosedHomeSet(g, 540, 1320, 1.38, lt, gt, { rainBoost: 1.3 });

    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath(); g.ellipse(405, 1322, 56, 10, 0, 0, Math.PI * 2); g.fill();
    drawFigure(g, {
      x: 405,
      y: 1320,
      s: 1.44,
      pose: POSES.sad,
      expr: 'sad',
      blink: blinkAt(lt, 1.0),
      outfit: JAKE,
      faceDir: 1,
    });
    g.restore();

    editorialHeader(g, lt, dur, 'MEANWHILE FOR JAKE', 'FORECLOSED HOME', {
      kColor: '#94a3b8',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});
