// shots/08_rescue_climax.js — Shots s038 - s043: Pinned child, Gauge redline, Giant face choice, Blistering grip, Heave, Collapse
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, shake, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { fireSet, burningBeam } from '../sets/fire.js';
import { street } from '../sets/street.js';
import { HERO, KID, KID2, FIREFIGHTER } from '../cast.js';

// s038: "A burning iron rafter pins a child. His eyes widen." — Pinned Child
registerShot('s038', { draw(g, t, info) {
  const cam = { z: 1.15, x: 0 };
  const { GY, CX } = fireSet(g, t, cam);

  layer(g, cam, 1, (g) => {
    // Pinned child on ground looking up in terror
    drawFigure(g, {
      x: CX - 60,
      y: GY,
      s: 1.15,
      facing: 1,
      outfit: KID,
      pose: POSES.crouch,
      expr: 'shocked',
      rim: { color: '#ff8800', dir: [0.8, -0.6], w: 5 }
    });

    // Second child crying next to him
    drawFigure(g, {
      x: CX - 160,
      y: GY,
      s: 1.1,
      facing: 1,
      outfit: KID2,
      pose: POSES.kneel,
      expr: 'cry',
      rim: { color: '#ff8800', dir: [0.8, -0.6], w: 4 }
    });

    // Massive burning iron beam resting across child legs
    burningBeam(g, CX - 30, GY - 30, -0.15, t);
  });
}});

// s039: "Can you lift it? Your wrist gauge flashes crimson... heart redlining." — Gauge Redline Macro (Expanded & Crisp)
registerShot('s039', { draw(g, t, info) {
  UI.blueprint(g, { grid: 45, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.5;

  // Strobe pulsing red alert
  const strobe = (t * 8) % 2 < 1;
  glow(g, CX, CY, 360, '#ef4444', strobe ? 0.6 : 0.2);

  // Outer circular smartwatch bezel (expanded to 230px so text fits comfortably)
  ring(g, CX, CY, 230, 9, '#7f1d1d');
  circle(g, CX, CY, 224, '#140505');

  // Redlining ECG Heart Waveform
  g.strokeStyle = '#ef4444'; g.lineWidth = 4.5; g.beginPath();
  for (let x = CX - 170; x <= CX + 170; x += 4) {
    const u = (x - (CX - 170)) / 340;
    const beat = (u * 6 - t * 5.5) % 1;
    let dy = 0;
    if (beat > 0.4 && beat < 0.45) dy = -55;
    else if (beat > 0.45 && beat < 0.5) dy = 40;
    g.lineTo(x, CY - 15 + dy);
  }
  g.stroke();

  // Top Telemetry Badges (spaced out cleanly inside bezel)
  rr(g, CX - 190, CY - 130, 180, 42, 10);
  g.fillStyle = 'rgba(239, 68, 68, 0.2)'; g.fill();
  text(g, 'HEART: 185 BPM', CX - 100, CY - 109, { size: 19, color: '#fca5a5', font: FONTS.ui, weight: 900, align: 'center' });

  rr(g, CX + 10, CY - 130, 180, 42, 10);
  g.fillStyle = 'rgba(239, 68, 68, 0.2)'; g.fill();
  text(g, 'TEMP: 98.4°C', CX + 100, CY - 109, { size: 19, color: '#fca5a5', font: FONTS.ui, weight: 900, align: 'center' });

  // Flashing Crimson Alert Banner (bottom)
  rr(g, CX - 160, CY + 75, 320, 52, 12);
  g.fillStyle = strobe ? '#ef4444' : '#7f1d1d'; g.fill();
  text(g, 'OVERLOAD: REDLINE', CX, CY + 101, { size: 21, color: '#ffffff', font: FONTS.ui, weight: 900, align: 'center' });
}});

// s040: "Lift the rafter... or save yourself?" — Giant Face Dilemma with Split Choice Pills
registerShot('s040', { draw(g, t, info) {
  blurLayer(g, 14, (g) => fireSet(g, t, { z: 1.5, x: 0 }));
  veil(g, '#1a0604', 0.45);

  const r = V(280, 310) * (1 + 0.02 * ease.inOut(t / info.dur));

  // Hero face illuminated by flickering orange fire, fierce determination
  bigFace(g, E.W / 2, E.H * 0.58, r, {
    outfit: HERO,
    expr: 'determined',
    look: [0, -0.15],
    rimColor: '#ffaa00',
    rimSide: 1
  });

  // Split Dilemma Callouts on voiceover beat
  // Left: "SAVE YOURSELF" appears at t >= 0.1s
  if (t >= 0.1) {
    const pLeft = ease.outBack(prog(t, 0.1, 0.6));
    g.save();
    g.translate(E.W * 0.2, E.H * 0.45);
    g.scale(pLeft, pLeft);
    rr(g, -150, -32, 300, 64, 16);
    g.fillStyle = 'rgba(239, 68, 68, 0.9)'; g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.stroke();
    text(g, 'SAVE YOURSELF', 0, 0, { size: 24, color: '#ffffff', font: FONTS.ui, weight: 900, align: 'center' });
    g.restore();
  }

  // Right: "LIFT THE RAFTER" appears at t >= 1.0s (narrative climax choice)
  if (t >= 1.0) {
    const pRight = ease.outBack(prog(t, 1.0, 1.5));
    g.save();
    g.translate(E.W * 0.8, E.H * 0.45);
    g.scale(pRight, pRight);
    rr(g, -160, -32, 320, 64, 16);
    g.fillStyle = 'rgba(234, 88, 12, 0.92)'; g.fill();
    g.strokeStyle = '#fef08a'; g.lineWidth = 3; g.stroke();
    glow(g, 0, 0, 40, '#f97316', 0.8);
    text(g, 'LIFT THE RAFTER', 0, 0, { size: 24, color: '#fef08a', font: FONTS.ui, weight: 900, align: 'center' });
    g.restore();
  }
}});

// s041: "You grip blistering metal. Tendons snap..." — Macro Blistering Grip
registerShot('s041', { draw(g, t, info) {
  const CX = E.W / 2, CY = E.H * 0.52;
  g.fillStyle = '#140604'; g.fillRect(0, 0, E.W, E.H);

  // Red-hot glowing iron beam
  rr(g, CX - 380, CY - 25, 760, 50, 6);
  g.fillStyle = '#b91c1c'; g.fill();
  g.fillStyle = '#f97316'; g.fillRect(CX - 360, CY - 18, 720, 10);
  glow(g, CX, CY, 160, '#ff6600', 0.8 + Math.sin(t * 15) * 0.15);

  // Hero hands clamped tightly around blistering metal
  for (const hx of [CX - 80, CX + 80]) {
    seg(g, [[hx, CY + 140], [hx, CY + 25]], 48, HERO.color); // arms
    circle(g, hx, CY - 10, 42, '#0e0b12'); // fists clamped
    // Sizzling smoke puffs from contact
    for (let i = 0; i < 4; i++) {
      const sx = hx + Math.sin(t * 12 + i) * 14;
      const sy = CY - 25 - ((t * 90 + i * 25) % 110);
      circle(g, sx, sy, 8 + i * 4, alpha('#ffffff', 0.4));
    }
  }
}});

// s042: "...but you heave until both kids scramble free." — Dynamic Heavy Rafter Lift & Kids Free
registerShot('s042', { draw(g, t, info) {
  const p = ease.out(prog(t, 0.1, 1.4));
  const [sx, sy] = shake(t, 14 * (1 - p * 0.7), 24);
  const cam = { z: 1.1, x: sx, y: sy };
  const { GY, CX } = fireSet(g, t, cam);

  layer(g, cam, 1, (g) => {
    // Floor contact shadow
    circle(g, CX, GY - 2, 45, 'rgba(0,0,0,0.5)');

    // Hero powerfully heaving beam upward
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.5,
      facing: 1,
      outfit: HERO,
      pose: POSES.cheer,
      expr: 'determined',
      rim: { color: '#ffaa00', dir: [0, -1], w: 6 }
    });

    // Beam visibly hoists from ground level up above Hero's head
    const liftY = lerp(GY - 80, GY - 330, p);
    burningBeam(g, CX, liftY, -0.04 * (1 - p), t);

    // Two kids scrambling away to the right to safety
    const kidRun = walkPose(t * 4 * Math.PI * 2, { run: true });
    drawFigure(g, {
      x: CX + 160 + p * 320,
      y: GY,
      s: 1.1,
      facing: 1,
      outfit: KID,
      pose: kidRun,
      expr: 'shocked',
      rim: { color: '#ffd59a', dir: [0.8, -0.6], w: 4 }
    });
    drawFigure(g, {
      x: CX + 240 + p * 300,
      y: GY,
      s: 1.05,
      facing: 1,
      outfit: KID2,
      pose: kidRun,
      expr: 'happy',
      rim: { color: '#ffd59a', dir: [0.8, -0.6], w: 4 }
    });
  });
}});

// s043: "You collapse outside." — Exhausted outside burning warehouse with Firefighter rushing over
registerShot('s043', { draw(g, t, info) {
  const cam = { z: 1.06 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'midnight' });

  // Burning warehouse background silhouette on the right
  layer(g, cam, 0.4, (g) => {
    rr(g, CX + 160, GY - 300, 380, 300, 8);
    g.fillStyle = '#1c0707'; g.fill();
    glow(g, CX + 340, GY - 180, 320, '#ff4500', 0.6);
  });

  // Parked Fire Engine on the left with emergency blue/red strobe flashers
  const isRed = (t * 10) % 2 < 1;
  const strobeColor = isRed ? '#ef4444' : '#3b82f6';
  glow(g, CX - 320, GY - 160, 400, strobeColor, 0.5);

  layer(g, cam, 0.7, (g) => {
    const trkX = CX - 360, trkY = GY;
    rr(g, trkX - 140, trkY - 140, 240, 130, 8);
    g.fillStyle = '#b91c1c'; g.fill();
    circle(g, trkX - 80, trkY - 8, 22, '#0f172a');
    circle(g, trkX + 60, trkY - 8, 22, '#0f172a');
  });

  layer(g, cam, 1, (g) => {
    // Floor contact shadows
    circle(g, CX, GY - 2, 45, 'rgba(0,0,0,0.5)');
    circle(g, CX - 140, GY - 2, 38, 'rgba(0,0,0,0.4)');

    // Hero collapsed on knees on the asphalt, exhausted
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: POSES.kneel,
      expr: 'sad',
      rim: { color: strobeColor, dir: [-0.8, -0.6], w: 5 }
    });

    // Firefighter rushing forward to catch / help Hero
    drawFigure(g, {
      x: CX - 140,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: FIREFIGHTER,
      pose: POSES.reach,
      expr: 'worried',
      rim: { color: '#ffaa00', dir: [0.8, -0.6], w: 4.5 }
    });
  });
  FX.fog(g, GY - 100, 180, '#38bdf8', 0.2);
}});
