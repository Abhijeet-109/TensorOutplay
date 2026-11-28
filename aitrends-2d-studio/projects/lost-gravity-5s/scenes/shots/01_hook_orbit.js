// scenes/shots/01_hook_orbit.js — s001..s005: Hook, 1000 MPH Orbit, 0.00 G Cup Drop, Myth Hologram, Inertia Vector
import { registerShot, E, S, clamp, lerp, prog, ease, spring, anticipationPop, waterfall, wordTime, talkAmount, cameraRig, layer, seg, circle, ring, rr, poly, glow, linGrad, radGrad, text, FONTS } from '/engine/core.js';
import { drawFigure, bigFace, POSES, posesAt, breathe, blinkAt } from '/engine/rig2d.js';
import { hudHeader, hologramBox, blueprint, bpStroke, readout } from '/engine/ui2d.js';
import { dust, stars, speedLines, drops, rings, cameraMotionBlur } from '/engine/fx2d.js';
import { cityVertical } from '../sets/city_vertical.js';
import { HERO, JAKE } from '../cast.js';

function drawPlanet(g, cx, cy, r, t) {
  glow(g, cx, cy, r * 1.45, '#3b82f6', 0.35);
  const gr = radGrad(g, cx - r * 0.3, cy - r * 0.3, r * 0.1, r, ['#4f8ff7', '#1e429f', '#0a1638']);
  circle(g, cx, cy, r, gr);
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
  const spin = (t * 60) % (r * 2.4);
  g.fillStyle = 'rgba(74, 222, 128, 0.25)';
  for (const [ox, oy, rw, rh] of [[-r * 0.9, -r * 0.25, 110, 80], [r * 0.15, -r * 0.4, 150, 95], [-r * 0.2, r * 0.25, 130, 75]]) {
    const x = ((ox + spin + r * 1.4) % (r * 2.4)) - r * 1.2;
    g.beginPath(); g.ellipse(cx + x, cy + oy, rw, rh, 0.2, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  ring(g, cx, cy, r + 4, 4, 'rgba(126, 232, 255, 0.55)');
}

// s001 (0.00 -> 3.26s): Dusk sidewalk, MC sipping coffee, slow dolly-in + telemetry header
registerShot('s001', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.9, focusY: 1120 });
    layer(g, cam, 0.45, gg => cityVertical(gg, lt));
    layer(g, cam, 1.0, gg => {
      const GY = E.H * 0.76;
      const pose = breathe(posesAt(lt, [[0, 'stand'], [0.9, 'holdFront']], 0.4), lt, 0.7);
      drawFigure(gg, {
        x: 560, y: GY, s: 2.15, facing: 1, pose,
        outfit: HERO, expr: 'smile', blink: blinkAt(lt), talk: talkAmount(info.globalT) * 0.35,
        prop: { type: 'cup', hand: 'F' },
        rim: { dir: [-0.8, -0.4], color: '#ffaa00' }
      });
      // Grounded Jake checking phone in midground
      drawFigure(gg, {
        x: 240, y: GY - 8, s: 1.7, facing: 1, pose: breathe(POSES.phone, lt, 0.6, 2),
        outfit: JAKE, expr: 'neutral', blink: blinkAt(lt, 3.8, 0.13, 1.2),
        prop: 'phone', rim: { dir: [-0.8, -0.4], color: '#ffc68a' }, rim2: { color: '#7ee8ff', dir: [0.9, -0.2] }
      });
      dust(gg, lt, { count: 35, color: '#ffc68a', a: 0.35 });
    });
    const p = anticipationPop(lt, 0.35, 0.3);
    if (p > 0) {
      g.save(); g.translate(E.W / 2, 240); g.scale(p, p); g.translate(-E.W / 2, -240);
      hudHeader(g, lt, { title: 'EARTH GRAVITY', status: '9.81 m/s²', y: 240, dotColor: '#4ade80' });
      g.restore();
    }
  }
});

// s002 (3.26 -> 6.10s): Macro Orbital Earth spinning at 1,000 MPH (breaks city repetition!)
registerShot('s002', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'pushFast', { amt: 0.85 });
    g.fillStyle = '#070b18'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.3, gg => stars(gg, lt, { count: 180, area: [0, 0, E.W, E.H] }));
    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 880, r = 270;
      drawPlanet(gg, cx, cy, r, lt);
      // Equatorial velocity arc sweeping right
      const sweep = ease.power4Out(prog(lt, 0.2, 1.4));
      gg.strokeStyle = '#ffd47e'; gg.lineWidth = 7; gg.lineCap = 'round';
      gg.beginPath(); gg.ellipse(cx, cy + 12, r + 58, 72, -0.06, Math.PI * 0.85, Math.PI * (0.85 + 1.15 * sweep)); gg.stroke();
      if (sweep > 0.7) {
        const ax = cx + Math.cos(Math.PI * 2) * (r + 58), ay = cy + 12;
        poly(gg, [[ax + 24, ay - 6], [ax - 12, ay - 22], [ax - 6, ay + 12]], '#ffd47e');
      }
      speedLines(gg, lt, { cx, cy, count: 36, color: '#7ee8ff', a: 0.22, inner: 340 });
    });
    const mph = Math.round(lerp(0, 1000, ease.expoOut(prog(lt, 0.5, 1.8))));
    hudHeader(g, lt, { title: 'EQUATORIAL SPIN', status: `${mph.toLocaleString()} MPH`, y: 240, dotColor: '#ffd47e' });
    const w = waterfall(lt, 0, 0.65);
    if (w.alpha > 0) text(g, 'ROTATION SPEED', E.W / 2, 1280 + w.y, { size: 30, font: FONTS.ui, weight: 900, color: '#94a3b8', alpha: w.alpha, spacing: 3 });
  }
});

// s003 (6.10 -> 8.80s): Macro BigFace + Zero-G floating coffee cup & amber droplets
registerShot('s003', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'dollyIn', { amt: 0.7 });
    g.fillStyle = radGrad(g, E.W / 2, 860, 40, 820, ['#241736', '#0e0a16', '#050408']);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 0.7, gg => drops(gg, lt, { count: 28, color: '#ffc68a', rMin: 6, rMax: 22, drift: 18 }));
    layer(g, cam, 1.0, gg => {
      const floatY = -ease.power2Out(prog(lt, 0.3, info.dur)) * 38;
      const expr = lt > 0.7 ? 'realization' : 'surprised';
      bigFace(gg, E.W / 2, 900 + floatY, 275, {
        outfit: HERO, expr, blink: blinkAt(lt, 2.5, 0.12, 0.4),
        look: [lerp(-0.4, 0.4, ease.sine(prog(lt, 0.5, 2.0))), -0.45],
        rimColor: '#ffaa00', rim2: { color: '#7ee8ff' }
      });
      // Floating coffee cup drifting upward on left
      const cupX = 210, cupY = lerp(1180, 740, ease.power2Out(prog(lt, 0.2, info.dur)));
      gg.save(); gg.translate(cupX, cupY); gg.rotate(-0.35 + lt * 0.4);
      rr(gg, -26, -34, 52, 68, 8); gg.fillStyle = '#f4efe6'; gg.fill();
      ring(gg, 28, 0, 14, 7, '#f4efe6');
      gg.restore();
    });
    const p = anticipationPop(lt, 0.55, 0.3);
    if (p > 0) {
      g.save(); g.translate(E.W / 2, 240); g.scale(p, p); g.translate(-E.W / 2, -240);
      hudHeader(g, lt, { title: 'GRAVITY FIELD', status: '0.00 G', y: 240, dotColor: '#ef4444' });
      g.restore();
    }
  }
});

// s004 (8.80 -> 11.60s): Hologram Fantasy vs Reality ("wouldn't gently float like an astronaut")
registerShot('s004', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'panLeft', { amt: 0.65 });
    g.fillStyle = '#080e1a'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
    layer(g, cam, 1.0, gg => {
      hologramBox(gg, lt, { x: E.W / 2, y: 800, w: 720, h: 660, color: '#7ee8ff', label: 'ASTRONAUT MYTH' }, (hg, x, y) => {
        stars(hg, lt, { count: 45, area: [x - 360, y - 330, 720, 660] });
        drawFigure(hg, {
          x: x + Math.sin(lt * 1.4) * 35, y: y + 190 - Math.cos(lt * 1.6) * 20, s: 1.4,
          rot: -0.25 + lt * 0.35, pose: POSES.jump, expr: 'happy', outfit: HERO,
          rim: { color: '#7ee8ff' }, shadow: false
        });
      });
      // Red MYTH stamp timed to "wouldn't"
      const stAt = Math.max(0.25, (wordTime("wouldn't", 8.5) ?? 9.26) - info.shot.start);
      const pop = anticipationPop(lt, stAt, 0.28);
      if (pop > 0) {
        gg.save(); gg.translate(E.W / 2, 800); gg.rotate(-0.18); gg.scale(pop, pop);
        seg(gg, [[-190, -190], [190, 190]], 26, '#ef4444');
        seg(gg, [[190, -190], [-190, 190]], 26, '#ef4444');
        rr(gg, -170, 210, 340, 66, 14); gg.fillStyle = '#ef4444'; gg.fill();
        text(gg, 'REALITY: FATAL', 0, 243, { size: 30, font: FONTS.ui, weight: 900, color: '#fff', spacing: 2 });
        gg.restore();
      }
    });
  }
});

// s005 (11.60 -> 13.30s): Blueprint Tangent Inertia Shock ("Inertia takes over")
registerShot('s005', {
  draw(g, lt, info) {
    const cam = cameraRig(lt, info.dur, 'impact', { at: 0.12, amt: 0.85 });
    blueprint(g, { grid: 64, a: 0.1 });
    layer(g, cam, 1.0, gg => {
      const cx = E.W / 2, cy = 1520, r = 680;
      gg.fillStyle = 'rgba(18, 42, 74, 0.8)'; gg.beginPath(); gg.arc(cx, cy, r, 0, Math.PI * 2); gg.fill();
      ring(gg, cx, cy, r, 5, bpStroke());
      // Tangent launch vector firing right at 1,000 MPH!
      const p = ease.expoOut(prog(lt, 0.1, 0.95));
      const x0 = cx - 80, y0 = cy - r - 6, x1 = x0 + 520 * p, y1 = y0 - 180 * p;
      seg(gg, [[x0, y0], [x1, y1]], 9, '#ffd47e');
      if (p > 0.2) {
        const ang = Math.atan2(y1 - y0, x1 - x0);
        poly(gg, [[x1, y1], [x1 - Math.cos(ang - 0.45) * 32, y1 - Math.sin(ang - 0.45) * 32], [x1 - Math.cos(ang + 0.45) * 32, y1 - Math.sin(ang + 0.45) * 32]], '#ffd47e');
      }
      // Flying stick silhouette along tangent
      cameraMotionBlur(gg, mgg => {
        drawFigure(mgg, { x: lerp(x0, x1 - 60, p), y: lerp(y0 + 20, y1 + 30, p), s: 1.5, rot: 1.15, pose: POSES.fall, expr: 'terrified', outfit: HERO, shadow: false });
      }, -55, 18, 4);
      readout(gg, { label: 'TANGENTIAL VELOCITY', value: 'MACH 1.35', x: E.W / 2, y: 420, align: 'center', color: '#ffd47e', size: 54 });
    });
    hudHeader(g, lt, { title: 'NEWTON FIRST LAW', status: 'INERTIA', y: 240, dotColor: '#ffd47e' });
  }
});
