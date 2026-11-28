// engine/fx2d.js — atmosphere, light and set-dressing helpers (2D canvas, logical units).
import { E, rng, clamp, lerp, prog, ease, alpha, shade, mix, seg, circle, ring, rr, poly, linGrad, radGrad, glow, noise } from './core.js';

// ---------- atmosphere ----------
export function rain(g, t, o = {}) {
  const { seed = 1, count = 260, angle = 0.14, speed = 2200, len = 46, color = '#b8c8ff', a = 0.32, w = 1.3, area = [-100, -100, E.W + 200, E.H + 200], timeScale = 1 } = o;
  const r = rng(seed); g.save(); g.strokeStyle = alpha(color, a); g.lineWidth = w; g.lineCap = 'round'; g.beginPath();
  const [ax, ay, aw, ah] = area, dx = Math.sin(angle), dy = Math.cos(angle);
  for (let i = 0; i < count; i++) {
    const x0 = ax + r() * aw, y0 = r() * ah, sp = speed * (0.7 + r() * 0.6), L = len * (0.6 + r() * 0.8);
    const y = ay + ((y0 + t * timeScale * sp) % ah), x = x0 + (y - ay) * dx;
    g.moveTo(x, y); g.lineTo(x + dx * L, y + dy * L);
  }
  g.stroke(); g.restore();
}
// frozen raindrops / bubbles hanging in the air (time-stop moments)
export function drops(g, t, o = {}) {
  const { seed = 2, count = 70, area = [0, 0, E.W, E.H], rMin = 3, rMax = 14, color = '#cfe0ff', drift = 4 } = o;
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = area[0] + r() * area[2] + Math.sin(t * 0.4 + i) * drift, y = area[1] + r() * area[3] + Math.cos(t * 0.3 + i) * drift, rad = rMin + r() ** 2 * (rMax - rMin);
    g.fillStyle = radGrad(g, x - rad * 0.3, y - rad * 0.3, 0, rad, [alpha(color, 0.05), alpha(color, 0.12), alpha(color, 0.45)]);
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); ring(g, x, y, rad, Math.max(0.8, rad * 0.08), alpha(color, 0.55));
    circle(g, x - rad * 0.35, y - rad * 0.35, rad * 0.22, alpha('#ffffff', 0.85));
  }
}
export function dust(g, t, o = {}) {
  const { seed = 3, count = 50, color = '#ffe9d2', area = [0, 0, E.W, E.H], size = 2.2, speed = 14, a = 0.5 } = o;
  const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const s = 0.4 + r() * 1.2, ph = r() * 6.28, rad = (0.5 + r()) * size;
    const x = area[0] + ((r() * area[2] + Math.sin(t * 0.5 + ph) * 18) % area[2]), y = area[1] + (((r() * area[3] - t * speed * s) % area[3]) + area[3]) % area[3];
    const al = a * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.7 + ph)));
    g.fillStyle = radGrad(g, x, y, 0, rad * 3, [alpha(color, al), alpha(color, 0)]); g.beginPath(); g.arc(x, y, rad * 3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
export function snow(g, t, o = {}) { const { seed = 4, count = 160, color = '#ffffff', speed = 60 } = o; const r = rng(seed); for (let i = 0; i < count; i++) { const s = 0.5 + r(), x = (r() * E.W + Math.sin(t * s + i) * 30) % E.W, y = ((r() * E.H + t * speed * s) % (E.H + 20)) - 10; circle(g, x, y, 1.5 + s * 2, alpha(color, 0.75)); } }
export function stars(g, t = 0, o = {}) { const { seed = 5, count = 140, area = [0, 0, E.W, E.H * 0.6], color = '#ffffff' } = o; const r = rng(seed); for (let i = 0; i < count; i++) { const x = area[0] + r() * area[2], y = area[1] + r() * area[3], s = r(); circle(g, x, y, 0.6 + s * 1.6, alpha(color, 0.25 + 0.6 * s * (0.6 + 0.4 * Math.sin(t * 2 + i)))); } }
export function fog(g, y, h, color, a = 0.35) { g.fillStyle = linGrad(g, 0, y, 0, y + h, [alpha(color, 0), alpha(color, a), alpha(color, 0)]); g.fillRect(-E.W, y, E.W * 3, h); }

// ---------- light ----------
export function sun(g, x, y, r, color = '#fff6e0', glowColor = '#ffd59a', glowR = 4) { glow(g, x, y, r * glowR, glowColor, 0.55); glow(g, x, y, r * 1.8, '#fff3dc', 0.6); circle(g, x, y, r, color); }
export function moon(g, x, y, r, color = '#e8ecff') { glow(g, x, y, r * 4, color, 0.18); circle(g, x, y, r, color); }
export function godRays(g, x, y, o = {}) {
  const { count = 7, angle = Math.PI / 2, spread = 0.9, len = 1600, color = '#ffd9a0', a = 0.1, t = 0, width = 0.07 } = o;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < count; i++) {
    const ang = angle - spread / 2 + (spread * (i + 0.5)) / count + Math.sin(t * 0.3 + i) * 0.01, w = width * (0.6 + ((i * 37) % 10) / 10);
    g.fillStyle = linGrad(g, x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len, [alpha(color, a), alpha(color, 0)]);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang - w) * len, y + Math.sin(ang - w) * len); g.lineTo(x + Math.cos(ang + w) * len, y + Math.sin(ang + w) * len); g.closePath(); g.fill();
  }
  g.restore();
}
// cone of light from a lamp / spotlight / window, pointing at angle
export function lightCone(g, x, y, o = {}) { const { angle = Math.PI / 2, spread = 0.5, len = 700, color = '#ffe2a8', a = 0.18 } = o; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = radGrad(g, x, y, 0, len, [alpha(color, a), alpha(color, a * 0.4), alpha(color, 0)]); g.beginPath(); g.moveTo(x, y); g.arc(x, y, len, angle - spread / 2, angle + spread / 2); g.closePath(); g.fill(); g.restore(); }
export function pool(g, x, y, rx, ry, color = '#ffd59a', a = 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = radGrad(g, 0, 0, 0, rx, [alpha(color, a), alpha(color, 0)]); g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore(); }
export function lensStreak(g, x, y, w = E.W, color = '#ffe6cc', a = 0.35, h = 2) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, [alpha(color, 0), alpha(color, a), alpha(color, 0)]); g.fillRect(x - w / 2, y - h / 2, w, h); g.restore(); }
export function sparkle(g, x, y, s = 20, color = '#ffffff', a = 0.9) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, s * 0.8, color, a * 0.6); seg(g, [[x - s, y], [x + s, y]], s * 0.06, alpha(color, a)); seg(g, [[x, y - s], [x, y + s]], s * 0.06, alpha(color, a)); g.restore(); }
export function lightning(g, o = {}) {
  const { seed = 9, x1 = E.W * 0.6, y1 = 0, x2 = E.W * 0.5, y2 = E.H * 0.6, color = '#dfe8ff', w = 3, branches = 3, a = 1, jag = 60 } = o;
  const r = rng(seed); const path = (ax, ay, bx, by, n, wd, depth) => {
    const pts = [[ax, ay]]; for (let i = 1; i < n; i++) { const u = i / n; pts.push([lerp(ax, bx, u) + (r() - 0.5) * jag * (1 - u * 0.3), lerp(ay, by, u) + (r() - 0.5) * jag * 0.3]); } pts.push([bx, by]);
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = color; g.shadowBlur = 24; seg(g, pts, wd, alpha(color, a)); seg(g, pts, wd * 0.4, alpha('#ffffff', a)); g.restore();
    if (depth > 0) for (let b = 0; b < branches; b++) { const k = 2 + Math.floor(r() * (pts.length - 3)); const [px, py] = pts[k]; path(px, py, px + (r() - 0.3) * 260, py + 120 + r() * 200, 6, wd * 0.5, depth - 1); }
  }; path(x1, y1, x2, y2, 14, w, 1);
}
export function speedLines(g, t, o = {}) { const { cx = E.W / 2, cy = E.H / 2, count = 60, color = '#ffffff', a = 0.25, inner = 260, seed = 6 } = o; const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < count; i++) { const ang = r() * Math.PI * 2, d0 = inner + r() * 200 + ((t * 900 + r() * 400) % 500), L = 80 + r() * 260; seg(g, [[cx + Math.cos(ang) * d0, cy + Math.sin(ang) * d0], [cx + Math.cos(ang) * (d0 + L), cy + Math.sin(ang) * (d0 + L)]], 1 + r() * 2.5, alpha(color, a * r())); } g.restore(); }
// expanding rings: someone speaking off-screen / a realisation / a shockwave
export function rings(g, x, y, t, o = {}) { const { count = 3, r0 = 40, r1 = 140, color = '#fff1e6', a = 0.5, speed = 1.4, w = 2 } = o; for (let k = 0; k < count; k++) { const ph = (t * speed + k / count) % 1; ring(g, x, y, r0 + ph * (r1 - r0), w, alpha(color, a * (1 - ph))); } }

// ---------- set dressing ----------
export function skyline(g, o = {}) {
  const { seed = 7, x = 0, y = E.H * 0.6, w = E.W, minH = 40, maxH = 220, color = '#2a2440', windowColor = '#ffd59a', lit = 0.35, minW = 26, maxW = 70 } = o;
  const r = rng(seed); let cx = x; g.fillStyle = color;
  while (cx < x + w) { const bw = minW + r() * (maxW - minW), bh = minH + r() ** 1.5 * (maxH - minH); g.fillStyle = color; g.fillRect(cx, y - bh, bw, bh + 2); if (r() < 0.2) g.fillRect(cx + bw * 0.45, y - bh - 24, 3, 24);
    g.fillStyle = windowColor; for (let wy = y - bh + 8; wy < y - 8; wy += 13) for (let wx = cx + 5; wx < cx + bw - 7; wx += 11) if (r() < lit) g.fillRect(wx, wy, 4, 6);
    cx += bw + r() * 6; }
}
export function hills(g, o = {}) { const { seed = 8, y = E.H * 0.7, amp = 80, color = '#2a2440', freq = 0.004 } = o; g.fillStyle = color; g.beginPath(); g.moveTo(-E.W, E.H * 2); for (let x = -E.W; x <= E.W * 2; x += 20) g.lineTo(x, y - (noise(x * freq, seed) * 0.5 + 0.5) * amp); g.lineTo(E.W * 2, E.H * 2); g.closePath(); g.fill(); }
export function clouds(g, o = {}) { const { seed = 10, count = 6, y = E.H * 0.2, h = 120, color = '#ffffff', a = 0.12 } = o; const r = rng(seed); for (let i = 0; i < count; i++) { const cx = r() * E.W, cy = y + r() * h, w = 160 + r() * 260; g.fillStyle = alpha(color, a); g.beginPath(); g.ellipse(cx, cy, w, 14 + r() * 16, 0, 0, Math.PI * 2); g.fill(); } }
export function tree(g, x, y, s = 1, color = '#1c1626') { seg(g, [[x, y], [x, y - 90 * s]], 9 * s, color); for (const [dx, dy, r] of [[0, -130, 46], [-34, -104, 34], [34, -104, 34], [-16, -150, 30], [20, -146, 32]]) circle(g, x + dx * s, y + dy * s, r * s, color); }
export function pine(g, x, y, s = 1, color = '#1c1626') { poly(g, [[x, y - 220 * s], [x + 30 * s, y], [x - 30 * s, y]], color); }
export function lampPost(g, x, y, h = 320, o = {}) { const { color = '#15121c', light = '#ffd59a', on = true, a = 0.22 } = o; seg(g, [[x, y], [x, y - h], [x + 34, y - h - 10]], 6, color); rr(g, x + 24, y - h - 12, 26, 10, 3); g.fillStyle = color; g.fill(); if (on) { glow(g, x + 37, y - h - 2, 60, light, 0.8); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, y - h, 0, y, [alpha(light, a), alpha(light, a * 0.25)]); g.beginPath(); g.moveTo(x + 30, y - h); g.lineTo(x + 44, y - h); g.lineTo(x + 140, y); g.lineTo(x - 66, y); g.closePath(); g.fill(); g.restore(); } }
// window with a view: drawSky(g, x, y, w, h) paints inside, then frame + mullions (+ optional blinds)
export function windowFrame(g, o, drawSky) {
  const { x, y, w, h, cols = 3, rows = 1, frame = '#2b2030', bar = 8, blinds = 0, arch = false } = o;
  g.save(); g.beginPath(); if (arch) { g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); } else g.rect(x, y, w, h);
  g.clip(); drawSky(g, x, y, w, h);
  for (let i = 0; i < blinds; i++) { g.fillStyle = alpha(frame, 0.35); g.fillRect(x, y + 6 + i * 7, w, 2); }
  g.fillStyle = frame; for (let i = 1; i < cols; i++) g.fillRect(x + (w * i) / cols - bar / 2, y, bar, h); for (let i = 1; i < rows; i++) g.fillRect(x, y + (h * i) / rows - bar / 2, w, bar);
  g.restore(); g.strokeStyle = frame; g.lineWidth = bar * 1.2; if (arch) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.stroke(); } else g.strokeRect(x, y, w, h);
}
// building facade with a grid of (some) lit windows
export function facade(g, o = {}) { const { x, y, w, h, color = '#2a2238', win = '#ffcf8a', dark = '#1a1424', cols = 4, rows = 3, lit = 0.6, seed = 11, door = false } = o; const r = rng(seed); g.fillStyle = color; g.fillRect(x, y - h, w, h); const cw = w / cols, rh = (h - 30) / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const on = r() < lit; const wx = x + i * cw + cw * 0.2, wy = y - h + 20 + j * rh + rh * 0.15; g.fillStyle = on ? win : dark; g.fillRect(wx, wy, cw * 0.6, rh * 0.62); if (on) glow(g, wx + cw * 0.3, wy + rh * 0.3, cw * 0.7, win, 0.18); } if (door) { g.fillStyle = win; g.fillRect(x + w / 2 - 26, y - 90, 52, 90); glow(g, x + w / 2, y - 45, 120, win, 0.3); } }
export function door(g, o = {}) { const { x, y, w = 110, h = 230, color = '#3a2a36', open = 0, light = '#cfe0ff' } = o; g.fillStyle = shade(color, -0.4); g.fillRect(x, y - h, w, h); if (open > 0) { g.fillStyle = light; g.fillRect(x, y - h, w * open, h); glow(g, x + w * open / 2, y - h / 2, h, light, 0.25 * open); } g.fillStyle = color; g.fillRect(x + w * open, y - h, w * (1 - open), h); g.strokeStyle = shade(color, -0.5); g.lineWidth = 6; g.strokeRect(x, y - h, w, h); }
export function chair(g, x, y, s = 1, color = '#2a2230') { seg(g, [[x - 30 * s, y], [x - 26 * s, y - 70 * s], [x + 26 * s, y - 70 * s], [x + 30 * s, y]], 6 * s, color); seg(g, [[x - 28 * s, y - 70 * s], [x - 32 * s, y - 160 * s]], 7 * s, color); rr(g, x - 34 * s, y - 78 * s, 68 * s, 12 * s, 4 * s); g.fillStyle = color; g.fill(); }
export function stool(g, x, y, s = 1, color = '#2a2230') { rr(g, x - 26 * s, y - 72 * s, 52 * s, 10 * s, 4 * s); g.fillStyle = color; g.fill(); for (const dx of [-20, 20]) seg(g, [[x + dx * 0.4 * s, y - 70 * s], [x + dx * s, y]], 4 * s, color); seg(g, [[x - 14 * s, y - 28 * s], [x + 14 * s, y - 28 * s]], 3 * s, color); }
export function counter(g, o = {}) { const { x, y, w, h = 90, color = '#2a1e2a', top = '#3a2a37', doors = 8 } = o; g.fillStyle = color; g.fillRect(x, y - h, w, h); g.fillStyle = top; g.fillRect(x - 6, y - h - 8, w + 12, 9); g.strokeStyle = shade(color, -0.3); g.lineWidth = 2; for (let i = 1; i < doors; i++) { g.beginPath(); g.moveTo(x + (w * i) / doors, y - h + 8); g.lineTo(x + (w * i) / doors, y - 4); g.stroke(); } }
export function screen(g, o = {}, content) { const { x, y, w, h, frame = '#0c0c12', bg = '#14202c', glowC = '#7fd0d6', a = 0.25 } = o; rr(g, x - 8, y - 8, w + 16, h + 16, 8); g.fillStyle = frame; g.fill(); g.fillStyle = bg; g.fillRect(x, y, w, h); if (content) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); content(g, x, y, w, h); g.restore(); } glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.8, glowC, a); }
export function bed(g, o = {}) { const { x, y, w = 420, color = '#5a5aa0', frame = '#2a2238', pillow = '#e8e4f4' } = o; g.fillStyle = frame; g.fillRect(x, y - 70, w, 70); g.fillRect(x - 10, y - 150, 22, 150); g.fillStyle = color; rr(g, x + 6, y - 96, w - 6, 40, 14); g.fill(); g.fillStyle = pillow; rr(g, x + 16, y - 116, 90, 30, 12); g.fill(); }
export function clock(g, x, y, r, t = 0, o = {}) { const { face = '#f2efe8', ink = '#1a1622', red = '#e04a3a', speed = 1 } = o; circle(g, x, y, r, face); ring(g, x, y, r, r * 0.06, ink); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; seg(g, [[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], r * 0.04, ink); } const s = t * speed, ang = (v) => v * Math.PI * 2 - Math.PI / 2; seg(g, [[x, y], [x + Math.cos(ang(s / 3600)) * r * 0.5, y + Math.sin(ang(s / 3600)) * r * 0.5]], r * 0.07, ink); seg(g, [[x, y], [x + Math.cos(ang(s / 60 / 60 * 12)) * r * 0.7, y + Math.sin(ang(s / 60 / 60 * 12)) * r * 0.7]], r * 0.05, ink); seg(g, [[x, y], [x + Math.cos(ang(Math.floor(s) / 60)) * r * 0.82, y + Math.sin(ang(Math.floor(s) / 60)) * r * 0.82]], r * 0.025, red); circle(g, x, y, r * 0.05, ink); }
// planks / tiles receding toward a horizon line
export function floorLines(g, y0, y1, color = 'rgba(0,0,0,.25)', spacing = 0.06) { g.strokeStyle = color; g.lineWidth = 1.5; for (let y = y0 + 8; y < y1; y += Math.max(6, (y - y0) * spacing + 6)) { g.beginPath(); g.moveTo(-E.W, y); g.lineTo(E.W * 2, y); g.stroke(); } }
// stadium / audience crowd: rows of tiny bobbing stick people
export function crowd(g, t, o = {}) {
  const { seed = 12, x = 0, y = E.H * 0.5, w = E.W, rows = 6, rowH = 26, size = 1, color = '#3a3358', colors = null, flags = 0.02, wave = 0, cheer = 0 } = o;
  const r = rng(seed);
  for (let j = 0; j < rows; j++) { const ry = y + j * rowH, sc = size * (1 + j * 0.06); for (let cx = x + r() * 10; cx < x + w; cx += 13 * sc + r() * 6) {
    const c = colors ? colors[Math.floor(r() * colors.length)] : shade(color, (r() - 0.5) * 0.3); const ph = r() * 6.28, bob = Math.max(0, Math.sin(t * 6 + ph)) * 3 * cheer + (wave ? Math.max(0, Math.sin(t * 3 - cx * 0.01 * wave)) * 8 : 0);
    circle(g, cx, ry - 14 * sc - bob, 5 * sc, c); seg(g, [[cx, ry - 9 * sc - bob], [cx, ry + 6 * sc]], 5 * sc, c);
    if (cheer > 0.5 && r() < 0.3) seg(g, [[cx, ry - 6 * sc - bob], [cx - 5 * sc, ry - 22 * sc - bob]], 2 * sc, c);
    if (r() < flags) { const fc = ['#e04a3a', '#3a7ae0', '#f2c21a', '#ffffff'][Math.floor(r() * 4)]; seg(g, [[cx + 4, ry - 10 - bob], [cx + 4, ry - 40 - bob]], 1.5, '#ddd'); g.fillStyle = fc; g.fillRect(cx + 4, ry - 40 - bob + Math.sin(t * 4 + ph) * 2, 18, 11); }
  } }
}

// ---------- reusable architectural environments & textures ----------
// Horizontal CRT scanlines for screens, X-ray cams & holograms
export function crtScanlines(g, x = 0, y = 0, w = E.W, h = E.H, a = 0.22, step = 6) {
  g.save(); g.fillStyle = alpha('#000', a); for (let yy = y; yy < y + h; yy += step) g.fillRect(x, yy, w, 2); g.restore();
}
// Directional motion-blur smear for whip pans / supersonic launches
export function cameraMotionBlur(g, fn, dx = 60, dy = 0, steps = 5) {
  for (let i = steps - 1; i >= 0; i--) { g.save(); g.globalAlpha *= i === 0 ? 1 : 0.22 * (1 - i / steps); g.translate(dx * (i / steps), dy * (i / steps)); fn(g); g.restore(); }
}
// Architectural Night Office / Lab Interior (window skyline + moon + bookshelves + desk lamp cone + wood floor)
export function officeScene(g, t, o = {}) {
  const { floorY = E.H * 0.82, wall = '#121830', skyColors = ['#070b1a', '#111b36'], godRay = true, lamp = true, monitorText = true } = o;
  g.fillStyle = wall; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  const wx = E.W * 0.08, ww = E.W * 0.42, wy = E.H * 0.14, wh = floorY - wy - E.H * 0.14;
  windowFrame(g, { x: wx, y: wy, w: ww, h: wh, cols: 2, rows: 3, frame: '#0a0e1d', bar: 10 }, (gg, x, y, w, h) => {
    gg.fillStyle = linGrad(gg, 0, y, 0, y + h, skyColors); gg.fillRect(x, y, w, h);
    stars(gg, t, { count: 40, area: [x, y, w, h * 0.65] }); moon(gg, x + w * 0.72, y + h * 0.22, Math.min(w, h) * 0.08);
    skyline(gg, { x, y: y + h, w, minH: h * 0.18, maxH: h * 0.62, color: '#0c1328', windowColor: '#ffe29a', lit: 0.42 });
  });
  // Bookshelves right of window
  const bx = E.W * 0.56, bw = E.W * 0.36;
  for (let s = 0; s < 2; s++) {
    const sy = wy + 120 + s * 150; g.fillStyle = '#0b1020'; g.fillRect(bx, sy, bw, 14);
    const cols = ['#253b6e', '#4f3a65', '#2a5a6e', '#783f4d', '#3a4a6e'];
    for (let k = 0; k < 12; k++) { const bh = 56 + ((k * 17 + s * 7) % 30); g.fillStyle = cols[(k + s) % cols.length]; g.fillRect(bx + 14 + k * (bw / 13), sy - bh, bw / 16, bh); }
  }
  // Desk + glowing monitor + volumetric desk lamp lightCone
  const dx = E.W * 0.5, dw = E.W * 0.44, dy = floorY - 120;
  g.fillStyle = '#0c101d'; g.fillRect(dx, dy, dw, 16); g.fillRect(dx + 24, dy + 16, 18, 104); g.fillRect(dx + dw - 42, dy + 16, 18, 104);
  screen(g, { x: dx + dw * 0.14, y: dy - 165, w: dw * 0.62, h: 150, bg: '#112233', glowC: '#7ee8ff', a: 0.38 }, monitorText ? (gg, sx, sy, sw, sh) => {
    for (let i = 0; i < 6; i++) { const lw = sw * (0.28 + 0.48 * Math.abs(Math.sin(i * 1.9 + Math.floor(t * 2) * 0.3))); g.fillStyle = alpha('#8ee8ff', 0.45); g.fillRect(sx + 18, sy + 20 + i * 21, lw, 4); }
  } : null);
  if (lamp) {
    const lx = dx + dw * 0.84, ly = dy - 150;
    seg(g, [[lx + 18, dy], [lx + 26, ly + 40], [lx, ly]], 6, '#1f293d');
    poly(g, [[lx - 20, ly + 18], [lx + 18, ly - 10], [lx + 28, ly + 10]], '#3b4a68');
    lightCone(g, lx - 6, ly + 14, { angle: Math.PI * 0.66, spread: 0.55, len: 220, color: '#c8f0ff', a: 0.32 });
  }
  if (godRay) godRays(g, wx + ww * 0.6, wy + 20, { count: 4, angle: Math.PI * 0.36, spread: 0.38, len: E.H * 0.9, color: '#9cc4ff', a: 0.08, t });
  g.fillStyle = '#090d1a'; g.fillRect(-E.W, floorY, E.W * 3, E.H); floorLines(g, floorY, E.H, 'rgba(130,170,255,0.08)', 0.08);
  dust(g, t, { count: 28, color: '#cfe6ff', a: 0.25 });
}
// Floating red-string conspiracy board pinned above a scene
export function conspiracyBoard(g, t, o = {}) {
  const { count = 14, area = [E.W * 0.18, 80, E.W * 0.78, E.H * 0.45], seed = 21 } = o;
  const r = rng(seed), pts = [];
  for (let i = 0; i < count; i++) pts.push([area[0] + r() * area[2], area[1] + r() * area[3], 56 + r() * 24, (r() - 0.5) * 0.14]);
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i * 3) % i]; seg(g, [[ax, ay - 22], [bx, by - 22]], 2, 'rgba(225,65,75,0.62)'); }
  pts.forEach(([px, py, sz, rot], i) => {
    g.save(); g.translate(px, py + Math.sin(t * 1.4 + i) * 2); g.rotate(rot);
    g.fillStyle = '#cfd8e8'; g.fillRect(-sz / 2, -sz * 0.65, sz, sz * 1.3);
    circle(g, 0, -sz * 0.52, 4, '#ef4444');
    g.fillStyle = '#52607a'; for (let l = 0; l < 3; l++) g.fillRect(-sz * 0.32, -sz * 0.25 + l * 10, sz * 0.64, 3);
    g.restore();
  });
}
// Detailed Elevator Interior with floor display & emergency red strobe mode
export function elevatorInterior(g, t, o = {}) {
  const { floor = '32', alert = false, shakeAmt = 0 } = o, floorY = E.H * 0.84;
  g.save(); if (shakeAmt > 0) g.translate(noise(t * 35, 1) * shakeAmt, noise(t * 38, 2) * shakeAmt);
  g.fillStyle = '#252936'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.fillStyle = '#181c26'; poly(g, [[0, 0], [E.W * 0.12, E.H * 0.08], [E.W * 0.12, floorY], [0, E.H]], '#181c26');
  poly(g, [[E.W, 0], [E.W * 0.88, E.H * 0.08], [E.W * 0.88, floorY], [E.W, E.H]], '#181c26');
  seg(g, [[E.W * 0.5, E.H * 0.08], [E.W * 0.5, floorY]], 4, '#11141c');
  rr(g, E.W * 0.22, 0, E.W * 0.56, 70, 8); g.fillStyle = alert ? '#fca5a5' : '#e6eef8'; g.fill();
  glow(g, E.W / 2, 40, E.W * 0.45, alert ? '#ef4444' : '#dbeafe', alert ? 0.28 + 0.18 * Math.sin(t * 14) : 0.2);
  rr(g, E.W / 2 - 48, E.H * 0.1, 96, 54, 10); g.fillStyle = '#090b10'; g.fill();
  g.font = '900 34px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = alert ? '#ef4444' : '#ff9f43'; g.fillText(String(floor), E.W / 2, E.H * 0.1 + 27);
  seg(g, [[E.W * 0.14, E.H * 0.56], [E.W * 0.86, E.H * 0.56]], 14, '#50586c');
  g.fillStyle = '#141720'; g.fillRect(-E.W, floorY, E.W * 3, E.H);
  g.restore();
}
// Radiant Glowing White Portal Doorway with volumetric rays spilling onto floor
export function portalDoor(g, t, o = {}) {
  const { x = E.W * 0.36, y = E.H * 0.82, w = V(240, 260), h = V(420, 440), color = '#e6f6ff', open = 1 } = o;
  if (open <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  glow(g, x, y - h / 2, Math.max(w, h) * 1.15 * open, color, 0.42 * open);
  godRays(g, x, y - h / 2, { count: 9, angle: Math.PI / 2, spread: 2.2, len: 520 * open, color, a: 0.14 * open, t });
  g.restore();
  rr(g, x - (w * open) / 2, y - h, w * open, h, 8); g.fillStyle = mix('#ffffff', color, 0.25); g.fill();
}

// Cozy street Cafe storefront with striped awning, glowing interior window & sidewalk
export function cafeStorefront(g, t, o = {}) {
  const { floorY = E.H * 0.82, x = E.W * 0.18, w = 520, h = 380, sign = 'CORNER CAFE', awningA = '#c0392b', awningB = '#f4efe6' } = o;
  g.fillStyle = '#1d1828'; g.fillRect(x, floorY - h, w, h);
  g.fillStyle = '#2d243b'; g.fillRect(x - 10, floorY - h - 18, w + 20, 20);
  // Warm glowing storefront window & door
  g.fillStyle = '#ffd99e'; g.fillRect(x + 36, floorY - 220, w * 0.56, 150);
  glow(g, x + 36 + w * 0.28, floorY - 145, 220, '#ffcf80', 0.28);
  g.fillStyle = '#3a2220'; g.fillRect(x + w * 0.68, floorY - 220, 110, 220);
  g.fillStyle = '#ffe5b4'; g.fillRect(x + w * 0.68 + 16, floorY - 200, 78, 100);
  // Striped awning
  const stripes = 10, sw = (w + 30) / stripes;
  for (let i = 0; i < stripes; i++) {
    poly(g, [[x - 8 + i * sw, floorY - 260], [x - 8 + (i + 1) * sw, floorY - 260], [x - 16 + (i + 1) * sw, floorY - 216], [x - 16 + i * sw, floorY - 216]], i % 2 ? awningA : awningB);
  }
  rr(g, x + w * 0.15, floorY - h + 28, w * 0.7, 52, 8); g.fillStyle = '#0f1320'; g.fill();
  g.font = '800 28px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe082'; g.fillText(sign, x + w * 0.5, floorY - h + 54);
  g.fillStyle = '#161420'; g.fillRect(-E.W, floorY, E.W * 3, E.H);
}

// Classroom Chalkboard + wooden frame + chalk tray (callback draws live progressive chalk lines)
export function classroomChalkboard(g, t, o = {}, drawChalk) {
  const { x = 140, y = 130, w = E.W - 280, h = E.H - 300, board = '#1d3b2f', frame = '#5c3c24' } = o;
  g.fillStyle = '#201824'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  rr(g, x - 18, y - 18, w + 36, h + 36, 10); g.fillStyle = frame; g.fill();
  g.fillStyle = board; g.fillRect(x, y, w, h);
  if (drawChalk) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); drawChalk(g, x, y, w, h); g.restore(); }
  g.fillStyle = shade(frame, -0.2); g.fillRect(x - 24, y + h + 14, w + 48, 16);
  g.fillStyle = '#f4efe6'; g.fillRect(x + 90, y + h + 8, 36, 6); g.fillRect(x + 145, y + h + 8, 28, 6);
}

// Breaking News Broadcast Studio with realistic TV monitor bezel, scanlines & anchor desk props
export function newsDesk(g, t, o = {}, drawScreenContent) {
  const { banner = 'BREAKING NEWS', sub = 'LIVE GLOBAL FEED', floorY = E.H * 0.84, accent = '#dc2626', camLabel = 'LIVE FIELD CAM · CH 04' } = o;
  g.fillStyle = '#0c1529'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  // Subtle studio depth wall columns behind anchor
  g.fillStyle = '#121f3d';
  for (let cx = 120; cx < E.W; cx += 340) g.fillRect(cx, 0, 44, floorY);
  glow(g, E.W * 0.34, E.H * 0.45, 420, '#3b82f6', 0.16);
  // Wall-mounted broadcast TV monitor with heavy bezel, LIVE header & CRT scanlines
  const sx = E.W * 0.52, sy = 108, sw = 780, sh = 420;
  rr(g, sx - 16, sy - 42, sw + 32, sh + 58, 16); g.fillStyle = '#090d16'; g.fill();
  g.strokeStyle = '#334155'; g.lineWidth = 4; g.stroke();
  // Monitor top header strip so footage clearly reads as external TV feed, NOT a studio window
  g.fillStyle = '#162033'; g.fillRect(sx - 8, sy - 34, sw + 16, 30);
  if (Math.sin(t * 9) > -0.3) circle(g, sx + 14, sy - 19, 6, '#ef4444');
  g.font = '900 16px Nunito'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#e2e8f0'; g.fillText(camLabel, sx + 30, sy - 19);
  screen(g, { x: sx, y: sy, w: sw, h: sh, glowC: '#7ee8ff', a: 0.22 }, (gg, cx, cy, cw, ch) => {
    if (drawScreenContent) drawScreenContent(gg, cx, cy, cw, ch);
    crtScanlines(gg, cx, cy, cw, ch, 0.2, 5);
  });
  // Anchor desk + microphone + papers + coffee mug
  const dx = E.W * 0.12, dw = E.W * 0.44;
  g.fillStyle = '#18243c'; g.fillRect(dx + 20, floorY - 170, dw - 40, 170);
  g.fillStyle = '#2a3d66'; g.fillRect(dx, floorY - 182, dw, 18);
  seg(g, [[dx + dw * 0.62, floorY - 182], [dx + dw * 0.56, floorY - 224]], 5, '#64748b');
  circle(g, dx + dw * 0.55, floorY - 228, 9, '#0f172a');
  rr(g, dx + dw * 0.34, floorY - 190, 80, 8, 2); g.fillStyle = '#e2e8f0'; g.fill();
  rr(g, dx + dw * 0.76, floorY - 210, 26, 28, 4); g.fillStyle = '#cbd5e1'; g.fill();
  // Lower-third broadcast ticker
  g.fillStyle = accent; g.fillRect(0, E.H - 110, 340, 62);
  g.fillStyle = '#0f172a'; g.fillRect(340, E.H - 110, E.W - 340, 62);
  g.font = '900 30px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(banner, 170, E.H - 79);
  g.textAlign = 'left'; g.fillStyle = '#e2e8f0'; g.font = '800 26px Nunito'; g.fillText(sub, 372, E.H - 79);
}

// Historical Sepia Flashback wrapper (applies warm 1940s sepia wash + gate jitter)
export function sepiaFlashback(g, t, drawWorld) {
  g.save();
  g.translate(Math.sin(t * 23) * 1.2, Math.cos(t * 19) * 1.2);
  if (drawWorld) drawWorld(g, t);
  g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(180,130,75,0.65)'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40,24,10,0.22)'; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  g.restore();
}

// Fluid multi-layered Perlin fire tongues + glowing ember core (organic S-curve flames)
export function realisticFire(g, t, o = {}) {
  const { x = E.W / 2, y = E.H * 0.8, w = 220, h = 190, seed = 5, tongues = 10 } = o;
  const r = rng(seed);
  g.save(); g.globalCompositeOperation = 'lighter';
  glow(g, x, y - h * 0.3, Math.max(w, h) * 0.95, '#ff5500', 0.45);
  glow(g, x, y - h * 0.14, Math.max(w, h) * 0.45, '#ffd055', 0.55);
  for (let i = 0; i < tongues; i++) {
    const u = tongues === 1 ? 0.5 : i / (tongues - 1), fx = lerp(x - w * 0.42, x + w * 0.42, u);
    const bell = 1 - Math.abs(u - 0.5) * 0.9;
    const th = h * bell * (0.65 + r() * 0.45) * (0.86 + 0.16 * Math.sin(t * 9 + i * 1.9));
    const sway = Math.sin(t * 6.5 + i * 2.1) * 20, sway2 = Math.cos(t * 8 + i * 1.4) * 14;
    const tw = (w / tongues) * 1.35;
    const gr = g.createLinearGradient(fx, y, fx + sway, y - th);
    gr.addColorStop(0, 'rgba(255,85,10,0.92)'); gr.addColorStop(0.45, 'rgba(255,165,30,0.85)'); gr.addColorStop(1, 'rgba(255,245,160,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(fx - tw * 0.7, y);
    g.bezierCurveTo(fx - tw * 1.15, y - th * 0.35, fx + sway2 - tw * 0.3, y - th * 0.72, fx + sway, y - th);
    g.bezierCurveTo(fx + sway2 + tw * 0.35, y - th * 0.68, fx + tw * 1.1, y - th * 0.35, fx + tw * 0.7, y);
    g.quadraticCurveTo(fx, y + 10, fx - tw * 0.7, y);
    g.closePath(); g.fill();
  }
  for (let s = 0; s < 16; s++) {
    const life = (t * (0.65 + r() * 0.7) + r()) % 1;
    const sx = x + (r() - 0.5) * w * 0.85 + Math.sin(t * 5 + s) * 14, sy = y - 16 - life * h * 1.45;
    circle(g, sx, sy, (1 - life) * 3.5 + 1, alpha('#ffd97d', (1 - life) * 0.85));
  }
  g.restore();
}

// Studio-grade boiling brass kettle with metallic highlight, finial lid, tubular spout, handle & animated steam
export function brassKettle(g, x, y, s = 1, t = 0, o = {}) {
  const { burner = false, steam = true, baseColor = '#c48d28', spoutColor = '#a6741e' } = o;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  if (burner) {
    for (let i = -3; i <= 3; i++) {
      const fx = i * 16, fh = 9 + Math.sin(t * 28 + i) * 3.5;
      circle(g, fx, 44 - fh * 0.35, 5, '#38bdf8');
      circle(g, fx, 44 - fh * 0.25, 2.8, '#bae6fd');
    }
    glow(g, 0, 42, 75, '#0284c7', 0.4);
  }
  // Arched dark insulated handle
  g.strokeStyle = '#32261e'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-30, -28); g.quadraticCurveTo(-22, -68, 0, -68); g.quadraticCurveTo(22, -68, 30, -28); g.stroke();
  g.strokeStyle = 'rgba(255,220,160,0.35)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-18, -61); g.quadraticCurveTo(0, -67, 18, -61); g.stroke();
  // Tubular flared spout
  seg(g, [[34, -8], [66, -32]], 13, spoutColor);
  seg(g, [[63, -34], [70, -29]], 8, '#7a5210');
  // Domed kettle body + lid seam + finial knob
  g.fillStyle = baseColor;
  g.beginPath(); g.ellipse(0, 0, 50, 40, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#785012'; g.lineWidth = 2.5; g.stroke();
  // Warm brass specular highlight & rim sheen
  g.fillStyle = 'rgba(255, 236, 175, 0.45)';
  g.beginPath(); g.ellipse(-14, -10, 28, 19, -0.32, 0, Math.PI * 2); g.fill();
  circle(g, -24, -18, 6, 'rgba(255, 250, 230, 0.6)');
  // Top lid cap + knob
  g.fillStyle = shade(baseColor, -0.15);
  g.beginPath(); g.ellipse(0, -34, 24, 7, 0, 0, Math.PI * 2); g.fill();
  circle(g, 0, -43, 6, '#32261e');
  // Billowing steam plume from spout tip
  if (steam) {
    for (let i = 0; i < 8; i++) {
      const age = (t * 2.2 + i * 0.22) % 1.6;
      const px = 70 + age * 82 + Math.sin(age * 7 + i) * 10;
      const py = -34 - age * 92;
      const rad = 7 + age * 24;
      circle(g, px, py, rad, alpha('#ffffff', (1 - age / 1.6) * 0.42));
    }
  }
  g.restore();
}

// Sweeping Sunrise Skyline + Volumetric God Rays Episode Title Reveal (cinematic benchmark layout)
export function cinematicTitleReveal(g, t, o = {}) {
  const { title = 'WHAT IF...', hook = 'THE SILENT COST', skyTop = '#161128', skyMid = '#3b2442', skyBot = '#f59e0b', sub = null } = o;
  const gr = g.createLinearGradient(0, 0, 0, E.H);
  gr.addColorStop(0, skyTop); gr.addColorStop(0.58, skyMid); gr.addColorStop(1, skyBot);
  g.fillStyle = gr; g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3);
  sun(g, E.W / 2, E.H * 0.64, 96, '#fff3dc', '#fbbf24', 4);
  godRays(g, E.W / 2, E.H * 0.64, { count: 14, angle: -Math.PI / 2, spread: Math.PI * 1.4, len: 1300, a: 0.09, t });
  skyline(g, { x: -200, y: E.H * 0.92, w: E.W + 400, minH: 140, maxH: 360, color: '#140f20', windowColor: '#fde68a', lit: 0.42, seed: 21 });
  g.fillStyle = '#0c0914'; g.fillRect(-200, E.H * 0.92, E.W + 400, 200);
  const a = ease.power4Out(prog(t, 0.12, 0.72));
  const yOff = lerp(28, 0, a);
  g.save(); g.globalAlpha *= a;
  if (sub) {
    g.font = '900 24px Nunito'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fde68a'; g.fillText(sub.toUpperCase(), E.W / 2, E.H * 0.30 + yOff);
  }
  g.font = '700 76px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255, 180, 40, 0.55)'; g.shadowBlur = 26;
  g.fillStyle = '#ffffff'; g.fillText(title, E.W / 2, E.H * 0.39 + yOff);
  g.shadowBlur = 0;
  rr(g, E.W / 2 - 220, E.H * 0.47 + yOff, 440, 46, 23); g.fillStyle = 'rgba(12,16,28,0.88)'; g.fill();
  g.font = '900 22px Nunito'; g.fillStyle = '#ffd026'; g.fillText(hook, E.W / 2, E.H * 0.47 + 23 + yOff);
  g.restore();
}
