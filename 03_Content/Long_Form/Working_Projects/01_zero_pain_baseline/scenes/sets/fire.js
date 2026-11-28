// sets/fire.js — Structural inferno, collapsing beams, roaring flames, and embers
import { E, V, layer, backdrop, rr, seg, circle, glow, alpha, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const fireGround = () => E.H * V(0.82, 0.7);

export function fireSet(g, t, cam = { z: 1, x: 0, y: 0 }, o = {}) {
  const GY = fireGround(), CX = E.W / 2;

  // Background raging fire and smoke
  layer(g, cam, 0.2, (g) => {
    backdrop(g, ['#1a0604', '#3d0c06', '#5e1a06']);

    // Silhouette of warehouse wall
    g.fillStyle = '#1c0a08';
    g.fillRect(-E.W, GY - 700, E.W * 3, 700);

    // Roaring flame pillars in the background
    for (let i = -6; i <= 6; i++) {
      const fx = CX + i * 160 + Math.sin(t * 6 + i) * 30;
      const fh = 350 + Math.sin(t * 12 + i * 2) * 90;
      g.fillStyle = alpha('#ff4500', 0.4);
      g.beginPath();
      g.ellipse(fx, GY - fh * 0.5, 90, fh * 0.5, 0, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = alpha('#ffaa00', 0.55);
      g.beginPath();
      g.ellipse(fx, GY - fh * 0.35, 50, fh * 0.35, 0, 0, Math.PI * 2);
      g.fill();
    }
  });

  // Falling burning embers & midground debris
  layer(g, cam, 0.6, (g) => {
    // Scorched industrial columns
    for (const cx of [CX - 450, CX + 450]) {
      g.fillStyle = '#150606';
      g.fillRect(cx, 0, 80, GY);
      // Glowing crack on column
      seg(g, [[cx + 40, GY - 300], [cx + 35, GY - 100]], 3, '#ff8800');
      glow(g, cx + 40, GY - 200, 60, '#ff6600', 0.3);
    }

    // Floating embers
    for (let i = 0; i < 35; i++) {
      const age = (t * 1.5 + i * 0.15) % 2.5;
      const ex = CX - 600 + (i * 47) % 1200 + Math.sin(age * 6 + i) * 30;
      const ey = GY - (age / 2.5) * 600;
      const r = 2.5 + (i % 3);
      circle(g, ex, ey, r, '#ffdd44');
      glow(g, ex, ey, 20, '#ff7700', 0.4);
    }
  });

  // Ground with fire reflection
  layer(g, cam, 0.9, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 400, ['#280c08', '#120404']);
    g.fillRect(-E.W, GY, E.W * 3, E.H);
    FX.pool(g, CX, GY + 25, 600, 45, '#ff6600', 0.35);
  });

  return { GY, CX };
}

// Draw the heavy burning iron ceiling girder
export function burningBeam(g, x, y, angle = 0.2, t = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);

  // Dark iron core
  rr(g, -350, -25, 700, 50, 6);
  g.fillStyle = '#1c0c0c';
  g.fill();

  // Red-hot glowing edge
  g.fillStyle = '#ff4400';
  g.fillRect(-340, -18, 680, 8);
  glow(g, 0, 0, 140, '#ff6600', 0.45 + Math.sin(t * 15) * 0.08);

  // Sparks at contact points
  for (let i = 0; i < 6; i++) {
    const spX = -200 + i * 80 + Math.sin(t * 30 + i) * 15;
    const spY = 22 + Math.cos(t * 25 + i) * 10;
    circle(g, spX, spY, 3, '#ffee88');
  }

  g.restore();
}
