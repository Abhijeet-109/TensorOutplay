// sets/kitchen.js — Dim apartment kitchen with gas stove and boiling kettle
import { E, V, mood, layer, backdrop, rr, seg, circle, glow, alpha, shade, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const kitchenGround = () => E.H * V(0.82, 0.7);

export function kitchen(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = kitchenGround(), CX = E.W / 2;
  const wall = shade(M.wall, -0.4), wallDark = shade(M.wall, -0.7);

  // Background wall with tiles and window
  layer(g, cam, 0.2, (g) => {
    backdrop(g, M.sky);
    g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(wall, 0.1), wall, wallDark]);
    g.fillRect(-E.W, -E.H, E.W * 3, E.H * 2);

    // Kitchen window
    FX.windowFrame(g, { x: CX + V(350, 200), y: GY - V(480, 650), w: 280, h: 320, cols: 2, rows: 2, frame: wallDark, bar: 8 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, ['#1a1528', '#0d0a14']);
      g.fillRect(x, y, w, h);
      FX.stars(g, { x, y, w, h, count: 15, seed: 4 });
      circle(g, x + 60, y + 60, 20, '#e8e0ff');
      glow(g, x + 60, y + 60, 80, '#c8b8ff', 0.4);
    });

    // Kitchen tile lines
    g.strokeStyle = alpha(wallDark, 0.5);
    g.lineWidth = 2;
    for (let y = GY - 400; y < GY; y += 45) {
      g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke();
    }
  });

  // Stove counter & burner
  layer(g, cam, 0.8, (g) => {
    const counterY = GY - 160;
    // Countertop
    g.fillStyle = '#18141e';
    g.fillRect(-E.W, counterY, E.W * 3, GY - counterY);
    g.fillStyle = '#322838';
    g.fillRect(-E.W, counterY, E.W * 3, 16);

    // Stove unit
    const sx = CX - 140, sy = counterY - 20, sw = 280, sh = 30;
    rr(g, sx, sy, sw, sh, 6); g.fillStyle = '#221c2a'; g.fill();

    // Gas flame under kettle
    const fx = CX, fy = sy;
    for (let i = -4; i <= 4; i++) {
      const flX = fx + i * 18, flH = 10 + Math.sin(t * 30 + i) * 4;
      g.fillStyle = '#3aa0ff';
      circle(g, flX, fy + 2, 4);
      g.fillStyle = '#ffb33a';
      circle(g, flX, fy - flH * 0.5, 3);
    }
    glow(g, fx, fy, 160, '#ff9933', 0.4 + Math.sin(t * 20) * 0.05);

    // Stove floor
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 400, [shade(M.floor, -0.2), shade(M.dark, -0.4)]);
    g.fillRect(-E.W, GY, E.W * 3, E.H);
  });

  return { GY, CX, M };
}

// Brass kettle drawing
export function kettle(g, x, y, s = 1, t = 0) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);

  // Kettle body (brass amber)
  g.fillStyle = '#b88628';
  g.beginPath();
  g.ellipse(0, 0, 52, 42, 0, 0, Math.PI * 2);
  g.fill();

  // Brass highlight
  g.fillStyle = 'rgba(255, 230, 160, 0.4)';
  g.beginPath();
  g.ellipse(-14, -10, 32, 22, -0.3, 0, Math.PI * 2);
  g.fill();

  // Spout
  seg(g, [[38, -10], [68, -32]], 14, '#a07420');
  seg(g, [[65, -34], [72, -30]], 8, '#785614');

  // Handle
  seg(g, [[-30, -32], [-20, -65], [20, -65], [30, -32]], 10, '#3a2e24');

  // Steam puffing from spout
  const sx = 72, sy = -32;
  for (let i = 0; i < 5; i++) {
    const age = (t * 2 + i * 0.3) % 1.5;
    const px = sx + age * 60 + Math.sin(age * 8) * 12;
    const py = sy - age * 80;
    const r = 8 + age * 24;
    circle(g, px, py, r, alpha('#ffffff', (1 - age / 1.5) * 0.35));
  }

  g.restore();
}
