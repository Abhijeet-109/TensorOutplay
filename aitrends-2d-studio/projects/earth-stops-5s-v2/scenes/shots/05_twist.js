// scenes/shots/05_twist.js — Shots 12-15: "Survive those 5s? Congrats! Now Earth starts spinning again -> whipped backward!"
import { registerShot, E, clamp, lerp, prog, ease, anticipationPop, cameraRig, layer, glow, linGrad, text, FONTS, circle, ring, alpha, shake } from '/engine/core.js';
import { drawCollapsedFigure, drawFigure, bigFace, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { speedLines, dust } from '/engine/fx2d.js';
import { drawAerodynamicCar } from '/engine/longform.js';
import { drawDetailedEarth } from '../sets/_earth_detailed.js';
import { HERO } from '../cast.js';
import { spaceCosmos, velocityVectorArrow, fiveSecDial } from '../sets/_earth_props.js';

registerShot('s12_survive_five', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 1.0, focusY: 1180 });
    const GY = 1420;

    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#0b1021', '#151b33', '#070a14']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      // Cracked ground
      gg.fillStyle = '#0f172a';
      gg.fillRect(-100, GY, E.W + 200, 600);
      gg.strokeStyle = '#334155';
      gg.lineWidth = 4;
      gg.beginPath(); gg.moveTo(-100, GY); gg.lineTo(E.W + 100, GY); gg.stroke();
    });

    layer(g, cam, 1.0, gg => {
      // Exhausted collapsed MC on ground after surviving 5 seconds
      drawCollapsedFigure(gg, {
        x: 540, y: GY - 6, facing: 1, s: 1.75,
        outfit: HERO, expr: 'exhausted', blink: blinkAt(lt),
        rim: { color: '#7ee8ff' }
      });
      const rem = Math.max(0, lerp(1.2, 0.0, prog(lt, 0, 1.2)));
      fiveSecDial(gg, 540, 740, 125, rem, lt);
    });

    layer(g, cam, 1.1, gg => {
      dust(gg, lt, { count: 14, color: alpha('#94a3b8', 0.25) });
      hudHeader(gg, lt, {
        title: '5.0 SECONDS ELAPSED',
        status: 'SURVIVED?',
        y: 250,
        dotColor: '#34d399'
      });
    });
  }
});

registerShot('s13_congrats', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 1.1, focusY: 920 });

    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#0b1714', '#0d1a24', '#050811']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(g, 540, 920, 480, '#34d399', 0.28);
    });

    layer(g, cam, 1.0, gg => {
      const pop = anticipationPop(lt, 0, 0.28);
      bigFace(gg, 540, 960, 275 * pop, {
        outfit: HERO,
        expr: 'nervous',
        blink: blinkAt(lt),
        rimColor: '#34d399',
        rimSide: -1
      });
      text(gg, 'CONGRATS!', 540, 320, {
        size: 102, font: FONTS.title, weight: 900, color: '#34d399', shadow: 8
      });
    });
  }
});

registerShot('s14_starts_spinning', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.55, focusY: 890 });
    const snap = ease.power4In(prog(lt, 0.2, 0.9));

    layer(g, cam, 0.45, gg => {
      spaceCosmos(gg, lt, { shift: lt, speed: 28, tint: '#dc2626' });
    });

    layer(g, cam, 0.95, gg => {
      const [sx, sy] = shake(lt, 16 * snap, 22);
      gg.save();
      gg.translate(sx, sy);
      drawDetailedEarth(gg, 540, 890, 295, lt, {
        spinSpeed: lerp(0, 34, snap),
        stopped: snap < 0.05,
        tsunamiSurge: 0.35
      });
      ring(gg, 540, 890, lerp(300, 560, snap), 12, alpha('#ff5757', 1 - snap * 0.7));
      gg.restore();
    });

    layer(g, cam, 1.15, gg => {
      velocityVectorArrow(gg, 680, 890, 360, Math.PI, lt, {
        color: '#ff4747',
        label: '-1,670 KM/H',
        sub: 'WESTWARD WHIPLASH'
      });
      hudHeader(gg, lt, {
        title: 'RESTART IMPULSE',
        status: 'EARTH SNAPS BACK',
        y: 250,
        dotColor: '#ef4444'
      });
    });
  }
});

registerShot('s15_whipped_backward', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 1.55, focusY: 960 });
    const p = clamp(lt / info.dur);

    layer(g, cam, 0.45, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#1c0910', '#0f0718', '#050308']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(g, 540, 960, 580, '#ef4444', 0.25);
    });

    // Reverse trajectory: car + MC flung violently WESTWARD (right -> left)
    layer(g, cam, 1.0, gg => {
      const fly = ease.power4Out(p);
      const carX = lerp(920, 220, fly);
      gg.save();
      gg.translate(carX, 1180);
      gg.rotate(-fly * 0.85);
      drawAerodynamicCar(gg, 0, 0, 1.35, { direction: -1 });
      gg.restore();

      const mcX = lerp(840, 380, fly);
      const mcY = 820 - Math.sin(p * Math.PI) * 140;
      gg.save();
      gg.translate(mcX, mcY);
      gg.rotate(-0.65 - fly * 1.4);
      drawFigure(gg, {
        x: 0, y: 0, s: 1.7, facing: -1,
        pose: POSES.handsOnHead,
        outfit: HERO, expr: 'terrified', blink: false,
        rim: { dir: [0.8, -0.4], color: '#ef4444' }
      });
      gg.restore();
    });

    layer(g, cam, 1.2, gg => {
      speedLines(gg, lt, { count: 48, angle: Math.PI, speed: 2600, color: alpha('#ff5757', 0.36) });
      hudHeader(gg, lt, {
        title: 'DOUBLE WHIPLASH',
        status: 'THROWN WESTWARD',
        y: 250,
        dotColor: '#ef4444'
      });
    });
  }
});
