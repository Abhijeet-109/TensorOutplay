// shared_assets/city/city_vertical_CANONICAL.js — promoted from projects/lost-gravity-5s (identical copy existed in earth-stops-5s). Reuse: cityVertical(g,t,cam,opt)
import { E, mood, linGrad, radGrad, rr, circle, seg, alpha } from '/engine/core.js';

export function cityVertical(g, t, cam = {}, opt = {}) {
  const M = mood(opt.mood || 'dusk');
  const W = E.W, H = E.H; // 1080 x 1920
  const CX = W / 2;
  const GY = H * 0.76;    // Ground level at ~1460px

  // 1. Sky Backdrop
  const sky = linGrad(g, 0, 0, 0, GY, [
    '#1a1426', '#2d1e38', '#4c2d46', '#703a4c', '#9c4d54', '#d87f65'
  ]);
  g.fillStyle = sky;
  g.fillRect(-W, -H, W * 3, H * 3);

  // Distant glowing sun / dusk rim low on horizon
  const sunGlow = radGrad(g, CX, GY - 100, 20, 500, [
    'rgba(255, 180, 100, 0.35)',
    'rgba(255, 120, 60, 0.12)',
    'rgba(0, 0, 0, 0)'
  ]);
  g.fillStyle = sunGlow;
  g.fillRect(0, 0, W, GY);

  // 2. Distant Skyscraper Silhouettes (Layer 0.3)
  g.fillStyle = 'rgba(28, 20, 36, 0.88)';
  const bldgs = [
    [60, GY - 680, 140, 680], [220, GY - 920, 180, 920], [420, GY - 780, 160, 780],
    [600, GY - 860, 170, 860], [790, GY - 620, 130, 620], [940, GY - 740, 120, 740]
  ];
  for (const [bx, by, bw, bh] of bldgs) {
    g.fillRect(bx, by, bw, bh);
    // Glowing windows
    g.fillStyle = 'rgba(255, 210, 140, 0.35)';
    for (let wy = by + 40; wy < by + bh - 60; wy += 38) {
      for (let wx = bx + 20; wx < bx + bw - 20; wx += 28) {
        if ((wx * 17 + wy * 31) % 5 > 1) {
          g.fillRect(wx, wy, 12, 16);
        }
      }
    }
    g.fillStyle = 'rgba(28, 20, 36, 0.88)';
  }

  // 3. Midground Architecture (Layer 0.7)
  g.fillStyle = '#22182b';
  g.fillRect(0, GY - 420, 280, 420);
  g.fillRect(W - 320, GY - 460, 320, 460);

  // 4. Ground Plane & Sidewalk (Layer 1.0)
  const floor = linGrad(g, 0, GY, 0, H, ['#2a2034', '#171220']);
  g.fillStyle = floor;
  g.fillRect(0, GY, W, H - GY);

  // Curb line
  seg(g, [[0, GY + 4], [W, GY + 4]], 4, '#544265');
  seg(g, [[0, GY + 8], [W, GY + 8]], 3, '#100b14');

  // Sidewalk tiles
  g.strokeStyle = 'rgba(255,255,255,0.06)';
  g.lineWidth = 2;
  for (let sx = 0; sx < W; sx += 120) {
    g.beginPath();
    g.moveTo(sx, GY);
    g.lineTo(sx - 40, H);
    g.stroke();
  }

  // Streetlamp
  const lx = 180, ly = GY;
  seg(g, [[lx, ly], [lx, ly - 360], [lx + 60, ly - 390]], 7, '#382e44');
  circle(g, lx + 60, ly - 390, 14, '#ffdd88');
  // Ambient lamp cone
  const lampGlow = radGrad(g, lx + 60, ly - 390, 5, 160, [
    'rgba(255, 230, 160, 0.35)',
    'rgba(255, 180, 100, 0.08)',
    'rgba(0,0,0,0)'
  ]);
  g.fillStyle = lampGlow;
  g.beginPath();
  g.arc(lx + 60, ly - 390, 160, 0, Math.PI * 2);
  g.fill();

  return { GY, CX, M };
}
