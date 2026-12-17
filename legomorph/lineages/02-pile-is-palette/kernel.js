// kernel.js — material kernel for lineage 02-pile-is-palette.
// Pure functions over data: no DOM, no renderer, no part-specific code path.
// A part is its registry record: box b, footprint s, ports. To add a part is to add data.
// Frame: LDraw, LDU, Y down. Rotation r is a row-major 3x3.

const EPS = 0.01;

// ---------- small linear algebra ----------
const mm = (a, b) => [
  a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
  a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
  a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]];
const mv = (a, v) => [a[0] * v[0] + a[1] * v[1] + a[2] * v[2], a[3] * v[0] + a[4] * v[1] + a[5] * v[2], a[6] * v[0] + a[7] * v[1] + a[8] * v[2]];
const mT = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
const det = a => a[0] * (a[4] * a[8] - a[5] * a[7]) - a[1] * (a[3] * a[8] - a[5] * a[6]) + a[2] * (a[3] * a[7] - a[4] * a[6]);
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const yawM = th => { const c = Math.cos(th), s = Math.sin(th); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const ID3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const ROT24 = (() => {
  const out = [], perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const p of perms) for (let sg = 0; sg < 8; sg++) {
    const m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let c = 0; c < 3; c++) m[p[c] * 3 + c] = (sg >> c) & 1 ? -1 : 1;
    if (det(m) === 1) out.push(m);
  }
  return out;
})();
const isRotation = r => {
  if (!Array.isArray(r) || r.length !== 9 || r.some(v => typeof v !== 'number' || !isFinite(v))) return false;
  const q = mm(r, mT(r));
  return q.every((v, i) => Math.abs(v - ID3[i]) < 1e-4) && Math.abs(det(r) - 1) < 1e-4;
};
const snap24 = r => ROT24.find(m => m.every((v, i) => Math.abs(v - r[i]) < 1e-4)) || null;
const mulberry = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const round = (v, d) => { const k = 10 ** d, x = Math.round(v * k) / k; return Object.is(x, -0) ? 0 : x; };

// ---------- 2D convex helpers (footprints on the table plane) ----------
function hull2(pts) {
  const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (P.length < 3) return P;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function hullInset(h, c) {
  if (h.length < 3) return -1;
  let m = Infinity;
  for (let i = 0; i < h.length; i++) {
    const p = h[i], q = h[(i + 1) % h.length], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey) || 1;
    m = Math.min(m, (ex * (c[1] - p[1]) - ey * (c[0] - p[0])) / L);
  }
  return m;
}
// A prism is a box with one axis vertical: footprint rectangle (centre, unit axes u v, half sizes) and a y interval.
const rectCorners = P => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [P.cx + a * P.hu * P.ux + b * P.hv * P.vx, P.cz + a * P.hu * P.uz + b * P.hv * P.vz]);
function rectOverlap(A, B, eps = EPS) {
  const dx = B.cx - A.cx, dz = B.cz - A.cz;
  for (const [ax, az] of [[A.ux, A.uz], [A.vx, A.vz], [B.ux, B.uz], [B.vx, B.vz]]) {
    const ra = A.hu * Math.abs(ax * A.ux + az * A.uz) + A.hv * Math.abs(ax * A.vx + az * A.vz);
    const rb = B.hu * Math.abs(ax * B.ux + az * B.uz) + B.hv * Math.abs(ax * B.vx + az * B.vz);
    if (Math.abs(ax * dx + az * dz) >= ra + rb - eps) return false;
  }
  return true;
}
const prismOverlap = (A, B) => Math.min(A.bot, B.bot) - Math.max(A.top, B.top) > EPS && rectOverlap(A, B);
function clipToRect(poly, B) { // Sutherland–Hodgman: poly ∩ rectangle B
  let out = poly;
  for (const [nx, nz, h] of [[B.ux, B.uz, B.hu], [-B.ux, -B.uz, B.hu], [B.vx, B.vz, B.hv], [-B.vx, -B.vz, B.hv]]) {
    const inp = out; out = [];
    const d = p => (p[0] - B.cx) * nx + (p[1] - B.cz) * nz - h;
    for (let i = 0; i < inp.length; i++) {
      const p = inp[i], q = inp[(i + 1) % inp.length], dp = d(p), dq = d(q);
      if (dp <= 0) out.push(p);
      if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    if (!out.length) break;
  }
  return out;
}
const boxOverlap = (a, b) => Math.min(a[3], b[3]) - Math.max(a[0], b[0]) > EPS && Math.min(a[4], b[4]) - Math.max(a[1], b[1]) > EPS && Math.min(a[5], b[5]) - Math.max(a[2], b[2]) > EPS;
function worldBox(b, t, r) {
  const o = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < 8; i++) {
    const p = add(mv(r, [b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]]), t);
    for (let k = 0; k < 3; k++) { o[k] = Math.min(o[k], p[k]); o[k + 3] = Math.max(o[k + 3], p[k]); }
  }
  return o;
}

// The port registry's own vocabulary (nabugo-ports.json "note"): type 0 = stud (male), 1 = tube (female).
const REGISTRY_PORT_KINDS = [{ type: 'stud', gender: 'male' }, { type: 'tube', gender: 'female' }];
const VERBS = ['pick', 'carry', 'turn', 'press', 'pull', 'drop', 'stir'];

export function createKernel(data, compat, opts = {}) {
  const seed = opts.seed === undefined ? 1 : opts.seed;
  const PITCH = data.ldu.stud, STUD_H = data.ldu.studHeight, STUD_R = 6;
  const TOL = compat.positionTolerance, NTOL = compat.normalTolerance;
  const AX = data.axes;
  const FLOOR = { y: 0, studded: false };
  const TABLE = { x0: -420, x1: 420, z0: -400, z1: 640 };
  const PILE = { x: 0, z: 350, sx: 165, sz: 115 };
  const HAND_R = 45;

  // ----- part types, derived generically from the registry record -----
  function deriveType(rec) {
    const b = rec.b, s = rec.s;
    const ports = rec.ports.map((q, i) => ({ i, ...REGISTRY_PORT_KINDS[q[0]], p: [q[1], q[2], q[3]], n: AX[q[4]].slice(), src: 'registry' }));
    // Known gap: registry tubes are not sockets. The receptor lattice is derived from the
    // footprint s and the box b: one female stud port per footprint cell, centred under the
    // box, on the box's +Y (under) face, normal +Y. bake.cjs checks each cell is open in the .dat.
    const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2;
    for (let i = 0; i < s[0]; i++) for (let j = 0; j < s[1]; j++) {
      ports.push({ i: ports.length, type: 'stud', gender: 'female', p: [cx - (s[0] - 1) * PITCH / 2 + i * PITCH, b[4], cz - (s[1] - 1) * PITCH / 2 + j * PITCH], n: [0, 1, 0], src: 'derived' });
    }
    // Body: the box with each face pulled back to the base of the studs that stand out of it.
    const body = b.slice(), studs = [];
    for (const q of ports) {
      if (q.gender !== 'male') continue;
      const k = q.n.findIndex(v => Math.abs(v) > 0.5), dir = Math.sign(q.n[k]), face = dir > 0 ? k + 3 : k;
      if (Math.abs(b[face] - (q.p[k] + dir * STUD_H)) < 0.5) body[face] = q.p[k];
      const lo = q.p.map((v, a) => a === k ? Math.min(v, v + dir * STUD_H) : v - STUD_R);
      const hi = q.p.map((v, a) => a === k ? Math.max(v, v + dir * STUD_H) : v + STUD_R);
      studs.push({ port: q.i, box: lo.concat(hi) });
    }
    return { id: rec.id, b, s, ports, body, studs, rest: rec.rest, c: [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], h: [(b[3] - b[0]) / 2, (b[4] - b[1]) / 2, (b[5] - b[2]) / 2] };
  }
  const types = {};
  for (const k of Object.keys(data.parts)) types[k] = deriveType(data.parts[k]);

  function ruleFor(pa, pb) {
    return compat.rules.find(R => R.a.type === pa.type && R.a.gender === pa.gender && R.b.type === pb.type && R.b.gender === pb.gender) || null;
  }
  const normalsOk = (R, na, nb) => { const d = dot(na, nb); return R.normalRelation === 'opposed' ? d <= -NTOL : Math.abs(d) >= NTOL; };

  // ----- state -----
  let parts = [], bonds = [], rev = 0, rngState = 0, log = [], refused = [], initialCount = 0, tripped = null;
  const byId = new Map();
  const rnd = () => { const f = mulberry(rngState); const v = f(); rngState = (rngState + 0x6D2B79F5) | 0; return v; };
  const T = p => types[p.part];

  // Rotation that lays local face f (outward normal AX[f]) on the table.
  const FACE_ROT = AX.map(a => { let best = null, bt = -9; for (const m of ROT24) { const d = mv(m, a); if (d[1] > 0.99) { const tr = m[0] + m[4] + m[8]; if (tr > bt) { bt = tr; best = m; } } } return best; });
  const lieRot = lie => mm(yawM(lie.yaw), FACE_ROT[lie.f]);

  function prismOf(p) { return prismAt(T(p), p.t, p.r, p.id); }
  function prismAt(ty, t, r, id) {
    const k = [0, 1, 2].find(a => Math.abs(r[3 + a]) > 0.999);
    if (k === undefined) return null;
    const [i, j] = [0, 1, 2].filter(a => a !== k), wc = add(mv(r, ty.c), t);
    return { id, cx: wc[0], cz: wc[2], ux: r[i], uz: r[6 + i], vx: r[j], vz: r[6 + j], hu: ty.h[i], hv: ty.h[j], top: wc[1] - ty.h[k], bot: wc[1] + ty.h[k] };
  }
  function placeLie(p, cx, cz, bot) {
    const ty = T(p);
    p.r = lieRot(p.lie);
    const k = [0, 1, 2].find(a => Math.abs(p.r[3 + a]) > 0.999), c = mv(p.r, ty.c);
    p.t = [cx - c[0], bot - ty.h[k] - c[1], cz - c[2]];
  }
  // The lying pose nearest to rotation r: the stable face that points most downward, yaw kept.
  function lieFrom(p) {
    const ty = T(p), r = p.r;
    let f = -1, best = -9;
    AX.forEach((a, i) => { if (ty.rest[i] > 0) { const d = mv(r, a)[1]; if (d > best + 1e-9) { best = d; f = i; } } });
    const B = FACE_ROT[f], k = [0, 1, 2].find(a => Math.abs(B[3 + a]) > 0.999), i = [0, 1, 2].find(a => a !== k);
    const e = [0, 0, 0]; e[i] = 1;
    const v = mv(B, e), w = mv(r, e), L = Math.hypot(w[0], w[2]);
    const yaw = L < 1e-6 ? 0 : Math.atan2(w[0] * v[2] - w[2] * v[0], w[0] * v[0] + w[2] * v[2]);
    return { f, yaw };
  }
  function clampToTable(P) {
    const rad = Math.hypot(P.hu, P.hv);
    return [Math.min(TABLE.x1 - rad, Math.max(TABLE.x0 + rad, P.cx)), Math.min(TABLE.z1 - rad, Math.max(TABLE.z0 + rad, P.cz))];
  }
  function restLevel(P, obstacles) {
    let level = FLOOR.y, sup = [];
    for (const O of obstacles) {
      if (O.top > level + EPS || !rectOverlap(P, O)) continue;
      if (O.top < level - EPS) { level = O.top; sup = [O]; } else if (level < FLOOR.y - EPS) sup.push(O);
    }
    return { level, sup };
  }
  // P6 for a loose part: it falls onto what is under it; when its centre is not over its
  // support it slides off, step by step, until something holds it or a neighbour blocks it.
  function settle(p, obstacles, pending) {
    let P = prismOf(p), cx = P.cx, cz = P.cz, cur = restLevel(P, obstacles), stable = true;
    for (let it = 0; it < 80; it++) {
      if (!cur.sup.length) { stable = true; break; }
      const pts = [];
      for (const O of cur.sup) for (const q of clipToRect(rectCorners(P), O)) pts.push(q);
      const h = hull2(pts);
      if (hullInset(h, [cx, cz]) >= 1) { stable = true; break; }
      stable = false;
      let gx = 0, gz = 0; for (const q of pts) { gx += q[0]; gz += q[1]; }
      gx = cx - gx / (pts.length || 1); gz = cz - gz / (pts.length || 1);
      let L = Math.hypot(gx, gz);
      if (L < 1e-3) { const a = p.id * 2.399963; gx = Math.cos(a); gz = Math.sin(a); L = 1; }
      // try the downhill direction first, then to either side of it
      let step = null;
      const hgt = P.bot - P.top;
      for (const turn of [0, 0.7854, -0.7854, 1.5708, -1.5708]) {
        const c = Math.cos(turn), s = Math.sin(turn), ex = (gx * c - gz * s) / L, ez = (gx * s + gz * c) / L;
        const Q = { ...P, cx: cx + 6 * ex, cz: cz + 6 * ez };
        [Q.cx, Q.cz] = clampToTable(Q);
        if (Math.hypot(Q.cx - cx, Q.cz - cz) < 0.5) continue;
        const nxt = restLevel(Q, obstacles);
        if (nxt.level < cur.level - 0.5) continue; // a taller neighbour blocks the slide
        Q.bot = nxt.level; Q.top = nxt.level - hgt;
        if (pending.some(O => prismOverlap(Q, O))) continue;
        step = { Q, nxt }; break;
      }
      if (!step) break;
      cx = step.Q.cx; cz = step.Q.cz; P = step.Q; cur = step.nxt;
    }
    placeLie(p, cx, cz, cur.level);
    p.sup = cur.sup.map(O => O.id).sort((a, b) => a - b);
    p.stable = stable;
  }
  const loose = () => parts.filter(p => p.where === 'pile');
  const built = () => parts.filter(p => p.where === 'build');
  function resettle() {
    const L = loose(), pr = new Map(L.map(p => [p.id, prismOf(p)]));
    L.sort((a, b) => pr.get(b.id).bot - pr.get(a.id).bot || a.id - b.id);
    const placed = built().map(prismOf), moved = [];
    for (let i = 0; i < L.length; i++) {
      const p = L[i], P = pr.get(p.id), cur = restLevel(P, placed);
      const ids = cur.sup.map(O => O.id).sort((a, b) => a - b);
      const same = !p.dirty && Math.abs(cur.level - P.bot) <= EPS && ids.length === p.sup.length && ids.every((v, k) => v === p.sup[k]);
      if (!same) { settle(p, placed, L.slice(i + 1).map(q => pr.get(q.id))); moved.push(p.id); }
      p.dirty = false;
      placed.push(prismOf(p));
    }
    return moved;
  }

  // ----- build geometry in the world -----
  function worldOf(ty, t, r) {
    return {
      full: worldBox(ty.b, t, r), body: worldBox(ty.body, t, r),
      studs: ty.studs.map(s => ({ port: s.port, box: worldBox(s.box, t, r) })),
      ports: ty.ports.map(q => ({ i: q.i, type: q.type, gender: q.gender, p: add(mv(r, q.p), t), n: mv(r, q.n) })),
    };
  }
  const W = p => p._w || (p._w = worldOf(T(p), p.t, p.r));
  // Bonds of a candidate against a set of placed parts: compatible by the rule table, coincident, normals in relation.
  function findBonds(id, w, others) {
    const out = [];
    for (const o of others) {
      const ow = W(o);
      if (!boxOverlap([w.full[0] - 1, w.full[1] - 1, w.full[2] - 1, w.full[3] + 1, w.full[4] + 1, w.full[5] + 1], ow.full)) continue;
      for (const a of w.ports) for (const b of ow.ports) {
        if (Math.abs(a.p[0] - b.p[0]) > TOL || Math.abs(a.p[1] - b.p[1]) > TOL || Math.abs(a.p[2] - b.p[2]) > TOL) continue;
        let R = ruleFor(a, b);
        if (R && normalsOk(R, a.n, b.n)) { out.push({ a: id, aPort: a.i, b: o.id, bPort: b.i, joint: R.joint, p: a.p.map(v => round(v, 4)) }); continue; }
        R = ruleFor(b, a);
        if (R && normalsOk(R, b.n, a.n)) out.push({ a: o.id, aPort: b.i, b: id, bPort: a.i, joint: R.joint, p: a.p.map(v => round(v, 4)) });
      }
    }
    return out;
  }
  const bondKey = b => `${b.a}:${b.aPort}-${b.b}:${b.bPort}`;
  // P5 between two placed parts: bodies never overlap; a stud may enter the other body only through a declared bond.
  function clash(idA, wa, idB, wb, bondSet) {
    if (!boxOverlap(wa.full, wb.full)) return null;
    if (boxOverlap(wa.body, wb.body)) return { kind: 'body' };
    for (const s of wa.studs) if (boxOverlap(s.box, wb.body) && !bondSet.has(`${idA}:${s.port}>${idB}`)) return { kind: 'stud', stud: idA };
    for (const s of wb.studs) if (boxOverlap(s.box, wa.body) && !bondSet.has(`${idB}:${s.port}>${idA}`)) return { kind: 'stud', stud: idB };
    return null;
  }
  const studKeys = list => new Set(list.map(b => `${b.a}:${b.aPort}>${b.b}`));
  const onFloor = w => Math.abs(w.full[4] - FLOOR.y) <= EPS;

  function probePress(p, t, r) {
    if (!Array.isArray(t) || t.length !== 3 || t.some(v => typeof v !== 'number' || !isFinite(v))) return no('P2', 'pose t must be three finite numbers');
    if (!isRotation(r)) return no('P1', 'rigid: r is not a rotation (no scale, shear, or mirror)');
    const rr = snap24(r);
    if (!rr) return no('P2', 'quantized pose: a placed part takes one of 24 axis-aligned orientations');
    const ty = T(p), w = worldOf(ty, t, rr);
    if (w.full[4] > FLOOR.y + EPS) return no('P5', 'volume taken: the floor is solid');
    const B = built(), found = findBonds(p.id, w, B), keys = studKeys(found);
    let studClash = null;
    for (const o of B) {
      const c = clash(p.id, w, o.id, W(o), keys);
      if (c && c.kind === 'body') return no('P5', `volume taken by part ${o.id}`);
      if (c && !studClash) studClash = { o, c };
    }
    const pr = prismAt(ty, t, rr, p.id);
    for (const o of loose()) if (prismOverlap(pr, prismOf(o))) return no('P5', `volume taken by loose part ${o.id} lying there`);
    if (studClash) {
      if (!found.length) return no('P4', `no ports coincide: a stud of part ${studClash.c.stud} meets no socket`);
      return no('P5', `volume taken: a stud of part ${studClash.c.stud} meets no socket`);
    }
    const rests = onFloor(w);
    if (!found.length && !rests) return no('P4', 'no ports coincide, and nothing holds the part (P6): it is not on the floor');
    return { ok: true, bonds: found, rests: rests ? 'floor' : null, t: t.slice(), r: rr.slice() };
  }
  const no = (refusedBy, reason) => ({ ok: false, reason: `${refusedBy}: ${reason}`, refusedBy });

  // Build parts with a bond path to a part that rests on the floor.
  function supportedSet(list, bondList) {
    const adj = new Map(list.map(p => [p.id, []]));
    for (const b of bondList) if (adj.has(b.a) && adj.has(b.b)) { adj.get(b.a).push(b.b); adj.get(b.b).push(b.a); }
    const seen = new Set(list.filter(p => onFloor(W(p))).map(p => p.id)), q = [...seen];
    while (q.length) for (const n of adj.get(q.pop())) if (!seen.has(n)) { seen.add(n); q.push(n); }
    return seen;
  }
  function hover(p) {
    let top = FLOOR.y;
    for (const o of parts) if (o !== p && (o.where === 'build' || o.where === 'pile')) top = Math.min(top, o.where === 'build' ? W(o).full[1] : prismOf(o).top);
    const fb = worldBox(T(p).b, [0, 0, 0], p.r);
    p.t = [p.t[0], top - 60 - fb[4], p.t[2]];
    for (const o of parts) if (o !== p && o.where === 'hand') {
      const a = worldBox(T(p).b, p.t, p.r), b = worldBox(T(o).b, o.t, o.r);
      if (boxOverlap(a, b)) p.t[1] -= (a[4] - b[1]) + 10;
    }
  }
  function toHand(p) { p.where = 'hand'; p._w = null; p.lie = null; p.sup = []; hover(p); }
  function fall(p, at) { // a part leaves the hand or the build and becomes loose
    p.where = 'pile'; p._w = null;
    p.lie = lieFrom(p);
    const c = add(mv(p.r, T(p).c), p.t);
    placeLie(p, at ? at[0] : c[0], at ? at[1] : c[2], -1e5);
    const P = prismOf(p), [cx, cz] = clampToTable(P);
    placeLie(p, cx, cz, -1e5);
    settle(p, parts.filter(o => o !== p && (o.where === 'build' || o.where === 'pile')).map(prismOf), []);
  }
  function detach(p) {
    bonds = bonds.filter(b => b.a !== p.id && b.b !== p.id);
    toHand(p);
    const B = built(), ok = supportedSet(B, bonds);
    const orphans = B.filter(o => !ok.has(o.id)).sort((a, b) => W(b).full[4] - W(a).full[4] || a.id - b.id);
    const gone = new Set(orphans.map(o => o.id));
    bonds = bonds.filter(b => !gone.has(b.a) && !gone.has(b.b));
    for (const o of orphans) { o.where = 'falling'; o.sup = []; o._w = null; }
    for (const o of orphans) fall(o);
    return orphans.map(o => o.id);
  }
  const partsAbove = p => { const cy = (W(p).full[1] + W(p).full[4]) / 2; return bonds.filter(b => b.a === p.id || b.b === p.id).map(b => byId.get(b.a === p.id ? b.b : b.a)).filter(o => (W(o).full[1] + W(o).full[4]) / 2 < cy - EPS); };
  function pileSpot(p) {
    const B = built().map(prismOf);
    let x = PILE.x, z = PILE.z;
    for (let k = 0; k < 24; k++) {
      x = PILE.x + (rnd() + rnd() + rnd() - 1.5) * PILE.sx * 1.2; z = PILE.z + (rnd() + rnd() + rnd() - 1.5) * PILE.sz * 1.2;
      const c = { cx: x, cz: z, ux: 1, uz: 0, vx: 0, vz: 1, hu: 60, hv: 60 };
      if (!B.some(O => rectOverlap(c, O))) break;
    }
    return [x, z];
  }

  // ----- operations -----
  function run(op) {
    if (!op || typeof op !== 'object' || !VERBS.includes(op.op)) return no('P1', `the material has no verb "${op && op.op}" (verbs: ${VERBS.join(', ')})`);
    if (op.op === 'stir') return stir(op);
    const p = byId.get(op.id);
    if (!p) return no('P8', `conserved: there is no part ${op.id}, and parts are not created`);
    const inHand = () => p.where === 'hand' ? null : no('P6', `part ${p.id} is not in the hand; it is in the ${p.where}`);
    switch (op.op) {
      case 'pick': {
        if (p.where === 'hand') return no('P6', `part ${p.id} is already in the hand`);
        if (p.where === 'pile') { toHand(p); return { ok: true, fell: resettle() }; }
        const above = partsAbove(p);
        if (above.length) return no('P4', `clutch: part ${above[0].id} is bonded above part ${p.id} and holds it (pull breaks it free)`);
        const fell = detach(p);
        return { ok: true, fell: fell.concat(resettle()) };
      }
      case 'pull': {
        if (p.where !== 'build') return no('P4', `part ${p.id} has no bond to break; it is in the ${p.where}`);
        const fell = detach(p);
        return { ok: true, fell: fell.concat(resettle()) };
      }
      case 'carry': {
        const e = inHand(); if (e) return e;
        if (!Array.isArray(op.t) || op.t.length !== 3 || op.t.some(v => typeof v !== 'number' || !isFinite(v))) return no('P2', 'pose t must be three finite numbers');
        p.t = op.t.slice();
        return { ok: true };
      }
      case 'turn': {
        const e = inHand(); if (e) return e;
        if (!isRotation(op.r)) return no('P1', 'rigid: r is not a rotation (no scale, shear, or mirror)');
        p.r = op.r.slice();
        return { ok: true };
      }
      case 'press': {
        const e = inHand(); if (e) return e;
        const res = probePress(p, op.t, op.r);
        if (!res.ok) return res;
        p.t = res.t; p.r = res.r; p.where = 'build'; p._w = null; p.lie = null; p.sup = [];
        bonds.push(...res.bonds);
        return { ok: true, bonds: res.bonds, rests: res.rests };
      }
      case 'drop': {
        const e = inHand(); if (e) return e;
        let at = null;
        if (Array.isArray(op.at) && op.at.length === 2 && op.at.every(v => typeof v === 'number' && isFinite(v))) {
          const c = { cx: op.at[0], cz: op.at[1], ux: 1, uz: 0, vx: 0, vz: 1, hu: 60, hv: 60 };
          if (!built().some(o => rectOverlap(c, prismOf(o)))) at = op.at;
        }
        fall(p, at || pileSpot(p));
        resettle();
        return { ok: true, t: p.t.map(v => round(v, 4)) };
      }
    }
  }
  // Extension verb. The hand is a volume too: by P5 it displaces loose parts, by P1 they move
  // whole, by P6 they settle again. A stroke of the hand along the table from `from` to `to`.
  function stir(op) {
    const ok2 = v => Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number' && isFinite(n));
    if (!ok2(op.from) || !ok2(op.to)) return no('P2', 'a stroke needs from:[x,z] and to:[x,z]');
    const R = Math.min(90, Math.max(15, typeof op.radius === 'number' ? op.radius : HAND_R));
    const len = Math.hypot(op.to[0] - op.from[0], op.to[1] - op.from[1]), steps = Math.max(1, Math.ceil(len / 8));
    const dx = len > 1e-6 ? (op.to[0] - op.from[0]) / len : 1, dz = len > 1e-6 ? (op.to[1] - op.from[1]) / len : 0;
    const B = built().map(prismOf), L = loose(), moved = new Set();
    const near = (P, hx, hz) => {
      const ox = hx - P.cx, oz = hz - P.cz;
      const a = Math.max(-P.hu, Math.min(P.hu, ox * P.ux + oz * P.uz)), b = Math.max(-P.hv, Math.min(P.hv, ox * P.vx + oz * P.vz));
      return [P.cx + a * P.ux + b * P.vx, P.cz + a * P.uz + b * P.vz];
    };
    let blocked = false;
    for (let s = 0; s <= steps && !blocked; s++) {
      const hx = op.from[0] + (op.to[0] - op.from[0]) * s / steps, hz = op.from[1] + (op.to[1] - op.from[1]) * s / steps;
      if (B.some(O => { const q = near(O, hx, hz); return Math.hypot(q[0] - hx, q[1] - hz) < R; })) { blocked = true; break; }
      const undo = [];
      for (const p of L) {
        const P = prismOf(p), q = near(P, hx, hz), d = Math.hypot(q[0] - hx, q[1] - hz);
        if (d >= R) continue;
        const nx = d > 1e-6 ? (q[0] - hx) / d : dx, nz = d > 1e-6 ? (q[1] - hz) / d : dz, depth = R - d;
        const tau = (q[0] - P.cx) * nz * depth - (q[1] - P.cz) * nx * depth;
        const dyaw = Math.max(-0.2, Math.min(0.2, -0.6 * tau / (P.hu * P.hu + P.hv * P.hv + 1)));
        undo.push([p, p.t, p.r, p.lie]);
        p.lie = { f: p.lie.f, yaw: p.lie.yaw + dyaw };
        const Q = { ...P, cx: P.cx + nx * depth, cz: P.cz + nz * depth };
        const [cx, cz] = clampToTable(Q);
        placeLie(p, cx, cz, P.bot);
        if (B.some(O => prismOverlap(prismOf(p), O))) { blocked = true; break; }
      }
      if (blocked) { for (const [p, t, r, lie] of undo) { p.t = t; p.r = r; p.lie = lie; } break; }
      for (const u of undo) { u[0].dirty = true; moved.add(u[0].id); }
    }
    if (!moved.size) return { ok: true, moved: [], blocked, noop: true };
    const fell = resettle();
    return { ok: true, moved: [...moved], fell, blocked };
  }

  // ----- invariants -----
  function checkI1() {
    const live = parts.filter(p => p.where !== 'hand'), keys = studKeys(bonds), bad = [];
    const pr = new Map(live.map(p => [p.id, prismOf(p)]));
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j];
      if (a.where === 'build' && b.where === 'build') { const c = clash(a.id, W(a), b.id, W(b), keys); if (c) bad.push([a.id, b.id, c.kind]); }
      else if (prismOverlap(pr.get(a.id), pr.get(b.id))) bad.push([a.id, b.id, 'loose']);
    }
    for (const p of live) if ((p.where === 'build' ? W(p).full[4] : pr.get(p.id).bot) > FLOOR.y + EPS) bad.push([p.id, 'floor']);
    return { id: 'I1', ok: !bad.length, detail: bad.length ? `overlaps: ${JSON.stringify(bad.slice(0, 6))}` : `${live.length * (live.length - 1) / 2} pairs checked (build: bodies and studs; loose: oriented boxes), 0 overlaps` };
  }
  function checkI2() {
    const bad = [];
    for (const b of bonds) {
      const A = byId.get(b.a), Bp = byId.get(b.b);
      if (!A || !Bp || A.where !== 'build' || Bp.where !== 'build') { bad.push(bondKey(b)); continue; }
      const pa = W(A).ports[b.aPort], pb = W(Bp).ports[b.bPort], R = pa && pb && ruleFor(pa, pb);
      if (!R || !normalsOk(R, pa.n, pb.n) || Math.max(...sub(pa.p, pb.p).map(Math.abs)) > TOL) bad.push(bondKey(b));
    }
    return { id: 'I2', ok: !bad.length, detail: bad.length ? `bad bonds: ${bad.slice(0, 6).join(' ')}` : `${bonds.length} bonds, each compatible by ${data.compatSource} and coincident within ${TOL}` };
  }
  function checkI3() {
    const B = built(), ok = supportedSet(B, bonds), bad = B.filter(p => !ok.has(p.id)).map(p => p.id);
    return { id: 'I3', ok: !bad.length, detail: bad.length ? `floating: ${bad.join(',')}` : `${B.length} build parts, each on the floor or bonded down to it` };
  }
  function checkI4() {
    const n = { pile: 0, hand: 0, build: 0 }; for (const p of parts) n[p.where]++;
    const ok = parts.length === initialCount && byId.size === initialCount && n.pile + n.hand + n.build === initialCount;
    return { id: 'I4', ok, detail: `pile ${n.pile} + hand ${n.hand} + build ${n.build} = ${n.pile + n.hand + n.build} of ${initialCount}` };
  }
  function checkI5() {
    const srcs = opts.sources || {};
    const names = Object.keys(srcs);
    if (!names.length) return { id: 'I5', ok: true, detail: 'sources not supplied to the kernel; structural claim only' };
    const hits = [];
    const fam = new Set(); for (const k of Object.keys(data.parts)) { const d = data.parts[k].d; if (d) fam.add(d.trim().split(/\s+/)[0]); }
    for (const nm of names) {
      const code = srcs[nm].replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
      for (const k of Object.keys(data.parts)) if (new RegExp(`['"\`]${k}['"\`]|\\b${k}\\.dat\\b`).test(code)) hits.push(`${nm}:${k}`);
      for (const f of fam) if (new RegExp(`['"\`]${f}['"\`]`, 'i').test(code)) hits.push(`${nm}:${f}`);
      if (/\.part\s*[!=]==?\s*['"`\d]|\bcase\s+['"`]\d{4}|\.d\s*[!=]==?\s*['"`]|\.d\.(includes|match|startsWith)/.test(code)) hits.push(`${nm}:branch-on-part`);
    }
    return { id: 'I5', ok: !hits.length, detail: hits.length ? `part ids or families in source: ${hits.join(' ')}` : `scanned ${names.join(', ')}: no part id, family name, or comparison on a part field` };
  }
  function exportLDraw(o = {}) {
    const lines = ['0 Lego Morph build', `0 Name: ${'02-pile-is-palette'}-rev${rev}.ldr`, '0 Author: lineage 02-pile-is-palette'];
    const list = parts.filter(p => p.where === 'build' || (o.pile && p.where === 'pile'));
    for (const p of list) lines.push(`1 ${p.color} ${p.t.map(v => round(v, 4)).join(' ')} ${p.r.map(v => round(v, 6)).join(' ')} ${p.part}.dat`);
    if (!o.bare) {
      const inv = invariants(true);
      lines.push(`0 // rev ${rev}; ${log.length} accepted operations; ${refused.length} refused`);
      lines.push(`0 // invariants: ${inv.results.map(r => `${r.id}=${r.ok ? 'ok' : 'FAIL'}`).join(' ')}`);
    }
    return lines.join('\n') + '\n';
  }
  function importLDraw(text) {
    const list = [];
    for (const line of String(text).split(/\r?\n/)) {
      const k = line.trim().split(/\s+/);
      if (k[0] !== '1' || k.length < 15) continue;
      const part = k.slice(14).join(' ').replace(/\.dat$/i, '');
      list.push({ id: list.length + 1, part, color: +k[1], t: k.slice(2, 5).map(Number), r: k.slice(5, 14).map(Number), known: !!types[part] });
    }
    const out = [];
    const ws = list.map(q => q.known ? worldOf(types[q.part], q.t, q.r) : null);
    for (let i = 0; i < list.length; i++) if (ws[i]) {
      const others = [];
      for (let j = 0; j < i; j++) if (ws[j]) others.push({ id: list[j].id, _w: ws[j] });
      out.push(...findBonds(list[i].id, ws[i], others));
    }
    return { parts: list.map(({ known, ...q }) => q), bonds: out };
  }
  function checkI6() {
    const B = built(), imp = importLDraw(exportLDraw({ bare: true }));
    const map = new Map(B.map((p, i) => [p.id, i + 1]));
    const want = new Set(bonds.map(b => `${map.get(b.a)}:${b.aPort}-${map.get(b.b)}:${b.bPort}`)), got = new Set(imp.bonds.map(bondKey));
    const posesOk = imp.parts.length === B.length && imp.parts.every((q, i) => q.part === B[i].part && q.color === B[i].color && q.t.every((v, k) => Math.abs(v - B[i].t[k]) < 1e-3) && q.r.every((v, k) => Math.abs(v - B[i].r[k]) < 1e-5));
    const ok = posesOk && want.size === got.size && [...want].every(k => got.has(k));
    return { id: 'I6', ok, detail: `export ${B.length} lines, import ${imp.parts.length} parts; bonds recorded ${want.size}, recomputed from the export ${got.size}; poses ${posesOk ? 'equal' : 'DIFFER'}` };
  }
  function checkI7() {
    const bad = refused.filter(e => !/^(P[1-8]|I[1-7])$/.test(e.refusedBy) || !e.reason);
    return { id: 'I7', ok: !bad.length, detail: `${refused.length} refused operations, ${bad.length} without a material reason` };
  }
  function invariants(light) {
    const results = [checkI1(), checkI2(), checkI3(), checkI4(), checkI5(), light ? { id: 'I6', ok: true, detail: 'see invariants()' } : checkI6(), checkI7()];
    const L = loose();
    return { ok: results.every(r => r.ok), results, rev, tripped, extra: { pile: L.length, pileCentreOverSupport: L.filter(p => p.stable !== false).length } };
  }

  // ----- commit, with a circuit breaker -----
  const snapshot = () => ({ parts: parts.map(p => ({ ...p, t: p.t.slice(), r: p.r.slice(), lie: p.lie && { ...p.lie }, sup: p.sup.slice(), _w: null })), bonds: bonds.map(b => ({ ...b })), rngState });
  function restore(s) { parts = s.parts; bonds = s.bonds; rngState = s.rngState; byId.clear(); for (const p of parts) byId.set(p.id, p); }
  function apply(op) {
    const clean = op && typeof op === 'object' ? JSON.parse(JSON.stringify(op)) : op;
    const snap = snapshot();
    let res;
    try { res = run(clean); } catch (err) { restore(snap); res = no('I7', `operation could not be read: ${err.message}`); }
    if (res.ok && !res.noop) {
      const bad = [checkI1(), checkI2(), checkI3(), checkI4()].find(r => !r.ok);
      if (bad) { restore(snap); tripped = { rev, op: clean, id: bad.id, detail: bad.detail }; res = no(bad.id, `circuit breaker: ${bad.detail}; state returned to rev ${rev}`); }
    }
    if (!res.ok) { refused.push({ op: clean, reason: res.reason, refusedBy: res.refusedBy, rev }); return res; }
    if (res.noop) { delete res.noop; return { ...res, rev }; }
    rev++;
    log.push({ ...clean, rev });
    return { ...res, rev };
  }
  function probe(op) {
    const p = op && byId.get(op.id);
    if (!p) return no('P8', `conserved: there is no part ${op && op.id}`);
    if (p.where !== 'hand') return no('P6', `part ${p.id} is not in the hand`);
    return probePress(p, op.t, op.r);
  }
  function getState() {
    return {
      units: 'LDU', lineage: '02-pile-is-palette', seed, rev,
      parts: parts.map(p => ({ id: p.id, part: p.part, color: p.color, t: p.t.map(v => round(v, 4)), r: p.r.map(v => round(v, 6)), where: p.where })),
      bonds: bonds.map(b => ({ ...b })),
      floor: { ...FLOOR }, table: { ...TABLE },
    };
  }

  // ----- pointer helpers (read-only): what the hand points at, and the pose a press would propose -----
  function raycast(o, d, skip) {
    let best = null;
    for (const p of parts) {
      if (p.where === 'hand' || p.id === skip) continue;
      const ty = T(p), rt = mT(p.r), lo = mv(rt, sub(o, p.t)), ld = mv(rt, d);
      let t0 = -Infinity, t1 = Infinity, ax = -1, sg = 0, hit = true;
      for (let k = 0; k < 3 && hit; k++) {
        if (Math.abs(ld[k]) < 1e-9) { if (lo[k] < ty.b[k] || lo[k] > ty.b[k + 3]) hit = false; continue; }
        let a = (ty.b[k] - lo[k]) / ld[k], b = (ty.b[k + 3] - lo[k]) / ld[k], s = -1;
        if (a > b) { [a, b] = [b, a]; s = 1; }
        if (a > t0) { t0 = a; ax = k; sg = s; }
        t1 = Math.min(t1, b);
        if (t0 > t1) hit = false;
      }
      if (!hit || t0 < 0 || (best && t0 >= best.dist)) continue;
      const n = [0, 0, 0]; n[ax] = sg;
      best = { id: p.id, where: p.where, dist: t0, point: add(o, d.map(v => v * t0)), normal: mv(p.r, n) };
    }
    return best;
  }
  function propose(id, hit, quarter) {
    const p = byId.get(id);
    if (!p || !hit) return null;
    const ty = T(p), r = ROT24.find(m => yawM((quarter & 3) * Math.PI / 2).every((v, i) => Math.abs(v - m[i]) < 1e-6));
    const fb = worldBox(ty.b, [0, 0, 0], r), aim = hit.point.slice();
    if (hit.normal && Math.abs(hit.normal[1]) < 0.5) { aim[0] -= hit.normal[0] * 6; aim[2] -= hit.normal[2] * 6; }
    const centreOff = mv(r, ty.c);
    const mine = ty.ports.map(q => ({ q, p: mv(r, q.p), n: mv(r, q.n) }));
    const target = hit.id != null ? byId.get(hit.id) : null;
    if (target && target.where === 'build') {
      const tw = W(target);
      let best = null;
      for (const tp of tw.ports) {
        if (tp.n[1] > -0.5) continue; // the hand presses from above
        for (const m of mine) {
          const R = ruleFor(tp, m.q) || ruleFor(m.q, tp);
          if (!R || !normalsOk(R, tp.n, m.n)) continue;
          const t = sub(tp.p, m.p), c = add(t, centreOff);
          const score = Math.hypot(tp.p[0] - aim[0], tp.p[2] - aim[2]) * 4 + Math.hypot(c[0] - aim[0], c[2] - aim[2]);
          if (!best || score < best.score) best = { score, t };
        }
      }
      if (best) return { t: best.t, r: r.slice(), on: target.id };
      return { t: [aim[0] - centreOff[0], tw.body[1] - fb[4], aim[2] - centreOff[2]], r: r.slice(), on: target.id };
    }
    if (hit.id != null) return null; // a loose part: nothing to press onto
    const t = [aim[0] - centreOff[0], FLOOR.y - fb[4], aim[2] - centreOff[2]];
    // floor: keep the ports that can bond on one table-wide lattice, so later parts can meet
    const kin = m => compat.rules.some(R => (R.a.type === m.q.type && R.a.gender === m.q.gender) || (R.b.type === m.q.type && R.b.gender === m.q.gender));
    const anchor = mine.find(kin);
    if (anchor) {
      const a = anchor.p;
      t[0] += Math.round((t[0] + a[0] - PITCH / 2) / PITCH) * PITCH + PITCH / 2 - (t[0] + a[0]);
      t[2] += Math.round((t[2] + a[2] - PITCH / 2) / PITCH) * PITCH + PITCH / 2 - (t[2] + a[2]);
    }
    return { t, r: r.slice(), on: null };
  }
  // Nearest upright quarter turn to the part's current orientation.
  function quarterOf(id) {
    const p = byId.get(id); let best = 0, bt = -9;
    for (let k = 0; k < 4; k++) { const m = mm(yawM(k * Math.PI / 2), mT(p.r)); const tr = m[0] + m[4] + m[8]; if (tr > bt + 1e-9) { bt = tr; best = k; } }
    return best;
  }
  function boxes(id) { const p = byId.get(id); return p ? { b: T(p).b.slice(), body: T(p).body.slice(), c: T(p).c.slice(), h: T(p).h.slice() } : null; }

  // ----- the starter pile: every part falls onto the table and lies where it fell -----
  (function spill() {
    rngState = (seed * 0x9E3779B1) | 0;
    const list = [];
    for (const [part, n] of data.manifest) for (let i = 0; i < n; i++) list.push(part);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    list.forEach((part, i) => {
      const ty = types[part], p = { id: i + 1, part, color: data.palette[Math.floor(rnd() * data.palette.length)], t: [0, 0, 0], r: ID3.slice(), where: 'pile', lie: null, sup: [], stable: true, dirty: false, _w: null };
      const wgt = ty.rest.map(a => a * a), tot = wgt.reduce((a, b) => a + b, 0); // large faces hold a tumbling part far more often
      let u = rnd() * tot, f = ty.rest.findIndex(a => a > 0);
      for (let k = 0; k < wgt.length; k++) { if (wgt[k] <= 0) continue; f = k; u -= wgt[k]; if (u <= 0) break; }
      p.lie = { f, yaw: rnd() * Math.PI * 2 };
      const x = PILE.x + (rnd() + rnd() + rnd() - 1.5) * PILE.sx * 2, z = PILE.z + (rnd() + rnd() + rnd() - 1.5) * PILE.sz * 2;
      placeLie(p, x, z, -1e5);
      const [cx, cz] = clampToTable(prismOf(p));
      placeLie(p, cx, cz, -1e5);
      settle(p, parts.map(prismOf), []);
      parts.push(p); byId.set(p.id, p);
    });
    initialCount = parts.length;
  })();

  return {
    lineage: '02-pile-is-palette', seed,
    getState, apply, probe, invariants: () => invariants(false), exportLDraw, importLDraw,
    log: () => log.map(e => JSON.parse(JSON.stringify(e))),
    refused: () => refused.map(e => JSON.parse(JSON.stringify(e))),
    ports: part => types[part] ? types[part].ports.map(q => ({ ...q, p: q.p.slice(), n: q.n.slice() })) : null,
    raycast, propose, quarterOf, boxes, table: TABLE, pile: PILE, floor: FLOOR, handRadius: HAND_R,
    pose: id => { const p = byId.get(id); return p ? { t: p.t, r: p.r, where: p.where, part: p.part, color: p.color } : null; },
    ids: () => parts.map(p => p.id),
  };
}
export const math = { mm, mv, mT, yawM, ROT24 };
