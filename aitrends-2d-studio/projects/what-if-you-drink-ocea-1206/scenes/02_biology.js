// scenes/02_biology.js — s004 (Osmosis), s005 (Fluid Balance), s006 (Tilted Cup), s007 (Thirstier)
import {
  E, FONTS, clamp, lerp, prog, ease, alpha, radGrad, text, rr, registerShot,
} from '/engine/core.js';
import { blinkAt, bigFace, drawFigure, POSES } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { drawHumanAnatomyLayer } from '/engine/anatomy.js';
import {
  drawMidnightOceanWorld,
  drawSurvivalLifeboat,
  drawSeawaterCup,
  drawCellularOsmosis,
  drawDehydrationHUD,
} from '/project/scenes/sets/_ocean_assets.js';
import { loopPhase, editorialHeader } from '/project/scenes/_loop.js';

registerShot('s004', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pOsm = prog(lt, 0.05, dur);

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 940,
      storm: 0.25,
      lunarBoost: 0.7,
      macroBlur: 0.85,
      camX: lt * 24,
      camY: 0,
    });
    g.fillStyle = alpha('#030816', 0.72);
    g.fillRect(0, 0, W, H);

    const chamberScale = lerp(1.24, 1.38, ease.power3Out(pOsm));
    drawCellularOsmosis(g, 540, 960, chamberScale, lt, gt, {
      crenation: lerp(0.06, 0.65, ease.inOut(pOsm)),
      ionDensity: lerp(0.45, 1.0, pOsm),
      waterEfflux: lerp(0.3, 1.0, pOsm),
    });

    editorialHeader(g, lt, dur, 'HYPERTONIC PLASMA', 'CELLULAR OSMOSIS', {
      kColor: '#7ee8ff',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s005', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pFill = prog(lt, 0.08, dur - 0.20);
    const pCam = ease.power3Out(prog(lt, 0, dur));

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 940,
      storm: 0.3,
      lunarBoost: 1.25,
      macroBlur: 0.15,
      swellAmp: 1.35,
      camX: lt * 135,
      camY: -lt * 48,
    });
    g.fillStyle = alpha('#030814', 0.36);
    g.fillRect(0, 0, W, H);

    // Shriveling cells clearly active behind HUD for rich biological motion energy
    g.save();
    g.globalAlpha = 0.65;
    drawCellularOsmosis(g, 540, lerp(975, 900, pCam), lerp(1.32, 1.58, pCam), lt + 1.4, gt, {
      crenation: lerp(0.65, 1.0, pFill),
      ionDensity: 1.0,
      waterEfflux: 1.0,
      showChamber: false,
    });
    g.restore();

    const hudScale = lerp(0.92, 1.06, pCam);
    const hudY = lerp(1005, 965, pCam);
    drawDehydrationHUD(g, 'fluid_balance', 540, hudY, hudScale, lt, { progress: pFill });

    editorialHeader(g, lt, dur, 'WATER NEEDED TO EXCRETE SALT', '-500 mL NET DEFICIT', {
      kColor: '#fbbf24',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s006', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pDolly = ease.power3Out(prog(lt, 0, dur));
    const zoom = lerp(1.42, 1.56, pDolly);

    g.save();
    g.translate(W * 0.5, H * 0.56);
    g.scale(zoom, zoom);
    g.translate(-W * 0.5, -H * 0.56);

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 840,
      storm: 0.3,
      lunarBoost: 0.95,
      camX: Math.sin(loopPhase(18, gt)) * 10,
      camY: 0,
    });

    drawSurvivalLifeboat(g, 540, 1220, 1.62, gt, {
      emptyCanteen: true,
      withPaddle: true,
      withPassengerFn: (ctx) => {
        drawFigure(ctx, {
          x: -18,
          y: 112,
          s: 1.25,
          pose: POSES.sitBack,
          expr: lt > 1.0 ? 'nervous' : 'skeptical',
          blink: blinkAt(lt, 0.9),
          look: [0.4, 0.1],
          outfit: HERO,
          faceDir: 1,
        });
        // Nearly empty cup tilted sharply
        drawSeawaterCup(ctx, 56, -64, 0.56, lt, gt, {
          fill: lerp(0.28, 0.10, prog(lt, 0.2, 1.4)),
          showIons: 0.65,
          tilt: lerp(0.18, 0.52, ease.power2Out(prog(lt, 0.15, 1.2))),
        });
      },
    });
    g.restore();

    editorialHeader(g, lt, dur, 'NET HYDRATION', 'ZERO', {
      kColor: '#94a3b8',
      hColor: '#ef4444',
      start: 0.12,
      endFade: 0.14,
    });
  },
});

registerShot('s007', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPush = ease.power3Out(prog(lt, 0, dur));

    drawMidnightOceanWorld(g, gt, {
      W,
      H,
      horizonY: 880,
      storm: 0.4,
      lunarBoost: 0.75,
      macroBlur: 0.72,
      camX: 0,
      camY: 0,
    });

    g.fillStyle = radGrad(g, 540, 880, 120, 920, [
      alpha('#020617', 0.15),
      alpha('#020617', 0.80),
    ]);
    g.fillRect(0, 0, W, H);

    // Subtle dehydrated throat glow behind collar (positioned above bottom telemetry)
    g.save();
    g.translate(540, 800);
    g.scale(lerp(1.0, 1.08, pPush), lerp(1.0, 1.08, pPush));
    bigFace(g, 0, 0, 275, {
      outfit: HERO,
      expr: lt > 0.85 ? 'scared' : 'worried',
      blink: blinkAt(lt, 1.0),
      look: [0.0, 0.15],
      rimColor: '#ffaa00',
      rim2: { color: '#ef4444', side: 1 },
    });
    g.restore();

    // Clean bare floating deficit telemetry well below hoodie collar
    const aStat = ease.power3Out(prog(lt, 0.35, 0.85));
    if (aStat > 0.05) {
      g.save();
      g.globalAlpha = aStat;
      text(g, 'PLASMA WATER DROPPING', 540, 1385, {
        size: 30, font: FONTS.ui, weight: 800, color: '#94a3b8', spacing: 3.5, isTitle: false,
      });
      text(g, '-500 mL / LITER', 540, 1450, {
        size: 46, font: FONTS.title, weight: 900, color: '#ef4444', isTitle: false,
      });
      g.restore();
    }

    editorialHeader(g, lt, dur, 'OSMOTIC DEHYDRATION', 'EVEN THIRSTIER', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});
