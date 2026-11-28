// render_minimal_thumb.mjs — Renders Minimalist High-Impact Claude-style thumbnail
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
  const p = path.join(ROOT, urlPath === '/' ? '/minimal_thumbnail_view.html' : urlPath);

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

async function run() {
  const browser = await chromium.launch({
    args: ['--ignore-gpu-blocklist', '--disable-dev-shm-usage']
  });

  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 }
  });

  page.on('console', msg => console.log('[Minimal Thumb Console]', msg.text()));
  page.on('pageerror', err => console.error('[Minimal Thumb Error]', err.message));

  const [, , l1 = 'NO PAIN?', l2 = 'DEADLY', l3 = 'TRUTH', outFile] = process.argv;
  const qs = new URLSearchParams({ l1, l2, l3 }).toString();
  await page.goto(`http://localhost:${PORT}/minimal_thumbnail_view.html?${qs}`);

  await page.waitForFunction('window.MINIMAL_COMPLETE === true || !!window.MINIMAL_ERROR', null, {
    timeout: 30000
  });

  const thumbErr = await page.evaluate('window.MINIMAL_ERROR');
  if (thumbErr) throw new Error('Minimal thumb render failed: ' + thumbErr);

  const thumbHandle = await page.$('#c_thumb');
  const buf = await thumbHandle.screenshot({ type: 'png' });

  if (outFile) {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, buf);
    console.log(`[Minimal Thumb] Saved: ${outFile}`);
  } else {
    const rootPath = path.join(OUTPUT_DIR, 'Thumbnail_Master_Zero_Pain.png');
    const ep1Path = path.join(OUTPUT_DIR, 'Exported_Videos', '01_Zero_Physical_Pain', 'Thumbnail_Master_Zero_Pain.png');
    fs.writeFileSync(rootPath, buf);
    fs.writeFileSync(ep1Path, buf);
    console.log(`[Minimal Thumb] Saved: ${rootPath}`);
    console.log(`[Minimal Thumb] Saved: ${ep1Path}`);
  }

  await browser.close();
  server.close();
}

run().catch(err => {
  console.error('[Minimal Thumb] Error:', err);
  server.close();
  process.exit(1);
});
