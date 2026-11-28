// render_viral_thumb.mjs — Renders high-converting YouTuber style thumbnail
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
  '.png': 'image/png'
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(ROOT, urlPath === '/' ? '/viral_thumbnail_view.html' : urlPath);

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
console.log(`[Viral Thumb Render] Local server on port ${PORT}`);

async function run() {
  const browser = await chromium.launch({
    args: ['--ignore-gpu-blocklist', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 }
  });

  page.on('console', msg => console.log('[Thumb Console]', msg.text()));
  page.on('pageerror', err => console.error('[Thumb Error]', err.message));

  await page.goto(`http://localhost:${PORT}/viral_thumbnail_view.html`);

  await page.waitForFunction('window.VIRAL_COMPLETE === true || !!window.VIRAL_ERROR', null, {
    timeout: 30000
  });

  const thumbErr = await page.evaluate('window.VIRAL_ERROR');
  if (thumbErr) throw new Error('Thumb render failed: ' + thumbErr);

  const thumbHandle = await page.$('#c_viral');
  const buf = await thumbHandle.screenshot({ type: 'png' });

  const rootPath = path.join(OUTPUT_DIR, 'Thumbnail_Viral_Zero_Pain.png');
  const ep1Path = path.join(OUTPUT_DIR, 'Exported_Videos', '01_Zero_Physical_Pain', 'Thumbnail_Viral_Zero_Pain.png');

  fs.writeFileSync(rootPath, buf);
  fs.writeFileSync(ep1Path, buf);

  console.log(`[Viral Thumb Render] Saved: ${rootPath}`);
  console.log(`[Viral Thumb Render] Saved: ${ep1Path}`);

  await browser.close();
  server.close();
  console.log('[Viral Thumb Render] Complete!');
}

run().catch(err => {
  console.error('[Viral Thumb Render] Error:', err);
  server.close();
  process.exit(1);
});
