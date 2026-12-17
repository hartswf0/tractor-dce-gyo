// What the contact rules leave of the library, measured on one world.
// Parts are drawn at random from the measured library. Each is lowered onto a build at every place of the module
// lattice (10 LDU), in the four upright turns, and the rules say at how many places it is held.
//   node ladder.mjs [sample size, default 200] [seed, default 1]     -> results/ladder.json
// The world is the Beacon Island text that the field opens on (web/island.ldr). A second, small world is one 2 x 4 brick.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPart } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { prep, collides, drop } from './fit.mjs';
import { flatLDraw } from './web/ldraw-text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const H = 0.5, STEP = 4, MODULE = 20, MAX_WORLD = 1.2e7, MAX_PART = 9e6, BUDGET_MS = 45000;
const ROT_INDEX = new Map(ROTATIONS.map((R, i) => [R.m.flat().join(), i]));
const IDENTITY = ROT_INDEX.get('1,0,0,0,1,0,0,0,1');
const UPRIGHT = [...ROT_INDEX].filter(([k]) => { const m = k.split(',').map(Number); return m[4] === 1; }).map(([, i]) => i); // the four turns about the upright axis
const LATERAL = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];

function solid(id, max) {
  const part = loadPart(id);
  if (!part || !part.tris.length) return null;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < part.tris.length; i++) { const a = i % 3, v = part.tris[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  if (hi.reduce((p, v, a) => p * ((v - lo[a]) / H + 6), 1) > max) return { tooBig: true };
  return { base: voxelize(part.tris, H), grids: new Map() };
}
function gridFor(kind, rot) {
  if (!kind.grids.has(rot)) {
    const g = prep(rot === IDENTITY ? kind.base : rotate(kind.base, ROTATIONS[rot]));
    g.lo = g.o.slice(); g.hi = [g.o[0] + g.n[0], g.o[1] + g.n[1], g.o[2] + g.n[2]];
    kind.grids.set(rot, g);
  }
  return kind.grids.get(rot);
}
function world(text) { // the parts of a build, each a solid at its place (cells)
  const kinds = new Map(), ps = [];
  for (const r of flatLDraw(text)) {
    const m = r.m.map(Math.round), rot = r.m.every((v, i) => Math.abs(v - m[i]) < 0.02) ? ROT_INDEX.get(m.join()) : undefined;
    if (rot === undefined) continue;
    const id = r.file.replace(/^parts\//, '').replace(/\.dat$/, '');
    if (!kinds.has(id)) { let k = null; try { k = solid(id, MAX_WORLD); } catch { k = null; } kinds.set(id, k); }
    const kind = kinds.get(id); if (!kind || kind.tooBig) continue;
    ps.push({ g: gridFor(kind, rot), t: r.t.map((v) => Math.round(v / H)) });
  }
  const box = [Infinity, -Infinity, Infinity, -Infinity];
  for (const p of ps) { box[0] = Math.min(box[0], p.t[0] + p.g.lo[0]); box[1] = Math.max(box[1], p.t[0] + p.g.hi[0]); box[2] = Math.min(box[2], p.t[2] + p.g.lo[2]); box[3] = Math.max(box[3], p.t[2] + p.g.hi[2]); }
  return { ps, box };
}
// The places where the rules hold part B on the world, B lowered from above.
function places(W, kind) {
  const t0 = Date.now(); let n = 0, asked = 0, cut = false; const byTurn = [];
  const seen = [];
  for (const rot of UPRIGHT) {
    const g = gridFor(kind, rot); let here = 0;
    // a turn that gives the same solid as an earlier turn is the same placement, so it is not counted again
    if (seen.some((q) => q.n.join() === g.n.join() && q.o.join() === g.o.join() && q.depth.every((v, i) => v === g.depth[i]))) { byTurn.push(null); continue; }
    seen.push(g);
    const x0 = MODULE * Math.ceil((W.box[0] - g.hi[0]) / MODULE), z0 = MODULE * Math.ceil((W.box[2] - g.hi[2]) / MODULE);
    for (let x = x0; x + g.lo[0] <= W.box[1] && !cut; x += MODULE) for (let z = z0; z + g.lo[2] <= W.box[3]; z += MODULE) {
      const near = W.ps.filter((o) => g.lo[0] + x - STEP - 2 <= o.g.hi[0] + o.t[0] && o.g.lo[0] + o.t[0] - STEP - 2 <= g.hi[0] + x && g.lo[2] + z - STEP - 2 <= o.g.hi[2] + o.t[2] && o.g.lo[2] + o.t[2] - STEP - 2 <= g.hi[2] + z);
      if (!near.length) continue;
      let tj = Infinity; // y is down: the least value is the highest rest
      for (const o of near) { const r = drop(o.g, g, x - o.t[0], z - o.t[2]); if (r !== null) tj = Math.min(tj, r + o.t[1]); }
      if (tj === Infinity) continue; // it rests on no part there
      asked++;
      const hits = (dx, dz) => near.some((o) => collides(o.g, g, [x + dx - o.t[0], tj - o.t[1], z + dz - o.t[2]]));
      if (LATERAL.every((u) => hits(u[0] * STEP, u[2] * STEP))) here++;
      if (Date.now() - t0 > BUDGET_MS) { cut = true; break; }
    }
    byTurn.push(here); n += here;
  }
  return { places: n, byTurn, asked, cut, ms: Date.now() - t0 };
}

if (!isMainThread) {
  const island = world(fs.readFileSync(path.join(here, 'web/island.ldr'), 'utf8'));
  const brick = world('1 4 0 0 0 1 0 0 0 1 0 0 0 1 3001.dat\n');
  parentPort.on('message', (id) => {
    let row = { id };
    try {
      const kind = solid(id, MAX_PART);
      if (!kind) row.unread = true; else if (kind.tooBig) row.tooBig = true;
      else { row.island = places(island, kind); row.brick = places(brick, kind); }
    } catch (e) { row.error = String(e).slice(0, 120); }
    parentPort.postMessage(row);
  });
  parentPort.postMessage({ ready: true, islandParts: island.ps.length });
} else {
  const M = +(process.argv[2] ?? 200), seed = +(process.argv[3] ?? 1);
  const fam = JSON.parse(fs.readFileSync(path.join(here, 'web/families.json'), 'utf8'));
  const ids = Object.keys(fam.family).sort();
  let s = seed >>> 0; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = new Set(); while (pick.size < Math.min(M, ids.length)) pick.add(ids[Math.floor(rnd() * ids.length)]);
  const queue = [...pick], rows = [], t0 = Date.now();
  const lg = (n) => { let v = 0; for (let i = 2; i <= n; i++) v += Math.log10(i); return v; };
  const l10C = (n, k) => { let v = 0; for (let i = 1; i <= k; i++) v += Math.log10(n - k + i) - Math.log10(i); return v; };
  const done = () => {
    const ok = rows.filter((r) => r.island), n = ok.length;
    const stat = (key) => {
      const v = ok.map((r) => r[key].places).sort((a, b) => a - b), some = v.filter((x) => x > 0).length, mean = v.reduce((a, b) => a + b, 0) / n;
      const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, n - 1));
      return { read: n, withAPlace: some, share: +(some / n).toFixed(3), meanPlaces: +mean.toFixed(1), seOfMean: +(sd / Math.sqrt(n)).toFixed(1), median: v[Math.floor(n / 2)], p90: v[Math.floor(n * 0.9)], max: v[n - 1] };
    };
    const byFamily = {};
    for (const k of ['both', 'side', 'pin', 'takes', 'gives', 'none']) { const f = ok.filter((r) => fam.family[r.id] === k); byFamily[k] = { sampled: f.length, withAPlaceOnIsland: f.filter((r) => r.island.places > 0).length, meanPlacesOnIsland: f.length ? +(f.reduce((a, r) => a + r.island.places, 0) / f.length).toFixed(1) : 0 }; }
    const isl = stat('island'), brk = stat('brick'), N = ids.length;
    const out = {
      what: 'Parts drawn at random from the measured library, lowered from above onto a build at each place of the 10 LDU module lattice in the four upright turns (a turn that gives the same solid is counted once). A place counts when the rules hold the part there.',
      seed, sampled: rows.length, measuredLibrary: N, filesInLibrary: fam.measured,
      tooBig: rows.filter((r) => r.tooBig).length, unread: rows.filter((r) => r.unread || r.error).length, cutShort: ok.filter((r) => r.island.cut).length,
      island: isl, oneBrick: brk, byFamily,
      waysToAddOnePartToTheIsland: { estimate: Math.round(N * isl.meanPlaces), low: Math.round(N * (isl.meanPlaces - 1.96 * isl.seOfMean)), high: Math.round(N * (isl.meanPlaces + 1.96 * isl.seOfMean)) },
      bags: { // exact counts of bags of 300 parts with repeats: log10
        official17395: +l10C(17395 + 299, 300).toFixed(3), filesHere: +l10C(fam.measured + 299, 300).toFixed(3), measuredSolids: +l10C(N + 299, 300).toFixed(3),
        partsThatTheIslandCanHold: +l10C(Math.round(N * isl.share) + 299, 300).toFixed(3), log10of300factorial: +lg(300).toFixed(3),
      },
      seconds: Math.round((Date.now() - t0) / 1000),
      rows: rows.map((r) => ({ id: r.id, family: fam.family[r.id], island: r.island?.places ?? null, islandAsked: r.island?.asked ?? null, brick: r.brick?.places ?? null, tooBig: r.tooBig || undefined, cut: r.island?.cut || undefined })),
    };
    fs.writeFileSync(path.join(here, 'results/ladder.json'), JSON.stringify(out));
    const { rows: _, ...head } = out; console.log(JSON.stringify(head, null, 1));
    process.exit(0);
  };
  const nW = Math.max(1, Math.min(os.cpus().length, 4)); let live = nW;
  for (let w = 0; w < nW; w++) {
    const wk = new Worker(new URL(import.meta.url));
    const next = () => { const id = queue.pop(); if (id === undefined) { wk.terminate(); if (--live === 0) done(); } else wk.postMessage(id); };
    wk.on('message', (m) => { if (!m.ready) { rows.push(m); if (rows.length % 20 === 0) console.error(`${rows.length} of ${pick.size} · ${Math.round((Date.now() - t0) / 1000)} s`); } next(); });
    wk.on('error', (e) => { console.error('worker', e); if (--live === 0) done(); });
  }
}
