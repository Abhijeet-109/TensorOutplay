/**
 * Tensor Outplay — Premium Rebrand Banner
 * 2560×1440 YouTube Channel Art
 * 
 * Design philosophy: Minimalist luxury, NOT space/sci-fi.
 * Lead with TENSOR OUTPLAY brand, (T) emblem, premium typography.
 * NO "WHAT IF?" as hero text. NO Earth. NO conspiracy boards.
 * 
 * Visual Language: Dark charcoal base, warm gold accents,
 * subtle geometric arcs, editorial typography.
 */

import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const W = 2560, H = 1440;
// YouTube mobile safe zone (centered)
const SAFE_W = 1546, SAFE_H = 423;
const SAFE_X = (W - SAFE_W) / 2;  // 507
const SAFE_Y = (H - SAFE_H) / 2;  // 508.5

const html = `<!DOCTYPE html>
<html><head>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:${W}px; height:${H}px; overflow:hidden; background:#0a0a0a; }
  canvas { display:block; }
</style>
</head><body>
<canvas id="c" width="${W}" height="${H}"></canvas>
<script>
const W=${W}, H=${H};
const SAFE_W=${SAFE_W}, SAFE_H=${SAFE_H};
const SAFE_X=${SAFE_X}, SAFE_Y=${SAFE_Y};

const c = document.getElementById('c');
const g = c.getContext('2d');

// === COLOR PALETTE ===
const GOLD_LIGHT   = '#f5d68a';
const GOLD         = '#d4af5a';
const GOLD_DIM     = '#8a7033';
const CREAM        = '#f4efe6';
const BLUE_BRAND   = '#1e56a0';

// === BACKGROUND: Rich dark charcoal with subtle royal-blue & warm-gold depth ===
function drawBackground() {
  const bg = g.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.75);
  bg.addColorStop(0, '#181920');
  bg.addColorStop(0.5, '#101116');
  bg.addColorStop(1, '#08090c');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Subtle royal-blue studio glow on left (ties to MC hoodie)
  const blueGlow = g.createRadialGradient(W * 0.25, H * 0.5, 0, W * 0.25, H * 0.5, 680);
  blueGlow.addColorStop(0, 'rgba(30, 86, 160, 0.14)');
  blueGlow.addColorStop(1, 'rgba(30, 86, 160, 0)');
  g.fillStyle = blueGlow;
  g.fillRect(0, 0, W, H);

  // Subtle warm-gold studio glow on center-right
  const warmGlow = g.createRadialGradient(W * 0.62, H * 0.5, 0, W * 0.62, H * 0.5, 580);
  warmGlow.addColorStop(0, 'rgba(212, 175, 90, 0.10)');
  warmGlow.addColorStop(1, 'rgba(212, 175, 90, 0)');
  g.fillStyle = warmGlow;
  g.fillRect(0, 0, W, H);

  // Ultra-subtle architectural grid (desktop/TV bleed area)
  g.strokeStyle = 'rgba(255, 255, 255, 0.022)';
  g.lineWidth = 1;
  const step = 80;
  for (let x = 0; x <= W; x += step) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
  }
  for (let y = 0; y <= H; y += step) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
}

// === GEOMETRIC ARCS — Clean, visible luxury framing ===
function drawArcs() {
  // Top-left sweeping arc
  g.strokeStyle = 'rgba(212, 175, 90, 0.22)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(140, 120, 480, 0, Math.PI * 0.65);
  g.stroke();

  g.strokeStyle = 'rgba(30, 86, 160, 0.28)';
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(140, 120, 560, 0.05, Math.PI * 0.58);
  g.stroke();

  // Bottom-right sweeping arc
  g.strokeStyle = 'rgba(212, 175, 90, 0.22)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(W - 140, H - 120, 480, Math.PI, Math.PI * 1.65);
  g.stroke();

  g.strokeStyle = 'rgba(212, 175, 90, 0.10)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(W - 140, H - 120, 560, Math.PI * 1.05, Math.PI * 1.58);
  g.stroke();

  // Subtle horizontal hairline framing the mobile safe band (desktop/TV)
  const lineGrad = g.createLinearGradient(0, 0, W, 0);
  lineGrad.addColorStop(0, 'rgba(212,175,90,0)');
  lineGrad.addColorStop(0.2, 'rgba(212,175,90,0.18)');
  lineGrad.addColorStop(0.5, 'rgba(212,175,90,0.06)');
  lineGrad.addColorStop(0.8, 'rgba(212,175,90,0.18)');
  lineGrad.addColorStop(1, 'rgba(212,175,90,0)');
  g.strokeStyle = lineGrad;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(0, SAFE_Y); g.lineTo(W, SAFE_Y);
  g.moveTo(0, SAFE_Y + SAFE_H); g.lineTo(W, SAFE_Y + SAFE_H);
  g.stroke();
}

// === (T) EMBLEM — Brushed gold bevelled brand mark ===
function drawEmblem(cx, cy, r) {
  const grad = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, GOLD_LIGHT);
  grad.addColorStop(0.5, GOLD);
  grad.addColorStop(1, GOLD_DIM);

  // Soft outer halo
  const glow = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.8);
  glow.addColorStop(0, 'rgba(212, 175, 90, 0.16)');
  glow.addColorStop(1, 'rgba(212, 175, 90, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(cx, cy, r * 1.8, 0, Math.PI * 2);
  g.fill();

  // Outer ring
  g.strokeStyle = grad;
  g.lineWidth = 10;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();

  // Crisp geometric T
  g.fillStyle = grad;
  const barW = r * 1.05;
  const barH = r * 0.22;
  const stemW = r * 0.25;
  const stemH = r * 0.92;
  const topY = cy - r * 0.46;
  g.fillRect(cx - barW / 2, topY, barW, barH);
  g.fillRect(cx - stemW / 2, topY + barH - 1, stemW, stemH - barH + 1);
}

// === CENTERED TYPOGRAPHY LOCKUP (Guaranteed inside 1546x423 safe zone) ===
function drawBrandLockup() {
  const cy = H / 2;
  // Lockup spans roughly x = 760 to x = 1800 (centered around W/2 = 1280)
  const emblemX = W / 2 - 365;
  drawEmblem(emblemX, cy, 84);

  const textX = emblemX + 145;

  // TENSOR OUTPLAY — bold, clean, editorial
  g.textAlign = 'left';
  g.textBaseline = 'middle';

  g.font = '800 84px "Segoe UI", "Montserrat", Arial, sans-serif';
  const tensorW = g.measureText('TENSOR ').width;
  g.fillStyle = CREAM;
  g.fillText('TENSOR ', textX, cy - 26);

  const goldGrad = g.createLinearGradient(textX + tensorW, cy - 70, textX + tensorW + 380, cy + 20);
  goldGrad.addColorStop(0, GOLD_LIGHT);
  goldGrad.addColorStop(0.6, GOLD);
  goldGrad.addColorStop(1, '#c4963e');
  g.fillStyle = goldGrad;
  g.fillText('OUTPLAY', textX + tensorW, cy - 26);

  // Subtle divider line
  const outplayW = g.measureText('OUTPLAY').width;
  const totalTitleW = tensorW + outplayW;
  g.strokeStyle = 'rgba(212, 175, 90, 0.45)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(textX, cy + 30);
  g.lineTo(textX + totalTitleW, cy + 30);
  g.stroke();

  // Tagline — cleanly inside safe zone width
  g.fillStyle = 'rgba(244, 239, 230, 0.72)';
  g.font = '600 24px "Segoe UI", Arial, sans-serif';
  g.fillText('T H I N K   D I F F E R E N T   •   P L A Y   B E Y O N D', textX, cy + 68);
}

// === SUBTLE TEXTURE — Film grain ===
function drawGrain() {
  const imgData = g.getImageData(0, 0, W, H);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const noise = (Math.random() - 0.5) * 6;
    d[i]   += noise;
    d[i+1] += noise;
    d[i+2] += noise;
  }
  g.putImageData(imgData, 0, 0);
}

// === SAFE ZONE OVERLAY (for preview version) ===
function drawSafeZone() {
  g.strokeStyle = 'rgba(255,100,100,0.65)';
  g.lineWidth = 2;
  g.setLineDash([10, 5]);
  g.strokeRect(SAFE_X, SAFE_Y, SAFE_W, SAFE_H);
  g.setLineDash([]);

  g.fillStyle = 'rgba(255,100,100,0.8)';
  g.font = '18px monospace';
  g.textAlign = 'left';
  g.textBaseline = 'bottom';
  g.fillText('Mobile Safe Zone (1546×423)', SAFE_X + 10, SAFE_Y - 10);

  g.strokeStyle = 'rgba(100,200,255,0.3)';
  g.lineWidth = 1;
  g.setLineDash([5, 10]);
  g.strokeRect(W*0.05, H*0.05, W*0.9, H*0.9);
  g.setLineDash([]);
}

// === RENDER ===
function render(showGuides = false) {
  drawBackground();
  drawArcs();
  drawBrandLockup();
  drawGrain();

  if (showGuides) {
    drawSafeZone();
  }
}

// Render clean version first
render(false);

// Signal ready
window.__RENDERED = true;
window.__renderWithGuides = function() {
  g.clearRect(0, 0, W, H);
  render(true);
};
</script>
</body></html>`;

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  
  await page.setContent(html, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__RENDERED === true, { timeout: 10000 });
  await page.waitForTimeout(500);

  // Save clean banner
  const bannerPath = path.join(__dirname, 'Banner_Tensor_Outplay_v3.png');
  await page.screenshot({ path: bannerPath, type: 'png' });
  console.log('Banner saved:', bannerPath);

  // Save with safe zone guides
  await page.evaluate(() => window.__renderWithGuides());
  await page.waitForTimeout(200);
  const guidePath = path.join(__dirname, 'Banner_SafeZone_v3.png');
  await page.screenshot({ path: guidePath, type: 'png' });
  console.log('Safe zone preview saved:', guidePath);

  await browser.close();
  console.log('Done!');
}

main().catch(err => { console.error(err); process.exit(1); });
