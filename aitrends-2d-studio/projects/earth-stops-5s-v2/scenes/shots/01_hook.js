// scenes/shots/01_hook.js — Shots 01-03: Hook ("Five seconds... you'd think you'd barely feel it.")
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, cameraRig, layer, glow, linGrad, text, FONTS, circle, ring, alpha } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { officeScene, clock, dust } from '/engine/fx2d.js';
import { drawDetailedEarth } from '../sets/_earth_detailed.js';
import { HERO } from '../cast.js';
import { spaceCosmos, coffeeMug, fiveSecDial } from '../sets/_earth_props.js';

registerShot('s01_five_seconds', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 1.15, focusY: 960 });

    // Background cozy room + window night sky
    layer(g, cam, 0.55, gg => {
      officeScene(gg, lt, { wall: '#12182b', floorY: 1380, windowGlow: '#1e3a8a' });
      // Sleek wall clock ticking calmly
      clock(gg, 840, 560, 82, lt * 12, { speed: 1, face: '#f4efe6', red: '#ff5757' });
    });

    // Midground: MC chilling with steaming coffee mug on desk/hand
    layer(g, cam, 1.0, gg => {
      const GY = 1380;
      gg.fillStyle = 'rgba(0,0,0,0.38)';
      gg.beginPath(); gg.ellipse(460, GY + 2, 75, 14, 0, 0, Math.PI * 2); gg.fill();

      drawFigure(gg, {
        x: 460, y: GY, s: 2.15, facing: 1,
        pose: posesAt(lt, [[0, 'relaxed'], [0.7, 'holdFront']], 0.4),
        outfit: HERO, expr: 'smile', blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' },
        rim2: { dir: [0.9, -0.2], color: '#7ee8ff' }
      });
      coffeeMug(gg, 558, GY - 255, 1.55, 0, lt, { spill: 0 });
    });

    // Foreground dust + giant bare kinetic hook
    layer(g, cam, 1.15, gg => {
      dust(gg, lt, { count: 16, color: alpha('#ffd166', 0.25) });
      const pop = anticipationPop(lt, 0.05, 0.35);
      gg.save();
      gg.translate(540, 290);
      gg.scale(pop, pop);
      text(gg, '5 SECONDS', 0, 0, { size: 94, font: FONTS.title, weight: 900, color: '#ffd026', shadow: 8 });
      text(gg, 'WHAT IF EARTH STOPPED?', 0, 62, { size: 32, font: FONTS.ui, weight: 800, color: '#e2e8f0', spacing: 3.5 });
      gg.restore();
    });
  }
});

registerShot('s02_think_feel', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 1.05, focusY: 880 });

    layer(g, cam, 0.45, gg => {
      spaceCosmos(gg, lt, { shift: lt, speed: 10 });
    });

    layer(g, cam, 1.0, gg => {
      // Smoothly spinning orbital Earth before the stop
      const stopT = prog(lt, 1.5, 2.7);
      const spin = lerp(18, 0, ease.power4Out(stopT));
      drawDetailedEarth(gg, 540, 920, 295, lt, {
        spinSpeed: spin,
        stopped: stopT > 0.95
      });
      // Sleek 5.0s dial orbiting bottom-right
      const rem = lerp(5.0, 0.0, ease.inOut(prog(lt, 0.4, 2.6)));
      fiveSecDial(gg, 855, 1340, 92, rem, lt);
    });

    layer(g, cam, 1.1, gg => {
      hudHeader(gg, lt, {
        title: 'HYPOTHETICAL SCENARIO',
        status: 'ROTATION HALTED',
        y: 250,
        dotColor: '#7ee8ff'
      });
    });
  }
});

registerShot('s03_barely_feel', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.9, focusY: 900 });

    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#0a0f1e', '#131b36', '#090d1a']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(gg, 540, 880, 520, '#ffaa00', 0.16);
      // Subtle orbital hairline behind MC
      ring(gg, 540, 880, 380, 1.5, alpha('#7ee8ff', 0.18));
      ring(gg, 540, 880, 450, 1.0, alpha('#ffaa00', 0.14));
    });

    // BigFace close-up with full headroom clearance (zero header banner)
    layer(g, cam, 1.0, gg => {
      const tilt = Math.sin(lt * 2.4) * 0.03;
      bigFace(gg, 540, 920, 285, {
        outfit: HERO,
        expr: 'smile',
        blink: blinkAt(lt),
        tilt,
        rimColor: '#ffaa00',
        rimSide: -1
      });
      // Subtle floating editorial thought cue below face (clear of 100px lateral rim)
      const fade = ease.power4Out(prog(lt, 0.15, 0.65));
      text(gg, '"BARELY EVEN NOTICE IT..."', 540, 1460, {
        size: 36, font: FONTS.ui, weight: 800, color: alpha('#94a3b8', fade), spacing: 2
      });
    });
  }
});
