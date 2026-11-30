// scenes/shots/03_tides.js — Shots s06..s10: Jake beach false calm -> Wrong! -> 70% tides -> bulge collapse -> mega tsunami
import {
  clamp, lerp, prog, ease, alpha,
  seg, circle, ring, glow, text, FONTS,
  cameraRig, layer, talkAmount, registerShot,
} from '/engine/core.js';
import { drawFigure, drawFigureFront, drawSeatedFigure, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO, JAKE } from '/project/scenes/cast.js';
import {
  cosmicBackdrop, drawBeachBoardwalk, drawTidalEarth, drawDetailedMoon, measuredChip,
} from '/project/scenes/sets/_moon_props.js';

const W = 1080, H = 1920, GY = H - 160;

// s06 (13.70 - 16.30): "Jake thinks that just means calmer beaches."
registerShot('s06', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyOut', { amt: 0.75, drift: 0.25 });
    const chairX = W * 0.36;
    const seatY = GY - 116; // Matches drawBeachBoardwalk chair seat height cleanly

    layer(g, cam, 0.3, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.3, moonWash: 0.2 }));
    layer(g, cam, 0.9, () => {
      drawBeachBoardwalk(g, W, H, GY, info.globalT, {
        darkProg: 0.35, tsunamiProg: 0, chairX, chairScale: 1.25, showChair: true,
      });
    });
    layer(g, cam, 1.0, () => {
      // Visible chair is already drawn inside drawBeachBoardwalk BEFORE drawSeatedFigure
      drawSeatedFigure(g, {
        outfit: JAKE, x: chairX + 18, y: GY - 18, s: 1.5, facing: 1,
        expr: 'smirk', pose: breathe(POSES.sitBack, t, 1.0, 6),
        blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#ffd070', dir: [0.8, -0.5] },
      }, seatY + 35);
    });

    hudHeader(g, t, {
      title: 'COASTAL FORECAST',
      status: 'CALMER BEACHES?',
      dotColor: '#7ee8ff',
      y: 235,
    });
  },
});

// s07 (16.30 - 17.40): "Wrong!"
registerShot('s07', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'impact', { amt: 1.2, drift: 0.1 });

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.85, moonWash: 0 }));
    layer(g, cam, 1.0, () => {
      const mx = W * 0.5;
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(mx, GY + 2, 72, 12, 0, 0, Math.PI * 2); g.fill();
      drawFigureFront(g, {
        outfit: HERO, x: mx, y: GY, s: 2.05,
        expr: 'shocked', blink: blinkAt(t), talk: talkAmount(info.globalT),
        shrug: 0.45, tilt: -0.05, waveR: 0.55,
        rim: { color: '#ef4444' },
      });

      const pop = ease.outBack(prog(t, 0.04, 0.28));
      g.save();
      g.translate(W / 2, 540);
      g.scale(pop, pop);
      text(g, 'WRONG.', 0, 0, {
        size: 136, font: FONTS.title, weight: 700, color: '#ef4444',
        glow: 32, glowColor: 'rgba(239,68,68,0.65)', spacing: 4,
      });
      g.restore();
    });
  },
});

// s08 (17.40 - 20.25): "The Moon drives 70% of Earth's tides."
registerShot('s08', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(t, dur, 'dollyIn', { amt: 0.9, drift: 0.3 });

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.45, moonWash: 0.5 }));
    layer(g, cam, 0.75, () => {
      drawDetailedMoon(g, W * 0.80, 510, 92, info.globalT, { glow: 0.8 });
      drawTidalEarth(g, W * 0.44, 960, 235, info.globalT, {
        bulgeAmt: 1.0, collapseProg: 0, moonAngle: -0.78, tetherAlpha: 0.9,
      });
    });
    layer(g, cam, 1.0, () => {
      measuredChip(g, '70% LUNAR TIDAL FORCE', W / 2, 1465, {
        size: 34, bg: '#0c162b', border: '#38bdf8', color: '#e0f2fe',
      });
    });

    hudHeader(g, t, {
      title: 'OCEAN GRAVITY LOCK',
      status: '70% OF TIDES',
      dotColor: '#38bdf8',
      y: 235,
    });
  },
});

// s09 (20.25 - 22.85): "Cut that gravity and suspended ocean bulges collapse,"
registerShot('s09', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const cp = ease.out(prog(t, 0.25, dur - 0.15));
    const cam = cameraRig(t, dur, cp > 0.3 ? 'impact' : 'dollyIn', { amt: 1.0, drift: 0.35 });

    layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.8, moonWash: 0 }));
    layer(g, cam, 0.85, () => {
      drawTidalEarth(g, W * 0.5, 930, 260, info.globalT, {
        bulgeAmt: 1 - cp * 0.8, collapseProg: cp, moonAngle: -0.78, tetherAlpha: Math.max(0, 1 - cp * 2.5),
      });
    });
    layer(g, cam, 1.0, () => {
      measuredChip(g, 'TIDAL BULGES COLLAPSING', W / 2, 1475, {
        size: 32, bg: '#160b16', border: '#ef4444', color: '#fca5a5',
      });
    });

    hudHeader(g, t, {
      title: 'GRAVITY SNAPPED',
      status: 'BULGES COLLAPSE',
      dotColor: '#ef4444',
      y: 235,
    });
  },
});

// s10 (22.85 - 25.60): "slamming coastlines within hours."
registerShot('s10', {
  draw(g, t, info) {
    const dur = info.shot.end - info.shot.start;
    const waveP = ease.out(prog(t, 0.05, dur - 0.1));
    const cam = cameraRig(t, dur, 'impact', { amt: 1.15, drift: 0.4 });
    const chairX = W * 0.28;

    layer(g, cam, 0.3, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.78, moonWash: 0 }));
    layer(g, cam, 0.9, () => {
      drawBeachBoardwalk(g, W, H, GY, info.globalT, {
        darkProg: 0.75, tsunamiProg: waveP, chairX, chairScale: 1.2, showChair: true,
      });
    });
    layer(g, cam, 1.0, () => {
      // Jake leaping left away from the curling tsunami wall (clear of chair)
      const jx = lerp(chairX - 45, chairX - 165, waveP);
      const jy = GY - Math.sin(clamp(waveP * 1.4, 0, 1) * Math.PI) * 75;
      const p = breathe(posesAt(t, [[0, 'handsOnHead'], [0.4, 'fall']], 0.22), t, 1.4, 7);
      g.fillStyle = 'rgba(0,0,0,0.38)';
      g.beginPath(); g.ellipse(jx, GY + 2, 54, 9, 0, 0, Math.PI * 2); g.fill();
      drawFigure(g, {
        outfit: JAKE, x: jx, y: jy, s: 1.55, facing: 1,
        expr: 'panic', pose: p, blink: blinkAt(t), talk: talkAmount(info.globalT),
        rim: { color: '#38bdf8', dir: [0.85, -0.3] },
      });
    });

    hudHeader(g, t, {
      title: 'WITHIN HOURS',
      status: 'COASTLINE IMPACT',
      dotColor: '#ef4444',
      y: 235,
    });
  },
});
