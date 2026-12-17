// The contact landscape of one part lowered onto another, at every lateral offset.
// Usage: node landscape.mjs <A> <B> [rot=0] [step=1] [out.json]
// For each offset the part is lowered until it would share volume; the result records where it comes to rest,
// which directions are then blocked, and how much skin touches. Nothing is told about studs.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import fs from 'node:fs';
import { loadPart } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { prep, drop, blocked, contact } from './fit.mjs';

const H = 0.5;
export function solidOf(id, rot = 0) {
  const p = loadPart(id);
  let g = voxelize(p.tris, H);
  if (rot) g = rotate(g, ROTATIONS[rot]);
  return { part: p, grid: prep(g) };
}

function scanRows(A, B, xs, zs) {
  const out = [];
  for (const z of zs) for (const x of xs) {
    const ti = Math.round(x / H), tk = Math.round(z / H);
    const tj = drop(A, B, ti, tk);
    if (tj === null) { out.push([x, z, null, 0, 0]); continue; }
    const t = [ti, tj, tk];
    out.push([x, z, tj * H, blocked(A, B, t), contact(A, B, t)]);
  }
  return out;
}

if (!isMainThread) {
  const { a, b, rot, xs, zs } = workerData;
  const A = solidOf(a).grid, B = solidOf(b, rot).grid;
  parentPort.postMessage(scanRows(A, B, xs, zs));
}

export async function landscape(a, b, rot = 0, step = 1) {
  const A = solidOf(a), B = solidOf(b, rot);
  const reach = (ax) => (A.grid.n[ax] + B.grid.n[ax]) * H / 2 + 2;
  const cx = ((A.grid.o[0] + A.grid.n[0] / 2) - (B.grid.o[0] + B.grid.n[0] / 2)) * H;
  const cz = ((A.grid.o[2] + A.grid.n[2] / 2) - (B.grid.o[2] + B.grid.n[2] / 2)) * H;
  const range = (c, r) => { const v = []; for (let x = Math.ceil((c - r) / step) * step; x <= c + r; x += step) v.push(+x.toFixed(3)); return v; };
  const xs = range(cx, reach(0)), zs = range(cz, reach(2));
  const W = Math.min(os.cpus().length, zs.length);
  const chunks = Array.from({ length: W }, () => []);
  zs.forEach((z, i) => chunks[i % W].push(z));
  const parts = await Promise.all(chunks.map((zc) => new Promise((res, rej) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { a, b, rot, xs, zs: zc } });
    w.on('message', res); w.on('error', rej);
  })));
  const cells = parts.flat().sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  // y of B's origin when its lowest point rests on A's highest point (flat rest, no interlock)
  const flat = (A.grid.o[1] + 2 - (B.grid.o[1] + B.grid.n[1] - 3)) * H;
  return { a, b, rot, step, xs, zs, flat, cells, aDesc: A.part.desc, bDesc: B.part.desc, aStuds: A.part.studs };
}

if (isMainThread && process.argv[1] && process.argv[1].endsWith('landscape.mjs')) {
  const [a = '3001', b = '3001', rot = '0', step = '1', out] = process.argv.slice(2);
  const t0 = Date.now();
  const L = await landscape(a, b, +rot, +step);
  const held = L.cells.filter((c) => c[2] !== null && (c[3] & 0b110011) === 0b110011);
  console.log(`${a} <- ${b} rot ${rot}: ${L.cells.length} offsets in ${((Date.now() - t0) / 1000).toFixed(1)} s; flat rest y=${L.flat}; held (blocked in +x -x +z -z): ${held.length}`);
  for (const c of held) console.log(`  held at dx=${c[0]} dz=${c[1]} y=${c[2]} sink=${(c[2] - L.flat).toFixed(1)} contact=${c[4]} mask=${c[3].toString(2).padStart(6, '0')}`);
  if (out) fs.writeFileSync(out, JSON.stringify(L));
}
