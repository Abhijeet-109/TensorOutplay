// scenes/shots/03_twist_warmth.js — s009..s013: The Twist, Slow Heat Death, Personal Stake
import { registerShot, E, clamp, lerp, prog, ease, spring, talkAmount, cameraRig, layer, seg, circle, ring, rr, glow, linGrad, radGrad, alpha, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { drawSpaceBackdrop, drawFrostOverlay, drawBlackoutCity, drawSmartphone } from '../sets/space_sets.js';
import { HERO } from '../cast.js';

// s009: "But here's the part nobody tells you."
// Contrast stillness beat + 4th-wall step forward. Warm rim fades to icy cyan.
registerShot('s009', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.75, focusY: 860 });
    const gT = info.globalT;
    const coldP = ease.inOut(prog(lt, 0.3, 2.0));

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#070b18', '#02040a']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      glow(gg, E.W / 2, 760, 420, coldP > 0.5 ? '#38bdf8' : '#ffaa00', 0.16);
    });

    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 760, 245, {
        outfit: HERO,
        expr: 'determined',
        talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt),
        rimColor: coldP > 0.5 ? '#7ee8ff' : '#ffaa00',
        rim2: { color: '#38bdf8' }
      });
    });

    const tA = ease.power4Out(prog(lt, 0.25, 0.8));
    text(g, 'THE PART NOBODY', E.W / 2, 1310, { size: 48, font: FONTS.title, weight: 900, color: '#ffffff', alpha: tA });
    text(g, 'TELLS YOU.', E.W / 2, 1380, { size: 54, font: FONTS.title, weight: 900, color: '#7ee8ff', alpha: tA });
  }
});

// s010: "You won't freeze instantly. You won't even feel it."
// Live Thermometer Compare: Earth stays habitable for hours while temperature slowly slides below 0°C.
registerShot('s010', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyOut', { amt: 0.5 });
    const GY = 1500;
    const gT = info.globalT;

    layer(g, cam, 0.0, gg => drawBlackoutCity(gg, lt, { blackoutP: 0.85, horizonY: 1300 }));

    layer(g, cam, 0.6, gg => {
      // Editorial comparison panel
      rr(gg, 110, 430, 860, 430, 22);
      gg.fillStyle = 'rgba(10, 16, 32, 0.86)'; gg.fill();
      gg.strokeStyle = 'rgba(126, 232, 255, 0.35)'; gg.lineWidth = 2.5; gg.stroke();

      text(gg, 'GLOBAL SURFACE TEMP', 540, 495, { size: 30, font: FONTS.ui, weight: 900, color: '#7ee8ff', spacing: 3 });

      const curTemp = Math.round(lerp(15, -18, ease.inOut(prog(lt, 0.2, 2.7))));
      text(gg, `${curTemp}°C`, 320, 650, { size: 112, font: FONTS.title, weight: 900, color: curTemp > 0 ? '#ffd026' : '#38bdf8' });
      text(gg, curTemp > 0 ? 'HOUR 1' : 'WEEK 1', 320, 745, { size: 30, font: FONTS.ui, weight: 800, color: '#94a3b8', spacing: 2 });

      // Vertical thermometer bar
      rr(gg, 720, 540, 56, 260, 28);
      gg.fillStyle = '#0f172a'; gg.fill();
      gg.strokeStyle = '#64748b'; gg.lineWidth = 3; gg.stroke();
      const fillH = lerp(210, 75, prog(lt, 0.2, 2.7));
      rr(gg, 730, 790 - fillH, 36, fillH, 18);
      gg.fillStyle = curTemp > 0 ? '#f59e0b' : '#38bdf8'; gg.fill();
    });

    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 320, y: GY, s: 1.85, facing: 1,
        pose: breathe(POSES.shrug, lt, 0.5), outfit: HERO,
        expr: 'worried', talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt), rim: { color: '#7ee8ff' }
      });
    });

    drawFrostOverlay(g, lt, prog(lt, 0.5, 2.8) * 0.45);
    hudHeader(g, lt, { title: 'THERMAL INERTIA', status: 'NO INSTANT FREEZE', y: 235, dotColor: '#38bdf8' });
  }
});

// s011: "You'll just... slowly run out of warmth. Over days. The last thing to die... is hope."
// Stillness beat + frost creeping across glass + warm ember dying into cold blue.
registerShot('s011', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.45, focusY: 820 });
    const gT = info.globalT;
    const hopeP = prog(lt, 1.6, 2.8);

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#040712', '#010207']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      // Single dying amber ember glow behind MC
      glow(gg, E.W / 2, 760, 380, '#f97316', 0.30 * (1 - hopeP * 0.85));
    });

    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 760, 240, {
        outfit: HERO,
        expr: 'sad',
        talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt, 3.0),
        rimColor: hopeP > 0.5 ? '#38bdf8' : '#ffaa00',
        rim2: { color: '#7ee8ff' }
      });
      // Frost breath mist drifting from mouth
      const mistP = (lt * 0.6) % 1;
      circle(gg, E.W / 2 + 30 + mistP * 45, 845 - mistP * 25, 22 + mistP * 30, alpha('#e0f2fe', (1 - mistP) * 0.25));
    });

    drawFrostOverlay(g, lt, 0.65);

    const a1 = ease.power4Out(prog(lt, 0.1, 0.6));
    const a2 = ease.power4Out(prog(lt, 1.85, 2.45));
    text(g, 'DAYS. NOT SECONDS.', E.W / 2, 1280, { size: 42, font: FONTS.ui, weight: 900, color: '#7ee8ff', alpha: a1, spacing: 2 });
    text(g, 'The last thing to die... is hope.', E.W / 2, 1370, { size: 40, font: FONTS.title, weight: 700, color: '#f8fafc', alpha: a2 });
  }
});

// s012: "Your phone is in your hand. The sky is still blue."
// Back to NOW inside the 8-minute window! Bright blue sky outside, glowing phone in hand.
registerShot('s012', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.45 });
    const GY = 1490;
    const gT = info.globalT;

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, GY, ['#0369a1', '#38bdf8', '#e0f2fe']);
      gg.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#1e293b', '#090d16']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);
    });

    layer(g, cam, 0.7, gg => {
      drawSmartphone(gg, 740, 860, 340, 600, lt, (sg, sx, sy, sw, sh) => {
        sg.fillStyle = '#0f172a'; sg.fillRect(sx, sy, sw, sh);
        text(sg, '08:00', sx + sw / 2, sy + 200, { size: 68, font: FONTS.title, weight: 900, color: '#ffd026' });
        text(sg, 'CALL MOM?', sx + sw / 2, sy + 330, { size: 30, font: FONTS.ui, weight: 900, color: '#4ade80' });
        circle(sg, sx + sw / 2, sy + 450, 42, '#22c55e');
        text(sg, '📞', sx + sw / 2, sy + 462, { size: 34, font: FONTS.ui, color: '#fff' });
      });
    });

    layer(g, cam, 1.0, gg => {
      drawFigure(gg, {
        x: 310, y: GY, s: 1.95, facing: 1,
        pose: breathe(POSES.phone, lt, 0.4), outfit: HERO,
        expr: 'worried', talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt), rim: { color: '#fde047' }, rim2: { color: '#7ee8ff' }
      });
    });

    hudHeader(g, lt, { title: 'RIGHT NOW', status: 'THE SKY IS STILL BLUE', y: 235, dotColor: '#ffd026' });
  }
});

// s013: "You still have sunlight on your face."
// Intimate golden-hour bigFace — warm rays fading slightly as the clock ticks down.
registerShot('s013', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7, focusY: 780 });
    const gT = info.globalT;

    layer(g, cam, 0.0, gg => {
      gg.fillStyle = linGrad(gg, 0, 0, 0, E.H, ['#1c1409', '#09070d']);
      gg.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
      glow(gg, 760, 480, 520, '#ffaa00', 0.28);
    });

    layer(g, cam, 1.0, gg => {
      bigFace(gg, E.W / 2, 780, 260, {
        outfit: HERO,
        expr: 'realization',
        talk: talkAmount(gT, info.shot.start, info.shot.end),
        blink: blinkAt(lt, 2.5),
        look: [0.2, -0.15],
        rimColor: '#ffd026',
        rim2: { color: '#7ee8ff' }
      });
    });

    text(g, 'THE LAST SUNLIGHT', E.W / 2, 1350, { size: 48, font: FONTS.title, weight: 900, color: '#ffd026' });
    text(g, "THIS PLANET WILL EVER FEEL.", E.W / 2, 1420, { size: 32, font: FONTS.ui, weight: 800, color: '#e2e8f0', spacing: 2 });
  }
});
