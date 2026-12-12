// shadow.mjs — read the LDCad shadow library as an INDEPENDENT witness.
// It is hand-written snap data by another author (Roland Melkert). Nothing in the derivation
// reads it. It is used only to measure the derivation.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, resolveRef, parseFile, compose, IDENT } from './ldraw-walk.mjs';

const SHADOW = path.join(ROOT, 'wag-viewer-prime-integration-20251112-055341 copy', 'LCADSHADOW_LIBRARY');
const DIR = { parts: 'parts', s: 'parts/s', p: 'p', 48: 'p', 8: 'p' };
const have = {};
for (const d of ['parts', 'parts/s', 'p']) {
  have[d] = new Set();
  try { for (const f of fs.readdirSync(path.join(SHADOW, d))) have[d].add(f.toLowerCase()); } catch { /* absent */ }
}
export const shadowAvailable = have.parts.size > 0;

function props(line) {
  const o = {};
  for (const m of line.matchAll(/\[\s*(\w+)\s*=\s*([^\]]*)\]/g)) o[m[1].toLowerCase()] = m[2].trim();
  return o;
}
function local(p) { // pos + ori -> 12-array in the LDraw line-1 order used by compose()
  const pos = (p.pos || '0 0 0').split(/\s+/).map(Number);
  const ori = (p.ori || '1 0 0 0 1 0 0 0 1').split(/\s+/).map(Number);
  return Float64Array.from([pos[0], pos[1], pos[2], ...ori]);
}
function gridOffsets(g) {
  if (!g) return [[0, 0]];
  const t = g.split(/\s+/);
  let i = 0;
  const cx = t[i].toUpperCase() === 'C' ? (i++, true) : false; const nx = +t[i++];
  const cz = t[i].toUpperCase() === 'C' ? (i++, true) : false; const nz = +t[i++];
  const dx = +t[i++], dz = +t[i++];
  const out = [];
  for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++)
    out.push([(cx ? a - (nx - 1) / 2 : a) * dx, (cz ? b - (nz - 1) / 2 : b) * dz]);
  return out;
}
function secs(s) {
  const t = (s || '').trim().split(/\s+/); const out = [];
  for (let i = 0; i + 2 < t.length + 0; i += 3) out.push({ shape: t[i].replace('_', '').toUpperCase(), r: +t[i + 1], len: +t[i + 2] });
  return out;
}
const memo = new Map();
function ownLines(key, base) {
  const d = DIR[key.split('/')[0]];
  if (!d || !have[d].has(base)) return [];
  const text = fs.readFileSync(path.join(SHADOW, d, base), 'latin1');
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^0\s+!LDCAD\s+SNAP_/.test(l));
}
/** All snaps of a file, in its own frame: [{cls, gender, id, caps, secs, M}] */
export function snapsOf(key, file, base, depth = 0) {
  if (memo.has(key)) return memo.get(key);
  memo.set(key, []); // cycle guard
  let inherited = [];
  if (depth < 14) for (const ref of parseFile(key, file).refs) {
    for (const s of snapsOf(ref.r.key, ref.r.file, ref.r.base, depth + 1)) inherited.push({ ...s, M: compose(ref.m, s.M) });
  }
  const own = [];
  for (const line of ownLines(key, base)) {
    const cls = /SNAP_(\w+)/.exec(line)[1];
    const p = props(line);
    if (cls === 'CLEAR') { inherited = p.id ? inherited.filter((s) => (s.id || '').toLowerCase() !== p.id.toLowerCase()) : []; continue; }
    const L = local(p);
    const offs = gridOffsets(p.grid);
    const place = (S) => { for (const [gx, gz] of offs) own.push({ ...S, M: compose(compose(L, Float64Array.from([gx, 0, gz, 1, 0, 0, 0, 1, 0, 0, 0, 1])), S.M || IDENT) }); };
    if (cls === 'INCL') {
      const r = p.ref && resolveRef(p.ref);
      if (r) for (const s of snapsOf(r.key, r.file, r.base, depth + 1)) place(s);
      continue;
    }
    place({ cls, gender: (p.gender || p.genderofs || '').toUpperCase(), id: p.id || '', caps: (p.caps || 'one').toLowerCase(), secs: secs(p.secs), raw: p.secs || '', center: /true/i.test(p.center || ''), M: null });
  }
  const all = inherited.concat(own);
  memo.set(key, all);
  return all;
}
/** Map one snap to this lineage's vocabulary (or an "other" tag). */
export function snapType(s) {
  if (s.cls === 'CLP') return 'clip';
  if (s.cls === 'FGR') return 'hinge-finger';
  if (s.cls !== 'CYL') return 'other';
  const sh = s.secs.map((x) => x.shape), rs = s.secs.map((x) => x.r);
  const total = s.secs.reduce((a, x) => a + x.len, 0);
  if (sh.includes('A')) return s.gender === 'M' ? 'axle' : 'axlehole';
  const raw = s.raw || '';
  if (s.gender === 'M') {
    if (rs.every((r) => r === 6) && total <= 5) return 'stud';
    if (/_L/i.test(raw) && rs.some((r) => r >= 6 && r <= 6.5)) return 'pin';
    if (rs.every((r) => r === 4)) return 'bar';
    return 'other';
  }
  if (s.id.toLowerCase() === 'astud') return 'tube';
  if (rs.every((r) => r === 6) && s.caps === 'one') return 'socket';
  if (rs.includes(6) && rs.includes(8)) return 'pinhole';
  if (rs.every((r) => r === 4)) return 'barhole';
  return 'other';
}
/** Snaps of a top-level part as {t, p:[x,y,z], n:[x,y,z]} (n = direction the snap opens / points). */
export function shadowPorts(name) {
  const r = resolveRef(name);
  if (!r) return null;
  const out = [];
  for (const s of snapsOf(r.key, r.file, r.base)) {
    const M = s.M;
    const p = [M[0], M[1], M[2]];
    // LDCad cylinders run from pos toward local -Y; a female mouth therefore faces local +Y
    let n = [M[4], M[7], M[10]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    const sign = s.gender === 'M' ? -1 : 1;
    n = [sign * n[0] / l, sign * n[1] / l, sign * n[2] / l];
    out.push({ t: snapType(s), p, n, cls: s.cls });
  }
  return out;
}
export function hasShadow(name) { return have.parts.has(name) || true; }
