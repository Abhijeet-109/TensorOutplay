// scenes/03_climax_loop.js — s008-s013 culminating in exact LOOP_STATE return
import {
  E, FONTS, clamp, lerp, prog, ease, alpha, radGrad, seg, circle, ring, text, registerShot,
} from '/engine/core.js';
import { blinkAt, bigFace, drawFigure, POSES } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import { drawNervousSystemAnatomy, drawHandGrip } from '/engine/longform.js';
import {
  drawMidnightOceanWorld,
  drawSurvivalLifeboat,
  drawSeawaterCup,
  drawDehydrationHUD,
} from '/project/scenes/sets/_ocean_assets.js';
import {
  LOOP_STATE,
  loopPhase,
  editorialHeader,
  drawHeroRaftComposite,
} from '/project/scenes/_loop.js';

registerShot('s008', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    // Inverse zoom arrival: wide pull back revealing vast lonely ocean
    const pPull = ease.power3Out(prog(lt, 0, dur));
    const zoom = lerp(1.22, 0.88, pPull);

    g.save();
    g.translate(W * 0.5, H * 0.52);
    g.scale(zoom, zoom);
    g.translate(-W * 0.5, -H * 0.52);

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 790,
      storm: 0.42,
      lunarBoost: 1.0,
      swellAmp: 1.25,
      camX: lerp(-24, 18, pPull),
      camY: 0,
    });

    drawSurvivalLifeboat(g, 540, 1260, 1.05, gt, {
      heave: 1.25,
      emptyCanteen: true,
      withPaddle: true,
      withPassengerFn: (ctx) => {
        drawFigure(ctx, {
          x: -14,
          y: 112,
          s: 1.22,
          pose: POSES.sitBack,
          expr: 'worried',
          blink: blinkAt(lt, 1.2),
          outfit: HERO,
          faceDir: 1,
        });
      },
    });
    g.restore();

    editorialHeader(g, lt, dur, 'ADRIFT AT SEA', 'DAY 03', {
      kColor: '#94a3b8',
      hColor: '#ffffff',
      start: 0.12,
      endFade: 0.14,
    });
  },
});

registerShot('s009', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPan = ease.inOut(prog(lt, 0, dur));

    // Aerial drone top-down pelagic water field
    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: -120, // fill entire frame with deep undulating dark-cyan waves
      storm: 0.35,
      lunarBoost: 0.9,
      swellAmp: 1.15,
      camX: lerp(-65, 65, pPan),
      camY: lerp(-35, 35, pPan),
    });

    // Subtle aerial drift vignette
    g.fillStyle = radGrad(g, 540, 960, 180, 980, [
      alpha('#020617', 0.0),
      alpha('#020617', 0.65),
    ]);
    g.fillRect(0, 0, W, H);

    const zoom = lerp(1.06, 0.92, pPan);
    g.save();
    g.translate(540, 980);
    g.rotate(lerp(-0.18, 0.14, pPan));
    g.scale(zoom, zoom);
    drawSurvivalLifeboat(g, 0, 0, 1.65, gt, {
      topDown: true,
      heave: 1.1,
      withPassengerFn: (ctx) => {
        circle(ctx, 0, 2, 26, '#1e56a0');
        circle(ctx, 0, -4, 17, '#0e0b12');
        ring(ctx, 0, -4, 18, 2.8, '#ffaa00');
      },
    });
    g.restore();

    editorialHeader(g, lt, dur, 'NO RAIN · NO RESCUE', 'ENDLESS OCEAN', {
      kColor: '#7ee8ff',
      hColor: '#ffffff',
      start: 0.12,
      endFade: 0.14,
    });
  },
});

registerShot('s010', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPush = ease.power3Out(prog(lt, 0, dur));

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 860,
      storm: 0.3,
      lunarBoost: 1.1,
      macroBlur: 0.35,
      swellAmp: 1.25,
      camX: lerp(95, -95, pPush),
      camY: lerp(24, -24, pPush),
    });

    g.fillStyle = radGrad(g, 540, 960, 160, 920, [
      alpha('#020617', 0.05),
      alpha('#020617', 0.50),
    ]);
    g.fillRect(0, 0, W, H);

    const cupScale = lerp(2.02, 2.62, pPush);
    const cupCenterY = lerp(1005, 938, pPush);
    const tremor = lerp(0.15, 0.58, prog(lt, 0.8, dur));
    g.save();
    g.translate(540, cupCenterY);
    g.scale(cupScale / 2.4, cupScale / 2.4);
    drawSeawaterCup(g, 0, -40, 2.4, lt, gt, {
      fill: 0.82,
      showIons: 1.0,
      tremor,
      glowBoost: 1.2,
    });
    drawHandGrip(g, 0, 170, {
      s: 2.3,
      sleeveColor: HERO.color,
      rim: HERO.rim,
    });
    g.restore();

    editorialHeader(g, lt, dur, '35 g/L DISSOLVED SALT', 'ONE CUP OF SEAWATER', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.14,
      endFade: 0.14,
    });
  },
});

registerShot('s011', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pZoom = ease.power3Out(prog(lt, 0, dur));

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 920,
      storm: 0.35,
      lunarBoost: 0.55,
      macroBlur: 0.9,
      camX: 0,
      camY: 0,
    });
    g.fillStyle = alpha('#040916', 0.80);
    g.fillRect(0, 0, W, H);

    // Center pharynx/throat on X-ray figure
    const sc = lerp(2.55, 2.95, pZoom);
    drawHumanAnatomyLayer(g, 'xray', 540, 1740, sc, lt);

    // Parched crimson-amber throat glow pulse
    const pulse = 0.55 + 0.45 * Math.sin(lt * 9.0);
    const tg = radGrad(g, 540, 910, 12, 165, [
      alpha('#ef4444', 0.62 * pulse),
      alpha('#f97316', 0.30 * pulse),
      alpha('#ef4444', 0),
    ]);
    circle(g, 540, 910, 165, tg);
    ring(g, 540, 910, 42 + pulse * 26, 3.0, alpha('#fbbf24', 0.65 * pulse));

    editorialHeader(g, lt, dur, 'SEVERE DEHYDRATION', 'THROAT IS BEGGING', {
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
    const pProg = prog(lt, 0.08, dur - 0.16);
    const tremorX = Math.sin(lt * 28.0) * 4.5;
    const tremorY = Math.cos(lt * 34.0) * 3.5;

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 920,
      storm: 0.45,
      lunarBoost: 0.55,
      macroBlur: 0.9,
      camX: 0,
      camY: 0,
    });
    g.fillStyle = alpha('#030816', 0.84);
    g.fillRect(0, 0, W, H);

    // Cranial nervous system hypernatremia spikes in upper-middle graphic tier
    drawNervousSystemAnatomy(g, 540 + tremorX, 1140 + tremorY, 1.95, lt, {
      pulseColor: '#ef4444',
      alertColor: '#f59e0b',
      tremor: 0.85,
    });

    // Survival clock comparison cleanly anchored in lower graphic tier (Y=1260)
    drawDehydrationHUD(g, 'survival_clock', 540, 1275, 0.86, lt, { progress: pProg });

    editorialHeader(g, lt, dur, 'HYPERNATREMIA Na+ > 160 mmol/L', 'LOSING THE ARGUMENT', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s013', {
  draw(g, lt, info) {
    const dur = info.dur, gt = info.globalT;
    // Phase 1 (0..1.75s): Intense close-in push on raft/hero raising cup
    // Phase 2 (1.75..2.92s = dur): Smooth ease.inOut settle returning pixel-for-pixel to LOOP_STATE!
    const pApproach = ease.power2Out(prog(lt, 0.0, 1.45));
    const pReturn = ease.inOut(prog(lt, 1.65, dur));

    const zoomClose = lerp(1.38, 1.56, pApproach);
    const zoom = lerp(zoomClose, LOOP_STATE.cam.zoom, pReturn);

    const camCloseX = lerp(24, -10, pApproach);
    const camCloseY = lerp(-40, -140, pApproach);
    const camX = lerp(camCloseX, LOOP_STATE.cam.x, pReturn);
    const camY = lerp(camCloseY, LOOP_STATE.cam.y, pReturn);

    const cupLiftY = lerp(-46, 0, pReturn);
    const cupTilt = lerp(-0.14, 0, pReturn);
    const cupTremor = lerp(0.55, 0.0, pReturn);
    const expr = pReturn > 0.72 ? LOOP_STATE.hero.expr : (lt > 0.6 ? 'panic' : 'worried');

    drawHeroRaftComposite(g, gt, lt, {
      W: E.W,
      H: E.H,
      camX,
      camY,
      zoom,
      expr,
      blink: pReturn > 0.85 ? false : blinkAt(lt, 0.9),
      cupLiftY,
      cupTilt,
      cupTremor,
    });

    // Header exits by 1.65s so final 1.27s return into Frame 0 has ZERO floating text overlap!
    editorialHeader(g, lt, 1.70, 'ONE SIP MAKES IT WORSE', 'HOW DESPERATE?', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.14,
      endFade: 0.25,
    });
  },
});
