#!/usr/bin/env node
// bake.cjs — data preparation for lineage 02-pile-is-palette.
// Reads the repository registries and the LDraw library, and writes two files
// next to index.html:
//   parts.json : registry subset (AABB b, footprint s, ports) for the pile's parts,
//                the starter-pile manifest, LDraw colours, and a second-method
//                cross-check (studs and socket depth read from the .dat geometry).
//   geom.bin   : flattened LDraw triangles (Float32 positions, Int8 normals).
// A part that the registries lack is described from its .dat by the same record
// shape (src:"dat"). Nothing here runs in the page; the kernel reads parts.json only.
// Usage: node tools/bake.cjs   (from anywhere)
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../../..');
const OUT = path.resolve(__dirname, '..');
const LD = path.join(ROOT, 'ldraw');
const PITCH = 20, STUD_H = 4;

// The starter pile at ?seed=1: [LDraw file id, count]. Data, not code paths.
const MANIFEST = [
  ['3001', 16], ['3003', 14], ['3004', 16], ['3005', 12], ['3002', 8], ['3010', 10], ['3622', 8], ['3009', 4],
  ['3020', 10], ['3022', 10], ['3023', 10], ['3024', 8], ['3021', 6], ['3710', 6], ['3623', 4], ['3795', 3], ['3031', 2],
  ['3039', 6], ['3040b', 4], ['3037', 2], ['3068b', 4], ['3069b', 4], ['3062b', 3],
];
const COLOURS = [4, 1, 14, 2, 15, 0, 25, 71];

// ---------- LDraw reader ----------
const cache = new Map();
function locate(name) {
  const n = name.toLowerCase().replace(/\\/g, '/');
  for (const d of ['parts', 'p', 'models']) {
    const f = path.join(LD, d, n);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
function load(name) {
  const key = name.toLowerCase().replace(/\\/g, '/');
  if (cache.has(key)) return cache.get(key);
  const f = locate(key);
  if (!f) { cache.set(key, null); return null; }
  const rec = { cw: false, items: [] };
  let invertNext = false;
  for (const raw of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const tok = line.split(/\s+/);
    if (tok[0] === '0') {
      if (tok[1] === 'BFC') {
        if (tok.includes('CW')) rec.cw = true;
        if (tok.includes('CCW')) rec.cw = false;
        if (tok.includes('INVERTNEXT')) invertNext = true;
      }
      continue;
    }
    if (tok[0] === '1') {
      const v = tok.slice(2, 14).map(Number);
      rec.items.push({ k: 1, m: v, file: tok.slice(14).join(' '), inv: invertNext, cw: rec.cw });
      invertNext = false;
    } else if (tok[0] === '3') {
      rec.items.push({ k: 3, v: tok.slice(2, 11).map(Number), cw: rec.cw });
    } else if (tok[0] === '4') {
      rec.items.push({ k: 4, v: tok.slice(2, 14).map(Number), cw: rec.cw });
    }
  }
  cache.set(key, rec);
  return rec;
}
// 4x3 transform as [x y z a b c d e f g h i]
const IDENT = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];
function mul(P, C) {
  const [px, py, pz, a, b, c, d, e, f, g, h, i] = P;
  const [cx, cy, cz, A, B, Cc, D, E, F, G, H, I] = C;
  return [
    a * cx + b * cy + c * cz + px, d * cx + e * cy + f * cz + py, g * cx + h * cy + i * cz + pz,
    a * A + b * D + c * G, a * B + b * E + c * H, a * Cc + b * F + c * I,
    d * A + e * D + f * G, d * B + e * E + f * H, d * Cc + e * F + f * I,
    g * A + h * D + i * G, g * B + h * E + i * H, g * Cc + h * F + i * I,
  ];
}
function xf(M, x, y, z) {
  return [M[3] * x + M[4] * y + M[5] * z + M[0], M[6] * x + M[7] * y + M[8] * z + M[1], M[9] * x + M[10] * y + M[11] * z + M[2]];
}
function det(M) {
  return M[3] * (M[7] * M[11] - M[8] * M[10]) - M[4] * (M[6] * M[11] - M[8] * M[9]) + M[5] * (M[6] * M[10] - M[7] * M[9]);
}
// Flatten a file into triangles; record stud and tube primitives (LDraw's own
// primitive vocabulary: stud*.dat; stud3*/stud4* are the underside pins/tubes).
function flatten(name, M, invert, out) {
  const rec = load(name);
  if (!rec) { out.missing.push(name); return; }
  const base = path.basename(name.toLowerCase().replace(/\\/g, '/'), '.dat');
  if (/^stud/.test(base) && !/^stug/.test(base)) {
    const p = xf(M, 0, 0, 0), q = xf(M, 0, -1, 0);
    const n = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const L = Math.hypot(...n) || 1;
    (/^stud[34]/.test(base) ? out.tubes : out.studs).push({ p: p.map(r2), n: n.map(v => r2(v / L)), prim: base });
  }
  for (const it of rec.items) {
    if (it.k === 1) {
      const C = mul(M, it.m);
      flatten(it.file, C, invert !== it.inv !== (det(it.m) < 0), out);
    } else {
      const v = it.v, flip = it.cw !== invert;
      const P = [];
      for (let i = 0; i < v.length; i += 3) P.push(xf(M, v[i], v[i + 1], v[i + 2]));
      const tris = it.k === 3 ? [[0, 1, 2]] : [[0, 1, 2], [0, 2, 3]];
      for (const t of tris) {
        const [a, b, c] = flip ? [t[2], t[1], t[0]] : t;
        out.tris.push(P[a], P[b], P[c]);
      }
    }
  }
}
const r2 = v => Math.round(v * 100) / 100;

// ---------- geometry helpers ----------
function faceNormal(a, b, c) {
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const L = Math.hypot(...n);
  return L > 1e-9 ? [n[0] / L, n[1] / L, n[2] / L, L / 2] : [0, 0, 0, 0];
}
function smoothNormals(tris) {
  const nT = tris.length / 3, fn = [];
  const byPos = new Map();
  for (let t = 0; t < nT; t++) {
    fn.push(faceNormal(tris[3 * t], tris[3 * t + 1], tris[3 * t + 2]));
    for (let k = 0; k < 3; k++) {
      const p = tris[3 * t + k], key = Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50) + ',' + Math.round(p[2] * 50);
      if (!byPos.has(key)) byPos.set(key, []);
      byPos.get(key).push(t);
    }
  }
  const out = new Int8Array(nT * 9), COS = Math.cos(38 * Math.PI / 180);
  for (let t = 0; t < nT; t++) {
    for (let k = 0; k < 3; k++) {
      const p = tris[3 * t + k], key = Math.round(p[0] * 50) + ',' + Math.round(p[1] * 50) + ',' + Math.round(p[2] * 50);
      let n = [0, 0, 0];
      for (const u of byPos.get(key)) {
        const d = fn[u][0] * fn[t][0] + fn[u][1] * fn[t][1] + fn[u][2] * fn[t][2];
        if (d > COS) { n[0] += fn[u][0] * fn[u][3]; n[1] += fn[u][1] * fn[u][3]; n[2] += fn[u][2] * fn[u][3]; }
      }
      const L = Math.hypot(...n) || 1;
      for (let j = 0; j < 3; j++) out[9 * t + 3 * k + j] = Math.round(127 * n[j] / L);
    }
  }
  return out;
}
function hull2(pts) {
  const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (P.length < 3) return P;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function hullArea(h) { let a = 0; for (let i = 0; i < h.length; i++) { const p = h[i], q = h[(i + 1) % h.length]; a += p[0] * q[1] - p[1] * q[0]; } return Math.abs(a) / 2; }
function hullInset(h, c) { // signed distance of c inside a CCW hull (min over edges)
  if (h.length < 3) return -1;
  let m = Infinity;
  for (let i = 0; i < h.length; i++) {
    const p = h[i], q = h[(i + 1) % h.length], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey) || 1;
    m = Math.min(m, (ex * (c[1] - p[1]) - ey * (c[0] - p[0])) / L);
  }
  return m;
}
// Ray straight up (-Y) from o; returns the nearest hit distance.
function rayUp(tris, o) {
  let best = Infinity;
  for (let t = 0; t < tris.length; t += 3) {
    const a = tris[t], b = tris[t + 1], c = tris[t + 2];
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const d = [0, -1, 0];
    const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]];
    const A = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(A) < 1e-9) continue;
    const s = [o[0] - a[0], o[1] - a[1], o[2] - a[2]];
    const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / A;
    if (u < -1e-6 || u > 1 + 1e-6) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]];
    const v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / A;
    if (v < -1e-6 || u + v > 1 + 1e-6) continue;
    const tt = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / A;
    if (tt > 1e-6 && tt < best) best = tt;
  }
  return best;
}

// ---------- registries ----------
const regParts = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'nabugo-parts.json'), 'utf8')).parts.map(p => [p.id, p]));
const regPorts = JSON.parse(fs.readFileSync(path.join(ROOT, 'nabugo-ports.json'), 'utf8'));
const AX = regPorts.axes;

const colours = {};
for (const line of fs.readFileSync(path.join(LD, 'LDConfig.ldr'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^0 !COLOUR\s+(\S+)\s+CODE\s+(\d+)\s+VALUE\s+(#[0-9A-Fa-f]{6})/);
  if (m && COLOURS.includes(+m[2])) colours[m[2]] = { name: m[1], hex: m[3] };
}

const parts = {}, chunks = [];
let off = 0;
const report = [];
for (const [id] of MANIFEST) {
  const out = { tris: [], studs: [], tubes: [], missing: [] };
  flatten(id + '.dat', IDENT, false, out);
  if (!out.tris.length) throw new Error('no geometry for ' + id);
  const bb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of out.tris) for (let k = 0; k < 3; k++) { bb[k] = Math.min(bb[k], p[k]); bb[k + 3] = Math.max(bb[k + 3], p[k]); }
  const datB = bb.map(r2);
  const reg = regParts.get(id), rp = regPorts.map[id];
  // Registry record, or the same shape read from the .dat when the registry has none.
  const b = reg ? reg.b : datB;
  const s = reg ? reg.s : [Math.round((datB[3] - datB[0]) / PITCH), Math.round((datB[5] - datB[2]) / PITCH)];
  const ports = rp ? rp : out.studs.map(st => [0, st.p[0], st.p[1], st.p[2], AX.findIndex(a => a[0] * st.n[0] + a[1] * st.n[1] + a[2] * st.n[2] > 0.99)]);
  // Second-method check 1: registry studs against stud primitives in the .dat.
  const regStuds = ports.filter(p => p[0] === 0);
  const key = (p, n) => [p[0], p[1], p[2]].map(v => Math.round(v * 10)).join(',') + '|' + n.map(v => Math.round(v)).join(',');
  const A = new Set(regStuds.map(p => key([p[1], p[2], p[3]], AX[p[4]]))), B = new Set(out.studs.map(st => key(st.p, st.n)));
  const studsAgree = A.size === B.size && [...A].every(k => B.has(k));
  // Second-method check 2: every derived socket cell is open to stud depth in the geometry.
  const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2;
  let cells = 0, open = 0;
  for (let i = 0; i < s[0]; i++) for (let j = 0; j < s[1]; j++) {
    const x = cx - (s[0] - 1) * PITCH / 2 + i * PITCH, z = cz - (s[1] - 1) * PITCH / 2 + j * PITCH;
    cells++;
    const probes = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]];
    if (probes.every(([dx, dz]) => rayUp(out.tris, [x + dx, b[4] + 1, z + dz]) >= 1 + STUD_H - 0.11)) open++;
  }
  // Resting faces: for each AABB face, the hull of the geometry that touches the face plane.
  // The face is stable when the hull contains the projected box centre. Order: +X,-X,+Y,-Y,+Z,-Z.
  const cen = [(datB[0] + datB[3]) / 2, (datB[1] + datB[4]) / 2, (datB[2] + datB[5]) / 2];
  const rest = AX.map((a, f) => {
    const ax = f >> 1, plane = a[ax] > 0 ? datB[ax + 3] : datB[ax];
    const [u, v] = [0, 1, 2].filter(k => k !== ax);
    const pts = [];
    for (const p of out.tris) if (Math.abs(p[ax] - plane) < 0.3) pts.push([p[u], p[v]]);
    const h = hull2(pts);
    return hullInset(h, [cen[u], cen[v]]) >= 2 ? Math.round(hullArea(h)) : 0;
  });
  const pos = new Float32Array(out.tris.length * 3);
  out.tris.forEach((p, i) => { pos[3 * i] = p[0]; pos[3 * i + 1] = p[1]; pos[3 * i + 2] = p[2]; });
  const nrm = smoothNormals(out.tris);
  const pad = (4 - (nrm.length % 4)) % 4;
  parts[id] = {
    id, d: reg ? reg.d : null, src: reg ? 'registry' : 'dat', b, s, ports, rest,
    check: { datB, datStuds: out.studs.length, datTubes: out.tubes.length, studsAgree, cells, open, missing: out.missing.length },
    geom: { tris: out.tris.length / 3, pos: off, nrm: off + pos.byteLength },
  };
  chunks.push(Buffer.from(pos.buffer), Buffer.from(nrm.buffer), Buffer.alloc(pad));
  off += pos.byteLength + nrm.length + pad;
  report.push(`${id.padEnd(6)} src=${parts[id].src.padEnd(8)} tris=${String(out.tris.length / 3).padStart(5)} b=${JSON.stringify(b)} s=${JSON.stringify(s)} studs reg/dat=${regStuds.length}/${out.studs.length} agree=${studsAgree} sockets open=${open}/${cells} rest=${JSON.stringify(rest)} missing=${out.missing.length}`);
}
const compat = JSON.parse(fs.readFileSync(path.join(ROOT, 'ldraw-affordance/library/compatibility.json'), 'utf8'));
fs.writeFileSync(path.join(OUT, 'geom.bin'), Buffer.concat(chunks));
fs.writeFileSync(path.join(OUT, 'parts.json'), JSON.stringify({
  note: 'Subset of nabugo-parts.json and nabugo-ports.json for lineage 02, written by tools/bake.cjs. check.* is a second-method reading of ldraw/parts/*.dat.',
  ldu: { stud: PITCH, plate: 8, brick: 24, studHeight: STUD_H },
  axes: AX, manifest: MANIFEST, palette: COLOURS, colours,
  compatSource: 'ldraw-affordance/library/compatibility.json', compatVersion: compat.version,
  parts,
}));
console.log(report.join('\n'));
console.log('geom.bin', off, 'bytes; parts', Object.keys(parts).length, 'pile', MANIFEST.reduce((a, m) => a + m[1], 0));
