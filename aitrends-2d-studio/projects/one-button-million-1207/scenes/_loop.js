// scenes/_loop.js — Canonical LOOP_STATE anchor + shared desk composite & editorial header
import { FONTS, clamp, prog, ease, text } from '/engine/core.js';
import { POSES, drawFigure } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import {
  BUTTON_LOOP_PERIOD,
  loopAngle,
  drawMidnightRoomWorld,
  drawMillionButtonCase,
} from '/project/scenes/sets/_button_assets.js';

export const LOOP_T = BUTTON_LOOP_PERIOD; // 36.12s exact
export const GY = 1760;

export const LOOP_STATE = {
  room: {
    tableY: 1280,
    warmth: 0.0,
    crimsonGlow: 0.42,
  },
  hero: {
    x: 245,
    y: 1280,
    scale: 1.95,
    expr: 'worried',
    faceDir: 1,
  },
  button: {
    x: 725,
    y: 1215,
    scale: 1.24,
    glassOpen: 0.92,
    pressDepth: 0.0,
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

export function drawDeskHeroButtonComposite(g, gt, lt, opt = {}) {
  const {
    W = 1080,
    H = 1920,
    camX = 0,
    camY = 0,
    zoom = 1.0,
    expr = LOOP_STATE.hero.expr,
    blink = false,
    glassOpen = LOOP_STATE.button.glassOpen,
    pressDepth = LOOP_STATE.button.pressDepth,
    countdownText = '',
    urgent = false,
  } = opt;

  g.save();
  g.translate(W * 0.5, H * 0.54);
  g.scale(zoom, zoom);
  g.translate(-W * 0.5 + camX, -H * 0.54 + camY);

  drawMidnightRoomWorld(g, gt, {
    W,
    H,
    tableY: LOOP_STATE.room.tableY,
    warmth: LOOP_STATE.room.warmth,
    crimsonGlow: urgent ? 0.65 : LOOP_STATE.room.crimsonGlow,
    camX,
    camY,
  });

  // HERO standing behind/beside desk reaching toward the button case (clipped cleanly at tabletop)
  g.save();
  g.beginPath();
  g.rect(0, 0, W, LOOP_STATE.room.tableY - camY * 0.7);
  g.clip();
  drawFigure(g, {
    x: LOOP_STATE.hero.x,
    y: LOOP_STATE.hero.y + 185,
    s: LOOP_STATE.hero.scale,
    pose: POSES.reach,
    expr,
    blink,
    look: [0.6, 0.25],
    outfit: HERO,
    faceDir: LOOP_STATE.hero.faceDir,
  });
  g.restore();

  drawMillionButtonCase(g, LOOP_STATE.button.x, LOOP_STATE.button.y - camY * 0.7, LOOP_STATE.button.scale, lt, gt, {
    glassOpen,
    pressDepth,
    countdownText,
    urgent,
  });

  g.restore();
}
