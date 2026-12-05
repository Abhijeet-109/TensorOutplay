// last-snap-choice — 22-Shot 9:16 (1080x1920, 45fps, midnight) Seamless Loop
// Canonical cast (HERO, MAYA, JAKE) + micro-detailed _snap_assets.js
import {
  FONTS, clamp, lerp, prog, ease, text, circle, glow, linGrad, alpha,
  cameraRig, layer, talkAmount, registerShot,
} from '/engine/core.js';
import { POSES, blinkAt, drawFigure, drawFigureFront, bigFace } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '/project/scenes/cast.js';
import {
  drawArmoredGauntlet,
  drawChestCore,
  drawBattlefieldSky,
  drawBattlefieldFar,
  drawBattlefieldMid,
  drawBattlefieldEmbers,
  drawHomeDoorway,
  drawCoreTimerHUD,
} from '/project/scenes/sets/_snap_assets.js';

const W = 1080, H = 1920, GY = H - 160;

function contactShadow(g, x, y, s = 1) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath();
  g.ellipse(x, y + 3, 36 * s, 7 * s, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function battlefieldScene(g, gt, cam, midFn, fgFn) {
  layer(g, cam, 0.25, () => drawBattlefieldSky(g, W, H, GY, gt));
  layer(g, cam, 0.55, () => drawBattlefieldFar(g, W, H, GY, gt));
  layer(g, cam, 1.0, () => {
    drawBattlefieldMid(g, W, H, GY, gt);
    if (midFn) midFn();
  });
  layer(g, cam, 1.15, () => {
    if (fgFn) fgFn();
    drawBattlefieldEmbers(g, W, H, gt);
  });
}

function porchScene(g, gt, cam, lightOn, midFn, fgFn) {
  layer(g, cam, 0.25, () => {
    g.fillStyle = linGrad(g, 0, 0, 0, H, ['#070a14', '#16111c', '#1c1310']);
    g.fillRect(-160, -160, W + 320, H + 320);
  });
  layer(g, cam, 0.55, () => {
    g.fillStyle = '#241712';
    g.fillRect(-160, 1460, W + 320, H - 1300);
    drawHomeDoorway(g, W * 0.54, 1140, 1.6, gt, lightOn, false);
  });
  layer(g, cam, 1.0, () => { if (midFn) midFn(); });
  layer(g, cam, 1.15, () => { if (fgFn) fgFn(); });
}

function editorialTitle(g, l1, l2, y = 240, c1 = '#f8fafc', c2 = '#7ee8ff', a = 1) {
  g.save();
  g.globalAlpha = clamp(a, 0, 1);
  if (l1) text(g, l1, W * 0.5, y, { size: 62, weight: 900, color: c1, align: 'center', font: FONTS.title, shadow: ['rgba(0,0,0,0.88)', 0, 4, 14] });
  if (l2) text(g, l2, W * 0.5, y + 66, { size: 56, weight: 900, color: c2, align: 'center', font: FONTS.title, shadow: ['rgba(0,0,0,0.88)', 0, 4, 14] });
  g.restore();
}

// s001 (0.00-1.00): "Snap..." — LOOP ANCHOR (exact match to s022)
registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.06 });
    battlefieldScene(g, gt, cam, () => {
      const hx = W * 0.44, sc = 1.75;
      contactShadow(g, hx, GY, sc);
      drawFigure(g, { x: hx, y: GY, s: sc, facing: 1, outfit: HERO, pose: POSES.reach, expr: 'worried', rim: '#38bdf8', rim2: '#f59e0b', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, hx + 14, GY - 252, 28, gt, 0.85, false);
      drawArmoredGauntlet(g, hx + 114, GY - 365, 0.22, gt, 0.65, 0.85, false);
    }, () => {
      editorialTitle(g, 'SNAP...', "WON'T WAKE UP?", 240, '#f8fafc', '#7ee8ff', prog(lt, 0.02, 0.25));
    });
  },
});

// s002 (1.00-2.00): "knowing you won't wake up?"
registerShot('s002', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    layer(g, cam, 0.25, () => drawBattlefieldSky(g, W, H, H, gt));
    layer(g, cam, 0.55, () => glow(g, W * 0.5, 960, 420, '#38bdf8', 0.25));
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, 960, 285, { outfit: HERO, expr: 'scared', rim: '#38bdf8', rim2: '#ef4444', blink: blinkAt(gt), talk: talkAmount(gt) });
    });
    layer(g, cam, 1.15, () => {
      drawBattlefieldEmbers(g, W, H, gt);
      editorialTitle(g, 'KNOWING YOU', "WON'T WAKE UP?", 240, '#f8fafc', '#ef4444', 1);
    });
  },
});

// s003 (2.00-3.76): "Six burning stones"
registerShot('s003', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.09 });
    battlefieldScene(g, gt, cam, () => {
      drawArmoredGauntlet(g, W * 0.5, 1020, 1.65, gt, 0.15, 0.72, false);
    }, () => {
      editorialTitle(g, 'SIX BURNING', 'STONES', 240, '#fbbf24', '#f8fafc', prog(lt, 0.04, 0.28));
    });
  },
});

// s004 (3.76-5.68): "locked onto a shattered metal gauntlet."
registerShot('s004', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.1, amp: 8 });
    battlefieldScene(g, gt, cam, () => {
      drawArmoredGauntlet(g, W * 0.5, 1000, 1.85, gt, 0.35, 0.88, false);
    }, () => {
      editorialTitle(g, 'SHATTERED', 'GAUNTLET', 240, '#f8fafc', '#ef4444', 1);
    });
  },
});

// s005 (5.68-7.08): "The energy is already"
registerShot('s005', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.08, amp: 6 });
    battlefieldScene(g, gt, cam, () => {
      contactShadow(g, W * 0.5, GY, 1.5);
      drawFigure(g, { x: W * 0.5, y: GY, s: 1.5, facing: 1, outfit: HERO, pose: POSES.handsOnHead, expr: 'panic', rim: '#a855f7', rim2: '#ef4444', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, W * 0.5, GY - 220, 26, gt, 0.6, false);
    }, () => {
      editorialTitle(g, 'ENERGY', 'SURGING', 240, '#a855f7', '#f8fafc', 1);
    });
  },
});

// s006 (7.08-8.04): "tearing up your arm."
registerShot('s006', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.12 });
    layer(g, cam, 0.25, () => drawBattlefieldSky(g, W, H, H, gt));
    layer(g, cam, 0.55, () => glow(g, W * 0.5, 1020, 400, '#a855f7', 0.35));
    layer(g, cam, 1.0, () => {
      drawArmoredGauntlet(g, W * 0.5, 920, 2.0, gt, 0.45, 1.0, false);
    });
    layer(g, cam, 1.15, () => {
      drawBattlefieldEmbers(g, W, H, gt);
      editorialTitle(g, 'TEARING UP', 'YOUR ARM', 230, '#f8fafc', '#ef4444', 1);
    });
  },
});

// s007 (8.04-9.50): "No armor can hold it."
registerShot('s007', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.08, amp: 7 });
    battlefieldScene(g, gt, cam, () => {
      contactShadow(g, W * 0.5, GY, 1.65);
      drawFigureFront(g, { x: W * 0.5, y: GY, s: 1.65, outfit: HERO, pose: POSES.shrug, expr: 'terrified', rim: '#ef4444', rim2: '#38bdf8', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, W * 0.5, GY - 235, 34, gt, 0.3, false);
    }, () => {
      editorialTitle(g, 'NO ARMOR', 'CAN HOLD IT', 240, '#ef4444', '#f8fafc', 1);
    });
  },
});

// s008 (9.50-10.74): "Nobody else is close enough."
registerShot('s008', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'panRight', { pan: 26, zoom: 0.05 });
    battlefieldScene(g, gt, cam, () => {
      contactShadow(g, W * 0.72, GY - 20, 1.1);
      drawFigure(g, { x: W * 0.72, y: GY - 20, s: 1.1, facing: -1, outfit: JAKE, pose: POSES.point, expr: 'worried', rim: '#7ee8ff', blink: blinkAt(gt) });
    }, () => {
      g.save(); g.globalAlpha = 0.78;
      contactShadow(g, W * 0.24, GY + 20, 1.8);
      drawFigure(g, { x: W * 0.24, y: GY + 20, s: 1.8, facing: 1, outfit: HERO, pose: POSES.reach, expr: 'worried', rim: '#38bdf8', talk: talkAmount(gt) });
      g.restore();
      editorialTitle(g, 'NOBODY ELSE', 'CLOSE ENOUGH', 240, '#f8fafc', '#7ee8ff', 1);
    });
  },
});

// s009 (10.74-12.68): "Back home, someone"
registerShot('s009', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.07 });
    porchScene(g, gt, cam, true, () => {
      contactShadow(g, W * 0.42, 1490, 1.5);
      drawFigureFront(g, { x: W * 0.42, y: 1490, s: 1.5, outfit: MAYA, expr: 'sad', rim: '#fbbf24', blink: blinkAt(gt) });
    }, () => {
      editorialTitle(g, 'BACK HOME,', 'SOMEONE YOU LOVE', 235, '#fbbf24', '#f8fafc', prog(lt, 0.05, 0.3));
    });
  },
});

// s010 (12.68-14.28): "you love is still waiting at the door."
registerShot('s010', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.08 });
    porchScene(g, gt, cam, true, () => {
      contactShadow(g, W * 0.45, 1490, 1.7);
      drawFigureFront(g, { x: W * 0.45, y: 1490, s: 1.7, outfit: MAYA, expr: 'worried', rim: '#fbbf24', blink: blinkAt(gt) });
    }, () => {
      editorialTitle(g, 'STILL WAITING', 'AT THE DOOR', 235, '#f8fafc', '#fbbf24', 1);
    });
  },
});

// s011 (14.28-15.66): "You promised you'd"
registerShot('s011', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.07 });
    porchScene(g, gt, cam, true, () => {
      contactShadow(g, W * 0.48, 1520, 2.05);
      drawFigureFront(g, { x: W * 0.48, y: 1520, s: 2.05, outfit: MAYA, expr: 'sad', rim: '#fbbf24', blink: blinkAt(gt) });
    }, () => {
      editorialTitle(g, 'YOU PROMISED', null, 240, '#fbbf24', null, 1);
    });
  },
});

// s012 (15.66-16.46): "come back this time."
registerShot('s012', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyOut', { zoom: 0.06 });
    porchScene(g, gt, cam, true, () => {
      contactShadow(g, W * 0.45, 1490, 1.55);
      drawFigureFront(g, { x: W * 0.45, y: 1490, s: 1.55, outfit: MAYA, expr: 'sad', rim: '#fbbf24', blink: blinkAt(gt) });
    }, () => {
      editorialTitle(g, 'COME BACK', 'THIS TIME', 235, '#f8fafc', '#fbbf24', 1);
    });
  },
});

// s013 (16.46-17.76): "You could let go,"
registerShot('s013', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyOut', { zoom: 0.06 });
    battlefieldScene(g, gt, cam, () => {
      contactShadow(g, W * 0.5, GY, 1.5);
      drawFigure(g, { x: W * 0.5, y: GY, s: 1.5, facing: 1, outfit: HERO, pose: POSES.stand, expr: 'worried', rim: '#38bdf8', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, W * 0.5 + 4, GY - 220, 26, gt, 0.85, false);
    }, () => {
      editorialTitle(g, 'YOU COULD', 'LET GO', 240, '#f8fafc', '#7ee8ff', 1);
    });
  },
});

// s014 (17.76-19.34): "walk away, live,"
registerShot('s014', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'panLeft', { pan: 22, zoom: 0.05 });
    battlefieldScene(g, gt, cam, () => {
      contactShadow(g, W * 0.48, GY, 1.5);
      drawFigure(g, { x: W * 0.48, y: GY, s: 1.5, facing: -1, outfit: HERO, pose: POSES.stand, expr: 'nervous', rim: '#fbbf24', rim2: '#38bdf8', blink: blinkAt(gt), talk: talkAmount(gt) });
    }, () => {
      editorialTitle(g, 'WALK AWAY,', 'LIVE', 240, '#fbbf24', '#f8fafc', 1);
    });
  },
});

// s015 (19.34-20.64): "but millions of lives"
registerShot('s015', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.1, amp: 8 });
    battlefieldScene(g, gt, cam, () => {
      glow(g, W * 0.5, 960, 480, '#ef4444', 0.45);
      contactShadow(g, W * 0.5, GY, 1.45);
      drawFigureFront(g, { x: W * 0.5, y: GY, s: 1.45, outfit: HERO, pose: POSES.handsOnHead, expr: 'scared', rim: '#ef4444', blink: blinkAt(gt), talk: talkAmount(gt) });
    }, () => {
      editorialTitle(g, 'BUT MILLIONS', 'OF LIVES', 240, '#f8fafc', '#ef4444', 1);
    });
  },
});

// s016 (20.64-21.64): "would be lost."
registerShot('s016', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.08, amp: 7 });
    battlefieldScene(g, gt, cam, () => {
      glow(g, W * 0.5, 1080, 420, '#ef4444', 0.5);
      contactShadow(g, W * 0.5, GY, 1.6);
      drawFigureFront(g, { x: W * 0.5, y: GY, s: 1.6, outfit: JAKE, pose: POSES.handsOnHead, expr: 'terrified', rim: '#ef4444', blink: blinkAt(gt) });
    }, () => {
      editorialTitle(g, 'WOULD BE', 'LOST', 240, '#ef4444', '#f8fafc', 1);
    });
  },
});

// s017 (21.64-22.74): "One snap"
registerShot('s017', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.1 });
    layer(g, cam, 0.25, () => drawBattlefieldSky(g, W, H, H, gt));
    layer(g, cam, 0.55, () => glow(g, W * 0.5, 960, 420, '#fbbf24', 0.35));
    layer(g, cam, 1.0, () => {
      drawArmoredGauntlet(g, W * 0.5, 980, 1.8, gt, lerp(0.55, 0.94, prog(lt, 0, dur)), 1.0, false);
    });
    layer(g, cam, 1.15, () => {
      drawBattlefieldEmbers(g, W, H, gt);
      editorialTitle(g, 'ONE', 'SNAP', 240, '#f8fafc', '#fbbf24', 1);
    });
  },
});

// s018 (22.74-23.60): "saves millions."
registerShot('s018', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyOut', { zoom: 0.08 });
    battlefieldScene(g, gt, cam, () => {
      drawChestCore(g, W * 0.5, 980, 210, gt, 1.0, false);
    }, () => {
      editorialTitle(g, 'SAVES', 'MILLIONS', 240, '#7ee8ff', '#f8fafc', 1);
    });
  },
});

// s019 (23.60-25.44): "But it could cost you everything."
registerShot('s019', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.07 });
    layer(g, cam, 0.25, () => drawBattlefieldSky(g, W, H, H, gt));
    layer(g, cam, 0.55, () => glow(g, W * 0.5, 960, 400, '#ef4444', 0.28));
    layer(g, cam, 1.0, () => {
      bigFace(g, W * 0.5, 860, 265, { outfit: HERO, expr: 'realization', rim: '#38bdf8', rim2: '#ef4444', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, W * 0.5, 1490, 82, gt, 0.22, false);
    });
    layer(g, cam, 1.15, () => {
      drawBattlefieldEmbers(g, W, H, gt);
      editorialTitle(g, 'COSTS YOU', 'EVERYTHING', 240, '#f8fafc', '#ef4444', 1);
    });
  },
});

// s020 (25.44-26.60): "Time is ticking."
registerShot('s020', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'impact', { zoom: 0.07, amp: 5 });
    const rem = lerp(3.0, 1.2, prog(lt, 0, dur));
    battlefieldScene(g, gt, cam, () => {
      drawCoreTimerHUD(g, W * 0.5, 320, 94, rem, 3.0);
      contactShadow(g, W * 0.5, GY, 1.55);
      drawFigureFront(g, { x: W * 0.5, y: GY, s: 1.55, outfit: HERO, pose: POSES.reach, expr: 'panic', rim: '#ef4444', rim2: '#38bdf8', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, W * 0.5, GY - 225, 28, gt, 0.28, false);
    });
  },
});

// s021 (26.60-27.76): "Your hand is shaking."
registerShot('s021', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.1 });
    layer(g, cam, 0.25, () => drawBattlefieldSky(g, W, H, H, gt));
    layer(g, cam, 0.55, () => glow(g, W * 0.5, 980, 400, '#ef4444', 0.3));
    layer(g, cam, 1.0, () => {
      drawArmoredGauntlet(g, W * 0.5, 980, 1.9, gt, 0.82, 1.0, false);
    });
    layer(g, cam, 1.15, () => {
      drawBattlefieldEmbers(g, W, H, gt);
      editorialTitle(g, 'YOUR HAND IS', 'SHAKING', 240, '#f8fafc', '#fbbf24', 1);
    });
  },
});

// s022 (27.76-28.76): "Would you?" — LOOP ANCHOR (matches s001 framing)
registerShot('s022', {
  draw(g, lt, info) {
    const dur = info.shot.end - info.shot.start, gt = info.globalT;
    const cam = cameraRig(lt, dur, 'dollyIn', { zoom: 0.05 });
    battlefieldScene(g, gt, cam, () => {
      const hx = W * 0.44, sc = 1.75;
      contactShadow(g, hx, GY, sc);
      drawFigure(g, { x: hx, y: GY, s: sc, facing: 1, outfit: HERO, pose: POSES.reach, expr: 'worried', rim: '#38bdf8', rim2: '#f59e0b', blink: blinkAt(gt), talk: talkAmount(gt) });
      drawChestCore(g, hx + 14, GY - 252, 28, gt, 0.85, false);
      drawArmoredGauntlet(g, hx + 114, GY - 365, 0.22, gt, 0.65, 0.85, false);
    }, () => {
      editorialTitle(g, 'WOULD YOU?', '1 SNAP  ·  2 PASS', 240, '#fbbf24', '#7ee8ff', 1);
    });
  },
});
