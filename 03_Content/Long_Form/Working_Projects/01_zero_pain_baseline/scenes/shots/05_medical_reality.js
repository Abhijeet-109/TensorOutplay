// shots/05_medical_reality.js — Shots s021 - s028: Pain shield, Doctor lab, Joint wear, X-ray run, Appendix, Bedroom
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { indoorRoom } from '../sets/indoor.js';
import { HERO, DOC } from '../cast.js';

// s021: "Pain is not your enemy. It is your shield." — Blueprint Shield
registerShot('s021', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.52;
  const p = ease.out(prog(t, 0.2, 1.6));

  // Top Title Card
  rr(g, CX - 280, CY - 200, 560, 54, 14);
  g.fillStyle = 'rgba(15, 23, 42, 0.9)'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 2; g.stroke();
  text(g, 'PAIN = BIOLOGICAL SHIELD', CX, CY - 173, { size: 24, color: '#f0f9ff', font: FONTS.ui, weight: 900, align: 'center' });

  // Stick figure in center
  UI.lineFigure(g, { x: CX, y: CY + 140, s: 1.35, pose: POSES.stand, color: '#e2e8f0' });

  // Pulsing energy shield sphere around figure
  const r = 180;
  ring(g, CX, CY, r, 4, alpha('#38bdf8', 0.6 + Math.sin(t * 6) * 0.25));
  glow(g, CX, CY, r * 1.3, '#0284c7', 0.45 * p);

  // Incoming hazard arrows deflected on outer shield
  for (const a of [-0.6, 0, 0.6]) {
    const ax = CX - 300, ay = CY + Math.sin(a) * 140;
    seg(g, [[ax, ay], [CX - r - 10, ay]], 3, '#ef4444');
    circle(g, CX - r - 10, ay, 6, '#f87171');
    glow(g, CX - r - 10, ay, 18, '#ef4444', 0.7);
  }

  // Dedicated bottom defense badge
  rr(g, CX - 200, CY + 195, 400, 48, 12);
  g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 2; g.stroke();
  text(g, 'DEFENSIVE ALARM: ACTIVE', CX, CY + 219, { size: 19, color: '#38bdf8', font: FONTS.ui, weight: 900, align: 'center' });
}});

// s022: "Without nociceptors... who protects you?" — Lab Doctor & Hero
registerShot('s022', { draw(g, t, info) {
  const cam = { z: 1.06 + 0.04 * ease.inOut(t / info.dur), x: -20 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'lab');

  layer(g, cam, 1, (g) => {
    // Floor contact shadows
    circle(g, CX - 160, GY - 2, 40, 'rgba(0,0,0,0.4)');
    circle(g, CX + 160, GY - 2, 40, 'rgba(0,0,0,0.4)');

    // Glowing X-ray lightbox on the back wall
    rr(g, CX - 40, GY - 300, 180, 130, 8);
    g.fillStyle = '#0f172a'; g.fill();
    g.strokeStyle = '#38bdf8'; g.lineWidth = 2.5; g.stroke();
    // Spine X-ray schematic inside box
    for (let i = 0; i < 5; i++) {
      rr(g, CX + 25, GY - 280 + i * 20, 50, 14, 3);
      g.fillStyle = 'rgba(255, 255, 255, 0.7)'; g.fill();
    }
    glow(g, CX + 50, GY - 235, 90, '#38bdf8', 0.35);

    // Doctor with animated pointer gesture
    const docPose = { ...POSES.point, hF: [55, -150 + Math.sin(t * 5) * 8] };
    drawFigure(g, {
      x: CX - 160,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: DOC,
      pose: breathe(docPose, t),
      expr: 'thinking',
      rim: { color: M.rim, dir: [-0.8, -0.6], w: 4 }
    });

    // Hero listening thoughtfully
    drawFigure(g, {
      x: CX + 160,
      y: GY,
      s: 1.45,
      facing: -1,
      outfit: HERO,
      pose: breathe(POSES.think, t),
      expr: 'worried',
      rim: { color: M.rim, dir: [0.8, -0.6], w: 4 }
    });
  });
  FX.dust(g, t, { count: 35, color: '#ffd599', a: 0.3 });
}});

// s023: "Your knees grind down." — Blueprint Joint Wear
registerShot('s023', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.48;

  // Header Card
  rr(g, CX - 260, CY - 190, 520, 52, 14);
  g.fillStyle = 'rgba(15, 23, 42, 0.9)'; g.fill();
  g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.stroke();
  text(g, 'JOINT DEGRADATION ANALYSIS', CX, CY - 164, { size: 24, color: '#f87171', font: FONTS.ui, weight: 900, align: 'center' });

  // Knee bone femur & tibia schematic
  seg(g, [[CX, CY - 110], [CX, CY - 15]], 48, '#e2e8f0'); // femur
  circle(g, CX - 20, CY - 15, 24, '#e2e8f0'); circle(g, CX + 20, CY - 15, 24, '#e2e8f0');

  seg(g, [[CX, CY + 35], [CX, CY + 130]], 44, '#e2e8f0');  // tibia
  circle(g, CX - 18, CY + 35, 22, '#e2e8f0'); circle(g, CX + 18, CY + 35, 22, '#e2e8f0');

  // Ground-down cartilage wear zone (flashing red)
  rr(g, CX - 35, CY - 2, 70, 16, 4);
  g.fillStyle = '#ef4444'; g.fill();
  glow(g, CX, CY + 6, 45, '#dc2626', 0.8 + Math.sin(t * 12) * 0.2);

  // Bottom Warning Status Card
  rr(g, CX - 220, CY + 160, 440, 54, 14);
  g.fillStyle = 'rgba(239, 68, 68, 0.2)'; g.fill();
  g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.stroke();
  text(g, 'CARTILAGE LOSS: 85% (SEVERE)', CX, CY + 187, { size: 20, color: '#fca5a5', font: FONTS.ui, weight: 900, align: 'center' });
}});

// s024: "Charcot joints... microfractures chewing bone while you run." — Track X-ray Run
registerShot('s024', { draw(g, t, info) {
  const cam = { z: 1.08, x: -35 * t };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'gym');

  layer(g, cam, 1, (g) => {
    const run = walkPose(t * 3.2 * Math.PI * 2, { run: true, stride: 46 });
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: run,
      expr: 'neutral',
      rim: { color: '#ffd59a', dir: [0.8, -0.6], w: 4 }
    });

    // Skeletal X-ray micro-fracture flashing lines along running leg
    const fx = CX + 15 + Math.sin(t * 20) * 8, fy = GY - 65;
    seg(g, [[fx - 15, fy - 25], [fx + 10, fy + 15]], 4, '#ef4444');
    seg(g, [[fx - 8, fy + 5], [fx + 18, fy + 35]], 3, '#f87171');
    glow(g, fx, fy, 35, '#ef4444', 0.7);
  });
  FX.dust(g, t, { count: 35, color: '#ffd599', a: 0.3 });
}});

// s025: "Scary, right?" — Giant Face Close-up Terrified / Scared
registerShot('s025', { draw(g, t, info) {
  blurLayer(g, 14, (g) => indoorRoom(g, t, { z: 1.5, x: 0 }, 'lab'));
  veil(g, '#100b14', 0.45);

  const M = mood('dusk');
  const r = V(280, 310) * (1 + 0.02 * ease.inOut(t / info.dur));

  // Hero terrified / scared expression (dilated pupils, trembling brow, dread)
  bigFace(g, E.W / 2, E.H * 0.58, r, {
    outfit: HERO,
    expr: 'scared',
    look: [-0.15 + (Math.random() - 0.5) * 0.05, 0.15],
    rimColor: '#f87171',
    rimSide: -1
  });
}});

// s026: "Inside... an appendix swells." — Internal Medical Graphic (Clean & High-Contrast)
registerShot('s026', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.48;
  const p = ease.out(prog(t, 0.2, 1.5));

  // Top Title Card
  rr(g, CX - 240, CY - 180, 480, 52, 14);
  g.fillStyle = 'rgba(15, 23, 42, 0.9)'; g.fill();
  g.strokeStyle = '#f59e0b'; g.lineWidth = 2; g.stroke();
  text(g, 'INTERNAL INFLAMMATION', CX, CY - 154, { size: 24, color: '#fbbf24', font: FONTS.ui, weight: 900, align: 'center' });

  // Torso wireframe
  rr(g, CX - 130, CY - 85, 260, 210, 24);
  g.strokeStyle = 'rgba(255, 255, 255, 0.35)'; g.lineWidth = 2.5; g.stroke();

  // Swelling appendix organ on lower right
  const apX = CX + 55, apY = CY + 45, apR = 24 + p * 20;
  circle(g, apX, apY, apR, '#ea580c');
  glow(g, apX, apY, apR * 1.8, '#f97316', 0.7 + Math.sin(t * 10) * 0.25);
  ring(g, apX, apY, apR + 10, 3, '#fde047');

  // Bottom Warning Status Card (no overlap)
  rr(g, CX - 220, CY + 155, 440, 52, 14);
  g.fillStyle = p > 0.6 ? 'rgba(234, 88, 12, 0.25)' : 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = p > 0.6 ? '#ea580c' : '#f59e0b'; g.lineWidth = 2; g.stroke();
  text(g, p > 0.6 ? 'PRESSURE: HIGH (RUPTURE RISK)' : 'PRESSURE: ELEVATING (SILENT)', CX, CY + 181, {
    size: 19,
    color: p > 0.6 ? '#fdba74' : '#fef08a',
    font: FONTS.ui,
    weight: 900,
    align: 'center'
  });
}});

// s027: "No fever ache. No warning stab." — Comparison HUD (Clean Stacked Layout)
registerShot('s027', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.48;

  // Title Card
  rr(g, CX - 260, CY - 180, 520, 52, 14);
  g.fillStyle = 'rgba(15, 23, 42, 0.9)'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 2; g.stroke();
  text(g, 'SYMPTOM DETECTION COMPARISON', CX, CY - 154, { size: 22, color: '#f0f9ff', font: FONTS.ui, weight: 900, align: 'center' });

  // Stacked Comparison Bars (Label ABOVE bar, metric to the RIGHT)
  const rows = [
    { label: 'NORMAL PHYSIOLOGY (PAIN ALARM)', v: 0.95, color: '#ef4444', valStr: '95% (ALERT)' },
    { label: 'YOUR SILENT BIOLOGY (NO PAIN)', v: 0.02, color: '#38bdf8', valStr: '0% (SILENT)' }
  ];

  rows.forEach((r, idx) => {
    const py = CY - 60 + idx * 105;
    const p = ease.out(prog(t, 0.3 + idx * 0.3, 1.3 + idx * 0.3));

    // Label ABOVE the bar
    text(g, r.label, CX - 260, py, { size: 18, color: '#cbd5e1', font: FONTS.ui, weight: 900, align: 'left' });

    // Bar background
    const barW = 420, barH = 22;
    rr(g, CX - 260, py + 14, barW, barH, 11);
    g.fillStyle = 'rgba(255, 255, 255, 0.1)'; g.fill();

    // Bar fill
    rr(g, CX - 260, py + 14, Math.max(22, barW * r.v * p), barH, 11);
    g.fillStyle = r.color; g.fill();
    glow(g, CX - 260 + barW * r.v * p, py + 25, 20, r.color, 0.5);

    // Percentage value to the RIGHT of the bar
    text(g, r.valStr, CX + 185, py + 25, { size: 20, color: r.color, font: FONTS.ui, weight: 900, align: 'left' });
  });
}});

// s028: "How would you know?" — Dark bedroom
registerShot('s028', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'bedroom');

  layer(g, cam, 1, (g) => {
    // Hero lying resting on bed in dark room
    drawFigure(g, {
      x: CX - 260,
      y: GY - 90,
      s: 1.35,
      facing: 1,
      outfit: HERO,
      pose: POSES.lie,
      expr: 'sleepy',
      rim: { color: '#ffbe6b', dir: [-0.8, -0.6], w: 4 }
    });
  });
  FX.dust(g, t, { count: 25, color: '#ffd599', a: 0.25 });
}});
