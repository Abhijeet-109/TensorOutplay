import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = 'E:/Youtube/Stick Man Story Generation/Channel_Branding';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };

const HTML = `<!doctype html>
<html>
<head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000}</style></head>
<body>
  <canvas id="verify" width="2200" height="720"></canvas>
  <script type="module">
    import { E } from './engine/core.js';
    import { STYLES } from './engine/styles.js';
    import { drawFigure, bigFace, drawFigureTopDown, POSES, walkPose } from './engine/rig2d.js';

    E.style = STYLES.dusk;
    const c = document.getElementById('verify');
    const g = c.getContext('2d');
    g.fillStyle = '#090e1f'; g.fillRect(0, 0, c.width, c.height);

    // Notice NO emblem:true passed — tests automatic hero #1e56a0 defaults!
    const MC = { top: 'hoodie', color: '#1e56a0' };
    const gy = 540;
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(60, gy); g.lineTo(1560, gy); g.stroke();

    const tests = [
      { x: 160,  y: gy, pose: POSES.stand,  expr: 'smile',     lbl: 'STAND' },
      { x: 380,  y: gy, pose: POSES.think,  expr: 'thinking',  lbl: 'THINK' },
      { x: 600,  y: gy, pose: walkPose(0.22), expr: 'neutral', lbl: 'WALK' },
      { x: 840,  y: gy, pose: walkPose(0.18, { run: true }), expr: 'determined', lbl: 'RUN' },
      { x: 1080, y: gy, pose: POSES.jump,   expr: 'joy',       lbl: 'JUMP' },
      { x: 1300, y: gy, pose: POSES.sit,    expr: 'worried',   lbl: 'SIT' },
      { x: 1500, y: gy, pose: POSES.handsOnHead, expr: 'shocked', lbl: 'SHOCK' },
    ];

    for (const t of tests) {
      drawFigure(g, { x: t.x, y: t.y, s: 1.5, outfit: MC, pose: t.pose, expr: t.expr, rim: { color: '#ffaa00' }, rim2: { color: '#67e8f9' } });
      g.fillStyle = '#ffd066'; g.font = '800 18px sans-serif'; g.textAlign = 'center';
      g.fillText(t.lbl, t.x, gy + 55);
    }

    bigFace(g, 1780, 380, 118, { outfit: MC, expr: 'smirk', rimColor: '#ffaa00', rim2: { color: '#67e8f9' } });
    g.fillStyle = '#67e8f9'; g.fillText('BIGFACE (AUTO)', 1780, 620);

    drawFigureTopDown(g, { x: 2040, y: 340, s: 1.35, outfit: MC, expr: 'scared', rim: { color: '#ffaa00' } });
    g.fillStyle = '#67e8f9'; g.fillText('TOP-DOWN', 2040, 620);

    g.fillStyle = '#ffffff'; g.font = '900 28px sans-serif'; g.textAlign = 'left';
    g.fillText('RIG2D.JS FINALIZED MC ENGINE VERIFICATION — DEFAULT OUTFIT: { top: "hoodie", color: "#1e56a0" }', 70, 70);
    window.VERIFY_READY = true;
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/verify_mc_rig.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(HTML); }
  const p = path.join(ROOT, urlPath);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 2240, height: 760 } });
await page.goto(`http://localhost:${server.address().port}/verify_mc_rig.html`);
await page.waitForFunction('window.VERIFY_READY', null, { timeout: 15000 });

fs.mkdirSync(OUT_DIR, { recursive: true });
const pOut = path.join(OUT_DIR, 'MC_Engine_Verification.png');
fs.writeFileSync(pOut, await (await page.$('#verify')).screenshot({ type: 'png' }));
console.log('SAVED:', pOut);

await browser.close();
server.close();
