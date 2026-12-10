// scenes/01_hook.js — s001-s004
import {
  E, FONTS, clamp, lerp, prog, ease, alpha, radGrad, circle, ring, registerShot,
} from '/engine/core.js';
import { blinkAt, bigFace } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawHandGrip } from '/engine/longform.js';
import {
  drawMidnightRoomWorld,
  drawMillionButtonCase,
  drawWealthLedgerHUD,
} from '/project/scenes/sets/_button_assets.js';
import {
  LOOP_STATE,
  loopPhase,
  editorialHeader,
  drawDeskHeroButtonComposite,
} from '/project/scenes/_loop.js';

registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.dur, gt = info.globalT;
    const pPush = prog(lt, 0, dur);
    drawDeskHeroButtonComposite(g, gt, lt, {
      W: E.W,
      H: E.H,
      camX: lerp(0, -110, pPush),
      camY: lerp(0, -65, pPush),
      zoom: lerp(1.0, 1.18, pPush),
      expr: 'worried',
      blink: blinkAt(lt, 0.7),
    });

    editorialHeader(g, lt, dur, 'ONE PRESS', '$1,000,000', {
      kColor: '#7ee8ff',
      hColor: '#fbbf24',
      start: 0.14,
      endFade: 0.14,
    });
  },
});

registerShot('s002', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pCam = prog(lt, 0, dur);
    const camX = lerp(-95, 95, pCam);
    const camY = lerp(35, -35, pCam);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1320, warmth: 0.05, crimsonGlow: 0.72, camX, camY,
    });

    const zoom = lerp(0.92, 1.12, pCam);
    g.save();
    g.translate(W * 0.5, 1080);
    g.scale(zoom, zoom);
    drawMillionButtonCase(g, 0, 145, 2.05, lt, gt, {
      glassOpen: 0.95,
      pressDepth: 0.0,
      pulseScale: 1.15,
    });

    // Hovering finger teasing downward toward the button
    const hoverY = -275 + Math.sin(lt * 3.5) * 18 + ease.power2Out(prog(lt, 0.3, 1.6)) * 42;
    g.save();
    g.translate(0, hoverY);
    g.rotate(Math.PI);
    drawHandGrip(g, 0, 0, { s: 2.05, sleeveColor: HERO.color, rim: HERO.rim });
    g.restore();
    g.restore();

    editorialHeader(g, lt, dur, 'INSTANT PAYOUT', 'ONE MILLION DOLLARS', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s003', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pFill = prog(lt, 0.06, dur - 0.16);
    const pCam = prog(lt, 0, dur);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1460, warmth: 0.55 * pFill, crimsonGlow: 0.15, camX: lerp(-110, 110, pCam), camY: lerp(35, -35, pCam),
    });
    g.fillStyle = alpha('#030816', 0.34);
    g.fillRect(0, 0, W, H);

    drawWealthLedgerHUD(g, 'payout', 540, lerp(990, 935, pCam), lerp(0.94, 1.10, pCam), lt, { progress: pFill });

    editorialHeader(g, lt, dur, 'BANK DEPOSIT', 'STRAIGHT TO YOU', {
      kColor: '#4ade80',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s004', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPush = ease.power3Out(prog(lt, 0, dur));

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1420, warmth: 0.0, crimsonGlow: 0.78, camX: lerp(35, -35, pPush), camY: lerp(-15, 20, pPush),
    });
    g.fillStyle = radGrad(g, 540, 880, 140, 920, [alpha('#020617', 0.15), alpha('#020617', 0.75)]);
    g.fillRect(0, 0, W, H);

    g.save();
    g.translate(540, 930);
    g.scale(lerp(0.98, 1.10, pPush), lerp(0.98, 1.10, pPush));
    bigFace(g, 0, 0, 305, {
      outfit: HERO,
      expr: lt > 0.65 ? 'shocked' : 'worried',
      blink: blinkAt(lt, 1.0),
      look: [0.0, 0.3],
      rimColor: '#ef4444',
      rim2: { color: '#7ee8ff', side: 1 },
    });
    g.restore();

    editorialHeader(g, lt, dur, 'THERE IS ONLY', 'ONE CATCH', {
      kColor: '#fca5a5',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});
