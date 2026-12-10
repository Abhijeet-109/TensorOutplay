// scenes/02_storm.js — s007-s011 (0% Sunlight -> Pitch Black -> 10x Lightning -> No Ground)
import {
  E, FONTS, lerp, prog, alpha, circle, text, registerShot,
} from '/engine/core.js';
import { blinkAt } from '/engine/rig2d.js';
import {
  drawAstronautSuitHero,
  drawJupiterStormAbyss,
  drawSuitTelemetryHUD,
} from '/project/scenes/sets/_jupiter_assets.js';
import { editorialHeader } from '/project/scenes/_loop.js';

registerShot('s007', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pDark = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: lerp(0.35, 0.94, pDark), lightning: 0.0, windAmp: 1.25 });

    drawAstronautSuitHero(g, 540 + Math.sin(lt * 4) * 18, lerp(820, 960, pDark), lerp(2.15, 1.65, pDark), lt, gt, {
      expr: 'worried',
      frost: 0.65,
      rot: lerp(-0.1, 0.15, pDark),
      blink: blinkAt(lt, 1.2),
    });

    editorialHeader(g, lt, dur, '100 KM DEEP', 'SUNLIGHT VANISHES', {
      kColor: '#94a3b8',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s008', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pDrift = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.98, lightning: 0.0, windAmp: 1.35 });

    // Faint cyan chest light halo in pitch black
    circle(g, 540, 880, 170, alpha('#38bdf8', 0.12));
    drawAstronautSuitHero(g, lerp(510, 570, pDrift), lerp(900, 940, pDrift), lerp(1.9, 2.15, pDrift), lt, gt, {
      expr: 'scared',
      frost: 0.4,
      rot: lerp(0.08, -0.08, pDrift),
      blink: false,
    });

    editorialHeader(g, lt, dur, '0% SUNLIGHT', 'PITCH BLACK', {
      kColor: '#38bdf8',
      hColor: '#ffffff',
      start: 0.08,
      endFade: 0.12,
    });
  },
});

registerShot('s009', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pBolt = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.92, lightning: 1.0, windAmp: 1.5 });

    drawAstronautSuitHero(g, 540 + Math.sin(lt * 12) * 24, lerp(860, 980, pBolt), lerp(1.75, 2.15, pBolt), lt, gt, {
      expr: 'shocked',
      frost: 0.25,
      rot: lerp(-0.22, 0.26, pBolt),
      blink: blinkAt(lt, 1.5),
    });

    editorialHeader(g, lt, dur, '10× EARTH ENERGY', 'MEGA-LIGHTNING', {
      kColor: '#d8b4fe',
      hColor: '#a855f7',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s010', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPull = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.85, lightning: 0.15, windAmp: 1.25 });

    drawAstronautSuitHero(g, 540, lerp(780, 900, pPull), lerp(2.15, 1.65, pPull), lt, gt, {
      expr: 'worried',
      rot: lerp(0.1, -0.05, pPull),
      blink: blinkAt(lt, 1.0),
    });

    editorialHeader(g, lt, dur, 'BRACING FOR IMPACT', 'WAIT FOR GROUND', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s011', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pRev = prog(lt, 0, dur);

    drawJupiterStormAbyss(g, lt, gt, { W, H, darkness: 0.78, lightning: 0.0, windAmp: 1.35 });

    drawAstronautSuitHero(g, lerp(480, 580, pRev), lerp(760, 980, pRev), lerp(1.75, 1.35, pRev), lt, gt, {
      expr: 'shocked',
      rot: lerp(-0.08, 0.22, pRev),
      blink: blinkAt(lt, 1.1),
    });

    drawSuitTelemetryHUD(g, 'crush', 540, 1480, 0.96, lt, { progress: prog(lt, 0.1, 0.6) });

    editorialHeader(g, lt, dur, 'ZERO ROCKY SURFACE', 'NO SOLID GROUND', {
      kColor: '#7ee8ff',
      hColor: '#fbbf24',
      start: 0.08,
      endFade: 0.14,
    });
  },
});
