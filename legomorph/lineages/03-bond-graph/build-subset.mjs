// Writes parts-subset.json: the only part and port data the kernel loads.
// Reads the two registries, copies the rule table, and re-reads top studs from
// the LDraw .dat tree by a second method (walk of type-1 references) so that a
// registry error does not pass unseen (SCION section 8, correlated blind spot).
// Run from anywhere: node build-subset.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const want = process.argv.slice(2).length ? process.argv.slice(2)
  : ['3001', '3003', '3004', '3005', '3020', '3022', '3023', '3024', '3039', '3068b', '3010', '3069b'];

const partsReg = JSON.parse(fs.readFileSync(path.join(root, 'nabugo-parts.json'), 'utf8'));
const portsReg = JSON.parse(fs.readFileSync(path.join(root, 'nabugo-ports.json'), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(root, 'ldraw-affordance/library/compatibility.json'), 'utf8'));
const byId = new Map(partsReg.parts.map(p => [p.id, p]));

// ---- second method: read the .dat tree -------------------------------------
const dirs = ['parts', 'p', 'parts/s', 'p/48', 'p/8'].map(d => path.join(root, 'ldraw', d));
const fileCache = new Map();
function readDat(name) {
  const key = name.toLowerCase().replace(/\\/g, '/');
  if (fileCache.has(key)) return fileCache.get(key);
  let text = null;
  for (const d of [path.join(root, 'ldraw/parts'), path.join(root, 'ldraw/p'), ...dirs]) {
    const f = path.join(d, key);
    if (fs.existsSync(f)) { text = fs.readFileSync(f, 'utf8'); break; }
  }
  fileCache.set(key, text);
  return text;
}
const mul = (A, B) => { // 4x3 affine as {m:[9], t:[3]}
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0], t = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) m[i * 3 + j] = A.m[i * 3] * B.m[j] + A.m[i * 3 + 1] * B.m[3 + j] + A.m[i * 3 + 2] * B.m[6 + j];
    t[i] = A.m[i * 3] * B.t[0] + A.m[i * 3 + 1] * B.t[1] + A.m[i * 3 + 2] * B.t[2] + A.t[i];
  }
  return { m, t };
};
const isTopStud = n => /^stu[d2]/.test(n) && !/^stud?[34]/.test(n) && !/^stu2[34]/.test(n) && !/^stud16|^stud12/.test(n);
function walk(name, X, out, depth = 0) {
  const text = readDat(name);
  if (text == null) { out.missing.push(name); return; }
  for (const line of text.split(/\r?\n/)) {
    const f = line.trim().split(/\s+/);
    if (f[0] === '1') {
      const n = f.slice(2, 14).map(Number), child = f.slice(14).join(' ').toLowerCase().replace(/\\/g, '/');
      const L = { m: n.slice(3), t: n.slice(0, 3) }, W = mul(X, L), base = child.split('/').pop();
      if (isTopStud(base)) {
        const nrm = [-W.m[1], -W.m[4], -W.m[7]], len = Math.hypot(...nrm);
        out.studs.push({ p: W.t.map(v => Math.round(v * 1000) / 1000), n: nrm.map(v => Math.round(v / len)) });
      }
      walk(child, W, out, depth + 1);
    } else if (f[0] === '3' || f[0] === '4' || f[0] === '2') {
      const k = f[0] === '2' ? 2 : Number(f[0]);
      for (let v = 0; v < k; v++) {
        const p = [Number(f[2 + v * 3]), Number(f[3 + v * 3]), Number(f[4 + v * 3])];
        for (let i = 0; i < 3; i++) {
          const w = X.m[i * 3] * p[0] + X.m[i * 3 + 1] * p[1] + X.m[i * 3 + 2] * p[2] + X.t[i];
          if (w < out.b[i]) out.b[i] = w;
          if (w > out.b[i + 3]) out.b[i + 3] = w;
        }
      }
    }
  }
}
function fromDat(id) {
  const out = { studs: [], b: [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], missing: [] };
  walk(id + '.dat', { m: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] }, out);
  out.b = out.b.map(v => Math.round(v * 1000) / 1000);
  return out;
}
function movedTo(id) { // an LDraw "~Moved to" stub names the real part
  const text = readDat(id + '.dat') || '';
  const m = /^0\s+~Moved to\s+(\S+)/m.exec(text);
  return m ? m[1] : null;
}

// ---- assemble ---------------------------------------------------------------
const AX = portsReg.axes;
const parts = [], audit = [];
for (const id of want) {
  let src = id, alias = null;
  if (!byId.has(src)) { alias = movedTo(src); if (alias && byId.has(alias)) src = alias; }
  const reg = byId.get(src), rows = portsReg.map[src] || [];
  const dat = fromDat(id);
  if (!reg) { audit.push({ id, ok: false, note: 'no registry entry and no alias' }); continue; }
  const regStuds = rows.filter(r => r[0] === 0).map(r => [r[1], r[2], r[3], ...AX[r[4]]].join(',')).sort();
  const datStuds = dat.studs.map(s => [...s.p, ...s.n].join(',')).sort();
  const studsAgree = JSON.stringify(regStuds) === JSON.stringify(datStuds);
  // the registry box includes the stud tips; the polygon walk here sees stud primitives too
  const boxAgree = reg.b.every((v, i) => Math.abs(v - dat.b[i]) <= 0.51);
  audit.push({ id, source: src, alias, registryStuds: regStuds.length, datStuds: datStuds.length, studsAgree, registryBox: reg.b, datBox: dat.b, boxAgree, missingFiles: dat.missing.length });
  parts.push({ id, d: reg.d.replace(/\s+/g, ' '), c: reg.c, source: src, b: reg.b, s: reg.s, ports: rows, portsInRegistry: !!portsReg.map[src] });
}

const subset = {
  generated: new Date().toISOString().slice(0, 10),
  note: 'Subset of nabugo-parts.json and nabugo-ports.json for lineage 03-bond-graph. ports rows are [type,x,y,z,axis] exactly as in the registry. The rule table is a verbatim copy of ldraw-affordance/library/compatibility.json. portTypes, derive and floor are the only modelling choices and they are data, not code.',
  units: 'LDU',
  axes: AX,
  rules,
  portTypes: {
    0: { type: 'stud', gender: 'male', prefix: 's', protrude: 4, half: 6 },
    1: { type: 'tube', gender: 'female', prefix: 't', protrude: 0, half: 0 }
  },
  derive: [
    { why: 'Registry tubes are not sockets. One receptor per pitch cell of the box face that looks along `axis`, centred in the cell, on the face plane.', type: 'stud', gender: 'female', prefix: 'r', axis: 2, pitch: 20 }
  ],
  floor: { y: 0, studded: true, pitch: 20, phase: [10, 10], extent: [-320, -320, 320, 320], portType: 0, up: 3 },
  colors: { 4: 'c91a09', 1: '0055bf', 14: 'f2cd37', 2: '237841', 15: 'f4f4f4', 25: 'fe8a18', 71: 'a0a5a9', 72: '6c6e68', 19: 'e4cd9e', 0: '1b2a34', 27: 'bbe90b', 321: '36aebf' },
  starter: { 3001: 4, 3003: 4, 3004: 4, 3005: 4, 3020: 4, 3022: 4, 3023: 2, 3024: 2, 3039: 2, '3068b': 2, 3010: 2, '3069b': 2 },
  parts,
  audit
};
fs.writeFileSync(path.join(here, 'parts-subset.json'), JSON.stringify(subset, null, 1));
for (const a of audit) console.log(a.id.padEnd(6), 'src', String(a.source).padEnd(6), 'studs reg/dat', a.registryStuds, a.datStuds, a.studsAgree ? 'AGREE' : 'DIFFER', 'box', a.boxAgree ? 'AGREE' : 'DIFFER ' + JSON.stringify(a.datBox) + ' vs ' + JSON.stringify(a.registryBox), 'missing', a.missingFiles);
