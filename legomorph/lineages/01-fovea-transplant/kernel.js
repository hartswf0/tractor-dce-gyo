// Lego Morph · lineage 01-fovea-transplant · material kernel.
// Pure functions over data rows. No DOM, no renderer, no clock.
// The kernel never asks which part it holds. A part is a row: box `b`, footprint `s`, ports.
// To add a part is to add a row. Invariant I5 scans this file for any part id, name or family word.

const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const mmul = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return o; };
const transpose = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const det = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
const fmt = (n) => (Math.abs(n) < 1e-9 ? "0" : String(Number(n.toFixed(6))));
export const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

// The 24 axis-aligned orientations (P2), row-major.
export const ORIENTATIONS = (() => {
  const axes = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], out = [];
  for (const x of axes) for (const y of axes) {
    if (dot(x, y) !== 0) continue;
    const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    out.push([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]].map((v) => v + 0));
  }
  return out;
})();

// Verbs that clay had and this material forbids, with the property that forbids each.
const FORBIDDEN = {
  blend: "P1", melt: "P1", taper: "P1", stretch: "P1", resize: "P1", scale: "P1", cut: "P1", bend: "P1", round: "P1", seam: "P1",
  mirror: "P8", copy: "P8", spawn: "P8", create: "P8", add: "P8", delete: "P8", remove: "P8", destroy: "P8", glue: "P7", weld: "P7"
};
const OVERLAP = 0.01;      // LDU of interpenetration that counts as "same volume"
const CONTACT = 0.5;       // LDU of gap that still counts as touching (used only to word a refusal)

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rotationFault(r) {
  if (!Array.isArray(r) || r.length !== 9 || !r.every(Number.isFinite)) return "r is not nine finite numbers";
  const rrT = mmul(r, transpose(r));
  for (let i = 0; i < 9; i++) if (Math.abs(rrT[i] - IDENTITY[i]) > 1e-4) return "r scales or shears the part";
  if (det(r) < 0) return "r mirrors the part";
  return null;
}
function snapOrientation(r) {
  for (const o of ORIENTATIONS) { let ok = true; for (let i = 0; i < 9; i++) if (Math.abs(o[i] - r[i]) > 1e-6) { ok = false; break; } if (ok) return o; }
  return null;
}
export function nearestOrientation(r) {
  let best = ORIENTATIONS[0], score = -9;
  for (const o of ORIENTATIONS) { let s = 0; for (let i = 0; i < 9; i++) s += o[i] * r[i]; if (s > score) { score = s; best = o; } }
  return best;
}

export function createKernel(data, opts = {}) {
  const M = data.material;
  const rules = opts.rules || data.rules;
  const posTol = rules.positionTolerance ?? 0.01, nTol = rules.normalTolerance ?? 0.999;
  const floor = { y: M.floor.y, studded: !!M.floor.studded };
  const up = M.up, L = M.layout;
  const seed = Number.isFinite(opts.seed) ? opts.seed : 1;
  const lineage = opts.lineage || "01-fovea-transplant";

  // ---------------------------------------------------------------- rule table (P4) as data
  const ruleCache = new Map();
  function compat(a, b) {
    const key = a.type + ":" + a.gender + "|" + b.type + ":" + b.gender;
    if (ruleCache.has(key)) return ruleCache.get(key);
    const hit = rules.rules.find((r) =>
      (r.a.type === a.type && r.a.gender === a.gender && r.b.type === b.type && r.b.gender === b.gender) ||
      (r.a.type === b.type && r.a.gender === b.gender && r.b.type === a.type && r.b.gender === a.gender)) || null;
    ruleCache.set(key, hit);
    return hit;
  }
  function normalsAgree(rule, na, nb) {
    const d = dot(na, nb), rel = rule.normalRelation || "opposed";
    return rel === "same" ? d >= nTol : rel === "insert" ? Math.abs(d) >= nTol : d <= -nTol;
  }

  // ---------------------------------------------------------------- part rows -> ports and solids
  const types = new Map();
  for (const [key, row] of Object.entries(data.parts)) types.set(key, compileRow(row));

  function compileRow(row) {
    const b = row.b, ports = [], counts = {};
    const name = (k) => { const s = k.type + ":" + k.gender; counts[s] = counts[s] || 0; return s + ":" + counts[s]++; };
    for (const r of row.ports) {
      const k = M.portKinds[r[0]];
      ports.push({ id: name(k), type: k.type, gender: k.gender, p: [r[1], r[2], r[3]], n: M.axes[r[4]].slice(), protrude: k.protrude || 0, radius: k.radius || 0, src: "registry" });
    }
    // Receptor lattice. The registry tubes are not sockets, so the lattice is derived:
    // s[0] x s[1] points at the pitch, centred on the box, on the box face along the receptor axis.
    const R = M.receptor, ax = M.axes[R.axis], a = ax.findIndex((v) => v !== 0), o = [0, 1, 2].filter((i) => i !== a);
    const face = ax[a] > 0 ? b[a + 3] : b[a];
    for (let i = 0; i < row.s[0]; i++) for (let j = 0; j < row.s[1]; j++) {
      const p = [0, 0, 0];
      p[a] = face;
      p[o[0]] = (b[o[0]] + b[o[0] + 3]) / 2 + (i - (row.s[0] - 1) / 2) * M.pitch;
      p[o[1]] = (b[o[1]] + b[o[1] + 3]) / 2 + (j - (row.s[1] - 1) / 2) * M.pitch;
      ports.push({ id: name(R), type: R.type, gender: R.gender, p, n: ax.slice(), protrude: 0, radius: 0, src: "derived" });
    }
    // Solids. Body: the box pulled back to the base plane of each protruding port. Nub: one small box per protrusion.
    const lo = [b[0], b[1], b[2]], hi = [b[3], b[4], b[5]];
    for (const q of ports) if (q.protrude > 0) {
      const k = q.n.findIndex((v) => v !== 0);
      if (q.n[k] > 0) hi[k] = Math.min(hi[k], q.p[k]); else lo[k] = Math.max(lo[k], q.p[k]);
    }
    const nubs = [];
    ports.forEach((q, idx) => {
      if (!(q.protrude > 0)) return;
      const c = add(q.p, q.n.map((v) => v * q.protrude / 2)), h = q.n.map((v) => (v !== 0 ? q.protrude / 2 : q.radius));
      nubs.push({ port: idx, lo: sub(c, h), hi: add(c, h) });
    });
    return { ports, body: { lo, hi }, nubs, box: { lo: [b[0], b[1], b[2]], hi: [b[3], b[4], b[5]] } };
  }

  const xbox = (box, t, r) => {
    const a = add(t, mv(r, box.lo)), b = add(t, mv(r, box.hi));
    return { lo: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], hi: [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])] };
  };
  const depth = (A, B) => Math.min(Math.min(A.hi[0], B.hi[0]) - Math.max(A.lo[0], B.lo[0]), Math.min(A.hi[1], B.hi[1]) - Math.max(A.lo[1], B.lo[1]), Math.min(A.hi[2], B.hi[2]) - Math.max(A.lo[2], B.lo[2]));
  const grow = (A, m) => ({ lo: A.lo.map((v) => v - m), hi: A.hi.map((v) => v + m) });

  // World form of a row at a pose. Poses in the world are always one of the 24 orientations.
  function pose(key, t, r) {
    const T = types.get(key);
    return {
      body: xbox(T.body, t, r), all: xbox(T.box, t, r),
      nubs: T.nubs.map((n) => ({ port: n.port, ...xbox(n, t, r) })),
      ports: T.ports.map((q) => ({ id: q.id, type: q.type, gender: q.gender, wp: add(t, mv(r, q.p)), wn: mv(r, q.n) }))
    };
  }
  const world = (inst) => (inst._w || (inst._w = pose(inst.part, inst.t, inst.r)));
  const setPose = (inst, t, r) => { inst.t = t.slice(); inst.r = r.slice(); inst._w = null; };

  // Every compatible, coincident port pair between two world forms (P4). Male side first.
  function bondsBetween(idA, WA, idB, WB) {
    const out = [];
    if (depth(grow(WA.all, 1), grow(WB.all, 1)) < 0) return out;
    for (const pa of WA.ports) for (const pb of WB.ports) {
      const rule = compat(pa, pb);
      if (!rule) continue;
      if (len(sub(pa.wp, pb.wp)) > posTol || !normalsAgree(rule, pa.wn, pb.wn)) continue;
      const maleFirst = pa.gender === "male";
      out.push({ a: maleFirst ? idA : idB, aPort: maleFirst ? pa.id : pb.id, b: maleFirst ? idB : idA, bPort: maleFirst ? pb.id : pa.id, joint: rule.joint, at: pa.wp.map((v) => Number(v.toFixed(4))) });
    }
    return out;
  }
  const bondKey = (b) => b.a + "|" + b.aPort + "|" + b.b + "|" + b.bPort;

  // Exclusion between two world forms (P5 / I1). `bonds` lists the declared sockets between them.
  function collide(idA, WA, idB, WB, bonds) {
    if (depth(WA.all, WB.all) <= OVERLAP) return null;
    if (depth(WA.body, WB.body) > OVERLAP) return { kind: "body", with: idB };
    const seated = (id, portId) => bonds.some((b) => (b.a === id && b.aPort === portId) || (b.b === id && b.bPort === portId));
    for (const n of WA.nubs) {
      if (depth(n, WB.body) > OVERLAP && !seated(idA, WA.ports[n.port].id)) return { kind: "nub", with: idB, nubOf: idA };
      for (const m of WB.nubs) if (depth(n, m) > OVERLAP) return { kind: "body", with: idB };
    }
    for (const n of WB.nubs) if (depth(n, WA.body) > OVERLAP && !seated(idB, WB.ports[n.port].id)) return { kind: "nub", with: idB, nubOf: idB };
    return null;
  }

  // ---------------------------------------------------------------- state
  let parts = [], bonds = [], rev = 0;
  const byId = new Map();
  const log = [], refusals = [];
  const breaker = { tripped: false, at: null, refusedBy: null, reason: null };
  const inWorld = () => parts.filter((p) => p.where !== "hand");
  const grounded = (W) => Math.abs(W.all.hi[1] - floor.y) <= posTol * 2;

  function clearAt(key, t, r, selfId, margin) {
    const W = pose(key, t, r), G = grow(W.all, margin);
    if (W.all.hi[1] > floor.y + posTol) return false;
    for (const o of parts) { if (o.id === selfId || o.where === "hand") continue; if (depth(G, world(o).all) > 0) return false; }
    return true;
  }
  function onFloor(key, x, z, r) {
    const W = pose(key, [x, 0, z], r);
    return [x, floor.y - W.all.hi[1], z];
  }
  // A free place in the pile for a part that is let go. Deterministic: home first, then rings outward.
  function findSlot(inst) {
    const r = snapOrientation(inst.r) || nearestOrientation(inst.r);
    if (inst.home && clearAt(inst.part, inst.home.t, inst.home.r, inst.id, L.margin)) return { t: inst.home.t.slice(), r: inst.home.r.slice() };
    const a0 = inst.home ? Math.atan2(inst.home.t[2], inst.home.t[0]) : 0;
    for (let rad = L.r0; rad < L.r1 + 2000; rad += 30) {
      const steps = Math.ceil((2 * Math.PI * rad) / 40);
      for (let k = 0; k < steps; k++) {
        const ang = a0 + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2 * Math.PI) / steps;
        const x = Math.round((rad * Math.cos(ang)) / L.grid) * L.grid, z = Math.round((rad * Math.sin(ang)) / L.grid) * L.grid;
        const t = onFloor(inst.part, x, z, r);
        if (clearAt(inst.part, t, r, inst.id, L.margin)) return { t, r: r.slice() };
      }
    }
    return { t: onFloor(inst.part, L.r1 + 3000, 0, r), r: r.slice() };
  }

  // The starter pile: tumbled on the floor in a ring around the stage. Same seed, same pile.
  (function tumble() {
    const rand = mulberry32(seed * 7919 + 13);
    const list = [];
    for (const [key, n] of data.pile) for (let i = 0; i < n; i++) list.push(key);
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    const colours = Object.keys(data.colours).map(Number).sort((a, b) => a - b);
    const upright = ORIENTATIONS.filter((o) => dot(mv(o, up), up) > 0.5);
    list.forEach((key, i) => {
      const inst = { id: "b" + String(i + 1).padStart(2, "0"), part: key, color: colours[Math.floor(rand() * colours.length)], t: [0, 0, 0], r: IDENTITY.slice(), where: "pile" };
      let placed = false;
      for (let k = 0; k < 400 && !placed; k++) {
        const r = rand() < 0.72 ? upright[Math.floor(rand() * upright.length)] : ORIENTATIONS[Math.floor(rand() * ORIENTATIONS.length)];
        const ang = (2 * Math.PI * (i + 0.8 * (rand() - 0.5))) / list.length;
        const rad = L.r0 + rand() * (L.r1 - L.r0) + k;
        const x = Math.round((rad * Math.cos(ang)) / L.grid) * L.grid, z = Math.round((rad * Math.sin(ang)) / L.grid) * L.grid;
        const t = onFloor(key, x, z, r);
        if (clearAt(key, t, r, inst.id, L.margin)) { setPose(inst, t, r); placed = true; }
      }
      inst.home = { t: inst.t.slice(), r: inst.r.slice() };
      parts.push(inst); byId.set(inst.id, inst);
    });
  })();
  const census = parts.map((p) => p.id + "=" + p.part).sort().join(",");

  // ---------------------------------------------------------------- support (P6 / I3)
  function unsupported(skipId, bondList) {
    const adj = new Map();
    for (const b of bondList) { (adj.get(b.a) || adj.set(b.a, []).get(b.a)).push(b.b); (adj.get(b.b) || adj.set(b.b, []).get(b.b)).push(b.a); }
    const seen = new Set(), queue = [];
    for (const p of parts) if (p.where !== "hand" && p.id !== skipId && grounded(world(p))) { seen.add(p.id); queue.push(p.id); }
    while (queue.length) for (const n of adj.get(queue.pop()) || []) if (!seen.has(n) && n !== skipId) { seen.add(n); queue.push(n); }
    return parts.filter((p) => p.where === "build" && p.id !== skipId && !seen.has(p.id)).map((p) => p.id).sort();
  }

  // ---------------------------------------------------------------- operations
  const no = (refusedBy, reason, extra) => ({ ok: false, reason: refusedBy + ": " + reason, refusedBy, ...(extra || {}) });
  const held = (inst, verb) => inst.where === "pile"
    ? no("P6", "weight holds " + inst.id + " in the pile; pick it before you " + verb + " it")
    : no("P4", "clutch holds " + inst.id + " in the build; pull it before you " + verb + " it");

  function planDetach(inst, verb) {
    const rest = bonds.filter((b) => b.a !== inst.id && b.b !== inst.id);
    const fell = inst.where === "build" ? unsupported(inst.id, rest) : [];
    return {
      ok: true, reply: { fell, broke: bonds.length - rest.length },
      commit() {
        bonds = rest.filter((b) => !fell.includes(b.a) && !fell.includes(b.b));
        inst.where = "hand";
        for (const id of fell) { const f = byId.get(id); f.where = "hand"; }          // out of the way while slots are found
        for (const id of fell) { const f = byId.get(id), s = findSlot(f); setPose(f, s.t, s.r); f.where = "pile"; }
      }
    };
  }

  function planPress(inst, t, r) {
    if (!Array.isArray(t) || t.length !== 3 || !t.every(Number.isFinite)) return no("P2", "t is not a position");
    const fault = rotationFault(r);
    if (fault) return no("P1", "rigid; " + fault);
    const o = snapOrientation(r);
    if (!o) return no("P2", "quantized pose; a pressed part takes one of the 24 axis-aligned orientations");
    const W = pose(inst.part, t, o);
    if (W.all.hi[1] > floor.y + posTol) return no("P5", "volume taken by the floor", { with: "floor" });
    const made = [], others = inWorld().filter((p) => p !== inst);
    for (const p of others) made.push(...bondsBetween(inst.id, W, p.id, world(p)));
    let touching = null, nub = null;
    for (const p of others) {
      const Wp = world(p), hit = collide(inst.id, W, p.id, Wp, made);
      if (hit && hit.kind === "body") return no("P5", "volume taken by " + p.id, { with: p.id });
      if (hit && !nub) nub = hit;
      if (!touching && depth(grow(W.all, CONTACT), Wp.all) > 0) touching = p.id;
    }
    if (nub) {
      const host = nub.nubOf === inst.id ? nub.with : inst.id;
      return made.length
        ? no("P5", "volume taken; a protrusion of " + nub.nubOf + " meets no socket in " + host, { with: nub.with })
        : no("P4", "no ports coincide; a protrusion of " + nub.nubOf + " meets no socket in " + host + " (it would take volume, P5)", { with: nub.with, also: ["P5"] });
    }
    const rests = grounded(W);
    if (!made.length && !rests) {
      return touching
        ? no("P4", "no ports coincide; " + inst.id + " touches " + touching + " but nothing clutches", { with: touching })
        : no("P6", "nothing holds " + inst.id + " there; no ports coincide (P4) and it is off the floor, so it would float (I3)", { also: ["P4", "I3"] });
    }
    return {
      ok: true, reply: { bonds: made, rests },
      commit() {
        setPose(inst, t, o); inst.where = "build";
        for (const b of made) { bonds.push(b); const other = byId.get(b.a === inst.id ? b.b : b.a); other.where = "build"; }
      }
    };
  }

  function plan(op) {
    if (!op || typeof op.op !== "string") return no("P3", "not an operation");
    const verb = op.op;
    if (FORBIDDEN[verb]) return no(FORBIDDEN[verb], verb + " is not a verb of this material");
    if (!["pick", "turn", "press", "pull", "drop"].includes(verb)) return no("P3", verb + " is not a verb of this material; only ports take part in assembly");
    const inst = byId.get(op.id);
    if (!inst) return no("P8", "no part " + JSON.stringify(op.id) + "; parts are not created");
    if (verb === "pick") {
      if (inst.where === "hand") return no("P8", inst.id + " is already in the hand; it is one part in one place");
      if (inst.where === "build") {
        const W = world(inst);
        const above = bonds.find((b) => (b.a === inst.id || b.b === inst.id) && dot(W.ports.find((q) => q.id === (b.a === inst.id ? b.aPort : b.bPort)).wn, up) > 0.5);
        if (above) { const who = above.a === inst.id ? above.b : above.a; return no("P4", "clutch; " + who + " is bonded above " + inst.id + "; pull " + inst.id + " to break it out, or pick " + who + " first", { with: who }); }
      }
      return planDetach(inst, verb);
    }
    if (verb === "pull") {
      if (inst.where === "pile") return no("P4", "no bond holds " + inst.id + "; it lies in the pile; pick it");
      if (inst.where === "hand") return no("P4", "no bond holds " + inst.id + "; it is in the hand");
      return planDetach(inst, verb);
    }
    if (inst.where !== "hand") return held(inst, verb);
    if (verb === "turn") {
      const fault = rotationFault(op.r);
      if (fault) return no("P1", "rigid; " + fault);
      return { ok: true, reply: {}, commit() { setPose(inst, inst.t, snapOrientation(op.r) || op.r); } };
    }
    if (verb === "press") return planPress(inst, op.t, op.r === undefined ? inst.r : op.r);
    return { ok: true, reply: {}, commit() { const s = findSlot(inst); setPose(inst, s.t, s.r); inst.where = "pile"; } };   // drop
  }

  const snapshot = () => ({ parts: parts.map((p) => ({ id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: p.where, home: p.home })), bonds: bonds.map((b) => ({ ...b })) });
  function restore(s) { parts = s.parts.map((p) => ({ ...p })); byId.clear(); for (const p of parts) byId.set(p.id, p); bonds = s.bonds; }
  const cleanOp = (op) => { const o = { op: op.op, id: op.id }; if (op.t) o.t = op.t.slice(); if (op.r) o.r = op.r.slice(); return o; };

  function refuse(op, res) {
    refusals.push({ rev, op: op && typeof op === "object" ? { ...op } : op, reason: res.reason, refusedBy: res.refusedBy });
    return res;
  }
  function apply(op) {
    if (breaker.tripped) return refuse(op, no(breaker.refusedBy, "circuit breaker open since rev " + breaker.at + " (" + breaker.reason + "); no commits"));
    const res = plan(op);
    if (!res.ok) return refuse(op, res);
    const before = snapshot();
    res.commit();
    const bad = [checkI1(), checkI2(), checkI3(), checkI4()].find((c) => !c.ok);
    if (bad) {                                   // circuit breaker: back to the last revision that passed
      restore(before);
      Object.assign(breaker, { tripped: true, at: rev, refusedBy: bad.id, reason: bad.detail });
      return refuse(op, no(bad.id, "invariant failed after " + op.op + "; state restored to rev " + rev + "; " + bad.detail));
    }
    rev += 1;
    log.push({ rev, ...cleanOp(op) });
    return { ok: true, rev, ...res.reply };
  }
  function probe(op) { const res = plan(op); return res.ok ? { ok: true, dry: true, ...res.reply } : res; }

  // ---------------------------------------------------------------- invariants
  function checkI1() {
    const w = inWorld(), bad = [];
    for (let i = 0; i < w.length; i++) {
      if (world(w[i]).all.hi[1] > floor.y + posTol) bad.push(w[i].id + " below floor");
      for (let j = i + 1; j < w.length; j++) {
        const between = bonds.filter((b) => (b.a === w[i].id && b.b === w[j].id) || (b.a === w[j].id && b.b === w[i].id));
        const hit = collide(w[i].id, world(w[i]), w[j].id, world(w[j]), between);
        if (hit) bad.push(w[i].id + " x " + w[j].id + " (" + hit.kind + ")");
      }
    }
    return { id: "I1", ok: !bad.length, detail: bad.length ? "overlap: " + bad.slice(0, 6).join("; ") : (w.length * (w.length - 1)) / 2 + " pairs of " + w.length + " parts in the world: no shared volume outside declared sockets" };
  }
  function allCoincident(list) {
    const out = [];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push(...bondsBetween(list[i].id, world(list[i]), list[j].id, world(list[j])));
    return out;
  }
  function checkI2() {
    const bad = [];
    for (const b of bonds) {
      const A = byId.get(b.a), B = byId.get(b.b);
      if (!A || !B || A.where === "hand" || B.where === "hand") { bad.push(bondKey(b) + " names a missing or held part"); continue; }
      const pa = world(A).ports.find((q) => q.id === b.aPort), pb = world(B).ports.find((q) => q.id === b.bPort);
      const rule = pa && pb && compat(pa, pb);
      if (!rule) { bad.push(bondKey(b) + " not compatible"); continue; }
      if (len(sub(pa.wp, pb.wp)) > posTol || !normalsAgree(rule, pa.wn, pb.wn)) bad.push(bondKey(b) + " not coincident");
    }
    const have = new Set(bonds.map(bondKey)), must = allCoincident(inWorld());
    for (const m of must) if (!have.has(bondKey(m))) bad.push(bondKey(m) + " coincides but is not recorded");
    if (have.size !== bonds.length) bad.push("duplicate bond");
    return { id: "I2", ok: !bad.length, detail: bad.length ? bad.slice(0, 6).join("; ") : bonds.length + " bonds: each compatible by the rule table, coincident within " + posTol + " LDU, normals opposed; no coincident pair unrecorded" };
  }
  function checkI3() {
    const floating = unsupported(null, bonds);
    const loose = parts.filter((p) => p.where === "pile" && !grounded(world(p))).map((p) => p.id);
    const n = parts.filter((p) => p.where === "build").length;
    return { id: "I3", ok: !floating.length && !loose.length, detail: floating.length || loose.length ? "floating: " + floating.concat(loose).join(", ") : n + " build parts reach the floor by bonds or rest on it; " + parts.filter((p) => p.where === "pile").length + " pile parts rest on the floor (floor y=" + floor.y + ")" };
  }
  function checkI4() {
    const now = parts.map((p) => p.id + "=" + p.part).sort().join(",");
    const c = { pile: 0, hand: 0, build: 0 };
    for (const p of parts) c[p.where] += 1;
    return { id: "I4", ok: now === census && byId.size === parts.length, detail: "pile " + c.pile + " + hand " + c.hand + " + build " + c.build + " = " + parts.length + "; at load " + census.split(",").length + (now === census ? "; same parts" : "; PARTS CHANGED") };
  }
  function checkI5() {
    const src = opts.source;
    if (typeof src !== "string" || !src.length) return { id: "I5", ok: false, detail: "kernel source was not supplied to the scan" };
    const words = new Set();
    for (const [key, row] of Object.entries(data.parts)) {
      words.add(key.toLowerCase());
      for (const w of String(row.d || "").toLowerCase().split(/[^a-z]+/)) if (w.length > 3 && !(data.scanStop || ["with"]).includes(w)) words.add(w);
    }
    const hits = [];
    for (const w of words) { const m = src.match(new RegExp("\\b" + w.replace(/[^a-z0-9]/g, "\\$&") + "\\b", "gi")); if (m) hits.push(w + " x" + m.length); }
    const literal = src.match(/\.part\s*[!=]==?\s*["'`\d]|["'`]\s*[!=]==?\s*\w+\.part\b|switch\s*\(\s*[\w.]*\.part\s*\)/g);
    if (literal) hits.push("literal comparison x" + literal.length);
    return { id: "I5", ok: !hits.length, detail: hits.length ? "kernel names parts: " + hits.join(", ") : "kernel.js (" + src.length + " bytes): 0 of " + words.size + " part ids, names and family words; 0 literal comparisons on .part" };
  }
  function checkI6() {
    const back = importLDraw(exportLDraw());
    const bad = [];
    if (back.parts.length !== parts.length) bad.push("part count " + back.parts.length + " != " + parts.length);
    for (const p of parts) {
      const q = back.parts.find((x) => x.id === p.id);
      if (!q) { bad.push(p.id + " missing"); continue; }
      const same = q.part === p.part && q.color === p.color && q.where === p.where && len(sub(q.t, p.t)) < 1e-5 && q.r.every((v, i) => Math.abs(v - p.r[i]) < 1e-5);
      if (!same) bad.push(p.id + " differs");
    }
    const A = new Set(bonds.map(bondKey)), B = new Set(back.bonds.map(bondKey));
    for (const k of A) if (!B.has(k)) bad.push("bond lost " + k);
    for (const k of B) if (!A.has(k)) bad.push("bond gained " + k);
    return { id: "I6", ok: !bad.length, detail: bad.length ? bad.slice(0, 6).join("; ") : "export -> import: " + parts.length + " parts, poses and " + bonds.length + " bonds identical (bonds re-derived from coincident ports, not read from the file)" };
  }
  function checkI7() {
    const bad = refusals.filter((r) => !/^(P[1-8]|I[1-7])$/.test(r.refusedBy) || !r.reason);
    const tally = {};
    for (const r of refusals) tally[r.refusedBy] = (tally[r.refusedBy] || 0) + 1;
    return { id: "I7", ok: !bad.length, detail: refusals.length + " refusals since load, each with a property or invariant: " + (JSON.stringify(tally).replace(/[{}"]/g, "") || "none") };
  }
  function invariants() {
    const results = [checkI1(), checkI2(), checkI3(), checkI4(), checkI5(), checkI6(), checkI7()];
    return { ok: results.every((r) => r.ok), rev, breaker: { ...breaker }, results };
  }

  // ---------------------------------------------------------------- LDraw out and in
  function exportLDraw() {
    const out = ["0 Lego Morph " + lineage, "0 Name: legomorph-" + lineage + ".ldr", "0 Author: window.LegoMorph", "0 !LEGOMORPH rev " + rev + " seed " + seed + " floor " + floor.y + " bonds " + bonds.length];
    for (const p of parts) {
      out.push("0 !LEGOMORPH part " + p.id + " where " + p.where);
      out.push("1 " + p.color + " " + p.t.map(fmt).join(" ") + " " + p.r.map(fmt).join(" ") + " " + (data.parts[p.part].file || p.part + ".dat"));
    }
    return out.join("\n") + "\n";
  }
  // Pure: returns the state the text describes. Bonds are derived from coincident ports.
  function importLDraw(text) {
    const fileToKey = new Map(Object.entries(data.parts).map(([k, row]) => [(row.file || k + ".dat").toLowerCase(), k]));
    const out = [], errors = [];
    let meta = null, n = 0;
    for (const raw of String(text).split(/\r?\n/)) {
      const tok = raw.trim().split(/\s+/);
      if (tok[0] === "0" && tok[1] === "!LEGOMORPH" && tok[2] === "part") { meta = { id: tok[3], where: tok[5] }; continue; }
      if (tok[0] !== "1") continue;
      n += 1;
      const v = tok.slice(2, 14).map(Number), key = fileToKey.get(tok.slice(14).join(" ").toLowerCase());
      if (!key || !v.every(Number.isFinite)) { errors.push("line " + n + ": unknown part or bad number"); meta = null; continue; }
      out.push({ id: meta ? meta.id : "L" + n, part: key, color: Number(tok[1]), t: v.slice(0, 3), r: v.slice(3), where: meta ? meta.where : null });
      meta = null;
    }
    const solid = out.filter((p) => p.where !== "hand" && snapOrientation(p.r));
    const made = [];
    for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
      made.push(...bondsBetween(solid[i].id, pose(solid[i].part, solid[i].t, solid[i].r), solid[j].id, pose(solid[j].part, solid[j].t, solid[j].r)));
    }
    for (const p of out) if (!p.where) p.where = made.some((b) => b.a === p.id || b.b === p.id) ? "build" : "pile";
    return { parts: out, bonds: made, errors };
  }

  // ---------------------------------------------------------------- read-only helpers for a host page
  function getState() {
    return {
      units: "LDU", lineage, rev, seed, floor: { ...floor },
      parts: parts.map((p) => ({ id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: p.where })),
      bonds: bonds.map((b) => ({ ...b, at: b.at.slice() }))
    };
  }
  function portsOf(id) {
    const inst = byId.get(id);
    if (!inst) return null;
    const T = types.get(inst.part), o = snapOrientation(inst.r);
    return T.ports.map((q) => ({ id: q.id, type: q.type, gender: q.gender, src: q.src, p: q.p.slice(), n: q.n.slice(), wp: add(inst.t, mv(inst.r, q.p)), wn: mv(inst.r, q.n), bonded: !!o && bonds.some((b) => (b.a === id && b.aPort === q.id) || (b.b === id && b.bPort === q.id)) }));
  }
  // Poses that bring a port of a held part onto a compatible port near `point`. Each is judged by plan().
  function snapPoses(id, point, radius) {
    const inst = byId.get(id), out = [], seen = new Set();
    if (!inst || inst.where !== "hand") return out;
    const T = types.get(inst.part);
    for (const other of inWorld()) {
      const W = world(other);
      if (depth(grow(W.all, radius), { lo: point, hi: point }) < 0) continue;
      for (const q of W.ports) {
        if (len(sub(q.wp, point)) > radius) continue;
        for (const c of T.ports) {
          const rule = compat(c, q);
          if (!rule) continue;
          for (const o of ORIENTATIONS) {
            if (!normalsAgree(rule, mv(o, c.n), q.wn)) continue;
            const t = sub(q.wp, mv(o, c.p)), key = t.map(fmt).join(",") + "|" + o.join("");
            if (seen.has(key)) continue;
            seen.add(key);
            const res = plan({ op: "press", id, t, r: o });
            out.push({ t, r: o, ok: res.ok, bonds: res.ok ? res.reply.bonds.length : 0, refusedBy: res.refusedBy || null, reason: res.reason || null, onto: other.id });
          }
        }
      }
    }
    return out;
  }
  function verifyReplay() {
    const twin = createKernel(data, opts);
    for (const e of log) { const r = twin.apply(e); if (!r.ok) return { ok: false, detail: "replay refused at rev " + e.rev + ": " + r.reason }; }
    const a = JSON.stringify(getState()), b = JSON.stringify(twin.getState());
    return { ok: a === b, detail: log.length + " logged operations replayed on a fresh pile (seed " + seed + "): state " + (a === b ? "identical" : "DIFFERS") };
  }

  return {
    lineage, getState, apply, probe, invariants, exportLDraw, importLDraw, portsOf, snapPoses, verifyReplay,
    log: () => log.map((e) => ({ ...e })),
    refusals: () => refusals.map((e) => ({ ...e })),
    formAt: pose, restOnFloor: onFloor,
    solidOf: (id) => { const i = byId.get(id); return i ? pose(i.part, i.t, snapOrientation(i.r) || nearestOrientation(i.r)) : null; },
    rowForm: (key) => types.get(key),
    material: M, floor
  };
}
