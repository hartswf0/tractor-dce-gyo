// Runs the contact law over the whole LDraw library.
// Every part file is turned into a solid. A probe part is then brought to it from all six directions, and the law
// reports every place where the probe is held with one way out. The kernel is told nothing about studs.
// Probes (all are ordinary library parts):
//   S  plate 1x1 (3024), hollow side first    -> finds what a plate can sit ON
//   T  plate 1x1 (3024), stud side first      -> finds what a stud can go INTO
//   P  Technic pin (2780), end first          -> finds what a pin can go into
// A height map along the approach direction proposes candidate places (it cannot decide anything);
// each candidate is then decided by the exact law: shared volume, blocked directions, touching skin.
// Usage: node census.mjs [--only id,id] [--sample N] [--seed S] [--out file.jsonl]
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPart, listParts } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { DEEP, PEN_MIN } from './fit.mjs';

const H = 0.5, RASTER = 2 /* cells = 1 LDU */, STEP = 4 /* cells = 2 LDU */, MAX_CELLS = 100e6;
const here = path.dirname(fileURLToPath(import.meta.url));
const DIRV = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const apply = (R, v) => [0, 1, 2].map((a) => R.sign[a] * v[R.perm[a]]);
const rotTo = (from, to) => ROTATIONS.findIndex((R) => apply(R, from).join() === to.join());
const neg = (v) => v.map((x) => -x || 0);
// Names of primitives that are standard protruding studs. Used ONLY to score the result afterwards.
// (studx / studxa are cross studs on undersides and are left out.)
const STUD_NAMES = new Set(['stud', 'stud2', 'stud2a', 'stud6', 'stud6a', 'stud9', 'stud10', 'stud13', 'stud15', 'stud17', 'stud17a', 'stud26', 'studa', 'studel', 'studh', 'studhl', 'studhr', 'studp01']);

// Scores a census record against the stud primitives named in the part's file. Never used by the kernel.
// A stud that points along e is met by the hollow-side probe that travels along -e.
export function scoreStuds(rec, studPrims) {
  const studs = [0, 0, 0, 0, 0, 0], studPos = [[], [], [], [], [], []];
  let tilted = 0;
  for (const sp of studPrims) {
    if (!STUD_NAMES.has(sp.prim)) continue;
    const len = Math.hypot(...sp.up) || 1, n = sp.up.map((x) => x / len);
    const e = DIRV.findIndex((w) => w[0] * n[0] + w[1] * n[1] + w[2] * n[2] > 0.999);
    if (e < 0) tilted++; else { studs[e]++; studPos[e].push(sp.p); }
  }
  rec.studs = studs; delete rec.tilted; if (tilted) rec.tilted = tilted;
  if (!rec.S) return rec;
  const matched = [0, 0, 0, 0, 0, 0];
  let extra = 0;
  for (let e = 0; e < 6; e++) {
    const sites = rec.S[e ^ 1], a = e >> 1, u = a === 0 ? 1 : 0, v = a === 2 ? 1 : 2, used = new Set();
    for (const p of studPos[e]) {
      const hit = sites.findIndex((c, i2) => !used.has(i2) && Math.abs(c[u] - p[u]) <= 2 && Math.abs(c[v] - p[v]) <= 2 && Math.abs(c[a] - p[a]) <= 12);
      if (hit >= 0) { used.add(hit); matched[e]++; }
    }
    extra += sites.length - used.size;
  }
  rec.matched = matched; rec.extraS = extra;
  return rec;
}

// ---------- probe: an oriented small solid as lists of deep cells and skin cells (global cell coordinates)
function makeProbe(g) {
  const [nx, ny, nz] = g.n, deep = [], skin = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = g.depth[i + nx * (j + ny * k)];
    if (!d) continue;
    (d >= DEEP ? deep : skin).push(i + g.o[0], j + g.o[1], k + g.o[2], d);
  }
  const cols = [];
  for (let d = 0; d < 6; d++) {
    const a = d >> 1, s = d % 2 ? -1 : 1, u = a === 0 ? 1 : 0, v = a === 2 ? 1 : 2;
    const pair = [];
    for (const lim of [DEEP, DEEP + 3]) {
      const m = new Map();
      let lo = [1e9, 1e9], hi = [-1e9, -1e9];
      for (let q = 0; q < deep.length; q += 4) {
        if (deep[q + 3] < lim) continue;
        const cu = deep[q + u], cv = deep[q + v], key = cu * 4096 + cv, lead = s * deep[q + a];
        if (!m.has(key) || m.get(key) < lead) m.set(key, lead);
        if (cu < lo[0]) lo[0] = cu; if (cu > hi[0]) hi[0] = cu; if (cv < lo[1]) lo[1] = cv; if (cv > hi[1]) hi[1] = cv;
      }
      const U = new Int16Array(m.size), V = new Int16Array(m.size), L = new Int16Array(m.size);
      let p = 0;
      for (const [key, lead] of m) { const cv = ((key + 2048) % 4096 + 4096) % 4096 - 2048; V[p] = cv; U[p] = (key - cv) / 4096; L[p] = lead; p++; }
      pair.push({ U, V, L, lo, hi });
    }
    cols.push(pair);
  }
  return { deep: Int16Array.from(deep), skin: Int16Array.from(skin), cols };
}

let PROBES = null;
function probes() {
  if (PROBES) return PROBES;
  const plate = voxelize(loadPart('3024').tris, H), pin = voxelize(loadPart('2780').tris, H);
  PROBES = [];
  for (let d = 0; d < 6; d++) {
    const m = DIRV[d];
    PROBES.push({ kind: 'S', d, probe: makeProbe(rotate(plate, ROTATIONS[rotTo([0, -1, 0], neg(m))])) }); // stud points back
    PROBES.push({ kind: 'T', d, probe: makeProbe(rotate(plate, ROTATIONS[rotTo([0, -1, 0], m)])) });      // stud leads
    PROBES.push({ kind: 'P', d, probe: makeProbe(rotate(pin, ROTATIONS[rotTo([1, 0, 0], m)])) });         // pin axis along the way
  }
  return PROBES;
}

// ---------- the exact law for a probe against a part
function makeLaw(A, B) {
  const [ax, ay, az] = A.n, [ox, oy, oz] = A.o, D = A.depth, bd = B.deep, bs = B.skin, sxy = ax * ay;
  const collides = (t0, t1, t2) => {
    let c = 0;
    for (let q = 0; q < bd.length; q += 4) {
      const i = bd[q] + t0 - ox, j = bd[q + 1] + t1 - oy, k = bd[q + 2] + t2 - oz;
      if (i < 0 || i >= ax || j < 0 || j >= ay || k < 0 || k >= az) continue;
      if (D[i + ax * j + sxy * k] >= DEEP && ++c >= PEN_MIN) return true;
    }
    return false;
  };
  const contact = (t0, t1, t2) => {
    let c = 0;
    for (let q = 0; q < bs.length; q += 4) {
      const i = bs[q] + t0 - ox, j = bs[q + 1] + t1 - oy, k = bs[q + 2] + t2 - oz;
      if (i < 0 || i >= ax || j < 0 || j >= ay || k < 0 || k >= az) continue;
      const d = D[i + ax * j + sxy * k];
      if (d > 0 && d < DEEP) c++;
    }
    return c;
  };
  return { collides, contact };
}

// ---------- height maps of a part along the three axes (first deep cell met from each side)
function heightMaps(A) {
  const [nx, ny, nz] = A.n, D = A.depth;
  const mk = (n, fill) => new Int16Array(n).fill(fill);
  const size = [ny * nz, nx * nz, nx * ny];
  const maps = [DEEP, DEEP + 3].map(() => ({ min: size.map((n) => mk(n, 32767)), max: size.map((n) => mk(n, -32768)) }));
  let deep = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
    const row = nx * (j + ny * k);
    for (let i = 0; i < nx; i++) {
      const d = D[row + i];
      if (d < DEEP) continue;
      deep++;
      const c = [j + ny * k, i + nx * k, i + nx * j], g = [i, j, k];
      for (let w = 0; w < 2; w++) {
        if (w === 1 && d < DEEP + 3) break;
        const M = maps[w];
        for (let a = 0; a < 3; a++) { if (g[a] < M.min[a][c[a]]) M.min[a][c[a]] = g[a]; if (g[a] > M.max[a][c[a]]) M.max[a][c[a]] = g[a]; }
      }
    }
  }
  return { maps, deep };
}

function probeDirection(A, HM, P, d) {
  const a = d >> 1, s = d % 2 ? -1 : 1, u = a === 0 ? 1 : 0, v = a === 2 ? 1 : 2, m = DIRV[d];
  const nu = A.n[u], nv = A.n[v], ou = A.o[u], ov = A.o[v], oa = A.o[a];
  const law = makeLaw(A, P);
  const found = new Map();
  for (let w = 0; w < 2; w++) {
    const { U, V, L, lo, hi } = P.cols[d][w];
    if (!U.length) continue;
    const src = s > 0 ? HM.maps[w].min[a] : HM.maps[w].max[a], none = s > 0 ? 32767 : -32768;
    const up = (x) => Math.ceil(x / RASTER) * RASTER;
    const tu0 = up(ou - hi[0]), tu1 = ou + nu - 1 - lo[0], tv0 = up(ov - hi[1]), tv1 = ov + nv - 1 - lo[1];
    const cu = Math.floor((tu1 - tu0) / RASTER) + 1, cv = Math.floor((tv1 - tv0) / RASTER) + 1;
    if (cu <= 0 || cv <= 0) continue;
    const R = new Int16Array(cu * cv).fill(32767);
    for (let iv = 0; iv < cv; iv++) for (let iu = 0; iu < cu; iu++) {
      const tu = tu0 + iu * RASTER - ou, tv = tv0 + iv * RASTER - ov;
      let best = 32767;
      for (let q = 0; q < U.length; q++) {
        const x = U[q] + tu, y = V[q] + tv;
        if (x < 0 || x >= nu || y < 0 || y >= nv) continue;
        const hgt = src[x + nu * y];
        if (hgt === none) continue;
        const gap = s * (hgt + oa) - L[q];
        if (gap < best) best = gap;
      }
      if (best !== 32767) R[iu + cu * iv] = best - 1;
    }
    const nb = STEP / RASTER;
    for (let iv = nb; iv < cv - nb; iv++) for (let iu = nb; iu < cu - nb; iu++) {
      const r = R[iu + cu * iv];
      if (r === 32767) continue;
      if (!(R[iu - nb + cu * iv] < r && R[iu + nb + cu * iv] < r && R[iu + cu * (iv - nb)] < r && R[iu + cu * (iv + nb)] < r)) continue;
      // exact decision
      const t = [0, 0, 0];
      t[u] = tu0 + iu * RASTER; t[v] = tv0 + iv * RASTER; t[a] = s * r;
      let n = 0;
      while (law.collides(t[0], t[1], t[2]) && n++ < 8) { t[0] -= m[0]; t[1] -= m[1]; t[2] -= m[2]; }
      if (n > 8) continue;
      const limit = A.n[a] + 80;
      n = 0;
      while (!law.collides(t[0] + m[0], t[1] + m[1], t[2] + m[2]) && n++ < limit) { t[0] += m[0]; t[1] += m[1]; t[2] += m[2]; }
      if (n > limit) continue;
      const key = t.join();
      if (found.has(key)) continue;
      let free = 0, lateralFree = 0;
      for (let e = 0; e < 6; e++) {
        const w2 = DIRV[e];
        if (!law.collides(t[0] + w2[0] * STEP, t[1] + w2[1] * STEP, t[2] + w2[2] * STEP)) { free++; if (e !== (d ^ 1)) lateralFree++; }
      }
      found.set(key, lateralFree === 0 && free <= 1 ? { t: t.slice(), free, contact: law.contact(t[0], t[1], t[2]) } : null);
    }
  }
  // one site per cluster of poses that lie within 1.5 LDU of each other
  const held = [...found.values()].filter(Boolean).sort((p, q) => q.contact - p.contact);
  const sites = [];
  for (const hld of held) {
    if (sites.some((c) => Math.max(Math.abs(c.t[0] - hld.t[0]), Math.abs(c.t[1] - hld.t[1]), Math.abs(c.t[2] - hld.t[2])) <= 3)) continue;
    sites.push(hld);
  }
  return sites.map((c) => [c.t[0] * H, c.t[1] * H, c.t[2] * H, c.contact, c.free]);
}

export function censusPart(id) {
  const t0 = Date.now();
  const part = loadPart(id);
  const rec = { id, desc: part.desc, tris: part.tris.length / 9 };
  if (/^~Moved to/i.test(part.desc)) { rec.kind = 'alias'; return rec; }
  if (part.missing.length) rec.missing = part.missing.length;
  if (!part.tris.length) { rec.kind = 'empty'; return rec; }
  const size = part.hi.map((v, a2) => v - part.lo[a2]);
  rec.size = size.map((v) => +v.toFixed(1));
  const cells = size.reduce((p, v) => p * (v / H + 6), 1);
  if (cells > MAX_CELLS) { rec.kind = 'too-big'; rec.cells = Math.round(cells); return rec; }
  const A = voxelize(part.tris, H);
  const HM = heightMaps(A);
  rec.cells = A.depth.length; rec.filled = A.filled; rec.deep = HM.deep;
  scoreStuds(rec, part.studPrims);
  if (!HM.deep) { rec.kind = 'sheet'; rec.ms = Date.now() - t0; return rec; }
  rec.kind = 'solid';
  rec.S = [[], [], [], [], [], []]; rec.T = [[], [], [], [], [], []]; rec.P = [[], [], [], [], [], []];
  for (const pr of probes()) rec[pr.kind][pr.d] = probeDirection(A, HM, pr.probe, pr.d);
  scoreStuds(rec, part.studPrims);
  rec.ms = Date.now() - t0;
  return rec;
}

if (!isMainThread) {
  parentPort.on('message', (id) => {
    let rec;
    try { rec = censusPart(id); } catch (err) { rec = { id, kind: 'error', error: String(err && err.message || err) }; }
    parentPort.postMessage(rec);
  });
}

if (isMainThread && process.argv[1] && process.argv[1].endsWith('census.mjs')) {
  const arg = (k, dflt) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : dflt; };
  let ids = arg('only') ? arg('only').split(',') : listParts();
  const sample = +arg('sample', 0);
  if (sample) { // deterministic shuffle
    let x = +arg('seed', 1) >>> 0 || 1;
    const rnd = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296);
    ids = ids.map((id) => [rnd(), id]).sort((p, q) => p[0] - q[0]).slice(0, sample).map((p) => p[1]);
  }
  const out = arg('out', path.join(here, 'results', 'census.jsonl'));
  const done = new Set();
  if (fs.existsSync(out) && !arg('only')) for (const line of fs.readFileSync(out, 'utf8').split('\n')) if (line) done.add(JSON.parse(line).id);
  const todo = ids.filter((id) => !done.has(id)).reverse();
  const total = todo.length, t0 = Date.now();
  const fd = arg('only') ? null : fs.openSync(out, 'a');
  let n = 0;
  await Promise.all(Array.from({ length: Math.min(+arg('workers', os.cpus().length), total) }, () => new Promise((res) => {
    const w = new Worker(new URL(import.meta.url));
    const next = () => { const id = todo.pop(); if (!id) { w.terminate(); res(); return; } w.postMessage(id); };
    w.on('message', (rec) => {
      if (fd) fs.writeSync(fd, JSON.stringify(rec) + '\n'); else console.log(JSON.stringify(rec));
      if (++n % 250 === 0) console.log(`${n}/${total} parts, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      next();
    });
    w.on('error', (err) => { console.log('worker error', err.message); res(); });
    next();
  })));
  console.log(`done: ${n} parts in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
