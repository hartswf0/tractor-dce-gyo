// kernel.mjs: the material kernel of lineage 04-clutch-and-load.
// Pure: no DOM, no renderer. Every number comes from material.json, the part
// registry subset, or the rule table. A part is data: nothing here asks which part it is.

const E = 0.01; // overlap slack, LDU
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mv = (r, p) => [r[0] * p[0] + r[1] * p[1] + r[2] * p[2], r[3] * p[0] + r[4] * p[1] + r[5] * p[2], r[6] * p[0] + r[7] * p[1] + r[8] * p[2]];
const rnd = (x, q = 1e4) => { const v = Math.round(x * q) / q; return v === 0 ? 0 : v; };
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

function isRotation(r) {
  if (!Array.isArray(r) || r.length !== 9 || !r.every(Number.isFinite)) return false;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const d = r[3 * i] * r[3 * j] + r[3 * i + 1] * r[3 * j + 1] + r[3 * i + 2] * r[3 * j + 2];
    if (Math.abs(d - (i === j ? 1 : 0)) > 1e-4) return false;
  }
  return Math.abs(dot([r[0], r[1], r[2]], cross([r[3], r[4], r[5]], [r[6], r[7], r[8]])) - 1) < 1e-4;
}
const isAxisAligned = (r) => r.every((v) => Math.abs(v - Math.round(v)) < 1e-4);
const isVec = (t) => Array.isArray(t) && t.length === 3 && t.every(Number.isFinite);

function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createKernel({ material: M, registry, rules, seed = 1, sourceCheck = null }) {
  const pitch = M.pitch, studR = M.stud.radius, studH = M.stud.height, floor = M.floor;
  const gdir = M.gravity.dir, clutchF = M.clutch.force_N, kSpring = M.clutch.force_N / M.clutch.slip_ldu;
  const posTol = rules.positionTolerance, normTol = rules.normalTolerance;
  const floorUp = mul(gdir, -1);

  // ---- part types, derived from data by one rule for every part ----------------------
  const types = new Map();
  for (const [key, e] of Object.entries(registry.parts)) {
    const lo = e.b.slice(0, 3), hi = e.b.slice(3, 6), blo = lo.slice(), bhi = hi.slice(), ports = [];
    for (const [type, x, y, z, a] of e.ports) {
      if (type !== 0) continue; // tubes are recorded in the data but they are not sockets
      const n = registry.axes[a], p = [x, y, z];
      ports.push({ id: 's' + ports.length, type: 'stud', gender: 'male', p, n });
      // the body is the box with each studded face pulled back to the plane the studs stand on
      for (let k = 0; k < 3; k++) { if (n[k] < -0.5) blo[k] = Math.max(blo[k], p[k]); if (n[k] > 0.5) bhi[k] = Math.min(bhi[k], p[k]); }
    }
    // receptor lattice: one socket at the centre of every pitch cell of the local +Y face of the box
    const nx = Math.round((hi[0] - lo[0]) / pitch), nz = Math.round((hi[2] - lo[2]) / pitch);
    let k = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) ports.push({ id: 'r' + k++, type: 'stud', gender: 'female', p: [lo[0] + pitch * (i + 0.5), hi[1], lo[2] + pitch * (j + 0.5)], n: [0, 1, 0] });
    // mass: a shell of wall thickness w, open at the socket face, plus solid studs
    const d = sub(bhi, blo), w = M.wall, nStud = ports.filter((p) => p.gender === 'male').length;
    const shell = d[0] * d[1] * d[2] - Math.max(0, d[0] - 2 * w) * Math.max(0, d[1] - w) * Math.max(0, d[2] - 2 * w);
    const mass = (shell + nStud * Math.PI * studR * studR * studH) * Math.pow(M.ldu_mm, 3) / 1000 * M.density_g_per_cm3;
    types.set(key, { key, d: e.d, lo, hi, blo, bhi, ports, mass_g: mass, weight_N: mass / 1000 * M.gravity.g_m_per_s2, com: mul(add(blo, bhi), 0.5) });
  }
  const T = (P) => types.get(P.part);

  // ---- geometry ---------------------------------------------------------------------
  const wp = (P, p) => add(mv(P.r, p), P.t);
  function boxWorld(P, lo, hi) {
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let c = 0; c < 8; c++) {
      const q = wp(P, [c & 1 ? hi[0] : lo[0], c & 2 ? hi[1] : lo[1], c & 4 ? hi[2] : lo[2]]);
      for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], q[k]); mx[k] = Math.max(mx[k], q[k]); }
    }
    return { lo: mn, hi: mx };
  }
  const bodyBox = (P) => boxWorld(P, T(P).blo, T(P).bhi);
  const fullBox = (P) => boxWorld(P, T(P).lo, T(P).hi);
  const studBoxes = (P) => T(P).ports.filter((p) => p.gender === 'male').map((s) => {
    const lo = [], hi = [];
    for (let k = 0; k < 3; k++) { const a = Math.abs(s.n[k]) > 0.5 ? [s.p[k], s.p[k] + s.n[k] * studH] : [s.p[k] - studR, s.p[k] + studR]; lo[k] = Math.min(a[0], a[1]); hi[k] = Math.max(a[0], a[1]); }
    return { id: s.id, box: boxWorld(P, lo, hi) };
  });
  const hit = (a, b) => a.lo[0] < b.hi[0] - E && b.lo[0] < a.hi[0] - E && a.lo[1] < b.hi[1] - E && b.lo[1] < a.hi[1] - E && a.lo[2] < b.hi[2] - E && b.lo[2] < a.hi[2] - E;
  const near = (a, b) => a.lo[0] <= b.hi[0] + 1 && b.lo[0] <= a.hi[0] + 1 && a.lo[1] <= b.hi[1] + 1 && b.lo[1] <= a.hi[1] + 1 && a.lo[2] <= b.hi[2] + 1 && b.lo[2] <= a.hi[2] + 1;

  // ---- P3 ports, P4 clutch ------------------------------------------------------------
  const portsWorld = (P) => T(P).ports.map((q) => ({ id: q.id, type: q.type, gender: q.gender, p: wp(P, q.p), n: mv(P.r, q.n) }));
  function rule(a, b) { // the rule table is data; returns {rule, male, female} or null
    for (const r of rules.rules) {
      if (r.a.type === a.type && r.a.gender === a.gender && r.b.type === b.type && r.b.gender === b.gender) return { r, male: a, female: b };
      if (r.a.type === b.type && r.a.gender === b.gender && r.b.type === a.type && r.b.gender === a.gender) return { r, male: b, female: a };
    }
    return null;
  }
  const coincide = (a, b, r) => Math.abs(a.p[0] - b.p[0]) <= posTol && Math.abs(a.p[1] - b.p[1]) <= posTol && Math.abs(a.p[2] - b.p[2]) <= posTol && (r.normalRelation !== 'opposed' || dot(a.n, b.n) <= -normTol);
  function floorPort(q) { // the floor is a baseplate: a male stud at every lattice point
    const fx = (q.p[0] - floor.phase[0]) / pitch, fz = (q.p[2] - floor.phase[1]) / pitch;
    if (!floor.studded || Math.abs(q.p[1] - floor.y) > posTol || Math.abs(fx - Math.round(fx)) > posTol / pitch || Math.abs(fz - Math.round(fz)) > posTol / pitch) return null;
    const x = floor.phase[0] + pitch * Math.round(fx), z = floor.phase[1] + pitch * Math.round(fz);
    return { id: 's@' + x + ',' + z, type: 'stud', gender: 'male', p: [x, floor.y, z], n: floorUp };
  }
  function bondsOf(P, others) {
    const out = [], mine = portsWorld(P), box = fullBox(P);
    for (const q of mine) {
      const fp = floorPort(q), m = fp && rule(fp, q);
      if (m && m.male === fp && coincide(fp, q, m.r)) out.push({ a: 'floor', aPort: fp.id, b: P.id, bPort: q.id, joint: m.r.joint, p: fp.p.map((v) => rnd(v)), n: fp.n });
    }
    for (const Q of others) {
      if (Q.id === P.id || !near(box, fullBox(Q))) continue;
      const theirs = portsWorld(Q);
      for (const a of mine) for (const b of theirs) {
        const m = rule(a, b);
        if (!m || !coincide(a, b, m.r)) continue;
        const pm = m.male === a;
        out.push({ a: pm ? P.id : Q.id, aPort: m.male.id, b: pm ? Q.id : P.id, bPort: m.female.id, joint: m.r.joint, p: m.male.p.map((v) => rnd(v)), n: m.male.n.map((v) => rnd(v)) });
      }
    }
    return out;
  }
  const bkey = (b) => b.a + '.' + b.aPort + '>' + b.b + '.' + b.bPort;
  const pub = (b) => ({ a: b.a, aPort: b.aPort, b: b.b, bPort: b.bPort, joint: b.joint, p: b.p });

  // ---- P5 exclusion -------------------------------------------------------------------
  function clash(P, pb, others) { // P is (or would be) in the build; pb = its bonds. Returns what takes the volume, or null.
    const body = bodyBox(P), full = fullBox(P), studs = studBoxes(P);
    if (full.hi[1] > floor.y + E) return 'the floor';
    if (floor.studded && body.hi[1] > floor.y - studH + E) { // the body reaches the layer of floor studs
      const cnt = (lo, hi, ph) => Math.max(0, Math.ceil((hi - E - ph) / pitch) - Math.floor((lo + E - ph) / pitch) - 1);
      const covered = cnt(body.lo[0], body.hi[0], floor.phase[0]) * cnt(body.lo[2], body.hi[2], floor.phase[1]);
      if (covered !== pb.filter((b) => b.a === 'floor').length) return 'a floor stud that has no socket to enter';
    }
    if (floor.studded && studs.some((s) => s.box.hi[1] > floor.y - studH + E)) return 'the floor studs';
    for (const Q of others) {
      if (Q.id === P.id || Q.where === 'hand') continue;
      if (Q.where !== 'build') { if (hit(full, fullBox(Q))) return 'loose part ' + Q.id; continue; }
      const qb = bodyBox(Q);
      if (!near(full, fullBox(Q))) continue;
      if (hit(body, qb)) return 'part ' + Q.id;
      const qs = studBoxes(Q);
      for (const s of studs) {
        if (hit(s.box, qb) && !pb.some((b) => b.a === P.id && b.aPort === s.id && b.b === Q.id)) return 'part ' + Q.id + ' (a stud has no socket to enter)';
        if (qs.some((t) => hit(s.box, t.box))) return 'a stud of part ' + Q.id;
      }
      for (const s of qs) if (hit(s.box, body) && !pb.some((b) => b.a === Q.id && b.aPort === s.id && b.b === P.id)) return 'part ' + Q.id + ' (its stud has no socket to enter)';
    }
    return null;
  }
  function clashLoose(P, others) {
    const full = fullBox(P);
    if (full.hi[1] > floor.y + E) return 'the floor';
    for (const Q of others) if (Q.id !== P.id && Q.where !== 'hand' && hit(full, fullBox(Q))) return 'part ' + Q.id;
    return null;
  }

  // ---- P6 weight: the load model --------------------------------------------------------
  // Parts are rigid. Each clutch pair is four grip points on the stud rim; each grip point is
  // three equal linear springs (one along the stud axis, two across). Static equilibrium under
  // gravity is solved by direct stiffness. Demand of a pair = sum of the axial tensions of its
  // grip points. Capacity = clutch.force_N. Compression and shear have no limit.
  function perp(n) {
    const a = cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]), l = Math.hypot(a[0], a[1], a[2]), e1 = mul(a, 1 / l);
    return [e1, cross(n, e1)];
  }
  function solve(parts, bonds) {
    const n = parts.length, N = 6 * n, idx = new Map(parts.map((p, i) => [p.id, i]));
    const K = new Float64Array(N * N), f = new Float64Array(N), coms = parts.map((p) => wp(p, T(p).com)), springs = [];
    bonds.forEach((b, bi) => {
      const ia = idx.has(b.a) ? idx.get(b.a) : -1, ib = idx.get(b.b), [e1, e2] = perp(b.n);
      for (const g of [mul(e1, studR), mul(e1, -studR), mul(e2, studR), mul(e2, -studR)]) {
        const q = add(b.p, g);
        for (const d of [b.n, e1, e2]) {
          const jb = d.concat(cross(sub(q, coms[ib]), d)), ja = ia < 0 ? null : d.concat(cross(sub(q, coms[ia]), d)).map((v) => -v);
          const terms = [[ib, jb]].concat(ia < 0 ? [] : [[ia, ja]]);
          for (const [pi, jp] of terms) for (const [qi, jq] of terms) for (let u = 0; u < 6; u++) for (let v = 0; v < 6; v++) K[(6 * pi + u) * N + 6 * qi + v] += kSpring * jp[u] * jq[v];
          springs.push({ ia, ib, ja, jb, bi, axial: d === b.n });
        }
      }
    });
    parts.forEach((p, i) => { for (let k = 0; k < 3; k++) f[6 * i + k] = T(p).weight_N * gdir[k]; });
    for (let i = 0; i < N; i++) K[i * N + i] += kSpring * 1e-9;
    // Gaussian elimination with partial pivoting
    const x = f.slice();
    for (let c = 0; c < N; c++) {
      let piv = c;
      for (let r = c + 1; r < N; r++) if (Math.abs(K[r * N + c]) > Math.abs(K[piv * N + c])) piv = r;
      if (piv !== c) { for (let k = c; k < N; k++) { const t = K[c * N + k]; K[c * N + k] = K[piv * N + k]; K[piv * N + k] = t; } const t = x[c]; x[c] = x[piv]; x[piv] = t; }
      const d = K[c * N + c];
      for (let r = c + 1; r < N; r++) { const m = K[r * N + c] / d; if (m === 0) continue; for (let k = c; k < N; k++) K[r * N + k] -= m * K[c * N + k]; x[r] -= m * x[c]; }
    }
    for (let c = N - 1; c >= 0; c--) { let s = x[c]; for (let k = c + 1; k < N; k++) s -= K[c * N + k] * x[k]; x[c] = s / K[c * N + c]; }
    const demand = new Array(bonds.length).fill(0), net = new Array(bonds.length).fill(0);
    for (const s of springs) {
      if (!s.axial) continue;
      let e = 0;
      for (let u = 0; u < 6; u++) e += s.jb[u] * x[6 * s.ib + u] + (s.ja ? s.ja[u] * x[6 * s.ia + u] : 0);
      net[s.bi] += kSpring * e; if (e > 0) demand[s.bi] += kSpring * e;
    }
    const defl = {};
    parts.forEach((p, i) => { defl[p.id] = { u: [x[6 * i], x[6 * i + 1], x[6 * i + 2]], w: [x[6 * i + 3], x[6 * i + 4], x[6 * i + 5]], c: coms[i] }; });
    return { demand, net, defl };
  }
  function grounded(parts, bonds) {
    const g = new Set(['floor']);
    for (let grew = true; grew;) { grew = false; for (const b of bonds) { const ia = g.has(b.a), ib = g.has(b.b); if (ia !== ib) { g.add(ia ? b.b : b.a); grew = true; } } }
    return g;
  }
  function evaluate(partsIn, bondsIn) { // pure function of the build: what holds, what lets go, what falls
    let parts = partsIn.slice(), bonds = bondsIn.slice(), sol = { demand: [], net: [], defl: {} };
    const events = [], fallen = [], slipped = [];
    let before = null;
    for (let guard = 0; guard < 100000; guard++) {
      const g = grounded(parts, bonds), un = parts.filter((p) => !g.has(p.id));
      if (un.length) {
        const cause = slipped.length ? 'P6: no bond path to the floor after a bond let go' : 'P6: no bond path to the floor (its support was removed)';
        for (const p of un) { events.push({ op: 'fall', id: p.id, cause }); fallen.push(p.id); }
        parts = parts.filter((p) => g.has(p.id)); bonds = bonds.filter((b) => g.has(b.a) && g.has(b.b));
        continue;
      }
      sol = parts.length ? solve(parts, bonds) : { demand: [], net: [], defl: {} };
      let worst = -1, wr = 1 + 1e-9;
      sol.demand.forEach((d, i) => { if (d / clutchF > wr) { wr = d / clutchF; worst = i; } });
      if (worst < 0) break;
      if (!before) before = { defl: sol.defl, loads: bonds.map((b, i) => Object.assign(pub(b), { demand: rnd(sol.demand[i]), capacity: clutchF, ratio: rnd(sol.demand[i] / clutchF), net: rnd(sol.net[i]), unit: 'N' })) };
      const b = bonds[worst], d = rnd(sol.demand[worst]);
      events.push({ op: 'letgo', bond: pub(b), demand: d, capacity: clutchF, cause: 'P4: clutch exceeded, demand ' + d.toFixed(3) + ' N > capacity ' + clutchF.toFixed(3) + ' N (P6 weight and leverage)' });
      slipped.push(Object.assign({}, b, { demand: d }));
      bonds.splice(worst, 1);
    }
    const standing = new Set(parts.map((p) => p.id).concat('floor'));
    const loads = bonds.map((b, i) => Object.assign(pub(b), { demand: rnd(sol.demand[i]), capacity: clutchF, ratio: rnd(sol.demand[i] / clutchF), net: rnd(sol.net[i]), unit: 'N' }));
    for (const s of slipped) if (standing.has(s.a) && standing.has(s.b)) loads.push(Object.assign(pub(s), { demand: s.demand, capacity: clutchF, ratio: rnd(s.demand / clutchF), net: s.demand, unit: 'N', slipped: true }));
    return { events, fallen, loads, defl: sol.defl, before };
  }

  // ---- state --------------------------------------------------------------------------
  const parts = new Map();
  let bonds = [], rev = 0, cache = null, slipKeys = '', lastBefore = null;
  const logEntries = [], refusals = [], listeners = [];
  const all = () => [...parts.values()];
  const build = () => all().filter((p) => p.where === 'build');

  function rest(P, hint) { // P6: a loose part comes to rest on the floor (on the stud tips), in the nearest free place
    const rel = boxWorld({ part: P.part, r: P.r, t: [0, 0, 0] }, T(P).lo, T(P).hi), others = all();
    const y = floor.y - (floor.studded ? studH : 0) - rel.hi[1];
    for (let ring = 0; ring < 80; ring++) {
      for (let i = -ring; i <= ring; i++) for (let j = -ring; j <= ring; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
        const c = { id: P.id, part: P.part, r: P.r, t: [rnd(hint[0] + i * pitch), rnd(y), rnd(hint[2] + j * pitch)], where: 'pile' };
        if (!clashLoose(c, others)) return c.t;
      }
    }
    return [hint[0], y, hint[2]];
  }

  { // the starter pile: deterministic for a seed; every part lies loose in the same space as the build
    const rand = mulberry(seed), z = M.pile.zone, jit = M.pile.yaw_jitter_deg * Math.PI / 180;
    let n = 0;
    for (const [part, count, color] of M.pile.parts) for (let i = 0; i < count; i++) {
      const P = { id: 'n' + ++n, part, color, t: [0, 0, 0], r: ID.slice(), where: 'pile' };
      parts.set(P.id, P);
      const rel0 = T(P).hi[1];
      for (let tries = 0, placed = false; !placed; tries++) {
        const yaw = Math.floor(rand() * 4) * Math.PI / 2 + (rand() * 2 - 1) * jit, c = Math.cos(yaw), s = Math.sin(yaw);
        P.r = [c, 0, s, 0, 1, 0, -s, 0, c].map((v) => rnd(v, 1e6));
        P.t = [rnd(z[0] + rand() * (z[2] - z[0])), floor.y - (floor.studded ? studH : 0) - rel0, rnd(z[1] + rand() * (z[3] - z[1]))];
        const fb = fullBox(P);
        placed = fb.lo[0] >= z[0] && fb.hi[0] <= z[2] && fb.lo[2] >= z[1] && fb.hi[2] <= z[3] && !clashLoose(P, all());
        if (!placed && tries > 4000) { P.t = rest(P, P.t); placed = true; }
      }
    }
  }
  const total = parts.size;

  // ---- invariants ---------------------------------------------------------------------
  function recomputeBonds(list) {
    const seen = new Map();
    for (const P of list) for (const b of bondsOf(P, list)) seen.set(bkey(b), b);
    return [...seen.values()];
  }
  function i1() {
    const bad = [], everyone = all();
    for (const P of everyone) {
      if (P.where === 'hand') continue;
      const c = P.where === 'build' ? clash(P, bonds.filter((b) => b.a === P.id || b.b === P.id), everyone) : clashLoose(P, everyone);
      if (c) bad.push(P.id + ' in ' + c);
    }
    return { id: 'I1', ok: !bad.length, detail: bad.length ? bad.join('; ') : 'no overlap among ' + (total - all().filter((p) => p.where === 'hand').length) + ' placed parts (body boxes and studs; a stud inside a bonded socket is the exception)' };
  }
  function i2() {
    const byId = new Map(build().map((p) => [p.id, new Map(portsWorld(p).map((q) => [q.id, q]))])), bad = [];
    for (const b of bonds) {
      const B = byId.get(b.b) && byId.get(b.b).get(b.bPort);
      const A = b.a === 'floor' ? (B && floorPort(B)) : byId.get(b.a) && byId.get(b.a).get(b.aPort);
      const m = A && B && rule(A, B);
      if (!m || m.male !== A || A.id !== b.aPort || !coincide(A, B, m.r)) bad.push(bkey(b));
    }
    const want = new Set(recomputeBonds(build()).map(bkey)), have = new Set(bonds.map(bkey));
    const diff = [...want].filter((k) => !have.has(k)).concat([...have].filter((k) => !want.has(k)));
    return { id: 'I2', ok: !bad.length && !diff.length, detail: bad.length || diff.length ? 'invalid: ' + bad.join(' ') + ' unrecorded or stale: ' + diff.join(' ') : bonds.length + ' bonds, each compatible by the rule table and coincident within ' + posTol + ' LDU; recorded set equals the set recomputed from poses' };
  }
  function i3() {
    const g = grounded(build(), bonds), bad = build().filter((p) => !g.has(p.id)).map((p) => p.id);
    return { id: 'I3', ok: !bad.length, detail: bad.length ? 'floating: ' + bad.join(' ') : build().length + ' build parts, each with a bond path to the floor' };
  }
  function i4() {
    const c = { pile: 0, hand: 0, build: 0 };
    for (const p of parts.values()) c[p.where]++;
    return { id: 'I4', ok: parts.size === total && c.pile + c.hand + c.build === total, detail: 'pile ' + c.pile + ' + hand ' + c.hand + ' + build ' + c.build + ' = ' + (c.pile + c.hand + c.build) + ' of ' + total };
  }
  const i5 = () => Object.assign({ id: 'I5' }, sourceCheck ? sourceCheck() : { ok: true, detail: 'no source check supplied to this kernel instance' });
  const pkey = (p) => [p.part, p.color].concat(p.t.map((v) => rnd(v, 1e3)), p.r.map((v) => rnd(v, 1e3))).join(' ');
  function graphKeys(list, bl) {
    const k = new Map(list.map((p) => [p.id, pkey(p)]));
    return { parts: list.map(pkey).sort(), bonds: bl.map((b) => (k.get(b.a) || b.a) + ' ' + b.aPort + ' > ' + k.get(b.b) + ' ' + b.bPort).sort() };
  }
  function i6() {
    const back = importLDraw(exportLDraw(false)), a = graphKeys(build(), bonds), b = graphKeys(back.parts, back.bonds);
    const ok = JSON.stringify(a) === JSON.stringify(b);
    return { id: 'I6', ok, detail: ok ? 'export then import: ' + a.parts.length + ' parts, ' + a.bonds.length + ' bonds, identical poses and bond graph' : 'export then import differs: ' + a.parts.length + '/' + b.parts.length + ' parts, ' + a.bonds.length + '/' + b.bonds.length + ' bonds' };
  }
  function i7() {
    const bad = refusals.filter((r) => !r.refusedBy || !r.reason).length;
    return { id: 'I7', ok: !bad, detail: refusals.length + ' refused operations this session; ' + bad + ' without a property (every refusal leaves through one function that requires it)' };
  }
  function invariants() {
    const results = [i1(), i2(), i3(), i4(), i5(), i6(), i7()];
    return { ok: results.every((r) => r.ok), rev, results };
  }

  // ---- export, import -------------------------------------------------------------------
  const fmt = (v) => String(rnd(v, 1e5));
  function exportLDraw(withReport = true) {
    const out = ['0 Lego Morph lineage 04-clutch-and-load', '0 Name: legomorph-04.ldr', '0 !LEGOMORPH rev ' + rev + ' build ' + build().length + ' of ' + total + ' parts'];
    if (withReport) {
      out.push('0 !LEGOMORPH invariants ' + invariants().results.map((r) => r.id + ':' + (r.ok ? 'ok' : 'FAIL')).join(' '));
      out.push('0 !LEGOMORPH log ' + JSON.stringify(logEntries));
    }
    for (const p of build()) out.push('1 ' + p.color + ' ' + p.t.map(fmt).join(' ') + ' ' + p.r.map(fmt).join(' ') + ' ' + p.part + '.dat');
    return out.join('\n') + '\n';
  }
  function importLDraw(text) { // pure: reads line type 1, derives the bond graph from poses alone; does not touch the session
    const list = [];
    for (const line of String(text).split(/\r?\n/)) {
      const t = line.trim().split(/\s+/);
      if (t[0] !== '1' || t.length < 15) continue;
      const part = t.slice(14).join(' ').replace(/\.dat$/i, '');
      if (!types.has(part)) continue;
      list.push({ id: 'i' + (list.length + 1), part, color: Number(t[1]), t: t.slice(2, 5).map(Number), r: t.slice(5, 14).map(Number), where: 'build' });
    }
    return { parts: list, bonds: recomputeBonds(list).map(pub) };
  }

  // ---- verbs --------------------------------------------------------------------------
  function refuse(op, refusedBy, reason) {
    const res = { ok: false, reason: refusedBy + ': ' + reason, refusedBy };
    refusals.push({ rev, op, reason: res.reason, refusedBy });
    return res;
  }
  const partAbove = (P) => bonds.some((b) => (b.a === P.id && dot(b.n, gdir) < 0) || (b.b === P.id && dot(b.n, gdir) > 0));
  function checkPress(op, P) {
    if (!isVec(op.t)) return ['P2', 'a pose needs a position t:[x,y,z]'];
    if (!isRotation(op.r)) return ['P1', 'rigid: r is not a rotation (no scale, no mirror, no shear)'];
    if (!isAxisAligned(op.r)) return ['P2', 'quantized pose: a bonded part takes one of 24 axis-aligned orientations'];
    const cand = { id: P.id, part: P.part, color: P.color, t: op.t.map((v) => rnd(v)), r: op.r.map(Math.round), where: 'build' };
    const nb = bondsOf(cand, build()), c = clash(cand, nb, all());
    if (c) return ['P5', 'volume taken by ' + c];
    if (!nb.length) return ['P4', 'no ports coincide, so nothing would hold the part (P6). Floor studs stand at x=' + floor.phase[0] + '+' + pitch + 'i, z=' + floor.phase[1] + '+' + pitch + 'j, y=' + floor.y];
    return [null, null, cand, nb];
  }
  const verbs = {
    pick(op, P) {
      if (P.where === 'hand') return ['P8', 'the part is already in the hand'];
      if (P.where === 'build' && partAbove(P)) return ['P4', 'clutch: a part is bonded above this one; pull breaks its bonds'];
      const was = P.where;
      bonds = bonds.filter((b) => b.a !== P.id && b.b !== P.id); P.where = 'hand';
      return [null, null, { settle: was === 'build' }];
    },
    pull(op, P) {
      if (P.where !== 'build') return ['P4', 'the part has no bond to break (it is in the ' + P.where + ')'];
      bonds = bonds.filter((b) => b.a !== P.id && b.b !== P.id); P.where = 'hand';
      return [null, null, { settle: true }];
    },
    turn(op, P) {
      if (P.where !== 'hand') return ['P4', 'the part is not in the hand (it is in the ' + P.where + '); pick or pull it first'];
      if (!isRotation(op.r)) return ['P1', 'rigid: r is not a rotation (no scale, no mirror, no shear)'];
      P.r = op.r.map((v) => rnd(v, 1e6));
      return [null, null, {}];
    },
    press(op, P) {
      if (P.where !== 'hand') return ['P8', 'the part is not in the hand (it is in the ' + P.where + ')'];
      const [by, why, cand, nb] = checkPress(op, P);
      if (by) return [by, why];
      P.t = cand.t; P.r = cand.r; P.where = 'build'; bonds = bonds.concat(nb);
      return [null, null, { settle: true, reply: { bonds: nb.map(pub) } }];
    },
    drop(op, P) {
      if (P.where !== 'hand') return ['P8', 'the part is not in the hand (it is in the ' + P.where + ')'];
      if (op.t !== undefined && !isVec(op.t)) return ['P2', 'a pose needs a position t:[x,y,z]'];
      P.where = 'pile'; P.t = rest(P, op.t || P.t);
      return [null, null, { reply: { t: P.t.slice() } }];
    },
  };
  function settle() { // the material answers: overloaded bonds let go, unsupported parts fall to the pile
    const res = evaluate(build(), bonds), keys = res.loads.filter((l) => l.slipped).map(bkey).join('|');
    const fell = res.fallen.map((id) => parts.get(id)).sort((a, b) => fullBox(b).hi[1] - fullBox(a).hi[1]);
    for (const P of fell) { bonds = bonds.filter((b) => b.a !== P.id && b.b !== P.id); P.where = 'hand'; }
    for (const P of fell) { P.where = 'pile'; P.t = rest(P, P.t); }
    for (const ev of res.events) if (ev.op === 'fall') { ev.t = parts.get(ev.id).t.slice(); ev.r = parts.get(ev.id).r.slice(); }
    const events = res.fallen.length || keys !== slipKeys ? res.events : [];
    slipKeys = keys; cache = res; lastBefore = events.length ? res.before : null;
    return events;
  }
  const snapshot = () => ({ parts: all().map((p) => ({ ...p, t: p.t.slice(), r: p.r.slice() })), bonds: bonds.slice(), rev, n: logEntries.length, slipKeys });
  function apply(op) {
    const verb = op && Object.prototype.hasOwnProperty.call(verbs, op.op) ? verbs[op.op] : null;
    if (!verb) return refuse(op, 'P1', 'the material has no such verb; it has pick, turn, press, pull, drop');
    const P = parts.get(op.id);
    if (!P) return refuse(op, 'P8', 'conserved: there is no part with this id, and parts are not created');
    const snap = snapshot(), [by, why, done] = verb(op, P);
    if (by) return refuse(op, by, why);
    rev++;
    const events = done.settle ? settle() : [];
    const entry = { rev, op: op.op, id: op.id };
    if (op.op === 'press') { entry.t = op.t.map((v) => rnd(v)); entry.r = op.r.map(Math.round); }
    if (op.op === 'turn') entry.r = P.r.slice();
    if (op.op === 'drop' && op.t) entry.t = op.t.slice();
    logEntries.push(entry);
    for (const ev of events) logEntries.push(Object.assign({ rev, material: true }, ev));
    const failed = [i1(), i2(), i3(), i4()].find((r) => !r.ok);
    if (failed) { // circuit breaker: return to the last revision that passed
      parts.clear(); for (const p of snap.parts) parts.set(p.id, p);
      bonds = snap.bonds; rev = snap.rev; logEntries.length = snap.n; slipKeys = snap.slipKeys; cache = null;
      return refuse(op, failed.id, 'circuit breaker: ' + failed.detail + '; state returned to rev ' + rev);
    }
    const res = Object.assign({ ok: true, rev }, done.reply || {});
    if (events.length) res.events = events;
    for (const fn of listeners) fn({ op, result: res, events, before: done.settle ? lastBefore : null });
    return res;
  }
  const loadState = () => cache || (cache = evaluate(build(), bonds));

  return {
    apply, invariants, exportLDraw, importLDraw, types, material: M,
    getState: () => ({ units: 'LDU', rev, floor: { y: floor.y, studded: floor.studded, pitch, phase: floor.phase.slice() }, parts: all().map((p) => ({ id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: p.where })), bonds: bonds.map(pub) }),
    log: () => JSON.parse(JSON.stringify(logEntries)),
    refusals: () => JSON.parse(JSON.stringify(refusals)),
    loads: () => loadState().loads.map((l) => ({ ...l })),
    deflection: () => loadState().defl,
    ports: (id) => (parts.has(id) ? portsWorld(parts.get(id)) : null),
    mass: (id) => (parts.has(id) ? { mass_g: rnd(T(parts.get(id)).mass_g), weight_N: rnd(T(parts.get(id)).weight_N, 1e6) } : null),
    check(op) { const P = parts.get(op.id); if (!P) return { ok: false, refusedBy: 'P8', reason: 'P8: no such part' }; const [by, why, , nb] = checkPress(op, P); return by ? { ok: false, refusedBy: by, reason: by + ': ' + why } : { ok: true, bonds: nb.map(pub) }; },
    box: (id, r) => { const P = parts.get(id); return P ? { body: bodyBox(r ? { ...P, r } : P), full: fullBox(r ? { ...P, r } : P) } : null; },
    subscribe: (fn) => listeners.push(fn),
  };
}
