// scenes/03_climax_loop.js — s012-s016 (2M ATM Crush -> Liquid Metallic Hydrogen -> MC Foreground / Astronaut BG -> LOOP_STATE)
import {
  E, FONTS, lerp, prog, ease, alpha, ring, text, registerShot,
} from '/engine/core.js';
import { blinkAt, drawFigureFront, POSES } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import {
  drawSpaceBackdrop,
  drawJupiterPlanet,
  drawAstronautSuitHero,
  drawMetallicHydrogenAbyss,
  drawSuitTelemetryHUD,
} from '/project/scenes/sets/_jupiter_assets.js';
import {
  LOOP_STATE,
  editorialHeader,
  drawOrbitLoopComposite,
} from '/project/scenes/_loop.js';

registerShot('s012', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pHeat = prog(lt, 0, dur);

    drawMetallicHydrogenAbyss(g, lt, gt, { W, H, horizonY: lerp(1420, 1140, pHeat), heat: 0.7 + 0.3 * pHeat });

    drawAstronautSuitHero(g, 540 + Math.sin(lt * 16) * 8, lerp(680, 860, pHeat), lerp(1.75, 2.15, pHeat), lt, gt, {
      expr: 'panic',
      pressureStrain: 0.4 + 0.4 * pHeat,
      rot: Math.sin(lt * 6) * 0.14,
      blink: blinkAt(lt, 1.3),
    });

    drawSuitTelemetryHUD(g, 'crush', 540, 1500, 0.96, lt, { progress: 1.0 });

    editorialHeader(g, lt, dur, '2,000,000 ATM · 10,000 °C', 'CRUSHING DEPTH', {
      kColor: '#fbbf24',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s013', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPlunge = prog(lt, 0, dur);

    drawMetallicHydrogenAbyss(g, lt, gt, { W, H, horizonY: lerp(1120, 960, pPlunge), heat: 1.15 });

    drawAstronautSuitHero(g, 540 + Math.sin(lt * 20) * 10, lerp(720, 960, pPlunge), lerp(2.0, 2.35, pPlunge), lt, gt, {
      expr: 'panic',
      pressureStrain: 0.85,
      rot: lerp(-0.15, 0.18, pPlunge),
      blink: false,
    });

    editorialHeader(g, lt, dur, 'COMPRESSED GAS', 'METALLIC HYDROGEN', {
      kColor: '#7ee8ff',
      hColor: '#ffffff',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s014', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pCrush = prog(lt, 0, dur);

    drawMetallicHydrogenAbyss(g, lt, gt, { W, H, horizonY: 1080, heat: 1.25 });

    // Suit implosion shockwave rings & heavy pressure strain
    const rPulse = 140 + ((lt * 220) % 280);
    ring(g, 540, 880, rPulse, 4, alpha('#ef4444', 0.65 * (1 - (rPulse - 140) / 280)));

    drawAstronautSuitHero(g, 540, 1080, lerp(2.75, 3.1, pCrush), lt, gt, {
      expr: 'panic',
      pressureStrain: 1.0,
      rot: Math.sin(lt * 14) * 0.08,
      blink: false,
    });

    editorialHeader(g, lt, dur, 'PAST GALILEO LIMIT', 'FLATTENED INSTANTLY', {
      kColor: '#fca5a5',
      hColor: '#ef4444',
      start: 0.10,
      endFade: 0.14,
    });
  },
});

registerShot('s015', {
  draw(g, lt, info) {
    const W = E.W, H = E.H, dur = info.dur, gt = info.globalT;
    const pPan = ease.out(prog(lt, 0, 1.35));
    const pDrift = prog(lt, 0, dur);

    drawSpaceBackdrop(g, gt, { W, H, camX: lerp(60, -60, pDrift), camY: 0, nebulaBoost: 1.15 });
    drawJupiterPlanet(g, lerp(540, 620, pPan), lerp(1120, 1260, pPan), lerp(580, 520, pPan), gt, {
      spinSpeed: 1.0,
      spotFocus: 0.2,
    });

    // Astronaut STILL falling in background behind MC!
    drawAstronautSuitHero(g, lerp(340, 420, pPan), lerp(520, 780, pDrift), lerp(1.15, 1.45, pDrift), lt, gt, {
      expr: 'shocked',
      rot: lerp(-0.32, -0.16, pPan),
      blink: blinkAt(lt, 1.1),
    });

    // Camera slides smooth to foreground MC (blue hoodie) narrating direct to viewer — ZERO news frame!
    const mcX = lerp(1280, 760, pPan);
    const mcY = 1760;
    drawFigureFront(g, {
      x: mcX,
      y: mcY,
      s: 2.35,
      pose: 'explain',
      expr: 'worried',
      talk: 0.75 + 0.25 * Math.sin(lt * 18),
      blink: blinkAt(lt, 1.5),
      outfit: HERO,
    });

    // Bare editorial choices in clean starry space above Jupiter limb
    const aOpt = ease.power3Out(prog(lt, 0.55, 1.05));
    if (aOpt > 0.04) {
      g.save();
      g.globalAlpha *= aOpt;
      text(g, '1 — JUMP ($1B)', 760, 450, { size: 34, font: FONTS.ui, weight: 900, color: '#fbbf24', shadow: ['rgba(0,0,0,0.95)', 0, 3, 10], isTitle: false });
      text(g, '2 — STAY IN ORBIT', 760, 515, { size: 34, font: FONTS.ui, weight: 900, color: '#7ee8ff', shadow: ['rgba(0,0,0,0.95)', 0, 3, 10], isTitle: false });
      g.restore();
    }

    editorialHeader(g, lt, dur, 'FOR $1,000,000,000', 'WOULD YOU JUMP?', {
      kColor: '#fbbf24',
      hColor: '#ffffff',
      start: 0.14,
      endFade: 0.14,
    });
  },
});

registerShot('s016', {
  draw(g, lt, info) {
    const dur = info.dur, gt = info.globalT;
    // MC slides smoothly out right while view locks cleanly into exact LOOP_STATE Frame 0!
    const pReturn = prog(lt, 0.0, dur);
    drawOrbitLoopComposite(g, gt, lt, {
      W: E.W,
      H: E.H,
      camX: lerp(-45, LOOP_STATE.cam.x, pReturn),
      camY: lerp(-35, LOOP_STATE.cam.y, pReturn),
      zoom: lerp(1.10, LOOP_STATE.cam.zoom, pReturn),
      astroX: LOOP_STATE.astronaut.x,
      astroY: LOOP_STATE.astronaut.y,
      astroScale: LOOP_STATE.astronaut.scale,
      astroRot: LOOP_STATE.astronaut.rot,
      expr: LOOP_STATE.astronaut.expr,
      blink: false,
    });

    // Foreground MC glides off right in first 0.45s so final frame matches Frame 0 pixel-for-pixel!
    if (lt < 0.48) {
      const pOut = ease.power3In(prog(lt, 0.0, 0.45));
      drawFigureFront(g, {
        x: lerp(760, 1340, pOut),
        y: 1760,
        s: 2.35,
        pose: 'explain',
        expr: 'worried',
        talk: 0.5,
        blink: false,
        outfit: HERO,
      });
    }
  },
});
