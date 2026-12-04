// dog-or-stranger — Full 24-Shot 9:16 (1080x1920, 45fps) Cinematic Scene Script
// Uses verified Earth-grade assets from _rail_assets.js + canonical HERO & JAKE rigs.
import {
  E, FONTS, clamp, lerp, prog, ease, anticipationPop,
  text, circle, ring, rr, seg, poly, glow, linGrad, radGrad, alpha,
  cameraRig, layer, talkAmount, wordTime, registerShot,
} from '/engine/core.js';
import {
  POSES, EXPR, blinkAt, drawFigure, drawFigureFront, bigFace,
} from '/engine/rig2d.js';
import {
  drawRailYardLayerSky,
  drawRailYardLayerFar,
  drawRailYardLayerMid,
  drawRailYardLayerRain,
  drawElectricLocomotive,
  drawDogFull,
  drawDogFace,
  drawDetailedDoor,
  drawLeverMechanism,
} from '/project/scenes/sets/_rail_assets.js';

const W = 1080, H = 1920, GY = H - 160;

// Canonical cast definitions (NO new characters)
const HERO_OUTFIT = { top: 'hoodie', color: '#1e56a0', emblem: true };
const JAKE_OUTFIT = { top: 'hoodie', color: '#27ae60', emblem: false, head: 'capBack', headColor: '#27ae60' };

function contactShadow(g, x, y, s = 1) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.42)';
  g.beginPath();
  g.ellipse(x, y + 3, 36 * s, 7 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function railScene(g, lt, cam, leverAngle, midFn, fgFn) {
  layer(g, cam, 0.25, () => drawRailYardLayerSky(g, W, H, GY, lt));
  layer(g, cam, 0.55, () => drawRailYardLayerFar(g, W, H, GY, lt));
  layer(g, cam, 1.0, () => {
    drawRailYardLayerMid(g, W, H, GY, lt, leverAngle);
    if (midFn) midFn();
  });
  layer(g, cam, 1.15, () => {
    if (fgFn) fgFn();
    drawRailYardLayerRain(g, W, H, lt);
  });
}

function porchBg(g, lt, warm = true) {
  g.fillStyle = linGrad(g, 0, 0, 0, H, warm
    ? ['#090b14', '#16131f', '#1c1412']
    : ['#030712', '#0a1428', '#0f172a']);
  g.fillRect(-140, -140, W + 280, H + 280);
  // Porch deck floor
  g.fillStyle = warm ? '#261a14' : '#0b1120';
  g.fillRect(-140, 1460, W + 280, H - 1300);
  seg(g, [[-140, 1460], [W + 140, 1460]], 4, warm ? '#452b1d' : '#1e293b');
}

function editorialTitle(g, line1, line2, y = 240, col1 = '#f8fafc', col2 = '#ffbe0b', a = 1) {
  g.save();
  g.globalAlpha = clamp(a, 0, 1);
  if (line1) {
    text(g, line1, W * 0.5, y, {
      size: 62, weight: 900, color: col1, align: 'center', font: FONTS.title,
      shadow: ['rgba(0,0,0,0.85)', 0, 4, 14],
    });
  }
  if (line2) {
    text(g, line2, W * 0.5, y + 66, {
      size: 56, weight: 900, color: col2, align: 'center', font: FONTS.title,
      shadow: ['rgba(0,0,0,0.85)', 0, 4, 14],
    });
  }
  g.restore();
}

function drawCommentChip(g, x, y, w, author, body, pop) {
  if (pop <= 0.01) return;
  g.save();
  g.translate(x, y);
  g.scale(pop, pop);
  g.globalAlpha = clamp(pop, 0, 1);
  rr(g, -w * 0.5, -52, w, 104, 22);
  g.fillStyle = 'rgba(15, 23, 42, 0.94)';
  g.fill();
  g.strokeStyle = 'rgba(126, 232, 255, 0.45)';
  g.lineWidth = 2.5;
  g.stroke();
  circle(g, -w * 0.5 + 48, 0, 24, '#1e293b');
  text(g, author, -w * 0.5 + 88, -16, { size: 24, weight: 800, color: '#7ee8ff', align: 'left', font: FONTS.ui });
  text(g, body, -w * 0.5 + 88, 22, { size: 32, weight: 800, color: '#f8fafc', align: 'left', font: FONTS.ui });
  g.restore();
}

// ============================================================================
// BEAT 1: HOOK (0.00 - 4.28s)
// ============================================================================

// s001 (0.00 - 1.52): "Whose life would you save?" — HERO stressed at lever, dog beside him (LOOP ANCHOR)
registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.06 });
    const gt = info.globalT;
    railScene(g, gt, cam, -0.35, () => {
      // Distant approaching headlight glow at vanishing point
      drawElectricLocomotive(g, W * 0.5, GY - 48, 0.22, gt, false);
      // Dog sitting on left side of lever
      drawDogFull(g, W * 0.34, GY - 10, 1.55, gt, 'sit', 'sit', 1, false);
      // HERO standing stressed at the lever
      contactShadow(g, W * 0.65, GY, 1.35);
      drawFigure(g, {
        x: W * 0.65, y: GY, s: 1.35, facing: -1,
        outfit: HERO_OUTFIT,
        pose: POSES.reach,
        expr: EXPR.worried,
        rim: '#ffaa00',
        rim2: '#ef4444',
        blink: blinkAt(gt),
        talk: talkAmount(gt),
      });
    }, () => {
      editorialTitle(g, 'WHOSE LIFE', 'WOULD YOU SAVE?', 250, '#f8fafc', '#ffbe0b', prog(lt, 0.05, 0.35));
    });
  },
});

// s002 (1.52 - 2.52): "Your dog?" — Focus zoom on dog with puppy eyes begging
registerShot('s002', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    const gt = info.globalT;
    layer(g, cam, 0.25, () => drawRailYardLayerSky(g, W, H, GY, gt));
    layer(g, cam, 0.5, () => {
      g.save();
      g.globalAlpha = 0.55;
      drawRailYardLayerFar(g, W, H, GY, gt);
      g.restore();
      glow(g, W * 0.5, 960, 420, '#ffaa00', 0.22);
    });
    layer(g, cam, 1.0, () => {
      drawDogFace(g, W * 0.5, 950, 295, gt, 'lensContact', true, false);
      editorialTitle(g, 'YOUR DOG?', null, 240, '#ffbe0b', null, prog(lt, 0.02, 0.25));
    });
    layer(g, cam, 1.15, () => drawRailYardLayerRain(g, W, H, gt));
  },
});

// s003 (2.52 - 4.28): "Or one stranger?" — Split depth: dog foreground blurred left, JAKE far on right track
registerShot('s003', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'panRight', { pan: 24, zoom: 0.05 });
    const gt = info.globalT;
    railScene(g, gt, cam, -0.35, () => {
      // JAKE standing on right track
      contactShadow(g, W * 0.66, GY - 20, 1.2);
      drawFigure(g, {
        x: W * 0.66, y: GY - 20, s: 1.2, facing: -1,
        outfit: JAKE_OUTFIT,
        pose: POSES.shrug,
        expr: EXPR.neutral,
        rim: '#7ee8ff',
        rim2: '#ef4444',
        blink: blinkAt(gt, 3.1, 0.13, 0.5),
      });
    }, () => {
      // Dog silhouette/face in lower-left foreground
      g.save();
      g.globalAlpha = 0.72;
      drawDogFull(g, W * 0.24, GY + 25, 1.85, gt, 'whimper', 'sit', 1, false);
      g.restore();
      editorialTitle(g, 'OR ONE', 'STRANGER?', 240, '#f8fafc', '#7ee8ff', prog(lt, 0.08, 0.38));
    });
  },
});

// ============================================================================
// BEAT 2: THE TRAIN & 8 YEARS (4.28 - 10.92s)
// ============================================================================

// s004 (4.28 - 5.40): "Runaway train." — Headlight bursts over horizon, impact shake
registerShot('s004', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.12, amp: 9 });
    const gt = info.globalT;
    const p = prog(lt, 0, dur);
    railScene(g, gt, cam, -0.35, () => {
      const sc = lerp(0.35, 1.05, ease.inOut(p));
      const cy = lerp(GY - 52, GY - 140, p);
      drawElectricLocomotive(g, W * 0.5, cy, sc, gt, false);
    }, () => {
      editorialTitle(g, 'RUNAWAY', 'TRAIN', 240, '#ef4444', '#f8fafc', prog(lt, 0.05, 0.28));
    });
  },
});

// s005 (5.40 - 7.68): "Brake's gone. It's heading for your dog."
registerShot('s005', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyOut', { zoom: 0.08, amp: 5 });
    const gt = info.globalT;
    const p = prog(lt, 0, dur);
    railScene(g, gt, cam, -0.35, () => {
      const sc = lerp(1.05, 2.15, ease.in(p));
      const cx = lerp(W * 0.5, W * 0.44, p);
      const cy = lerp(GY - 140, GY - 230, p);
      drawElectricLocomotive(g, cx, cy, sc, gt, false);
      drawDogFull(g, W * 0.23, GY - 5, 1.4, gt, 'whimper', 'sit', 1, false);
    }, () => {
      const showDogLine = lt > 0.9;
      editorialTitle(g, showDogLine ? 'HEADING FOR' : 'BRAKES', showDogLine ? 'YOUR DOG' : 'GONE', 240, '#f8fafc', '#ef4444', 1);
    });
  },
});

// s006 (7.68 - 9.20): "Eight years of waiting" — Flashback: warm porch door + dog sitting
registerShot('s006', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.07 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => porchBg(g, gt, true));
    layer(g, cam, 0.85, () => {
      drawDetailedDoor(g, W * 0.56, 1140, 1.32, gt, 'dog', true, false);
    });
    layer(g, cam, 1.0, () => {
      drawDogFull(g, W * 0.34, 1480, 1.85, gt, 'hopeful', 'sit', 1, false);
      editorialTitle(g, '8 YEARS', 'OF WAITING', 235, '#ffbe0b', '#f8fafc', prog(lt, 0.08, 0.35));
    });
  },
});

// s007 (9.20 - 10.20): "at that door every single night." — Dog headTilt close-up on warm porch
registerShot('s007', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.05 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => {
      porchBg(g, gt, true);
      glow(g, W * 0.5, 960, 440, '#fbbf24', 0.25);
    });
    layer(g, cam, 1.0, () => {
      drawDogFace(g, W * 0.5, 970, 270, gt, 'headTilt', true, false);
      editorialTitle(g, 'EVERY SINGLE', 'NIGHT', 235, '#f8fafc', '#ffbe0b', prog(lt, 0.05, 0.3));
    });
  },
});

// s008 (10.20 - 10.92): "Heading for your dog." — Looming electric locomotive close-up
registerShot('s008', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.14, amp: 10 });
    const gt = info.globalT;
    const p = prog(lt, 0, dur);
    railScene(g, gt, cam, -0.35, () => {
      drawElectricLocomotive(g, W * 0.5, lerp(GY - 240, GY - 280, p), lerp(2.1, 2.85, ease.in(p)), gt, false);
    });
  },
});

// ============================================================================
// BEAT 3: THE LEVER & THE STRANGER (10.92 - 19.12s)
// ============================================================================

// s009 (10.92 - 12.30): "There's a lever." — Gloved hand gripping trembling lever
registerShot('s009', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => drawRailYardLayerSky(g, W, H, GY, gt));
    layer(g, cam, 0.5, () => {
      g.save(); g.globalAlpha = 0.4; drawRailYardLayerFar(g, W, H, GY, gt); g.restore();
    });
    layer(g, cam, 1.0, () => {
      glow(g, W * 0.5, 980, 340, '#ef4444', 0.22);
      drawLeverMechanism(g, W * 0.5, 1080, 1.55, gt, false);
      editorialTitle(g, "THERE'S A", 'LEVER', 240, '#f8fafc', '#ef4444', prog(lt, 0.05, 0.3));
    });
    layer(g, cam, 1.15, () => drawRailYardLayerRain(g, W, H, gt));
  },
});

// s010 (12.30 - 13.56): "Pull it and the train switches tracks." — Top-down junction diagram
registerShot('s010', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.06 });
    const gt = info.globalT;
    const sw = ease.power4Out(prog(lt, 0.25, 0.85));
    layer(g, cam, 0.3, () => drawRailYardLayerSky(g, W, H, H, gt));
    layer(g, cam, 1.0, () => {
      // Main incoming track bottom -> center fork
      const forkY = 1120;
      seg(g, [[W * 0.5, 1650], [W * 0.5, forkY]], 18, '#475569');
      // Left track (DOG - amber)
      seg(g, [[W * 0.5, forkY], [250, 460]], 14, sw < 0.5 ? '#ffbe0b' : '#334155');
      // Right track (STRANGER - red/cyan)
      seg(g, [[W * 0.5, forkY], [830, 460]], 14, sw >= 0.5 ? '#ef4444' : '#334155');
      // Target markers
      glow(g, 250, 520, 120, '#ffbe0b', 0.35);
      text(g, 'DOG', 250, 420, { size: 38, weight: 900, color: '#ffbe0b', align: 'center', font: FONTS.title });
      glow(g, 830, 520, 120, '#ef4444', 0.35);
      text(g, 'STRANGER', 830, 420, { size: 38, weight: 900, color: '#7ee8ff', align: 'center', font: FONTS.title });
      // Animated train dot along switched path
      const tp = prog(lt, 0.1, dur);
      const tx = tp < 0.4 ? W * 0.5 : lerp(W * 0.5, sw >= 0.5 ? 770 : 310, (tp - 0.4) / 0.6);
      const ty = tp < 0.4 ? lerp(1580, forkY, tp / 0.4) : lerp(forkY, 560, (tp - 0.4) / 0.6);
      glow(g, tx, ty, 70, '#ef4444', 0.6);
      rr(g, tx - 26, ty - 42, 52, 84, 12); g.fillStyle = '#e2e8f0'; g.fill();
      circle(g, tx, ty - 28, 12, '#fef08a');
      editorialTitle(g, 'SWITCHES', 'TRACKS', 225, '#f8fafc', '#7ee8ff', prog(lt, 0.05, 0.3));
    });
  },
});

// s011 (13.56 - 15.20): "One person is standing there. A stranger." — JAKE on right track
registerShot('s011', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    const gt = info.globalT;
    railScene(g, gt, cam, 0.35, () => {
      contactShadow(g, W * 0.56, GY - 10, 1.45);
      drawFigure(g, {
        x: W * 0.56, y: GY - 10, s: 1.45, facing: -1,
        outfit: JAKE_OUTFIT,
        pose: POSES.stand,
        expr: lt > 0.8 ? EXPR.worried : EXPR.neutral,
        rim: '#7ee8ff',
        rim2: '#ef4444',
        blink: blinkAt(gt),
      });
    }, () => {
      editorialTitle(g, 'ONE PERSON', 'A STRANGER', 240, '#f8fafc', '#7ee8ff', prog(lt, 0.08, 0.35));
    });
  },
});

// s012 (15.20 - 17.00): "You don't know his name." — JAKE front medium, cold blue rim on rail yard
registerShot('s012', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.06 });
    const gt = info.globalT;
    railScene(g, gt, cam, 0.35, () => {
      contactShadow(g, W * 0.5, GY - 20, 1.7);
      drawFigureFront(g, {
        x: W * 0.5, y: GY - 20, s: 1.7,
        outfit: JAKE_OUTFIT,
        expr: { eyes: 'dot', brows: 'worried', mouth: 'flat' },
        rim: '#7ee8ff',
        blink: blinkAt(gt, 2.8),
      });
    }, () => {
      editorialTitle(g, "DON'T KNOW", 'HIS NAME', 240, '#f8fafc', '#94a3b8', prog(lt, 0.08, 0.35));
    });
  },
});

// s013 (17.00 - 18.10): "You don't know if he's good or bad." — Split light on JAKE (NO new characters)
registerShot('s013', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'panLeft', { pan: 20, zoom: 0.05 });
    const gt = info.globalT;
    railScene(g, gt, cam, 0.35, () => {
      glow(g, W * 0.25, 1100, 380, '#ffbe0b', 0.22);
      glow(g, W * 0.75, 1100, 380, '#ef4444', 0.22);
      contactShadow(g, W * 0.5, GY - 20, 1.75);
      drawFigureFront(g, {
        x: W * 0.5, y: GY - 20, s: 1.75,
        outfit: JAKE_OUTFIT,
        pose: POSES.shrug,
        expr: { eyes: 'dot', brows: 'confused', mouth: 'flat' },
        rim: '#ffbe0b',
        rim2: '#ef4444',
        blink: blinkAt(gt),
      });
    }, () => {
      editorialTitle(g, 'GOOD OR', 'BAD?', 240, '#ffbe0b', '#ef4444', prog(lt, 0.05, 0.3));
    });
  },
});

// s014 (18.10 - 19.12): "Good or bad." — Tight JAKE bigFace split rim
registerShot('s014', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => drawRailYardLayerSky(g, W, H, H, gt));
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, 980, 290, {
        outfit: JAKE_OUTFIT,
        expr: EXPR.worried,
        rim: '#ffbe0b',
        rim2: '#ef4444',
        blink: blinkAt(gt),
      });
      editorialTitle(g, 'GOOD', 'OR BAD', 240, '#ffbe0b', '#ef4444', 1);
    });
  },
});

// ============================================================================
// BEAT 4: ONLINE VS REALITY (19.12 - 24.84s)
// ============================================================================

// s015 (19.12 - 20.80): "Online, everybody says" — Clean centered comment chips (zero edge clipping)
registerShot('s015', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.05 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => drawRailYardLayerSky(g, W, H, H, gt));
    layer(g, cam, 1.0, () => {
      editorialTitle(g, 'ONLINE,', 'EVERYBODY SAYS', 240, '#7ee8ff', '#f8fafc', prog(lt, 0.02, 0.25));
      drawCommentChip(g, W * 0.5, 640, 820, '@user_492', 'Save the human, obviously.', anticipationPop(lt, 0.12, 0.28));
      drawCommentChip(g, W * 0.5, 840, 820, '@moral_logic', '100% pull the lever.', anticipationPop(lt, 0.45, 0.28));
      drawCommentChip(g, W * 0.5, 1040, 820, '@debate_daily', "It's not even close.", anticipationPop(lt, 0.78, 0.28));
    });
  },
});

// s016 (20.80 - 22.52): "the human, obviously." — JAKE spotlighted with bold quote
registerShot('s016', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyOut', { zoom: 0.06 });
    const gt = info.globalT;
    railScene(g, gt, cam, 0.35, () => {
      glow(g, W * 0.5, 1180, 380, '#7ee8ff', 0.24);
      contactShadow(g, W * 0.5, GY - 20, 1.7);
      drawFigureFront(g, {
        x: W * 0.5, y: GY - 20, s: 1.7,
        outfit: JAKE_OUTFIT,
        expr: EXPR.neutral,
        rim: '#7ee8ff',
        blink: blinkAt(gt),
      });
    }, () => {
      editorialTitle(g, '"THE HUMAN,', 'OBVIOUSLY."', 240, '#f8fafc', '#7ee8ff', prog(lt, 0.05, 0.3));
    });
  },
});

// s017 (22.52 - 23.70): "Until it's their dog" — Dog earsDown close-up
registerShot('s017', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => {
      drawRailYardLayerSky(g, W, H, H, gt);
      glow(g, W * 0.5, 960, 440, '#ffaa00', 0.25);
    });
    layer(g, cam, 1.0, () => {
      drawDogFace(g, W * 0.5, 960, 280, gt, 'earsDown', true, false);
      editorialTitle(g, 'UNTIL IT IS', 'THEIR DOG', 240, '#f8fafc', '#ffbe0b', prog(lt, 0.05, 0.28));
    });
    layer(g, cam, 1.15, () => drawRailYardLayerRain(g, W, H, gt));
  },
});

// s018 (23.70 - 24.84): "looking back at them." — Dog tearDrip close-up
registerShot('s018', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.09 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => {
      drawRailYardLayerSky(g, W, H, H, gt);
      glow(g, W * 0.5, 960, 420, '#ffaa00', 0.28);
    });
    layer(g, cam, 1.0, () => {
      drawDogFace(g, W * 0.5, 950, 300, gt, 'tearDrip', false, false);
      editorialTitle(g, 'LOOKING BACK', 'AT THEM', 240, '#f8fafc', '#ffbe0b', prog(lt, 0.05, 0.28));
    });
  },
});

// ============================================================================
// BEAT 5: CONSEQUENCES & 1-SECOND LOOP (24.84 - 32.92s)
// ============================================================================

// s019 (24.84 - 26.76): "Do nothing and your best friend dies."
registerShot('s019', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.1, amp: 8 });
    const gt = info.globalT;
    const p = prog(lt, 0, dur);
    railScene(g, gt, cam, -0.35, () => {
      drawElectricLocomotive(g, W * 0.54, lerp(GY - 180, GY - 250, p), lerp(1.5, 2.5, ease.in(p)), gt, false);
      drawDogFull(g, W * 0.24, GY - 10, 1.5, gt, 'whimper', 'sit', 1, false);
    }, () => {
      editorialTitle(g, 'DO NOTHING', 'BEST FRIEND DIES', 240, '#f8fafc', '#ef4444', prog(lt, 0.05, 0.3));
    });
  },
});

// s020 (26.76 - 28.20): "Pull it and somebody else's family" — Cool stranger door w/ child's drawing
registerShot('s020', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.06 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => porchBg(g, gt, false));
    layer(g, cam, 1.0, () => {
      drawDetailedDoor(g, W * 0.5, 1130, 1.38, gt, 'stranger', true, false);
      editorialTitle(g, 'SOMEBODY', "ELSE'S FAMILY", 235, '#f8fafc', '#7ee8ff', prog(lt, 0.06, 0.3));
    });
  },
});

// s021 (28.20 - 29.50): "waits at a door" — Closer on stranger door, porch light flickering
registerShot('s021', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    const gt = info.globalT;
    const flicker = lt > 0.7 ? (Math.sin(lt * 45) > 0) : true;
    layer(g, cam, 0.3, () => porchBg(g, gt, false));
    layer(g, cam, 1.0, () => {
      drawDetailedDoor(g, W * 0.5, 1105, 1.55, gt, 'stranger', flicker, false);
      editorialTitle(g, 'WAITS AT', 'A DOOR', 235, '#f8fafc', '#94a3b8', prog(lt, 0.05, 0.28));
    });
  },
});

// s022 (29.50 - 30.88): "that never opens." — Porch light OFF, cold dark stillness
registerShot('s022', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyOut', { zoom: 0.04 });
    const gt = info.globalT;
    layer(g, cam, 0.3, () => porchBg(g, gt, false));
    layer(g, cam, 1.0, () => {
      drawDetailedDoor(g, W * 0.5, 1105, 1.55, gt, 'stranger', false, false);
      editorialTitle(g, 'THAT NEVER', 'OPENS', 235, '#94a3b8', '#ef4444', prog(lt, 0.05, 0.3));
    });
    layer(g, cam, 1.15, () => drawRailYardLayerRain(g, W, H, gt));
  },
});

// s023 (30.88 - 32.00): "You get one second." — HERO panic + labeled ring timer 1.00s -> 0.00s + lever
registerShot('s023', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.08, amp: 6 });
    const gt = info.globalT;
    const rem = clamp(1 - lt / dur, 0, 1);
    layer(g, cam, 0.3, () => drawRailYardLayerSky(g, W, H, H, gt));
    layer(g, cam, 0.6, () => glow(g, W * 0.5, 960, 420, '#ef4444', 0.25));
    layer(g, cam, 1.0, () => {
      // Labeled circular countdown ring in Header Tier (clear of bigFace)
      const rx = W * 0.5, ry = 310, rad = 96;
      ring(g, rx, ry, rad, 10, 'rgba(255,255,255,0.16)');
      g.save();
      g.strokeStyle = '#ef4444';
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(rx, ry, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * rem);
      g.stroke();
      g.restore();
      text(g, `${rem.toFixed(2)}s`, rx, ry + 12, { size: 44, weight: 900, color: '#f8fafc', align: 'center', font: FONTS.title });
      text(g, 'SECONDS LEFT', rx, ry + 135, { size: 26, weight: 800, color: '#ef4444', align: 'center', font: FONTS.ui, spacing: 3 });

      bigFace(g, W * 0.5, 930, 260, {
        outfit: HERO_OUTFIT,
        expr: EXPR.panic,
        rim: '#ffaa00',
        rim2: '#ef4444',
        blink: blinkAt(gt),
        talk: talkAmount(gt),
      });
      drawLeverMechanism(g, W * 0.5, 1460, 0.95, gt, false);
    });
  },
});

// s024 (32.00 - 32.92): "So?" — Exact match to s001 framing for seamless loop
registerShot('s024', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.04 });
    const gt = info.globalT;
    railScene(g, gt, cam, -0.35, () => {
      drawElectricLocomotive(g, W * 0.5, GY - 48, 0.22, gt, false);
      drawDogFull(g, W * 0.34, GY - 10, 1.55, gt, 'sit', 'sit', 1, false);
      contactShadow(g, W * 0.65, GY, 1.35);
      drawFigure(g, {
        x: W * 0.65, y: GY, s: 1.35, facing: -1,
        outfit: HERO_OUTFIT,
        pose: POSES.reach,
        expr: EXPR.worried,
        rim: '#ffaa00',
        rim2: '#ef4444',
        blink: blinkAt(gt),
        talk: talkAmount(gt),
      });
    }, () => {
      editorialTitle(g, 'SO...', null, 250, '#ffbe0b', null, prog(lt, 0.02, 0.25));
    });
  },
});
