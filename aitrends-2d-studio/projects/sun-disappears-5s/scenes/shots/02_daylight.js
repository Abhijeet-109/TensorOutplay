// scenes/shots/02_daylight.js — Shots s05–s07: Bright Blue Sky, Birds & Warm Coffee
import { registerShot, E, clamp, lerp, prog, ease, cameraRig, layer, text, FONTS } from '/engine/core.js';
import { drawFigure, drawSeatedFigure, blinkAt, EXPR, POSES } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { HERO, MAYA } from '../cast.js';
import { daylightParkBackdrop, drawSingingBirds, drawCafeTableAndCoffee, measuredChip } from '../sets/_cosmic_props.js';

// s05: "So at second one, the sky stays bright blue." (9.88 - 13.30s)
registerShot('s05', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 3.42, 'panLeft');
    layer(g, cam, 0.5, () => daylightParkBackdrop(g, W, H, GY, t, 0));

    layer(g, cam, 1.0, () => {
      const mcX = 370 + Math.sin(t * 2.2) * 8;
      const mayaX = 710 + Math.sin(t * 1.8 + 1) * 6;

      // Grounded shadows — move with characters
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.beginPath(); g.ellipse(mcX, GY + 2, 66, 11, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(mayaX, GY + 2, 66, 11, 0, 0, Math.PI * 2); g.fill();

      // MC: wave + talk, body sway — ALIVE and narrating
      drawFigure(g, {
        outfit: HERO, x: mcX, y: GY, s: 1.85, facing: 1,
        expr: EXPR.happy, blink: blinkAt(t),
        pose: POSES.wave,
        talk: 0.5 + Math.sin(t * 4.5) * 0.25,
        rimColor: '#ffaa00',
      });
      // MAYA: gentle sway, smiling, talking occasionally
      drawFigure(g, {
        outfit: MAYA, x: mayaX, y: GY, s: 1.82, facing: -1,
        expr: EXPR.smile, blink: blinkAt(t + 0.8),
        pose: POSES.relaxed,
        talk: 0.3 + Math.sin(t * 3.8 + 2) * 0.2,
        rimColor: '#ffaa00',
      });
    });

    hudHeader(g, t, { title: 'SUN VANISHED · T+01.0s', status: 'SKY: BRIGHT BLUE', y: 225, dotColor: '#ffffff', boxed: false });
    measuredChip(g, 'OLD PHOTONS STILL ARRIVING', W * 0.5, 1835, {
      size: 32, color: '#fde047', border: 'rgba(253,224,71,0.45)',
    });
  },
});

// s06: "Birds keep singing." (13.30 - 14.60s)
registerShot('s06', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 1.30, 'dollyIn');
    layer(g, cam, 0.4, () => daylightParkBackdrop(g, W, H, GY, t, 0));
    layer(g, cam, 1.0, () => {
      drawSingingBirds(g, W * 0.5, H * 0.46, 1.45, t);

      // 3rd bird flies in from right and lands on branch mid-shot
      const flyProg = clamp((t - 0.35) / 0.55);
      if (flyProg > 0) {
        const bx3 = lerp(560, 160, ease.power4Out(flyProg));
        const by3 = H * 0.46 + lerp(-130, -8, ease.power4Out(flyProg));
        // Simple bird shape: body dot + wing arc
        g.save();
        g.fillStyle = '#fbbf24';
        g.beginPath(); g.ellipse(bx3, by3, 10 * 1.4, 7 * 1.4, 0, 0, Math.PI * 2); g.fill();
        // Wing flap based on fly progress (flapping when moving, settled when landed)
        const flapAng = flyProg < 0.9 ? Math.sin(t * 18) * 0.4 : 0.1;
        g.strokeStyle = '#fbbf24';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(bx3 - 12, by3);
        g.quadraticCurveTo(bx3 - 24, by3 - 20 - flapAng * 20, bx3 - 6, by3 - 14);
        g.stroke();
        g.beginPath();
        g.moveTo(bx3 + 12, by3);
        g.quadraticCurveTo(bx3 + 24, by3 - 20 - flapAng * 20, bx3 + 6, by3 - 14);
        g.stroke();
        g.restore();
      }
    });
    measuredChip(g, 'DAYLIGHT INSTINCT · UNCHANGED', W * 0.5, 1620, {
      size: 32, color: '#bbf7d0', border: 'rgba(34,197,94,0.45)',
    });
  },
});

// s07: "Your coffee stays warm." (14.60 - 16.48s)
registerShot('s07', {
  draw(g, t, info) {
    const { W, H } = E;
    const GY = H - 160;
    const cam = cameraRig(t, 1.88, 'dollyIn');
    layer(g, cam, 0.4, () => daylightParkBackdrop(g, W, H, GY, t, 0));

    layer(g, cam, 1.0, () => {
      // Proper wooden cafe chair — TALLER backrest, full legs visible
      const chairX = 310, seatY = GY - 165;

      // Contact shadow
      g.fillStyle = 'rgba(0,0,0,0.32)';
      g.beginPath(); g.ellipse(chairX, GY + 2, 70, 11, 0, 0, Math.PI * 2); g.fill();

      // Chair frame — back posts (tall enough to show above character's head)
      g.fillStyle = '#5c341d';
      g.fillRect(chairX - 55, seatY - 220, 14, 385);  // left back post (tall)
      g.fillRect(chairX + 41, seatY - 220, 14, 220);  // right back post
      // Horizontal backrest slats
      g.fillStyle = '#7c4a2d';
      g.fillRect(chairX - 52, seatY - 180, 95, 12);
      g.fillRect(chairX - 52, seatY - 148, 95, 12);
      g.fillRect(chairX - 52, seatY - 116, 95, 12);
      // Front legs
      g.fillStyle = '#5c341d';
      g.fillRect(chairX - 50, seatY + 10, 12, GY - seatY - 10);
      g.fillRect(chairX + 38, seatY + 10, 12, GY - seatY - 10);
      // Seat
      g.fillStyle = '#8b5e3c';
      g.fillRect(chairX - 56, seatY - 2, 112, 18);

      // Drinking animation progress
      const drinkT = prog(t, 0.55, 1.35, ease.power2InOut);

      // MC seated with proper clipY — legs visible below seat
      drawSeatedFigure(g, {
        outfit: HERO, x: chairX + 10, y: GY, s: 1.72, facing: 1,
        clipY: seatY,
        expr: drinkT > 0.3 ? EXPR.happy : EXPR.smile,
        blink: blinkAt(t),
        rimColor: '#ffaa00',
        talk: drinkT > 0.3 && drinkT < 0.7 ? 0 : 0.4,
        pose: drinkT > 0.3 ? POSES.phone : POSES.sit,
      });

      // SMALLER coffee mug — scale 0.95 not 1.85 (fix oversize issue!)
      drawCafeTableAndCoffee(g, 660, GY, 0.95, t);
    });

    measuredChip(g, 'TEMPERATURE · 72°C (WARM)', W * 0.5, 1835, {
      size: 32, color: '#fed7aa', border: 'rgba(251,146,60,0.45)',
    });
  },
});
