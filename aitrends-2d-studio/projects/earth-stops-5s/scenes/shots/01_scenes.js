// scenes/shots/01_scenes.js — Earth Stops 5s (s001..s009 complete shot choreography)
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, hologramBox, blueprint, bpStroke, readout } from '/engine/ui2d.js';
import { dust, stars, speedLines, drops, rings, cameraMotionBlur } from '/engine/fx2d.js';
import { cityVertical } from '../sets/city_vertical.js';
import { drawDetailedEarth } from '../sets/earth_detailed.js';
import { HERO, JAKE, MAYA } from '../cast.js';

// s001 (0.00 -> 3.09s): Ordinary grounding — MC in room, morning coffee, looking at camera
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85, focusY: 1120 });
    layer(g, cam, 0.4, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.78;
      // Grounding contact shadow
      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse(540, GY + 2, 80, 14, 0, 0, Math.PI * 2); gg.fill();
      const pose = breathe(posesAt(lt, [[0, 'stand'], [0.8, 'holdFront']], 0.4), lt, 0.7);
      drawFigure(gg, {
        x: 540, y: GY, s: 2.2, facing: 1, pose,
        outfit: HERO, expr: 'neutral', blink: blinkAt(lt), talk: talkAmount(info.globalT) * 0.35,
        prop: { type: 'cup', hand: 'F' },
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }
      });
      dust(gg, lt, { count: 20, color: '#ffc68a', a: 0.3 });
    });
    hudHeader(g, lt, { title: 'NORMAL ROTATION', status: '1,040 MPH (EASTWARD)', y: 240, dotColor: '#4ade80' });
  }
});

// s002 (3.09 -> 7.25s): The Stop Onset — You wouldn't float! Momentum vector arrows
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 1.2, focusY: 960 });
    layer(g, cam, 0.5, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.78;
      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse(480, GY + 2, 70, 12, 0, 0, Math.PI * 2); gg.fill();
      drawFigure(gg, {
        x: 480, y: GY, s: 2.1, facing: 1, pose: POSES.handsOnHead,
        outfit: HERO, expr: 'panic', blink: blinkAt(lt), talk: talkAmount(info.globalT) * 0.3,
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }, rim2: { color: '#ef4444', dir: [0.9, -0.2] }
      });
      // Supersonic momentum vectors
      speedLines(gg, lt, { count: 35, angle: 0, speed: 1800, color: 'rgba(239, 68, 68, 0.4)' });
    });
    hudHeader(g, lt, { title: 'NEWTONIAN INERTIA', status: 'GROUND STOPS — YOU DO NOT', y: 240, dotColor: '#ef4444' });
  }
});

// s003 (7.25 -> 11.53s): The Wall Impact Vector (1000 MPH Eastward)
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.4, focusY: 960 });
    layer(g, cam, 0.8, gg => {
      const cx = 540, cy = 960;
      const vProg = ease.power2Out(prog(lt, 0.15, 1.1));
      drawDetailedEarth(gg, cx, cy, 275, lt, {
        stopped: true,
        startLon: -60,
        showVector: true,
        vectorT: vProg
      });
    });
    hudHeader(g, lt, { title: 'IMPACT VELOCITY', status: '465 METERS / SECOND', y: 240, dotColor: '#ef4444' });
  }
});

// s004 (11.53 -> 17.89s): Supersonic Atmosphere Shockwave & Structural Failure
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 1.1, focusY: 960 });
    layer(g, cam, 0.3, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.78;
      // Jake and Maya seeking shelter
      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse(320, GY + 2, 60, 12, 0, 0, Math.PI * 2); gg.fill();
      drawFigure(gg, {
        x: 320, y: GY, s: 1.8, facing: 1, pose: POSES.crouch,
        outfit: JAKE, expr: 'panic', blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }
      });
      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse(720, GY + 2, 60, 12, 0, 0, Math.PI * 2); gg.fill();
      drawFigure(gg, {
        x: 720, y: GY, s: 1.8, facing: -1, pose: POSES.handsOnHead,
        outfit: MAYA, expr: 'panic', blink: blinkAt(lt),
        rim: { dir: [0.8, -0.4], color: '#ffaa00' }
      });
      speedLines(gg, lt, { count: 50, speed: 2200, color: 'rgba(255, 255, 255, 0.45)' });
      dust(gg, lt, { count: 60, color: '#f59e0b', a: 0.5 });
    });
    hudHeader(g, lt, { title: 'ATMOSPHERIC WIND SHEAR', status: 'SUPERSONIC SHOCKWAVE', y: 240, dotColor: '#f59e0b' });
  }
});

// s005 (17.89 -> 23.47s): Supersonic Shrapnel Mach 1.3
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.2, focusY: 960 });
    layer(g, cam, 0.8, gg => {
      // Kinetic debris flying across horizontal axis
      for (let i = 0; i < 15; i++) {
        const x = ((lt * 1800 + i * 160) % 1400) - 100;
        const y = 500 + (i * 73) % 700;
        gg.fillStyle = i % 2 === 0 ? '#64748b' : '#334155';
        gg.fillRect(x, y, 40 + (i * 5) % 30, 20 + (i * 3) % 20);
      }
      speedLines(gg, lt, { count: 40, speed: 2400, color: 'rgba(239, 68, 68, 0.4)' });
    });
    hudHeader(g, lt, { title: 'SURFACE KINETIC ENERGY', status: 'MACH 1.3 SHEAR', y: 240, dotColor: '#ef4444' });
  }
});

// s006 (23.47 -> 29.87s): Ocean Bulges & Tsunami Walls
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.9, focusY: 960 });
    layer(g, cam, 0.6, gg => {
      const cx = 540, cy = 960;
      const surge = ease.power2Out(prog(lt, 0.25, info.dur - 0.2));
      drawDetailedEarth(gg, cx, cy, 285, lt, {
        stopped: true,
        startLon: -25,
        tsunamiSurge: surge
      });
    });
    hudHeader(g, lt, { title: 'OCEAN TSUNAMI BULGE', status: 'INERTIAL SURGE INLAND', y: 240, dotColor: '#38bdf8' });
  }
});

// s007 (29.87 -> 34.31s): The 5-Second Snap-Back Countdown
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 1.1, focusY: 960 });
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.78;
      gg.fillStyle = 'rgba(0,0,0,0.35)'; gg.beginPath(); gg.ellipse(540, GY + 2, 70, 12, 0, 0, Math.PI * 2); gg.fill();
      const pose = breathe(POSES.stand, lt, 0.8);
      drawFigure(gg, {
        x: 540, y: GY, s: 2.1, facing: 1, pose,
        outfit: HERO, expr: 'realization', blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }
      });
      // Large countdown clock
      const rem = Math.max(0, 5.0 - (lt * 1.1));
      text(gg, `${rem.toFixed(1)}s`, 540, 680, { size: 90, weight: 900, color: '#f59e0b', align: 'center', font: FONTS.ui });
    });
    hudHeader(g, lt, { title: 'HALT DURATION', status: 'SNAP-BACK IMMINENT', y: 240, dotColor: '#f59e0b' });
  }
});

// s008 (34.31 -> 38.43s): Momentum Reverses & Bedrock Shatters
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.6, focusY: 960 });
    layer(g, cam, 0.5, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      // Dust clouds and debris reversing
      speedLines(gg, lt, { count: 60, speed: -2400, color: 'rgba(239, 68, 68, 0.45)' });
      dust(gg, lt, { count: 80, color: '#e2e8f0', a: 0.6 });
    });
    hudHeader(g, lt, { title: 'SECONDARY SHOCKWAVE', status: 'MOMENTUM REVERSAL', y: 240, dotColor: '#ef4444' });
  }
});

// s009 (38.43 -> 44.80s): Open Dilemma CTA (Zero-Box Editorial Luxury)
registerShot('s009', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.18, focusY: 780 });
    layer(g, cam, 1.0, gg => {
      // Orbital hairline backdrop rings
      ring(gg, 540, 780, 220, 1.5, 'rgba(126, 232, 255, 0.25)');
      ring(gg, 540, 780, 310, 1.0, 'rgba(126, 232, 255, 0.15)');

      // Hero character reaction bust
      bigFace(gg, 540, 780, 260, {
        outfit: HERO,
        expr: 'realization',
        blink: blinkAt(lt),
        rimColor: '#ffaa00',
        rimSide: -1
      });

      // Tracked eyebrow badge
      text(gg, 'COMMENT BELOW', 540, 1260, { size: 16, weight: 800, color: '#7ee8ff', align: 'center', letterSpacing: 4, font: FONTS.ui });

      // Huge bare hook question
      text(gg, 'Where would you run?', 540, 1340, { size: 48, weight: 800, color: '#ffffff', align: 'center', font: FONTS.title });

      // Slate options dots
      text(gg, 'Deep Underground · High Latitude · Freeze', 540, 1420, { size: 20, weight: 600, color: '#94a3b8', align: 'center', font: FONTS.ui });
    });
  }
});
