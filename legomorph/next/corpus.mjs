// Reads every LDraw model in the two repositories and writes each as a sequence of placements, in the order the
// file gives them (submodels are opened where they are referenced). This is the training text of the next-piece
// predictor. Run: node legomorph/next/corpus.mjs [outDir]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');
const OTHER = path.resolve(ROOT, '../in-other-worlds');
const OUT = process.argv[2] ?? path.join(here, 'data');
fs.mkdirSync(OUT, { recursive: true });

const partFiles = new Set(fs.readdirSync(path.join(ROOT, 'ldraw/parts')).filter((f) => f.endsWith('.dat')).map((f) => f.toLowerCase()));
const descCache = new Map();
function desc(id) {
  if (!descCache.has(id)) { let d = ''; try { const fd = fs.openSync(path.join(ROOT, 'ldraw/parts', id + '.dat'), 'r'); const b = Buffer.alloc(160); fs.readSync(fd, b, 0, 160, 0); fs.closeSync(fd); d = b.toString('utf8').split(/\r?\n/)[0].replace(/^0\s+/, '').replace(/^[~=_|]+/, '').trim(); } catch {} descCache.set(id, d); }
  return descCache.get(id);
}
// The mould of a part: a printed or stickered part is the same shape as the plain one. Only when the plain one is in the library.
const mouldCache = new Map();
function mould(id) {
  if (!mouldCache.has(id)) { const m = id.match(/^(\d+[a-z]?)(?:p[0-9a-z]+|d[0-9a-z]+)$/); mouldCache.set(id, m && partFiles.has(m[1] + '.dat') ? m[1] : id); }
  return mouldCache.get(id);
}

// the 24 square turns
const R24 = (() => { const out = []; const ax = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; for (const a of ax) for (const b of ax) { if (a.some((v, i) => v && b[i])) continue; const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; out.push([a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]); } return out; })();
const rotIndex = (m) => { for (let i = 0; i < 24; i++) if (R24[i].every((v, j) => Math.abs(v - m[j]) < 0.02)) return i; return -1; };
const mul = (A, B) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]));
const app = (A, t, p) => [A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + t[0], A[3] * p[0] + A[4] * p[1] + A[5] * p[2] + t[1], A[6] * p[0] + A[7] * p[1] + A[8] * p[2] + t[2]];

export function flatten(text) {
  const files = new Map(); let cur = null, first = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    const mf = line.match(/^0\s+FILE\s+(.+)$/i);
    if (mf) { cur = []; const k = mf[1].trim().toLowerCase(); files.set(k, cur); first ??= k; continue; }
    if (/^0\s+NOFILE/i.test(line)) { cur = null; continue; }
    if (!cur) { if (first) continue; cur = []; files.set('', cur); first = ''; }
    cur.push(line);
  }
  const out = [], skipped = new Map(); let step = 0, depthMax = 0;
  const walk = (name, R, t, col, depth, seen) => {
    depthMax = Math.max(depthMax, depth);
    for (const line of files.get(name) ?? []) {
      if (line[0] === '0') { if (/^0\s+(ROT)?STEP\b/i.test(line)) step++; continue; }
      if (line[0] !== '1') continue;
      const f = line.split(/\s+/); if (f.length < 15) continue;
      const c = +f[1], p = [+f[2], +f[3], +f[4]], m = f.slice(5, 14).map(Number), ref = f.slice(14).join(' ').toLowerCase().replace(/\\/g, '/');
      if (m.some(Number.isNaN) || p.some(Number.isNaN)) continue;
      const R2 = mul(R, m), t2 = app(R, t, p), c2 = c === 16 || c === 24 ? col : c;
      const base = ref.replace(/^.*\//, '').replace(/^\d+(-\d+)? - (?=\S+\.dat$)/, ''), isPart = partFiles.has(base) && (!ref.includes('/') || ref === 'parts/' + base); // a packed file carries the part files inside it: a part is a part, not a submodel
      if (!isPart && files.has(ref) && !seen.has(ref)) { seen.add(ref); walk(ref, R2, t2, c2, depth + 1, seen); seen.delete(ref); continue; }
      if (!isPart) { skipped.set(ref, (skipped.get(ref) ?? 0) + 1); continue; }
      const det = R2[0] * (R2[4] * R2[8] - R2[5] * R2[7]) - R2[1] * (R2[3] * R2[8] - R2[5] * R2[6]) + R2[2] * (R2[3] * R2[7] - R2[4] * R2[6]);
      out.push({ id: base.slice(0, -4), c: c2, t: t2.map((v) => Math.round(v * 100) / 100), r: rotIndex(R2), m: R2.map((v) => Math.round(v * 1e4) / 1e4), step, mirror: det < 0 || undefined });
    }
  };
  if (first !== null) walk(first, [1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 0], 16, 0, new Set([first]));
  return { parts: out, steps: step, submodels: files.size - 1, depth: depthMax, skipped };
}

const ls = (dir, re) => { try { return fs.readdirSync(dir).filter((f) => re.test(f)).map((f) => path.join(dir, f)); } catch { return []; } };
const setNo = (f) => (path.basename(f).match(/^(\d{3,6})/) ?? [])[1] ?? null;
const SOURCES = [
  // real sets: authored from the instructions of a set that was sold
  { group: 'real', files: [...ls(path.join(ROOT, 'kits'), /\.mpd$/i), ...ls(path.join(ROOT, 'ldraw/models'), /^\d.*\.mpd$/i), ...ls(path.join(ROOT, 'film-readymades/donors'), /\.mpd$/i), ...ls(path.join(ROOT, 'odyssey-production/odyssey-world'), /^\d.*\.mpd$/i)] },
  // the house's own worlds and scenes
  { group: 'world', files: [...ls(path.join(ROOT, 'ldraw/models'), /^[a-z].*\.(mpd|ldr)$/i), ...ls(path.join(ROOT, 'odyssey-production/locations'), /\.mpd$/i), ...ls(path.join(OTHER, 'legomorph/beacon'), /\.ldr$/i)] },
  { group: 'card', files: ls(path.join(ROOT, 'odyssey/cards'), /\.(mpd|ldr)$/i) },
  { group: 'module', files: ls(path.join(ROOT, 'film-readymades/modules'), /\.(mpd|ldr)$/i) },
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const models = [], seenReal = new Map(), summary = { groups: {}, skippedRefs: {} };
  for (const src of SOURCES) for (const f of src.files) {
    let fl; try { fl = flatten(fs.readFileSync(f, 'utf8')); } catch (e) { continue; }
    if (fl.parts.length < 2) continue;
    const m = { name: path.basename(f).replace(/\.(mpd|ldr)$/i, ''), group: src.group, set: setNo(f), file: path.relative(path.resolve(ROOT, '..'), f), steps: fl.steps, submodels: fl.submodels, depth: fl.depth, parts: fl.parts };
    for (const [k, v] of fl.skipped) summary.skippedRefs[k] = (summary.skippedRefs[k] ?? 0) + v;
    if (src.group === 'real' && m.set) { const old = seenReal.get(m.set); if (old) { if (old.parts.length >= m.parts.length) continue; models.splice(models.indexOf(old), 1); } seenReal.set(m.set, m); }
    models.push(m);
  }
  const cat = (id) => { const d = desc(id); return /^minifig/i.test(d) ? 'minifig' : /wheel|tyre|^vehicle|^car |^boat|^plane|^train|propell|windscreen|^wing|mudguard|steering/i.test(d) ? 'vehicle' : /^animal|^plant|^figure/i.test(d) ? 'life' : 'other'; };
  for (const m of models) {
    const g = (summary.groups[m.group] ??= { models: 0, placements: 0, kinds: new Set(), moulds: new Set(), tilted: 0, withSteps: 0, steps: 0, minifig: 0, vehicle: 0, modelsWithMinifig: 0, modelsWithWheels: 0, largest: ['', 0] });
    g.models++; g.placements += m.parts.length; if (m.steps > 1) { g.withSteps++; g.steps += m.steps; }
    let mf = 0, vh = 0;
    for (const p of m.parts) { g.kinds.add(p.id); g.moulds.add(mould(p.id)); if (p.r < 0) g.tilted++; const c = cat(p.id); if (c === 'minifig') mf++; if (c === 'vehicle') vh++; }
    g.minifig += mf; g.vehicle += vh; if (mf) g.modelsWithMinifig++; if (vh) g.modelsWithWheels++;
    if (m.parts.length > g.largest[1]) g.largest = [m.name, m.parts.length];
    m.minifigParts = mf; m.vehicleParts = vh;
  }
  const allKinds = new Set(), allMoulds = new Set(); for (const g of Object.values(summary.groups)) { for (const k of g.kinds) allKinds.add(k); for (const k of g.moulds) allMoulds.add(k); g.kinds = g.kinds.size; g.moulds = g.moulds.size; }
  summary.kinds = allKinds.size; summary.moulds = allMoulds.size; summary.libraryParts = partFiles.size;
  summary.skippedRefs = Object.entries(summary.skippedRefs).sort((a, b) => b[1] - a[1]).slice(0, 15);
  summary.real = models.filter((m) => m.group === 'real').map((m) => ({ name: m.name, set: m.set, parts: m.parts.length, steps: m.steps, submodels: m.submodels, minifigParts: m.minifigParts, vehicleParts: m.vehicleParts })).sort((a, b) => b.parts - a.parts);
  const descs = {}; for (const k of allKinds) descs[k] = desc(k);
  fs.writeFileSync(path.join(OUT, 'corpus.json.gz'), zlib.gzipSync(JSON.stringify({ models: models.map((m) => ({ ...m, parts: m.parts.map((p) => [p.id, p.c, p.t[0], p.t[1], p.t[2], p.r, p.step, p.r < 0 ? p.m : 0]) })), descs })));
  fs.writeFileSync(path.join(here, 'results-corpus.json'), JSON.stringify(summary, null, 1));
  console.log(JSON.stringify({ ...summary, real: summary.real.length + ' sets', skippedRefs: summary.skippedRefs.slice(0, 6) }, null, 1));
}
export { mould, desc, R24, rotIndex, mul, app };
