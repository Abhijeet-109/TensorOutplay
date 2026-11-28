// sets/indoor.js — Indoor sets: Lab, Gym, Living Room, Bedroom, and Cafe
import { E, V, mood, layer, backdrop, rr, seg, circle, glow, alpha, shade, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const indoorGround = () => E.H * V(0.82, 0.7);

export function indoorRoom(g, t, cam, type = 'bedroom') {
  const mName = type === 'gym' ? 'midnight' : type === 'lab' ? 'interiorWarm' : 'dusk';
  const M = mood(mName), GY = indoorGround(), CX = E.W / 2;
  const wall = shade(M.wall, type === 'gym' ? -0.45 : -0.25);

  // Background Layer
  layer(g, cam, 0.25, (g) => {
    backdrop(g, M.sky);
    g.fillStyle = linGrad(g, 0, -E.H, 0, GY, [shade(wall, 0.15), wall, shade(wall, -0.45)]);
    g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H);

    if (type === 'bedroom' || type === 'livingRoom' || type === 'lab' || type === 'cafe') {
      // Large mullion window with city view
      const wx = CX + V(280, 160), wy = GY - V(480, 640), ww = V(420, 360), wh = V(380, 420);
      FX.windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 3, rows: 2, frame: '#181220', bar: 8 }, (g, x, y, w, h) => {
        g.fillStyle = linGrad(g, 0, y, 0, y + h, M.sky);
        g.fillRect(x, y, w, h);
        FX.skyline(g, { x, y: y + h, w, maxH: h * 0.55, color: '#161022', windowColor: alpha(M.practical, 0.75), seed: 8 });
        FX.stars(g, t, { area: [x, y, w, h * 0.5], count: 12, seed: 3 });
      });
    }

    if (type === 'gym') {
      // Concrete pillars & wall mirror
      for (const px of [CX - 480, CX - 80, CX + 320]) {
        g.fillStyle = '#1c1826';
        g.fillRect(px, 0, 80, GY);
      }
    }

    if (type === 'lab') {
      // Research notice board & digital screens
      const bx = CX - V(520, 320), by = GY - V(480, 600);
      rr(g, bx, by, 280, 140, 8); g.fillStyle = '#1b1728'; g.fill();
      FX.screen(g, { x: CX - 180, y: GY - 280, w: 120, h: 80, glowC: '#7fd0d6', a: 0.25 }, (g, x, y, w, h) => {
        g.strokeStyle = '#7fd0d6'; g.lineWidth = 2; g.beginPath();
        for (let i = 0; i < 18; i++) g.lineTo(x + 6 + i * 6, y + h / 2 - Math.sin(i * 0.8 + t * 4) * 12);
        g.stroke();
      });
    }
  });

  // Midground & Furniture Layer
  layer(g, cam, 0.75, (g) => {
    // Floor
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 450, [shade(M.floor, -0.15), shade(M.dark, -0.45)]);
    g.fillRect(-E.W, GY, E.W * 3, E.H);

    if (type === 'bedroom') {
      // Bed silhouette & warm bedside lamp
      const bx = CX - 400, by = GY - 110, bw = 290, bh = 110;
      rr(g, bx, by, bw, bh, 8); g.fillStyle = '#241b2c'; g.fill();
      rr(g, bx + 18, by - 26, 85, 26, 6); g.fillStyle = '#3c2f4a'; g.fill(); // pillow
      const lx = CX - 470, ly = GY - 170;
      seg(g, [[lx, ly], [lx, GY]], 6, '#181220');
      rr(g, lx - 24, ly - 36, 48, 36, 6); g.fillStyle = '#f5c07a'; g.fill();
      glow(g, lx, ly - 18, 180, '#ffbe6b', 0.5);
    } else if (type === 'cafe') {
      // Cafe table & dropped teacup
      rr(g, CX - 120, GY - 90, 240, 16, 4); g.fillStyle = '#2d2235'; g.fill();
      seg(g, [[CX, GY - 90], [CX, GY]], 12, '#211828');
    } else if (type === 'livingRoom') {
      // Cozy sofa & lamp
      const sx = CX - 380, sy = GY - 120;
      rr(g, sx, sy, 260, 120, 12); g.fillStyle = '#2a1f33'; g.fill();
      const lx = CX + 400, ly = GY - 200;
      FX.lampPost(g, lx, GY, 240, { color: '#1a1324', light: '#ffd59a', on: true });
    } else if (type === 'gym') {
      // Weight bench
      rr(g, CX - 180, GY - 45, 360, 30, 4); g.fillStyle = '#241e30'; g.fill();
      seg(g, [[CX - 120, GY - 45], [CX - 120, GY]], 10, '#161220');
      seg(g, [[CX + 120, GY - 45], [CX + 120, GY]], 10, '#161220');
    }
  });

  return { GY, CX, M };
}
