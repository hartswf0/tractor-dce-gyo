#!/usr/bin/env node
// tools/onyx/render.mjs SEGDIR [--scene scene.js] [--out round.mp4] [--audio voice.wav] [--from s] [--to s] [--stills t,t,...] [--crf 22]
// Renders a scene frame by frame in Chromium and encodes it with the segment's audio. SEGDIR is e.g. films/onyx/M-12/R2.
// --scene is relative to SEGDIR (default scene.js; 'baseline' = the house storyboard). --stills writes SEGDIR/still_<t>.jpg and no video.
// --from/--to render part of the segment (a quick look) to the --out you name. Three renders run at once at most; others wait.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); const a = process.argv.slice(2); if (!a[0]) { console.error('usage: render.mjs SEGDIR [--scene scene.js] [--out round.mp4]'); process.exit(2); }
const opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
const segDir = path.resolve(a[0]), segPath = '/' + path.relative(REPO, segDir); let scene = opt('scene', 'scene.js');
const sceneUrl = scene === 'baseline' ? '/tools/onyx/baseline.js' : segPath + '/' + scene; const KIT = process.env.ONYX_KIT || '/home/user/.onyx-kit';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.mp4': 'video/mp4' };
const srv = http.createServer((q, r) => { const p = path.join(REPO, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(REPO)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end('not found'); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const port = srv.address().port;
const alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } }; let lock = null;
const take = async () => { for (;;) { for (let i = 0; i < 3; i++) { const f = `${KIT}/render.${i}.lock`; try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); return f; } catch { try { if (!alive(+fs.readFileSync(f, 'utf8'))) fs.unlinkSync(f); } catch {} } } await new Promise(r => setTimeout(r, 1500)); } };
const done = code => { if (lock) try { fs.unlinkSync(lock); } catch {} srv.close(); process.exit(code); };
process.on('SIGINT', () => done(130)); process.on('SIGTERM', () => done(143));
const stillsOnly = opt('stills', null); if (!stillsOnly) lock = await take();
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: 1 });
const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(`http://127.0.0.1:${port}/tools/onyx/stage.html?seg=${encodeURIComponent(segPath)}&scene=${encodeURIComponent(sceneUrl)}`);
await page.waitForFunction('window.__ready || window.__error', null, { timeout: 120000 });
const err = await page.evaluate('window.__error'); if (err) { console.error('SCENE ERROR\n' + err + '\n' + errs.join('\n')); await browser.close(); done(1); }
const seg = await page.evaluate('window.__seg'); const fps = seg.fps;
const grab = async i => { const d = await page.evaluate(i => { try { return window.__frame(i); } catch (e) { return 'ERR ' + (e.stack || e); } }, i); if (d.startsWith('ERR')) { console.error(`SCENE ERROR at frame ${i} (t=${(i / fps).toFixed(2)}s)\n` + d); await browser.close(); done(1); } return Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'); };
if (stillsOnly) { for (const t of stillsOnly.split(',').map(Number)) { const f = path.join(segDir, `still_${t.toFixed(2)}.jpg`); fs.writeFileSync(f, await grab(Math.min(seg.frames - 1, Math.round(t * fps)))); console.log(f); } await browser.close(); done(0); }
const f0 = Math.max(0, Math.round(+opt('from', 0) * fps)), f1 = Math.min(seg.frames, opt('to', null) ? Math.round(+opt('to') * fps) : seg.frames); const out = path.resolve(segDir, opt('out', 'round.mp4')); const audio = path.resolve(segDir, opt('audio', 'voice.wav'));
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-ss', String(f0 / fps), '-t', String((f1 - f0) / fps), '-i', audio,
  '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', opt('crf', '25'), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.0', '-g', '48', '-r', String(fps), '-video_track_timescale', '12288',
  '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', '-frames:v', String(f1 - f0), out + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now(); for (let i = f0; i < f1; i++) { const b = await grab(i); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); }
ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); await browser.close(); if (code) { console.error('ffmpeg failed'); done(1); }
fs.renameSync(out + '.tmp.mp4', out); console.log(`${path.relative(REPO, out)}  ${f1 - f0} frames  ${((f1 - f0) / fps).toFixed(2)}s  rendered in ${((Date.now() - t0) / 1000).toFixed(0)}s  ${(fs.statSync(out).size / 1e6).toFixed(1)} MB` + (errs.length ? '\nconsole errors:\n' + errs.join('\n') : '')); done(0);
