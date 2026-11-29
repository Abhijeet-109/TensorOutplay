// scenes/shots/06_cta.js — Shots 16-18: "One spot... North/South Pole -> Wait, how fast are you moving? Drop your city below."
import { registerShot, E, clamp, lerp, prog, ease, talkAmount, cameraRig, layer, glow, linGrad, text, FONTS, circle, ring, alpha } from '/engine/core.js';
import { drawFigure, bigFace, POSES, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { snow } from '/engine/fx2d.js';
import { drawDetailedEarth } from '../sets/_earth_detailed.js';
import { HERO, HERO_PARKA } from '../cast.js';
import { spaceCosmos, polarCampBackdrop, coffeeMug } from '../sets/_earth_props.js';

registerShot('s16_one_spot', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 1.2, focusY: 820 });
    const p = clamp(lt / info.dur);

    layer(g, cam, 0.45, gg => {
      spaceCosmos(gg, lt, { shift: lt, speed: 8, tint: '#0e7490' });
    });

    layer(g, cam, 1.0, gg => {
      drawDetailedEarth(gg, 540, 910, 295, lt, {
        spinSpeed: 8,
        stopped: false
      });

      // Danger red equatorial ring vs glowing cyan Safe Pole marker
      ring(gg, 540, 910, 305, 8, alpha('#ef4444', 0.7));
      const pulse = 1 + 0.14 * Math.sin(lt * 7);
      glow(g, 540, 620, 85 * pulse, '#34d399', 0.65);
      circle(g, 540, 620, 14, '#34d399');
      ring(g, 540, 620, 28 * pulse, 3, '#7ee8ff');

      text(g, '0 KM/H SAFE ZONE', 540, 560, {
        size: 32, font: FONTS.ui, weight: 900, color: '#34d399', spacing: 2
      });
    });

    layer(g, cam, 1.1, gg => {
      hudHeader(gg, lt, {
        title: 'AXIS OF ROTATION',
        status: 'ZERO VELOCITY',
        y: 250,
        dotColor: '#34d399'
      });
    });
  }
});

registerShot('s17_north_south_pole', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.95, focusY: 1120 });
    const GY = 1420;

    layer(g, cam, 0.65, gg => {
      polarCampBackdrop(gg, GY, lt);
    });

    layer(g, cam, 1.0, gg => {
      gg.fillStyle = 'rgba(0,0,0,0.3)';
      gg.beginPath(); gg.ellipse(420, GY + 2, 75, 13, 0, 0, Math.PI * 2); gg.fill();

      drawFigure(gg, {
        x: 420, y: GY, s: 2.1, facing: 1,
        pose: POSES.relaxed,
        outfit: HERO_PARKA, expr: 'deadpan', blink: blinkAt(lt),
        rim: { dir: [-0.8, -0.4], color: '#7ee8ff' }
      });
      coffeeMug(gg, 495, GY - 230, 1.4, 0, lt, { spill: 0 });
    });

    layer(g, cam, 1.2, gg => {
      snow(gg, lt, { count: 40, color: alpha('#f8fafc', 0.8) });
      hudHeader(gg, lt, {
        title: 'NORTH OR SOUTH POLE',
        status: 'COMPLETELY SAFE',
        y: 250,
        dotColor: '#7ee8ff'
      });
    });
  }
});

registerShot('s18_cta_city', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.85, focusY: 780 });
    const p = clamp(lt / info.dur);

    layer(g, cam, 0.45, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#070b18', '#0d152a', '#060913']);
      gg.fillRect(-100, -100, E.W + 200, E.H + 200);
      glow(g, 540, 720, 540, '#1e56a0', 0.25);

      // Subtle orbital hairline backdrop rings (Zero-Box Editorial Luxury)
      ring(gg, 540, 720, 340, 1.5, alpha('#7ee8ff', 0.18));
      ring(gg, 540, 720, 420, 1.0, alpha('#ffc68a', 0.14));
    });

    // Talking MC BigFace (zero header boxes)
    layer(g, cam, 1.0, gg => {
      bigFace(gg, 540, 720, 255, {
        outfit: HERO,
        expr: 'curious',
        blink: blinkAt(lt),
        talk: talkAmount(info.globalT),
        rimColor: '#ffaa00',
        rimSide: -1
      });
    });

    // Zero-Box Editorial Luxury CTA below Y=1140 (safe from bottom 1750px overlay)
    layer(g, cam, 1.05, gg => {
      // Hairline horizontal rule
      const lineW = 720 * ease.power4Out(prog(lt, 0.1, 0.7));
      gg.strokeStyle = alpha('#94a3b8', 0.28);
      gg.lineWidth = 1.5;
      gg.beginPath();
      gg.moveTo(540 - lineW / 2, 1130);
      gg.lineTo(540 + lineW / 2, 1130);
      gg.stroke();

      // Tracked cyan eyebrow + pulsing dot
      const dotPulse = 0.55 + 0.45 * Math.sin(lt * 6);
      circle(gg, 405, 1192, 6, alpha('#7ee8ff', dotPulse));
      text(gg, 'COMMENT BELOW', 555, 1192, {
        size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 4
      });

      // Bold mixed-case hook question (no boxes!)
      text(gg, 'How fast is your city', 540, 1280, {
        size: 62, font: FONTS.title, weight: 800, color: '#ffffff'
      });
      text(gg, 'spinning right now?', 540, 1354, {
        size: 62, font: FONTS.title, weight: 800, color: '#ffd026'
      });

      // Calm slate example dots
      text(gg, 'Mumbai 1,575 · London 1,040 · NYC 1,270 km/h', 540, 1445, {
        size: 30, font: FONTS.ui, weight: 700, color: '#94a3b8'
      });

      // Frosted-glass circular Like tap (r=48, ultra-thin 1.8px rim)
      const tapPop = ease.outBack(prog(lt, 0.6, 1.1));
      gg.save();
      gg.translate(540, 1595);
      gg.scale(tapPop, tapPop);
      circle(gg, 0, 0, 48, alpha('#ffffff', 0.08));
      ring(gg, 0, 0, 48, 1.8, alpha('#ffffff', 0.45));
      text(gg, '👍', 0, 2, { size: 38 });
      text(gg, 'Hit Like if you survived', 0, 74, {
        size: 28, font: FONTS.ui, weight: 700, color: alpha('#e2e8f0', 0.85)
      });
      gg.restore();
    });
  }
});
