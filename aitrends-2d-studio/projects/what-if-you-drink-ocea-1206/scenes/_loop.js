// scenes/_loop.js — Canonical LOOP_STATE anchor + shared loop raft & editorial header helpers
import { FONTS, clamp, lerp, prog, ease, alpha, text, rr } from '/engine/core.js';
import { POSES, drawFigure } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import {
  OCEAN_LOOP_PERIOD,
  loopAngle,
  drawMidnightOceanWorld,
  drawSurvivalLifeboat,
  drawSeawaterCup,
} from '/project/scenes/sets/_ocean_assets.js';

export const LOOP_T = OCEAN_LOOP_PERIOD; // 27.70s exact
export const GY = 1760;

export const LOOP_STATE = {
  ocean: {
    horizonY: 840,
    storm: 0.25,
    lunarBoost: 1.0,
    swellAmp: 1.0,
  },
  raft: {
    x: 540,
    y: 1210,
    scale: 1.62,
  },
  hero: {
    localX: -16,
    localY: 112,
    scale: 1.25,
    expr: 'skeptical',
    faceDir: 1,
  },
  cup: {
    localX: 54,
    localY: -44,
    scale: 0.56,
    fill: 0.82,
    showIons: 0.85,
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

// Clean Zero-Slop editorial two-line header (Y = 200-340 safe zone)
export function editorialHeader(g, lt, dur, kicker, headline, opt = {}) {
  const {
    kColor = '#7ee8ff',
    hColor = '#ffffff',
    kSize = 30,
    hSize = 64,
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
    text(g, kicker, 540, 212 + slideY * 0.6, {
      size: kSize,
      weight: 800,
      color: kColor,
      font: FONTS.ui,
      spacing: 4.5,
      shadow: ['rgba(0,0,0,0.85)', 0, 3, 10],
      isTitle: false,
    });
  }
  if (headline) {
    text(g, headline, 540, 282 + slideY, {
      size: hSize,
      weight: 900,
      color: hColor,
      font: FONTS.title,
      spacing: 2,
      shadow: ['rgba(0,0,0,0.92)', 0, 5, 16],
      isTitle: true,
    });
  }
  g.restore();
}

// Shared exact hero-in-raft render used by s001 (start) and s013 (loop return)
export function drawHeroRaftComposite(g, gt, lt, opt = {}) {
  const {
    W = 1080,
    H = 1920,
    camX = 0,
    camY = 0,
    zoom = 1.0,
    expr = LOOP_STATE.hero.expr,
    blink = false,
    talk = 0,
    cupFill = LOOP_STATE.cup.fill,
    cupTilt = 0,
    cupTremor = 0,
    cupLiftY = 0,
    storm = LOOP_STATE.ocean.storm,
  } = opt;

  g.save();
  g.translate(W * 0.5, H * 0.54);
  g.scale(zoom, zoom);
  g.translate(-W * 0.5 + camX, -H * 0.54 + camY);

  drawMidnightOceanWorld(g, gt, {
    W,
    H,
    horizonY: LOOP_STATE.ocean.horizonY,
    storm,
    lunarBoost: LOOP_STATE.ocean.lunarBoost,
    swellAmp: LOOP_STATE.ocean.swellAmp,
    camX,
    camY,
  });

  drawSurvivalLifeboat(g, LOOP_STATE.raft.x, LOOP_STATE.raft.y, LOOP_STATE.raft.scale, gt, {
    emptyCanteen: true,
    withPaddle: true,
    withPassengerFn: (ctx) => {
      drawFigure(ctx, {
        x: LOOP_STATE.hero.localX,
        y: LOOP_STATE.hero.localY,
        s: LOOP_STATE.hero.scale,
        pose: POSES.sitBack,
        expr,
        blink,
        talk,
        look: [0.6, 0.2],
        outfit: HERO,
        faceDir: LOOP_STATE.hero.faceDir,
      });
      drawSeawaterCup(
        ctx,
        LOOP_STATE.cup.localX,
        LOOP_STATE.cup.localY + cupLiftY,
        LOOP_STATE.cup.scale,
        lt,
        gt,
        {
          fill: cupFill,
          showIons: LOOP_STATE.cup.showIons,
          tilt: cupTilt,
          tremor: cupTremor,
        },
      );
    },
  });

  g.restore();
}
