// Reads a part from the LDraw library as raw triangles. Nothing else is known about the part.
// The kernel never looks at file names, descriptions, or which primitive a triangle came from.
// (Stud primitive placements are returned separately as ground truth for validation only.)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const LDRAW = path.resolve(here, '../../ldraw');

const fileCache = new Map();
export const clearCache = () => fileCache.clear();
function locate(ref) {
  const name = ref.replace(/\\/g, '/').toLowerCase().trim();
  for (const dir of ['parts', 'p', 'models']) {
    const f = path.join(LDRAW, dir, name);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

function parse(ref) {
  const key = ref.toLowerCase();
  if (fileCache.has(key)) return fileCache.get(key);
  const f = locate(ref);
  const out = { refs: [], tris: [], found: !!f };
  fileCache.set(key, out);
  if (!f) return out;
  for (const raw of fs.readFileSync(f, 'latin1').split(/\r?\n/)) {
    const line = raw.trim();
    const c = line.charCodeAt(0);
    if (c === 49 /* 1 */) {
      const t = line.split(/\s+/);
      if (t.length < 15) continue;
      const n = t.slice(2, 14).map(Number);
      out.refs.push({ m: n, file: t.slice(14).join(' ') });
    } else if (c === 51 /* 3 */) {
      const n = line.split(/\s+/).slice(2, 11).map(Number);
      if (n.length === 9 && n.every(Number.isFinite)) out.tris.push(n);
    } else if (c === 52 /* 4 */) {
      const n = line.split(/\s+/).slice(2, 14).map(Number);
      if (n.length === 12 && n.every(Number.isFinite)) {
        out.tris.push([n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7], n[8]]);
        out.tris.push([n[0], n[1], n[2], n[6], n[7], n[8], n[9], n[10], n[11]]);
      }
    }
  }
  return out;
}

// m = [x y z a b c d e f g h i]; p' = [a b c; d e f; g h i] p + [x y z]
function compose(P, C) {
  const [px, py, pz, a, b, c, d, e, f, g, h, i] = P;
  const [cx, cy, cz, A, B, Cc, D, E, F, G, H, I] = C;
  return [
    a * cx + b * cy + c * cz + px, d * cx + e * cy + f * cz + py, g * cx + h * cy + i * cz + pz,
    a * A + b * D + c * G, a * B + b * E + c * H, a * Cc + b * F + c * I,
    d * A + e * D + f * G, d * B + e * E + f * H, d * Cc + e * F + f * I,
    g * A + h * D + i * G, g * B + h * E + i * H, g * Cc + h * F + i * I,
  ];
}
const IDENT = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];

export function loadPart(id) {
  const ref = id.toLowerCase().endsWith('.dat') ? id : id + '.dat';
  const tris = [];
  const studs = []; // validation only
  const studPrims = []; // validation only: every primitive whose name starts with "stud"
  const missing = new Set();
  (function walk(file, M, depth) {
    if (depth > 24) return;
    const f = parse(file);
    if (!f.found) { missing.add(file); return; }
    const [x, y, z, a, b, c, d, e, ff, g, h, i] = M;
    for (const t of f.tris) {
      for (let k = 0; k < 9; k += 3) {
        const u = t[k], v = t[k + 1], w = t[k + 2];
        tris.push(a * u + b * v + c * w + x, d * u + e * v + ff * w + y, g * u + h * v + i * w + z);
      }
    }
    for (const r of f.refs) {
      const C = compose(M, r.m);
      const base = r.file.replace(/\\/g, '/').toLowerCase().split('/').pop();
      if (/^stud(2|2a|p01|el|10|15|a)?\.dat$/.test(base)) studs.push({ p: [C[0], C[1], C[2]], up: [-C[4], -C[7], -C[10]], prim: base });
      if (/^stud/.test(base)) studPrims.push({ p: [C[0], C[1], C[2]], up: [-C[4], -C[7], -C[10]], prim: base.slice(0, -4) });
      walk(r.file, C, depth + 1);
    }
  })(ref, IDENT, 0);
  const T = new Float32Array(tris);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < T.length; k += 3) for (let a = 0; a < 3; a++) { if (T[k + a] < lo[a]) lo[a] = T[k + a]; if (T[k + a] > hi[a]) hi[a] = T[k + a]; }
  let desc = '';
  const f = locate(ref);
  if (f) desc = (fs.readFileSync(f, 'latin1').split(/\r?\n/)[0] || '').replace(/^0\s+/, '').trim();
  return { id: id.replace(/\.dat$/i, ''), tris: T, lo, hi, studs, studPrims, missing: [...missing], desc, found: !!f };
}

export function listParts() {
  return fs.readdirSync(path.join(LDRAW, 'parts')).filter((n) => n.toLowerCase().endsWith('.dat')).map((n) => n.slice(0, -4)).sort();
}
