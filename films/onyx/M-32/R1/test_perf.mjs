// test_perf.mjs — numerical invariants of the performance layer (node films/onyx/M-32/R1/test_perf.mjs). Exit 1 on failure.
// These test what the representation really supports (timing, gating, holds); whether the acting reads is judged by viewing.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { phrases, resolveBeats, BEATS, PHRASE_TEXT, editedTake, liveTake, GATE } from './perf.js';
const dir = path.dirname(fileURLToPath(import.meta.url)), seg = JSON.parse(fs.readFileSync(path.join(dir, 'seg.json'), 'utf8'));
const fps = seg.fps, F = 1 / fps; let fail = 0; const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) fail++; };

const ps = phrases(seg), b = resolveBeats(ps);
ok(ps.length === PHRASE_TEXT.length, `gate splits the capture into ${ps.length} phrases (script expects ${PHRASE_TEXT.length})`);
ok(Math.abs(ps[0].t0 - seg.lines[0].t0) <= 2 * F && Math.abs(ps[ps.length - 1].t1 - seg.lines[seg.lines.length - 1].t1) <= 3 * F, 'first/last phrase edges agree with seg.json line times within 3 frames');

const E = editedTake(seg), L = liveTake(seg), n = seg.env['THE SCEPTIC'].length;
// I1 holds: in silence the mouth is shut and stays shut
let open = 0, liveOpen = 0; for (let f = 0; f < n; f++) if (E.vis.inPh[f] < 0) { if (E.state(f / fps).jaw > 0) open++; if (L.state(f / fps).jaw > .1) liveOpen++; }
ok(open === 0, `I1 mouth closed on every silent frame (edited: ${open} open; live take for comparison: ${liveOpen} open)`);
// I2 false triggers: every edited gesture lands on its beat, inside a voiced phrase; count = beat sheet
const inside = t => ps.some(p => t >= p.t0 - F && t <= p.t1 + .15);
const gestures = [...E.jabs.map(j => j.t), ...E.stamps.map(s => s.t)];
ok(gestures.every(inside), `I2 all ${gestures.length} edited gestures (3 jabs, 4 stamps) fall inside voiced phrases`);
ok(E.jabs.length === BEATS.filter(x => x.act === 'jab').length && E.stamps.length === BEATS.filter(x => /stamp/.test(x.act)).length, 'I2 edited gesture count equals the beat sheet');
const anchors = [...E.jabs.map(j => j.t), ...E.stamps.map(s => s.t)];
const falseLive = L.triggers.filter(t => !anchors.some(a => Math.abs(a - t) <= 3 * F));
console.log(`     live take: ${L.triggers.length} loudness triggers, ${falseLive.length} of them more than 3 frames from any intended beat: ${falseLive.map(t => t.toFixed(2)).join(' ')}`);
// I3 eyeline: no gaze jitter inside held poses (edited), measured against the live take
let maxJ = 0, maxL = 0; for (let f = 1; f < n; f++) { maxJ = Math.max(maxJ, Math.abs(E.state(f / fps).gy - E.state((f - 1) / fps).gy)); maxL = Math.max(maxL, Math.abs(L.state(f / fps).gy - L.state((f - 1) / fps).gy)); }
ok(maxJ <= 1.0, `I3 eyeline moves at most ${maxJ.toFixed(2)} px/frame (deliberate shifts only; live jitter ${maxL.toFixed(2)} px/frame)`);
// I4 visemes: no shape shorter than 2 frames except M closures
let flick = 0; const c = E.vis.cls; for (let f = 1; f < n - 1; f++) if (c[f] !== c[f - 1] && c[f] !== c[f + 1] && c[f] !== 'M' && c[f] !== 'rest') flick++;
ok(flick === 0, `I4 no single-frame viseme flicker (${flick})`);
// I5 retime: stretch and shift the capture; every beat must follow (sync survives a retimed take)
for (const [k, off] of [[1.13, .3], [.9, .1], [1.0, .5]]) {
  const src = seg.env['THE SCEPTIC'], m = Math.round(n * k + off * fps), env = new Array(m).fill(0);
  for (let f = 0; f < m; f++) { const x = (f / fps - off) / k * fps, i = Math.floor(x); env[f] = i < 0 || i >= n - 1 ? 0 : src[i] + (src[i + 1] - src[i]) * (x - i); }
  const s2 = { ...seg, env: { 'THE SCEPTIC': env }, frames: m, duration: m / fps };
  const p2 = phrases(s2), b2 = resolveBeats(p2);
  const errs = Object.keys(b).map(id => Math.abs(b2[id] - (off + k * b[id])));
  ok(p2.length === ps.length && Math.max(...errs) <= 2.5 * F, `I5 retime ×${k} +${off}s: ${p2.length} phrases, worst beat drift ${(Math.max(...errs) / F).toFixed(1)} frames`);
}
console.log('\nbeats:', Object.entries(b).map(([k, v]) => `${k}@${v.toFixed(2)}`).join(' '));
process.exit(fail ? 1 : 0);
