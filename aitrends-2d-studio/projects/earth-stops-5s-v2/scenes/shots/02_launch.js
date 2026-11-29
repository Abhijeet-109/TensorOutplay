// scenes/shots/02_launch.js — Shots 04-06: "Wrong! Right now you're moving east at 1670 km/h... Earth hits the brakes"
import { registerShot, E, clamp, lerp, prog, ease, anticipationPop, cameraRig, layer, glow, linGrad, text, FONTS, circle, ring, alpha, shake } from '/engine/core.js';
import { bigFace, blinkAt } from '/engine/rig2d.js';
import { hudHeader, readout } from '/engine/ui2d.js';
import { speedLines, dust } from '/engine/fx2d.js';
import { animeBurst } from '/engine/longform.js';
import { drawDetailedEarth } from '../sets/_earth_detailed.js';
import { HERO } from '../cast.js';
import { spaceCosmos, velocityVectorArrow, detailedCitySkyline } from '../sets/_earth_props.js';

registerShot('s04_wrong', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.6, focusY: 920 });

    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#1f070a', '#0c0512', '#050308']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(gg, 540, 920, 620, '#ef4444', 0.45);
      animeBurst(gg, lt, { x: 540, y: 920, count: 18, color: '#ff5757' });
    });

    layer(g, cam, 1.0, gg => {
      const pop = anticipationPop(lt, 0, 0.25);
      bigFace(gg, 540, 960, 290 * pop, {
        outfit: HERO,
        expr: 'shocked',
        blink: false,
        rimColor: '#ffd026',
        rimSide: -1
      });
      glow(gg, 540, 310, 280, '#000000', 0.65);
      text(gg, 'WRONG!', 540, 310, {
        size: 124, font: FONTS.title, weight: 900, color: '#ffffff', shadow: 12
      });
    });
  }
});

registerShot('s05_east_1670', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panRight', { amt: 1.15, focusY: 880 });

    layer(g, cam, 0.45, gg => {
      spaceCosmos(gg, lt, { shift: lt, speed: 24, tint: '#0284c7' });
    });

    layer(g, cam, 0.85, gg => {
      drawDetailedEarth(gg, 520, 880, 295, lt, {
        spinSpeed: 28,
        stopped: false
      });
    });

    layer(g, cam, 1.1, gg => {
      // Animated tangent velocity vector shooting eastward
      const arrowLen = lerp(120, 410, ease.power4Out(prog(lt, 0.2, 1.4)));
      const speedVal = Math.round(lerp(0, 1670, ease.expoOut(prog(lt, 0.4, 2.2))));
      velocityVectorArrow(gg, 520, 880, arrowLen, -0.08, lt, {
        color: '#38bdf8',
        label: `${speedVal.toLocaleString()} KM/H`,
        sub: 'EASTWARD AT EQUATOR'
      });

      hudHeader(gg, lt, {
        title: 'ROTATIONAL INERTIA',
        status: '1,670 KM/H',
        y: 250,
        dotColor: '#38bdf8'
      });

      readout(gg, {
        label: 'MACH EQUIVALENT',
        value: 'MACH 1.35',
        x: 540, y: 1580,
        align: 'center',
        color: '#ffd026',
        size: 52
      });
    });
  }
});

registerShot('s06_hits_brakes', {
  draw(g, lt, info) {
    // 0.35s dramatic stillness beat right before brake lock at t = 0.85s!
    const brakeT = prog(lt, 0.85, 1.25);
    const isStopped = lt >= 0.85;
    const cam = cameraRig(lt, info.dur, isStopped ? 'impact' : 'dollyIn', { amt: isStopped ? 1.5 : 1.0, focusY: 880 });

    layer(g, cam, 0.45, gg => {
      spaceCosmos(gg, lt, { shift: isStopped ? 0.85 : lt, speed: 20, tint: isStopped ? '#991b1b' : '#1e3a8a' });
    });

    layer(g, cam, 0.95, gg => {
      const [sx, sy] = isStopped ? shake(lt, 18 * (1 - prog(lt, 0.85, 2.0)), 18) : [0, 0];
      gg.save();
      gg.translate(sx, sy);

      drawDetailedEarth(gg, 540, 890, 295, lt, {
        spinSpeed: isStopped ? 0 : 24,
        stopped: isStopped,
        tsunamiSurge: brakeT * 0.4
      });

      // Glowing crimson brake shock-ring clamping onto Earth
      if (isStopped) {
        const ringR = lerp(310, 560, ease.power4Out(prog(lt, 0.85, 1.85)));
        const a = 1 - prog(lt, 0.85, 1.9);
        ring(gg, 540, 890, ringR, 14, alpha('#ef4444', a));
        ring(gg, 540, 890, 304, 10, '#ff4747');
        glow(gg, 540, 890, 420, '#ef4444', 0.38 * (1 - prog(lt, 0.85, 2.1)));
      }
      gg.restore();
    });

    layer(g, cam, 1.15, gg => {
      dust(gg, lt, { count: 14, color: alpha('#ff5757', 0.3) });
      hudHeader(gg, lt, {
        title: isStopped ? 'CRUST VELOCITY: 0 KM/H' : 'ROTATION LOCKING',
        status: isStopped ? 'BRAKE LOCK' : 'T - 0.8s',
        y: 250,
        dotColor: '#ef4444'
      });
      if (isStopped) {
        velocityVectorArrow(gg, 420, 890, 390, 0, lt, {
          color: '#ff4747',
          label: 'AIR: +1,670 KM/H',
          sub: 'MOMENTUM CONTINUES'
        });
      }
    });
  }
});
