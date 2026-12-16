#!/usr/bin/env node
// build_sources.mjs — the shape researcher's and registration editor's tool for M-41 R6.
// For every source in sources.js: draws the original (default state) -> assets/sources/Sxx.jpg, draws its object mask
// -> assets/sources/Sxx_mask.png, and MEASURES the mask: centroid, equal-area radius, bounding box, least-squares circle
// fit on the mask's edge (Kasa), rim roughness. Then for every shot of edl.js it pushes the mask through the scene's own
// registration matrix onto a 1280x720 canvas and measures it again on screen (centre/scale error against the anchor),
// and checks the frame never shows past the source's edge. Writes assets/ledger.json.
// usage: node films/onyx/M-41/R6/build_sources.mjs
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.resolve(HERE, '../../../..');
const { chromium } = createRequire(path.join(REPO, 'tools/onyx/render.mjs'))('playwright');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.html': 'text/html' };
const srv = http.createServer((q, r) => { const p = path.join(REPO, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(REPO)) { r.writeHead(403); return r.end(); }
  if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><title>build</title>'); }
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const rel = '/' + path.relative(REPO, HERE), out = path.join(HERE, 'assets/sources'); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch(); const page = await browser.newPage(); page.on('console', m => console.log('page:', m.text()));
await page.goto(`http://127.0.0.1:${srv.address().port}/`);
const res = await page.evaluate(async rel => {
  const { SOURCES, ORDER } = await import(rel + '/sources.js'); const E = await import(rel + '/edl.js'); const seg = await (await fetch(rel + '/seg.json')).json();
  const measure = (data, w, h) => { let n = 0, sx = 0, sy = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4] > 127;
    const edge = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) edge.push([x, y]); }
    if (!n) return null; const cx = sx / n + .5, cy = sy / n + .5, r_eq = Math.sqrt(n / Math.PI);
    // Kasa circle fit on the edge pixels: minimise sum (x^2+y^2 + D x + E y + F)^2
    let Sxx = 0, Syy = 0, Sxy = 0, Sx = 0, Sy = 0, Sxz = 0, Syz = 0, Sz = 0; const m = edge.length;
    for (const [X, Y] of edge) { const x = X + .5 - cx, y = Y + .5 - cy, z = x * x + y * y; Sxx += x * x; Syy += y * y; Sxy += x * y; Sx += x; Sy += y; Sxz += x * z; Syz += y * z; Sz += z; }
    const A = [[Sxx, Sxy, Sx], [Sxy, Syy, Sy], [Sx, Sy, m]], B = [-Sxz, -Syz, -Sz];
    const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D0 = det(A), sol = [0, 1, 2].map(k => det(A.map((row, i) => row.map((v, j) => j === k ? B[i] : v))) / D0);
    const fx = -sol[0] / 2, fy = -sol[1] / 2, fr = Math.sqrt(fx * fx + fy * fy - sol[2]);
    let ss = 0, mx = 0; for (const [X, Y] of edge) { const e = Math.hypot(X + .5 - cx - fx, Y + .5 - cy - fy) - fr; ss += e * e; mx = Math.max(mx, Math.abs(e)); }
    return { area: n, cx, cy, r_eq, bbox: [x0, y0, x1 + 1, y1 + 1], bbox_c: [(x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2], bbox_r: (x1 + 1 - x0 + y1 + 1 - y0) / 4,
      fit: { cx: cx + fx, cy: cy + fy, r: fr, rms: Math.sqrt(ss / m), max: mx }, edge_px: m };
  };
  const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000;
  const sources = {}, files = {};
  for (const id of ORDER) { const S = SOURCES[id], c = new OffscreenCanvas(S.w, S.h), g = c.getContext('2d');
    S.draw(g, { ...S.defaults }, false); const jpg = await c.convertToBlob({ type: 'image/jpeg', quality: .86 });
    const mc = new OffscreenCanvas(S.w, S.h), mg = mc.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, S.w, S.h); S.draw(mg, { ...S.defaults }, true);
    const M = measure(mg.getImageData(0, 0, S.w, S.h).data, S.w, S.h); const png = await mc.convertToBlob({ type: 'image/png' });
    const b64 = async bl => { const u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
    files[id] = { jpg: await b64(jpg), png: await b64(png) };
    const dc = Math.hypot(M.fit.cx - M.cx, M.fit.cy - M.cy), db = Math.hypot(M.bbox_c[0] - M.cx, M.bbox_c[1] - M.cy);
    sources[id] = { id, title: S.title, category: S.category, purpose: S.purpose, tags: S.tags, object: S.round, size: [S.w, S.h], original: `assets/sources/${id}.jpg`, mask: `assets/sources/${id}_mask.png`,
      state_of_original: S.defaults, cx: r1(M.cx), cy: r1(M.cy), r_eq: r1(M.r_eq), area_px: M.area, bbox: M.bbox, bbox_centre: M.bbox_c.map(r1), bbox_r: r1(M.bbox_r),
      circle_fit: { cx: r1(M.fit.cx), cy: r1(M.fit.cy), r: r1(M.fit.r), rim_rms_px: r1(M.fit.rms), rim_max_px: r1(M.fit.max) },
      centre_disagreement_px: { fit_vs_centroid: r1(dc), bbox_vs_centroid: r1(db) },
      registration_confidence: r3(Math.max(0, 1 - (dc + M.fit.rms) / M.r_eq)) };
  }
  // shots: push each mask through the scene's registration matrix and measure it on screen
  const shots = E.shots(seg).map(s => { const S = SOURCES[s.src], L = sources[s.src], zs = s.zoom.map(z => z[1]);
    const meas = z => { const c = new OffscreenCanvas(1280, 720), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.setTransform(...E.regMatrix(L, z)); S.draw(g, { ...S.defaults }, true);
      const M = measure(g.getImageData(0, 0, 1280, 720).data, 1280, 720); return M ? { z, centre: [r1(M.cx), r1(M.cy)], r_eq: r1(M.r_eq), err_centre_px: r1(Math.hypot(M.cx - E.ANCHOR.x, M.cy - E.ANCHOR.y)), err_scale: r3(M.r_eq / (E.ANCHOR.r * z) - 1) } : { z, visible: false }; };
    const cover = z => { const [k, , , , e, f] = E.regMatrix(L, z); const x0 = -e / k, y0 = -f / k, x1 = (1280 - e) / k, y1 = (720 - f) / k; return x0 >= -.5 && y0 >= -.5 && x1 <= S.w + .5 && y1 <= S.h + .5; };
    return { id: s.id, src: s.src, t0: r3(s.t0), t1: r3(s.t1), dur: r3(s.t1 - s.t0), words: s.words, note: s.note || null, pulse: s.pulse, omitted_beat_at: s.omit ?? null, release: s.release || null,
      zoom_keys: s.zoom.map(([t, z]) => [r3(t), z]), matrix_at_z1: E.regMatrix(L, 1).map(r3), measured_on_screen: [...new Set([1, Math.min(...zs), Math.max(...zs)])].map(meas),
      frame_inside_source: [...new Set(zs)].every(cover) };
  });
  return { sources, shots, files, anchor: E.ANCHOR };
}, rel);
for (const [id, f] of Object.entries(res.files)) { fs.writeFileSync(path.join(out, id + '.jpg'), Buffer.from(f.jpg, 'base64')); fs.writeFileSync(path.join(out, id + '_mask.png'), Buffer.from(f.png, 'base64')); }
const ledger = { film: 'M-41', seg: 'R6', made_by: 'build_sources.mjs', rule: 'translation + uniform scale only; each source object is put at the anchor by its mask centroid and equal-area radius (r_eq)',
  anchor: res.anchor, sources: res.sources, shots: res.shots };
fs.writeFileSync(path.join(HERE, 'assets/ledger.json'), JSON.stringify(ledger, null, 1));
for (const s of Object.values(res.sources)) console.log(s.id, s.category.padEnd(7), 'c', s.cx, s.cy, 'r_eq', s.r_eq, 'fit', s.circle_fit.cx, s.circle_fit.cy, s.circle_fit.r, 'rim rms', s.circle_fit.rim_rms_px, 'conf', s.registration_confidence);
for (const s of res.shots) console.log(s.id, s.src, s.t0, '-', s.t1, 'inside', s.frame_inside_source, JSON.stringify(s.measured_on_screen.map(m => [m.z, m.err_centre_px, m.err_scale])));
await browser.close(); srv.close();
