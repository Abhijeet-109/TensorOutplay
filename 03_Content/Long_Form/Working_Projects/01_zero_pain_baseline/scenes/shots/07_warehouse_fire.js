// shots/07_warehouse_fire.js — Shots s033 - s037: Sirens wail, Warehouse ablaze, Trapped children, Firefighter perimeter, Walking into fire
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, seg, circle, ring, rr, glow, alpha, shade, lerp, text, FONTS } from '/engine/core.js';
import { drawFigure, POSES, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { street } from '../sets/street.js';
import { fireSet } from '../sets/fire.js';
import { HERO, KID, KID2, FIREFIGHTER } from '../cast.js';

// s033: "Then... sirens wail." — Emergency Scene with Fire Engine on Night Street
registerShot('s033', { draw(g, t, info) {
  const cam = { z: 1.08 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'midnight' });

  // Alternating red and blue emergency strobe flashes
  const isRed = (t * 10) % 2 < 1;
  const strobeColor = isRed ? '#ef4444' : '#3b82f6';
  glow(g, CX - 240, GY - 180, 500, strobeColor, 0.55);

  layer(g, cam, 0.7, (g) => {
    // Parked Red Fire Engine in the background
    const trkX = CX - 380, trkY = GY;
    // Truck body
    rr(g, trkX - 160, trkY - 140, 280, 130, 8);
    g.fillStyle = '#b91c1c'; g.fill();
    g.strokeStyle = '#991b1b'; g.lineWidth = 3; g.stroke();
    // Windshield & cab window
    rr(g, trkX + 40, trkY - 130, 70, 50, 4);
    g.fillStyle = 'rgba(255, 255, 255, 0.3)'; g.fill();
    // Chrome bumper & wheels
    rr(g, trkX + 115, trkY - 40, 15, 30, 2);
    g.fillStyle = '#cbd5e1'; g.fill();
    circle(g, trkX - 90, trkY - 8, 22, '#0f172a'); circle(g, trkX - 90, trkY - 8, 10, '#94a3b8');
    circle(g, trkX + 70, trkY - 8, 22, '#0f172a'); circle(g, trkX + 70, trkY - 8, 10, '#94a3b8');
    // Ladder on roof rack
    seg(g, [[trkX - 140, trkY - 150], [trkX + 100, trkY - 150]], 5, '#cbd5e1');
    seg(g, [[trkX - 140, trkY - 160], [trkX + 100, trkY - 160]], 5, '#cbd5e1');
    for (let r = 0; r < 7; r++) seg(g, [[trkX - 120 + r * 32, trkY - 165], [trkX - 120 + r * 32, trkY - 145]], 3, '#94a3b8');
    // Flashing Lightbar on roof
    rr(g, trkX + 45, trkY - 152, 40, 14, 4);
    g.fillStyle = strobeColor; g.fill();
    glow(g, trkX + 65, trkY - 145, 45, strobeColor, 0.9);
  });

  layer(g, cam, 1, (g) => {
    // Contact shadow
    circle(g, CX + 140, GY - 2, 40, 'rgba(0,0,0,0.5)');
    // Hero standing alert, turning toward sirens
    drawFigure(g, {
      x: CX + 140,
      y: GY,
      s: 1.45,
      facing: -1,
      outfit: HERO,
      pose: POSES.ready,
      expr: 'surprised',
      rim: { color: strobeColor, dir: [-0.8, -0.6], w: 5 }
    });
  });
}});

// s034: "An old warehouse collapses in flames." — Industrial Warehouse Exterior Blaze
registerShot('s034', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.05 * ease.inOut(t / info.dur), x: 0 };
  const GY = E.H * 0.82, CX = E.W / 2;

  // Background sky drenched in orange inferno
  g.fillStyle = '#1c0707'; g.fillRect(0, 0, E.W, E.H);
  glow(g, CX, GY - 260, 680, '#ff4500', 0.6);

  // Industrial Saw-tooth Warehouse Silhouette
  const bW = 860, bH = 380, bX = CX - bW / 2, bY = GY - bH;
  // Wall base
  g.fillStyle = '#180a0a';
  g.beginPath();
  g.moveTo(bX, GY);
  g.lineTo(bX, bY + 100);
  // Saw-tooth roof peaks
  g.lineTo(bX + 220, bY);
  g.lineTo(bX + 220, bY + 80);
  g.lineTo(bX + 540, bY);
  g.lineTo(bX + 540, bY + 80);
  g.lineTo(bX + bW, bY + 20);
  g.lineTo(bX + bW, GY);
  g.closePath();
  g.fill();

  // Corrugated vertical wall ribs
  for (let x = bX + 30; x < bX + bW - 20; x += 35) {
    seg(g, [[x, bY + 120], [x, GY - 10]], 2, 'rgba(255, 69, 0, 0.15)');
  }

  // Industrial loading dock roll-up shutter bay
  rr(g, CX - 140, GY - 150, 280, 150, 4);
  g.fillStyle = '#0a0404'; g.fill();
  g.strokeStyle = '#38120d'; g.lineWidth = 3; g.stroke();
  for (let r = 0; r < 7; r++) seg(g, [[CX - 135, GY - 130 + r * 20], [CX + 135, GY - 130 + r * 20]], 2, '#4d1912');

  // Upper factory multipane windows glowing with fire
  for (let w = 0; w < 3; w++) {
    const wx = bX + 80 + w * 260, wy = bY + 70;
    rr(g, wx, wy, 120, 60, 4);
    g.fillStyle = 'rgba(255, 170, 0, 0.85)'; g.fill();
    glow(g, wx + 60, wy + 30, 70, '#ff5500', 0.7);
    // Window mullions
    seg(g, [[wx + 60, wy], [wx + 60, wy + 60]], 2, '#180a0a');
    seg(g, [[wx, wy + 30], [wx + 120, wy + 30]], 2, '#180a0a');
  }

  // Blazing fire erupting through roof gaps
  for (let i = -4; i <= 4; i++) {
    const fx = CX + i * 85 + Math.sin(t * 8 + i) * 18;
    const fh = 190 + Math.sin(t * 14 + i * 3) * 70;
    circle(g, fx, bY + 20 - fh * 0.4, 45, 'rgba(255, 69, 0, 0.7)');
    circle(g, fx, bY + 20 - fh * 0.6, 28, 'rgba(255, 180, 0, 0.85)');
    glow(g, fx, bY + 20, 110, '#ff6600', 0.5);
  }

  // Rising embers and smoke clouds
  for (let i = 0; i < 9; i++) {
    const age = (t * 1.6 + i * 0.22) % 2.0;
    const sx = CX - 220 + i * 55 + Math.sin(age * 5) * 35;
    const sy = bY - age * 320;
    circle(g, sx, sy, 35 + age * 55, 'rgba(25, 8, 8, 0.6)');
  }
}});

// s035: "Two children remain trapped inside." — Interior Fire with Trapped Kids
registerShot('s035', { draw(g, t, info) {
  const cam = { z: 1.15, x: 0 };
  const { GY, CX } = fireSet(g, t, cam);

  layer(g, cam, 1, (g) => {
    // Two small child figures (72% scale) huddled together in terror
    drawFigure(g, {
      x: CX - 60,
      y: GY,
      s: 1.1,
      facing: 1,
      outfit: KID,
      pose: POSES.crouch,
      expr: 'scared',
      rim: { color: '#ffaa00', dir: [-0.8, -0.6], w: 4 }
    });

    drawFigure(g, {
      x: CX + 60,
      y: GY,
      s: 1.1,
      facing: -1,
      outfit: KID2,
      pose: POSES.crouch,
      expr: 'cry',
      rim: { color: '#ffaa00', dir: [0.8, -0.6], w: 4 }
    });
  });
}});

// s036: "Firefighters pull back from lethal heat. You?" — Fire Perimeter with Fire Engine & Warehouse
registerShot('s036', { draw(g, t, info) {
  const cam = { z: 1.05 + 0.04 * ease.inOut(t / info.dur), x: 0 };
  const { GY, CX, M } = street(g, t, cam, { mood: 'midnight' });

  // Burning warehouse background silhouette on the right
  layer(g, cam, 0.4, (g) => {
    rr(g, CX + 180, GY - 300, 380, 300, 8);
    g.fillStyle = '#1c0707'; g.fill();
    glow(g, CX + 360, GY - 180, 300, '#ff4500', 0.6);
    for (let f = 0; f < 4; f++) {
      circle(g, CX + 240 + f * 50, GY - 310, 25, 'rgba(255, 69, 0, 0.7)');
    }
  });

  // Parked Fire Engine on the left
  layer(g, cam, 0.7, (g) => {
    const trkX = CX - 360, trkY = GY;
    rr(g, trkX - 140, trkY - 140, 240, 130, 8);
    g.fillStyle = '#b91c1c'; g.fill();
    // Headlights casting beam across street
    const hlY = trkY - 45;
    circle(g, trkX + 105, hlY, 14, '#fef08a');
    glow(g, trkX + 150, hlY, 90, '#fef08a', 0.7);
  });

  layer(g, cam, 1, (g) => {
    // Floor contact shadows
    circle(g, CX - 130, GY - 2, 40, 'rgba(0,0,0,0.5)');
    circle(g, CX + 130, GY - 2, 40, 'rgba(0,0,0,0.5)');

    // Firefighter pulling back in hesitation, arm warning Hero
    drawFigure(g, {
      x: CX - 130,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: FIREFIGHTER,
      pose: POSES.reach,
      expr: 'worried',
      rim: { color: '#ff8800', dir: [-0.8, -0.6], w: 4 }
    });

    // Hero stepping past perimeter directly toward danger
    drawFigure(g, {
      x: CX + 130,
      y: GY,
      s: 1.45,
      facing: 1,
      outfit: HERO,
      pose: POSES.ready,
      expr: 'determined',
      rim: { color: '#ffaa00', dir: [0.8, -0.6], w: 5.5 }
    });
  });
}});

// s037: "You push forward... walking straight into fire." — Hero Tracking Confidently Into Flames
registerShot('s037', { draw(g, t, info) {
  const cam = { z: 1.12, x: 25 * t };
  const { GY, CX } = fireSet(g, t, cam);

  layer(g, cam, 1, (g) => {
    // Contact shadow
    circle(g, CX, GY - 2, 42, 'rgba(0,0,0,0.5)');

    // Hero walking steadily and confidently through flame wall
    const walk = walkPose(t * 2.2 * Math.PI * 2, { stride: 34 });
    drawFigure(g, {
      x: CX,
      y: GY,
      s: 1.5,
      facing: 1,
      outfit: HERO,
      pose: walk,
      expr: 'determined',
      rim: { color: '#ffaa00', dir: [0.8, -0.5], w: 6 }
    });
  });

  // Embers & heat sparks swirling
  for (let i = 0; i < 28; i++) {
    const ex = CX - 300 + (i * 35 + t * 90) % 600;
    const ey = GY - 50 - ((t * 140 + i * 25) % 350);
    circle(g, ex, ey, 2.5, '#ffee66');
    glow(g, ex, ey, 15, '#ff6600', 0.5);
  }
}});
