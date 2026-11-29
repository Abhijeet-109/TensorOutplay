// scenes/shots/03_storm.js — Shots 07-09: "planet stops, but you don't / house launches / faster than sound"
import { registerShot, E, clamp, lerp, prog, ease, cameraRig, layer, glow, linGrad, text, FONTS, circle, ring, alpha, shake } from '/engine/core.js';
import { drawFigure, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader, readout } from '/engine/ui2d.js';
import { speedLines, dust, cameraMotionBlur } from '/engine/fx2d.js';
import { drawAerodynamicCar } from '/engine/longform.js';
import { HERO } from '../cast.js';
import { detailedCitySkyline, coffeeMug, machShockCone, velocityVectorArrow } from '../sets/_earth_props.js';

registerShot('s07_planet_stops', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'handheld', { amt: 1.35, focusY: 1050 });
    const launch = ease.power4In(prog(lt, 0.3, 2.0));
    const GY = 1420;

    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#0c1226', '#1a1f3c', '#0b0f1e']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      detailedCitySkyline(gg, GY, lt, { shear: launch * 0.25, dir: 1 });
      // Cracked stationary road
      gg.fillStyle = '#0f172a';
      gg.fillRect(-100, GY, E.W + 200, 600);
      gg.strokeStyle = '#38bdf8';
      gg.lineWidth = 4;
      gg.beginPath(); gg.moveTo(-100, GY); gg.lineTo(E.W + 100, GY); gg.stroke();
    });

    // Midground: Car + MC + coffee mug tearing off the ground eastward!
    layer(g, cam, 1.0, gg => {
      const flyX = launch * 1150;
      const flyY = -launch * 260 + launch * launch * 90;

      // Ground contact shadow fades out as MC lifts off
      gg.fillStyle = `rgba(0,0,0,${0.38 * (1 - launch)})`;
      gg.beginPath(); gg.ellipse(380, GY + 2, 75, 13, 0, 0, Math.PI * 2); gg.fill();

      drawAerodynamicCar(gg, 760 + flyX * 1.1, GY - 28 + flyY * 0.6, 1.35, { direction: 1 });

      gg.save();
      gg.translate(380 + flyX, GY + flyY);
      gg.rotate(launch * 0.72);
      drawFigure(gg, {
        x: 0, y: 0, s: 2.05, facing: 1,
        pose: POSES.handsOnHead,
        outfit: HERO, expr: 'terrified', blink: false,
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }
      });
      gg.restore();

      coffeeMug(gg, 475 + flyX * 1.3, GY - 230 + flyY * 1.2, 1.5, launch * 3.8, lt, { spill: clamp(launch * 1.5) });
    });

    layer(g, cam, 1.15, gg => {
      speedLines(gg, lt, { count: 28, angle: 0, speed: 1800, color: alpha('#7ee8ff', 0.28 * launch) });
      hudHeader(gg, lt, {
        title: 'GROUND: 0 KM/H',
        status: 'YOU: +1,670 KM/H',
        y: 250,
        dotColor: '#ff5757'
      });
    });
  }
});

registerShot('s08_house_launches', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panRight', { amt: 1.5, focusY: 960 });
    const p = clamp(lt / info.dur);

    layer(g, cam, 0.45, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#140e24', '#1d1333', '#090714']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      detailedCitySkyline(gg, 1520, lt, { shear: 0.45 + p * 0.4, dir: 1, scrollX: -p * 420 });
    });

    layer(g, cam, 1.0, gg => {
      // Airborne tumbling car + flying roof + airborne MC
      cameraMotionBlur(gg, bgg => {
        const carX = lerp(-200, 1250, ease.inOut(p));
        const carY = 1080 + Math.sin(p * Math.PI * 2) * 80;
        bgg.save();
        bgg.translate(carX, carY);
        bgg.rotate(-0.28 + p * 0.9);
        drawAerodynamicCar(bgg, 0, 0, 1.45, { direction: 1 });
        bgg.restore();

        const mcX = lerp(240, 740, ease.power4Out(p));
        const mcY = 760 - Math.sin(p * Math.PI) * 110;
        bgg.save();
        bgg.translate(mcX, mcY);
        bgg.rotate(0.45 + p * 1.6);
        drawFigure(bgg, {
          x: 0, y: 0, s: 1.65, facing: 1,
          pose: POSES.shrug,
          outfit: HERO, expr: 'panic', blink: false,
          rim: { dir: [-0.8, -0.4], color: '#ffaa00' },
          rim2: { dir: [0.8, 0.2], color: '#7ee8ff' }
        });
        bgg.restore();
      }, 42, 0, 4);
    });

    layer(g, cam, 1.2, gg => {
      speedLines(gg, lt, { count: 44, angle: 0, speed: 2400, color: alpha('#ffd026', 0.35) });
      dust(gg, lt, { count: 28, color: alpha('#cbd5e1', 0.38) });
      hudHeader(gg, lt, {
        title: 'ATMOSPHERE MOMENTUM',
        status: 'HYPERSONIC BLAST',
        y: 250,
        dotColor: '#ffd026'
      });
    });
  }
});

registerShot('s09_speed_of_sound', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 1.4, focusY: 880 });
    const p = clamp(lt / info.dur);

    layer(g, cam, 0.5, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#050b18', '#0a1936', '#040914']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(g, 620, 880, 520, '#38bdf8', 0.28);
    });

    layer(g, cam, 1.0, gg => {
      const mx = lerp(340, 560, ease.power4Out(p));
      const my = 860;
      machShockCone(gg, mx + 70, my, 0, lt, { r: 460, color: '#7ee8ff' });

      gg.save();
      gg.translate(mx, my);
      gg.rotate(0.75);
      drawFigure(gg, {
        x: 0, y: 0, s: 1.55, facing: 1,
        pose: POSES.handsOnHead,
        outfit: HERO, expr: 'terrified', blink: false,
        rim: { dir: [1, 0], color: '#7ee8ff' }
      });
      gg.restore();
    });

    layer(g, cam, 1.15, gg => {
      speedLines(gg, lt, { count: 48, angle: 0, speed: 2800, color: alpha('#7ee8ff', 0.35) });
      hudHeader(gg, lt, {
        title: 'SOUND BARRIER BROKEN',
        status: 'MACH 1.35',
        y: 250,
        dotColor: '#7ee8ff'
      });

      // Clean comparison bar: Sound (1,235) vs You (1,670)
      const by = 1480;
      text(gg, 'SPEED OF SOUND: 1,235 KM/H', 160, by - 34, { size: 30, font: FONTS.ui, weight: 800, color: '#94a3b8', align: 'left' });
      gg.fillStyle = '#334155';
      gg.fillRect(160, by - 12, 560, 18);
      text(gg, 'YOUR SPEED: 1,670 KM/H', 160, by + 48, { size: 34, font: FONTS.ui, weight: 900, color: '#ff5757', align: 'left' });
      gg.fillStyle = '#ff5757';
      gg.fillRect(160, by + 72, 760 * ease.power4Out(prog(lt, 0.2, 1.4)), 24);
    });
  }
});
