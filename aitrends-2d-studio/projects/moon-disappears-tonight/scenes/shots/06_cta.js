// scenes/shots/06_cta.js — Shots s15, s16, s17: Unresolved Rank-It Debate Ending (FLOODS · DARKNESS · CLIMATE)
import {
  clamp, ease, prog, alpha, circle, seg, text, FONTS,
  cameraRig, layer, wordTime, talkAmount, registerShot,
} from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '/project/scenes/cast.js';
import { cosmicBackdrop } from '/project/scenes/sets/_moon_props.js';

const W = 1080, H = 1920;

function drawDebateFrame(g, t, info, activeIdx) {
  const dur = info.shot.end - info.shot.start;
  const cam = cameraRig(t, dur, 'dollyIn', { amt: 0.7, drift: 0.25 });

  layer(g, cam, 0.25, () => cosmicBackdrop(g, W, H, info.globalT, { darkProg: 0.92, moonWash: 0 }));

  layer(g, cam, 0.65, () => {
    // Editorial hairline orbital rings behind MC (zero boxy AI-slop banners)
    const pulse = 1 + Math.sin(info.globalT * 5) * 0.015;
    g.strokeStyle = alpha('#7ee8ff', 0.14);
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(W / 2, 660, 355 * pulse, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = alpha('#ffaa00', 0.11);
    g.beginPath(); g.arc(W / 2, 660, 440 * pulse, 0, Math.PI * 2); g.stroke();
  });

  layer(g, cam, 1.0, () => {
    // Giant MC close-up with TERRIFIED expression (visible eyebrows + ring eyes + sweat + grit mouth)
    bigFace(g, W / 2, 670, 275, {
      outfit: HERO,
      expr: 'terrified',
      blink: blinkAt(info.globalT),
      talk: talkAmount(info.globalT),
      rimColor: '#ffaa00',
      rim2: { color: '#7ee8ff' },
      sway: Math.sin(info.globalT * 2.8) * 3.5,
    });

    // Zero-Box Editorial Luxury Debate Prompt (Y = 1120..1600)
    const dotOn = Math.sin(info.globalT * 6) > 0;
    circle(g, W / 2 - 148, 1130, 6, dotOn ? '#7ee8ff' : alpha('#7ee8ff', 0.35));
    text(g, '1-WORD VOTE BELOW', W / 2 + 12, 1130, {
      size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 3.5,
    });

    text(g, 'Which breaks us first?', W / 2, 1215, {
      size: 62, font: FONTS.title, weight: 700, color: '#ffffff',
      glow: 20, glowColor: 'rgba(255,255,255,0.28)',
    });

    // Hairline horizontal divider
    seg(g, [[220, 1285], [W - 220, 1285]], 1.5, alpha('#94a3b8', 0.35));

    // Three bare bold editorial keywords pulsing sequentially on beat
    const opts = [
      { label: 'FLOODS', col: '#38bdf8', y: 1365 },
      { label: 'DARKNESS', col: '#a78bfa', y: 1455 },
      { label: 'CLIMATE', col: '#ef4444', y: 1545 },
    ];
    opts.forEach((op, idx) => {
      const lit = activeIdx >= idx;
      const isCurrent = activeIdx === idx;
      const sc = isCurrent ? 1.09 : 1.0;
      g.save();
      g.translate(W / 2, op.y);
      g.scale(sc, sc);
      text(g, op.label, 0, 0, {
        size: isCurrent ? 66 : 56,
        font: FONTS.title,
        weight: 700,
        color: lit ? op.col : alpha('#cbd5e1', 0.45),
        glow: lit ? 24 : 0,
        glowColor: alpha(op.col, 0.55),
        spacing: 3,
      });
      g.restore();
    });
  });
}

// s15 (36.85 - 38.40): "Which breaks us first?"
registerShot('s15', {
  draw(g, t, info) { drawDebateFrame(g, t, info, -1); },
});

// s16 (38.40 - 40.05): "The floods? The darkness?"
registerShot('s16', {
  draw(g, t, info) {
    const darkT = Math.max(0.65, wordTime('darkness', 0) - info.shot.start);
    drawDebateFrame(g, t, info, t >= darkT ? 1 : 0);
  },
});

// s17 (40.05 - 42.50): "Or the climate?" — Unresolved hold
registerShot('s17', {
  draw(g, t, info) { drawDebateFrame(g, t, info, 2); },
});
