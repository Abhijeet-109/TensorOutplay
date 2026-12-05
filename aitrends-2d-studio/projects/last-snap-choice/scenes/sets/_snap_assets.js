// Micro-detailed custom assets for last-snap-choice (9:16 1080x1920, midnight style)
// Zero copyrighted names/logos. Deterministic rng(seed) only.
import { FONTS, clamp, lerp, text, circle, ring, rr, seg, poly, glow, linGrad, radGrad, alpha, rng } from '/engine/core.js';

// ============================================================================
// 1. ARMORED GAUNTLET + 6 BURNING STONES + ENERGY CRACKS
// ============================================================================
const STONE_COLORS = ['#fbbf24', '#38bdf8', '#ef4444', '#a855f7', '#22c55e', '#f97316'];

export function drawArmoredGauntlet(g, cx, cy, s = 1, t = 0, snapProg = 0, energy = 0.8, silhouette = false) {
  const f = (c) => (silhouette ? '#05070c' : c);
  const shakeX = energy > 0.5 ? Math.sin(t * 42) * 3.5 * energy : 0;
  const shakeY = energy > 0.5 ? Math.cos(t * 37) * 2.5 * energy : 0;

  g.save();
  g.translate(cx + shakeX, cy + shakeY);
  g.scale(s, s);

  // Forearm armored cuff (crimson -> dark metallic + gold bevels)
  const armGrad = silhouette ? '#05070c' : linGrad(g, -90, 60, 90, 320, ['#991b1b', '#7f1d1d', '#450a0a']);
  poly(g, [[-68, 70], [68, 70], [84, 310], [-84, 310]], armGrad);
  if (!silhouette) {
    // Gold armor trim + panel seams + rivets
    seg(g, [[-68, 70], [-84, 310]], 5, '#fbbf24');
    seg(g, [[68, 70], [84, 310]], 5, '#d97706');
    seg(g, [[-74, 150], [74, 150]], 4, '#450a0a');
    seg(g, [[-78, 230], [78, 230]], 4, '#450a0a');
    for (const rx of [-56, 56]) {
      for (const ry of [110, 190, 270]) circle(g, rx, ry, 4, '#fcd34d');
    }
    // Scorch & branching energy veins climbing forearm
    const r = rng(77);
    for (let i = 0; i < 6; i++) {
      const col = STONE_COLORS[i];
      const bx = -44 + i * 17;
      const by = 85;
      const reach = 70 + energy * 145;
      const midX = bx + (r() - 0.5) * 28 + Math.sin(t * 14 + i) * 4;
      const midY = by + reach * 0.52;
      const endX = bx + (r() - 0.5) * 38;
      const endY = by + reach;
      seg(g, [[bx, by], [midX, midY], [endX, endY]], 3.5 * energy + 1, alpha(col, 0.85));
      glow(g, midX, midY, 22 * energy, col, 0.32 * energy);
    }
  }

  // Palm / knuckle chassis
  rr(g, -78, -68, 156, 148, 24);
  g.fillStyle = silhouette ? '#05070c' : linGrad(g, -78, -68, 78, 80, ['#b91c1c', '#7f1d1d']);
  g.fill();
  if (!silhouette) {
    g.strokeStyle = '#fbbf24';
    g.lineWidth = 4;
    g.stroke();
    // Knuckle gold plate
    rr(g, -72, -62, 144, 42, 12);
    g.fillStyle = linGrad(g, -72, -62, 72, -20, ['#fcd34d', '#b45309']);
    g.fill();
  }

  // Articulated fingers (index, middle, ring, pinky + thumb pinching toward middle for snap!)
  const pinch = clamp(snapProg, 0, 1);
  // Pinky & Ring curled
  for (const [fx, fh] of [[54, 72], [22, 86]]) {
    rr(g, fx - 14, -68 - fh * 0.55, 28, fh * 0.65, 11);
    g.fillStyle = f('#991b1b'); g.fill();
    if (!silhouette) { g.strokeStyle = '#f59e0b'; g.lineWidth = 2.5; g.stroke(); }
  }
  // Index raised
  rr(g, -54, -172, 30, 110, 12);
  g.fillStyle = f('#b91c1c'); g.fill();
  if (!silhouette) { g.strokeStyle = '#fbbf24'; g.lineWidth = 3; g.stroke(); }

  // Middle finger (bends slightly toward thumb as snapProg -> 1)
  g.save();
  g.translate(-12, -68);
  g.rotate(lerp(-0.05, 0.32, pinch));
  rr(g, -15, -118, 30, 122, 12);
  g.fillStyle = f('#b91c1c'); g.fill();
  if (!silhouette) { g.strokeStyle = '#fbbf24'; g.lineWidth = 3; g.stroke(); }
  g.restore();

  // Thumb (sweeps across palm toward middle finger as snapProg -> 1)
  g.save();
  g.translate(-74, 18);
  g.rotate(lerp(-0.45, 0.68, pinch));
  rr(g, -14, -95, 32, 102, 14);
  g.fillStyle = f('#dc2626'); g.fill();
  if (!silhouette) { g.strokeStyle = '#fcd34d'; g.lineWidth = 3; g.stroke(); }
  g.restore();

  // 6 Glowing Energy Stones (4 across knuckle + 1 center palm + 1 thumb socket)
  const stonePos = [[-50, -40, 12], [-18, -44, 12], [16, -44, 12], [48, -40, 12], [0, 16, 19], [-56, 22, 12]];
  stonePos.forEach(([sx, sy, sr], idx) => {
    const col = STONE_COLORS[idx];
    if (!silhouette) {
      const pulse = 1 + Math.sin(t * 9 + idx * 1.1) * 0.14;
      glow(g, sx, sy, sr * 3.8 * energy * pulse, col, 0.55 * energy);
      circle(g, sx, sy, sr + 3, '#1e293b');
      circle(g, sx, sy, sr, col);
      circle(g, sx - sr * 0.28, sy - sr * 0.28, sr * 0.34, '#ffffff');
    } else {
      circle(g, sx, sy, sr + 2, '#05070c');
    }
  });

  // Snap spark burst when pinch > 0.85
  if (!silhouette && pinch > 0.85) {
    const bp = (pinch - 0.85) / 0.15;
    glow(g, -22, -92, 160 * bp, '#fef08a', 0.85);
    circle(g, -22, -92, 26 * bp, '#ffffff');
  }
  g.restore();
}

// ============================================================================
// 2. CYAN CHEST CORE (Segmented Reactor + Plasma Turbine + Overload Flicker)
// ============================================================================
export function drawChestCore(g, cx, cy, r = 90, t = 0, stability = 1.0, silhouette = false) {
  const f = (c) => (silhouette ? '#05070c' : c);
  const flicker = stability < 0.45 ? (Math.sin(t * 48) > -0.35 ? 1 : 0.28) : 1;
  g.save();
  g.translate(cx, cy);
  if (silhouette) {
    circle(g, 0, 0, r * 1.08, '#05070c');
    g.restore();
    return;
  }

  glow(g, 0, 0, r * 2.4 * stability * flicker, '#38bdf8', 0.55 * flicker);
  // Outer titanium housing
  circle(g, 0, 0, r * 1.08, '#0f172a');
  ring(g, 0, 0, r * 1.04, r * 0.08, '#475569');
  // 10 radial coils
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + t * 0.35;
    const x0 = Math.cos(a) * r * 0.66, y0 = Math.sin(a) * r * 0.66;
    const x1 = Math.cos(a) * r * 0.96, y1 = Math.sin(a) * r * 0.96;
    seg(g, [[x0, y0], [x1, y1]], r * 0.09, stability < 0.35 && i % 3 === 0 ? '#ef4444' : '#cbd5e1');
  }
  // Glowing cyan plasma ring + core
  ring(g, 0, 0, r * 0.72, r * 0.14, alpha('#38bdf8', 0.9 * flicker));
  g.fillStyle = radGrad(g, 0, 0, 2, r * 0.58, [
    alpha('#ffffff', flicker),
    alpha('#7ee8ff', 0.9 * flicker),
    alpha('#0284c7', 0.65 * flicker),
  ]);
  g.beginPath(); g.arc(0, 0, r * 0.58, 0, Math.PI * 2); g.fill();
  g.restore();
}

// ============================================================================
// 3. BATTLEFIELD RUINS (4-Layer Midnight Storm + Steel Girders + Embers)
// ============================================================================
export function drawBattlefieldSky(g, W, H, GY, t) {
  const flash = Math.pow(Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 6.1)), 14);
  g.fillStyle = linGrad(g, 0, 0, 0, GY, [
    flash > 0.25 ? '#171530' : '#03050c',
    flash > 0.25 ? '#261838' : '#0a0f1f',
    '#161224',
  ]);
  g.fillRect(-160, -160, W + 320, GY + 160);
  // Storm smoke clouds
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 230 + t * (12 + i * 3)) % (W + 360)) - 180;
    const cy = 200 + (i % 3) * 140;
    const cr = 200 + (i % 2) * 80;
    g.fillStyle = radGrad(g, cx, cy, 10, cr, ['rgba(30,41,59,0.42)', 'rgba(10,15,31,0)']);
    g.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
  }
}

export function drawBattlefieldFar(g, W, H, GY, t) {
  const r = rng(404);
  // Shattered skyline & tilted steel girders
  for (let i = 0; i < 12; i++) {
    const bx = i * 98 - 40, bh = 120 + r() * 240, bw = 66 + r() * 34;
    g.fillStyle = '#070a14';
    poly(g, [[bx, GY], [bx + 8, GY - bh], [bx + bw - 12, GY - bh * 0.82], [bx + bw, GY]], '#070a14');
    if (i % 3 === 0) {
      seg(g, [[bx + bw * 0.5, GY], [bx + bw * 0.5 + (r() - 0.5) * 90, GY - bh - 70]], 7, '#1e293b');
    }
  }
  // Distant crimson/amber fire horizon glow
  glow(g, W * 0.25, GY - 20, 320, '#ef4444', 0.16);
  glow(g, W * 0.78, GY - 20, 280, '#f97316', 0.14);
}

export function drawBattlefieldMid(g, W, H, GY, t) {
  // Cracked ash ground
  g.fillStyle = linGrad(g, 0, GY, 0, H + 120, ['#141622', '#090b12', '#040508']);
  g.fillRect(-160, GY, W + 320, H - GY + 160);
  seg(g, [[-160, GY], [W + 160, GY]], 4, '#334155');
  // Glowing fissure cracks in rubble
  const r = rng(909);
  for (let i = 0; i < 9; i++) {
    const x0 = 60 + i * 115 + (r() - 0.5) * 30;
    const y0 = GY + 18 + r() * 75;
    seg(g, [[x0, y0], [x0 + 24, y0 + 22], [x0 + 55, y0 + 14]], 2.5, 'rgba(249,115,22,0.45)');
  }
}

export function drawBattlefieldEmbers(g, W, H, t) {
  const r = rng(1234);
  for (let i = 0; i < 28; i++) {
    const sx = r() * W;
    const sy = r() * H;
    const sp = 45 + r() * 85;
    const y = ((sy - t * sp) % (H + 80) + (H + 80)) % (H + 80) - 40;
    const x = sx + Math.sin(t * 2.1 + i) * 26;
    const rad = 1.8 + r() * 2.8;
    const col = i % 3 === 0 ? '#38bdf8' : (i % 2 === 0 ? '#fbbf24' : '#f97316');
    circle(g, x, y, rad, alpha(col, 0.75));
  }
}

// ============================================================================
// 4. WARM HOME DOORWAY (Grounded on Porch Floor)
// ============================================================================
export function drawHomeDoorway(g, cx, cy, s = 1, t = 0, lightOn = true, silhouette = false) {
  const f = (c) => (silhouette ? '#05070c' : c);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  // Frame & threshold (bottom at y = +200)
  rr(g, -118, -210, 236, 410, 8); g.fillStyle = f('#1e293b'); g.fill();
  rr(g, -100, -192, 200, 392, 4);
  g.fillStyle = silhouette ? '#05070c' : linGrad(g, -100, -192, 100, 200, ['#5c3a21', '#3e2715']);
  g.fill();
  if (!silhouette) {
    // Frosted warm interior window
    rr(g, -68, -162, 136, 118, 6);
    g.fillStyle = lightOn ? linGrad(g, 0, -162, 0, -44, ['#fef08a', '#f59e0b']) : '#0f172a';
    g.fill();
    g.strokeStyle = '#291a0e'; g.lineWidth = 4; g.stroke();
    // Brass handle
    circle(g, 68, 12, 11, '#fbbf24');
    // Porch lantern above frame
    circle(g, 0, -242, 16, lightOn ? '#fef08a' : '#334155');
    if (lightOn) glow(g, 0, -242, 160, '#fbbf24', 0.42);
  }
  g.restore();
}

// ============================================================================
// 5. CHEST CORE STABILITY / 3-SECOND TIMER HUD
// ============================================================================
export function drawCoreTimerHUD(g, cx, cy, rad, remSec, maxSec = 3.0) {
  const frac = clamp(remSec / maxSec, 0, 1);
  ring(g, cx, cy, rad, 10, 'rgba(255,255,255,0.14)');
  g.save();
  g.strokeStyle = frac < 0.35 ? '#ef4444' : '#38bdf8';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  g.stroke();
  g.restore();
  text(g, `${remSec.toFixed(1)}s`, cx, cy + 12, { size: 44, weight: 900, color: '#f8fafc', align: 'center', font: FONTS.title });
  text(g, 'CORE OVERLOAD', cx, cy + rad + 36, { size: 26, weight: 800, color: frac < 0.35 ? '#ef4444' : '#7ee8ff', align: 'center', font: FONTS.ui, spacing: 3 });
}
