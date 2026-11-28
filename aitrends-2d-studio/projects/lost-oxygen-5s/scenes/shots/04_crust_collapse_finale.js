// scenes/shots/04_crust_collapse_finale.js — s014..s017: Geological Crust Fracture, Slab Collapse, Reactive MC Payoff & Seamless Like/Comment CTA
import { registerShot, E, clamp, lerp, prog, ease, spring, nudgeCurve, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, alpha, rng, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader } from '/engine/ui2d.js';
import { fog, dust } from '/engine/fx2d.js';
import { drawSkyState, drawMicroCityscape, drawDetailedEarth, drawClockChip } from '../sets/world_oxygen.js';
import { HERO } from '../cast.js';

function drawBranchingFracture(g, sx, sy, depth, len, ang, seed) {
  const r = rng(seed);
  let cx = sx, cy = sy;
  for (let i = 0; i < 6; i++) {
    const nx = cx + Math.sin(ang + (r() - 0.5) * 0.7) * (len / 6);
    const ny = cy + Math.cos(ang + (r() - 0.5) * 0.35) * (len / 6);
    seg(g, [[cx, cy], [nx, ny]], Math.max(2, depth * 1.4), '#090408');
    seg(g, [[cx, cy], [nx, ny]], Math.max(1, depth * 0.7), '#fb923c');
    if (depth > 1 && i === 2) drawBranchingFracture(g, nx, ny, depth - 1, len * 0.45, ang + (r() > 0.5 ? 0.55 : -0.55), seed + i * 17);
    cx = nx; cy = ny;
  }
}

// s014 (34.80 -> 38.25s): "At second four, Earth's crust, 45% oxygen," — Rich Mineral Strata, Quartz/Silicate Grains & Convection Magma
registerShot('s014', {
  draw(g, lt, info) {
    const fracT = (wordTime('45', 34.8) ?? 37.14) - info.shot.start;
    const crackP = ease.power2Out(prog(lt, Math.max(0.5, fracT - 0.45), info.dur));
    const cam = cameraRig(lt, info.dur, crackP > 0.2 ? 'handheld' : 'dollyIn', { amt: 0.8 });
    const GY = 760;

    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness: 1, gy: GY, sunX: 830, sunY: 320 }));
    layer(g, cam, 0.5, gg => drawMicroCityscape(gg, lt, { gy: GY, blackness: 1, collapseAmt: 0.6 }));
    layer(g, cam, 1.0, gg => {
      // Layer 1: Asphalt street + cracked sidewalk concrete
      gg.fillStyle = '#1e2430'; gg.fillRect(-E.W, GY, E.W * 3, 28);
      // Layer 2: Organic Topsoil & Subsoil clay with tiny stones
      gg.fillStyle = '#3f2e24'; gg.fillRect(-E.W, GY + 28, E.W * 3, 72);
      // Layer 3: Multi-Strata Sandstone -> Crystalline Granite/Basalt Silicate Rock (860..1510)
      gg.fillStyle = linGrad(gg, 0, GY + 100, 0, 1510, ['#57534e', '#44403c', '#292524', '#1c1917']);
      gg.fillRect(-E.W, GY + 100, E.W * 3, 1510 - (GY + 100));

      // Natural undulating rock strata bands + dark aggregate speckles
      const rRock = rng(404);
      gg.strokeStyle = 'rgba(214, 211, 209, 0.14)'; gg.lineWidth = 4;
      for (const sy of [930, 1070, 1230, 1380]) {
        gg.beginPath(); gg.moveTo(-40, sy);
        for (let sx = 0; sx <= E.W + 40; sx += 90) gg.lineTo(sx, sy + Math.sin(sx * 0.015 + sy) * 16);
        gg.stroke();
      }
      // Realistic embedded Quartz/Feldspar crystal clusters & O2 lattice sparkles (never polka-dots!)
      for (let i = 0; i < 42; i++) {
        const rx = 50 + rRock() * 980, ry = GY + 135 + rRock() * 580, sz = 7 + rRock() * 14;
        const col = i % 3 === 0 ? '#78716c' : i % 3 === 1 ? '#57534e' : '#38bdf8';
        poly(g, [[rx, ry - sz], [rx + sz * 0.9, ry - sz * 0.2], [rx + sz * 0.5, ry + sz * 0.8], [rx - sz * 0.7, ry + sz * 0.6], [rx - sz, ry - sz * 0.3]], alpha(col, i % 3 === 2 ? 0.35 : 0.45));
      }

      // Layer 4: Emissive Molten Magma Mantle w/ Cooling Dark Crust Plates + Rising Convection Embers (NO flat rectangle cut!)
      gg.fillStyle = linGrad(gg, 0, 1465, 0, E.H, ['#7c2d12', '#ea580c', '#fbbf24', '#fef08a']);
      gg.beginPath(); gg.moveTo(-E.W, E.H); gg.lineTo(-E.W, 1490);
      for (let mx = -40; mx <= E.W + 40; mx += 70) gg.lineTo(mx, 1485 + Math.sin(mx * 0.02 + lt * 1.4) * 18);
      gg.lineTo(E.W * 2, E.H); gg.closePath(); gg.fill();
      glow(gg, E.W / 2, 1660, 560, '#f97316', 0.45);
      // Dark floating basalt crust plates on glowing magma surface
      for (const [px, pw] of [[90, 210], [420, 260], [790, 220]]) {
        poly(g, [[px, 1495], [px + pw, 1488], [px + pw - 15, 1528], [px + 18, 1532]], '#29150e');
      }
      // Rising thermal convection embers
      for (let e = 0; e < 24; e++) {
        const ph = (lt * 0.55 + rRock()) % 1;
        circle(gg, 80 + rRock() * 920 + Math.sin(ph * 8 + e) * 18, lerp(1780, 1420, ph), 2 + rRock() * 3.5, alpha('#fef08a', (1 - ph) * 0.85));
      }

      // Grounded terrified MC above crust w/ reactive breathing
      drawFigure(gg, {
        x: 340, y: GY + 12, s: 1.55, facing: 1, pose: breathe(POSES.handsOnHead, lt, 0.5),
        outfit: HERO, expr: 'shocked', blink: blinkAt(lt), look: [0, 0.7],
        rim: { color: '#f97316', dir: [0, 1] }
      });

      // Voronoi/Lichtenberg Branching Fracture Propagation through Granite Strata!
      const preP = clamp(crackP + 0.25 * prog(lt, 0.55, 2.1));
      if (preP > 0.02) {
        drawBranchingFracture(gg, 320, GY, 3, 660 * preP, 0.06, 11);
        drawBranchingFracture(gg, 560, GY, 3, 740 * preP, -0.04, 23);
        drawBranchingFracture(gg, 800, GY, 3, 620 * preP, 0.08, 37);
      }

      const cardP = anticipationPop(lt, 0.75, 0.28);
      if (cardP > 0) {
        gg.save(); gg.translate(E.W / 2, 1180); gg.scale(cardP, cardP);
        rr(gg, -280, -76, 560, 152, 22); gg.fillStyle = 'rgba(8, 12, 22, 0.92)'; gg.fill();
        gg.strokeStyle = '#f97316'; gg.lineWidth = 3; gg.stroke();
        text(gg, "EARTH'S CRUST", 0, -32, { size: 30, font: FONTS.ui, weight: 900, color: '#cbd5e1', spacing: 2 });
        text(gg, '45% OXYGEN', 0, 26, { size: 54, font: FONTS.title, weight: 700, color: '#fb923c', glow: 18, glowColor: '#f97316' });
        gg.restore();
      }
    });

    drawClockChip(g, lt, { sec: '00:04', label: 'SECOND FOUR', color: '#f97316', y: 225 });
  }
});

// s015 (38.25 -> 41.20s): "literally caves in beneath your feet." — Real Gravity (0.5*g*t^2), Jagged Fractured Slabs, Rebar & Ember Updraft!
registerShot('s015', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { amt: 1.0 });
    const GY = 760;

    layer(g, cam, 0.2, gg => drawSkyState(gg, lt, { blackness: 1, gy: GY, sunX: 830, sunY: 320 }));
    layer(g, cam, 1.0, gg => {
      // Abyss chasm opening into glowing molten magma & dark volcanic rock side walls
      gg.fillStyle = linGrad(gg, 0, GY, 0, E.H, ['#07050a', '#2e1005', '#ea580c', '#fbbf24']);
      gg.fillRect(-E.W, GY, E.W * 3, E.H - GY);

      // Left & Right Fractured Canyon Rim Walls (layered soil cap, rock strata & magma underglow matching s014)
      poly(gg, [[-40, GY], [160, GY], [140, GY + 180], [95, GY + 480], [115, E.H], [-40, E.H]], '#1c1917');
      poly(gg, [[-40, GY], [160, GY], [156, GY + 24], [-40, GY + 26]], '#3f2e21');
      poly(gg, [[920, GY], [1120, GY], [1120, E.H], [965, E.H], [990, GY + 420], [945, GY + 160]], '#1c1917');
      poly(gg, [[920, GY], [1120, GY], [1120, GY + 26], [924, GY + 24]], '#3f2e21');
      for (let sy = GY + 65; sy < E.H - 40; sy += 68) {
        seg(gg, [[-20, sy], [sy < GY + 240 ? 132 : 98, sy + 9]], 2, '#292524');
        seg(gg, [[sy < GY + 220 ? 948 : 982, sy + 6], [1100, sy - 6]], 2, '#292524');
      }
      seg(gg, [[160, GY], [140, GY + 180], [95, GY + 480]], 3, 'rgba(251,146,60,0.45)');
      seg(gg, [[920, GY], [945, GY + 160], [990, GY + 420]], 3, 'rgba(251,146,60,0.45)');

      // Jagged Multi-Faceted Rock/Asphalt Slabs falling under true quadratic gravity (y = 0.5*g*t^2) + angular rotation!
      const slabs = [
        { x: 255, w: 190, delay: 0.02, omega: -0.55, seed: 1 },
        { x: 475, w: 210, delay: 0.10, omega: 0.42,  seed: 2 },
        { x: 695, w: 205, delay: 0.05, omega: -0.38, seed: 3 },
        { x: 870, w: 170, delay: 0.14, omega: 0.62,  seed: 4 },
      ];
      for (const sl of slabs) {
        const dt = Math.max(0, lt - sl.delay);
        const dropY = 0.5 * 340 * dt * dt; // true t^2 acceleration!
        const sy = GY + 45 + dropY;
        const rS = rng(sl.seed * 77);
        gg.save();
        gg.translate(sl.x, sy);
        gg.rotate(sl.omega * dt);
        // Jagged rock mass underneath dark asphalt crust
        poly(gg, [
          [-sl.w / 2, -45], [sl.w / 2, -40],
          [sl.w * 0.46, 20], [sl.w * 0.25, 115], [-sl.w * 0.15, 132], [-sl.w * 0.44, 90], [-sl.w * 0.52, 18]
        ], '#3b3734');
        // Asphalt top cap + aggregate crack highlights
        poly(gg, [[-sl.w / 2, -45], [sl.w / 2, -40], [sl.w * 0.48, -14], [-sl.w * 0.48, -18]], '#1e293b');
        seg(gg, [[-sl.w * 0.2, -40], [-sl.w * 0.08, 45], [sl.w * 0.1, 105]], 2.5, '#fb923c');
        // Exposed broken steel rebar protruding out from slab edge
        seg(gg, [[sl.w * 0.44, -22], [sl.w * 0.58, -14]], 3.2, '#94a3b8');
        // Smaller spalled rocks tumbling behind larger slab
        for (let k = 0; k < 3; k++) {
          const rx = (rS() - 0.5) * sl.w, ry = -60 - rS() * 90 - dropY * 0.15;
          poly(gg, [[rx, ry], [rx + 12, ry + 5], [rx + 4, ry + 16]], '#57534e');
        }
        gg.restore();
      }

      // Hero plunging arms-flailing under gravity (`y = 0.5*g*t^2`) with secondary motion trail
      const heroY = GY + 10 + 0.5 * 195 * lt * lt;
      drawFigure(gg, {
        x: 515, y: Math.min(1540, heroY), s: 1.55, facing: 1, pose: POSES.fall, rot: lt * 0.28,
        outfit: HERO, expr: 'panic', blink: false, shadow: false,
        rim: { color: '#fb923c', dir: [0, 1] },
        trail: { count: 4, dx: 0, dy: -36, a: 0.22 }
      });

      dust(gg, lt, { count: 50, color: '#cbd5e1', a: 0.45 });
      fog(gg, 1460, 460, '#f97316', 0.42);
    });

    hudHeader(g, lt, { title: 'SURFACE COLLAPSE', status: 'CRUST CAVING IN', y: 245, dotColor: '#ef4444' });
  }
});

// s016 (41.20 -> 44.43s): "Five seconds sounds harmless. Still think you'd survive?" — Main Character Energy (Breathing, Blink, Pupil Recovery, Fold Depth)
registerShot('s016', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.8 });
    const qT = (wordTime('Still', 41.2) ?? 43.2) - info.shot.start;
    const snapIn = ease.expoOut(prog(lt, 0.0, 0.55));

    g.fillStyle = radGrad(g, E.W / 2, 920, 40, 880, ['#1b2a4a', '#090f1e', '#03060e']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

    layer(g, cam, 0.5, gg => {
      drawDetailedEarth(gg, E.W / 2, 435, 118, lt, { peelAmt: 0, showO2Tag: false });
      glow(gg, E.W / 2, 935, 360, '#38bdf8', 0.22 * snapIn);
      ring(gg, E.W / 2, 925, lerp(50, 410, snapIn), 4, alpha('#7ee8ff', (1 - snapIn) * 0.7));
    });

    layer(g, cam, 1.0, gg => {
      // Main Character Energy: recovery gasp breathing bounce + drawstring inertia sway + natural blink + dual rim
      const shakeFade = lt < 0.4 ? (1 - lt / 0.4) * 7 : 0;
      const breathOffset = Math.sin(lt * 5.2) * 5.5;
      const sway = Math.sin(lt * 4.5 - 0.6) * 5;
      bigFace(gg, E.W / 2 + Math.sin(lt * 32) * shakeFade, 945 + breathOffset, 240, {
        outfit: HERO, expr: lt > qT - 0.15 ? 'skeptical' : 'surprised',
        blink: blinkAt(lt, 1.8, 0.13, 0.3),
        look: [0, -0.05],
        sway,
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });
    });

    hudHeader(g, lt, { title: '00:05 · OXYGEN RESTORED', status: '5 SECONDS UP', y: 215, dotColor: '#4ade80' });
    const w0 = waterfall(lt, 0, Math.max(1.2, qT - 0.15)), w1 = waterfall(lt, 1, Math.max(1.35, qT));
    if (w0.alpha > 0) text(g, 'STILL THINK', E.W / 2, 1545 + w0.y, { size: 60, font: FONTS.title, weight: 700, color: '#f8fafc', stroke: 10, strokeColor: '#050810', alpha: w0.alpha });
    if (w1.alpha > 0) text(g, "YOU'D SURVIVE?", E.W / 2, 1625 + w1.y, { size: 70, font: FONTS.title, weight: 700, color: '#ffd026', stroke: 12, strokeColor: '#050810', glow: 22, glowColor: 'rgba(255, 208, 38, 0.55)', alpha: w1.alpha });
  }
});

// s017 (44.434 -> 47.474s): "Comment below, what would you actually do?" — Seamless Carrier Nudge + Animated Like & Comment CTA Cards
registerShot('s017', {
  draw(g, lt, info) {
    // Exact zero-pop camera continuity from end of s016 (dollyIn end z=1.112 easing smoothly back to 1.02)
    const camT = 3.234 + lt;
    const cam = {
      x: Math.sin(camT * 0.7) * 6 * 0.4,
      y: Math.cos(camT * 0.55) * 4 * 0.4,
      z: lerp(1.112, 1.02, ease.power2Out(prog(lt, 0, 0.55))),
      r: 0
    };

    const gT = info.globalT;
    const oldFade = 1 - ease.power2Out(prog(lt, 0.0, 0.28));
    const nudge = nudgeCurve(lt, 0.0, 0.48);

    g.fillStyle = radGrad(g, E.W / 2, lerp(920, 620, nudge), 40, 880, ['#1b2a4a', '#090f1e', '#03060e']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);

    layer(g, cam, 0.5, gg => {
      if (oldFade > 0.02) {
        gg.save(); gg.globalAlpha *= oldFade;
        drawDetailedEarth(gg, E.W / 2, lerp(435, 310, 1 - oldFade), lerp(118, 92, 1 - oldFade), 3.234 + lt, { peelAmt: 0, showO2Tag: false });
        gg.restore();
      }
      glow(g, E.W / 2, lerp(935, 620, nudge), 340, '#38bdf8', 0.20);
    });

    layer(g, cam, 1.0, gg => {
      // Seamless MC transition: slides upward via nudgeCurve & actively speaks the CTA prompt
      const mcY = lerp(945, 595, nudge) + Math.sin(camT * 5.2) * 4.5;
      const mcR = lerp(240, 196, nudge);
      const sway = Math.sin(camT * 4.5 - 0.6) * 5;
      bigFace(gg, E.W / 2, mcY, mcR, {
        outfit: HERO,
        expr: lt > 0.42 ? 'smile' : 'determined',
        talk: talkAmount(gT, 44.43, 47.0),
        blink: blinkAt(lt, 1.25, 0.13, 0.25),
        look: [0, 0.08 * nudge],
        sway,
        rimColor: '#ffaa00',
        rim2: { color: '#7ee8ff' }
      });
    });

    // Smoothly hand off old s016 text during 0..0.28s
    if (oldFade > 0.02) {
      g.save(); g.globalAlpha *= oldFade;
      hudHeader(g, 3.234, { title: '00:05 · OXYGEN RESTORED', status: '5 SECONDS UP', y: 215, dotColor: '#4ade80' });
      g.restore();
      text(g, 'STILL THINK', E.W / 2, 1545 + (1 - oldFade) * 35, { size: 60, font: FONTS.title, weight: 700, color: '#f8fafc', stroke: 10, strokeColor: '#050810', alpha: oldFade });
      text(g, "YOU'D SURVIVE?", E.W / 2, 1625 + (1 - oldFade) * 35, { size: 70, font: FONTS.title, weight: 700, color: '#ffd026', stroke: 12, strokeColor: '#050810', alpha: oldFade });
    }

    // Card 1: Animated 👍 HIT LIKE Pill (Pops cleanly at lt = 0.08s below hoodie hem)
    const likePop = anticipationPop(lt, 0.08, 0.32);
    if (likePop > 0) {
      const lx = E.W / 2, ly = 976;
      const pulse = 1 + 0.03 * Math.sin(lt * 9);
      g.save(); g.translate(lx, ly); g.scale(likePop * pulse, likePop * pulse);
      glow(g, 0, 0, 260, '#ef4444', 0.22);
      rr(g, -305, -46, 610, 92, 46);
      g.fillStyle = linGrad(g, 0, -46, 0, 46, ['rgba(239, 68, 68, 0.94)', 'rgba(185, 28, 28, 0.94)']);
      g.fill();
      g.strokeStyle = '#ffd026'; g.lineWidth = 3.5; g.stroke();
      // Crisp vector thumbs-up emblem on left (cuff + hand + raised thumb)
      circle(g, -242, 0, 27, '#ffffff');
      rr(g, -255, -2, 8, 15, 2); g.fillStyle = '#dc2626'; g.fill();
      poly(g, [[-245, -1], [-240, -15], [-234, -15], [-236, -4], [-226, -4], [-228, 13], [-245, 13]], '#dc2626');
      text(g, "HIT LIKE IF YOU'D SURVIVE", 30, 2, { size: 32, font: FONTS.title, weight: 700, color: '#ffffff', stroke: 5, strokeColor: '#450a0a' });
      g.restore();
    }

    // Card 2: Hero Frosted Glass 💬 COMMENT BELOW Card (Springs in at lt = 0.45s, question synced to "what would you actually do?")
    const cSpring = spring(Math.max(0, lt - 0.45), { stiffness: 170, damping: 14 });
    const cScale = clamp(cSpring, 0, 1.06);
    if (lt >= 0.45 && cScale > 0.02) {
      const bx = E.W / 2, by = 1300;
      g.save(); g.translate(bx, by); g.scale(cScale, cScale);
      glow(g, 0, -10, 380, '#38bdf8', 0.20);
      rr(g, -430, -205, 860, 410, 32);
      g.fillStyle = 'rgba(10, 16, 30, 0.94)'; g.fill();
      g.strokeStyle = 'rgba(126, 232, 255, 0.72)'; g.lineWidth = 3.5; g.stroke();

      // Inner cyan pill badge: COMMENT BELOW
      rr(g, -185, -172, 370, 52, 26);
      g.fillStyle = '#38bdf8'; g.fill();
      // Crisp vector speech bubble inside badge
      poly(g, [[-152, -155], [-128, -155], [-128, -138], [-142, -138], [-149, -132], [-148, -138], [-152, -138]], '#081221');
      text(g, 'COMMENT BELOW', 20, -145, { size: 26, font: FONTS.ui, weight: 900, color: '#06101e', spacing: 2 });

      // Two-line kinetic hook locked to spoken question ("what would you actually do?")
      const qT = Math.max(0.70, (wordTime('what', 44.0) ?? 45.35) - info.shot.start);
      const line1 = waterfall(lt, 0, qT - 0.18), line2 = waterfall(lt, 1, qT - 0.02);
      if (line1.alpha > 0) text(g, 'WHAT WOULD YOU', 0, -45 + line1.y, { size: 62, font: FONTS.title, weight: 700, color: '#f8fafc', stroke: 9, strokeColor: '#040812', alpha: line1.alpha });
      if (line2.alpha > 0) text(g, 'ACTUALLY DO?', 0, 35 + line2.y, { size: 74, font: FONTS.title, weight: 700, color: '#ffd026', stroke: 10, strokeColor: '#040812', glow: 22, glowColor: 'rgba(255, 208, 38, 0.52)', alpha: line2.alpha });

      // Animated comment input prompt bar + blinking cyan cursor + click ripple
      rr(g, -355, 108, 710, 64, 18);
      g.fillStyle = 'rgba(15, 23, 42, 0.95)'; g.fill();
      g.strokeStyle = 'rgba(148, 163, 184, 0.35)'; g.lineWidth = 2; g.stroke();
      const cursorOn = Math.floor(lt * 3.5) % 2 === 0;
      text(g, cursorOn ? 'Drop your survival plan... |' : 'Drop your survival plan...  ', -325, 141, { size: 28, font: FONTS.ui, weight: 800, color: '#94a3b8', align: 'left' });
      // Send button circle
      const tapP = prog(lt, 1.68, 2.05);
      circle(g, 315, 140, 22 * (tapP > 0 && tapP < 0.4 ? 0.86 : 1), '#38bdf8');
      poly(g, [[306, 134], [326, 140], [306, 146], [310, 140]], '#050810');
      if (tapP > 0 && tapP < 1) ring(g, 315, 140, lerp(22, 58, ease.power2Out(tapP)), 3, alpha('#7ee8ff', 1 - tapP));
      g.restore();
    }
  }
});
