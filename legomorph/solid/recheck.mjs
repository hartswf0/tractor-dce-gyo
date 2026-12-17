// Re-evaluates every clustered hold directly in A's own frame: B rotated by r, placed at t. No search, no approach frame.
import fs from 'node:fs';
import { loadPart } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { prep, seat } from './fit.mjs';
const H = 0.5;
const S = JSON.parse(fs.readFileSync(new URL('./results/summary.json', import.meta.url)));
let ok = 0, bad = 0;
for (const rec of S) {
  const A = prep(voxelize(loadPart(rec.a).tris, H));
  const base = voxelize(loadPart(rec.b).tris, H);
  const cache = new Map();
  let good = 0; const wrong = [];
  for (const p of [...rec.press, ...rec.lockedList.map((x) => ({ ...x, free: [] })), ...rec.slides]) {
    if (!cache.has(p.r)) cache.set(p.r, prep(rotate(base, ROTATIONS[p.r])));
    const s = seat(A, cache.get(p.r), p.t.map((v) => Math.round(v / H)));
    const same = s.fits && s.free.slice().sort().join() === p.free.slice().sort().join();
    if (same) good++; else wrong.push({ t: p.t, r: p.r, said: p.free.join(' '), now: s.fits ? s.free.join(' ') : 'shares volume' });
  }
  ok += good; bad += wrong.length;
  console.log(`${rec.a} <- ${rec.b}: ${good} confirmed, ${wrong.length} differ`);
  for (const w of wrong.slice(0, 5)) console.log('    ', JSON.stringify(w));
}
console.log(`total confirmed ${ok}, differ ${bad}`);
