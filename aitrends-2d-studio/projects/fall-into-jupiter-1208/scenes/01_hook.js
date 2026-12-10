// scenes/01_hook.js — s001-s006 (Orbit Drop -> 2.53g Gravity -> -145 C Frost -> 600 km/h Shear)
import {
  E, lerp, prog, ease, alpha, radGrad, registerShot,
} from '/engine/core.js';
import { blinkAt } from '/engine/rig2d.js';
import {
  drawSpaceBackdrop,
  drawJupiterPlanet,
  drawAstronautSuitHero,
  drawJupiterStormAbyss,
  drawSuitTelemetryHUD,
} from '/project/scenes/sets/_jupiter_assets.js';
import {
  LOOP_STATE,
  editorialHeader,
  drawOrbitLoopComposite,
} from '/project/scenes/_loop.js';

registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.dur, gt = info.globalT;
    const pPush = prog(lt, 0, dur);
    drawOrbitLoopComposite(g, gt, lt, {
      W: E.W,
      H: E.H,
      camX: lerp(0, -65, pPush),
      camY: lerp(0, -85, pPush),
      zoom: lerp(1.0, 1.22, pPush),
      astroX: lerp(LOOP_STATE.astronaut.x, 480, pPush),
      astroY: lerp(LOOP_STATE.astronaut.y, 880, pPush),
      astroRot: lerp(LOOP_STATE.astronaut.rot, 0.08, pPush),
      expr: 'shocked',
      blink: blinkAt(lt, 1.4),
    });

    editorialHeader(g, lt, dur, 'GAS GIANT FREEFALL', 'FALLING INTO JUPITER', {
      kColor: '#7ee8ff',
      hColor: '#fbbf24',
      start: 0.16,
      endFade: 0.14,
    });
  },
});

registerShot('s002', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pDrop = prog(lt, 0, dur);

    drawSpaceBackdrop(g, gt, { W, H, camX: lerp(-50, 50, pDrop), camY: lerp(-80, 120, pDrop), nebulaBoost: 1.0 });
    drawJupiterPlanet(g, 540, lerp(1440, 1180, pDrop), lerp(680, 920, pDrop), gt, { spinSpeed: 1.4, spotFocus: 0.5 });

    drawAstronautSuitHero(g, lerp(480, 540, pDrop), lerp(640, 960, pDrop), lerp(1.6, 1.95, pDrop), lt, gt, {
      expr: 'scared',
      rot: lerp(0.12, -0.18, pDrop),
      blink: blinkAt(lt, 1.1),
    });

    drawSuitTelemetryHUD(g, 'descent', 540, 1490, 0.96, lt, { progress: prog(lt, 0.05, 0.55) });

    editorialHeader(g, lt, dur, 'SURFACE GRAVITY 24.79 m/s²', '2.53× EARTH PULL', {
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
    const pDive = prog(lt, 0, dur);

    drawSpaceBackdrop(g, gt, { W, H, camX: lerp(40, -60, pDive), camY: lerp(60, 220, pDive), nebulaBoost: 0.8 });
    // Jupiter Great Red Spot filling horizon below
    drawJupiterPlanet(g, 540, lerp(1280, 980, pDive), lerp(960, 1340, pDive), gt, { spinSpeed: 1.8, spotFocus: 0.9 });

    drawAstronautSuitHero(g, 540 + Math.sin(lt * 4.5) * 28, lerp(780, 920, pDive), lerp(1.85, 2.25, pDive), lt, gt, {
      expr: 'panic',
      rot: lerp(-0.18, 0.24, pDive),
      blink: blinkAt(lt, 1.3),
    });

    editorialHeader(g, lt, dur, 'ACCELERATING', 'NO PARACHUTE', {
      kColor: '#fca5a5',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s004', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pFrost = prog(lt, 0.10, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.08, lightning: 0.0, windAmp: 1.25 });

    drawAstronautSuitHero(g, 540 + Math.sin(lt * 8) * 14, lerp(920, 860, pFrost), lerp(2.2, 2.55, pFrost), lt, gt, {
      expr: 'scared',
      frost: pFrost * 0.92,
      rot: Math.sin(lt * 5) * 0.12,
      blink: blinkAt(lt, 1.2),
    });

    drawSuitTelemetryHUD(g, 'descent', 540, 1490, 0.96, lt, { progress: 1.0 });

    editorialHeader(g, lt, dur, 'UPPER AMMONIA CLOUDS', '-145 °C FREEZE', {
      kColor: '#7ee8ff',
      hColor: '#bae6fd',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s005', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pShear = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.28, lightning: 0.0, windAmp: 1.5 });

    drawAstronautSuitHero(g, lerp(340, 740, pShear), 920 + Math.sin(lt * 10) * 24, 2.05, lt, gt, {
      expr: 'panic',
      frost: 0.90,
      rot: lerp(-0.42, 0.38, pShear),
      blink: blinkAt(lt, 1.0),
    });

    editorialHeader(g, lt, dur, 'SUPERSONIC JET STREAM', 'WIND SHEAR', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s006', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPush = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.42, lightning: 0.0, windAmp: 1.65 });

    // Tight frosted suit close-up in 600 km/h gale
    drawAstronautSuitHero(g, 540 + Math.sin(lt * 18) * 10, 1140, lerp(2.95, 3.25, pPush), lt, gt, {
      expr: 'panic',
      frost: 0.95,
      rot: Math.cos(lt * 11) * 0.07,
      blink: blinkAt(lt, 1.4),
    });

    editorialHeader(g, lt, dur, 'AMMONIA GALE', '600 KM/H', {
      kColor: '#7ee8ff',
      hColor: '#ef4444',
      start: 0.08,
      endFade: 0.14,
    });
  },
});
