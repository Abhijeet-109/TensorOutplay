import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PROJ = path.join(ROOT, 'projects', '_three_spike');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/__manifest') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(['/project/scenes/01_spike.js'])); }
  const p = url.startsWith('/project/') ? path.join(PROJ, url.slice(9)) : path.join(ROOT, url);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);
const PORT = server.address().port;

async function bench(gl) {
  const args = ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage',
    ...(gl === 'swiftshader' ? ['--use-angle=swiftshader'] : ['--enable-gpu', '--use-angle=default'])];
  const browser = await chromium.launch({ args });
  try {
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    await page.goto(`http://localhost:${PORT}/player.html?scale=0.5`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction('window.READY === true || !!window.BOOT_ERROR', null, { timeout: 25000 });
    const bootErr = await page.evaluate('window.BOOT_ERROR');
    if (bootErr) throw new Error(bootErr);

    const runTimed = async (startF, n) => page.evaluate(([s, c]) => {
      const t0 = performance.now();
      for (let i = 0; i < c; i++) window.renderFrame(s + i);
      return (performance.now() - t0) / c;
    }, [startF, n]);

    const ms2d = await runTimed(10, 10);
    const ms3d = await runTimed(55, 10);
    const d1 = await page.evaluate(() => { window.renderFrame(67); return document.getElementById('main').toDataURL('image/png'); });
    const d2 = await page.evaluate(() => { window.renderFrame(67); return document.getElementById('main').toDataURL('image/png'); });
    const h1 = crypto.createHash('sha256').update(d1).digest('hex').slice(0, 16);
    const h2 = crypto.createHash('sha256').update(d2).digest('hex').slice(0, 16);

    const hb1 = await page.evaluate(() => { window.renderFrame(45); return document.getElementById('main').toDataURL('image/png'); });
    const page2 = await browser.newPage({ viewport: { width: 540, height: 960 } });
    await page2.goto(`http://localhost:${PORT}/player.html?scale=0.5`, { waitUntil: 'domcontentloaded' });
    await page2.waitForFunction('window.READY === true', null, { timeout: 25000 });
    const hb2 = await page2.evaluate(() => { window.renderFrame(45); return document.getElementById('main').toDataURL('image/png'); });
    const hh1 = crypto.createHash('sha256').update(hb1).digest('hex').slice(0, 16);
    const hh2 = crypto.createHash('sha256').update(hb2).digest('hex').slice(0, 16);

    console.log(`GL=${gl}: 2D=${ms2d.toFixed(1)}ms/frame | 3D=${ms3d.toFixed(1)}ms/frame | repeat_match=${h1 === h2} (${h1}) | boundary_match=${hh1 === hh2} (${hh1})`);
  } finally {
    await browser.close();
  }
}

try {
  await bench('swiftshader');
  await bench('gpu');
} finally {
  server.closeAllConnections?.();
  server.close();
  process.exit(0);
}
