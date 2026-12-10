// scenes/_loop.js — Canonical LOOP_STATE anchor + shared space-Jupiter-astronaut composite & editorial header
import { FONTS, clamp, prog, ease, text } from '/engine/core.js';
import {
  JUPITER_LOOP_PERIOD,
  loopAngle,
  drawSpaceBackdrop,
  drawJupiterPlanet,
  drawAstronautSuitHero,
} from '/project/scenes/sets/_jupiter_assets.js';

export const LOOP_T = JUPITER_LOOP_PERIOD; // 44.36s exact
export const GY = 1760;

export const LOOP_STATE = {
  jupiter: {
    x: 620,
    y: 1260,
    r: 520,
  },
  astronaut: {
    x: 420,
    y: 780,
    scale: 1.55,
    rot: -0.16,
    expr: 'shocked',
  },
  cam: {
    x: 0,
    y: 0,
    zoom: 1.0,
  },
};

export function loopPhase(k, globalT, offset = 0) {
  return loopAngle(globalT, k, offset);
}

export function editorialHeader(g, lt, dur, kicker, headline, opt = {}) {
  const {
    kColor = '#7ee8ff',
    hColor = '#ffffff',
    kSize = 30,
    hSize = 62,
    start = 0.08,
    endFade = 0.14,
  } = opt;

  if (lt < start || lt > dur - 0.06) return;
  const pIn = ease.power4Out(prog(lt, start, start + 0.18));
  const pOut = lt > dur - endFade ? 1 - ease.power3In(prog(lt, dur - endFade, dur - 0.06)) : 1;
  const a = clamp(pIn * pOut, 0, 1);
  if (a <= 0.02) return;

  const slideY = (1 - pIn) * 18;
  g.save();
  g.globalAlpha *= a;
  if (kicker) {
    text(g, kicker, 540, 210 + slideY * 0.6, {
      size: kSize, weight: 800, color: kColor, font: FONTS.ui,
      spacing: 4.0, shadow: ['rgba(0,0,0,0.88)', 0, 3, 10], isTitle: false,
    });
  }
  if (headline) {
    text(g, headline, 540, 280 + slideY, {
      size: hSize, weight: 900, color: hColor, font: FONTS.title,
      spacing: 2, shadow: ['rgba(0,0,0,0.92)', 0, 5, 16], isTitle: true,
    });
  }
  g.restore();
}

export function drawOrbitLoopComposite(g, gt, lt, opt = {}) {
  const {
    W = 1080,
    H = 1920,
    camX = 0,
    camY = 0,
    zoom = 1.0,
    astroX = LOOP_STATE.astronaut.x,
    astroY = LOOP_STATE.astronaut.y,
    astroScale = LOOP_STATE.astronaut.scale,
    astroRot = LOOP_STATE.astronaut.rot,
    expr = LOOP_STATE.astronaut.expr,
    blink = false,
  } = opt;

  g.save();
  g.translate(W * 0.5, H * 0.52);
  g.scale(zoom, zoom);
  g.translate(-W * 0.5 + camX, -H * 0.52 + camY);

  drawSpaceBackdrop(g, gt, { W, H, camX, camY, nebulaBoost: 1.15 });
  drawJupiterPlanet(g, LOOP_STATE.jupiter.x, LOOP_STATE.jupiter.y, LOOP_STATE.jupiter.r, gt, {
    spinSpeed: 1.0,
    spotFocus: 0.2,
  });
  drawAstronautSuitHero(g, astroX, astroY, astroScale, lt, gt, {
    expr,
    rot: astroRot,
    blink,
  });

  g.restore();
}
