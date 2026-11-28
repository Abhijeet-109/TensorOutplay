// scenes/shots/04_countdown_lock.js — s014..s018: Question-Lock Countdown ("Call / Outside / Frozen — 8... 7... 6...")
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, talkAmount, cameraRig, layer, seg, circle, ring, rr, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { HERO } from '../cast.js';

function drawQuestionLockFrame(g, lt, info, opts = {}) {
  const { activeOpt = -1, countNum = null, freezeAtEnd = false } = opts;
  const gT = info.globalT;
  const cam = freezeAtEnd
    ? { x: 0, y: 0, z: 1.04, r: 0 }
    : cameraRig(lt, info.dur, 'dollyIn', { amt: 0.4, focusY: 760 });

  g.fillStyle = radGrad(g, E.W / 2, 580, 40, 960, ['#1b1830', '#090c18', '#02040a']);
  g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

  // Dying golden sun-flare top-right
  glow(g, 920, 260, 340, '#ffaa00', countNum === '6...' ? 0.12 : 0.22);

  // Concentric orbital hairline reticle
  layer(g, cam, 0.35, gg => {
    ring(gg, E.W / 2, 600, 310, 1.5, 'rgba(126, 232, 255, 0.14)');
    ring(gg, E.W / 2, 600, 350, 1.2, 'rgba(255, 208, 38, 0.18)');
  });

  // MC close portrait
  layer(g, cam, 1.0, gg => {
    bigFace(gg, E.W / 2, 595, 210, {
      outfit: HERO,
      expr: countNum ? 'terrified' : 'serious',
      talk: freezeAtEnd ? 0 : talkAmount(gT, info.shot.start, info.shot.end),
      blink: freezeAtEnd ? false : blinkAt(lt),
      rimColor: '#ffd026',
      rim2: { color: '#7ee8ff' }
    });
  });

  // Question Header
  text(g, 'WHAT DO YOU DO?', E.W / 2, 955, { size: 58, font: FONTS.title, weight: 900, color: '#ffffff', shadow: 'rgba(0,0,0,0.7)' });

  // 3-Option Keywords (clean editorial typography, zero clunky boxes!)
  const options = [
    { label: 'CALL SOMEONE', col: '#ffd026', y: 1085 },
    { label: 'GO OUTSIDE',   col: '#ff4747', y: 1175 },
    { label: 'SIT FROZEN',   col: '#7ee8ff', y: 1265 }
  ];
  options.forEach((opt, idx) => {
    const isHot = activeOpt === idx || countNum !== null;
    const sc = activeOpt === idx ? 1.12 : 1.0;
    g.save();
    g.translate(E.W / 2, opt.y);
    g.scale(sc, sc);
    if (isHot) glow(g, 0, 0, 140, opt.col, 0.22);
    text(g, opt.label, 0, 0, {
      size: 48, font: FONTS.title, weight: 900,
      color: isHot ? opt.col : '#cbd5e1',
      alpha: isHot ? 1.0 : 0.72
    });
    g.restore();
  });

  // Ticking Countdown Digit (8... 7... 6...)
  if (countNum) {
    const pop = freezeAtEnd ? 1.08 : anticipationPop(lt, 0.0, 0.18);
    g.save();
    g.translate(E.W / 2, 1435);
    g.scale(pop, pop);
    glow(g, 0, 0, 130, '#ff4747', 0.35);
    text(g, countNum, 0, 0, { size: 112, font: FONTS.title, weight: 900, color: '#ff4747', shadow: 'rgba(0,0,0,0.85)' });
    g.restore();
  } else {
    const pulse = 0.55 + 0.45 * Math.sin(lt * 8);
    circle(g, 330, 1390, 6, alpha('#7ee8ff', pulse));
    text(g, 'PICK ONE IN COMMENTS', 560, 1390, { size: 26, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 3 });
  }
}

// s014: "What do you do with the last 8 minutes of warmth this planet will ever feel?"
registerShot('s014', {
  draw(g, lt, info) {
    drawQuestionLockFrame(g, lt, info, { activeOpt: -1, countNum: null });
  }
});

// s015: "Call someone. Go outside. Or sit there frozen."
registerShot('s015', {
  draw(g, lt, info) {
    const p = lt / Math.max(0.01, info.dur);
    const activeOpt = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
    drawQuestionLockFrame(g, lt, info, { activeOpt, countNum: null });
  }
});

// s016: "Eight..."
registerShot('s016', {
  draw(g, lt, info) {
    drawQuestionLockFrame(g, lt, info, { activeOpt: 0, countNum: '8' });
  }
});

// s017: "seven..."
registerShot('s017', {
  draw(g, lt, info) {
    drawQuestionLockFrame(g, lt, info, { activeOpt: 1, countNum: '7' });
  }
});

// s018: "six..." (Question-Lock Freeze & Hold — NO resolution!)
registerShot('s018', {
  draw(g, lt, info) {
    drawQuestionLockFrame(g, lt, info, { activeOpt: 2, countNum: '6...', freezeAtEnd: lt > info.dur * 0.45 });
  }
});
