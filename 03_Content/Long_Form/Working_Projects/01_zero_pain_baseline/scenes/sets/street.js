// sets/street.js — Twilight city street, skatepark, rooftop, and winter ice
import { E, V, mood, layer, backdrop, seg, circle, glow, alpha, shade, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const streetGround = () => E.H * V(0.82, 0.7);

export function street(g, t, cam, o = {}) {
  const mName = o.mood || 'dusk';
  const M = mood(mName), GY = streetGround(), CX = E.W / 2;
  const isIce = o.ice === true;
  const isRooftop = o.rooftop === true;

  const isNight = mName === 'midnight' || isIce;

  // Background Layer: Sky, Sun/Moon, God Rays, Distant Skyline (Grounded!)
  layer(g, cam, 0.2, (g) => {
    backdrop(g, isNight ? ['#0a0814', '#181226', '#2a1a36'] : M.sky);
    
    if (!isNight) {
      // Warm sunset with god rays
      FX.sun(g, CX, GY - V(320, 480), V(80, 100), '#fff3dc', M.key, 4);
      FX.godRays(g, CX, GY - V(320, 480), { count: 12, angle: -Math.PI / 2, spread: Math.PI * 1.5, len: 1400, a: 0.08, t });
    } else {
      FX.moon(g, CX + 350, GY - 480, 26, '#e0e8ff');
      FX.stars(g, t, { area: [-E.W, -E.H, E.W * 3, GY], count: 60, seed: 7 });
    }

    // Far skyline sitting directly at ground horizon (no gap!)
    FX.skyline(g, {
      x: -E.W,
      y: GY,
      w: E.W * 3,
      minH: V(140, 240),
      maxH: V(320, 520),
      color: isNight ? '#120d1c' : '#221930',
      windowColor: alpha(isNight ? '#7eb3ff' : M.practical, 0.45),
      lit: 0.35,
      seed: 12
    });
  });

  // Midground Layer: Nearer silhouette buildings with illuminated windows
  layer(g, cam, 0.5, (g) => {
    FX.skyline(g, {
      x: -E.W,
      y: GY,
      w: E.W * 3,
      minH: 60,
      maxH: V(180, 280),
      color: isIce ? '#120f1c' : '#171122',
      windowColor: alpha(isIce ? '#9ec6ff' : M.practical, 0.65),
      lit: 0.4,
      seed: 5
    });
  });

  // Foreground Street / Rooftop Surface
  layer(g, cam, 0.85, (g) => {
    const groundCol = isIce ? ['#282638', '#14121e'] : [shade(M.floor, -0.1), shade(M.dark, -0.4)];
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 450, groundCol);
    g.fillRect(-E.W, GY, E.W * 3, E.H);

    if (isIce) {
      // Jagged ice patches with cyan gleam
      for (let i = -4; i <= 4; i++) {
        const ix = CX + i * 240, iy = GY + 30 + ((i * 17) % 35);
        g.fillStyle = 'rgba(160, 210, 255, 0.32)';
        g.beginPath();
        g.ellipse(ix, iy, 110, 20, -0.12, 0, Math.PI * 2);
        g.fill();
        seg(g, [[ix - 35, iy - 3], [ix + 35, iy + 3]], 2, '#d4ecff');
      }
    } else if (isRooftop) {
      // Rooftop ledge railing
      seg(g, [[-E.W, GY - 45], [E.W * 3, GY - 45]], 6, '#282033');
      for (let rx = -E.W; rx < E.W * 3; rx += 80) {
        seg(g, [[rx, GY - 45], [rx, GY]], 4, '#1e1828');
      }
    } else {
      // Street curb and lamp posts
      FX.lampPost(g, CX - V(560, 360), GY, V(280, 320), { color: '#16111f', light: M.practical, on: true });
      FX.lampPost(g, CX + V(560, 360), GY, V(280, 320), { color: '#16111f', light: M.practical, on: true });
    }
  });

  return { GY, CX, M };
}
