// bunker-last-seat — 9:16 1080x1920 @ 60fps, Rewind-Loop Remake
// Canonical cast: HERO, JAKE, drawSara/drawSaraBigFace (sara_CANONICAL.js), cityVertical (city_vertical_CANONICAL.js)
import { E, clamp, lerp, prog, ease, text, circle, alpha, talkAmount, cameraRig, layer, registerShot } from '/engine/core.js';
import { drawFigure, bigFace, posesAt, walkPose, blinkAt, breathe, POSES } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO, JAKE } from '/project/scenes/cast.js';
import { drawSara, drawSaraBigFace } from '/shared_assets/cast/sara_CANONICAL.js';
import { cityVertical } from '/shared_assets/city/city_vertical_CANONICAL.js';
import {
  drawBunkerLoopAnchor,
  drawAttackFX,
  drawUndergroundBunker,
  drawHatchDoorFrame,
  drawRewindHUD,
} from '/project/scenes/sets/_bunker_assets.js';

const W = 1080, H = 1920, GY = 1480;

function groundShadow(g, x, y, s = 1) {
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.ellipse(x, y + 2, 34 * s, 6 * s, 0, 0, Math.PI * 2);
  g.fill();
}

// 0.00-3.20s: EXACT loop match-cut from s008 — Mike asks "Whose life would you save?"
registerShot('s001', {
  draw(g, lt, info) {
    const dur = info.dur || 3.20;
    const zoom = lerp(1.0, 0.86, ease.inOut(prog(lt, 2.35, dur)));
    drawBunkerLoopAnchor(g, W, H, HERO, info.globalT, talkAmount(info.globalT), 'worried', zoom);
  },
});

// 3.20-5.32s: << REWIND 10 MINUTES EARLIER — story plays in reverse back to the attack!
registerShot('s002', {
  draw(g, lt, info) {
    const dur = info.dur || 2.12;
    const p = clamp(lt / dur);
    if (p < 0.35) {
      // Reverse hatch confrontation (Sara & Jake backing away from bunker hatch)
      const u = 1 - p / 0.35;
      drawHatchDoorFrame(g, W, H, GY, 3 - lt);
      drawFigure(g, {
        x: lerp(140, 340, u), y: GY, s: 1.85, facing: 1,
        pose: walkPose(u * 6), outfit: JAKE, expr: 'panic',
      });
      drawSara(g, {
        x: lerp(940, 740, u), y: GY, s: 1.85, facing: -1,
        pose: walkPose(u * 6), expr: 'pleading',
      });
    } else if (p < 0.68) {
      // Reverse bunker ladder (MC climbing back out)
      const u = 1 - (p - 0.35) / 0.33;
      drawUndergroundBunker(g, W, H, GY, 3 - lt, false);
      drawFigure(g, {
        x: lerp(250, 420, u), y: lerp(620, GY, u), s: 1.8, facing: 1,
        pose: POSES.reach, outfit: HERO, expr: 'scared',
      });
    } else {
      // Reverse city attack (bombs rising back into sky as MC runs backwards)
      const u = 1 - (p - 0.68) / 0.32;
      cityVertical(g, 3 - lt, { x: 0, y: 0, zoom: 1 }, { gy: GY });
      drawAttackFX(g, W, H, GY, 3 - lt);
      drawFigure(g, {
        x: lerp(220, 780, u), y: GY, s: 1.85, facing: 1,
        pose: walkPose(u * 7), outfit: HERO, expr: 'panic',
      });
    }
    drawRewindHUD(g, W, H, p);
  },
});

// 5.32-8.32s: "Our city is under attack! Move, move, move!" (City skyline + missiles + MC sprinting)
registerShot('s003', {
  draw(g, lt, info) {
    const dur = info.dur || 3.00;
    const cam = cameraRig(lt, dur, 'panRight');
    const runX = lerp(220, 820, ease.power2Out(prog(lt, 0, dur)));
    layer(g, cam, 0.45, () => {
      cityVertical(g, lt, cam, { gy: GY });
      drawAttackFX(g, W, H, GY, lt);
    });
    layer(g, cam, 1.0, () => {
      groundShadow(g, runX, GY, 1.85);
      drawFigure(g, {
        x: runX, y: GY, s: 1.85, facing: 1,
        pose: walkPose(lt * 9),
        outfit: HERO, expr: 'panic', talk: talkAmount(info.globalT), blink: blinkAt(lt),
      });
    });
    hudHeader(g, lt, { title: 'CITY UNDER ATTACK', status: 'GET TO THE BUNKER', dotColor: '#ef4444', boxed: false, y: 215 });
  },
});

// 8.32-11.48s: "I made it down to Bunker Hatch. Only two seats left?"
registerShot('s004', {
  draw(g, lt, info) {
    const dur = info.dur || 3.16;
    const cam = cameraRig(lt, dur, 'dollyIn');
    layer(g, cam, 0.4, () => drawUndergroundBunker(g, W, H, GY, lt, false));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 430, GY, 1.85);
      drawFigure(g, {
        x: 430, y: GY, s: 1.85, facing: 1,
        pose: posesAt(lt, [[0, 'stand'], [0.6, 'point']], 0.35),
        outfit: HERO, expr: 'worried', talk: talkAmount(info.globalT), blink: blinkAt(lt),
      });
    });
    hudHeader(g, lt, { title: '2 SEATS TOTAL', status: 'ONLY 1 SEAT LEFT', dotColor: '#fbbf24', boxed: false, y: 215 });
  },
});

// 11.48-13.80s: "Then two people sprint to the door." (JAKE + Canonical SARA running up)
registerShot('s005a', {
  draw(g, lt, info) {
    const dur = info.dur || 2.32;
    const cam = cameraRig(lt, dur, 'dollyIn');
    const pRun = ease.power2Out(prog(lt, 0, 1.9));
    layer(g, cam, 0.35, () => drawHatchDoorFrame(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      const jx = lerp(120, 360, pRun);
      const sx = lerp(960, 720, pRun);
      groundShadow(g, jx, GY, 1.85);
      drawFigure(g, {
        x: jx, y: GY, s: 1.85, facing: 1,
        pose: walkPose(lt * 8),
        outfit: JAKE, expr: 'panic', blink: blinkAt(lt),
      });
      groundShadow(g, sx, GY, 1.85);
      drawSara(g, {
        x: sx, y: GY, s: 1.85, facing: -1,
        pose: walkPose(lt * 8 + 1.2),
        expr: 'pleading', blink: blinkAt(lt, 3.0, 0.12, 0.4) ? 1 : 0,
      });
    });
    hudHeader(g, lt, { title: 'AT THE HATCH', status: 'TWO ARRIVE AT ONCE', dotColor: '#ef4444', boxed: false, y: 215 });
  },
});

// 13.80-16.12s: "Your best friend Jake, and your girlfriend Sarah." (Side-by-side face-off)
registerShot('s005b', {
  draw(g, lt, info) {
    const dur = info.dur || 2.32;
    const cam = cameraRig(lt, dur, 'handheld');
    layer(g, cam, 0.35, () => drawHatchDoorFrame(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      groundShadow(g, 340, GY, 1.95);
      drawFigure(g, {
        x: 340, y: GY, s: 1.95, facing: 1,
        pose: breathe(POSES.reach, lt, 0.8),
        outfit: JAKE, expr: 'panic', blink: blinkAt(lt),
      });
      groundShadow(g, 740, GY, 1.95);
      drawSara(g, {
        x: 740, y: GY, s: 1.95, facing: -1,
        pose: breathe(POSES.reach, lt, 0.8),
        expr: 'pleading', blink: blinkAt(lt, 3.2, 0.12) ? 1 : 0,
      });
    });
    hudHeader(g, lt, { title: 'JAKE  VS  SARA', status: 'ONLY ONE CAN ENTER', dotColor: '#fbbf24', boxed: false, y: 215 });
  },
});

// 16.12-18.00s: "Bro, open the hatch! They're gonna get us both killed!" (Jake close-up)
registerShot('s006a', {
  draw(g, lt, info) {
    const dur = info.dur || 1.88;
    const cam = cameraRig(lt, dur, 'dollyIn');
    layer(g, cam, 0.35, () => drawHatchDoorFrame(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      bigFace(g, 540, 980, 235, {
        outfit: JAKE, expr: 'panic', talk: talkAmount(info.globalT),
        blink: blinkAt(lt), rimColor: '#ffaa00', rimSide: -1,
      });
    });
    hudHeader(g, lt, { title: 'JAKE', status: 'BEST FRIEND', dotColor: '#27ae60', boxed: false, y: 215 });
  },
});

// 18.00-19.90s: "Pull me in!" (Jake desperate reach)
registerShot('s006b', {
  draw(g, lt, info) {
    const dur = info.dur || 1.90;
    const cam = cameraRig(lt, dur, 'impact');
    layer(g, cam, 0.35, () => drawHatchDoorFrame(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      bigFace(g, 540, 980, 245, {
        outfit: JAKE, expr: 'terrified', talk: talkAmount(info.globalT),
        blink: false, rimColor: '#ef4444', rimSide: -1,
      });
    });
    hudHeader(g, lt, { title: 'JAKE', status: '"PULL ME IN!"', dotColor: '#ef4444', boxed: false, y: 215 });
  },
});

// 19.90-22.98s: "Please, my love. Don't leave me out here." (Canonical drawSaraBigFace)
registerShot('s007', {
  draw(g, lt, info) {
    const dur = info.dur || 3.08;
    const cam = cameraRig(lt, dur, 'dollyIn');
    layer(g, cam, 0.35, () => drawHatchDoorFrame(g, W, H, GY, lt));
    layer(g, cam, 1.0, () => {
      drawSaraBigFace(g, 540, 980, 235, {
        expr: 'pleading',
        talk: talkAmount(info.globalT),
        blink: blinkAt(lt, 3.1, 0.12) ? 1 : 0,
        rimColor: '#ffc68a',
      });
    });
    hudHeader(g, lt, { title: 'SARA', status: 'GIRLFRIEND', dotColor: '#fb7185', boxed: false, y: 215 });
  },
});

// 22.98-25.45s: "Only one seat left. You have to choose." -> EXACT loop match-cut to s001!
registerShot('s008', {
  draw(g, lt, info) {
    drawBunkerLoopAnchor(g, W, H, HERO, info.globalT, talkAmount(info.globalT), 'worried', 1.0);
  },
});
