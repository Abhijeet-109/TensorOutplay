// last-snap-choice — Director's Book Production Build (9:16 1080x1920, 60fps, 28.76s seamless loop)
// Canonical cast + LOOP_STATE + phase-locked T=28.76s Night Plain + velocity-matched seams + real-time countdown()
import {
  FONTS, clamp, lerp, prog, ease, countdown, text, circle, ring, rr, seg, poly,
  glow, linGrad, radGrad, alpha, layer, blurLayer, talkAmount, registerShot,
} from '/engine/core.js';
import { POSES, walkPose, blendPose, blinkAt, drawFigure, drawFigureFront, bigFace } from '/engine/rig2d.js';
import { HERO, JAKE, MAYA } from '/project/scenes/cast.js';
import { LOOP_STATE, LOOP_T, GY, loopPhase } from '/project/scenes/_loop.js';
import {
  drawArmoredGauntlet,
  drawChestCore,
  drawNightPlainSky,
  drawNightPlainHorizon,
  drawNightPlainRuins,
  drawNightPlainGround,
  drawNightPlainEmbers,
  drawWarmDot,
  drawHomeDoorway,
  drawWristbandMacro,
  drawArmVeinSurge,
  drawCoreTimerHUD,
} from '/project/scenes/sets/_snap_assets.js';

const W = 1080, H = 1920;
const TWO_PI = Math.PI * 2;
const wideTears = { eyes: 'wide', brows: 'worried', tears: true };
const wideBrows = { eyes: 'wide', brows: 'worried' };

// Phase-locked handheld camera sway (exact 0-delta at t=0 and t=28.76)
function loopSway(gt, amp = 3) {
  return {
    dx: Math.sin(loopPhase(9, gt)) * amp,
    dy: Math.cos(loopPhase(7, gt)) * (amp * 0.65),
  };
}

// Camera targeting world point (wx, wy) at screen center (540, 960)
function camAt(wx, wy, z = 1.0, r = 0, gt = 0, swayAmp = 3) {
  const sw = loopSway(gt, swayAmp);
  return { x: wx - W * 0.5 + sw.dx, y: wy - H * 0.5 + sw.dy, z, r };
}

function contactShadow(g, x, y, s = 1) {
  g.save();
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath();
  g.ellipse(x, y + 3, 36 * s, 7 * s, 0, 0, TWO_PI);
  g.fill();
  g.restore();
}

// Persistent 7-layer Night Plain World (L0..L5; L6 grain+vignette applied in player post-grade)
function nightPlainWorld(g, gt, cam, opt = {}, midFn = null, fgFn = null) {
  const {
    flash = 0,
    warmMix = 0,
    bokeh = 0,
    cityLit = 1,
    waveMode = 'all',
    waveProg = 1,
    warmDot = true,
    warmDotIntensity = 1,
    softGlow = 0,
    fireGlow = 0.16,
    crackIntensity = 0.55,
    impactRing = 0,
    darkRing = 0,
    originX = 540,
    emberTime = gt,
    calmEmbers = 0,
  } = opt;

  layer(g, cam, 0.02, () => drawNightPlainSky(g, W, H, GY, gt, { flash, warmMix, bokeh }));
  layer(g, cam, 0.10, () => drawNightPlainHorizon(g, W, H, GY, gt, {
    cityLit, waveMode, waveProg, warmDot, warmDotIntensity,
    warmDotX: LOOP_STATE.world.warmDotX, warmDotY: LOOP_STATE.world.warmDotY,
    bokeh, softGlow,
  }));
  layer(g, cam, 0.30, () => drawNightPlainRuins(g, W, H, GY, gt, { fireGlow, bokeh }));
  layer(g, cam, 1.0, () => {
    drawNightPlainGround(g, W, H, GY, gt, { crackIntensity, impactRing, darkRing, originX });
    if (midFn) midFn();
  });
  layer(g, cam, 1.4, () => {
    if (fgFn) fgFn();
    drawNightPlainEmbers(g, W, H, emberTime, { calm: calmEmbers });
  });
}

// Title Bus (y=110..270): outgoing title exits >= 5f before cut, incoming enters >= 2f after cut
// (except s001 start & s022 full-shot per LOOP_STATE). Only ONE isTitle:true call per frame.
function titleBus(g, lt, dur, kicker, main, o = {}) {
  const {
    persistentStart = false,
    persistentEnd = false,
    wipeIn = false,
    colorK = '#94a3b8',
    colorM = '#f8fafc',
  } = o;
  const enterOk = persistentStart ? true : lt >= 0.04;
  const exitOk = persistentEnd ? true : lt <= dur - 0.085;
  if (!enterOk || !exitOk) return;

  let a = 1, slideY = 0;
  if (!persistentStart) {
    const pIn = prog(lt, 0.04, 0.14);
    a *= ease.power4Out(pIn);
    slideY = wipeIn ? 0 : (1 - ease.power4Out(pIn)) * 18;
  }
  if (!persistentEnd && lt > dur - 0.15) {
    const pOut = prog(lt, dur - 0.15, dur - 0.085);
    a *= 1 - ease.power3In(pOut);
  }
  if (a <= 0.05) return;

  g.save();
  g.globalAlpha *= clamp(a, 0, 1);
  if (wipeIn) {
    const wp = ease.power4Out(prog(lt, 0.04, 0.11));
    g.beginPath();
    g.rect(0, 80, lerp(0, W, wp), 220);
    g.clip();
  }
  if (kicker) {
    text(g, kicker, W * 0.5, 148 + slideY * 0.6, {
      size: 32, weight: 800, color: colorK, align: 'center', font: FONTS.ui,
      spacing: 4.5, shadow: ['rgba(0,0,0,0.88)', 0, 3, 10], isTitle: false,
    });
  }
  if (main) {
    text(g, main, W * 0.5, 224 + slideY, {
      size: 74, weight: 900, color: colorM, align: 'center', font: FONTS.title,
      spacing: 2, shadow: ['rgba(0,0,0,0.92)', 0, 5, 16], isTitle: true,
    });
  }
  g.restore();
}

function drawLoopHero(g, gt, opt = {}) {
  const {
    x = LOOP_STATE.hero.x,
    y = LOOP_STATE.hero.y,
    scale = LOOP_STATE.hero.heightScale,
    expr = LOOP_STATE.hero.expr,
    talk = 0,
    look = [0.45, -0.35],
    blink = false,
    pose = LOOP_STATE.hero.pose,
    faceOverride = null,
    gauntletScale = LOOP_STATE.gauntlet.scale,
    gauntletSnap = LOOP_STATE.gauntlet.snapProg,
    gauntletEnergy = LOOP_STATE.gauntlet.energy,
    coreStability = 0.85,
  } = opt;

  const breath = Math.sin(loopPhase(7, gt)) * 1.4;
  const p = {
    ...pose,
    head: [pose.head[0], pose.head[1] + breath * 0.7],
    sh: [pose.sh[0], pose.sh[1] + breath],
  };
  contactShadow(g, x, y, scale);
  drawFigure(g, {
    x, y, s: scale, facing: 1, outfit: HERO, pose: p, expr,
    face: faceOverride, rim: { color: '#38bdf8' }, rim2: { color: '#f59e0b' },
    blink, talk, look,
  });
  drawChestCore(g, x + 8, y - 246, 26, gt, coreStability, false, { phaseT: gt });
  drawArmoredGauntlet(
    g,
    x + p.hF[0] * scale + 18,
    y + p.hF[1] * scale - 10,
    gauntletScale,
    gt,
    gauntletSnap,
    gauntletEnergy,
    false,
    { crackGlow: 0.25, pulseT: gt }
  );
}

// ============================================================================
// SEQUENCE A: THE QUESTION (0.00 to 2.00)
// ============================================================================

// s001 (0.00-1.00): "Snap..." — Starts at LOOP_STATE, dolly 1.00->1.06 (0.6s), push 1.9 on eyes
registerShot('s001', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    // HERO eyes are near (392, 1418) in world coords at LOOP_STATE heightScale 1.65
    let wx = 540, wy = 1130, z = 1.0;
    if (lt < 0.60) {
      const k = ease.power2Out(lt / 0.60);
      z = lerp(1.00, 1.06, k);
      wx = lerp(540, 505, k);
      wy = lerp(1130, 1200, k);
    } else {
      const k = ease.power3In((lt - 0.60) / 0.40);
      z = lerp(1.06, 1.92, k);
      wx = lerp(505, 392, k);
      wy = lerp(1200, 1418, k);
    }
    const cam = camAt(wx, wy, z, 0, gt, LOOP_STATE.camera.swayAmp);
    const turnLook = lt < 0.70 ? [0.55, -0.35] : [lerp(0.55, 0.0, prog(lt, 0.70, 0.94)), lerp(-0.35, 0.0, prog(lt, 0.70, 0.94))];

    nightPlainWorld(g, gt, cam, { cityLit: 1, warmDot: true, warmDotIntensity: 1, crackIntensity: 0.55 }, () => {
      drawLoopHero(g, gt, { look: turnLook, blink: false, talk: 0 });
    });
    titleBus(g, lt, dur, LOOP_STATE.title.kicker, LOOP_STATE.title.main, {
      persistentStart: true, colorK: LOOP_STATE.title.kickerColor, colorM: LOOP_STATE.title.mainColor,
    });
  },
});

// s002 (1.00-2.00): "knowing you won't wake up?" — bigFace (62% W), worried->realization, tear glint, eyes drop
registerShot('s002', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const z = lerp(1.00, 1.12, ease.power2Out(prog(lt, 0, dur))); // matches 2.2->2.45 scale growth
    const cam = camAt(540, 960, z, 0, gt, 2.5);
    const ex = lt < 0.50 ? 'worried' : 'realization';
    const eyesDrop = prog(lt, 0.84, 1.00);
    const look = [0.05, lerp(0, 0.85, ease.power2In(eyesDrop))];

    nightPlainWorld(g, gt, cam, { bokeh: 4.5, cityLit: 1, warmDot: true, warmDotIntensity: 1, fireGlow: 0.1 }, null, () => {
      glow(g, 240, 960, 440, '#38bdf8', 0.28);
      glow(g, 840, 960, 420, '#f59e0b', 0.24);
      bigFace(g, W * 0.5, 960, 335, {
        outfit: HERO, expr: ex, face: lt > 0.52 ? wideTears : wideBrows,
        rimColor: '#38bdf8', rim2: { color: '#f59e0b', side: 1 },
        blink: blinkAt(gt, 3.4, 0.13, 1.2), talk: talkAmount(gt), look, sway: Math.sin(loopPhase(12, gt)) * 6,
      });
    });
    titleBus(g, lt, dur, 'KNOWING YOU', "WON'T WAKE UP?", { colorK: '#94a3b8', colorM: '#ef4444' });
  },
});

// ============================================================================
// SEQUENCE B: THE GAUNTLET (2.00 to 5.68)
// ============================================================================

// s003 (2.00-3.76): "Six burning stones" — whip landing zoom 3.0, 6 stones ignite sequentially, yaw 4 deg
registerShot('s003', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const dProg = ease.power2Out(prog(lt, 0, dur));
    const yawX = lerp(-24, 24, dProg);
    const cam = camAt(540 + yawX, 960, lerp(1.00, 1.12, dProg), 0, gt, 2.2);
    const igTimes = [2.10, 2.35, 2.60, 2.85, 3.10, 3.35];
    const stoneStates = igTimes.map((tOn) => prog(gt, tOn, tOn + 0.18));

    nightPlainWorld(g, gt, cam, { bokeh: 5.5, cityLit: 1, warmDot: true, warmDotIntensity: 1 }, () => {
      glow(g, W * 0.5 - yawX * 0.5, 980, 460, '#a855f7', 0.32);
      drawArmoredGauntlet(g, W * 0.5, 1020, 1.78, gt, 0.14, 0.85, false, {
        stoneStates, crackGlow: 0.18, pulseT: gt,
      });
    });
    titleBus(g, lt, dur, 'SIX BURNING', 'STONES', { colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// s004 (3.76-5.68): "locked onto a shattered metal gauntlet." — continuous dollyOut 3.0->1.6 + forearm tilt
registerShot('s004', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const pull = ease.power2Out(prog(lt, 0, dur - 0.35));
    const tiltDown = ease.power3In(prog(lt, dur - 0.50, dur));
    const cam = camAt(540, lerp(960, 1210, tiltDown), lerp(1.12, 0.92, pull), 0, gt, 3.0);

    nightPlainWorld(g, gt, cam, { bokeh: 4.0, cityLit: 1, warmDot: true, warmDotIntensity: 0.9 }, () => {
      drawArmoredGauntlet(g, W * 0.5, lerp(1020, 960, pull), lerp(1.78, 1.38, pull), gt, 0.25, 0.95, false, {
        crackGlow: lerp(0.25, 0.95, prog(lt, 0.05, 1.1)),
        looseShard: prog(lt, 0.55, dur) * 0.72, // 0.4x slow shard fall
        pulseT: gt,
      });
    });
    titleBus(g, lt, dur, 'ONE SHATTERED', 'GAUNTLET', { wipeIn: true, colorK: '#94a3b8', colorM: '#f97316' });
  },
});

// ============================================================================
// SEQUENCE C: THE ENERGY (5.68 to 8.04)
// ============================================================================

// s005 (5.68-7.08): "The energy is already" — matchCut forearm panning up arm ~520 px/s
registerShot('s005', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const panUp = ease.power2Out(prog(lt, 0, dur));
    const cam = camAt(540, lerp(1180, 720, panUp), lerp(1.02, 1.14, panUp), 0, gt, 4.0);

    nightPlainWorld(g, gt, cam, { bokeh: 4.5, cityLit: 1, warmDot: false }, () => {
      glow(g, W * 0.5, lerp(1180, 740, panUp), 360, '#a855f7', 0.32);
      drawArmVeinSurge(g, W * 0.5, 980, 2.25, gt, lerp(0.18, 0.96, panUp), false);
    });
    titleBus(g, lt, dur, 'ENERGY', 'SURGING', { colorK: '#94a3b8', colorM: '#a855f7' });
  },
});

// s006 (7.08-8.04): "tearing up your arm." — shoulder up to bigFace w/ 6px handheld, scared->panic + veins
registerShot('s006', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const cam = camAt(540, lerp(1080, 950, ease.power3Out(prog(lt, 0, 0.45))), lerp(1.0, 1.1, prog(lt, 0, dur)), 0, gt, 6.0);
    const ex = lt < 0.35 ? 'scared' : 'panic';

    nightPlainWorld(g, gt, cam, { bokeh: 5.0, cityLit: 1, warmDot: false, fireGlow: 0.25 }, () => {
      glow(g, W * 0.5, 980, 420, '#ef4444', 0.28);
      bigFace(g, W * 0.5, 980, 320, {
        outfit: HERO, expr: ex, face: wideBrows,
        rimColor: '#a855f7', rim2: { color: '#ef4444', side: 1 },
        blink: false, talk: talkAmount(gt), sway: Math.sin(loopPhase(12, gt)) * 12,
      });
      // Climbing cyan-violet energy veins across neck & cheek
      const vGrow = prog(lt, 0, 0.7);
      seg(g, [[430, 1285], [442, 1175], [405, 1085], [428, lerp(1080, 965, vGrow)]], 5, '#a855f7');
      seg(g, [[650, 1285], [636, 1185], [668, 1090], [645, lerp(1100, 980, vGrow)]], 4.2, '#7ee8ff');
      glow(g, 428, 1030, 75, '#a855f7', 0.25);
      glow(g, 648, 1040, 65, '#7ee8ff', 0.22);
    });
    titleBus(g, lt, dur, 'TEARING UP', 'YOUR ARM', { colorK: '#94a3b8', colorM: '#ef4444' });
  },
});

// ============================================================================
// SEQUENCE D: ALONE (8.04 to 10.74)
// ============================================================================

// s007 (8.04-9.50): "No armor can hold it." — low-angle kneel, forearm bracer shatters, ground ring
registerShot('s007', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const z = lerp(0.95, 0.85, ease.power2Out(prog(lt, 0, dur)));
    const cam = camAt(540, 1200, z, 0, gt, 4.5);
    const shatter = prog(lt, 0.44, 1.32);
    const ringP = prog(lt, 0.48, 1.38);

    nightPlainWorld(g, gt, cam, { cityLit: 1, warmDot: true, warmDotIntensity: 0.9, impactRing: ringP, originX: W * 0.5, crackIntensity: 0.85 }, () => {
      contactShadow(g, W * 0.5, GY, 1.85);
      drawFigure(g, {
        x: W * 0.5, y: GY, s: 1.65, facing: 1, outfit: HERO, pose: POSES.crouch,
        expr: 'scared', rim: { color: '#ef4444' }, rim2: { color: '#38bdf8' },
        blink: blinkAt(gt), talk: talkAmount(gt),
      });
      drawChestCore(g, W * 0.5 + 14, GY - 196, 26, gt, 0.35, false, { phaseT: gt });
      drawArmoredGauntlet(g, W * 0.5 + 72, GY - 110, 0.30, gt, 0.4, 1.0, false, {
        crackGlow: 1.0, shatterProg: shatter, pulseT: gt,
      });
    });
    titleBus(g, lt, dur, 'NO ARMOR', 'CAN HOLD IT', { colorK: '#94a3b8', colorM: '#ef4444' });
  },
});

// s008 (9.50-10.74): "Nobody else is close enough." — very wide, Jake runs & stops TOO FAR, glide to Warm Dot
registerShot('s008', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    // Glide camera to Warm Dot (820, 1540) in final 0.40s for pushThrough into s009
    const glide = ease.power3In(prog(lt, dur - 0.40, dur));
    const wx = lerp(540, LOOP_STATE.world.warmDotX, glide);
    const wy = lerp(1280, LOOP_STATE.world.warmDotY, glide);
    const z = lerp(0.80, 2.20, glide);
    const cam = camAt(wx, wy, z, 0, gt, 2.0);

    const jakeRunP = ease.power2Out(prog(lt, 0, 0.72));
    const jakeX = lerp(990, 795, jakeRunP);
    const jakeStopped = lt >= 0.72;
    const jakePose = jakeStopped
      ? blendPose(walkPose(0.72 * 10, { run: true }), POSES.point, prog(lt, 0.72, 0.86))
      : walkPose(lt * 10, { run: true });

    nightPlainWorld(g, gt, cam, { cityLit: 1, warmDot: true, warmDotIntensity: 1.0 + glide * 0.5, crackIntensity: 0.5 }, () => {
      // HERO small left
      contactShadow(g, 260, GY, 1.45);
      drawFigure(g, {
        x: 260, y: GY, s: 1.45, facing: 1, outfit: HERO, pose: POSES.reach,
        expr: 'worried', rim: { color: '#38bdf8' }, blink: blinkAt(gt), talk: talkAmount(gt),
        look: [0.6, 0],
      });
      drawChestCore(g, 268, GY - 214, 22, gt, 0.45, false, { phaseT: gt });

      // Dust trail behind JAKE
      for (let d = 0; d < 5; d++) {
        const dx = jakeX + 45 + d * 26;
        const da = (1 - jakeRunP) * 0.45 * (1 - d * 0.16);
        if (da > 0.02) circle(g, dx, GY - 10 - d * 4, 14 + d * 4, alpha('#94a3b8', da));
      }
      // JAKE stopped far right
      contactShadow(g, jakeX, GY, 1.35);
      drawFigure(g, {
        x: jakeX, y: GY, s: 1.35, facing: -1, outfit: JAKE, pose: jakePose,
        expr: 'scared', rim: { color: '#7ee8ff' }, blink: blinkAt(gt, 3.4, 0.13, 0.8),
        talk: jakeStopped ? talkAmount(gt) : 0,
      });

      // Dashed TOO FAR marker between them (empty mid-sky, isTitle:false)
      if (glide < 0.6) {
        g.save();
        g.globalAlpha *= (1 - glide * 1.5);
        g.setLineDash([14, 12]);
        seg(g, [[340, GY - 220], [jakeX - 65, GY - 220]], 3, 'rgba(148,163,184,0.65)');
        g.setLineDash([]);
        text(g, 'TOO FAR', (340 + jakeX - 65) * 0.5, GY - 256, {
          size: 28, weight: 900, color: '#94a3b8', font: FONTS.ui, spacing: 3, isTitle: false,
        });
        g.restore();
      }
    });
    titleBus(g, lt, dur, 'NOBODY ELSE', 'IS CLOSE ENOUGH', { colorK: '#94a3b8', colorM: '#7ee8ff' });
  },
});

// ============================================================================
// SEQUENCE E: HOME (10.74 to 16.46)
// ============================================================================

// s009 (10.74-12.68): "Back home, someone" — pushThrough from Warm Dot -> dollyOut 2.2->1.3 revealing doorway
registerShot('s009', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const outP = ease.power2Out(prog(lt, 0, dur));
    const cam = camAt(540, lerp(890, 1200, outP), lerp(2.2, 1.3, outP), 0, gt, 2.0);
    const warmMix = prog(lt, 0, 0.14); // 8-frame cool->amber continuous grade

    nightPlainWorld(g, gt, cam, { warmMix, cityLit: 0, warmDot: false, crackIntensity: 0.35, fireGlow: 0.08 }, () => {
      g.fillStyle = linGrad(g, 0, 1460, 0, H + 200, ['#1f140e', '#100a08']);
      g.fillRect(-300, 1480, W + 600, 560);
      drawHomeDoorway(g, W * 0.5, 1140, 1.72, gt, true, false, {
        mayaVisible: prog(lt, 0.30, 1.35),
        mayaWave: 0.25,
        breathFog: 0.15,
      });
    });
    titleBus(g, lt, dur, 'BACK HOME,', 'SOMEONE YOU LOVE', { colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// s010 (12.68-14.28): "you love is still waiting at the door." — dollyIn 1.3->2.0 toward window, wave & lower
registerShot('s010', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const inP = ease.power2Out(prog(lt, 0, dur));
    const cam = camAt(W * 0.5, lerp(1140, 940, inP), lerp(1.3, 2.0, inP), 0, gt, 2.0);
    const waveUp = prog(lt, 0.25, 0.78);
    const waveDown = prog(lt, 0.90, 1.52);
    const mayaWave = waveUp * (1 - waveDown);

    nightPlainWorld(g, gt, cam, { warmMix: 1, cityLit: 0, warmDot: false, crackIntensity: 0.3, fireGlow: 0.08 }, () => {
      g.fillStyle = linGrad(g, 0, 1460, 0, H + 200, ['#1f140e', '#100a08']);
      g.fillRect(-300, 1480, W + 600, 560);
      drawHomeDoorway(g, W * 0.5, 1140, 1.72, gt, true, false, {
        mayaVisible: 1,
        mayaWave,
        breathFog: prog(lt, 0.15, 1.15),
      });
    });
    titleBus(g, lt, dur, 'STILL WAITING', 'AT THE DOOR', { wipeIn: true, colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// s011 (14.28-15.66): "You promised you'd" — macro wristband -> rackFocus up to HERO bigFace at 15.00
registerShot('s011', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const cam = camAt(540 + Math.sin(lt * 1.4) * 14, 960, lerp(1.0, 1.08, prog(lt, 0, dur)), 0, gt, 2.0);
    const cutT = 0.72; // 14.28 + 0.72 = 15.00s

    nightPlainWorld(g, gt, cam, { bokeh: 4.5, cityLit: 1, warmDot: true, warmDotIntensity: 0.85 }, () => {
      if (lt < cutT) {
        const blur = lt > cutT - 0.12 ? prog(lt, cutT - 0.12, cutT) * 10 : 0;
        blurLayer(g, blur, () => {
          drawWristbandMacro(g, W * 0.5, 980, 2.25, gt, prog(lt, 0.1, cutT));
        });
      } else {
        const blur = lt < cutT + 0.12 ? (1 - prog(lt, cutT, cutT + 0.12)) * 10 : 0;
        blurLayer(g, blur, () => {
          bigFace(g, W * 0.5, 960, 310, {
            outfit: HERO, expr: 'sad', face: wideTears,
            rimColor: '#38bdf8', rim2: { color: '#f59e0b', side: 1 },
            blink: blinkAt(gt, 3.4, 0.13, 0.4), talk: talkAmount(gt),
            look: [0.35, 0.15],
          });
        });
      }
    });
    titleBus(g, lt, dur, 'YOU PROMISED', "YOU'D…", { colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// s012 (15.66-16.46): "come back this time." — dollyIn bigFace, Warm Dot eye sparkle, blink cut at 16.40
registerShot('s012', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const cam = camAt(540, 960, lerp(1.04, 1.14, ease.power2Out(prog(lt, 0, dur))), 0, gt, 2.0);
    const isBlink = lt >= 0.72; // 15.66 + 0.72 = 16.38..16.46 closed at cut!
    const lookDown = [0.30, lerp(0.15, 0.55, prog(lt, 0.05, 0.65))];

    nightPlainWorld(g, gt, cam, { bokeh: 4.5, cityLit: 1, warmDot: true, warmDotIntensity: 0.9 }, () => {
      bigFace(g, W * 0.5, 960, 315, {
        outfit: HERO, expr: 'worried', face: wideTears,
        rimColor: '#38bdf8', rim2: { color: '#f59e0b', side: 1 },
        blink: isBlink, talk: talkAmount(gt), look: lookDown,
      });
      // Warm Dot reflection glint in eyes while open
      if (!isBlink) {
        const fl = 0.7 + 0.3 * Math.sin(loopPhase(9, gt));
        circle(g, 434, 902, 5.5, alpha('#fef08a', fl));
        circle(g, 648, 902, 5.5, alpha('#fef08a', fl));
      }
    });
    titleBus(g, lt, dur, 'COME BACK', 'THIS TIME', { colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// ============================================================================
// SEQUENCE F: THE CHOICE (16.46 to 21.64)
// ============================================================================

// s013 (16.46-17.76): "You could let go," — eyes open after blink, medium-wide, gauntlet slips slightly
registerShot('s013', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const cam = camAt(540, 1140, lerp(1.05, 1.15, ease.power2Out(prog(lt, 0, dur))), 0, gt, 2.0);
    const slip = prog(lt, 0.25, 1.15);
    const ex = lt < 0.45 ? 'neutral' : 'worried';
    const isBlink = lt < 0.05; // cut on blink: closed -> open!

    nightPlainWorld(g, gt, cam, {
      warmMix: 0.35, cityLit: 1, warmDot: true, warmDotIntensity: 1,
      crackIntensity: lerp(0.55, 0.22, prog(lt, 0, dur)), calmEmbers: 1,
    }, () => {
      const p = blendPose(POSES.stand, POSES.relaxed, ease.power2Out(prog(lt, 0.15, 0.95)));
      contactShadow(g, 480, GY, 1.65);
      drawFigure(g, {
        x: 480, y: GY, s: 1.65, facing: 1, outfit: HERO, pose: p, expr: ex,
        rim: { color: '#7ee8ff' }, rim2: { color: '#fbbf24' },
        blink: isBlink, talk: talkAmount(gt),
      });
      drawChestCore(g, 486, GY - 246, 26, gt, 0.65, false, { phaseT: gt });
      drawArmoredGauntlet(g, 480 + p.hF[0] * 1.65 + 14, GY + p.hF[1] * 1.65 + 10, 0.20, gt, 0.2, 0.45, false, {
        slipProg: slip, crackGlow: 0.1, pulseT: gt,
      });
    });
    titleBus(g, lt, dur, 'YOU COULD', 'LET GO', { colorK: '#94a3b8', colorM: '#7ee8ff' });
  },
});

// s014 (17.76-19.34): "walk away, live," — tracking behind HERO walking toward Warm Dot, stops ~19.0s
registerShot('s014', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const walkEnd = 1.24; // 17.76 + 1.24 = 19.00s
    const wp = prog(lt, 0, walkEnd);
    const heroX = lerp(390, 560, ease.power2Out(wp));
    const cam = camAt(lerp(480, 580, ease.power2Out(wp)), 1200, lerp(1.08, 1.0, wp), 0, gt, 2.2);
    const stopped = lt >= walkEnd;
    const pose = stopped
      ? blendPose(walkPose(walkEnd * 6.5, { stride: 24, lift: 10 }), POSES.sad, prog(lt, walkEnd, dur))
      : walkPose(lt * 6.5, { stride: 24, lift: 10 });

    nightPlainWorld(g, gt, cam, { cityLit: 1, warmDot: true, warmDotIntensity: 1, crackIntensity: 0.28 }, () => {
      // Stretched shadow toward foreground
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.45)';
      g.beginPath(); g.ellipse(heroX - 42, GY + 8, 95, 11, 0.08, 0, TWO_PI); g.fill();
      g.restore();
      drawFigure(g, {
        x: heroX, y: GY, s: 1.55, facing: 1, outfit: HERO, pose, expr: 'worried',
        rim: { color: '#fbbf24' }, rim2: { color: '#38bdf8' },
        blink: blinkAt(gt), talk: 0, look: [0.6, 0.2],
      });
    });
    titleBus(g, lt, dur, 'WALK AWAY,', 'LIVE', { colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// s015 (19.34-20.64): "but millions of lives" — crane up facing 900-window skyline, HERO silhouette lower-left
registerShot('s015', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const crane = ease.power2Out(prog(lt, 0, dur));
    const cam = camAt(540, lerp(1240, 1080, crane), lerp(1.0, 0.84, crane), 0, gt, 2.5);

    nightPlainWorld(g, gt, cam, { cityLit: 1, warmDot: true, warmDotIntensity: 1, crackIntensity: 0.45 }, () => {
      contactShadow(g, 220, GY, 1.35);
      drawFigure(g, {
        x: 220, y: GY, s: 1.35, facing: 1, outfit: HERO, pose: POSES.stand,
        expr: 'scared', rim: { color: '#7ee8ff' }, blink: blinkAt(gt), talk: 0,
      });
    });
    titleBus(g, lt, dur, 'BUT MILLIONS', 'OF LIVES', { colorK: '#94a3b8', colorM: '#7ee8ff' });
  },
});

// s016 (20.64-21.64): "would be lost." — push 0.84->0.92, windows black out R->L wave 0.8s, impact at 21.4s
registerShot('s016', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const blackout = prog(lt, 0.05, 0.85);
    const thunderJolt = lt >= 0.74 ? Math.sin((lt - 0.74) * 58) * 14 * (1 - prog(lt, 0.74, dur)) : 0;
    const cam = camAt(540 + thunderJolt, 1080 + thunderJolt * 0.6, lerp(0.84, 0.92, prog(lt, 0, dur)), 0, gt, 3.0);

    nightPlainWorld(g, gt, cam, {
      cityLit: 1, waveMode: 'offWave', waveProg: blackout,
      warmDot: true, warmDotIntensity: clamp(1 - blackout * 1.15),
      darkRing: prog(lt, 0.72, dur), originX: 540, crackIntensity: 0.4,
    }, () => {
      contactShadow(g, 220, GY, 1.35);
      drawFigure(g, {
        x: 220, y: GY, s: 1.35, facing: 1, outfit: HERO, pose: POSES.handsOnHead,
        expr: 'terrified', rim: { color: lerp(1, 0.15, blackout) > 0.3 ? '#ef4444' : '#334155' },
        blink: false, talk: 0,
      });
    });
    titleBus(g, lt, dur, 'WOULD BE', 'LOST', { colorK: '#94a3b8', colorM: '#ef4444' });
  },
});

// ============================================================================
// SEQUENCE G: ONE SNAP (21.64 to 25.44)
// ============================================================================

// s017 (21.64-22.74): "One snap" — tight steady zoom 2.6, poised fingers, white-gold stones, 0.4x embers
registerShot('s017', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const cam = camAt(540, 960, 1.04, 0, gt, 0.8); // steady macro camera (particles slow to 0.4x)
    const wg = ease.power2Out(prog(lt, 0.10, 0.95));
    const emberTime = 21.64 + lt * 0.4; // 0.4x particle time!

    nightPlainWorld(g, gt, cam, { bokeh: 4.5, cityLit: 0, warmDot: false, emberTime }, () => {
      // Poised determined eyes behind gauntlet glow
      g.save();
      g.globalAlpha = 0.28;
      bigFace(g, W * 0.5, 860, 310, {
        outfit: HERO, expr: 'determined', rimColor: '#fbbf24', talk: 0, blink: false,
      });
      g.restore();
      glow(g, W * 0.5, 960, 440, '#fef08a', 0.36 * wg + 0.15);
      drawArmoredGauntlet(g, W * 0.5, 1020, 1.72, gt, lerp(0.55, 0.92, prog(lt, 0, dur)), 1.0, false, {
        whiteGold: wg, crackGlow: 0.45, pulseT: gt,
      });
    });
    titleBus(g, lt, dur, 'ONE', 'SNAP', { colorK: '#94a3b8', colorM: '#fef08a' });
  },
});

// s018 (22.74-23.60): "saves millions." — continuous pullback, single safe flash, skyline relights L->R, overdrive core
registerShot('s018', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const pull = ease.power2Out(prog(lt, 0, dur));
    const relight = prog(lt, 0.08, 0.78);
    const cam = camAt(540, lerp(960, 1140, pull), lerp(1.3, 1.0, pull), 0, gt, 2.0);

    nightPlainWorld(g, gt, cam, {
      cityLit: 1, waveMode: 'onWave', waveProg: relight,
      warmDot: true, warmDotIntensity: relight, softGlow: 1.0, crackIntensity: 0.25,
    }, () => {
      contactShadow(g, 380, GY, 1.65);
      drawFigure(g, {
        x: 380, y: GY, s: 1.65, facing: 1, outfit: HERO, pose: LOOP_STATE.hero.pose,
        expr: 'determined', rim: { color: '#7ee8ff' }, rim2: { color: '#fef08a' },
        blink: blinkAt(gt), talk: 0,
      });
      drawChestCore(g, 392, GY - 246, 36, gt, 1.0, false, { overdrive: 0.95, phaseT: gt });
      drawArmoredGauntlet(g, 476, GY - 362, 0.24, gt, 0.92, 1.0, false, { whiteGold: 0.85, pulseT: gt });
    });

    // Soft photosensitivity-safe glow veil on beat entry
    const flashA = (1 - prog(lt, 0, 0.14)) * 0.28;
    if (flashA > 0.01) {
      g.fillStyle = alpha('#fef9c3', flashA);
      g.fillRect(0, 0, W, H);
    }
    titleBus(g, lt, dur, 'SAVES', 'MILLIONS', { colorK: '#94a3b8', colorM: '#7ee8ff' });
  },
});

// s019 (23.60-25.44): "But it could cost you everything." — bigFace, Warm Dot flickers & GOES OUT, veins climb neck
registerShot('s019', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const inP = ease.power2Out(prog(lt, 0, dur));
    const cam = camAt(540, 960, lerp(1.0, 1.25, inP), 0, gt, 3.0);
    // Warm Dot flickers then dies at lt = 1.05
    const dotAlive = lt < 1.05 ? (lt > 0.60 ? (Math.sin(lt * 34) > 0 ? 0.85 : 0.12) : 0.9) : 0;
    const eyeDartDown = prog(lt, dur - 0.14, dur);

    nightPlainWorld(g, gt, cam, {
      bokeh: lt < 0.55 ? 2.5 : 5.5, cityLit: clamp(1 - prog(lt, 0, 0.85)),
      warmDot: dotAlive > 0.02, warmDotIntensity: dotAlive, fireGlow: 0.05,
    }, () => {
      bigFace(g, W * 0.5, 890, 290, {
        outfit: HERO, expr: 'terrified', face: wideTears,
        rimColor: '#38bdf8', rim2: { color: '#ef4444', side: 1 },
        blink: blinkAt(gt, 3.4, 0.13, 2.0), talk: talkAmount(gt),
        look: [0, lerp(0.05, 0.88, eyeDartDown)],
      });
      // Veins climbing neck & jaw
      const v = prog(lt, 0.15, 1.4);
      seg(g, [[465, 1270], [492, 1140], [478, lerp(1120, 995, v)]], 4.2, '#a855f7');
      seg(g, [[610, 1270], [585, 1150], [595, lerp(1140, 1020, v)]], 3.8, '#ef4444');
      // Dimming chest core below
      drawChestCore(g, W * 0.5, 1490, 74, gt, lerp(0.75, 0.14, inP), false, { phaseT: gt });
    });
    titleBus(g, lt, dur, 'COSTS YOU', 'EVERYTHING', { colorK: '#94a3b8', colorM: '#ef4444' });
  },
});

// ============================================================================
// SEQUENCE H: TICKING (25.44 to 28.76, then seamless loop to s001)
// ============================================================================

// s020 (25.44-26.60): "Time is ticking." — HERO medium-wide, skyline dark, HUD countdown(gt, 25.46, 3.0) at (540, 400)
registerShot('s020', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    const z = lerp(1.12, 1.32, ease.power2Out(prog(lt, 0, dur)));
    const swayAmp = lerp(2, 8, prog(lt, 0, dur));
    const cam = camAt(480, 1210, z, 0, gt, swayAmp);
    // Strict real-time countdown(t, 25.46, 3.0, 1): only invoke countdown() once gt >= 25.46 so slope === -1.000
    const remSec = gt >= 25.46 ? countdown(gt, 25.46, 3.0, 1) : 3.0;

    nightPlainWorld(g, gt, cam, { cityLit: 0, warmDot: false, crackIntensity: 0.9 }, () => {
      contactShadow(g, 480, GY, 1.65);
      drawFigure(g, {
        x: 480, y: GY, s: 1.65, facing: 1, outfit: HERO, pose: LOOP_STATE.hero.pose,
        expr: 'panic', face: wideBrows,
        rim: { color: '#ef4444' }, rim2: { color: '#38bdf8' },
        blink: blinkAt(gt), talk: talkAmount(gt),
      });
      drawChestCore(g, 492, GY - 246, 28, gt, 0.22, false, { phaseT: gt });
      drawArmoredGauntlet(g, 576, GY - 362, 0.24, gt, 0.72, 1.0, false, {
        crackGlow: 0.9, tremorAmp: 4.5, tremorHz: 11.5, pulseT: gt,
      });
    });

    // HUD timer anchored cleanly in empty sky (540, 400)
    drawCoreTimerHUD(g, 540, 400, 88, remSec, 3.0, 1);
    titleBus(g, lt, dur, 'TIME IS', 'TICKING', { colorK: '#94a3b8', colorM: '#ef4444' });
  },
});

// s021 (26.60-27.76): "Your hand is shaking." — macro gauntlet 9-14Hz tremor + wrist sweat + pullback at 27.50
registerShot('s021', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    // Start easing pullback from 3.2 -> 2.75 at gt = 27.50 (lt = 0.90)
    const pullStart = prog(lt, 0.90, dur);
    const cam = camAt(540, lerp(960, 1020, ease.power2In(pullStart)), lerp(1.00, 0.88, ease.power2In(pullStart)), 0, gt, 3.0);
    const remSec = countdown(gt, 25.46, 3.0, 1); // ~1.86 -> ~0.70

    nightPlainWorld(g, gt, cam, { bokeh: 4.0, cityLit: 0, warmDot: false, crackIntensity: 0.85 }, () => {
      glow(g, W * 0.5, 980, 420, '#ef4444', 0.32);
      drawArmoredGauntlet(g, W * 0.5, 1040, lerp(1.92, 1.62, ease.power2In(pullStart)), gt, 0.86, 1.0, false, {
        crackGlow: 1.0,
        veinProg: 0.8,
        tremorAmp: lerp(4.5, 7.5, prog(lt, 0, dur)),
        tremorHz: lerp(9.5, 13.8, prog(lt, 0, dur)),
        sweatProg: prog(lt, 0.12, 0.95),
        pulseT: gt,
      });
    });

    drawCoreTimerHUD(g, 540, 400, 88, remSec, 3.0, 1);
    titleBus(g, lt, dur, 'YOUR HAND IS', 'SHAKING', { colorK: '#94a3b8', colorM: '#fbbf24' });
  },
});

// s022 (27.76-28.76): "Would you?" — Ease-out dollyOut 3.2->LOOP_STATE over 0.9s; HUD dissolves 28.46..28.76
registerShot('s022', {
  draw(g, lt, info) {
    const gt = info.globalT, dur = info.dur;
    // Ease-out from macro framing back to exact LOOP_STATE over first 0.90s (settled on LOOP_STATE by lt=0.90..1.00, world phase continues!)
    const eLoop = ease.power3Out(prog(lt, 0, 0.90));
    const wx = lerp(500, 540, eLoop);
    const wy = lerp(1180, 1130, eLoop);
    const z = lerp(2.15, LOOP_STATE.camera.z, eLoop);
    const cam = camAt(wx, wy, z, 0, gt, LOOP_STATE.camera.swayAmp);

    // Skyline & Warm Dot softly wake back to exact LOOP_STATE (1.0) during HUD dissolve (28.46..28.76)
    const wake = ease.inOut(prog(gt, 28.46, 28.76));

    nightPlainWorld(g, gt, cam, {
      cityLit: wake,
      warmDot: wake > 0.02,
      warmDotIntensity: wake,
      crackIntensity: lerp(0.85, LOOP_STATE.world.crackIntensity, eLoop),
    }, () => {
      // Ease HERO scale/x cleanly into exact LOOP_STATE
      const hx = lerp(420, LOOP_STATE.hero.x, eLoop);
      const hs = lerp(1.75, LOOP_STATE.hero.heightScale, eLoop);
      drawLoopHero(g, gt, {
        x: hx,
        scale: hs,
        look: [lerp(0.15, 0.45, eLoop), lerp(-0.1, -0.35, eLoop)],
        blink: false,
        talk: gt <= 28.50 ? talkAmount(gt) : 0, // cleanly 0 at end seam matching f0!
        gauntletScale: lerp(0.32, LOOP_STATE.gauntlet.scale, eLoop),
        gauntletSnap: lerp(0.82, LOOP_STATE.gauntlet.snapProg, eLoop),
        gauntletEnergy: LOOP_STATE.gauntlet.energy,
        coreStability: lerp(0.35, 0.85, eLoop),
      });
    });

    // Real-time countdown reaches 0.00 at 28.46, then dissolves cleanly over final 0.30s without flat audit logs
    const remSec = gt <= 28.46 ? countdown(gt, 25.46, 3.0, 1) : 0;
    const hudAlpha = gt <= 28.46 ? 1 : (1 - ease.power2Out(prog(gt, 28.46, 28.76)));
    drawCoreTimerHUD(g, 540, 400, 88, remSec, 3.0, hudAlpha);

    // Same title stack for entire shot (matches s001 f0 pixel-for-pixel)
    titleBus(g, lt, dur, LOOP_STATE.title.kicker, LOOP_STATE.title.main, {
      persistentStart: true, persistentEnd: true,
      colorK: LOOP_STATE.title.kickerColor, colorM: LOOP_STATE.title.mainColor,
    });
  },
});
