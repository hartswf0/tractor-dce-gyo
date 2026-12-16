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
fs.writeFileSync(path.join(here, 'route.json'), JSON.stringify({ source_status: S.SOURCE_STATUS, maps: S.MAPS, edges: S.EDGES, unresolved: S.UNRESOLVED, constraints: S.CONSTRAINTS, claims: S.CLAIMS,
  shots: shots.map(s => ({ ...s, keys: s.keys.map(([t, v]) => [t, v.map(x => +x.toFixed(1))]) })), events: S.EVENTS }, null, 1));
console.log(bad ? `${bad} check(s) failed` : 'all route checks passed'); process.exit(bad ? 1 : 0);
