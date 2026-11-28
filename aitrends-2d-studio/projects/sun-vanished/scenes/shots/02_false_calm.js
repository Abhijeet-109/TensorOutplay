// scenes/shots/02_false_calm.js — s006..s008: Global EAS Alert, Gravity Release, 67,000 MPH Tangent
import { registerShot, E, clamp, lerp, prog, ease, spring, anticipationPop, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawOrbitalEarth } from '/engine/longform.js';
import { drawSpaceBackdrop, drawSmartphone, drawBlackoutCity } from '../sets/space_sets.js';
import { HERO } from '../cast.js';

// s006: "Then every screen on Earth lights up. Scientists figured it out."
// Red Emergency Alert System hijacks the phone + impact shake!
registerShot('s006', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { at: 0.12, amt: 1.1 });
    const GY = 1510;
    const gT = info.globalT;
    const pulse = 0.5 + 0.5 * Math.sin(lt * 16);

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#1f070a', '#090308']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      glow(gg, E.W / 2, 780, 560, '#ef4444', 0.25 * pulse);
    });

    layer(g, cam, 0.65, gg => {
      drawSmartphone(gg, 660, 820, 460, 800, lt, (sg, sx, sy, sw, sh) => {
        sg.fillStyle = '#450a0a';
        sg.fillRect(sx, sy, sw, sh);
        // EAS flashing header
        rr(sg, sx + 20, sy + 80, sw - 40, 110, 14);
        sg.fillStyle = pulse > 0.5 ? '#dc2626' : '#991b1b'; sg.fill();
        text(sg, 'EMERGENCY ALERT', sx + sw / 2, sy + 135, { size: 32, font: FONTS.title, weight: 900, color: '#ffffff', spacing: 2 });

        text(sg, 'SOLAR MASS:', sx + sw / 2, sy + 300, { size: 28, font: FONTS.ui, weight: 800, color: '#fca5a5' });
        text(sg, 'MISSING', sx + sw / 2, sy + 365, { size: 54, font: FONTS.title, weight: 900, color: '#ffd026' });

        rr(sg, sx + 30, sy + 450, sw - 60, 140, 16);
        sg.fillStyle = 'rgba(0,0,0,0.45)'; sg.fill();
        text(sg, 'GRAVITY LOSS IN', sx + sw / 2, sy + 500, { size: 24, font: FONTS.ui, weight: 800, color: '#e2e8f0' });
        text(sg, '04:00', sx + sw / 2, sy + 555, { size: 48, font: FONTS.title, weight: 900, color: '#ff4747' });
      });
    });

    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 235, y: GY, s: 1.9, facing: 1,
        pose: breathe(POSES.handsOnHead, lt, 0.6), outfit: HERO,
        expr: 'panic', talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt), rim: { color: '#ef4444' }, rim2: { color: '#ffaa00' }
      });
    });

    hudHeader(g, lt, { title: 'MINUTE 04 // GLOBAL ALERT', status: 'EVERY SCREEN LIGHTS UP', y: 235, dotColor: '#ef4444' });
  }
});

// s007: "The Sun is gone. And in four more minutes — gravity goes with it."
// Orbital diagram: Sun's empty glowing socket + gravitational tether lines snapping in slow-mo!
registerShot('s007', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.65, focusY: 880 });
    const gT = info.globalT;
    const snapP = ease.power4Out(prog(lt, 1.2, 2.2));

    layer(g, cam, 0.0, gg => drawSpaceBackdrop(gg, lt, { drift: 22 }));

    layer(g, cam, 0.7, gg => {
      // Former Sun position (hollow dashed ring)
      const sx = 240, sy = 620;
      gg.save();
      gg.setLineDash([14, 10]);
      ring(gg, sx, sy, 86, 3, 'rgba(255, 71, 71, 0.65)');
      gg.restore();
      text(gg, 'SUN: 0.00 M☉', sx, sy + 125, { size: 24, font: FONTS.ui, weight: 900, color: '#ff4747', spacing: 2 });

      // Gravitational tether lines stretching & snapping
      const ex = 790, ey = 960;
      if (snapP < 0.98) {
        const vib = Math.sin(lt * 55) * 14 * snapP;
        const midX = lerp(sx, ex, 0.5), midY = lerp(sy, ey, 0.5) + vib;
        gg.strokeStyle = alpha('#7ee8ff', 1 - snapP);
        gg.lineWidth = 4 * (1 - snapP * 0.5);
        gg.beginPath();
        gg.moveTo(sx + 60, sy + 40);
        gg.quadraticCurveTo(midX, midY, ex - 120, ey - 70);
        gg.stroke();
      }

      drawOrbitalEarth(gg, ex, ey, 170, lt, { showMolecules: false, showO2Tag: false, peelAmt: 0 });
    });

    layer(g, cam, 1.0, gg => {
      text(g, 'GRAVITY TRAVELS AT LIGHT SPEED', E.W / 2, 1370, { size: 36, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 2 });
      text(g, '04:00 REMAINING', E.W / 2, 1445, { size: 54, font: FONTS.title, weight: 900, color: '#ff4747' });
    });

    hudHeader(g, lt, { title: 'ORBITAL MECHANICS', status: 'TETHER SNAPS AT 08:20', y: 235, dotColor: '#7ee8ff' });
  }
});

// s008: "Earth flies off into deep space. Sixty-seven thousand miles per hour."
// Earth catapulting along a straight tangent trajectory past the blackout skyline!
registerShot('s008', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.8 });
    const gT = info.globalT;
    const flyP = ease.power2In(prog(lt, 0.2, 2.8));

    layer(g, cam, 0.0, gg => drawSpaceBackdrop(gg, lt, { drift: 95, starCount: 320 }));

    // Tangent trajectory arc vs straight-line fling
    layer(g, cam, 0.6, gg => {
      gg.save();
      gg.setLineDash([12, 12]);
      ring(gg, -180, 1200, 960, 3, 'rgba(148, 163, 184, 0.25)');
      gg.restore();

      const ex = lerp(380, 860, flyP);
      const ey = lerp(960, 610, flyP);
      // Speed streaks
      for (let i = 0; i < 10; i++) {
        const ox = (i - 5) * 32, oy = (i % 3 - 1) * 45;
        seg(gg, [[ex - 260 + ox, ey + 190 + oy], [ex - 80 + ox, ey + 60 + oy]], 3, 'rgba(126, 232, 255, 0.35)');
      }
      drawOrbitalEarth(gg, ex, ey, 165, lt, { showMolecules: false, showO2Tag: false, peelAmt: 0.15 });

      text(g, '67,000 MPH', ex - 40, ey - 220, { size: 54, font: FONTS.title, weight: 900, color: '#ffd026', shadow: 'rgba(0,0,0,0.85)' });
      text(g, 'INTO DEEP SPACE', ex - 40, ey - 165, { size: 28, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 3 });
    });

    // Bottom blackout city inset strip
    layer(g, cam, 1.0, gg => {
      gg.save();
      gg.beginPath(); gg.rect(0, 1340, E.W, 580); gg.clip();
      drawBlackoutCity(gg, lt, { blackoutP: 0.75, horizonY: 1680 });
      gg.restore();
      seg(gg, [[0, 1340], [E.W, 1340]], 3, 'rgba(126, 232, 255, 0.35)');
    });

    hudHeader(g, lt, { title: 'MINUTE 08:21 // BLACKOUT', status: 'ORBIT BROKEN', y: 235, dotColor: '#ff4747' });
  }
});
