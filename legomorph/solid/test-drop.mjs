// drop (column heights) must give the same answer as dropScan (every height) for every pair, turn and offset tried.
// Usage: node test-drop.mjs
import { loadPart } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { prep, drop, dropScan } from './fit.mjs';
const H = 0.5, ids = ['3001', '3003', '3020', '3024', '3040b', '2435', '3471', '3659', '4589', '3943b', '32064a', '3700', '6141', '3958', '4070', '30136'];
const base = new Map(ids.map((id) => [id, voxelize(loadPart(id).tris, H)]));
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
let n = 0, bad = 0, nulls = 0, tScan = 0, tFast = 0;
for (let trial = 0; trial < 700; trial++) {
  const a = ids[Math.floor(rnd() * ids.length)], b = ids[Math.floor(rnd() * ids.length)];
  const A = prep(rotate(base.get(a), ROTATIONS[Math.floor(rnd() * 24)])), B = prep(rotate(base.get(b), ROTATIONS[Math.floor(rnd() * 24)]));
  for (let q = 0; q < 6; q++) {
    const ti = Math.round((A.o[0] + A.n[0] / 2 - B.o[0] - B.n[0] / 2) + (rnd() - 0.5) * (A.n[0] + B.n[0]) * 1.1);
    const tk = Math.round((A.o[2] + A.n[2] / 2 - B.o[2] - B.n[2] / 2) + (rnd() - 0.5) * (A.n[2] + B.n[2]) * 1.1);
    let t0 = performance.now(); const slow = dropScan(A, B, ti, tk); tScan += performance.now() - t0;
    t0 = performance.now(); const fast = drop(A, B, ti, tk); tFast += performance.now() - t0;
    n++; if (slow === null) nulls++;
    if (slow !== fast) { bad++; if (bad < 6) console.log('DIFFERENT', a, b, ti, tk, slow, fast); }
  }
}
console.log(JSON.stringify({ tried: n, passesBy: nulls, different: bad, scanMs: Math.round(tScan), columnsMs: Math.round(tFast), timesFaster: +(tScan / tFast).toFixed(1) }));
process.exit(bad ? 1 : 0);
