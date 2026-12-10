// scenes/03_climax_loop.js — s010-s014 returning pixel-clean to LOOP_STATE
import {
  E, FONTS, clamp, lerp, prog, ease, countdown, alpha, radGrad, text, registerShot,
} from '/engine/core.js';
import { blinkAt } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawHandGrip } from '/engine/longform.js';
import {
  drawMidnightRoomWorld,
  drawMillionButtonCase,
  drawWealthLedgerHUD,
  drawBetrayalPhoneHUD,
} from '/project/scenes/sets/_button_assets.js';
import {
  LOOP_STATE,
  editorialHeader,
  drawDeskHeroButtonComposite,
} from '/project/scenes/_loop.js';

function fmtCountdown(sec) {
  return '00:' + sec.toFixed(1).padStart(4, '0');
}

registerShot('s010', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pDrain = prog(lt, 0.10, dur - 0.20);
    const pCam = prog(lt, 0, dur);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1460, warmth: 0.0, crimsonGlow: 0.45, camX: lerp(120, -120, pCam), camY: lerp(35, -35, pCam),
    });
    g.fillStyle = alpha('#030712', 0.34);
    g.fillRect(0, 0, W, H);

    drawBetrayalPhoneHUD(g, 540, lerp(1030, 955, pCam), lerp(1.42, 1.68, pCam), lt, {
      alertSlide: 0.0,
      balanceDrain: pDrain,
    });

    editorialHeader(g, lt, dur, '10 YEARS OF SAVINGS', 'WIPED TO $0.00', {
      kColor: '#94a3b8',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s011', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pVoid = prog(lt, 0.08, dur - 0.15);
    const pCam = prog(lt, 0, dur);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1460, warmth: 0.0, crimsonGlow: 0.65, camX: lerp(-125, 125, pCam), camY: lerp(-35, 35, pCam),
    });
    g.fillStyle = alpha('#030712', 0.34);
    g.fillRect(0, 0, W, H);

    drawWealthLedgerHUD(g, 'split_void', 540, lerp(995, 940, pCam), lerp(0.95, 1.10, pCam), lt, { progress: pVoid });

    editorialHeader(g, lt, dur, 'TRY SPLITTING $1', 'PAYOUT VANISHES', {
      kColor: '#fbbf24',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s012', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pAlert = prog(lt, 0.25, 1.35);
    const pCam = prog(lt, 0, dur);

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1460, warmth: 0.0, crimsonGlow: 0.72, camX: lerp(-115, 115, pCam), camY: lerp(-30, 30, pCam),
    });
    g.fillStyle = radGrad(g, 540, 960, 140, 920, [alpha('#020617', 0.12), alpha('#020617', 0.52)]);
    g.fillRect(0, 0, W, H);

    drawBetrayalPhoneHUD(g, 540 + Math.sin(lt * 18) * 3, lerp(1015, 945, pCam), lerp(1.50, 1.76, pCam), lt, {
      alertSlide: pAlert,
      balanceDrain: 1.0,
    });

    editorialHeader(g, lt, dur, 'AND HIS PHONE SAYS', 'YOU PRESSED IT', {
      kColor: '#fca5a5',
      hColor: '#fbbf24',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s013', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const rem = countdown(gt, 31.30, 10.0, 1.0);
    const pCam = ease.power3Out(prog(lt, 0, dur));

    drawMidnightRoomWorld(g, gt, {
      W, H, tableY: 1320, warmth: 0.0, crimsonGlow: 0.85, camX: lerp(50, -50, pCam), camY: lerp(20, -15, pCam),
    });

    g.save();
    g.translate(540, 1080);
    g.scale(lerp(1.0, 1.10, pCam), lerp(1.0, 1.10, pCam));
    drawMillionButtonCase(g, 0, 145, 2.02, lt, gt, {
      glassOpen: lerp(0.95, 0.68, pCam),
      pressDepth: 0.0,
      countdownText: fmtCountdown(rem),
      urgent: true,
      pulseScale: 1.2,
    });

    // Trembling hand hovering over closing glass lid
    const jitter = Math.sin(lt * 26) * 4;
    g.save();
    g.translate(jitter, -260 + Math.cos(lt * 22) * 4);
    g.rotate(Math.PI);
    drawHandGrip(g, 0, 0, { s: 2.02, sleeveColor: HERO.color, rim: HERO.rim });
    g.restore();
    g.restore();

    editorialHeader(g, lt, dur, 'GLASS CASE LOCKS IN', '10 SECONDS', {
      kColor: '#fca5a5',
      hColor: '#ef4444',
      start: 0.08,
      endFade: 0.14,
    });
  },
});

registerShot('s014', {
  draw(g, lt, info) {
    const dur = info.dur, gt = info.globalT;
    const rem = countdown(gt, 31.30, 10.0, 1.0);
    // Smooth glide back into exact LOOP_STATE (wide linear return avoids low motion / dead hold!)
    const pReturn = prog(lt, 1.15, dur);
    const zoom = lerp(1.22, LOOP_STATE.cam.zoom, pReturn);
    const camX = lerp(-120, LOOP_STATE.cam.x, pReturn);
    const camY = lerp(-75, LOOP_STATE.cam.y, pReturn);

    drawDeskHeroButtonComposite(g, gt, lt, {
      W: E.W,
      H: E.H,
      camX,
      camY,
      zoom,
      expr: pReturn > 0.7 ? LOOP_STATE.hero.expr : 'panic',
      blink: pReturn > 0.85 ? false : blinkAt(lt, 0.8),
      glassOpen: lerp(0.75, LOOP_STATE.button.glassOpen, pReturn),
      countdownText: pReturn > 0.85 ? '' : fmtCountdown(rem),
      urgent: pReturn <= 0.85,
    });

    // Bare editorial choices 1-PRESS vs 2-WALK visible before clean loop settle
    const pOpt = ease.power3Out(prog(lt, 0.15, 0.45)) * (1 - ease.power3In(prog(lt, 1.55, 1.95)));
    if (pOpt > 0.04) {
      g.save();
      g.globalAlpha *= pOpt;
      text(g, '1 — PRESS ($1M)', 300, 1520, { size: 34, font: FONTS.ui, weight: 900, color: '#ef4444', isTitle: false });
      text(g, '2 — WALK AWAY', 780, 1520, { size: 34, font: FONTS.ui, weight: 900, color: '#7ee8ff', isTitle: false });
      g.restore();
    }

    editorialHeader(g, lt, 1.85, 'NO TAKING IT BACK', 'SO...', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.12,
      endFade: 0.25,
    });
  },
});
