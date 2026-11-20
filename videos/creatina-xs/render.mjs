// Render determinista: Playwright abre src/index.html?render=1, dibuja cada frame con
// window.renderFrame(t), toma captura y ffmpeg codifica el MP4 final con el audio.
//
//   node render.mjs                       → out/creatina-xs-final.mp4 (+ versión sin música)
//   node render.mjs --stills 0,1.2,4.5    → PNGs de revisión en out/stills/
//   node render.mjs --workers 4 --from 0 --to 120
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright preinstalado (global)
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'out');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => (v.startsWith('--') ? [...a, [v.slice(2), arr[i + 1]?.startsWith('--') || arr[i + 1] == null ? true : arr[i + 1]]] : a), []));
const WORKERS = parseInt(args.workers || '4', 10);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/src/index.html?render=1`;

// Extrae frames del B-roll de Higgsfield si hace falta (el de pesas se desenfoca: la IA inventó letras en el disco)
for (const clip of ['powder', 'energy', 'gym', 'water', 'gymwide']) {
  const src = path.join(ROOT, 'assets', 'hf', clip + '.mp4'), dst = path.join(OUT, 'broll', clip);
  if (!fs.existsSync(src) || fs.existsSync(path.join(dst, '0121.jpg'))) continue;
  fs.mkdirSync(dst, { recursive: true });
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', src, ...(clip === 'gym' ? ['-vf', 'gblur=sigma=5'] : []), '-q:v', '3', path.join(dst, '%04d.jpg')], { stdio: 'inherit' });
}

const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-gpu-vsync', '--force-color-profile=srgb'] });
async function openPage() {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()); });
  await page.goto(URL_);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  return page;
}

const probe = await openPage();
const meta = await probe.evaluate(() => window.__meta);
console.log(`duración ${meta.duration.toFixed(2)} s · ${meta.frames} frames · producto: ${meta.productMode} · lifestyle: ${meta.lifestyle}`);

if (args.stills) {
  const dir = path.join(OUT, 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const s of String(args.stills).split(',')) {
    const t = parseFloat(s);
    await probe.evaluate((t) => window.renderFrame(t), t);
    await probe.screenshot({ path: path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.png`) });
  }
  console.log('stills →', dir);
  await browser.close(); server.close(); process.exit(0);
}
await probe.close();

const FR = path.join(OUT, 'frames'); fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
const from = parseInt(args.from || '0', 10), to = parseInt(args.to || String(meta.frames), 10);
const all = Array.from({ length: to - from }, (_, i) => from + i);
let done = 0; const t0 = Date.now();
await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
  const page = await openPage();
  for (let i = w; i < all.length; i += WORKERS) {
    const f = all[i];
    await page.evaluate((t) => window.renderFrame(t), f / meta.fps);
    await page.screenshot({ path: path.join(FR, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 94 });
    if (++done % 60 === 0) console.log(`  ${done}/${all.length} frames · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await page.close();
}));
await browser.close(); server.close();
console.log(`frames listos en ${((Date.now() - t0) / 1000).toFixed(0)} s`);

if (args.noencode) process.exit(0);
// 1) video una sola vez (bitrate limitado: apto para subir a Reels/TikTok/Shorts)
const VID = path.join(OUT, '_video.mp4');
{
  const a = ['-y', '-framerate', String(meta.fps), '-start_number', String(from), '-i', path.join(FR, 'f%05d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '12M', '-bufsize', '24M', '-profile:v', 'high', '-level', '4.2',
    '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-g', '60', VID];
  const r = spawnSync('ffmpeg', a, { stdio: ['ignore', 'ignore', 'pipe'] });
  if (r.status !== 0) { console.error(r.stderr.toString().slice(-2000)); process.exit(1); }
}
// 2) mux con cada mezcla de audio (sin recodificar el video)
function mux(audio, outName) {
  const a = ['-y', '-i', VID];
  if (audio && fs.existsSync(audio)) a.push('-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest');
  a.push('-c:v', 'copy', '-movflags', '+faststart', path.join(OUT, outName));
  const r = spawnSync('ffmpeg', a, { stdio: ['ignore', 'ignore', 'pipe'] });
  if (r.status !== 0) { console.error(r.stderr.toString().slice(-2000)); process.exit(1); }
  console.log('✔', path.join(OUT, outName));
}
mux(path.join(OUT, 'mix.wav'), 'creatina-xs-final.mp4');
mux(path.join(OUT, 'mix_sfx_only.wav'), 'creatina-xs-sin-musica.mp4');
fs.rmSync(VID);
