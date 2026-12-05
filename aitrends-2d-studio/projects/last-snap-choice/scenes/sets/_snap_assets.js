// Micro-detailed custom assets for last-snap-choice (9:16 1080x1920, 60fps, midnight)
// Keeps owner-approved crimson/gold gauntlet & cyan titanium chest-core designs while upgrading micro-detail.
// Zero copyrighted names/logos. Phase-locked T = 28.76s, deterministic rng(seed) only.
import {
  FONTS, clamp, lerp, prog, ease, text, circle, ring, rr, seg, poly,
  glow, linGrad, radGrad, alpha, shade, rng, blurLayer,
} from '/engine/core.js';

export const LOOP_T = 28.76;
const TWO_PI = Math.PI * 2;
export const phaseRad = (k, t) => ((t / LOOP_T) * k * TWO_PI);

const STONE_COLORS = ['#fbbf24', '#38bdf8', '#ef4444', '#a855f7', '#22c55e', '#f97316'];

// 4-point subtle lens flare star
function lensFlare4(g, x, y, r, col, a = 0.8) {
  if (a <= 0.02 || r <= 1) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = alpha(col, a);
  poly(g, [[x, y - r], [x + r * 0.14, y - r * 0.14], [x + r, y], [x + r * 0.14, y + r * 0.14], [x, y + r], [x - r * 0.14, y + r * 0.14], [x - r, y], [x - r * 0.14, y - r * 0.14]], alpha(col, a));
  circle(g, x, y, r * 0.18, alpha('#ffffff', Math.min(1, a * 1.15)));
  g.restore();
}

// ============================================================================
// 1. ARMORED GAUNTLET + 6 BURNING STONES + CRACKS + ENERGY VEINS + SHARDS
// ============================================================================
export function drawArmoredGauntlet(g, cx, cy, s = 1, t = 0, snapProg = 0, energy = 0.8, silhouette = false, opt = {}) {
  const {
    stoneStates = [1, 1, 1, 1, 1, 1], // 0..1 ignition per stone
    whiteGold = 0,                     // 0..1 white-gold snap alignment (s017)
    crackGlow = 0.25,                  // 0..1 orange armor fracture glow (s004, s007, s020, s021)
    looseShard = 0,                    // 0..1 single slow falling metal shard (s004)
    shatterProg = 0,                   // 0..1 forearm bracer shattering + spiraling shards (s007)
    veinProg = 0,                      // 0..1 crawling cyan-violet veins + scorch smoke (s005, s021)
    slipProg = 0,                      // 0..1 fingers loosen and gauntlet slips a few px (s013)
    tremorAmp = 0,                     // px jitter for s020 / s021
    tremorHz = 11.5,                   // 9..14 Hz tremor
    sweatProg = 0,                     // 0..1 sliding wrist sweat bead (s021)
    pulseT = t,
  } = opt;

  const f = (c) => (silhouette ? '#05070c' : c);
  const pulse = 0.86 + 0.14 * Math.sin(phaseRad(36, pulseT)); // phase-locked heartbeat k=36
  const vibX = tremorAmp > 0 ? (Math.sin(t * tremorHz * TWO_PI) * 0.65 + Math.cos(t * (tremorHz * 1.31) * TWO_PI) * 0.35) * tremorAmp : 0;
  const vibY = tremorAmp > 0 ? (Math.cos(t * (tremorHz * 0.89) * TWO_PI) * 0.7 + Math.sin(t * (tremorHz * 1.47) * TWO_PI) * 0.3) * tremorAmp * 0.75 : 0;

  g.save();
  g.translate(cx + vibX, cy + vibY + slipProg * 14);
  g.scale(s, s);
  if (slipProg > 0) g.rotate(slipProg * 0.08);

  // --- Forearm armored cuff (splits slightly if crackGlow/shatterProg active) ---
  const split = clamp(crackGlow * 4.5 + shatterProg * 16, 0, 22);
  const cuffGrad = silhouette ? '#05070c' : linGrad(g, -90, 60, 90, 320, ['#9e1c1c', '#761818', '#3c0808']);
  const drawLeftHalf = shatterProg < 0.75;
  if (drawLeftHalf) {
    poly(g, [[-68 - split * 0.35, 70], [-2, 70], [-6, 310], [-84 - split * 0.5, 310]], cuffGrad);
    poly(g, [[0, 70], [68 + split * 0.35, 70], [84 + split * 0.5, 310], [4, 310]], cuffGrad);
  }
  if (!silhouette) {
    // Center seam glow crack (runs down forearm bracer)
    if (crackGlow > 0.05 || shatterProg > 0.05) {
      const ca = clamp(crackGlow + shatterProg);
      glow(g, 0, 185, 58 * ca, '#f97316', 0.42 * ca);
      seg(g, [[-2, 72], [5, 130], [-7, 195], [4, 255], [-3, 308]], 3.5 + ca * 4.5, alpha('#f97316', 0.92 * ca));
      seg(g, [[-2, 72], [5, 130], [-7, 195], [4, 255], [-3, 308]], 1.8, alpha('#fef08a', ca));
    }
    // Gold armor trim, panel bevel seams, brushed steel sheen & rivets
    seg(g, [[-68 - split * 0.35, 70], [-84 - split * 0.5, 310]], 5, '#fbbf24');
    seg(g, [[68 + split * 0.35, 70], [84 + split * 0.5, 310]], 5, '#d97706');
    seg(g, [[-74, 150], [74, 150]], 4, '#360707');
    seg(g, [[-78, 230], [78, 230]], 4, '#360707');
    seg(g, [[-73, 153], [73, 153]], 1.6, 'rgba(251,191,36,0.35)');
    seg(g, [[-77, 233], [77, 233]], 1.6, 'rgba(251,191,36,0.35)');
    for (const rx of [-56, 56]) {
      for (const ry of [110, 190, 270]) {
        circle(g, rx, ry, 4.4, '#b45309');
        circle(g, rx - 0.8, ry - 0.8, 3.2, '#fde68a');
      }
    }

    // Secondary orange fracture branches across metal plates
    if (crackGlow > 0.05) {
      const rc = rng(313);
      for (let i = 0; i < 8; i++) {
        const y0 = 95 + i * 24;
        const dir = i % 2 === 0 ? -1 : 1;
        const x1 = dir * (18 + rc() * 36);
        const y1 = y0 + (rc() - 0.4) * 26;
        seg(g, [[dir * 2, y0], [x1 * 0.5, (y0 + y1) * 0.5], [x1, y1]], 2.2 + crackGlow * 1.5, alpha('#fb923c', crackGlow * 0.88));
        if (crackGlow > 0.4 && (i + Math.floor(t * 14)) % 5 === 0) {
          circle(g, x1, y1, 2.2, '#fef08a');
        }
      }
    }

    // Crawling cyan-violet & stone energy veins climbing forearm
    const r = rng(77);
    const vStrength = clamp(Math.max(energy, veinProg));
    for (let i = 0; i < 6; i++) {
      const stLvl = stoneStates[i] ?? 1;
      const col = whiteGold > 0.15 ? shade(STONE_COLORS[i], whiteGold * 0.7) : (i % 2 === 0 && veinProg > 0.35 ? '#7ee8ff' : STONE_COLORS[i]);
      const bx = -44 + i * 17;
      const by = 84;
      const reach = (65 + vStrength * 165) * clamp(0.25 + stLvl * 0.75 + veinProg * 0.4);
      const midX = bx + (r() - 0.5) * 30 + Math.sin(phaseRad(18, pulseT) + i * 1.2) * 3.5;
      const midY = by + reach * 0.52;
      const endX = bx + (r() - 0.5) * 42;
      const endY = by + reach;
      seg(g, [[bx, by], [midX, midY], [endX, endY]], (2.8 * vStrength + 0.9) * clamp(stLvl + 0.2), alpha(col, 0.85 * clamp(stLvl + 0.15)));
      if (stLvl > 0.15) glow(g, midX, midY, 22 * vStrength * stLvl, col, 0.3 * vStrength);
    }

    // Sweat bead sliding down wrist (s021)
    if (sweatProg > 0.02) {
      const swY = lerp(88, 268, ease.power2In(clamp(sweatProg)));
      const swX = -60 - (swY - 88) * 0.05;
      glow(g, swX, swY, 16, '#7ee8ff', 0.35);
      g.fillStyle = alpha('#bae6fd', 0.88);
      g.beginPath(); g.ellipse(swX, swY, 4.5, 8.5, 0.08, 0, TWO_PI); g.fill();
      circle(g, swX - 1.5, swY - 2.5, 1.8, '#ffffff');
    }
  }

  // --- Loose falling armor shard (s004 slow time 0.4x) ---
  if (!silhouette && looseShard > 0.02) {
    const p = clamp(looseShard);
    const sx = lerp(52, 132, p);
    const bounce = p > 0.72 ? Math.abs(Math.sin((p - 0.72) * 18)) * 18 * (1 - p) : 0;
    const sy = lerp(128, 360, ease.power2In(Math.min(1, p * 1.15))) - bounce;
    g.save();
    g.translate(sx, sy);
    g.rotate(p * 3.8);
    poly(g, [[-14, -8], [16, -4], [10, 12], [-10, 8]], '#b91c1c');
    seg(g, [[-14, -8], [16, -4]], 2.5, '#fbbf24');
    if (p < 0.75) glow(g, 0, 0, 18, '#f97316', 0.45 * (1 - p));
    g.restore();
  }

  // --- Full bracer shatter shards spiraling away (s007) ---
  if (!silhouette && shatterProg > 0.05) {
    const rs = rng(515);
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * TWO_PI + rs() * 0.4;
      const dist = shatterProg * (95 + rs() * 210);
      const sx = Math.cos(ang) * dist;
      const sy = 185 + Math.sin(ang) * dist * 0.75 + shatterProg * shatterProg * 140;
      const rot = shatterProg * (rs() - 0.5) * 14;
      g.save();
      g.translate(sx, sy);
      g.rotate(rot);
      g.globalAlpha = clamp(1 - shatterProg * 0.45);
      poly(g, [[-12, -9], [14, -6], [10, 10], [-9, 7]], i % 3 === 0 ? '#fbbf24' : '#991b1b');
      seg(g, [[-12, -9], [10, 10]], 1.8, '#fdba74');
      g.restore();
    }
  }

  // --- Palm / knuckle chassis ---
  rr(g, -78, -68, 156, 148, 24);
  g.fillStyle = silhouette ? '#05070c' : linGrad(g, -78, -68, 78, 80, ['#c81e1e', '#7f1d1d']);
  g.fill();
  if (!silhouette) {
    g.strokeStyle = whiteGold > 0.2 ? shade('#fbbf24', whiteGold * 0.65) : '#fbbf24';
    g.lineWidth = 4;
    g.stroke();
    // Form shadow on left edge
    rr(g, -74, -64, 34, 140, 16);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fill();
    // Knuckle gold plate + beveled rim highlight
    rr(g, -72, -62, 144, 42, 12);
    g.fillStyle = linGrad(g, -72, -62, 72, -20, ['#fde68a', '#b45309']);
    g.fill();
    seg(g, [[-66, -60], [66, -60]], 2, 'rgba(255,255,255,0.45)');
    if (crackGlow > 0.1) {
      seg(g, [[-28, -16], [6, 12], [-14, 46]], 2.6, alpha('#f97316', crackGlow * 0.85));
      seg(g, [[34, -18], [48, 18], [26, 56]], 2.2, alpha('#fdba74', crackGlow * 0.78));
    }
  }

  // --- Articulated fingers (snap pinch + optional loosen slip) ---
  const pinch = clamp(snapProg * (1 - slipProg * 0.65), 0, 1);
  for (const [fx, fh] of [[54, 72], [22, 86]]) {
    rr(g, fx - 14, -68 - fh * 0.55 - slipProg * 14, 28, fh * 0.65, 11);
    g.fillStyle = f('#991b1b'); g.fill();
    if (!silhouette) { g.strokeStyle = '#f59e0b'; g.lineWidth = 2.5; g.stroke(); }
  }
  // Index raised (opens out slightly if loosening grip)
  g.save();
  g.translate(-39, -68);
  g.rotate(lerp(0, -0.18, slipProg));
  rr(g, -15, -104, 30, 110, 12);
  g.fillStyle = f('#b91c1c'); g.fill();
  if (!silhouette) { g.strokeStyle = '#fbbf24'; g.lineWidth = 3; g.stroke(); seg(g, [[-8, -56], [8, -56]], 2, '#78350f'); }
  g.restore();

  // Middle finger
  g.save();
  g.translate(-12, -68);
  g.rotate(lerp(-0.05, 0.34, pinch));
  rr(g, -15, -118, 30, 122, 12);
  g.fillStyle = f('#b91c1c'); g.fill();
  if (!silhouette) { g.strokeStyle = '#fbbf24'; g.lineWidth = 3; g.stroke(); seg(g, [[-8, -62], [8, -62]], 2, '#78350f'); }
  g.restore();

  // Thumb
  g.save();
  g.translate(-74, 18);
  g.rotate(lerp(-0.45, 0.68, pinch));
  rr(g, -14, -95, 32, 102, 14);
  g.fillStyle = f('#dc2626'); g.fill();
  if (!silhouette) { g.strokeStyle = '#fcd34d'; g.lineWidth = 3; g.stroke(); }
  g.restore();

  // --- 6 Glowing Stones (sequential ignition + white-gold snap alignment + lens flare) ---
  const stonePos = [[-50, -40, 12], [-18, -44, 12], [16, -44, 12], [48, -40, 12], [0, 16, 19], [-56, 22, 12]];
  stonePos.forEach(([sx, sy, sr], idx) => {
    const lvl = clamp(stoneStates[idx] ?? 1);
    const baseCol = STONE_COLORS[idx];
    const col = whiteGold > 0 ? shade(baseCol, whiteGold * 0.78) : baseCol;
    if (!silhouette) {
      circle(g, sx, sy, sr + 3, '#1e293b');
      if (lvl > 0.04) {
        const stFlicker = crackGlow > 0.5 ? (0.78 + 0.22 * Math.sin(t * 23 + idx * 1.9)) : pulse;
        const flarePop = lvl > 0.1 && lvl < 0.98 ? Math.sin(lvl * Math.PI) * 1.3 : 0;
        const glowRad = sr * (3.6 + whiteGold * 2.2) * energy * lvl * stFlicker;
        glow(g, sx, sy, glowRad, col, (0.55 + whiteGold * 0.35) * energy * lvl);
        circle(g, sx, sy, sr, col);
        circle(g, sx - sr * 0.28, sy - sr * 0.28, sr * 0.36, '#ffffff');
        if (flarePop > 0.2 || whiteGold > 0.4) {
          lensFlare4(g, sx, sy, sr * (1.8 + flarePop * 1.6 + whiteGold * 1.2), '#fef9c3', clamp(flarePop * 0.65 + whiteGold * 0.45));
        }
      } else {
        circle(g, sx, sy, sr, '#334155');
      }
    } else {
      circle(g, sx, sy, sr + 2, '#05070c');
    }
  });

  // Snap contact corona when pinch > 0.85
  if (!silhouette && pinch > 0.85) {
    const bp = (pinch - 0.85) / 0.15;
    glow(g, -22, -92, 170 * bp, '#fef08a', 0.88);
    lensFlare4(g, -22, -92, 85 * bp, '#ffffff', 0.9);
  }
  g.restore();
}

// ============================================================================
// 2. CYAN CHEST CORE (Segmented Titanium Housing + Turbine + Fissures)
// ============================================================================
export function drawChestCore(g, cx, cy, r = 90, t = 0, stability = 1.0, silhouette = false, opt = {}) {
  const { overdrive = 0, phaseT = t } = opt;
  const flicker = stability < 0.45 ? (Math.sin(t * 44) > -0.35 ? 1 : 0.28) : 1;
  g.save();
  g.translate(cx, cy);
  if (silhouette) {
    circle(g, 0, 0, r * 1.08, '#05070c');
    g.restore();
    return;
  }

  const glowCol = overdrive > 0.3 ? '#bae6fd' : (stability < 0.3 ? '#f97316' : '#38bdf8');
  glow(g, 0, 0, r * (2.4 + overdrive * 1.4) * Math.max(0.25, stability) * flicker, glowCol, (0.55 + overdrive * 0.35) * flicker);
  // Outer titanium housing + specular ring rim
  circle(g, 0, 0, r * 1.08, '#0f172a');
  ring(g, 0, 0, r * 1.04, r * 0.08, '#475569');
  g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = Math.max(1.5, r * 0.025);
  g.beginPath(); g.arc(0, 0, r * 1.05, Math.PI * 1.15, Math.PI * 1.68); g.stroke();

  // Inner spinning turbine vanes (phase-locked k=12)
  const spin = phaseRad(12, phaseT) * (stability > 0.25 ? 1 : 0.35);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TWO_PI + spin;
    poly(g, [[0, 0], [Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56], [Math.cos(a + 0.32) * r * 0.52, Math.sin(a + 0.32) * r * 0.52]], 'rgba(15,23,42,0.55)');
  }

  // 10 radial coils
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TWO_PI + phaseRad(7, phaseT) * 0.2;
    const x0 = Math.cos(a) * r * 0.66, y0 = Math.sin(a) * r * 0.66;
    const x1 = Math.cos(a) * r * 0.96, y1 = Math.sin(a) * r * 0.96;
    const damaged = stability < 0.35 && i % 3 === 0;
    seg(g, [[x0, y0], [x1, y1]], r * 0.09, damaged ? '#ef4444' : '#cbd5e1');
  }

  // Glowing cyan plasma ring + center lens
  const coreBright = clamp(stability * 1.05 + overdrive * 0.5);
  ring(g, 0, 0, r * 0.72, r * 0.14, alpha('#38bdf8', 0.9 * flicker * clamp(coreBright + 0.2)));
  g.fillStyle = radGrad(g, 0, 0, 2, r * 0.58, [
    alpha('#ffffff', flicker * clamp(coreBright + 0.15)),
    alpha('#7ee8ff', 0.9 * flicker * clamp(coreBright + 0.15)),
    alpha('#0284c7', 0.65 * flicker),
  ]);
  g.beginPath(); g.arc(0, 0, r * 0.58, 0, TWO_PI); g.fill();

  // Overload discharge sparks & hairline thermal cracks
  if (stability < 0.45) {
    const rc = rng(602);
    for (let i = 0; i < 5; i++) {
      const a = rc() * TWO_PI + t * 8;
      seg(g, [[Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4], [Math.cos(a + 0.2) * r * 0.85, Math.sin(a + 0.2) * r * 0.85]], Math.max(1.5, r * 0.025), alpha('#ef4444', 0.85 * flicker));
    }
  }
  g.restore();
}

// ============================================================================
// 3. THE NIGHT PLAIN — ONE PERSISTENT WORLD (L0..L5 + Warm Dot + 900 Windows)
// ============================================================================
export function drawNightPlainSky(g, W, H, GY, t, opt = {}) {
  const { flash = 0, warmMix = 0, bokeh = 0 } = opt;
  const topCol = warmMix > 0 ? shade('#03050c', warmMix * 0.12) : (flash > 0.2 ? '#161430' : '#03050c');
  const midCol = warmMix > 0 ? '#181426' : (flash > 0.2 ? '#231838' : '#090f20');
  const botCol = warmMix > 0 ? '#2b1b16' : '#151226';
  g.fillStyle = linGrad(g, 0, 0, 0, GY, [topCol, midCol, botCol]);
  g.fillRect(-260, -260, W + 520, GY + 420);

  // L0 Stars (phase-locked twinkle k = 36; stay subtle & never turn into flat polka confetti on close-ups)
  const rs = rng(2026);
  for (let i = 0; i < 68; i++) {
    const sx = rs() * (W + 240) - 120;
    const sy = rs() * (GY * 0.72);
    const sr = (1.0 + rs() * 1.9) * (bokeh > 0 ? 1.35 : 1.0);
    const tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(phaseRad(36, t) + rs() * TWO_PI));
    circle(g, sx, sy, sr, alpha(i % 7 === 0 ? '#fde68a' : '#e2e8f0', tw * (bokeh > 0 ? 0.25 : 0.85)));
  }

  // L1 Nebula / atmospheric storm wisps (phase-locked slow phase k = 7)
  const nebX = W * 0.52 + Math.sin(phaseRad(7, t)) * 32;
  glow(g, nebX, GY * 0.36, 460, warmMix > 0.3 ? '#f59e0b' : '#4f46e5', 0.14);
  glow(g, W * 0.26, GY * 0.55, 380, '#0284c7', 0.10);
}

// The Warm Dot plant/payoff — horizon x=820, y=1540, r=9px, flicker k=9
export function drawWarmDot(g, t, x = 820, y = 1540, intensity = 1, bokehRadius = 0) {
  if (intensity <= 0.01) return;
  const flk = 0.84 + 0.16 * Math.sin(phaseRad(9, t)) * Math.cos(phaseRad(18, t) * 0.5);
  const a = clamp(intensity * flk);
  if (bokehRadius > 0) {
    glow(g, x, y, bokehRadius * 2.4, '#f59e0b', 0.42 * a);
    circle(g, x, y, bokehRadius, alpha('#fde68a', 0.38 * a));
    return;
  }
  glow(g, x, y, 64 * clamp(intensity), '#f59e0b', 0.62 * a);
  glow(g, x, y, 22, '#fef08a', 0.85 * a);
  circle(g, x, y, 9, alpha('#fef3c7', 0.96 * a));
}

// L2 Far Horizon (~900 lit windows, tiny moving cars, blinking aircraft, Wave Blackout / Relight, Warm Dot)
export function drawNightPlainHorizon(g, W, H, GY, t, opt = {}) {
  const {
    cityLit = 1,           // 0 = completely dark, 1 = fully lit
    waveMode = 'all',      // 'all' | 'offWave' (R->L s016) | 'onWave' (L->R s018)
    waveProg = 1,          // 0..1
    warmDot = true,
    warmDotIntensity = 1,
    warmDotX = 820,
    warmDotY = 1540,
    bokeh = 0,
    softGlow = 0,
  } = opt;

  const drawContent = (ctx) => {
    const rb = rng(404);
    const towerCount = 26;
    const colW = (W + 240) / towerCount;
    // Far horizon towers spanning X = -120..W+120
    for (let i = 0; i < towerCount; i++) {
      const bx = -120 + i * colW;
      const bw = colW + 4;
      const bh = 160 + rb() * 340 + (i % 5 === 2 ? 120 : 0);
      const topY = GY - bh - 35;
      ctx.fillStyle = i % 2 === 0 ? '#060913' : '#080c19';
      ctx.fillRect(bx, topY, bw, bh + 45);
      // Stepped spire
      if (i % 4 === 1) {
        ctx.fillRect(bx + bw * 0.35, topY - 38, bw * 0.3, 38);
      }

      // ~900 dense lit windows across the 26 towers (~35 windows/tower)
      const cols = 4;
      const rows = Math.max(4, Math.floor((bh - 30) / 24));
      const padX = (bw - 8) / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rb() < 0.28) continue; // natural dark office gaps
          const wx = bx + 5 + c * padX;
          const wy = topY + 14 + r * 22;
          const normX = clamp((wx + 120) / (W + 240));
          let lit = cityLit;
          if (waveMode === 'offWave') lit = normX > 1 - waveProg ? 0 : 1;
          else if (waveMode === 'onWave') lit = normX <= waveProg ? 1 : 0;

          if (lit > 0.05) {
            const warmTint = rb() < 0.72 ? '#fde68a' : (rb() < 0.5 ? '#bae6fd' : '#fca5a5');
            ctx.fillStyle = alpha(warmTint, (0.45 + 0.4 * rb()) * lit);
            ctx.fillRect(wx, wy, 4.5, 9);
          }
        }
      }

      // Blinking aircraft beacon on tall spires (phase-locked k = 36)
      if (i % 6 === 2 && cityLit > 0.1) {
        const strobe = Math.sin(phaseRad(36, t) + i) > 0.65 ? 1 : 0.15;
        const litHere = waveMode === 'offWave' ? (clamp((bx + 120) / (W + 240)) > 1 - waveProg ? 0 : 1) : cityLit;
        if (litHere > 0.1) circle(ctx, bx + bw * 0.5, topY - 40, 2.8, alpha('#ef4444', strobe * litHere));
      }
    }

    // Tiny highway headlights/taillights gliding along base (phase-locked k = 12)
    if (cityLit > 0.1 && (waveMode !== 'offWave' || waveProg < 0.95)) {
      const roadY = GY - 18;
      const hwLit = waveMode === 'offWave' ? (1 - waveProg) : (waveMode === 'onWave' ? waveProg : cityLit);
      for (let c = 0; c < 18; c++) {
        const dir = c % 2 === 0 ? 1 : -1;
        const wrapW = W + 240;
        const rawX = (c * 95 + (t / LOOP_T) * 1 * wrapW * dir);
        const cx = ((rawX % wrapW) + wrapW) % wrapW - 120;
        circle(ctx, cx, roadY + (dir > 0 ? 0 : 4), 2.2, alpha(dir > 0 ? '#fef3c7' : '#ef4444', 0.75 * hwLit));
      }
    }

    if (softGlow > 0) glow(ctx, W * 0.5, GY - 220, 460, '#7ee8ff', 0.22 * softGlow);
    if (warmDot) drawWarmDot(ctx, t, warmDotX, warmDotY, warmDotIntensity, bokeh > 0 ? 22 : 0);
  };

  if (bokeh > 0.5) {
    blurLayer(g, bokeh, drawContent);
  } else {
    drawContent(g);
  }
}

// L3 Mid shattered pylons & ruins
export function drawNightPlainRuins(g, W, H, GY, t, opt = {}) {
  const { fireGlow = 0.16, bokeh = 0 } = opt;
  const drawContent = (ctx) => {
    const r = rng(709);
    for (let i = 0; i < 8; i++) {
      const px = -60 + i * 168 + (r() - 0.5) * 28;
      const ph = 75 + r() * 145;
      const tilt = (r() - 0.5) * 32;
      poly(ctx, [[px, GY + 8], [px + 10 + tilt, GY - ph], [px + 28 + tilt, GY - ph + 12], [px + 34, GY + 8]], '#0b0e1a');
      if (i % 2 === 0) seg(ctx, [[px + 18, GY + 4], [px + 22 + tilt * 1.4, GY - ph - 36]], 5.5, '#1b2436');
    }
    if (fireGlow > 0.01) {
      glow(ctx, W * 0.2, GY - 15, 290, '#ef4444', fireGlow);
      glow(ctx, W * 0.82, GY - 20, 250, '#f97316', fireGlow * 0.85);
    }
  };
  if (bokeh > 0.5) blurLayer(g, bokeh, drawContent);
  else drawContent(g);
}

// L4 Ground plane (GY = 1760) with glowing cracks & optional impact shock ring
export function drawNightPlainGround(g, W, H, GY, t, opt = {}) {
  const { crackIntensity = 0.55, impactRing = 0, darkRing = 0, originX = 540 } = opt;
  g.fillStyle = linGrad(g, 0, GY, 0, H + 180, ['#141724', '#090b12', '#040508']);
  g.fillRect(-260, GY, W + 520, H - GY + 260);
  seg(g, [[-260, GY], [W + 260, GY]], 4, '#293548');

  if (crackIntensity > 0.02) {
    const r = rng(909);
    for (let i = 0; i < 11; i++) {
      const x0 = -20 + i * 108 + (r() - 0.5) * 24;
      const y0 = GY + 16 + r() * 84;
      seg(g, [[x0, y0], [x0 + 24, y0 + 20], [x0 + 56, y0 + 10]], 2.6, alpha('#f97316', 0.65 * crackIntensity));
    }
  }
  if (impactRing > 0.02) {
    const rad = lerp(24, 520, ease.power2Out(impactRing));
    const a = clamp(1 - impactRing * 0.75);
    g.save();
    g.strokeStyle = alpha('#fb923c', 0.8 * a); g.lineWidth = 5 * (1 - impactRing * 0.5);
    g.beginPath(); g.ellipse(originX, GY + 12, rad, rad * 0.22, 0, 0, TWO_PI); g.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TWO_PI;
      const x1 = originX + Math.cos(ang) * rad * 0.92;
      const y1 = GY + 12 + Math.sin(ang) * rad * 0.2;
      seg(g, [[originX, GY + 12], [x1, y1]], 2.2, alpha('#f97316', 0.65 * a));
    }
    g.restore();
  }
  if (darkRing > 0.02) {
    const rad = lerp(20, 620, ease.expoOut(darkRing));
    ring(g, originX, GY - 180, rad, 12 * (1 - darkRing * 0.7), alpha('#020307', 0.85 * (1 - darkRing)));
  }
}

// L5 Foreground rising embers/dust (phase-locked on T = 28.76s, k = 18 horizontal wave, 1-2 full wrap cycles)
export function drawNightPlainEmbers(g, W, H, t, opt = {}) {
  const { opacity = 0.82, calm = 0 } = opt;
  const r = rng(1234);
  const wrapH = H + 120;
  for (let i = 0; i < 32; i++) {
    const x0 = r() * (W + 120) - 60;
    const y0 = r() * wrapH;
    const cycles = 1 + (i % 2); // exact integer wraps per 28.76s loop
    const y = ((y0 - (t / LOOP_T) * cycles * wrapH) % wrapH + wrapH) % wrapH - 60;
    const x = x0 + Math.sin(phaseRad(18, t) + i * 0.8) * (calm ? 10 : 28);
    const rad = (1.6 + r() * 2.5) * (calm ? 0.75 : 1);
    const col = i % 3 === 0 ? '#7ee8ff' : (i % 2 === 0 ? '#fbbf24' : '#f97316');
    circle(g, x, y, rad, alpha(col, opacity * (calm ? 0.55 : 0.85)));
  }
}

// ============================================================================
// 4. HOME DOORWAY + BREATH FOG + HINGES + DOORMAT + MOTHS + MAYA SILHOUETTE
// ============================================================================
export function drawHomeDoorway(g, cx, cy, s = 1, t = 0, lightOn = true, silhouette = false, opt = {}) {
  const { mayaWave = 0, breathFog = 0, mayaVisible = 1 } = opt;
  const f = (c) => (silhouette ? '#05070c' : c);
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  // Continuing plain cracks at porch edges
  if (!silhouette) {
    seg(g, [[-195, 204], [-145, 212], [-115, 204]], 2.2, 'rgba(249,115,22,0.35)');
    seg(g, [[122, 204], [158, 214], [192, 206]], 2.2, 'rgba(249,115,22,0.35)');
  }
  // Frame & door slab (bottom at y = +200)
  rr(g, -118, -210, 236, 410, 8); g.fillStyle = f('#1e293b'); g.fill();
  rr(g, -100, -192, 200, 392, 4);
  g.fillStyle = silhouette ? '#05070c' : linGrad(g, -100, -192, 100, 200, ['#633f24', '#3b2413']);
  g.fill();

  if (!silhouette) {
    // Vertical wood grain planks + recessed lower paneling
    for (let px = -76; px <= 76; px += 38) {
      seg(g, [[px, -190], [px, 196]], 1.4, 'rgba(20,10,4,0.38)');
    }
    rr(g, -74, -18, 62, 178, 4); g.fillStyle = 'rgba(20,10,4,0.32)'; g.fill();
    rr(g, 12, -18, 62, 178, 4); g.fill();
    // Tarnished brass hinges
    for (const hy of [-135, 110]) {
      rr(g, -103, hy, 10, 26, 2); g.fillStyle = '#b45309'; g.fill();
    }
    // Threshold sill & woven doormat
    rr(g, -110, 194, 220, 12, 2); g.fillStyle = '#475569'; g.fill();
    poly(g, [[-82, 206], [82, 206], [96, 238], [-96, 238]], '#78350f');
    seg(g, [[-76, 222], [76, 222]], 3, 'rgba(251,191,36,0.28)');

    // Frosted interior window + MAYA silhouette & hand on glass + breath condensation fog
    rr(g, -68, -162, 136, 118, 6);
    g.fillStyle = lightOn ? linGrad(g, 0, -162, 0, -44, ['#fef08a', '#f59e0b']) : '#0f172a';
    g.fill();
    if (lightOn && mayaVisible > 0.05) {
      g.save();
      rr(g, -68, -162, 136, 118, 6);
      g.clip();
      g.globalAlpha *= mayaVisible;
      // Warm MAYA head/shoulder silhouette + ponytail behind glass
      circle(g, -20, -130, 14, 'rgba(38,20,14,0.72)');
      circle(g, -34, -134, 8, 'rgba(38,20,14,0.68)');
      poly(g, [[-44, -84], [4, -84], [10, -44], [-48, -44]], 'rgba(38,20,14,0.74)');
      // Raised palm & fingers lowering on beat
      const handY = lerp(-86, -124, clamp(mayaWave));
      seg(g, [[-4, -70], [18, handY]], 7, 'rgba(38,20,14,0.72)');
      circle(g, 20, handY - 3, 7.5, 'rgba(38,20,14,0.78)');
      // Breath condensation halo on cold outer glass
      if (breathFog > 0.02) {
        g.fillStyle = radGrad(g, -10, -112, 2, 34 * breathFog, ['rgba(255,255,255,0.42)', 'rgba(255,255,255,0)']);
        circle(g, -10, -112, 34 * breathFog, g.fillStyle);
      }
      g.restore();
    }
    rr(g, -68, -162, 136, 118, 6);
    g.strokeStyle = '#291a0e'; g.lineWidth = 4; g.stroke();
    // Brass doorknob + keyhole plate
    rr(g, 58, -4, 20, 38, 6); g.fillStyle = '#b45309'; g.fill();
    circle(g, 68, 12, 10, '#fbbf24');
    circle(g, 66, 9, 3, '#fef3c7');
    // Porch lantern + orbiting moths
    circle(g, 0, -242, 16, lightOn ? '#fef08a' : '#334155');
    if (lightOn) {
      glow(g, 0, -242, 175, '#fbbf24', 0.45);
      for (let m = 0; m < 4; m++) {
        const ang = t * (2.6 + m * 0.7) + m * 1.6;
        const mx = Math.cos(ang) * (24 + m * 9);
        const my = -242 + Math.sin(ang * 1.3) * (12 + m * 5);
        circle(g, mx, my, 2.1, '#fef3c7');
      }
    }
  }
  g.restore();
}

// ============================================================================
// 5. BRAIDED WRISTBAND ON HERO'S FREE HAND (s011 macro)
// ============================================================================
export function drawWristbandMacro(g, cx, cy, s = 1, t = 0, clench = 0.5) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  const close = ease.power2Out(clamp(clench));
  // Dark ink forearm + amber/cyan dual rim light
  seg(g, [[-175, 118], [4, 16]], 48, '#0a0c16');
  seg(g, [[-175, 96], [-2, -2]], 4, alpha('#fbbf24', 0.78));
  seg(g, [[-165, 138], [6, 36]], 3, alpha('#7ee8ff', 0.5));
  // Braided amber & crimson cord wrapping wrist
  for (let i = -3; i <= 3; i++) {
    const x = -54 + i * 7;
    const col = i % 2 === 0 ? '#f59e0b' : '#b91c1c';
    seg(g, [[x, 10], [x + 14, 60]], 7, col);
    seg(g, [[x + 4, 16], [x + 12, 52]], 2, '#fde68a');
  }
  // Free trailing braid strings
  seg(g, [[-44, 58], [-58, 92]], 4, '#f59e0b');
  seg(g, [[-34, 60], [-38, 98]], 4, '#b91c1c');
  // Palm + articulated fingers + curled thumb closing around wristband/palm
  rr(g, -6, -34, 74, 68, 22); g.fillStyle = '#0a0c16'; g.fill();
  g.strokeStyle = alpha('#fbbf24', 0.65); g.lineWidth = 3; g.stroke();
  for (let fi = 0; fi < 4; fi++) {
    const fy = -26 + fi * 17;
    const curl = lerp(42, 16, close);
    rr(g, 38, fy, curl, 14, 7); g.fillStyle = '#14192b'; g.fill();
    g.strokeStyle = alpha('#fbbf24', 0.45); g.lineWidth = 1.8; g.stroke();
  }
  // Thumb folded across knuckles
  seg(g, [[12, -32], [lerp(36, 48, close), lerp(-48, -10, close)]], 16, '#0f1220');
  seg(g, [[12, -37], [lerp(36, 48, close), lerp(-53, -15, close)]], 3, alpha('#fbbf24', 0.7));
  glow(g, -20, 26, 95, '#fbbf24', 0.24);
  g.restore();
}

// ============================================================================
// 6. FOREARM ENERGY VEIN SURGE MACRO (s005 creeping horror)
// ============================================================================
export function drawArmVeinSurge(g, cx, cy, s = 1, t = 0, crawlProg = 0.5, silhouette = false) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  // Sleeve base (3D shaded royal blue #1e56a0) + cylindrical dark-ink forearm
  poly(g, [[-68, -220], [68, -220], [56, -10], [-56, -10]], silhouette ? '#05070c' : linGrad(g, -64, 0, 64, 0, ['#103263', '#1e56a0', '#163f7d']));
  poly(g, [[-46, -12], [46, -12], [38, 220], [-38, 220]], silhouette ? '#05070c' : linGrad(g, -44, 0, 44, 0, ['#05060b', '#0d1220', '#06080f']));
  if (!silhouette) {
    // Singed cuff fibers & thin rising smoke curls
    seg(g, [[-56, -10], [56, -10]], 8, '#122c54');
    const r = rng(912);
    const tipY = lerp(210, -180, clamp(crawlProg));
    glow(g, 0, tipY + 25, 95, '#a855f7', 0.26);
    for (let i = 0; i < 7; i++) {
      const xBase = -26 + i * 9;
      const midX = xBase + Math.sin(t * 9 + i) * 14;
      const col = i % 2 === 0 ? '#7ee8ff' : '#a855f7';
      seg(g, [[xBase, 220], [midX, (220 + tipY) * 0.5], [xBase + (r() - 0.5) * 28, tipY]], 3.2, col);
      glow(g, midX, tipY + 18, 28, col, 0.36);
    }
    for (let e = 0; e < 6; e++) {
      const ex = -44 + e * 18;
      circle(g, ex, -10 + Math.sin(t * 16 + e) * 3, 3, '#f97316');
      // Rising translucent smoke tendril
      const sy = -22 - ((t * 40 + e * 15) % 65);
      seg(g, [[ex, -14], [ex + Math.sin(t * 4 + e) * 10, (sy - 14) * 0.5], [ex - Math.cos(t * 3 + e) * 12, sy]], 5, 'rgba(148,163,184,0.22)');
    }
  }
  g.restore();
}

// ============================================================================
// 7. REAL-TIME CORE OVERLOAD HUD (HUD zone Y=400, isTitle:false, dissolves 0.3s)
// ============================================================================
export function drawCoreTimerHUD(g, cx, cy, rad, remSec, maxSec = 3.0, alphaVal = 1) {
  if (alphaVal <= 0.01) return;
  const frac = clamp(remSec / maxSec, 0, 1);
  const danger = remSec <= 1.25;
  g.save();
  g.globalAlpha *= alphaVal;
  ring(g, cx, cy, rad, 10, 'rgba(255,255,255,0.14)');
  g.strokeStyle = danger ? '#ef4444' : '#38bdf8';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + TWO_PI * frac);
  g.stroke();
  text(g, `${remSec.toFixed(2)}`, cx, cy + 8, { size: 46, weight: 900, color: '#f8fafc', align: 'center', font: FONTS.title, isTitle: false });
  text(g, 'CORE OVERLOAD', cx, cy + rad + 34, { size: 26, weight: 800, color: danger ? '#ef4444' : '#7ee8ff', align: 'center', font: FONTS.ui, spacing: 3, isTitle: false });
  g.restore();
}
