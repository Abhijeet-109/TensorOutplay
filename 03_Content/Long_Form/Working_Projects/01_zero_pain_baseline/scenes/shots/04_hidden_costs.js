// shots/04_hidden_costs.js — Shots s016 - s020: Gym deadlift, Giant face no burn, Muscle fibers tearing, Broken glass, Red footprints
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { indoorRoom } from '../sets/indoor.js';
import { HERO } from '../cast.js';

// s016: "In the gym... you lift until iron bends." — Dynamic Barbell Deadlift
registerShot('s016', { draw(g, t, info) {
  const liftP = ease.inOut(prog(t, 0.4, 1.6));
  // Camera rumbles during the heavy pull
  const shakeY = (t > 0.4 && t < 1.6) ? Math.sin(t * 35) * 3.5 : 0;
  const cam = { z: 1.1 + 0.05 * ease.inOut(t / info.dur), y: shakeY, x: 0 };
  const { GY, CX, M } = indoorRoom(g, t, cam, 'gym');

  layer(g, cam, 1, (g) => {
    // Floor contact shadow
    circle(g, CX, GY - 2, 44, 'rgba(0,0,0,0.5)');

    // Animated Barbell height: from floor (GY - 45) to lockout (GY - 150)
    const barY = lerp(GY - 45, GY - 150, liftP);
    // Dynamic bend: max bend occurs midway through the pull
    const bendAmount = Math.sin(liftP * Math.PI) * 22 + 6;

    // Hero pose transitions from crouched grip to standing lockout
    const heroPose = liftP > 0.65 ? POSES.stand : POSES.ready;
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: breathe(heroPose, t),
      expr: 'determined',
      rim: { color: M.rim, dir: [0, -1], w: 5 }
    });

    // Heavy iron barbell with animated bend
    g.strokeStyle = '#94a3b8'; g.lineWidth = 9;
    g.beginPath();
    g.moveTo(CX - 280, barY + bendAmount);
    g.quadraticCurveTo(CX, barY - bendAmount * 0.8, CX + 280, barY + bendAmount);
    g.stroke();

    // Heavy black weight plates on each end with vibration jitter during pull
    const plateJitter = (t > 0.4 && t < 1.6) ? (Math.random() - 0.5) * 3 : 0;
    for (const side of [-1, 1]) {
      const px = CX + side * 280;
      for (let i = 0; i < 4; i++) {
        rr(g, px + side * (i * 15) - 6, barY + bendAmount - 60 + plateJitter, 13, 140, 4);
        g.fillStyle = '#0f172a'; g.fill();
        g.strokeStyle = '#475569'; g.lineWidth = 2.5; g.stroke();
      }
    }
  });
  FX.dust(g, t, { count: 30, color: '#94a3b8', a: 0.25 });
}});

// s017: "Zero muscle burn." — Giant Face Close-up with blurred gym
registerShot('s017', { draw(g, t, info) {
  blurLayer(g, 14, (g) => indoorRoom(g, t, { z: 1.5, x: 0 }, 'gym'));
  veil(g, '#0c0a14', 0.45);

  const M = mood('midnight');
  const r = V(280, 310) * (1 + 0.02 * ease.inOut(t / info.dur));

  // Hero completely serene, no grimace, no sweat
  bigFace(g, E.W / 2, E.H * 0.58, r, {
    outfit: HERO,
    expr: 'smile',
    look: [0, -0.1],
    rimColor: '#60a5fa',
    rimSide: 1
  });

  // Sharp, clean telemetry badge
  rr(g, E.W - 380, E.H * 0.24, 320, 52, 14);
  g.fillStyle = 'rgba(15, 23, 42, 0.88)'; g.fill();
  g.strokeStyle = '#38bdf8'; g.lineWidth = 2; g.stroke();
  text(g, 'LACTIC ACID: 0.0 ppm', E.W - 220, E.H * 0.24 + 26, { size: 21, color: '#38bdf8', font: FONTS.ui, weight: 900, align: 'center' });
}});

// s018: "But your fibers? They tear in silence." — Anatomical Muscle Fiber Tearing Diagram
registerShot('s018', { draw(g, t, info) {
  UI.blueprint(g, { grid: 50, a: 0.08 });
  const CX = E.W / 2, CY = E.H * 0.46;
  const p = ease.out(prog(t, 0.3, 1.8));

  // Top Title Banner
  rr(g, CX - 260, CY - 180, 520, 54, 14);
  g.fillStyle = 'rgba(15, 23, 42, 0.9)'; g.fill();
  g.strokeStyle = '#ef4444'; g.lineWidth = 2; g.stroke();
  text(g, 'MUSCLE FASCICLE INTEGRITY', CX, CY - 153, { size: 24, color: '#f87171', font: FONTS.ui, weight: 900, align: 'center' });

  // Organic striated muscle fiber bundles
  for (let i = 0; i < 6; i++) {
    const fy = CY - 70 + i * 36;
    const isTorn = i === 2 || i === 3 || (i === 1 && p > 0.6);

    if (isTorn) {
      // Snapped fiber with jagged frayed gap
      const gap = 35 + p * 75;
      // Left frayed segment
      g.strokeStyle = '#f87171'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(CX - 260, fy);
      g.quadraticCurveTo(CX - 150, fy + Math.sin(i) * 8, CX - gap, fy - 6);
      g.stroke();

      // Right frayed segment
      g.beginPath();
      g.moveTo(CX + gap, fy + 6);
      g.quadraticCurveTo(CX + 150, fy - Math.sin(i) * 8, CX + 260, fy);
      g.stroke();

      // Rupture spark particles
      for (let s = 0; s < 3; s++) {
        const spkX = CX + (s - 1) * 20 + Math.sin(t * 20 + s) * 12;
        const spkY = fy + Math.cos(t * 18 + s) * 10;
        circle(g, spkX, spkY, 3, '#fef08a');
        glow(g, spkX, spkY, 15, '#ef4444', 0.8);
      }
    } else {
      // Intact healthy bundle with organic curve
      g.strokeStyle = '#38bdf8'; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(CX - 260, fy);
      g.quadraticCurveTo(CX, fy + Math.sin(t * 6 + i) * 5, CX + 260, fy);
      g.stroke();
    }
  }

  // Bottom Warning Status Pill (clean, separate, zero overlap)
  rr(g, CX - 240, CY + 140, 480, 56, 16);
  g.fillStyle = p > 0.5 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(15, 23, 42, 0.85)'; g.fill();
  g.strokeStyle = p > 0.5 ? '#ef4444' : '#38bdf8'; g.lineWidth = 2.5; g.stroke();
  text(g, p > 0.5 ? 'STATUS: CRITICAL MICRO-TEARS (SILENT)' : 'STATUS: MONITORING LOAD...', CX, CY + 168, {
    size: 20,
    color: p > 0.5 ? '#fca5a5' : '#7dd3fc',
    font: FONTS.ui,
    weight: 900,
    align: 'center'
  });
}});

// s019: "You step on broken glass." — Macro insert: bare foot on glass shards
registerShot('s019', { draw(g, t, info) {
  const CX = E.W / 2, CY = E.H * 0.55;
  g.fillStyle = '#0f0c16'; g.fillRect(0, 0, E.W, E.H);

  const p = ease.out(prog(t, 0, 0.5));
  // Sharp glistening triangular glass shards on floor
  const shards = [[-120, 40], [-60, 20], [0, 45], [70, 25], [140, 50], [40, 60], [-40, 70]];
  for (const [gx, gy] of shards) {
    g.fillStyle = 'rgba(200, 230, 255, 0.4)';
    g.beginPath();
    g.moveTo(CX + gx, CY + gy - 20);
    g.lineTo(CX + gx + 25, CY + gy + 15);
    g.lineTo(CX + gx - 25, CY + gy + 15);
    g.closePath();
    g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.stroke();
    glow(g, CX + gx, CY + gy, 15, '#93c5fd', 0.5);
  }

  // Bare foot descending directly onto the shards with rim light
  const footY = CY + 20 - (1 - p) * 80;
  // Subtle warm rim light behind foot
  g.save();
  g.translate(-4, -4);
  seg(g, [[CX + 60, footY - 140], [CX, footY - 20]], 40, '#ffd59a');
  seg(g, [[CX, footY - 20], [CX - 80, footY + 10]], 42, '#ffd59a');
  circle(g, CX - 85, footY + 10, 19, '#ffd59a');
  g.restore();

  // Dark ink leg and foot sole
  seg(g, [[CX + 60, footY - 140], [CX, footY - 20]], 36, '#0e0b12'); // lower leg
  seg(g, [[CX, footY - 20], [CX - 80, footY + 10]], 38, '#0e0b12');  // foot sole pressing flat
  circle(g, CX - 85, footY + 10, 16, '#0e0b12');
}});

// s020: "Red footprints appear... without warning." — Tracking floor footprints
registerShot('s020', { draw(g, t, info) {
  const CX = E.W / 2, GY = E.H * 0.65;
  g.fillStyle = '#140f1c'; g.fillRect(0, 0, E.W, E.H);
  
  // Wooden / concrete floor lines
  g.strokeStyle = 'rgba(255, 255, 255, 0.06)'; g.lineWidth = 2;
  for (let y = GY - 100; y < E.H; y += 45) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke();
  }

  // Hero walking calmly forward
  const p = (t / info.dur);
  const heroX = CX - 100 + p * 350;
  const walk = walkPose(t * 2.2 * Math.PI * 2, { stride: 32 });
  drawFigure(g, {
    x: heroX,
    y: GY,
    s: 1.45,
    facing: 1,
    outfit: HERO,
    pose: walk,
    expr: 'neutral',
    rim: { color: '#ffd59a', dir: [0.8, -0.6], w: 4 }
  });

  // Trail of crimson bloody footprints left behind
  for (let i = 0; i < 6; i++) {
    const fX = CX - 220 + i * 75;
    if (fX < heroX - 40) {
      g.fillStyle = 'rgba(220, 38, 38, 0.75)';
      g.beginPath();
      g.ellipse(fX, GY + 10 + (i % 2) * 14, 18, 9, 0.1, 0, Math.PI * 2);
      g.fill();
      glow(g, fX, GY + 10, 20, '#dc2626', 0.4);
    }
  }
}});
