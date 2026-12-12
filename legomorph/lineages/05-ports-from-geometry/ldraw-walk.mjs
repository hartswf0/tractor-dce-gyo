// ldraw-walk.mjs — read the LDraw library as geometry.
// One recursive walk gives, for a part: every triangle in part space, and every reference
// to a primitive (name + composed transform). Nothing here knows a part id.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../..');
export const LDRAW = path.join(ROOT, 'ldraw');

const DIRS = { parts: 'parts', s: 'parts/s', p: 'p', 48: 'p/48', 8: 'p/8' };
const index = {};
for (const [k, d] of Object.entries(DIRS)) {
  index[k] = new Map();
  for (const f of fs.readdirSync(path.join(LDRAW, d))) {
    if (f.toLowerCase().endsWith('.dat')) index[k].set(f.toLowerCase(), path.join(LDRAW, d, f));
  }
}
export function listParts() { return [...index.parts.keys()].sort(); }

/** Resolve a type-1 reference to {key, file, base, prim}. key is unique per file. */
export function resolveRef(ref) {
  const r = ref.replace(/\\/g, '/').toLowerCase().trim();
  const slash = r.lastIndexOf('/');
  const dir = slash < 0 ? '' : r.slice(0, slash);
  const base = slash < 0 ? r : r.slice(slash + 1);
  const order = dir === 's' ? ['s'] : dir === '48' ? ['48', 'p'] : dir === '8' ? ['8', 'p'] : ['parts', 'p'];
  for (const k of order) {
    const f = index[k].get(base);
    if (f) return { key: k + '/' + base, file: f, base, prim: k === 'p' || k === '48' || k === '8' };
  }
  return null;
}

const parsed = new Map();
/** Parse a file once: its own triangles (local frame) and its sub-file references. */
export function parseFile(key, file, keep = true) {
  let rec = parsed.get(key);
  if (rec) return rec;
  let text;
  try { text = fs.readFileSync(file, 'latin1'); } catch { text = ''; }
  const tris = [];
  const refs = [];
  let desc = null, inv = false;
  let start = 0;
  const n = text.length;
  while (start < n) {
    let end = text.indexOf('\n', start);
    if (end < 0) end = n;
    let line = text.slice(start, end);
    start = end + 1;
    line = line.trim();
    if (!line) continue;
    const c = line.charCodeAt(0);
    if (c === 48 /* 0 */) {
      if (desc === null) desc = line.slice(1).trim();
      else if (line.indexOf('INVERTNEXT') > 0 && /^0\s+BFC\s+INVERTNEXT/.test(line)) inv = true;
      continue;
    }
    if (desc === null) desc = '';
    if (line.charCodeAt(1) !== 32 && line.charCodeAt(1) !== 9) continue;
    if (c === 49 /* 1 */) {
      const k = line.split(/\s+/);
      if (k.length < 15) continue;
      const m = new Float64Array(12);
      let ok = true;
      for (let i = 0; i < 12; i++) { m[i] = +k[i + 2]; if (!Number.isFinite(m[i])) ok = false; }
      if (!ok) continue;
      const r = resolveRef(k.slice(14).join(' '));
      if (r) refs.push({ m, r, inv });
      inv = false;
    } else if (c === 51 /* 3 */) {
      const k = line.split(/\s+/);
      if (k.length < 11) continue;
      for (let i = 2; i < 11; i++) tris.push(+k[i]);
    } else if (c === 52 /* 4 */) {
      const k = line.split(/\s+/);
      if (k.length < 14) continue;
      const v = [];
      for (let i = 2; i < 14; i++) v.push(+k[i]);
      tris.push(v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7], v[8]);
      tris.push(v[0], v[1], v[2], v[6], v[7], v[8], v[9], v[10], v[11]);
    }
  }
  rec = { desc: desc || '', tris: Float32Array.from(tris), refs };
  if (keep) parsed.set(key, rec);
  return rec;
}

// LDraw line 1: x y z a b c d e f g h i  ->  [x y z | a b c | d e f | g h i]
export function compose(A, B) { // A after B
  const o = new Float64Array(12);
  for (let i = 0; i < 3; i++) {
    const a0 = A[3 + i * 3], a1 = A[4 + i * 3], a2 = A[5 + i * 3];
    o[3 + i * 3] = a0 * B[3] + a1 * B[6] + a2 * B[9];
    o[4 + i * 3] = a0 * B[4] + a1 * B[7] + a2 * B[10];
    o[5 + i * 3] = a0 * B[5] + a1 * B[8] + a2 * B[11];
    o[i] = a0 * B[0] + a1 * B[1] + a2 * B[2] + A[i];
  }
  return o;
}
export const IDENT = Float64Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]);
export function xfPoint(M, x, y, z) {
  return [M[3] * x + M[4] * y + M[5] * z + M[0], M[6] * x + M[7] * y + M[8] * z + M[1], M[9] * x + M[10] * y + M[11] * z + M[2]];
}
export function xfDir(M, x, y, z) {
  return [M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z, M[9] * x + M[10] * y + M[11] * z];
}

/** Growable triangle buffer, reused between parts. */
export class TriBuf {
  constructor() { this.a = new Float32Array(1 << 16); this.n = 0; }
  reset() { this.n = 0; }
  push(M, t) {
    const need = this.n + t.length;
    if (need > this.a.length) {
      let cap = this.a.length; while (cap < need) cap *= 2;
      const b = new Float32Array(cap); b.set(this.a.subarray(0, this.n)); this.a = b;
    }
    const a = this.a; let n = this.n;
    for (let i = 0; i < t.length; i += 3) {
      const x = t[i], y = t[i + 1], z = t[i + 2];
      a[n++] = M[3] * x + M[4] * y + M[5] * z + M[0];
      a[n++] = M[6] * x + M[7] * y + M[8] * z + M[1];
      a[n++] = M[9] * x + M[10] * y + M[11] * z + M[2];
    }
    this.n = n;
  }
}

/**
 * Walk one file tree. onPrim(base, M, inside) is called for every reference to a primitive
 * (a file in p/, p/48, p/8); if it returns true the walk does not report primitives
 * below it (the feature is taken whole), but triangles are still collected.
 * inside = parity of BFC INVERTNEXT on the path: the surface faces inward (a hole).
 */
export function walk(key, file, buf, onPrim, maxTris = 3e6) {
  const stack = new Set();
  function rec(key, file, M, quiet, depth, top, inside) {
    if (depth > 16 || stack.has(key) || buf.n > maxTris * 9) return;
    stack.add(key);
    const f = parseFile(key, file, !top);
    if (f.tris.length) buf.push(M, f.tris);
    for (const ref of f.refs) {
      const W = compose(M, ref.m);
      let q = quiet;
      const ins = inside !== ref.inv;
      if (!q && ref.r.prim && onPrim) q = onPrim(ref.r.base, W, ins) === true;
      rec(ref.r.key, ref.r.file, W, q, depth + 1, false, ins);
    }
    stack.delete(key);
  }
  rec(key, file, IDENT, false, 0, true, false);
}

export function describe(key, file) { return parseFile(key, file, false).desc; }
/** Drop cached part and sub-part files; primitives stay. */
export function dropPartCache() { for (const k of parsed.keys()) if (k.startsWith('parts/') || k.startsWith('s/')) parsed.delete(k); }
