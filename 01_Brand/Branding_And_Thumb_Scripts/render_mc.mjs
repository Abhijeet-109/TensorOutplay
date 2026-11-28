// render_mc.mjs — Renders exact high-res MC replica images from the studio engine
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.resolve(ROOT, '..');

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(ROOT, urlPath === '/' ? '/mc_renderer.html' : urlPath);

  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    res.writeHead(404);
    return res.end('Not found');
  }

  res.writeHead(200, {
    'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  });
  fs.createReadStream(p).pipe(res);
}).listen(0);

const PORT = server.address().port;
console.log(`[MC Render] Local server listening on http://localhost:${PORT}`);

async function run() {
  const browser = await chromium.launch({
    args: ['--ignore-gpu-blocklist', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage({
    viewport: { width: 2600, height: 1500 }
  });

  page.on('console', msg => console.log('[Browser Console]', msg.text()));
  page.on('pageerror', err => console.error('[Browser Error]', err.message));

  console.log('[MC Render] Loading renderer page...');
  await page.goto(`http://localhost:${PORT}/mc_renderer.html`);

  await page.waitForFunction('window.RENDER_COMPLETE === true || !!window.RENDER_ERROR', null, {
    timeout: 60000
  });

  const renderErr = await page.evaluate('window.RENDER_ERROR');
  if (renderErr) {
    throw new Error('Renderer failed: ' + renderErr);
  }

  console.log('[MC Render] Render complete. Capturing canvas screenshots...');

  // 1. Hero Full Body
  const heroHandle = await page.$('#c_hero');
  const heroBuf = await heroHandle.screenshot({ type: 'png' });
  const heroPath = path.join(OUTPUT_DIR, 'MC_Full_Body_Hero.png');
  const replicaPath = path.join(OUTPUT_DIR, 'MC_Replica.png');
  fs.writeFileSync(heroPath, heroBuf);
  fs.writeFileSync(replicaPath, heroBuf);
  console.log(`[MC Render] Saved: ${heroPath}`);
  console.log(`[MC Render] Saved: ${replicaPath}`);

  // 2. Avatar / Close-up
  const avHandle = await page.$('#c_avatar');
  const avBuf = await avHandle.screenshot({ type: 'png' });
  const avPath = path.join(OUTPUT_DIR, 'MC_Portrait_Avatar.png');
  fs.writeFileSync(avPath, avBuf);
  console.log(`[MC Render] Saved: ${avPath}`);

  // 3. Transparent Full Body
  const transHandle = await page.$('#c_trans');
  const transBuf = await transHandle.screenshot({
    type: 'png',
    omitBackground: true
  });
  const transPath = path.join(OUTPUT_DIR, 'MC_Transparent_FullBody.png');
  fs.writeFileSync(transPath, transBuf);
  console.log(`[MC Render] Saved: ${transPath}`);

  // 4. Character Model Sheet
  const sheetHandle = await page.$('#c_sheet');
  const sheetBuf = await sheetHandle.screenshot({ type: 'png' });
  const sheetPath = path.join(OUTPUT_DIR, 'MC_Character_ModelSheet.png');
  fs.writeFileSync(sheetPath, sheetBuf);
  console.log(`[MC Render] Saved: ${sheetPath}`);

  await browser.close();
  server.close();
  console.log('[MC Render] All 4 MC replica assets successfully generated!');
}

run().catch(err => {
  console.error('[MC Render] Error running render:', err);
  server.close();
  process.exit(1);
});
