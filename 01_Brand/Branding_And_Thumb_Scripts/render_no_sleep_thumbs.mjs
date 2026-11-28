import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = 'E:/Youtube/Stick Man Story Generation/Exported_Videos/03_No_Sleep_Forever';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0);

const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 1960 } });
await page.goto(`http://localhost:${server.address().port}/no_sleep_thumbnails.html`);
await page.waitForFunction('window.NO_SLEEP_THUMBS_READY || window.NO_SLEEP_THUMBS_ERR', null, { timeout: 20000 });
const err = await page.evaluate('window.NO_SLEEP_THUMBS_ERR');
if (err) throw new Error(err);

fs.mkdirSync(OUT_DIR, { recursive: true });
const staleWide = path.join(OUT_DIR, 'Thumbnail_No_Sleep_16x9.png');
if (fs.existsSync(staleWide)) fs.unlinkSync(staleWide);

const elA = await page.$('#c_vert_a');
const elB = await page.$('#c_vert_b');

const pA = path.join(OUT_DIR, 'Cover_No_Sleep_9x16.png');
const pB = path.join(OUT_DIR, 'Cover_No_Sleep_9x16_v2.png');
fs.writeFileSync(pA, await elA.screenshot({ type: 'png' }));
fs.writeFileSync(pB, await elB.screenshot({ type: 'png' }));

console.log('SAVED:', pA);
console.log('SAVED:', pB);

await browser.close();
server.close();
