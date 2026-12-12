// Check: the builds that the other builders in this repository wrote, read under the contact rules of the field.
// For each build: how many parts the field can read, how many share volume with another part where the text puts
// them, how many touch no other part, and how many are held (blocked on four sides).
//   node check-builds.mjs [file.mpd ...]      default: ../../builds/*.mpd and the models at the repository root
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPart } from './ldraw.mjs';
import { voxelize, rotate, ROTATIONS } from './voxel.mjs';
import { prep, collides, contact } from './fit.mjs';
import { flatLDraw } from './web/ldraw-text.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const H = 0.5, STEP = 4, MAX_CELLS = +(process.env.MAX_CELLS ?? 9e6), // a larger limit lets the largest parts (trees) be read; it takes more memory
   LATERAL = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
const ROT_INDEX = new Map(ROTATIONS.map((R, i) => [R.m.flat().join(), i]));
const IDENTITY = ROT_INDEX.get('1,0,0,0,1,0,0,0,1');
const args = process.argv.slice(2), outName = args[0] === '--out' ? args.splice(0, 2)[1] : 'check-builds.json';
let files = args;
if (!files.length) files = [...fs.readdirSync(path.join(root, 'builds')).filter((f) => f.endsWith('.mpd')).map((f) => path.join(root, 'builds', f)),
  ...['fabuland-raccoons', 'data-center-team', 'simpsons_scene_05_grocery', 'mars-rover-FIXED', 'truck_full_200pieces'].map((f) => path.join(root, f + '.mpd'))];

const kinds = new Map();
function kindOf(id) {
  if (kinds.has(id)) return kinds.get(id);
  let kind = null;
  try {
    const part = loadPart(id);
    if (part && part.tris.length) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < part.tris.length; i++) { const a = i % 3, v = part.tris[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
      kind = hi.reduce((p, v, a) => p * ((v - lo[a]) / H + 6), 1) > MAX_CELLS ? { tooBig: true } : { base: voxelize(part.tris, H), grids: new Map() };
    }
  } catch { kind = null; }
  kinds.set(id, kind); return kind;
}
function gridFor(kind, rot) {
  if (!kind.grids.has(rot)) {
    const g = prep(rot === IDENTITY ? kind.base : rotate(kind.base, ROTATIONS[rot]));
    const [nx, ny, nz] = g.n; g.lo = g.o.slice(); g.hi = [g.o[0] + nx, g.o[1] + ny, g.o[2] + nz];
    kind.grids.set(rot, g);
  }
  return kind.grids.get(rot);
}
const near = (a, b, pad) => [0, 1, 2].every((i) => a.g.lo[i] + a.t[i] - pad <= b.g.hi[i] + b.t[i] && b.g.lo[i] + b.t[i] - pad <= a.g.hi[i] + a.t[i]);

const out = [];
for (const file of files) {
  const t0 = Date.now(), rows = flatLDraw(fs.readFileSync(file, 'utf8'));
  let skew = 0, offGrid = 0, tooBig = 0; const unknown = new Set(), ps = [];
  for (const r of rows) {
    const m = r.m.map(Math.round), rot = r.m.every((v, i) => Math.abs(v - m[i]) < 0.02) ? ROT_INDEX.get(m.join()) : undefined;
    if (rot === undefined) { skew++; continue; }
    const id = r.file.replace(/^parts\//, '').replace(/\.dat$/, ''), kind = kindOf(id);
    if (!kind) { unknown.add(id); continue; }
    if (kind.tooBig) { tooBig++; continue; }
    if (r.t.some((v) => Math.abs(v / H - Math.round(v / H)) > 0.02)) offGrid++;
    ps.push({ id, g: gridFor(kind, rot), t: r.t.map((v) => Math.round(v / H)) });
  }
  // the same place written twice is one part drawn twice, not two parts; it is counted apart
  const seen = new Set(); let twice = 0;
  const uniq = ps.filter((p) => { const k = p.id + '|' + p.g.o.join() + '|' + p.t.join(); if (seen.has(k)) { twice++; return false; } seen.add(k); return true; });
  // neighbours, by a sweep along x
  uniq.sort((a, b) => (a.g.lo[0] + a.t[0]) - (b.g.lo[0] + b.t[0]));
  const nb = uniq.map(() => []);
  for (let i = 0; i < uniq.length; i++) for (let j = i + 1; j < uniq.length; j++) {
    if (uniq[j].g.lo[0] + uniq[j].t[0] - STEP - 2 > uniq[i].g.hi[0] + uniq[i].t[0]) break;
    if (near(uniq[i], uniq[j], STEP + 2)) { nb[i].push(j); nb[j].push(i); }
  }
  let share = 0, alone = 0, held = 0, sharePairs = 0;
  for (let i = 0; i < uniq.length; i++) {
    const p = uniq[i]; let touches = false, shares = false; const block = [false, false, false, false];
    for (const j of nb[i]) {
      const q = uniq[j], rel = [p.t[0] - q.t[0], p.t[1] - q.t[1], p.t[2] - q.t[2]];
      if (collides(q.g, p.g, rel)) { shares = true; if (j > i) sharePairs++; continue; }
      if (contact(q.g, p.g, rel) > 0) touches = true;
      LATERAL.forEach((u, d) => { if (!block[d] && collides(q.g, p.g, [rel[0] + u[0] * STEP, rel[1], rel[2] + u[2] * STEP])) block[d] = true; });
    }
    if (shares) share++; else if (!touches) alone++; else if (block.every(Boolean)) held++;
  }
  const row = { build: path.basename(file, '.mpd'), lines: rows.length, read: uniq.length, twice, skew, offGrid, tooBig, unknown: unknown.size, share, sharePairs, alone, held, rest: uniq.length - share - alone - held, seconds: +((Date.now() - t0) / 1000).toFixed(1) };
  out.push(row); console.log(JSON.stringify(row));
}
const sum = (k) => out.reduce((a, r) => a + r[k], 0);
const total = { builds: out.length, lines: sum('lines'), read: sum('read'), twice: sum('twice'), skew: sum('skew'), unknown: sum('unknown'), share: sum('share'), alone: sum('alone'), held: sum('held'), rest: sum('rest') };
console.log('total', JSON.stringify(total));
fs.writeFileSync(path.join(here, 'results', outName), JSON.stringify({ law: 'solid contact v0', cell: H, step: STEP, total, builds: out }, null, 1));
