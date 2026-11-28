// shots/01_opening.js — Shots s001 - s008: Boiling kettle, wipeout, and grin
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, glow, alpha, shade, lerp, shake } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { kitchen, kettle } from '../sets/kitchen.js';
import { street, streetGround } from '../sets/street.js';
import { HERO, JAKE } from '../cast.js';

// s001: "You grab a boiling brass kettle."
registerShot('s001', { draw(g, t, info) {
  const cam = { z: 1.1 + 0.08 * ease.inOut(t / info.dur), x: -30 * (t / info.dur) };
  const { GY, CX, M } = kitchen(g, t, cam, { mood: 'dusk' });
  kettle(g, CX + 30, GY - 175, 1.4, t);

  layer(g, cam, 1, (g) => {
    // Ground shadow beneath Hero
    circle(g, CX - 130, GY - 2, 34, 'rgba(0,0,0,0.4)');
    // Local IK pose: natural arm reach toward the kettle handle
    const reachPose = { ...POSES.reach, eF: [35, -145], hF: [68, -125] };
    drawFigure(g, {
      x: CX - 130,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: breathe(reachPose, t),
      expr: 'neutral',
      rim: { color: M.rim, dir: [0.8, -0.6], w: 4 }
    });
  });
  FX.dust(g, t, { count: 25, color: '#ffcc88', a: 0.25 });
}});

// s002: "Bare skin." — Macro close-up on hand gripping scalding handle
registerShot('s002', { draw(g, t, info) {
  const CX = E.W / 2, CY = E.H / 2;
  g.fillStyle = '#100b14'; g.fillRect(0, 0, E.W, E.H);
  
  // Background steam & warm glow
  glow(g, CX - 60, CY, 320, '#ff9922', 0.35 + Math.sin(t * 12) * 0.05);

  // Scalding brass kettle handle (horizontal curved tube)
  seg(g, [[CX - 320, CY + 30], [CX - 60, CY - 40], [CX + 240, CY - 40]], 44, '#b88628');
  seg(g, [[CX - 320, CY + 25], [CX - 60, CY - 45], [CX + 240, CY - 45]], 12, '#ffe08a'); // highlight

  // Bare hand gripping the handle tightly
  seg(g, [[CX + 280, CY + 240], [CX + 140, CY + 60]], 72, HERO.color); // Hero blue sleeve
  circle(g, CX + 70, CY - 40, 48, '#0e0b12'); // palm/knuckles
  for (let i = 0; i < 4; i++) {
    circle(g, CX + 20 + i * 28, CY - 60, 22, '#0e0b12'); // fingers curled over
  }
  // Sizzle waves & heat lines
  for (let i = 0; i < 5; i++) {
    const ox = CX - 20 + i * 35, oy = CY - 75 - ((t * 80 + i * 25) % 90);
    circle(g, ox, oy, 4, 'rgba(255, 220, 180, 0.45)');
  }
  FX.lensStreak(g, CX, CY, E.W * 0.8, '#ffaa44', 0.25);
}});

// s003: "Steam hisses..." — Full boiling kettle on stove with blasting steam
registerShot('s003', { draw(g, t, info) {
  const CX = E.W * 0.38, CY = E.H * 0.55;
  g.fillStyle = '#120d18'; g.fillRect(0, 0, E.W, E.H);

  // Countertop and stove burner
  g.fillStyle = '#1f1627'; g.fillRect(0, CY + 140, E.W, E.H - (CY + 140));
  seg(g, [[0, CY + 140], [E.W, CY + 140]], 4, '#382545');
  // Stove burner rings and blue gas flame
  for (let i = -3; i <= 3; i++) {
    const fx = CX + i * 28, fh = 14 + Math.sin(t * 24 + i) * 6;
    circle(g, fx, CY + 140 - fh * 0.5, 9, '#38bdf8');
    circle(g, fx, CY + 140 - fh * 0.3, 5, '#bae6fd');
  }
  glow(g, CX, CY + 135, 120, '#0284c7', 0.45);

  // Full brass kettle
  kettle(g, CX, CY + 10, 2.2, t);

  // Blasting high-pressure steam plumes erupting from the spout
  const spX = CX + 160, spY = CY - 35;
  for (let i = 0; i < 14; i++) {
    const age = (t * 2.8 + i * 0.14) % 1.6;
    const px = spX + age * 680 + Math.sin(age * 8 + i) * 24;
    const py = spY - age * 160 + Math.cos(age * 6) * 20;
    const rad = 22 + age * 95;
    circle(g, px, py, rad, alpha('#ffffff', (1 - age / 1.6) * 0.45));
    glow(g, px, py, rad * 1.3, '#ffd9a0', 0.18);
  }
}});

// s004: "...but you feel nothing." — Giant Face Close-up with blurred kitchen
registerShot('s004', { draw(g, t, info) {
  // Blurred warm kitchen background
  blurLayer(g, 14, (g) => kitchen(g, t, { z: 1.5, x: -80, y: -40 }, { mood: 'dusk' }));
  veil(g, '#100b14', 0.4);

  const M = mood('dusk');
  const r = V(280, 310) * (1 + 0.03 * ease.inOut(t / info.dur));
  
  // Hero face smiling calmly, pupils tracking forward
  bigFace(g, E.W / 2, E.H * 0.56, r, {
    outfit: HERO,
    expr: 'smile',
    look: [0.1, -0.1],
    rimColor: M.rim,
    rimSide: -1,
    blink: (t % 3.0) > 2.85
  });
  FX.dust(g, t, { count: 30, color: '#ffd599', a: 0.35 });
}});

// s005: "A brutal skateboard wipeout." — Street action with sparks
registerShot('s005', { draw(g, t, info) {
  const p = ease.out(prog(t, 0, info.dur));
  const [sx, sy] = shake(t, 8 * (1 - p), 25);
  const cam = { z: 1.05, x: sx, y: sy };
  const { GY, CX, M } = street(g, t, cam, { mood: 'dusk' });

  layer(g, cam, 1, (g) => {
    // Sliding hero tumbling on asphalt
    const tumbleX = CX - 100 + p * 220;
    drawFigure(g, {
      x: tumbleX,
      y: GY,
      s: 1.35,
      facing: 1,
      outfit: HERO,
      pose: POSES.crouch,
      rot: 0.25 * (1 - p),
      expr: 'neutral',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 4 }
    });

    // Skateboard tumbling away with sparks
    const bx = CX + 80 + p * 340, by = GY - 8;
    seg(g, [[bx - 50, by - 12], [bx + 50, by + 12]], 10, '#c2410c');
    circle(g, bx - 35, by - 6, 7, '#1f2937');
    circle(g, bx + 35, by + 6, 7, '#1f2937');

    // Shower of sparks on asphalt
    for (let i = 0; i < 8; i++) {
      const spX = tumbleX + 30 + Math.random() * 80;
      const spY = GY - 4 + Math.random() * 12;
      circle(g, spX, spY, 2.5, '#ffe066');
      glow(g, spX, spY, 15, '#ff8800', 0.6);
    }
  });
  FX.dust(g, t, { count: 40, color: '#ffd599', a: 0.3 });
}});

// s006: "Snapped wood." — Macro insert: deck snapped in two
registerShot('s006', { draw(g, t, info) {
  const CX = E.W / 2, CY = E.H * 0.58;
  g.fillStyle = '#140f1a'; g.fillRect(0, 0, E.W, E.H);
  
  const p = ease.out(prog(t, 0, 0.4));
  // Snapped left half
  g.save(); g.translate(CX - 120 - p * 40, CY + p * 20); g.rotate(-0.35 * p);
  seg(g, [[-160, 0], [0, 0]], 32, '#c2410c');
  seg(g, [[-160, -12], [0, -12]], 8, '#ea580c');
  // Jagged splinter edges
  seg(g, [[0, -14], [25, -4]], 6, '#fde047');
  seg(g, [[0, 6], [18, 12]], 5, '#fde047');
  circle(g, -110, 24, 18, '#1e293b'); // wheel
  g.restore();

  // Snapped right half
  g.save(); g.translate(CX + 120 + p * 50, CY + p * 30); g.rotate(0.4 * p);
  seg(g, [[0, 0], [160, 0]], 32, '#c2410c');
  seg(g, [[0, -12], [160, -12]], 8, '#ea580c');
  circle(g, 110, 24, 18, '#1e293b'); // wheel
  g.restore();

  // Flying wood splinters
  for (let i = 0; i < 10; i++) {
    const fx = CX - 30 + (i * 24 - 120) * p + Math.sin(i * 5) * 20;
    const fy = CY - 40 - p * 120 + i * 18;
    seg(g, [[fx, fy], [fx + 12, fy - 8]], 3, '#fef08a');
  }
}});

// s007: "Pain? Not a whisper." — Jake shocked reaction, firmly grounded on sidewalk
registerShot('s007', { draw(g, t, info) {
  const cam = { z: 1.15, x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'dusk' });

  layer(g, cam, 1, (g) => {
    // Ground shadow beneath Jake
    circle(g, CX, GY - 2, 42, 'rgba(0,0,0,0.5)');

    // Jitter/shock tremor
    const jx = CX + (Math.random() - 0.5) * 4;
    const jy = GY + (Math.random() - 0.5) * 2;

    // Jake staring with hands on head in utter shock
    drawFigure(g, {
      x: jx,
      y: jy,
      s: 1.6,
      facing: -1,
      outfit: JAKE,
      pose: POSES.handsOnHead,
      expr: 'shocked',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 4.5 }
    });
  });

  // Shock exclamation ring pulse
  FX.rings(g, CX, GY - 300, t, { count: 3, r0: 40, r1: 220, speed: 1.8, color: '#ffcc88', a: 0.45 });
}});

// s008: "You stand... grinning." — Hero brushing off dust and grinning
registerShot('s008', { draw(g, t, info) {
  const cam = { z: 1.1 + 0.05 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'dusk' });

  layer(g, cam, 1, (g) => {
    // Hero pops up from crouch to confident stand
    const p = t > 1.2 ? POSES.relaxed : POSES.stand;
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.5,
      facing: 1,
      outfit: HERO,
      pose: breathe(p, t),
      expr: 'smile',
      rim: { color: M.rim, dir: [0.8, -0.5], w: 5 }
    });
  });
  FX.dust(g, t, { count: 35, color: '#ffd599', a: 0.35 });
}});
