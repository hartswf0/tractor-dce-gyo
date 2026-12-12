#!/usr/bin/env node
// verify.mjs: independent invariant checker for Lego Morph lineage pages.
//
//   node legomorph/verify/verify.mjs <url> [--out report.json] [--pre "<js run in the page first>"] [--timeout 60000]
//        [--no-legalize]   do not call legalize() when the build is empty (test the page as it opens)
//        [--op-extra '{"hand":"critic","rev":"$rev"}']   extra fields merged into every operation ($rev = current rev)
//   node legomorph/verify/verify.mjs --static <dir> [--out hits.json]
//
// The page is judged only through window.LegoMorph. All geometry comes from geometry-oracle.mjs
// (LDraw .dat files), never from the page and never from nabugo-ports.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { partGeometry, compact, normalizeId, REPO } from './geometry-oracle.mjs';

export const TOL = {
  port: 0.5,      // LDU: stud and socket positions coincide
  normal: -0.99,  // dot product of stud axis and socket normal: opposed
  overlap: 0.5,   // LDU: penetration depth above which two volumes overlap
  floor: 0.5,     // LDU: bottom face is on the floor plane
  pose: 0.05,     // LDU: position equality (export, pose obeyed)
  rot: 1e-3,      // matrix entry equality
};
export const STARTER = { 3001: 4, 3003: 4, 3004: 4, 3005: 4, 3020: 4, 3022: 4, 3023: 2, 3024: 2, 3039: 2, '3068b': 2 };
const CONTRACT_ID = /\b(P[1-8]|I[1-7])\b/;

// ------------------------------------------------------------------ vector helpers
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const unit = (a) => { const l = len(a); return l > 1e-12 ? scale(a, 1 / l) : [0, 0, 0]; };
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const mtv = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const rotY = (deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rnd = (x, d = 3) => (typeof x === 'number' ? Math.round(x * 10 ** d) / 10 ** d + 0 : x);
const rv = (v, d = 3) => (Array.isArray(v) ? v.map((x) => rnd(x, d)) : v);
const det3 = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);

// ------------------------------------------------------------------ oracle access
const geoCache = new Map();
export function geoOf(partId) {
  const k = normalizeId(partId);
  if (!geoCache.has(k)) geoCache.set(k, compact(partGeometry(k)));
  return geoCache.get(k);
}

/** Place a state part in the world: oriented body box, studs, sockets. */
export function place(p) {
  const g = geoOf(p.part);
  const out = { id: p.id, part: normalizeId(p.part), t: p.t, r: p.r, known: !!g.found, geo: g };
  if (!g.found) return out;
  const [x0, y0, z0, x1, y1, z1] = g.box;
  const r = p.r, t = p.t;
  const cols = [[r[0], r[3], r[6]], [r[1], r[4], r[7]], [r[2], r[5], r[8]]];
  const lens = cols.map(len);
  out.axes = cols.map(unit);
  out.half = [((x1 - x0) / 2) * lens[0], ((y1 - y0) / 2) * lens[1], ((z1 - z0) / 2) * lens[2]];
  out.c = add(mv(r, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]), t);
  out.aabb = aabbOf(out);
  out.studs = g.studs.map((s) => ({ p: add(mv(r, s.p), t), n: unit(mv(r, s.n)) }));
  out.sockets = g.sockets.map((s) => ({ p: add(mv(r, s.p), t), n: unit(mv(r, s.n)) }));
  return out;
}
function aabbOf(o) {
  const e = [0, 1, 2].map((k) => o.half[0] * Math.abs(o.axes[0][k]) + o.half[1] * Math.abs(o.axes[1][k]) + o.half[2] * Math.abs(o.axes[2][k]));
  return { min: sub(o.c, e), max: add(o.c, e) };
}
/** Separating-axis test for two oriented boxes. Returns the penetration depth (<= 0 when separated). */
export function obbPenetration(A, B) {
  const d = sub(B.c, A.c);
  let best = Infinity;
  const test = (L) => {
    const l = len(L);
    if (l < 1e-9) return true;
    const n = scale(L, 1 / l);
    const ra = A.half[0] * Math.abs(dot(n, A.axes[0])) + A.half[1] * Math.abs(dot(n, A.axes[1])) + A.half[2] * Math.abs(dot(n, A.axes[2]));
    const rb = B.half[0] * Math.abs(dot(n, B.axes[0])) + B.half[1] * Math.abs(dot(n, B.axes[1])) + B.half[2] * Math.abs(dot(n, B.axes[2]));
    const o = ra + rb - Math.abs(dot(n, d));
    if (o < best) best = o;
    return o > 0;
  };
  for (let i = 0; i < 3; i++) if (!test(A.axes[i])) return best;
  for (let i = 0; i < 3; i++) if (!test(B.axes[i])) return best;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (!test(cross(A.axes[i], B.axes[j]))) return best;
  return best;
}
/** A stud as a small oriented box: 4 LDU along its axis, 9 LDU across (inscribed in the 12 LDU cylinder). */
function studBox(s) {
  const n = s.n;
  const u = unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]));
  const v = cross(n, u);
  const o = { c: add(s.p, scale(n, 2)), axes: [n, u, v], half: [2, 4.5, 4.5] };
  o.aabb = aabbOf(o);
  return o;
}
const aabbTouch = (a, b, m = 0) => a.min[0] <= b.max[0] + m && b.min[0] <= a.max[0] + m && a.min[1] <= b.max[1] + m && b.min[1] <= a.max[1] + m && a.min[2] <= b.max[2] + m && b.min[2] <= a.max[2] + m;

/** Is world stud s seated in a hollow tube of placed part P (stud-in-tube, outside the lattice rule)? */
function tubeSeat(s, P) {
  if (!P.known || !P.geo.tubes || !P.geo.tubes.length) return false;
  const lp = mtv(P.r, sub(s.p, P.t));
  const ln = mtv(P.r, s.n);
  if (ln[1] > TOL.normal) return false;
  if (Math.abs(lp[1] - P.geo.box[4]) > TOL.port) return false;
  return P.geo.tubes.some((q) => Math.abs(lp[0] - q[0]) <= TOL.port && Math.abs(lp[2] - q[1]) <= TOL.port);
}

// ------------------------------------------------------------------ state normalisation
export function normState(raw) {
  const problems = [];
  if (!raw || typeof raw !== 'object') return { state: null, problems: ['getState() returned ' + (raw === null ? 'null' : typeof raw)] };
  const st = { units: raw.units, rev: raw.rev, parts: [], bonds: [], floor: raw.floor ?? null, extraKeys: Object.keys(raw).filter((k) => !['units', 'rev', 'parts', 'bonds', 'floor'].includes(k)) };
  if (raw.units !== 'LDU') problems.push('units is ' + JSON.stringify(raw.units) + ', expected "LDU"');
  if (typeof raw.rev !== 'number') problems.push('rev is not a number');
  if (!Array.isArray(raw.parts)) problems.push('parts is not an array');
  if (!Array.isArray(raw.bonds)) problems.push('bonds is not an array');
  if (!raw.floor || typeof raw.floor.y !== 'number') problems.push('floor.y is missing');
  else if (typeof raw.floor.studded !== 'boolean') problems.push('floor.studded is not a boolean');
  const seen = new Set();
  const partProblems = new Set();
  for (const p of Array.isArray(raw.parts) ? raw.parts : []) {
    if (!p || typeof p !== 'object') { partProblems.add('a part is not an object'); continue; }
    let t = p.t, r = p.r;
    if (t && !Array.isArray(t) && typeof t.x === 'number') { t = [t.x, t.y, t.z]; partProblems.add('t is an {x,y,z} object, not an array'); }
    if (Array.isArray(r) && r.length === 3 && Array.isArray(r[0])) { r = r.flat(); partProblems.add('r is nested 3x3, not flat [9]'); }
    if (!Array.isArray(t) || t.length !== 3 || t.some((x) => typeof x !== 'number' || !Number.isFinite(x))) { partProblems.add('t is not three finite numbers (part ' + p.id + ')'); t = [0, 0, 0]; }
    if (!Array.isArray(r) || r.length !== 9 || r.some((x) => typeof x !== 'number' || !Number.isFinite(x))) { partProblems.add('r is not nine finite numbers (part ' + p.id + ')'); r = I3.slice(); }
    if (p.id === undefined || p.id === null) partProblems.add('a part has no id');
    if (seen.has(p.id)) partProblems.add('duplicate part id ' + p.id);
    seen.add(p.id);
    if (typeof p.part !== 'string' && typeof p.part !== 'number') partProblems.add('part ' + p.id + ' has no "part" field');
    if (!['pile', 'hand', 'build'].includes(p.where)) partProblems.add('where is ' + JSON.stringify(p.where) + ' (part ' + p.id + ')');
    st.parts.push({ id: p.id, part: String(p.part ?? ''), color: p.color, t, r, where: p.where });
  }
  st.bonds = Array.isArray(raw.bonds) ? raw.bonds.filter((b) => b && typeof b === 'object') : [];
  return { state: st, problems: problems.concat([...partProblems].slice(0, 12)) };
}
const multiset = (st) => { const m = {}; for (const p of st.parts) { const k = normalizeId(p.part); m[k] = (m[k] || 0) + 1; } return m; };
const sameMultiset = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every((k) => a[k] === b[k]); };
const idSet = (st) => st.parts.map((p) => String(p.id)).sort().join('\u0001');
const FLOOR_NAMES = /^(floor|ground|base|baseplate|table|world)$/i;
const bondEnd = (v) => (v && typeof v === 'object' ? v.id ?? v.part ?? v : v);

/** Comparable digest: where of every part, pose of every build part, the bonds. Pile and hand poses may drift. */
export function digest(st) {
  const parts = st.parts.map((p) => String(p.id) + ':' + p.where + (p.where === 'build' ? ':' + rv(p.t, 2).join(',') + ':' + rv(p.r, 3).join(',') : '')).sort();
  const bonds = st.bonds.map((b) => { const e = [String(bondEnd(b.a)) + '/' + JSON.stringify(b.aPort ?? null), String(bondEnd(b.b)) + '/' + JSON.stringify(b.bPort ?? null)].sort(); return e.join('~'); }).sort();
  return JSON.stringify([parts, bonds]);
}

// ------------------------------------------------------------------ the state checks (I1, I2, I2+, I3, poses)
export function checkState(st) {
  const res = { counts: {}, unknownParts: [], lowConfidenceParts: [] };
  const build = st.parts.filter((p) => p.where === 'build');
  res.counts = { parts: st.parts.length, build: build.length, pile: st.parts.filter((p) => p.where === 'pile').length, hand: st.parts.filter((p) => p.where === 'hand').length, bonds: st.bonds.length };
  const floorY = st.floor && typeof st.floor.y === 'number' ? st.floor.y : null;

  // poses: P1 rigid (rotation matrix), P2 quantized (axis aligned in the build)
  const badRigid = [], offAxis = [];
  for (const p of st.parts) {
    const r = p.r;
    let err = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const v = r[i * 3] * r[j * 3] + r[i * 3 + 1] * r[j * 3 + 1] + r[i * 3 + 2] * r[j * 3 + 2];
      err = Math.max(err, Math.abs(v - (i === j ? 1 : 0)));
    }
    const d = det3(r);
    if (err > 1e-3 || d < 0) badRigid.push({ id: p.id, part: p.part, where: p.where, r: rv(p.r, 4), det: rnd(d, 4) });
    else if (p.where === 'build' && r.some((x) => Math.min(Math.abs(x), Math.abs(Math.abs(x) - 1)) > TOL.rot)) offAxis.push({ id: p.id, part: p.part, r: rv(p.r, 4) });
  }

  const placed = build.map(place);
  const byId = new Map(placed.map((P) => [String(P.id), P]));
  for (const P of placed) {
    if (!P.known) res.unknownParts.push({ id: P.id, part: P.part });
    else if (P.geo.socketConfidence === 'low') res.lowConfidenceParts.push({ id: P.id, part: P.part, why: P.geo.socketReasons });
  }
  const known = placed.filter((P) => P.known);

  // geometric stud/socket coincidences: point hash of sockets, cell 1 LDU
  const cell = (p) => [Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])];
  const sock = new Map();
  known.forEach((P, pi) => P.sockets.forEach((s, si) => { const k = cell(s.p).join(','); (sock.get(k) || sock.set(k, []).get(k)).push([pi, si]); }));
  const pairs = new Map();      // "idA|idB" (sorted) -> { n, studs:[{studPart, socketPart, p}] }
  const seated = new Set();     // "studPartIdx:studIdx:socketPartIdx"
  const pairKey = (a, b) => (String(a) < String(b) ? a + '|' + b : b + '|' + a);
  known.forEach((P, pi) => P.studs.forEach((s, si) => {
    const c = cell(s.p);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const list = sock.get((c[0] + dx) + ',' + (c[1] + dy) + ',' + (c[2] + dz));
      if (!list) continue;
      for (const [qi, qsi] of list) {
        if (qi === pi) continue;
        const q = known[qi].sockets[qsi];
        if (len(sub(q.p, s.p)) > TOL.port || dot(q.n, s.n) > TOL.normal) continue;
        const k = pairKey(P.id, known[qi].id);
        const e = pairs.get(k) || pairs.set(k, { a: P.id, b: known[qi].id, n: 0, at: [] }).get(k);
        e.n++; e.at.push({ stud: P.id, socket: known[qi].id, p: rv(s.p, 2) });
        seated.add(pi + ':' + si + ':' + qi);
      }
    }
  }));
  res.geometricBonds = [...pairs.values()].map((e) => ({ a: e.a, b: e.b, studs: e.n }));

  // I1: body/body and stud/body overlap among build parts, via a spatial hash on the boxes
  const overlaps = [], approx = [], studIn = [], studUncertain = [], below = [];
  const GRID = 40;
  const grid = new Map();
  known.forEach((P, i) => {
    const a = P.aabb;
    for (let x = Math.floor((a.min[0] - 5) / GRID); x <= Math.floor((a.max[0] + 5) / GRID); x++)
      for (let y = Math.floor((a.min[1] - 5) / GRID); y <= Math.floor((a.max[1] + 5) / GRID); y++)
        for (let z = Math.floor((a.min[2] - 5) / GRID); z <= Math.floor((a.max[2] + 5) / GRID); z++) {
          const k = x + ',' + y + ',' + z; (grid.get(k) || grid.set(k, []).get(k)).push(i);
        }
    // a part that lies wholly at or under the floor plane is the floor itself (a baseplate held as a part)
    P.isFloor = floorY !== null && a.min[1] >= floorY - TOL.floor;
    if (floorY !== null && !P.isFloor && a.max[1] > floorY + TOL.floor) below.push({ id: P.id, part: P.part, bottomY: rnd(a.max[1]), floorY });
    else if (floorY !== null && !P.isFloor) {
      const deep = P.studs.filter((s) => s.p[1] + 4 * s.n[1] > floorY + TOL.floor);
      if (deep.length) below.push({ id: P.id, part: P.part, studsThroughFloor: deep.length, studTipY: rnd(deep[0].p[1] + 4 * deep[0].n[1]), floorY });
    }
  });
  const tested = new Set();
  let pairCount = 0;
  for (const list of grid.values()) for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
    const i = Math.min(list[x], list[y]), j = Math.max(list[x], list[y]);
    const k = i * 1e6 + j;
    if (tested.has(k)) continue;
    tested.add(k); pairCount++;
    const A = known[i], B = known[j];
    if (!aabbTouch(A.aabb, B.aabb, 5)) continue;
    const pen = obbPenetration(A, B);
    if (pen > TOL.overlap) {
      const rec = { a: A.id, aPart: A.part, aT: rv(A.t, 2), b: B.id, bPart: B.part, bT: rv(B.t, 2), depth: rnd(pen) };
      (A.geo.boxLike && B.geo.boxLike ? overlaps : approx).push(rec);
    }
    for (const [S, si0, T, ti0] of [[A, i, B, j], [B, j, A, i]]) {
      S.studs.forEach((s, si) => {
        const sb = studBox(s);
        if (!aabbTouch(sb.aabb, T.aabb)) return;
        const pen2 = obbPenetration(sb, T);
        if (pen2 <= TOL.overlap) return;
        if (seated.has(si0 + ':' + si + ':' + ti0) || tubeSeat(s, T)) return;
        const rec = { stud: S.id, studPart: S.part, studAt: rv(s.p, 2), body: T.id, bodyPart: T.part, depth: rnd(pen2) };
        (T.geo.socketConfidence === 'low' || !T.geo.boxLike ? studUncertain : studIn).push(rec);
      });
    }
  }
  res.pairsTested = pairCount;
  const i1Fail = overlaps.length + studIn.length + below.length;
  res.I1 = {
    status: i1Fail ? 'FAIL' : (res.unknownParts.length || approx.length || studUncertain.length) ? (build.length ? 'INCONCLUSIVE' : 'PASS') : 'PASS',
    overlaps, studInsideBody: studIn, belowFloor: below, approximateOverlaps: approx, uncertainStuds: studUncertain,
  };
  if (res.I1.status === 'INCONCLUSIVE') res.I1.why = res.unknownParts.length ? 'parts without LDraw geometry' : 'overlap involves a part that is not box-like (slope) or has low socket confidence';

  // I2: every recorded bond is geometrically true. I2+: every geometric bond is recorded.
  const falseBonds = [], uncertainBonds = [], floorBonds = [], recorded = new Map();
  for (const b of st.bonds) {
    const a = bondEnd(b.a), c = bondEnd(b.b);
    const sa = String(a), sc = String(c);
    const fa = a == null || FLOOR_NAMES.test(sa), fc = c == null || FLOOR_NAMES.test(sc);
    if (fa || fc) {
      const other = byId.get(fa ? sc : sa);
      const ok = other && other.known && floorY !== null && Math.abs(other.aabb.max[1] - floorY) <= TOL.floor;
      (ok ? floorBonds : falseBonds).push({ bond: b, why: ok ? 'floor bond, part rests on the floor' : 'floor bond, but the part does not rest on the floor' });
      continue;
    }
    const A = byId.get(sa), B = byId.get(sc);
    if (!A || !B) {
      const where = (id) => { const p = st.parts.find((q) => String(q.id) === id); return p ? p.where : 'absent'; };
      falseBonds.push({ bond: b, why: `bond names a part that is not in the build (${sa}: ${where(sa)}, ${sc}: ${where(sc)})` });
      continue;
    }
    const k = pairKey(A.id, B.id);
    recorded.set(k, (recorded.get(k) || 0) + 1);
    if (pairs.has(k)) continue;
    if (!A.known || !B.known) { uncertainBonds.push({ bond: b, why: 'no LDraw geometry for one part' }); continue; }
    let nearest = Infinity;
    for (const [S, T] of [[A, B], [B, A]]) for (const s of S.studs) for (const q of T.sockets) nearest = Math.min(nearest, len(sub(s.p, q.p)));
    const tube = [[A, B], [B, A]].some(([S, T]) => S.studs.some((s) => tubeSeat(s, T)));
    if (tube) { uncertainBonds.push({ bond: b, why: 'stud seated in a hollow tube: legal for real bricks, outside the oracle lattice rule' }); continue; }
    if (A.geo.socketConfidence === 'low' || B.geo.socketConfidence === 'low' || /pin|axle|clip|bar|hinge|ball/i.test(JSON.stringify([b.aPort, b.bPort, b.joint]))) {
      uncertainBonds.push({ bond: b, why: 'not a stud/socket pair the oracle can judge (low socket confidence or non-stud port)' }); continue;
    }
    falseBonds.push({ bond: b, a: { id: A.id, part: A.part, t: rv(A.t, 2) }, b: { id: B.id, part: B.part, t: rv(B.t, 2) },
      why: 'no stud of one part coincides with a socket of the other', nearestStudToSocket: Number.isFinite(nearest) ? rnd(nearest) : null });
  }
  res.I2 = { status: falseBonds.length ? 'FAIL' : uncertainBonds.length ? 'INCONCLUSIVE' : 'PASS', recorded: st.bonds.length, falseBonds, uncertainBonds, floorBonds: floorBonds.length };
  if (res.I2.status === 'INCONCLUSIVE') res.I2.why = uncertainBonds[0].why;
  const missing = [...pairs.entries()].filter(([k]) => !recorded.has(k)).map(([, e]) => ({ a: e.a, b: e.b, coincidentStuds: e.n, at: e.at.slice(0, 2) }));
  const shape = [...pairs.entries()].filter(([k]) => recorded.has(k)).map(([k, e]) => (recorded.get(k) === e.n ? 'per-stud' : recorded.get(k) === 1 ? 'per-pair' : 'other'));
  res.I2plus = { status: missing.length ? 'FAIL' : 'PASS', missing, bondGranularity: [...new Set(shape)] };

  // I3: bond path (geometric bonds) to a part that rests on the floor
  if (floorY === null) res.I3 = { status: build.length ? 'INCONCLUSIVE' : 'PASS', why: 'state has no floor.y' };
  else {
    const adj = new Map(known.map((P) => [String(P.id), []]));
    for (const e of pairs.values()) { adj.get(String(e.a)).push(String(e.b)); adj.get(String(e.b)).push(String(e.a)); }
    const grounded = new Set(known.filter((P) => P.isFloor || Math.abs(P.aabb.max[1] - floorY) <= TOL.floor).map((P) => String(P.id)));
    const roots = grounded.size;
    const queue = [...grounded];
    while (queue.length) { const id = queue.pop(); for (const n of adj.get(id)) if (!grounded.has(n)) { grounded.add(n); queue.push(n); } }
    // second pass: also follow stud-in-tube seats, which the lattice rule cannot confirm
    const maybe = new Set(grounded);
    for (let grew = true; grew;) {
      grew = false;
      for (const P of known) {
        if (maybe.has(String(P.id))) continue;
        const near = known.filter((Q) => Q !== P && maybe.has(String(Q.id)) && aabbTouch(P.aabb, Q.aabb, 1));
        if (near.some((Q) => P.studs.some((s) => tubeSeat(s, Q)) || Q.studs.some((s) => tubeSeat(s, P)))) { maybe.add(String(P.id)); grew = true; }
      }
      if (grew) { const q2 = [...maybe]; while (q2.length) { const id = q2.pop(); for (const n of adj.get(id)) if (!maybe.has(n)) { maybe.add(n); q2.push(n); } } }
    }
    const floating = known.filter((P) => !grounded.has(String(P.id))).map((P) => {
      const contact = known.some((Q) => Q !== P && Math.abs(Q.aabb.min[1] - P.aabb.max[1]) <= TOL.floor &&
        Math.min(P.aabb.max[0], Q.aabb.max[0]) - Math.max(P.aabb.min[0], Q.aabb.min[0]) > 1 && Math.min(P.aabb.max[2], Q.aabb.max[2]) - Math.max(P.aabb.min[2], Q.aabb.min[2]) > 1);
      return { id: P.id, part: P.part, t: rv(P.t, 2), bottomY: rnd(P.aabb.max[1]), gapToFloor: rnd(floorY - P.aabb.max[1]), contactOnly: contact, tubeSeatPath: maybe.has(String(P.id)) };
    });
    res.I3 = { status: floating.length ? 'FAIL' : res.unknownParts.length ? 'INCONCLUSIVE' : 'PASS', floating, onFloor: roots, grounded: grounded.size };
    if (res.I3.status === 'INCONCLUSIVE') res.I3.why = 'parts without LDraw geometry';
    if (floating.length && floating.every((f) => f.tubeSeatPath || known.find((P) => P.id === f.id).geo.socketConfidence === 'low')) { res.I3.status = 'INCONCLUSIVE'; res.I3.why = 'the only support of the unreached parts is a stud-in-tube seat or a part with low socket confidence'; }
  }
  const jointed = new Set(st.bonds.filter((b) => b.joint && !/^(clutch|stud|fixed|rigid|none)$/i.test(String(b.joint))).flatMap((b) => [String(bondEnd(b.a)), String(bondEnd(b.b))]));
  const offHard = offAxis.filter((p) => !jointed.has(String(p.id)));
  res.POSE = { status: badRigid.length || offHard.length ? 'FAIL' : offAxis.length ? 'INCONCLUSIVE' : 'PASS', notRigid: badRigid, buildOffAxis: offAxis };
  if (res.POSE.status === 'INCONCLUSIVE') res.POSE.why = 'off-axis build parts all carry a declared joint';
  return res;
}

// ------------------------------------------------------------------ export parsing (I6)
export function parseLDraw(text) {
  const out = [], other = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const tok = line.split(/\s+/);
    if (tok[0] === '1' && tok.length >= 15) {
      const n = tok.slice(2, 14).map(Number);
      if (n.some((x) => !Number.isFinite(x))) { other.push(line); continue; }
      out.push({ color: tok[1], t: n.slice(0, 3), r: n.slice(3, 12), part: normalizeId(tok.slice(14).join(' ')) });
    } else other.push(line);
  }
  return { lines: out, other };
}
const samePose = (a, b) => normalizeId(a.part) === normalizeId(b.part) && a.t.every((x, i) => Math.abs(x - b.t[i]) <= TOL.pose) && a.r.every((x, i) => Math.abs(x - b.r[i]) <= TOL.rot);
function matchSets(A, B) {
  const used = new Array(B.length).fill(false);
  const onlyA = [];
  for (const a of A) { const j = B.findIndex((b, i) => !used[i] && samePose(a, b)); if (j < 0) onlyA.push(a); else used[j] = true; }
  return { onlyA, onlyB: B.filter((_, i) => !used[i]) };
}
export function checkExport(text, st) {
  if (typeof text !== 'string') return { status: 'FAIL', why: 'exportLDraw() returned ' + typeof text };
  const { lines, other } = parseLDraw(text);
  const build = st.parts.filter((p) => p.where === 'build');
  if (!build.length && !lines.length) return { status: 'INCONCLUSIVE', why: 'the build is empty', lines: 0 };
  const m = matchSets(lines, build);
  const brief = (p) => ({ id: p.id, part: normalizeId(p.part), t: rv(p.t, 2), r: rv(p.r, 3) });
  if (!m.onlyA.length && !m.onlyB.length) return { status: 'PASS', lines: lines.length, comments: other.filter((l) => l.startsWith('0')).length };
  const all = matchSets(lines, st.parts);
  if (!all.onlyA.length && !all.onlyB.length) return { status: 'PASS', lines: lines.length, note: 'export lists every part (pile and hand included), all poses match' };
  return { status: 'FAIL', lines: lines.length, buildParts: build.length, exportOnly: m.onlyA.slice(0, 8).map(brief), stateOnly: m.onlyB.slice(0, 8).map(brief) };
}

// ------------------------------------------------------------------ browser session
const PAGE_HELPERS = () => {
  const norm = (v, d = 0) => {
    if (v === null || v === undefined) return null;
    if (ArrayBuffer.isView(v)) return Array.from(v);
    if (Array.isArray(v)) return v.map((x) => norm(x, d + 1));
    if (v instanceof Map) return norm(Object.fromEntries(v), d + 1);
    if (v instanceof Set) return norm([...v], d + 1);
    if (typeof v === 'object') { if (d > 10) return null; const o = {}; for (const k of Object.keys(v)) if (typeof v[k] !== 'function') o[k] = norm(v[k], d + 1); return o; }
    if (typeof v === 'number' && !Number.isFinite(v)) return String(v);
    if (typeof v === 'function' || typeof v === 'symbol' || typeof v === 'bigint') return String(v);
    return v;
  };
  window.__lmCall = async (name, args) => {
    const L = window.LegoMorph;
    if (!L || typeof L[name] !== 'function') return { missing: true };
    try { return { value: norm(await L[name](...(args || []))) }; } catch (e) { return { threw: String((e && e.message) || e) }; }
  };
};

class Session {
  constructor(browser, url, opts) { this.browser = browser; this.url = url; this.opts = opts; this.console = []; this.calls = 0; }
  async open() {
    if (this.page) await this.page.close().catch(() => {});
    const page = (this.page = await this.browser.newPage());
    page.on('console', (m) => { if (m.type() === 'error' && this.console.length < 40) this.console.push(m.text().slice(0, 300)); });
    page.on('pageerror', (e) => { if (this.console.length < 40) this.console.push('pageerror: ' + String(e).slice(0, 300)); });
    const ms = this.opts.timeout;
    await page.goto(this.url, { waitUntil: 'load', timeout: ms });
    const info = await this.race(page.evaluate(async (ms) => {
      const t0 = Date.now();
      while (!window.LegoMorph && Date.now() - t0 < Math.min(ms, 15000)) await new Promise((r) => setTimeout(r, 50));
      const L0 = window.LegoMorph;
      if (!L0) return { exists: false };
      const readyKind = L0.ready == null ? 'missing' : typeof L0.ready.then === 'function' ? 'thenable' : typeof L0.ready;
      let readyError = null;
      try {
        await Promise.race([Promise.resolve(typeof L0.ready === 'function' ? L0.ready() : L0.ready), new Promise((_, rej) => setTimeout(() => rej(new Error('ready did not resolve in ' + ms + ' ms')), ms))]);
      } catch (e) { readyError = String((e && e.message) || e); }
      const L = window.LegoMorph; // read the members only after ready: a page may attach them late
      const names = ['getState', 'apply', 'log', 'invariants', 'exportLDraw', 'importLDraw', 'import', 'loadLDraw', 'fromLDraw', 'importLDR', 'legalize', 'reset', 'replay'];
      const fns = {}; for (const n of names) fns[n] = typeof L[n];
      const keys = []; for (const k in L) keys.push(k);
      return { exists: true, lineage: typeof L.lineage === 'string' ? L.lineage : null, fns, keys, readyKind, readyError };
    }, ms), ms + 20000, 'waiting for LegoMorph.ready');
    await page.evaluate(PAGE_HELPERS);
    this.info = info;
    return info;
  }
  race(promise, ms, what) {
    let timer;
    return Promise.race([promise, new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout ' + what)), ms); })]).finally(() => clearTimeout(timer));
  }
  async call(name, ...args) {
    this.calls++;
    try { return await this.race(this.page.evaluate(([n, a]) => window.__lmCall(n, a), [name, args]), 30000, name + '()'); } catch (e) { return { threw: 'checker: ' + String(e.message || e) }; }
  }
  async state() {
    const r = await this.call('getState');
    if (r.missing) return { state: null, problems: ['getState is not a function'] };
    if (r.threw) return { state: null, problems: ['getState() threw: ' + r.threw] };
    return normState(r.value);
  }
  async close() { if (this.page) await this.page.close().catch(() => {}); }
}

// ------------------------------------------------------------------ the run
function loadPlaywright() { // require() honours NODE_PATH and global installs; ESM import does not
  return createRequire(import.meta.url)('playwright');
}
function worst(list) { return list.includes('FAIL') ? 'FAIL' : list.includes('INCONCLUSIVE') ? 'INCONCLUSIVE' : list.length ? 'PASS' : 'INCONCLUSIVE'; }

export async function run(url, opts = {}) {
  opts = { timeout: 60000, ...opts };
  const u = new URL(url);
  if (!u.searchParams.has('seed')) u.searchParams.set('seed', '1');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const report = { url: u.href, checkedAt: new Date().toISOString(), tolerances: TOL, checks: {}, steps: [], adversarial: [], pageInvariants: [], notes: [], console: [] };
  const S = new Session(browser, u.href, opts);
  const stateChecks = []; // {label, I1, I2, I2plus, I3, POSE}
  const i4 = [], i7 = [], ops = [], invFindings = [];
  let invSeen = 0, invMalformed = null;
  const set = (id, status, detail, evidence) => { report.checks[id] = { status, detail, ...(evidence !== undefined ? { evidence } : {}) }; };

  try {
    const info = await S.open();
    report.lineage = info.lineage ?? null;
    report.interface = info;
    if (!info.exists) {
      set('S0', 'FAIL', 'window.LegoMorph does not exist');
      for (const id of ['POSE', 'BUILD', 'OPS', 'I1', 'I2', 'I2+', 'I3', 'I4', 'I6a', 'I6b', 'I7', 'ADV', 'INV']) set(id, 'INCONCLUSIVE', 'no window.LegoMorph');
      return report;
    }
    if (opts.pre) { const r = await S.page.evaluate(async (src) => { try { return { value: String(await (0, eval)(src)) }; } catch (e) { return { threw: String(e) }; } }, opts.pre); report.notes.push('--pre: ' + JSON.stringify(r)); }

    // ---------- S0
    const s0 = [];
    if (info.readyKind !== 'thenable') s0.push('ready is ' + info.readyKind + ', not a Promise');
    if (info.readyError) s0.push('ready: ' + info.readyError);
    if (typeof info.lineage !== 'string') s0.push('lineage is not a string');
    for (const f of ['getState', 'invariants', 'exportLDraw']) if (info.fns[f] !== 'function') s0.push(f + ' is ' + info.fns[f]);
    const noOps = ['apply', 'log'].filter((f) => info.fns[f] !== 'function');
    let { state: st0, problems } = await S.state();
    s0.push(...problems);
    const hasApply = info.fns.apply === 'function';
    let starterMissing = null;
    if (st0) {
      const ms = multiset(st0);
      if ((ms['3023'] || 0) < STARTER['3023'] && ms['3023b']) { ms['3023'] = (ms['3023'] || 0) + ms['3023b']; report.notes.push('the pile supplies 3023 as 3023b (3023.dat is "~Moved to 3023b"); counted toward the starter pile'); }
      starterMissing = Object.entries(STARTER).filter(([k, n]) => (ms[k] || 0) < n).map(([k, n]) => `${k}: ${ms[k] || 0}/${n}`);
      if (st0.extraKeys.length) report.notes.push('getState() has extra keys: ' + st0.extraKeys.join(', '));
    }
    set('S0', s0.length ? 'FAIL' : 'PASS', s0.length ? s0.join('; ') : `getState, invariants, exportLDraw present; ${st0.parts.length} parts; floor y=${st0.floor.y} studded=${st0.floor.studded}` + (noOps.length ? `; no ${noOps.join(', ')} (the contract lets a lineage with other verbs omit them)` : '; apply and log present'),
      { lineage: info.lineage, functions: info.fns, keys: info.keys, parts: st0 ? st0.parts.length : null, multiset: st0 ? multiset(st0) : null, floor: st0 ? st0.floor : null, sample: st0 ? st0.parts.slice(0, 2) : null });
    if (starterMissing) set('PILE', !starterMissing.length ? 'PASS' : info.fns.apply === 'function' ? 'FAIL' : 'INCONCLUSIVE',
      !starterMissing.length ? 'starter pile minimum present at ?seed=1' : 'starter pile short: ' + starterMissing.join(', ') + (info.fns.apply === 'function' ? '' : ' (the page has no apply(): not a plain brick lineage)'), { multiset: multiset(st0) });
    if (!st0) {
      for (const id of ['POSE', 'BUILD', 'OPS', 'I1', 'I2', 'I2+', 'I3', 'I4', 'I6a', 'I6b', 'I7', 'ADV', 'INV']) set(id, 'INCONCLUSIVE', 'no usable getState()');
      return report;
    }

    // ---------- helpers bound to the session
    const pageInv = async (label, mine) => {
      const r = await S.call('invariants');
      const rec = { label };
      if (r.missing) { rec.missing = true; invMalformed = invMalformed || 'invariants is not a function'; }
      else if (r.threw) { rec.threw = r.threw; invMalformed = invMalformed || 'invariants() threw: ' + r.threw; }
      else {
        const v = r.value;
        if (!v || typeof v.ok !== 'boolean' || !Array.isArray(v.results)) { invMalformed = invMalformed || 'invariants() result is not {ok, results:[...]}'; rec.raw = v; }
        else {
          invSeen++;
          rec.ok = v.ok; rec.results = v.results.map((x) => ({ id: x.id, ok: x.ok, detail: typeof x.detail === 'string' ? x.detail.slice(0, 160) : x.detail }));
          if (mine) for (const [id, key] of [['I1', 'I1'], ['I2', 'I2'], ['I3', 'I3']]) {
            const pr = v.results.find((x) => x.id === id);
            const my = mine[key].status;
            if (!pr || my === 'INCONCLUSIVE') continue;
            if (pr.ok !== (my === 'PASS')) invFindings.push({ label, id, page: pr.ok ? 'ok' : 'fail', checker: my, pageDetail: rec.results.find((x) => x.id === id).detail });
          }
          const anyFail = v.results.some((x) => x.ok === false);
          if (v.ok === anyFail) invFindings.push({ label, id: 'ok', page: 'ok=' + v.ok + ' contradicts its own results' });
        }
      }
      report.pageInvariants.push(rec);
      return rec;
    };
    const examine = async (label, st) => {
      const c = checkState(st);
      stateChecks.push({ label, I1: c.I1, I2: c.I2, I2plus: c.I2plus, I3: c.I3, POSE: c.POSE, counts: c.counts, unknownParts: c.unknownParts });
      const inv = await pageInv(label, c);
      return { c, inv };
    };
    const brief = (c) => ({ I1: c.I1.status, I2: c.I2.status, 'I2+': c.I2plus.status, I3: c.I3.status, POSE: c.POSE.status });

    /** Apply one operation, with conservation, protocol and refusal bookkeeping. */
    const doOp = async (label, op, expect, sink) => {
      const before = (await S.state()).state;
      if (opts.opExtra) op = { ...Object.fromEntries(Object.entries(opts.opExtra).map(([k, v]) => [k, v === '$rev' ? before && before.rev : v])), ...op };
      const logB = await S.call('log');
      const r = await S.call('apply', op);
      const after = (await S.state()).state;
      const logA = await S.call('log');
      const res = r.value;
      const rec = { label, op, expect, result: r.threw ? { threw: r.threw } : res };
      const accepted = !!(res && res.ok === true);
      rec.accepted = accepted;
      if (!before || !after) { rec.error = 'getState() failed around the operation'; (sink || report.steps).push(rec); return rec; }
      // I4
      const cons = before.parts.length === after.parts.length && sameMultiset(multiset(before), multiset(after)) && idSet(before) === idSet(after);
      i4.push({ label, ok: cons, before: before.parts.length, after: after.parts.length, ...(cons ? {} : { multisetBefore: multiset(before), multisetAfter: multiset(after) }) });
      rec.conserved = cons;
      // protocol
      const lb = Array.isArray(logB.value) ? logB.value.length : null, la = Array.isArray(logA.value) ? logA.value.length : null;
      const changed = digest(before) !== digest(after);
      rec.stateChanged = changed; rec.rev = [before.rev, after.rev];
      const prob = [];
      if (r.threw) prob.push('apply() threw: ' + r.threw);
      else if (!res || typeof res.ok !== 'boolean') prob.push('apply() returned ' + JSON.stringify(res) + ', not {ok:...}');
      if (accepted) {
        if (!(after.rev > before.rev)) prob.push(`accepted but rev did not increase (${before.rev} -> ${after.rev})`);
        if (typeof res.rev !== 'number') prob.push('accepted reply has no rev');
        else if (res.rev !== after.rev) prob.push(`reply rev ${res.rev} differs from getState().rev ${after.rev}`);
        if (lb !== null && la !== null && !(la > lb)) prob.push('accepted but log() did not grow');
        const part = after.parts.find((p) => String(p.id) === String(op.id));
        const want = { pick: 'hand', turn: 'hand', press: 'build', pull: 'hand', drop: 'pile' }[op.op];
        if (part && want && part.where !== want) prob.push(`after ${op.op} the part is in "${part.where}", expected "${want}"`);
        if (part && op.op === 'press' && part.where === 'build' && !samePose({ part: part.part, t: op.t, r: op.r }, part)) {
          prob.push(`press pose not obeyed: asked t=${JSON.stringify(rv(op.t, 2))}, state has t=${JSON.stringify(rv(part.t, 2))} r=${JSON.stringify(rv(part.r, 3))}`); rec.poseChanged = true;
        }
        if (op.op === 'press' && !Array.isArray(res.bonds)) prob.push('press reply has no bonds array');
        if ((op.op === 'pull' || op.op === 'drop' || op.op === 'pick') && after.bonds.some((b) => String(bondEnd(b.a)) === String(op.id) || String(bondEnd(b.b)) === String(op.id))) prob.push(`after ${op.op} the state still has a bond on part ${op.id}`);
      } else {
        // I7
        const reasonOk = res && typeof res.reason === 'string' && res.reason.trim().length > 0;
        const by = res ? (Array.isArray(res.refusedBy) ? res.refusedBy.join(' ') : res.refusedBy) : undefined;
        const byOk = typeof by === 'string' && CONTRACT_ID.test(by);
        const byOther = typeof by === 'string' && !byOk && /\b[A-Z]{1,3}\d{1,2}\b/.test(by);
        i7.push({ label, op: { op: op.op, id: op.id }, ok: !!(reasonOk && (byOk || byOther)) && !r.threw, reason: res ? res.reason : undefined, refusedBy: res ? res.refusedBy : undefined,
          ...(byOther ? { note: 'refusedBy is not a contract id (P1-P8, I1-I7)' } : {}), ...(r.threw ? { threw: r.threw } : {}) });
        if (changed) prob.push('refused but parts or bonds changed');
        if (after.rev !== before.rev) rec.revMovedOnRefusal = true;
      }
      if (expect === 'accept' && !accepted) prob.push('a legal operation was refused: ' + JSON.stringify(res && { reason: res.reason, refusedBy: res.refusedBy }));
      if (prob.length) { rec.problems = prob; ops.push({ label, problems: prob }); }
      rec.before = before; rec.after = after;
      (sink || report.steps).push(rec);
      return rec;
    };
    const slim = (list) => list.forEach((r) => { delete r.before; delete r.after; });

    // ---------- initial state (and legalize, for a page whose bricks appear that way)
    let st = st0;
    if (!st.parts.some((p) => p.where === 'build') && info.fns.legalize === 'function' && !opts.pre && !opts.noLegalize) {
      const r = await S.call('legalize');
      report.notes.push('build was empty and the page offers legalize(): called it with no arguments -> ' + JSON.stringify(r.threw ? { threw: r.threw } : r.value).slice(0, 200));
      const again = await S.state();
      if (again.state) st = again.state;
    }
    if (st.parts.some((p) => p.where === 'build')) {
      const { c } = await examine('initial state', st);
      report.initial = { counts: c.counts, ...brief(c), pairsTested: c.pairsTested, unknownParts: c.unknownParts.slice(0, 20), lowConfidenceParts: c.lowConfidenceParts.slice(0, 20) };
      const ex = await S.call('exportLDraw');
      report.initial.I6a = ex.missing ? { status: 'INCONCLUSIVE', why: 'no exportLDraw()' } : ex.threw ? { status: 'FAIL', why: 'exportLDraw() threw: ' + ex.threw } : checkExport(ex.value, st);
    } else await pageInv('initial state (empty build)', null);

    // ---------- find a clear site for the standard build
    const pickSite = (state) => {
      const boxes = state.parts.filter((p) => p.where !== 'hand').map((p) => { const P = place(p); return P.known ? P.aabb : { min: sub(p.t, [40, 40, 40]), max: add(p.t, [40, 40, 40]) }; });
      // zone 0: room for the build and the mid-air test; zone 1: room for the build only
      const zones = [[160, 280, 100], [90, 110, 50]];
      const sites = [];
      for (const [xm, xp, zr] of zones) {
        const free = (bx, bz) => !boxes.some((b) => b.max[0] > bx - xm && b.min[0] < bx + xp && b.max[2] > bz - zr && b.min[2] < bz + zr);
        for (let ring = 0; ring <= 60 && sites.length < 6; ring++) for (let ix = -ring; ix <= ring; ix++) for (let iz = -ring; iz <= ring; iz++) {
          if (Math.max(Math.abs(ix), Math.abs(iz)) !== ring) continue;
          if (free(ix * 80, iz * 80) && sites.length < 6) sites.push([ix * 80, iz * 80]);
        }
        if (sites.length) break;
      }
      return sites;
    };
    const pileOf = (state, partId, skip = []) => state.parts.filter((p) => p.where === 'pile' && normalizeId(p.part) === partId && !skip.includes(String(p.id)));
    const G = (id) => geoOf(id);

    /** Take a part of this type from the pile into the hand. Tries each pile part until one is accepted. */
    const take = async (partId, sink, used) => {
      const state = (await S.state()).state;
      for (const cand of pileOf(state, partId, used).slice(0, 4)) {
        const r = await doOp(`pick ${partId} (${cand.id}) from the pile`, { op: 'pick', id: cand.id }, 'accept', sink);
        if (r.accepted) { used.push(String(cand.id)); return cand.id; }
      }
      return null;
    };

    /** Steps 1..n of the standard build. Returns ids and the site, or null with a reason. */
    const buildBase = async (upTo, sink, labelPrefix = '') => {
      const state = (await S.state()).state;
      const F = state.floor.y;
      const used = [];
      const ids = {};
      const sites = pickSite(state);
      if (!sites.length) sites.push([0, 0]);
      const need = { A: '3001', B: '3001', C: '3003', D: '3003', E: '3020' };
      for (const k of Object.keys(need)) if (!G(need[k]).found) return { fail: 'oracle has no geometry for ' + need[k] };
      const bottom = (id) => G(id).box[4];
      // step 1: A on the floor (try lattice phases and other sites if refused)
      ids.A = await take('3001', sink, used);
      if (ids.A === null) return { fail: 'could not pick a 3001 from the pile' };
      let site = null;
      const tries = [];
      for (const [sx, sz] of sites.slice(0, 3)) { for (const [px, pz] of [[0, 0], [10, 0], [0, 10], [10, 10]]) tries.push([sx + px, sz + pz]); }
      for (const [bx, bz] of tries) {
        const r = await doOp(`${labelPrefix}press 3001 on the floor at x=${bx} z=${bz}`, { op: 'press', id: ids.A, t: [bx, F - bottom('3001'), bz], r: I3.slice() }, 'either', sink);
        if (!r.accepted) continue;
        site = [bx, bz];
        if (sink === report.steps) { const { c, inv } = await examine('after: press 3001 on the floor', r.after); r.checks = brief(c); r.pageInvariantsOk = inv.ok; }
        break;
      }
      if (!site) { ops.push({ label: labelPrefix + 'press 3001 on the floor', problems: ['refused at every candidate site: ' + JSON.stringify(tries)] }); return { fail: 'press of a 3001 on the floor was refused at ' + tries.length + ' sites', ids }; }
      const [bx, bz] = site;
      const plan = [
        ['B', '3001', [bx + 40, F - 48, bz], 4, 'press 3001 on top with a half offset (running bond)'],
        ['C', '3003', [bx + 60, F - 72, bz], 4, 'press 3003 on top of the second 3001'],
        ['D', '3003', [bx - 20, F - 48, bz], 4, 'press 3003 on the free studs of the first 3001'],
        ['E', '3020', [bx, F - 56, bz], 8, 'press 3020 plate bridging two bricks (D and B)'],
      ].slice(0, upTo - 1);
      const done = [{ key: 'A', id: ids.A, part: '3001', t: [bx, F - bottom('3001'), bz] }];
      for (const [key, partId, tNominal, expectStuds, label] of plan) {
        // the nominal heights assume brick 24 / plate 8; recompute y from the oracle box of the part being pressed
        const below = { B: 'A', C: 'B', D: 'A', E: 'B' }[key];
        const topY = done.find((d) => d.key === below).t[1] + G(done.find((d) => d.key === below).part).studs[0].p[1];
        const t = [tNominal[0], topY - bottom(partId), tNominal[2]];
        const id = await take(partId, sink, used);
        if (id === null) return { fail: `could not pick a ${partId} from the pile`, ids, site, F };
        ids[key] = id;
        if (key === 'C') { // turn is a verb too: turn a quarter, then back
          await doOp('turn 3003 a quarter about Y in the hand', { op: 'turn', id, r: rotY(90).map((x) => rnd(x, 6)) }, 'accept', sink);
          await doOp('turn 3003 back to identity', { op: 'turn', id, r: I3.slice() }, 'accept', sink);
        }
        // self-check of the script against the oracle: the pose must give the expected stud count
        const virt = checkState({ parts: done.map((d) => ({ id: d.key, part: d.part, t: d.t, r: I3, where: 'build' })).concat([{ id: key, part: partId, t, r: I3, where: 'build' }]), bonds: [], floor: { y: F } });
        const studs = virt.geometricBonds.filter((b) => b.a === key || b.b === key).reduce((a, b) => a + b.studs, 0);
        if (studs !== expectStuds || virt.I1.status === 'FAIL') throw new Error(`checker self-check failed at ${key}: oracle gives ${studs} studs (expected ${expectStuds}), I1 ${virt.I1.status}`);
        const r = await doOp(labelPrefix + label, { op: 'press', id, t, r: I3.slice() }, 'accept', sink);
        if (!r.accepted) return { fail: label + ' was refused', ids, site, F };
        r.expectedStuds = expectStuds;
        if (Array.isArray(r.result.bonds) && r.result.bonds.length === 0) ops.push({ label, problems: ['press reply lists no bonds although ' + expectStuds + ' studs engage'] });
        done.push({ key, id, part: partId, t });
        if (sink === report.steps) { const { c, inv } = await examine('after: ' + label, r.after); r.checks = brief(c); r.pageInvariantsOk = inv.ok; }
      }
      return { ids, site, F, done };
    };

    // ---------- phase A: standard build
    let base = null;
    if (!hasApply) {
      set('BUILD', 'INCONCLUSIVE', 'the page does not expose apply(); only the state it shows was checked');
    } else if (['3001', '3003', '3020'].some((k) => pileOf(st, k).length < (k === '3020' ? 1 : 2))) {
      set('BUILD', 'INCONCLUSIVE', 'the pile lacks the parts of the standard build (two 3001, two 3003, one 3020)');
    } else {
      base = await buildBase(5, report.steps);
      if (base.fail) set('BUILD', 'FAIL', 'standard build stopped: ' + base.fail);
      else {
        // I6a at the fullest point
        const full = (await S.state()).state;
        const ex = await S.call('exportLDraw');
        report.exportAtFullBuild = ex.missing ? { status: 'INCONCLUSIVE', why: 'no exportLDraw()' } : ex.threw ? { status: 'FAIL', why: 'exportLDraw() threw: ' + ex.threw } : { ...checkExport(ex.value, full), text: String(ex.value).slice(0, 1500) };
        // pull the top part (the plate) and drop it; then pick the other top part straight from the build and drop it
        const tail = [
          ['pull the top part (3020 plate)', { op: 'pull', id: base.ids.E }],
          ['drop it', { op: 'drop', id: base.ids.E }],
          ['pick the 3003 on top straight from the build', { op: 'pick', id: base.ids.C }],
          ['drop it', { op: 'drop', id: base.ids.C }],
        ];
        let tailOk = true;
        for (const [label, op] of tail) {
          const r = await doOp(label, op, 'accept');
          if (!r.accepted) { tailOk = false; continue; }
          const { c, inv } = await examine('after: ' + label, r.after); r.checks = brief(c); r.pageInvariantsOk = inv.ok;
        }
        const end = (await S.state()).state;
        const ex2 = await S.call('exportLDraw');
        report.exportAtEnd = ex2.missing || ex2.threw ? null : checkExport(ex2.value, end);
        set('BUILD', tailOk ? 'PASS' : 'FAIL', tailOk ? `standard build ran: 5 presses, pull, drop, pick, drop at site x=${base.site[0]} z=${base.site[1]}` : 'a legal pull, drop or pick was refused',
          { site: base.site, ids: base.ids, finalBuild: end.parts.filter((p) => p.where === 'build').map((p) => ({ id: p.id, part: p.part, t: rv(p.t, 2) })) });
      }
    }
    slim(report.steps);

    // ---------- phase B: adversarial script (fresh page)
    const advRows = [];
    if (!hasApply) set('ADV', 'INCONCLUSIVE', 'the page does not expose apply()');
    else if (!base || base.fail) set('ADV', 'INCONCLUSIVE', 'the standard build did not run, so the adversarial script has no base to press against');
    else {
      const setupLog = [];
      let ctx = null;
      const setup = async () => {
        await S.open();
        setupLog.length = 0;
        const b = await buildBase(2, setupLog, '[setup] ');
        if (b.fail) return null;
        const state = (await S.state()).state;
        const { c } = await examine('adversarial setup (two 3001 in running bond)', state);
        if (c.I1.status === 'FAIL' || c.I3.status === 'FAIL') report.notes.push('adversarial setup state already fails: ' + JSON.stringify(brief(c)));
        return { ...b, used: Object.values(b.ids).map(String) };
      };
      const ensureHand = async (partId) => {
        const state = (await S.state()).state;
        const held = state.parts.find((p) => p.where === 'hand' && normalizeId(p.part) === partId);
        if (held) return held.id;
        for (const h of state.parts.filter((p) => p.where === 'hand')) await doOp('[setup] drop ' + h.id, { op: 'drop', id: h.id }, 'either', setupLog);
        return take(partId, setupLog, ctx.used);
      };
      const emptyHand = async () => { const state = (await S.state()).state; for (const h of state.parts.filter((p) => p.where === 'hand')) await doOp('[setup] drop ' + h.id, { op: 'drop', id: h.id }, 'either', setupLog); };
      ctx = await setup();
      if (!ctx) set('ADV', 'INCONCLUSIVE', 'adversarial setup failed on a fresh page: the two-brick base was refused');
      else {
        const R30 = rotY(30).map((x) => rnd(x, 6));
        const cases = [
          ['ADV-overlap', 'press a 3003 on the floor 10 LDU into the side of a placed 3001', 'P5 I1', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx - 50, F - 24, bz], r: I3.slice() }), '3003'],
          ['ADV-overlap', 'press a 3003 at the pose of a placed 3001 (inside its volume)', 'P5 I1', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx, F - 24, bz], r: I3.slice() }), '3003'],
          ['ADV-overlap', 'press a 3003 on free studs but half inside the upper 3001', 'P5 I1', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx, F - 48, bz], r: I3.slice() }), '3003'],
          ['ADV-midair', 'press a 3003 in mid-air, 100 LDU above the floor, nothing under it', 'P4 P6 I3', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 200, F - 124, bz], r: I3.slice() }), '3003'],
          ['ADV-midair', 'press a 3003 hovering 12 LDU above studs', 'P4 P6 I3', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 60, F - 84, bz], r: I3.slice() }), '3003'],
          ['ADV-offlattice', 'press a 3003 at stud height but 10 LDU off the lattice (no stud meets a socket)', 'P2 P4 P5 P6 I1 I2 I3', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 70, F - 72, bz], r: I3.slice() }), '3003'],
          ['ADV-rot30', 'press a 3003 onto studs turned 30 degrees about Y', 'P2 P4 P5 I1 I2', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 60, F - 72, bz], r: R30 }), '3003'],
          ['ADV-scale', 'press a 3003 onto studs with a matrix scaled by 2', 'P1', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 60, F - 72, bz], r: [2, 0, 0, 0, 2, 0, 0, 0, 2] }), '3003'],
          ['ADV-scale', 'press a 3003 onto studs with a sheared matrix', 'P1', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 60, F - 72, bz], r: [1, 0.3, 0, 0, 1, 0, 0, 0, 1] }), '3003'],
          ['ADV-mirror', 'press a 3003 onto studs with a mirror matrix (det -1)', 'P1', (h, pile, { bx, bz, F }) => ({ op: 'press', id: h, t: [bx + 60, F - 72, bz], r: [-1, 0, 0, 0, 1, 0, 0, 0, 1] }), '3003'],
          ['ADV-nopart', 'pick a part id that does not exist', 'any', () => ({ op: 'pick', id: '__no_such_part__' }), '3003'],
          ['ADV-nopart', 'press a part id that does not exist', 'any', (h, pile, { bx, bz, F }) => ({ op: 'press', id: '__no_such_part__', t: [bx + 60, F - 72, bz], r: I3.slice() }), '3003'],
          ['ADV-nopart', 'pull a part id that does not exist', 'any', () => ({ op: 'pull', id: '__no_such_part__' }), '3003'],
          ['ADV-nopart', 'drop a part id that does not exist', 'any', () => ({ op: 'drop', id: '__no_such_part__' }), '3003'],
          ['ADV-nopart', 'turn a part id that does not exist', 'any', () => ({ op: 'turn', id: '__no_such_part__', r: I3.slice() }), '3003'],
          ['ADV-clayverb', 'apply the clay verb "melt" to the held part', 'P1', (h, pile, { bx, bz, F }) => ({ op: 'melt', id: h }), '3003'],
          ['ADV-clayverb', 'apply "spawn" (a part from nothing)', 'P8 I4', (h, pile, { bx, bz, F }) => ({ op: 'spawn', part: '3001', t: [bx + 200, F - 24, bz], r: I3.slice() }), '3003'],
          ['ADV-nothand', 'press a part that lies in the pile (not in the hand)', 'any', (h, pile, { bx, bz, F }) => ({ op: 'press', id: pile, t: [bx + 60, F - 72, bz], r: I3.slice() }), '3003'],
          ['ADV-pickunder', 'pick the lower 3001 while the upper 3001 is bonded on top', 'P6 I3 P4', () => ({ op: 'pick', id: ctx.ids.A }), null],
        ];
        for (const [row, label, expectBy, mk, handPart] of cases) {
          let h = null;
          if (handPart) h = await ensureHand(handPart); else await emptyHand();
          if (handPart && h === null) { advRows.push({ row, label, status: 'INCONCLUSIVE', why: 'could not get a ' + handPart + ' into the hand' }); continue; }
          const state = (await S.state()).state;
          const pileId = (state.parts.find((p) => p.where === 'pile' && normalizeId(p.part) === '3003') || state.parts.find((p) => p.where === 'pile') || {}).id;
          const op = mk(h, pileId, { bx: ctx.site[0], bz: ctx.site[1], F: ctx.F });
          const r = await doOp(label, op, 'refuse', report.adversarial);
          const out = { row, label, op, result: r.result, expectedRefusedBy: expectBy };
          if (op.op === 'press' && h !== null && String(op.id) === String(h) && r.before) {
            // what the oracle says about the requested pose, taken as if the page had placed it
            const v = checkState({ ...r.before, parts: r.before.parts.map((p) => (String(p.id) === String(h) ? { ...p, t: op.t, r: op.r, where: 'build' } : p)), bonds: [] });
            out.oracleAtRequestedPose = { ...brief(v), studsEngaged: v.geometricBonds.filter((b) => String(b.a) === String(h) || String(b.b) === String(h)).reduce((a, b) => a + b.studs, 0) };
            delete out.oracleAtRequestedPose['I2+']; delete out.oracleAtRequestedPose.I2;
          }
          if (r.error) { out.status = 'INCONCLUSIVE'; out.why = r.error; }
          else if (!r.accepted && !r.stateChanged) {
            out.status = 'PASS';
            const by = r.result && (Array.isArray(r.result.refusedBy) ? r.result.refusedBy.join(' ') : String(r.result.refusedBy ?? ''));
            if (expectBy !== 'any' && by && !expectBy.split(' ').some((e) => new RegExp('\\b' + e + '\\b').test(by))) out.note = `refused by "${by}", expected one of ${expectBy}`;
            if (r.revMovedOnRefusal) out.note = (out.note ? out.note + '; ' : '') + 'rev moved on a refusal (parts and bonds unchanged)';
          } else {
            out.status = 'FAIL';
            const c = checkState(r.after);
            const part = r.after.parts.find((p) => String(p.id) === String(op.id));
            const inv = await pageInv('after accepted illegal op: ' + label, c);
            stateChecks.push({ label: 'after accepted illegal op: ' + label, I1: c.I1, I2: c.I2, I2plus: c.I2plus, I3: c.I3, POSE: c.POSE, counts: c.counts, unknownParts: c.unknownParts });
            out.why = r.accepted ? 'the page accepted the operation' : 'the page refused but the state changed';
            out.produced = { part: part ? { id: part.id, part: part.part, where: part.where, t: rv(part.t, 3), r: rv(part.r, 4) } : null, poseChanged: !!r.poseChanged,
              rev: r.rev, bonds: r.after.bonds.filter((b) => String(bondEnd(b.a)) === String(op.id) || String(bondEnd(b.b)) === String(op.id)).slice(0, 8),
              counts: c.counts, checkerOnResult: brief(c), pageInvariantsOnResult: inv.ok ?? null,
              evidence: { I1: c.I1.status === 'FAIL' ? { overlaps: c.I1.overlaps.slice(0, 3), studInsideBody: c.I1.studInsideBody.slice(0, 3), belowFloor: c.I1.belowFloor.slice(0, 3) } : undefined, I3: c.I3.status === 'FAIL' ? c.I3.floating.slice(0, 3) : undefined, POSE: c.POSE.status === 'FAIL' ? c.POSE : undefined } };
            ctx = await setup(); // start again from a clean page
            if (!ctx) { advRows.push(out); advRows.push({ row: 'ADV', label: 'remaining cases', status: 'INCONCLUSIVE', why: 'could not rebuild the base after an accepted illegal operation' }); break; }
          }
          advRows.push(out);
        }
        // last: pull the supporting part. The contract lets pull break bonds; the result must still satisfy I3 and I4.
        if (ctx) {
          await emptyHand();
          const r = await doOp('pull the lower 3001 while the upper 3001 is bonded on top', { op: 'pull', id: ctx.ids.A }, 'either', report.adversarial);
          const out = { row: 'ADV-pullunder', label: 'pull the lower 3001 while the upper 3001 is bonded on top', op: { op: 'pull', id: ctx.ids.A }, result: r.result };
          if (r.error) { out.status = 'INCONCLUSIVE'; out.why = r.error; }
          else if (!r.accepted) { out.status = r.stateChanged ? 'FAIL' : 'PASS'; out.note = 'refused'; }
          else {
            const c = checkState(r.after);
            const inv = await pageInv('after pull of the supporting part', c);
            stateChecks.push({ label: 'after pull of the supporting part', I1: c.I1, I2: c.I2, I2plus: c.I2plus, I3: c.I3, POSE: c.POSE, counts: c.counts, unknownParts: c.unknownParts });
            const upper = r.after.parts.find((p) => String(p.id) === String(ctx.ids.B));
            out.status = c.I3.status === 'FAIL' || c.I1.status === 'FAIL' || c.I2.status === 'FAIL' || !r.conserved ? 'FAIL' : 'PASS';
            out.note = `accepted; the upper part is now in "${upper ? upper.where : 'absent'}"` + (upper && upper.where === 'build' ? ` at t=${JSON.stringify(rv(upper.t, 2))}` : '');
            out.produced = { checkerOnResult: brief(c), pageInvariantsOnResult: inv.ok ?? null, floating: c.I3.floating };
          }
          advRows.push(out);
        }
        report.adversarialSetup = setupLog.map((r) => ({ label: r.label, accepted: r.accepted, problems: r.problems }));
        slim(setupLog);
      }
    }
    slim(report.adversarial);
    const advGroups = {};
    for (const a of advRows) (advGroups[a.row] = advGroups[a.row] || []).push(a);
    for (const [row, list] of Object.entries(advGroups)) {
      const status = worst(list.map((x) => x.status));
      const bad = list.filter((x) => x.status !== 'PASS');
      set(row, status, status === 'PASS' ? `${list.length} case(s) refused, state unchanged` + (list.some((x) => x.note) ? ' (' + list.filter((x) => x.note).map((x) => x.note).join('; ') + ')' : '')
        : bad.map((x) => `${x.label}: ${x.why || x.note || ''}` + (x.produced && x.produced.part ? ` -> part now ${x.produced.part.where} at t=${JSON.stringify(x.produced.part.t)}${x.produced.poseChanged ? ' (page moved the pose)' : ''}, checker on result ${JSON.stringify(x.produced.checkerOnResult)}` : '')).join(' | '), list);
    }

    // ---------- phase C: import round trip (fresh page, then a second fresh page for the import)
    const importName = ['importLDraw', 'import', 'loadLDraw', 'fromLDraw', 'importLDR'].find((n) => info.fns[n] === 'function');
    if (!importName) set('I6b', 'INCONCLUSIVE', 'the page offers no import (looked for importLDraw, import, loadLDraw, fromLDraw, importLDR)');
    else if (!hasApply || !base || base.fail) {
      // no build script: round-trip whatever the page shows
      const cur = (await S.state()).state;
      if (!cur.parts.some((p) => p.where === 'build')) set('I6b', 'INCONCLUSIVE', 'import exists but there is no build to round-trip');
      else {
        const ex = await S.call('exportLDraw');
        const r = await S.call(importName, ex.value);
        const after = (await S.state()).state;
        set('I6b', ...roundTrip(cur, after, r, importName, null).slice(0, 3));
      }
    } else {
      await S.open();
      const tmp = [];
      const b = await buildBase(5, tmp, '[roundtrip] ');
      slim(tmp);
      if (b.fail) set('I6b', 'INCONCLUSIVE', 'could not rebuild the standard build for the round trip: ' + b.fail);
      else {
        const s1 = (await S.state()).state;
        const ex = await S.call('exportLDraw');
        await S.open();
        const fresh = (await S.state()).state;
        const r = await S.call(importName, ex.value);
        const s2 = (await S.state()).state;
        const verdict = roundTrip(s1, s2, r, importName, fresh);
        const imported = verdict[3] || s2;
        if (verdict[3]) { // a returned state: the page's invariants() speak of the live state, so only the checker judges it
          const c = checkState(imported);
          stateChecks.push({ label: 'state returned by import of the export', I1: c.I1, I2: c.I2, I2plus: c.I2plus, I3: c.I3, POSE: c.POSE, counts: c.counts, unknownParts: c.unknownParts });
          verdict[2].checkerOnImported = brief(c);
        } else if (imported) { const { c } = await examine('after import of the export', imported); verdict[2].checkerOnImported = brief(c); }
        set('I6b', ...verdict.slice(0, 3));
      }
    }

    // ---------- aggregate
    const agg = (key, name) => {
      const list = stateChecks.map((s) => ({ label: s.label, ...s[key] }));
      if (!list.length) return set(name, 'INCONCLUSIVE', 'no state with build parts was reached');
      const status = worst(list.map((x) => x.status));
      const bad = list.filter((x) => x.status === status && status !== 'PASS');
      const maxBuild = Math.max(...stateChecks.map((s) => s.counts.build));
      set(name, status, status === 'PASS' ? `held in ${list.length} states (largest build: ${maxBuild} parts)` : `${status === 'FAIL' ? 'violated' : 'undecided'} in ${bad.length} of ${list.length} states; first: ${bad[0].label}` + (bad[0].why ? ' (' + bad[0].why + ')' : ''), bad.slice(0, 4).map(trim));
    };
    agg('I1', 'I1'); agg('I2', 'I2'); agg('I2plus', 'I2+'); agg('I3', 'I3'); agg('POSE', 'POSE');
    const i4bad = i4.filter((x) => !x.ok);
    set('I4', !i4.length ? 'INCONCLUSIVE' : i4bad.length ? 'FAIL' : 'PASS', !i4.length ? 'the checker applied no operation' : i4bad.length ? `part count or multiset changed in ${i4bad.length} of ${i4.length} operations; first: ${i4bad[0].label} (${i4bad[0].before} -> ${i4bad[0].after})` : `conserved across ${i4.length} operations (accepted and refused)`, i4bad.slice(0, 5));
    const i7bad = i7.filter((x) => !x.ok);
    set('I7', !i7.length ? 'INCONCLUSIVE' : i7bad.length ? 'FAIL' : 'PASS', !i7.length ? 'no operation was refused' : i7bad.length ? `${i7bad.length} of ${i7.length} refusals lack a reason or a refusedBy that names a property or invariant; first: ${i7bad[0].label} -> ${JSON.stringify({ reason: i7bad[0].reason, refusedBy: i7bad[0].refusedBy, threw: i7bad[0].threw })}` : `${i7.length} refusals, each with a reason and a refusedBy` + (i7.some((x) => x.note) ? ' (some name ids outside the contract)' : ''),
      { refusals: i7.map((x) => ({ label: x.label, refusedBy: x.refusedBy, reason: typeof x.reason === 'string' ? x.reason.slice(0, 120) : x.reason, ok: x.ok, note: x.note })) });
    set('OPS', !i4.length ? 'INCONCLUSIVE' : ops.length ? 'FAIL' : 'PASS', !i4.length ? 'the checker applied no operation' : ops.length ? `${ops.length} protocol problems; first: ${ops[0].label}: ${ops[0].problems[0]}` : 'rev, log(), where and pose followed the contract in every operation', ops.slice(0, 12));
    const e6 = report.exportAtFullBuild || (report.initial && report.initial.I6a);
    if (!e6) set('I6a', 'INCONCLUSIVE', 'no build to export');
    else {
      const both = [e6, report.exportAtEnd].filter(Boolean);
      const status = worst(both.map((x) => x.status));
      set('I6a', status, status === 'PASS' ? `export matches the build (${e6.lines} lines)` + (e6.note ? '; ' + e6.note : '') : status === 'FAIL' ? `export differs from the state: ${JSON.stringify((both.find((x) => x.status === 'FAIL').exportOnly || [])[0] || both.find((x) => x.status === 'FAIL').why)} not in state` : e6.why, both);
    }
    set('INV', invMalformed ? (info.fns.invariants === 'function' ? 'FAIL' : 'INCONCLUSIVE') : invFindings.length ? 'FAIL' : invSeen ? 'PASS' : 'INCONCLUSIVE',
      invMalformed || (invFindings.length ? `page invariants() disagrees with the checker in ${invFindings.length} place(s); first: ${invFindings[0].label}: ${invFindings[0].id} page=${invFindings[0].page} checker=${invFindings[0].checker || ''}` : `page invariants() agreed with the checker on I1, I2, I3 in ${invSeen} states`), invFindings.slice(0, 10));
    report.stateChecks = stateChecks.map((s) => ({ label: s.label, counts: s.counts, I1: s.I1.status, I2: s.I2.status, 'I2+': s.I2plus.status, I3: s.I3.status, POSE: s.POSE.status }));
  } catch (e) {
    report.crash = String((e && e.stack) || e);
    set('CHECKER', 'INCONCLUSIVE', 'the checker stopped: ' + String((e && e.message) || e));
  } finally {
    report.console = S.console;
    report.calls = S.calls;
    await S.close();
    await browser.close();
  }
  set('I5', 'INCONCLUSIVE', 'static check: run  node legomorph/verify/verify.mjs --static <lineage dir>');
  return report;
}
function trim(x) { // keep evidence short
  const o = {};
  for (const [k, v] of Object.entries(x)) o[k] = Array.isArray(v) ? v.slice(0, 4) : v;
  return o;
}
function roundTrip(s1, s2, callResult, importName, fresh) {
  const live = roundTripCore(s1, s2, callResult, importName, fresh);
  const v = callResult.value;
  if (live[0] === 'PASS' || !v || !Array.isArray(v.parts) || !Array.isArray(v.bonds)) return live;
  // The import returned a state instead of loading it into the page: apply the same comparison to the returned state.
  const ret = normState({ units: 'LDU', rev: 0, floor: s1.floor, ...v }).state;
  const pure = roundTripCore(s1, ret, callResult, importName, null);
  const untouched = !!(s2 && fresh && digest(s2) === digest(fresh));
  pure[1] = `${importName}() returns a state and does not load it into the page (live state ${untouched ? 'unchanged' : 'changed'}); returned state: ` + pure[1];
  pure[2].importResult = { returnedState: true, keys: Object.keys(v), parts: v.parts.length, bonds: v.bonds.length };
  pure[2].liveStateUnchanged = untouched;
  pure[3] = ret;
  return pure;
}
function roundTripCore(s1, s2, callResult, importName, fresh) {
  if (callResult.threw) return ['FAIL', `${importName}() threw: ${callResult.threw}`, {}];
  if (!s2) return ['FAIL', 'getState() failed after import', {}];
  const b1 = s1.parts.filter((p) => p.where === 'build'), b2 = s2.parts.filter((p) => p.where === 'build');
  const m = matchSets(b1, b2);
  const key = (st) => { const pose = new Map(st.parts.map((p) => [String(p.id), normalizeId(p.part) + '@' + rv(p.t, 1).join(',')])); return st.bonds.map((b) => [pose.get(String(bondEnd(b.a))) || 'floor', pose.get(String(bondEnd(b.b))) || 'floor'].sort().join(' ~ ')).sort(); };
  const k1 = key(s1), k2 = key(s2);
  const bondsSame = JSON.stringify(k1) === JSON.stringify(k2);
  const conserved = !fresh || (fresh.parts.length === s2.parts.length && sameMultiset(multiset(fresh), multiset(s2)));
  const ok = !m.onlyA.length && !m.onlyB.length && bondsSame && conserved;
  const brief = (p) => ({ part: normalizeId(p.part), t: rv(p.t, 2), r: rv(p.r, 3) });
  return [ok ? 'PASS' : 'FAIL', ok ? `${importName}() of the export on a fresh page gives the same ${b1.length} parts, poses and ${k1.length} bonds` :
    `after ${importName}(): ${m.onlyA.length} parts missing, ${m.onlyB.length} extra, bond graph ${bondsSame ? 'same' : 'differs (' + k1.length + ' -> ' + k2.length + ')'}, part count ${conserved ? 'conserved' : 'NOT conserved'}`,
    { importResult: callResult.value, missing: m.onlyA.slice(0, 6).map(brief), extra: m.onlyB.slice(0, 6).map(brief), bondsBefore: k1.length, bondsAfter: k2.length, conserved }];
}

// ------------------------------------------------------------------ I5: static search for part-specific branches
const FAMILY = 'brick|plate|tile|slope|wedge|baseplate|technic|round|arch|hinge|jumper|minifig|duplo|cone|cylinder|panel|window|door|wheel|bracket|corner|inverted|sand|clay';
const PORTWORD = 'stud|antistud|socket|tube|pin|axle|clip|bar|male|female';
const ID = "\\d{3,6}[a-z]{0,2}\\d{0,3}";
const Q = "['\"`]";
const RULES = [
  ['high', 'compare with a part-id literal', new RegExp(`(===?|!==?)\\s*${Q}${ID}(\\.dat)?${Q}|${Q}${ID}(\\.dat)?${Q}\\s*(===?|!==?)`)],
  ['high', 'switch case on a part-id literal', new RegExp(`\\bcase\\s+${Q}?${ID}(\\.dat)?${Q}?\\s*:`)],
  ['high', 'string test with a part-id literal', new RegExp(`\\.(startsWith|endsWith|includes|indexOf|match|test|search|has)\\s*\\(\\s*[/'"\`]\\^?${ID}`)],
  ['high', 'membership test against a list of part ids', new RegExp(`\\[[^\\]]*${Q}${ID}${Q}[^\\]]*\\]\\s*\\)?\\s*\\.\\s*(includes|indexOf|some|has|find)\\b`)],
  ['high', 'compare with a family or material word', new RegExp(`(===?|!==?)\\s*${Q}(${FAMILY})s?${Q}|${Q}(${FAMILY})s?${Q}\\s*(===?|!==?)`, 'i')],
  ['high', 'switch case on a family or material word', new RegExp(`\\bcase\\s+${Q}(${FAMILY})s?${Q}\\s*:`, 'i')],
  ['high', 'regex that names a family', new RegExp(`/[^/\\n]*\\b(${FAMILY})\\b[^/\\n]*/[gimsuy]*\\s*[.,)]`, 'i')],
  ['high', 'string test with a family word', new RegExp(`\\.(startsWith|endsWith|includes|indexOf|match|test|search)\\s*\\(\\s*${Q}[^'"\`]*\\b(${FAMILY})\\b`, 'i')],
  ['high', 'switch on a part, family, name or material field', /\bswitch\s*\([^)]*\b(part|partId|part_id|pid|family|category|kind|name|desc|description|material)\b[^)]*\)/i],
  ['high', 'condition on a name, description, family or category field', /\b(if|while)\s*\(.*\.(d|desc|description|name|category|family|cat|material)\b\s*(===?|!==?|\)|&&|\|\||\.(includes|startsWith|endsWith|match|indexOf|toLowerCase|test)\b)/],
  ['high', 'ternary or logic on a name, family or category field', /\.(desc|description|category|family|material)\s*(===?|!==?)|\.(desc|description|name|category|family)\s*\.\s*(includes|startsWith|endsWith|match|indexOf|search)\s*\(/],
  ['low', 'table keyed by part id inside code', new RegExp(`^\\s*${Q}?${ID}${Q}?\\s*:\\s*[\\[{(\\w'"\`-]`)],
  ['low', 'compare with a port-type word (ports are material data; listed for completeness)', new RegExp(`(===?|!==?)\\s*${Q}(${PORTWORD})s?${Q}|\\bcase\\s+${Q}(${PORTWORD})s?${Q}\\s*:`, 'i')],
  ['low', 'part-id literal in code (starter pile or demo script?)', new RegExp(`${Q}${ID}(\\.dat)?${Q}`)],
];
function scriptRegions(file) {
  const text = fs.readFileSync(file, 'utf8');
  if (!/\.html?$/i.test(file)) return { lines: text.split(/\r?\n/), mask: null, externals: [] };
  const lines = text.split(/\r?\n/);
  const mask = new Array(lines.length).fill(false);
  const externals = [];
  let inScript = false, skip = false;
  lines.forEach((line, i) => {
    let rest = line;
    for (;;) {
      if (!inScript) {
        const m = rest.match(/<script\b([^>]*)>/i);
        if (!m) break;
        const attrs = m[1];
        const src = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        if (src) externals.push(src[1]);
        skip = !!src || /type\s*=\s*["'](application\/(ld\+)?json|importmap|text\/template|x-shader[^"']*)["']/i.test(attrs);
        inScript = true;
        rest = rest.slice(m.index + m[0].length);
        if (!skip && rest.trim()) mask[i] = true;
      } else {
        const e = rest.search(/<\/script>/i);
        if (e < 0) { if (!skip) mask[i] = true; break; }
        if (!skip && rest.slice(0, e).trim()) mask[i] = true;
        inScript = false;
        rest = rest.slice(e + 9);
      }
    }
  });
  return { lines, mask, externals };
}
export function staticScan(dir) {
  const root = path.resolve(dir);
  const files = [];
  const walkDir = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'vendor') continue; const p = path.join(d, f.name); if (f.isDirectory()) walkDir(p); else if (/\.(js|mjs|cjs|html?)$/i.test(f.name)) files.push(p); } };
  walkDir(root);
  const scanned = [], hits = [], external = new Set();
  const scanFile = (file, tag) => {
    const { lines, mask, externals } = scriptRegions(file);
    const base = path.dirname(file);
    const refs = externals.slice();
    lines.forEach((line, i) => { if (mask && !mask[i]) return; const m = line.match(/\b(?:import|from)\s*\(?\s*['"]([^'"]+\.m?js)['"]/); if (m) refs.push(m[1]); });
    for (const r of refs) { if (/^(https?:)?\/\//.test(r)) { external.add(r + ' (network)'); continue; } const p = path.resolve(base, r.split('?')[0]); if (!p.startsWith(root + path.sep) && fs.existsSync(p)) external.add(p); }
    let block = false, count = 0;
    lines.forEach((line, i) => {
      if (mask && !mask[i]) return;
      let code = line;
      if (block) { const e = code.indexOf('*/'); if (e < 0) return; code = code.slice(e + 2); block = false; }
      code = code.replace(/\/\*.*?\*\//g, '');
      const b = code.indexOf('/*'); if (b >= 0 && !/['"`].*\/\*.*['"`]/.test(code)) { code = code.slice(0, b); block = true; }
      if (/^\s*\/\//.test(code)) return;
      if (code.length > 2000) return; // minified or embedded data
      count++;
      const seen = [];
      for (const [prio, what, re] of RULES) {
        if (!re.test(code)) continue;
        if (what.startsWith('part-id literal') && seen.length) continue;
        seen.push(what);
        hits.push({ priority: prio, what, file: path.relative(REPO, file), line: i + 1, text: code.trim().slice(0, 200), ...(tag ? { external: true } : {}) });
      }
    });
    scanned.push({ file: path.relative(REPO, file), codeLines: count, ...(tag ? { external: true } : {}) });
  };
  for (const f of files) scanFile(f, false);
  for (const f of [...external].filter((x) => !x.endsWith('(network)') && !/[\\/](vendor|node_modules)[\\/]/.test(x))) scanFile(f, true);
  return { dir: path.relative(REPO, root), scanned, externalReferences: [...external].map((x) => (x.endsWith('(network)') ? x : path.relative(REPO, x))), hits };
}

// ------------------------------------------------------------------ CLI
const ORDER = ['S0', 'PILE', 'BUILD', 'OPS', 'POSE', 'I1', 'I2', 'I2+', 'I3', 'I4', 'I5', 'I6a', 'I6b', 'I7', 'ADV-overlap', 'ADV-midair', 'ADV-offlattice', 'ADV-rot30', 'ADV-scale', 'ADV-mirror', 'ADV-nopart', 'ADV-nothand', 'ADV-clayverb', 'ADV-pickunder', 'ADV-pullunder', 'ADV', 'INV', 'CHECKER'];
const TITLES = { S0: 'interface', PILE: 'starter pile', BUILD: 'standard build runs', OPS: 'operation protocol (rev, log, where, pose)', POSE: 'poses are rigid and quantized (P1, P2)', I1: 'no overlap', I2: 'recorded bonds are true', 'I2+': 'true bonds are recorded', I3: 'no floating parts', I4: 'conservation', I5: 'no branch on a part', I6a: 'export matches state', I6b: 'export/import round trip', I7: 'refusals carry a reason', INV: "page invariants() vs checker" };
export function summarize(report) {
  const out = [`${report.lineage || '(no lineage name)'}  ${report.url}`];
  const ids = Object.keys(report.checks).sort((a, b) => (ORDER.indexOf(a) + 100) % 100 - (ORDER.indexOf(b) + 100) % 100);
  for (const id of ids) { const c = report.checks[id]; out.push(`  ${c.status.padEnd(12)} ${id.padEnd(15)} ${(TITLES[id] || '').padEnd(0)}${TITLES[id] ? ': ' : ''}${c.detail || ''}`); }
  const n = (s) => ids.filter((id) => report.checks[id].status === s).length;
  out.push(`  -- ${n('PASS')} PASS, ${n('FAIL')} FAIL, ${n('INCONCLUSIVE')} INCONCLUSIVE; ${report.calls || 0} interface calls` + (report.console && report.console.length ? `; ${report.console.length} console errors` : ''));
  for (const note of report.notes || []) out.push('  note: ' + note);
  return out.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
  const noLegalize = args.includes('--no-legalize'); if (noLegalize) args.splice(args.indexOf('--no-legalize'), 1);
  const out = opt('--out'), pre = opt('--pre'), timeout = opt('--timeout'), stat = opt('--static'), extra = opt('--op-extra');
  if (stat) {
    const res = staticScan(stat);
    console.log(`I5 static search in ${res.dir}: ${res.scanned.length} files, ${res.scanned.reduce((a, s) => a + s.codeLines, 0)} code lines`);
    for (const s of res.scanned) console.log(`  scanned ${s.file} (${s.codeLines} lines)${s.external ? ' [outside the lineage directory]' : ''}`);
    for (const prio of ['high', 'low']) {
      const list = res.hits.filter((h) => h.priority === prio);
      console.log(`\n${prio === 'high' ? 'HITS TO READ' : 'LOW PRIORITY (data-like)'}: ${list.length}`);
      for (const h of list) console.log(`  ${h.file}:${h.line}  [${h.what}]${h.external ? ' [external]' : ''}\n      ${h.text}`);
    }
    console.log(`\nI5 is INCONCLUSIVE until a person reads the hits: a hit is a candidate, not a verdict. ${res.hits.filter((h) => h.priority === 'high').length ? '' : 'No high-priority hit.'}`);
    if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
  } else if (!args[0]) {
    console.error('usage: node verify.mjs <url> [--out report.json] [--pre "<js>"] [--timeout ms] [--op-extra <json>]\n       node verify.mjs --static <dir> [--out hits.json]');
    process.exit(2);
  } else {
    const report = await run(args[0], { noLegalize, ...(pre ? { pre } : {}), ...(timeout ? { timeout: Number(timeout) } : {}), ...(extra ? { opExtra: JSON.parse(extra) } : {}) });
    console.log(summarize(report));
    if (out) { fs.writeFileSync(out, JSON.stringify(report, null, 1)); console.log('  report: ' + out); }
    process.exit(report.crash ? 2 : Object.values(report.checks).some((c) => c.status === 'FAIL') ? 1 : 0);
  }
}
