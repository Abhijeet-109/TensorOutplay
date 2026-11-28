import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = 'E:/Youtube/Stick Man Story Generation/Channel_Branding';
const BANNER_SRC = 'C:/Users/abhijeet/.gemini/antigravity/brain/a42c5da8-f892-4bba-8cfa-a6b39c8789bf/banner_tensor_outplay_16x9_v2_1795633252936.jpg';
const LOGO_SRC = 'C:/Users/abhijeet/.gemini/antigravity/brain/a42c5da8-f892-4bba-8cfa-a6b39c8789bf/logo_tensor_outplay_1x1_1795633193290.jpg';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };

const bannerDataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(BANNER_SRC).toString('base64');
const logoDataUrl = 'data:image/jpeg;base64,' + fs.readFileSync(LOGO_SRC).toString('base64');

const HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000}</style></head>
<body>
  <canvas id="banner" width="2560" height="1440"></canvas>
  <canvas id="guide" width="2560" height="1440"></canvas>
  <canvas id="rigcheck" width="1600" height="560"></canvas>
  <script type="module">
    import { E } from './engine/core.js';
    import { STYLES } from './engine/styles.js';
    import { drawFigure, bigFace, POSES, walkPose } from './engine/rig2d.js';
    E.style = STYLES.dusk;

    async function loadFonts() {
      for (const [fam, w, file] of [
        ['Nunito', '900', 'nunito/files/nunito-latin-900-normal.woff2'],
        ['Nunito', '800', 'nunito/files/nunito-latin-800-normal.woff2']
      ]) {
        try {
          const ff = new FontFace(fam, 'url(/node_modules/@fontsource/' + file + ')', { weight: w });
          await ff.load(); document.fonts.add(ff);
        } catch {}
      }
    }

    function loadImg(src) {
      return new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = src;
      });
    }

    function drawBannerCanvas(g, srcImg, showGuides = false) {
      const W = 2560, H = 1440;
      // 1. Deep obsidian-midnight space background across full 2560x1440 TV area
      const bg = g.createRadialGradient(W * 0.5, H * 0.5, 120, W * 0.5, H * 0.5, 1450);
      bg.addColorStop(0, '#0f1c3d');
      bg.addColorStop(0.45, '#070c1c');
      bg.addColorStop(1, '#03040a');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Deterministic starfield across TV top/bottom & outer bands
      for (let i = 0; i < 190; i++) {
        const sx = ((i * 7919) % W);
        const sy = ((i * 6271) % H);
        const sr = (i % 5 === 0) ? 2.4 : (i % 2 === 0 ? 1.5 : 0.9);
        const sa = 0.25 + ((i * 37) % 60) / 100;
        g.fillStyle = i % 7 === 0 ? \`rgba(126,232,255,\${sa})\` : i % 11 === 0 ? \`rgba(255,210,120,\${sa})\` : \`rgba(255,255,255,\${sa})\`;
        g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
      }

      // Helper to stamp softly feathered slice (supports edge feather or radial oval mask, zero hard rectangles)
      const sw = srcImg.naturalWidth, sh = srcImg.naturalHeight;
      function drawFeatheredSlice(sxRatio, syRatio, swRatio, shRatio, dx, dy, dw, dh, opts = {}) {
        const { feather = 0.22, radial = false, botFadeStart = 1.0 } = typeof opts === 'number' ? { feather: opts } : opts;
        const tmp = document.createElement('canvas');
        tmp.width = Math.round(dw); tmp.height = Math.round(dh);
        const tg = tmp.getContext('2d');
        tg.drawImage(srcImg, sw * sxRatio, sh * syRatio, sw * swRatio, sh * shRatio, 0, 0, tmp.width, tmp.height);

        tg.globalCompositeOperation = 'destination-in';
        if (radial) {
          const rx = tmp.width * 0.5, ry = tmp.height * 0.5;
          const rg = tg.createRadialGradient(rx, ry * 0.92, Math.min(rx, ry) * 0.35, rx, ry, Math.max(rx, ry) * 0.98);
          rg.addColorStop(0, 'rgba(0,0,0,1)');
          rg.addColorStop(0.68, 'rgba(0,0,0,0.98)');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          tg.fillStyle = rg;
          tg.fillRect(0, 0, tmp.width, tmp.height);
        } else {
          const hg = tg.createLinearGradient(0, 0, tmp.width, 0);
          hg.addColorStop(0, 'rgba(0,0,0,0)');
          hg.addColorStop(feather, 'rgba(0,0,0,1)');
          hg.addColorStop(1 - feather, 'rgba(0,0,0,1)');
          hg.addColorStop(1, 'rgba(0,0,0,0)');
          tg.fillStyle = hg;
          tg.fillRect(0, 0, tmp.width, tmp.height);

          const vg = tg.createLinearGradient(0, 0, 0, tmp.height);
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(feather, 'rgba(0,0,0,1)');
          vg.addColorStop(1 - feather, 'rgba(0,0,0,1)');
          vg.addColorStop(1, 'rgba(0,0,0,0)');
          tg.fillStyle = vg;
          tg.fillRect(0, 0, tmp.width, tmp.height);
        }

        if (botFadeStart < 1.0) {
          const bg2 = tg.createLinearGradient(0, tmp.height * botFadeStart, 0, tmp.height);
          bg2.addColorStop(0, 'rgba(0,0,0,1)');
          bg2.addColorStop(1, 'rgba(0,0,0,0)');
          tg.fillStyle = bg2;
          tg.fillRect(0, 0, tmp.width, tmp.height);
        }

        g.drawImage(tmp, dx, dy);
      }

      // 2. DESKTOP LEFT WING: Glowing Night-Side Earth Horizon ONLY (extra soft top/right feather for TV smoothness)
      drawFeatheredSlice(0.0, 0.27, 0.132, 0.68, -20, 445, 570, 535, { feather: 0.38, botFadeStart: 0.68 });
      const bridgeL = g.createRadialGradient(480, 720, 20, 480, 720, 340);
      bridgeL.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
      bridgeL.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = bridgeL; g.fillRect(140, 380, 680, 680);

      // 3. DESKTOP RIGHT WING: Clean sci-fi anomalies with ZERO stray letters
      // Glowing mushroom cloud horizon (upper sky band only: sy 0.01..0.215 avoids all letters below)
      drawFeatheredSlice(0.465, 0.01, 0.20, 0.205, 1985, 505, 340, 215, { feather: 0.32 });
      // UFO beam + floating astronaut helmet on far right wing
      drawFeatheredSlice(0.878, 0.23, 0.122, 0.56, 2225, 485, 325, 455, { feather: 0.28, botFadeStart: 0.80 });

      // Subtle atmospheric right color balance glow bridging center title -> right wing
      const glowR = g.createRadialGradient(2190, 700, 40, 2190, 700, 460);
      glowR.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
      glowR.addColorStop(0.5, 'rgba(255, 160, 40, 0.09)');
      glowR.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = glowR; g.fillRect(1730, 240, 830, 920);

      // 4. CENTER MOBILE/DESKTOP SAFE ZONE (1546 x 423 => X: 507..2053, Y: 508..931)
      // Natural shoulder-blended MC mascot bust (extra soft edge blend so zero boundary shows on TV)
      drawFeatheredSlice(0.135, 0.128, 0.30, 0.71, 525, 506, 465, 462, { feather: 0.26, botFadeStart: 0.74 });

      // 5. RAZOR-SHARP VECTOR TYPOGRAPHY inside center safe zone (balanced between X = 990 and 2020)
      const tx = 1480;
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';

      // "TENSOR" (Crisp Pure White)
      g.font = '900 116px "Nunito", sans-serif';
      g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
      g.lineWidth = 14; g.strokeStyle = '#04060d'; g.strokeText('TENSOR', tx, 612);
      g.fillStyle = '#ffffff'; g.fillText('TENSOR', tx, 612);

      // "OUTPLAY" (Glowing Radiant Gold)
      g.font = '900 116px "Nunito", sans-serif';
      g.shadowColor = 'rgba(255,180,20,0.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
      g.lineWidth = 14; g.strokeStyle = '#04060d'; g.strokeText('OUTPLAY', tx, 728);
      const tg = g.createLinearGradient(tx - 260, 680, tx + 260, 775);
      tg.addColorStop(0, '#ffe169');
      tg.addColorStop(0.5, '#ffbe0b');
      tg.addColorStop(1, '#ff9100');
      g.fillStyle = tg; g.fillText('OUTPLAY', tx, 728);

      // "—  WHAT IF?  —" (Glowing Amber/Cyan Divider + Crisp Tracked Tagline)
      g.shadowBlur = 14; g.shadowColor = 'rgba(255,190,11,0.5)'; g.shadowOffsetY = 3;
      g.fillStyle = '#ffbe0b';
      // Left & right tapered amber accent bars
      g.beginPath(); g.moveTo(tx - 335, 836); g.lineTo(tx - 170, 832); g.lineTo(tx - 170, 840); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(tx + 335, 836); g.lineTo(tx + 170, 832); g.lineTo(tx + 170, 840); g.closePath(); g.fill();

      g.font = '900 48px "Nunito", sans-serif';
      g.fillStyle = '#ffd166';
      g.lineWidth = 8; g.strokeStyle = '#04060d'; g.strokeText('WHAT IF?', tx, 838);
      g.fillText('WHAT IF?', tx, 838);
      g.restore();

      // Subtle overall edge vignette for TV framing
      const vig = g.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.72);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.55)');
      g.fillStyle = vig;
      g.fillRect(0, 0, W, H);

      if (showGuides) {
        g.save();
        // Desktop band (2560 x 423 => Y: 508..931)
        g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.setLineDash([16, 10]);
        g.strokeRect(2, 508, W - 4, 423);
        // Mobile safe box (1546 x 423 => X: 507..2053, Y: 508..931)
        g.strokeStyle = '#ffd026'; g.lineWidth = 5; g.setLineDash([]);
        g.strokeRect(507, 508, 1546, 423);
        g.font = '800 26px "Nunito", sans-serif';
        g.fillStyle = '#ffd026'; g.fillText('MOBILE / ALL-DEVICE SAFE ZONE (1546 x 423)', 524, 488);
        g.fillStyle = '#38bdf8'; g.fillText('DESKTOP FULL WIDTH (2560 x 423)', 30, 488);
        g.restore();
      }
    }

    function drawRigCheck() {
      const c = document.getElementById('rigcheck');
      const g = c.getContext('2d');
      g.fillStyle = '#0b1022'; g.fillRect(0, 0, c.width, c.height);
      const mc = { top: 'hoodie', color: '#1e56a0', emblem: true };
      drawFigure(g, { x: 220, y: 470, s: 1.65, outfit: mc, pose: POSES.think, expr: 'thinking', rim: { color: '#ffaa00' }, rim2: { color: '#67e8f9' } });
      drawFigure(g, { x: 540, y: 470, s: 1.65, outfit: mc, pose: walkPose(0.25), expr: 'smirk', rim: { color: '#ffaa00' }, rim2: { color: '#67e8f9' } });
      drawFigure(g, { x: 860, y: 470, s: 1.65, outfit: mc, pose: POSES.handsOnHead, expr: 'shocked', rim: { color: '#ffaa00' }, rim2: { color: '#67e8f9' } });
      bigFace(g, 1300, 290, 145, { outfit: mc, expr: 'confused', rimColor: '#ffaa00', rim2: { color: '#67e8f9' } });
    }

    window.renderAll = async (bSrc) => {
      await loadFonts();
      const img = await loadImg(bSrc);
      drawBannerCanvas(document.getElementById('banner').getContext('2d'), img, false);
      drawBannerCanvas(document.getElementById('guide').getContext('2d'), img, true);
      drawRigCheck();
      window.BRANDING_READY = true;
    };
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/render_channel_branding.html') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(HTML);
  }
  const p = path.join(ROOT, urlPath);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 2600, height: 1500 } });
await page.goto(`http://localhost:${server.address().port}/render_channel_branding.html`);
await page.evaluate((src) => window.renderAll(src), bannerDataUrl);
await page.waitForFunction('window.BRANDING_READY', null, { timeout: 20000 });

fs.mkdirSync(OUT_DIR, { recursive: true });
const pBanner = path.join(OUT_DIR, 'Banner_Tensor_Outplay_16x9.png');
const pGuide = path.join(OUT_DIR, 'Banner_SafeZone_Preview.png');
const pRig = path.join(OUT_DIR, 'MC_Hoodie_Rig_Preview.png');

fs.writeFileSync(pBanner, await (await page.$('#banner')).screenshot({ type: 'png' }));
fs.writeFileSync(pGuide, await (await page.$('#guide')).screenshot({ type: 'png' }));
fs.writeFileSync(pRig, await (await page.$('#rigcheck')).screenshot({ type: 'png' }));

console.log('SAVED:', pBanner);
console.log('SAVED:', pGuide);
console.log('SAVED:', pRig);

await browser.close();
server.close();
