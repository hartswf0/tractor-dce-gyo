// geometry-oracle.mjs
// Independent source of truth for part geometry, read from ldraw/parts/*.dat.
// It does not read nabugo-ports.json or nabugo-parts.json (only --compare does, to measure agreement).
//
//   import { partGeometry } from './geometry-oracle.mjs'
//   node geometry-oracle.mjs 3001 3005            print a summary per part
//   node geometry-oracle.mjs --json 3001          print the full record
//   node geometry-oracle.mjs --compare 300 [--seed 7]   compare studs with nabugo-ports.json
//   node geometry-oracle.mjs --emit out.json 3001 3003  write records for a fixture
//
// Frame: LDraw, LDU, Y down. A stud is {p:[x,y,z], n:[x,y,z]} with p at the centre of the stud base
// and n the unit axis pointing out of the part (for a normal brick n = [0,-1,0], "up").
// A socket is {p, n} with p on the bottom plane and n = [0,1,0] (out of the underside, "down").

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '..', '..');
export const LDRAW = path.join(REPO, 'ldraw');

// ---------------------------------------------------------------- stud primitive classes
// Decided from the description line of every stud*.dat in ldraw/p (see ORACLE-REPORT.md).
// SEATABLE: a System stud, 12 LDU across and 4 LDU high, that a System socket accepts.
const SEATABLE = new Set([
  'stud', 'studa', 'stud2', 'stud2a', 'stud6', 'stud6a', 'stud9', 'stud10', 'stud13', 'stud15',
  'stud17', 'stud17a', 'stud26', 'studp01', 'studel', 'studh', 'studhl', 'studhr', 'studx', 'studxa',
  'studline',
  'stud-logo', 'stud-logo2', 'stud-logo3', 'stud-logo4', 'stud-logo5',
  'stud2-logo', 'stud2-logo2', 'stud2-logo3', 'stud2-logo4', 'stud2-logo5',
]);
// UNDERSIDE: tubes and underside studs. They are body geometry, never a seatable stud.
const UNDERSIDE = /^(stud3a?|stud4.*|stud12|stud16.*|stud18a|stud21a|stud22a|stud23d?|stud2s.*)$/;
// OTHER SYSTEM: Duplo, Scala, Quatro, Modulex, Znap, Clikits, minifig hips. Recorded, not seatable.
const OTHER = /^(stud5|stud7a?|stud8.*|stud11|stud14|stud19|stud20|stud24|stud25|stud27a?|stud28a?|mstud.*|zstud|clikitsstud|hipstud.*)$/;

export function classifyPrimitive(ref) {
  const base = ref.toLowerCase().replace(/\\/g, '/').split('/').pop().replace(/\.dat$/, '');
  if (SEATABLE.has(base)) return { cls: 'seatable', base };
  if (UNDERSIDE.test(base)) return { cls: 'underside', base };
  if (OTHER.test(base)) return { cls: 'other', base };
  return { cls: null, base };
}

// ---------------------------------------------------------------- file access
const SEARCH = ['parts', 'p', 'models'];
const dirIndex = new Map(); // dir -> Map(lowercase name -> real name)
function indexDir(dir) {
  let m = dirIndex.get(dir);
  if (!m) {
    m = new Map();
    try { for (const f of fs.readdirSync(dir)) m.set(f.toLowerCase(), f); } catch { /* absent */ }
    dirIndex.set(dir, m);
  }
  return m;
}
function resolveRef(ref) {
  const rel = ref.trim().toLowerCase().replace(/\\/g, '/');
  const segs = rel.split('/');
  for (const root of SEARCH) {
    let dir = path.join(LDRAW, root);
    let ok = true;
    for (let i = 0; i < segs.length; i++) {
      const real = indexDir(dir).get(segs[i]);
      if (!real) { ok = false; break; }
      dir = path.join(dir, real);
    }
    if (ok) return dir;
  }
  return null;
}

const fileCache = new Map();
function parseFile(file) {
  let rec = fileCache.get(file);
  if (rec) return rec;
  const text = fs.readFileSync(file, 'latin1');
  const lines = text.split(/\r?\n/);
  rec = { description: '', refs: [], polys: [] };
  let first = true;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const tok = line.split(/\s+/);
    const type = tok[0];
    if (type === '0') {
      if (first) rec.description = line.slice(1).trim();
      first = false;
      continue;
    }
    first = false;
    if (type === '1') {
      const n = tok.slice(2, 14).map(Number);
      if (n.length < 12 || n.some(Number.isNaN)) continue;
      rec.refs.push({ o: [n[0], n[1], n[2]], m: n.slice(3, 12), file: tok.slice(14).join(' ') });
    } else if (type === '2' || type === '3' || type === '4') {
      const count = type === '2' ? 2 : type === '3' ? 3 : 4;
      const n = tok.slice(2, 2 + count * 3).map(Number);
      if (n.length < count * 3 || n.some(Number.isNaN)) continue;
      const pts = [];
      for (let i = 0; i < count; i++) pts.push([n[i * 3], n[i * 3 + 1], n[i * 3 + 2]]);
      rec.polys.push(pts);
    } // type 5 (optional line) carries control points, not surface: skipped
  }
  fileCache.set(file, rec);
  return rec;
}

// ---------------------------------------------------------------- small linear algebra (row-major 3x3)
const mulMM = (a, b) => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
];
const mulMV = (m, v) => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const r4 = (x) => Math.round(x * 1e4) / 1e4 + 0; // also turns -0 into 0

// ---------------------------------------------------------------- recursive walk
function walk(file, m, o, out, depth, stack) {
  if (depth > 24 || stack.includes(file)) { out.warnings.push('recursion stopped at ' + path.basename(file)); return; }
  const rec = parseFile(file);
  for (const poly of rec.polys) {
    const w = poly.map((p) => add(mulMV(m, p), o));
    for (const p of w) out.verts.push(p);
    if (w.length >= 3) out.polys.push(w);
  }
  for (const ref of rec.refs) {
    const cm = mulMM(m, ref.m);
    const co = add(mulMV(m, ref.o), o);
    const { cls, base } = classifyPrimitive(ref.file);
    if (cls === 'seatable' || cls === 'other') {
      // Stud primitive: origin at the base centre, body from y=0 to y=-4, axis local -Y.
      const ax = mulMV(cm, [0, -1, 0]);
      const len = Math.hypot(ax[0], ax[1], ax[2]) || 1;
      const rx = Math.hypot(cm[0], cm[3], cm[6]);
      const rz = Math.hypot(cm[2], cm[5], cm[8]);
      const stud = { p: co.map(r4), n: ax.map((v) => r4(v / len)), prim: base, scale: [r4(rx), r4(len), r4(rz)] };
      if (cls === 'seatable') { out.studs.push(stud); continue; }
      out.otherStuds.push(stud); // other systems stay in the body box (conservative)
    }
    if (cls === 'underside' && /^stud4/.test(base)) out.tubes.push({ p: co.map(r4), prim: base }); // hollow tube axis
    const child = resolveRef(ref.file);
    if (!child) { out.missing.add(ref.file); continue; }
    walk(child, cm, co, out, depth + 1, stack.concat(file));
  }
}

// ---------------------------------------------------------------- 2D helpers for the underside
function hullArea(points) {
  const pts = [...new Map(points.map((p) => [p[0].toFixed(3) + ',' + p[1].toFixed(3), p])).values()]
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return 0;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  const upper = [];
  for (const p of pts.slice().reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  const h = lower.slice(0, -1).concat(upper.slice(0, -1));
  let a = 0;
  for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return Math.abs(a) / 2;
}
function pointInPoly(pt, poly) { // poly: [[x,z],...], boundary counts as outside by a hair
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > pt[1]) !== (zj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// ---------------------------------------------------------------- public: one part
const geoCache = new Map();
export function normalizeId(id) {
  return String(id).trim().toLowerCase().replace(/\\/g, '/').split('/').pop().replace(/\.(dat|ldr)$/, '');
}
export function partGeometry(id) {
  const key = normalizeId(id);
  if (geoCache.has(key)) return geoCache.get(key);
  const file = resolveRef(key + '.dat');
  let geo;
  if (!file || !file.startsWith(path.join(LDRAW, 'parts'))) {
    geo = { id: key, found: false };
  } else {
    const out = { verts: [], polys: [], studs: [], otherStuds: [], tubes: [], missing: new Set(), warnings: [] };
    walk(file, IDENT, [0, 0, 0], out, 0, []);
    geo = derive(key, parseFile(file).description, out);
  }
  geoCache.set(key, geo);
  return geo;
}

const EPS = 0.05;
function derive(id, description, out) {
  // de-duplicate studs (a part may draw the same stud twice)
  const seen = new Set();
  const studs = out.studs.filter((s) => { const k = s.p.join(',') + '|' + s.n.join(','); if (seen.has(k)) return false; seen.add(k); return true; });
  const geo = {
    id, found: true, description, studs, otherStuds: out.otherStuds, tubes: out.tubes,
    missingFiles: [...out.missing], warnings: out.warnings,
    bodyBox: null, bottomY: null, footprint: null, topFootprint: null,
    sockets: [], socketConfidence: 'low', socketReasons: [], boxLike: false,
  };
  if (!out.verts.length) { geo.socketReasons.push('no body geometry'); return geo; }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const v of out.verts) for (let i = 0; i < 3; i++) { if (v[i] < min[i]) min[i] = v[i]; if (v[i] > max[i]) max[i] = v[i]; }
  geo.bodyBox = { min: min.map(r4), max: max.map(r4) };
  const bottomY = max[1];
  geo.bottomY = r4(bottomY);

  const span = (pts) => {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[2] < z0) z0 = p[2]; if (p[2] > z1) z1 = p[2]; }
    return { x0: r4(x0), x1: r4(x1), z0: r4(z0), z1: r4(z1) };
  };
  const bottom = out.verts.filter((v) => v[1] >= bottomY - EPS);
  const top = out.verts.filter((v) => v[1] <= min[1] + EPS);
  const fp = span(bottom);
  geo.footprint = fp;
  geo.topFootprint = span(top);
  // A groove (tiles) insets the lowest outline by 1 LDU. When the bottom outline sits within 2 LDU of the
  // body box on every side, the lattice rectangle is the body box.
  const inset = [fp.x0 - min[0], max[0] - fp.x1, fp.z0 - min[2], max[2] - fp.z1];
  const lat = { ...fp };
  if (inset.every((v) => v <= 2 + EPS) && inset.some((v) => v > EPS)) {
    lat.x0 = r4(min[0]); lat.x1 = r4(max[0]); lat.z0 = r4(min[2]); lat.z1 = r4(max[2]);
    geo.footprintNote = 'bottom outline inset by up to ' + r4(Math.max(...inset)) + ' LDU (groove); lattice taken from the body box';
  }
  geo.lattice = lat;
  const w = lat.x1 - lat.x0, d = lat.z1 - lat.z0;
  const area = w * d;
  const fpArea = (fp.x1 - fp.x0) * (fp.z1 - fp.z0);
  const tf = geo.topFootprint;
  const topArea = (tf.x1 - tf.x0) * (tf.z1 - tf.z0);
  const bodyArea = (max[0] - min[0]) * (max[2] - min[2]);
  // boxLike: the body fills its bounding box well enough for a box overlap test to be fair
  geo.boxLike = area > 0 && topArea >= 0.9 * bodyArea && area >= 0.9 * bodyArea;

  const reasons = geo.socketReasons;
  const mult = (x) => x >= 20 - 0.1 && Math.abs(x - 20 * Math.round(x / 20)) <= 0.1;
  if (!(area > 0)) reasons.push('no flat underside (bottom vertices span no area)');
  else {
    const ratio = fpArea > 0 ? hullArea(bottom.map((v) => [v[0], v[2]])) / fpArea : 0;
    geo.footprintFill = r4(ratio);
    if (ratio < 0.98) reasons.push('underside outline is not a rectangle (hull fills ' + (ratio * 100).toFixed(0) + '% of its box)');
    if (!mult(w) || !mult(d)) reasons.push('underside ' + r4(w) + ' x ' + r4(d) + ' LDU is not a multiple of 20');
  }
  if (area > 0 && bodyArea > 0 && area < 0.95 * bodyArea) reasons.push('lowest outline covers ' + (100 * area / bodyArea).toFixed(0) + '% of the body box: stepped or sloped underside, sockets at other levels are not derived');
  if (out.otherStuds.length) reasons.push('has non-System studs (' + [...new Set(out.otherStuds.map((s) => s.prim))].join(',') + ')');
  if (out.missing.size) reasons.push('missing subfiles: ' + [...out.missing].join(','));
  if (studs.some((s) => s.n[1] > 0.5)) reasons.push('has studs that point down');

  // Rule: one socket per 20 x 20 lattice cell of the underside rectangle, on the bottom plane, normal +Y.
  // A cell whose centre is covered by a face lying in the bottom plane is solid there: no socket.
  if (area > 0 && w >= 20 - 0.1 && d >= 20 - 0.1) {
    const nx = Math.round(w / 20), nz = Math.round(d / 20);
    const flats = out.polys.filter((poly) => poly.every((p) => p[1] >= bottomY - EPS)).map((poly) => poly.map((p) => [p[0], p[2]]));
    let solid = 0;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const c = [lat.x0 + 10 + 20 * i, lat.z0 + 10 + 20 * k];
      if (flats.some((poly) => pointInPoly(c, poly))) { solid++; continue; }
      geo.sockets.push({ p: [r4(c[0]), r4(bottomY), r4(c[1])], n: [0, 1, 0] });
    }
    if (solid) reasons.push(solid + ' lattice cell(s) closed by a face on the bottom plane');
  }
  geo.socketConfidence = reasons.length ? 'low' : 'high';
  return geo;
}

/** Compact record used by the checker and the fixture. */
export function compact(geo) {
  if (!geo.found) return { id: geo.id, found: false };
  return {
    id: geo.id, found: true, description: geo.description,
    box: [...geo.bodyBox.min, ...geo.bodyBox.max],
    studs: geo.studs.map((s) => ({ p: s.p, n: s.n })),
    sockets: geo.sockets.map((s) => ({ p: s.p, n: s.n })),
    tubes: geo.tubes.map((s) => [s.p[0], s.p[2]]),
    socketConfidence: geo.socketConfidence, socketReasons: geo.socketReasons, boxLike: geo.boxLike,
  };
}

// ---------------------------------------------------------------- comparison with nabugo-ports.json
const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function compareWithRegistry(sampleSize = 300, seed = 7, tol = 0.5) {
  const reg = JSON.parse(fs.readFileSync(path.join(REPO, 'nabugo-ports.json'), 'utf8')).map;
  const ids = Object.keys(reg).sort();
  const rnd = mulberry32(seed);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const rows = [];
  let skippedNoFile = 0;
  for (const id of ids) {
    if (rows.length >= sampleSize) break;
    const geo = partGeometry(id);
    if (!geo.found) { skippedNoFile++; continue; }
    const regStuds = reg[id].filter((e) => e[0] === 0).map((e) => ({ p: [e[1], e[2], e[3]], n: AXES[e[4]] || null }));
    const mine = geo.studs;
    const used = new Array(mine.length).fill(false);
    let matched = 0, axisMismatch = 0;
    const regOnly = [];
    for (const rs of regStuds) {
      let hit = -1;
      for (let i = 0; i < mine.length; i++) {
        if (used[i]) continue;
        const m = mine[i];
        if (Math.abs(m.p[0] - rs.p[0]) <= tol && Math.abs(m.p[1] - rs.p[1]) <= tol && Math.abs(m.p[2] - rs.p[2]) <= tol) { hit = i; break; }
      }
      if (hit < 0) { regOnly.push(rs); continue; }
      used[hit] = true; matched++;
      const m = mine[hit];
      if (!rs.n || m.n[0] * rs.n[0] + m.n[1] * rs.n[1] + m.n[2] * rs.n[2] < 0.99) axisMismatch++;
    }
    const oracleOnly = mine.filter((_, i) => !used[i]);
    let kind = 'agree';
    if (regOnly.length || oracleOnly.length || axisMismatch) {
      const kinds = [];
      if (regStuds.length === mine.length && regOnly.length) kinds.push('same count, different position');
      else {
        if (oracleOnly.length) {
          const prims = [...new Set(oracleOnly.map((s) => s.prim))].join(',');
          const tilted = oracleOnly.some((s) => Math.max(...s.n.map(Math.abs)) < 0.999);
          kinds.push('oracle finds studs the registry lacks' + (tilted ? ' (off-axis studs)' : '') + ' [' + prims + ']');
        }
        if (regOnly.length) kinds.push('registry has studs the oracle lacks');
      }
      if (axisMismatch) kinds.push('axis differs');
      kind = kinds.join('; ');
    }
    rows.push({ id, description: geo.description, registry: regStuds.length, oracle: mine.length, matched, axisMismatch,
      regOnly: regOnly.length, oracleOnly: oracleOnly.length, kind, sampleRegOnly: regOnly.slice(0, 3), sampleOracleOnly: oracleOnly.slice(0, 3) });
  }
  const agree = rows.filter((r) => r.kind === 'agree').length;
  const studsReg = rows.reduce((a, r) => a + r.registry, 0);
  const studsMatched = rows.reduce((a, r) => a + r.matched - r.axisMismatch, 0);
  const studsOracle = rows.reduce((a, r) => a + r.oracle, 0);
  return { sampleSize: rows.length, seed, tol, skippedNoFile, partsAgree: agree, partAgreement: agree / rows.length,
    studsRegistry: studsReg, studsOracle, studsMatched, rows };
}

// ---------------------------------------------------------------- CLI
function summary(geo) {
  if (!geo.found) return `${geo.id}: NOT FOUND in ldraw/parts`;
  const b = geo.bodyBox;
  const ys = [...new Set(geo.studs.map((s) => s.p[1]))].join(',');
  const ns = [...new Set(geo.studs.map((s) => s.n.join(' ')))].join(' | ');
  return `${geo.id.padEnd(7)} ${geo.description.padEnd(28)} studs ${String(geo.studs.length).padStart(2)} (y=${ys || '-'}; n=${ns || '-'})  ` +
    `sockets ${String(geo.sockets.length).padStart(2)} (y=${geo.bottomY})  body [${b.min.join(',')}, ${b.max.join(',')}]  ` +
    `confidence ${geo.socketConfidence}${geo.socketReasons.length ? ' (' + geo.socketReasons.join('; ') + ')' : ''}  boxLike ${geo.boxLike}`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === '--compare') {
    const n = Number(args[1]) || 300;
    const si = args.indexOf('--seed');
    const res = compareWithRegistry(n, si >= 0 ? Number(args[si + 1]) : 7);
    const kinds = {};
    for (const r of res.rows) kinds[r.kind] = (kinds[r.kind] || 0) + 1;
    console.log(JSON.stringify({ ...res, rows: undefined, kinds }, null, 2));
    if (args.includes('--rows')) for (const r of res.rows.filter((x) => x.kind !== 'agree')) console.log(JSON.stringify(r));
  } else if (args[0] === '--emit') {
    const out = {};
    for (const id of args.slice(2)) out[normalizeId(id)] = compact(partGeometry(id));
    fs.writeFileSync(args[1], JSON.stringify(out, null, 1));
    console.log('wrote ' + args[1] + ' (' + Object.keys(out).length + ' parts)');
  } else if (args[0] === '--json') {
    for (const id of args.slice(1)) console.log(JSON.stringify(partGeometry(id), null, 1));
  } else {
    const ids = args.length ? args : ['3001', '3003', '3004', '3005', '3020', '3022', '3023', '3024', '3039', '3068b'];
    for (const id of ids) console.log(summary(partGeometry(id)));
  }
}
