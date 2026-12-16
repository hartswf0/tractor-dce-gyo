// node films/onyx/M-14/R0/check_route.mjs — structural checks of the route (SCION 73 §5, measured, not perceptual):
//  1. every edge leaves from and arrives at a declared anchor of its maps, at a shot boundary;
//  2. at every cut the anchor lands on the same screen point (≤ 1 px) and its screen size changes only by the declared zoom;
//  3. every camera window stays inside its map's bounds (sampled at every frame);
//  4. the declared constraint C1 (bearing fixed) steers the next camera move (direction of travel vs bearing);
// and writes route.json (maps, edges, shots with resolved keys, events) for sound.py and RUN.md.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const S = await import(path.join(here, 'scene.js')); const seg = JSON.parse(fs.readFileSync(path.join(here, 'seg.json'), 'utf8'));
const shots = S.buildRoute(); let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + m); };
say(shots[0].t0 === 0 && Math.abs(shots[shots.length - 1].t1 - seg.duration) < 1e-6, `shots cover 0..${seg.duration}s`);
for (let i = 1; i < shots.length; i++) say(Math.abs(shots[i].t0 - shots[i - 1].t1) < 1e-9, `${shots[i - 1].id}→${shots[i].id} contiguous at ${shots[i].t0}`);
for (const e of S.EDGES) {
  const A = S.MAPS[e.from], B = S.MAPS[e.to], i = shots.findIndex(s => s.edge === e.id);
  say(!!A.anchors[e.a] && !!B.anchors[e.b], `${e.id} ${e.from}.${e.a} → ${e.to}.${e.b}: anchors declared`);
  say(i > 0 && shots[i].t0 === e.t && shots[i - 1].map === e.from && shots[i].map === e.to, `${e.id} at ${e.t}s joins ${shots[i - 1]?.id}(${e.from}) → ${shots[i]?.id}(${e.to})`);
  const ca = S.camAt(e.t - 1e-6).cam, cb = S.camAt(e.t).cam, pa = S.toScreen(ca, A.anchors[e.a]), pb = S.toScreen(cb, B.anchors[e.b]);
  const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]), ra = A.anchors[e.a][2] * pa[2], rb = B.anchors[e.b][2] * pb[2];
  say(d <= 1, `${e.id} anchor screen point ${pa[0].toFixed(0)},${pa[1].toFixed(0)} → ${pb[0].toFixed(0)},${pb[1].toFixed(0)} (Δ ${d.toFixed(2)} px)`);
  say(Math.abs(rb / ra - e.zoom) < .01, `${e.id} anchor size ${ra.toFixed(0)} → ${rb.toFixed(0)} px = declared zoom ${e.zoom}`);
  say(pa[1] < 590, `${e.id} anchor sits above the subtitle band (y ${pa[1].toFixed(0)})`);
}
let worst = null;
for (let f = 0; f < seg.frames; f++) { const t = f / seg.fps, { map, cam } = S.camAt(t), [x0, y0, x1, y1] = S.MAPS[map].bounds, h = cam[2] * 9 / 16;
  const over = Math.max(x0 - (cam[0] - cam[2] / 2), (cam[0] + cam[2] / 2) - x1, y0 - (cam[1] - h / 2), (cam[1] + h / 2) - y1); if (over > 0.5 && (!worst || over > worst.over)) worst = { f, t, map, over, cam }; }
say(!worst, worst ? `camera leaves ${worst.map} bounds by ${worst.over.toFixed(1)} px at frame ${worst.f} (${worst.t.toFixed(2)}s) cam ${worst.cam.map(v => v.toFixed(0))}` : 'camera inside map bounds at all 681 frames');
for (const c of S.CONSTRAINTS) { const m = S.MAPS[c.map], a = m.anchors[c.from], b = m.anchors[c.toward]; const c0 = S.camAt(c.move[0]).cam, c1 = S.camAt(c.move[1]).cam;
  const mv = [c1[0] - c0[0], c1[1] - c0[1]], br = [b[0] - a[0], b[1] - a[1]], cos = (mv[0] * br[0] + mv[1] * br[1]) / (Math.hypot(...mv) * Math.hypot(...br));
  say(cos > .95 && Math.hypot(...mv) > 100, `${c.id} "${c.rule}": move ${mv.map(v => v.toFixed(0))} vs bearing → cos ${cos.toFixed(3)}`); }
// ── repair checks (identity and apparatus), measured on the same data the scene draws ──
// 5. the Cartographer's name tag is on screen whenever either drawing of him is in frame from 11.6 to 20.2 s, and it lands on the
//    same screen point across E3 (young → old drawing); 6. every tag sits fully inside the frame and above the subtitle band;
// 7. the map card and route strip never cover a KEEP_CLEAR region (balloons, rule labels, faces) — widths estimated per char.
const E3 = S.EDGES.find(e => e.id === 'E3'), young = S.FIGURES.find(f => f.map === 'M3' && f.who === 'THE CARTOGRAPHER'), old = S.FIGURES.find(f => f.map === 'M4');
{ const ra = S.tagRect(young, S.camAt(E3.t - 1e-6).cam), rb = S.tagRect(old, S.camAt(E3.t).cam), d = Math.hypot(ra.x - rb.x, ra.y - rb.y);
  say(d <= 1, `E3 name tag "THE CARTOGRAPHER" ${ra.x.toFixed(0)},${ra.y.toFixed(0)} → ${rb.x.toFixed(0)},${rb.y.toFixed(0)} (Δ ${d.toFixed(2)} px): the label stays while the drawing changes`); }
let missing = [], outside = [];
for (let f = 0; f < seg.frames; f++) { const t = f / seg.fps, { map, cam } = S.camAt(t);
  for (const fig of S.FIGURES.filter(g => g.map === map)) { const r = S.tagRect(fig, cam);
    const s = 1280 / cam[2], ox = cam[0] - cam[2] / 2, hx = (fig.head[0] - ox) * s, inFrame = fig.spine.some(p => { const x = (p[0] - ox) * s, y = (p[1] - (cam[1] - cam[2] * 9 / 32)) * s; return x > 0 && x < 1280 && y > 0 && y < 720; });
    if (fig.who === 'THE CARTOGRAPHER' && t >= 11.6 && t <= 20.2 && inFrame && (!r || r.vis < .99)) missing.push(t.toFixed(2));
    if (r && (r.x < 0 || r.y < 0 || r.x + r.w > 1280 || r.y + r.h > 590)) outside.push(`${fig.who}@${t.toFixed(2)}`); void hx; } }
{ const clash = []; for (let f = 0; f < seg.frames; f++) { const t = f / seg.fps, { map, cam } = S.camAt(t), L = S.cardLayout(t, (str, k) => str.length * ({ l1: 9.0, l2: 6.9, l3: 7.6, bel: 7.8 })[k]);
    const boxes = []; if (L.a > .02) boxes.push([L.x, L.y, L.w, L.h]); if (L.stripA > .02) boxes.push(L.strip);
    for (const fig of S.FIGURES.filter(g => g.map === map)) { const r = S.tagRect(fig, cam); if (!r || r.vis < .02) continue;
      if (boxes.some(b => Math.min(b[0] + b[2], r.x + r.w) - Math.max(b[0], r.x) > 2 && Math.min(b[1] + b[3], r.y + r.h) - Math.max(b[1], r.y) > 2)) clash.push(`${fig.who}@${t.toFixed(2)}`); } }
  say(!clash.length, clash.length ? `name tag under the card or route strip at ${clash.length} frames (${clash.slice(0, 5).join(', ')}…)` : 'no name tag is covered by the card or the route strip'); }
say(!missing.length, missing.length ? `Cartographer in frame without his tag at ${missing.length} frames (${missing.slice(0, 6).join(', ')}…)` : 'Cartographer (either drawing) carries his name tag in every frame he is in, 11.6–20.2 s');
say(!outside.length, outside.length ? `tag outside frame/above band: ${outside.slice(0, 6).join(', ')}` : 'every name tag sits fully inside the frame and above the subtitle band');
const CH = { l1: 9.0, l2: 6.9, l3: 7.6, bel: 7.8 }, est = (str, k) => str.length * CH[k];
const hits = {};
for (let f = 0; f < seg.frames; f++) { const t = f / seg.fps, { map, cam } = S.camAt(t), L = S.cardLayout(t, est), kc = S.KEEP_CLEAR[map] || [];
  const s = 1280 / cam[2], ox = cam[0] - cam[2] / 2, oy = cam[1] - cam[2] * 9 / 32;
  const boxes = []; if (L.a > .02) boxes.push(['card', [L.x, L.y, L.w, L.h]]); if (L.stripA > .02) boxes.push(['strip', L.strip]);
  for (const k of kc) { const [x0, y0, x1, y1] = k.r, R = [(x0 - ox) * s, (y0 - oy) * s, (x1 - ox) * s, (y1 - oy) * s];
    for (const [nm, b] of boxes) { const ix = Math.min(b[0] + b[2], R[2]) - Math.max(b[0], R[0]), iy = Math.min(b[1] + b[3], R[3]) - Math.max(b[1], R[1]);
      if (ix > 4 && iy > 4) { const key = `${nm} over ${k.id}`; (hits[key] ||= []).push(t); } } }
  if (L.a > .02 && (L.y + L.h > 590 || L.x < 0 || L.x + L.w > 1280)) (hits['card outside frame or in subtitle band'] ||= []).push(t); }
const runs = ts => { const out = []; let a = ts[0], b = ts[0]; for (const x of ts.slice(1)) { if (x - b > .05) { out.push([a, b]); a = x; } b = x; } out.push([a, b]); return out; };
const fmt = r => `${r[0].toFixed(2)}–${r[1].toFixed(2)}`;
// the critic's windows (repair condition): p.2 balloon 8.3–11.3 and 22.9–28.4; card text vs the tree diagram 26.2–26.6. Elsewhere a pass
// across something during a camera move is reported, and only an overlap that lasts 0.25 s or more fails.
const critic = [[8.3, 11.3], [22.9, 28.4]], inCritic = r => critic.some(([a, b]) => r[1] >= a && r[0] <= b);
const fails = [], notes = [];
for (const [k, ts] of Object.entries(hits)) for (const r of runs(ts)) { const long = r[1] - r[0] + 1 / 24 >= .25, crit = /balloon "PEEL|tree diagram|rule labels/.test(k) && inCritic(r);
  (long || crit ? fails : notes).push(`${k} ${fmt(r)} s`); }
say(!fails.length, fails.length ? 'apparatus covers: ' + fails.join('; ') : 'map card and route strip never hold over a balloon, rule label or face; never over p.2\'s balloon or diagram in 8.3–11.3 / 22.9–28.4 s');
if (notes.length) console.log('note brief passes during camera moves: ' + notes.join('; '));
fs.writeFileSync(path.join(here, 'route.json'), JSON.stringify({ source_status: S.SOURCE_STATUS, maps: S.MAPS, edges: S.EDGES, unresolved: S.UNRESOLVED, constraints: S.CONSTRAINTS, claims: S.CLAIMS,
  shots: shots.map(s => ({ ...s, keys: s.keys.map(([t, v]) => [t, v.map(x => +x.toFixed(1))]) })), events: S.EVENTS }, null, 1));
console.log(bad ? `${bad} check(s) failed` : 'all route checks passed'); process.exit(bad ? 1 : 0);
