// Finds every way part B is held by part A, from geometry alone.
// For each of the 6 approach directions and each distinct orientation of B (up to 24), B is lowered onto A at every
// lateral offset (1 LDU raster). A pose is reported when at least 4 of the 6 directions are blocked at rest.
// Usage: node search.mjs <A> <B> [more pairs as A:B ...]   -> results/holds-<A>-<B>.json
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadPart } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { prep, drop, blocked, contact, DIR_NAMES } from './fit.mjs';

const H = 0.5, STEP = 1;
const here = path.dirname(fileURLToPath(import.meta.url));
const DIRV = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const apply = (R, v) => [0, 1, 2].map((a) => R.sign[a] * v[R.perm[a]]);
const unapply = (R, v) => { const o = [0, 0, 0]; for (let a = 0; a < 3; a++) o[R.perm[a]] = R.sign[a] * v[a]; return o; };
// for each approach direction d (in A's frame), a rotation that turns d into +y
const APPROACH = DIRV.map((d) => ROTATIONS.findIndex((R) => apply(R, d).join() === '0,1,0'));

function job({ a, b, q, r }) {
  const Q = ROTATIONS[q], R = ROTATIONS[r];
  const A = prep(rotate(voxelize(loadPart(a).tris, H), Q));
  const B = prep(rotate(rotate(voxelize(loadPart(b).tris, H), R), Q));
  const mid = (g, ax) => (g.o[ax] + g.n[ax] / 2) * H;
  const reach = (ax) => (A.n[ax] + B.n[ax]) * H / 2;
  const out = [];
  const x0 = Math.ceil(mid(A, 0) - mid(B, 0) - reach(0)), x1 = Math.floor(mid(A, 0) - mid(B, 0) + reach(0));
  const z0 = Math.ceil(mid(A, 2) - mid(B, 2) - reach(2)), z1 = Math.floor(mid(A, 2) - mid(B, 2) + reach(2));
  let n = 0;
  for (let z = z0; z <= z1; z += STEP) for (let x = x0; x <= x1; x += STEP) {
    n++;
    const ti = Math.round(x / H), tk = Math.round(z / H);
    const tj = drop(A, B, ti, tk);
    if (tj === null) continue;
    const t = [ti, tj, tk];
    const mask = blocked(A, B, t);
    let cnt = 0; for (let d = 0; d < 6; d++) if (mask & (1 << d)) cnt++;
    if (cnt < 4) continue;
    const c = contact(A, B, t);
    const free = [];
    for (let d = 0; d < 6; d++) if (!(mask & (1 << d))) { const u = unapply(Q, DIRV[d]); free.push(DIR_NAMES[DIRV.findIndex((v) => v.join() === u.join())]); }
    out.push({ r, t: unapply(Q, t).map((v) => v * H), free: free.sort(), contact: c, approach: DIR_NAMES[APPROACH.indexOf(q)] });
  }
  return { out, n };
}

if (!isMainThread) {
  parentPort.on('message', (m) => parentPort.postMessage(job(m)));
}

export async function search(a, b, log = () => {}) {
  const gb = voxelize(loadPart(b).tris, H);
  const seen = new Map();
  for (let r = 0; r < 24; r++) {
    const g = rotate(gb, ROTATIONS[r]);
    const key = crypto.createHash('md5').update(g.o.join() + '|' + g.n.join()).update(g.depth).digest('hex');
    if (!seen.has(key)) seen.set(key, r);
  }
  const rots = [...seen.values()];
  const jobs = [];
  for (const q of APPROACH) for (const r of rots) jobs.push({ a, b, q, r });
  const W = Math.min(os.cpus().length, jobs.length);
  const holds = [];
  let offsets = 0, done = 0;
  await Promise.all(Array.from({ length: W }, () => new Promise((res, rej) => {
    const w = new Worker(new URL(import.meta.url));
    const next = () => { const j = jobs.pop(); if (!j) { w.terminate(); res(); return; } w.postMessage(j); };
    w.on('message', (m) => { holds.push(...m.out); offsets += m.n; done++; if (done % 12 === 0) log(`  ${done} landscapes, ${holds.length} candidate poses`); next(); });
    w.on('error', rej);
    next();
  })));
  // one pose can be reached by more than one approach; keep one record per pose
  const uniq = new Map();
  for (const hld of holds) { const k = hld.r + '|' + hld.t.join(); const p = uniq.get(k); if (!p || hld.free.length < p.free.length) uniq.set(k, hld); }
  const list = [...uniq.values()].sort((p, q2) => p.free.length - q2.free.length || q2.contact - p.contact);
  return { a, b, aDesc: loadPart(a).desc, bDesc: loadPart(b).desc, orientations: rots.length, landscapes: rots.length * 6, offsets, holds: list };
}

if (isMainThread && process.argv[1] && process.argv[1].endsWith('search.mjs')) {
  const args = process.argv.slice(2);
  const pairs = args[0] && args[0].includes(':') ? args.map((s) => s.split(':')) : [[args[0] || '3001', args[1] || '3001']];
  fs.mkdirSync(path.join(here, 'results'), { recursive: true });
  for (const [a, b] of pairs) {
    const t0 = Date.now();
    const S = await search(a, b, (m) => console.log(m));
    S.seconds = +((Date.now() - t0) / 1000).toFixed(1);
    fs.writeFileSync(path.join(here, 'results', `holds-${a}-${b}.json`), JSON.stringify(S));
    const by = {};
    for (const hld of S.holds) { const k = hld.free.length === 0 ? 'locked (0 free)' : `${hld.free.length} free: ${hld.free.join(' ')}`; (by[k] ||= []).push(hld); }
    console.log(`${a} "${S.aDesc}" <- ${b} "${S.bDesc}": ${S.landscapes} landscapes, ${S.offsets} drops, ${S.seconds} s, ${S.holds.length} held poses`);
    for (const [k, v] of Object.entries(by).sort((p, q2) => q2[1].length - p[1].length).slice(0, 8)) {
      const top = v[0];
      console.log(`    ${String(v.length).padStart(4)} x ${k.padEnd(22)} e.g. rot ${top.r} t=[${top.t}] contact ${top.contact} via ${top.approach}`);
    }
  }
}
