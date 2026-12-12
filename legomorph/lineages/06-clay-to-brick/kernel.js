// kernel.js — the hard material. Pure state and math, no DOM.
// Everything a part can do is read from its data record {b: box, s: footprint, ports}.
// There is no branch on a part id, a part name or a family name in this file (I5).

const PITCH = 20;      // LDU between lattice points in x and z
const STUD_R = 6;      // stud half width
const STUD_H = 4;      // stud height
const EPS = 0.01;

export const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export const YAW90 = [0, 0, 1, 0, 1, 0, -1, 0, 0];

export const rot = (r, v) => [r[0] * v[0] + r[1] * v[1] + r[2] * v[2], r[3] * v[0] + r[4] * v[1] + r[5] * v[2], r[6] * v[0] + r[7] * v[1] + r[8] * v[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-6;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A rotation is quantized when it is one of the 24 axis-aligned ones.
function isQuantized(r) {
  if (!Array.isArray(r) || r.length !== 9) return false;
  for (const v of r) if (!(Math.abs(v) < 1e-9 || Math.abs(Math.abs(v) - 1) < 1e-9)) return false;
  const det = r[0] * (r[4] * r[8] - r[5] * r[7]) - r[1] * (r[3] * r[8] - r[5] * r[6]) + r[2] * (r[3] * r[7] - r[4] * r[6]);
  if (Math.abs(det - 1) > 1e-6) return false;
  for (let i = 0; i < 3; i++) if (Math.abs(Math.abs(r[3 * i]) + Math.abs(r[3 * i + 1]) + Math.abs(r[3 * i + 2]) - 1) > 1e-6) return false;
  return true;
}

// ---- what a part is, derived from its record ---------------------------------------------
// studs:      registry ports of type 0 (male).
// receptors:  NOT in the registry (tubes are not sockets). Derived: when the box spans a whole
//             number of lattice cells that matches the footprint `s`, the underside (y = b[4])
//             carries one female stud receptor at each cell centre, normal +Y (down).
// body:       the box without the stud layer (top at the stud plane when studs point up).
// lattice:    {nx, nz, h} when the part is a full cuboid of the lattice: a stud over every cell,
//             a receptor under every cell, and a height that is a whole number of plates.
function deriveType(id, rec, axes) {
  const b = rec.b;
  const ports = [];
  for (const q of rec.ports) {
    const male = q[0] === 0;
    ports.push({ type: male ? "stud" : "tube", gender: male ? "male" : "female", p: [q[1], q[2], q[3]], n: axes[q[4]].slice() });
  }
  const up = ports.filter((p) => p.gender === "male" && p.n[1] < -0.99);
  const bodyTop = up.length ? Math.max(b[1], Math.min(...up.map((p) => p.p[1]))) : b[1];
  const nx = (b[3] - b[0]) / PITCH, nz = (b[5] - b[2]) / PITCH;
  const s = rec.s || [];
  const fits = isInt(nx) && isInt(nz) && nx >= 1 && nz >= 1 && ((s[0] === nx && s[1] === nz) || (s[0] === nz && s[1] === nx));
  let receptors = 0;
  if (fits) {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      ports.push({ type: "stud", gender: "female", p: [b[0] + PITCH / 2 + PITCH * i, b[4], b[2] + PITCH / 2 + PITCH * j], n: [0, 1, 0], derived: true });
      receptors++;
    }
  }
  const body = [b[0], bodyTop, b[2], b[3], b[4], b[5]];
  let lattice = null;
  const hp = (b[4] - bodyTop) / 8;
  if (fits && isInt(hp) && hp >= 1 && up.length === nx * nz) {
    const want = new Set();
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) want.add((b[0] + 10 + 20 * i) + "," + bodyTop + "," + (b[2] + 10 + 20 * j));
    if (up.every((p) => want.has(p.p.join(",")))) lattice = { nx: Math.round(nx), nz: Math.round(nz), h: Math.round(hp) };
  }
  return { id, d: rec.d, box: b.slice(), body, ports, lattice, receptors, studs: up.length };
}

function worldBox(box, t, r) {
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let c = 0; c < 8; c++) {
    const v = rot(r, [box[c & 1 ? 3 : 0], box[c & 2 ? 4 : 1], box[c & 4 ? 5 : 2]]);
    for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k] + t[k]); mx[k] = Math.max(mx[k], v[k] + t[k]); }
  }
  return [mn[0], mn[1], mn[2], mx[0], mx[1], mx[2]];
}
const boxesOverlap = (a, b) => a[0] < b[3] - EPS && b[0] < a[3] - EPS && a[1] < b[4] - EPS && b[1] < a[4] - EPS && a[2] < b[5] - EPS && b[2] < a[5] - EPS;
function studBox(p, n) { // the volume a stud takes: 4 LDU along its normal, 6 LDU around
  const a = p, c = [p[0] + n[0] * STUD_H, p[1] + n[1] * STUD_H, p[2] + n[2] * STUD_H];
  const pad = [1 - Math.abs(n[0]), 1 - Math.abs(n[1]), 1 - Math.abs(n[2])].map((k) => k * STUD_R);
  return [Math.min(a[0], c[0]) - pad[0], Math.min(a[1], c[1]) - pad[1], Math.min(a[2], c[2]) - pad[2],
    Math.max(a[0], c[0]) + pad[0], Math.max(a[1], c[1]) + pad[1], Math.max(a[2], c[2]) + pad[2]];
}
const pkey = (p) => Math.round(p[0]) + "," + Math.round(p[1]) + "," + Math.round(p[2]);
const BUCKET = 80;

export function createKernel(data, opts = {}) {
  const seed = opts.seed || 1;
  const floor = { y: 0, studded: false };
  const tol = data.positionTolerance, ntol = data.normalTolerance;
  const rules = data.rules;
  const types = new Map();
  for (const [id, rec] of Object.entries(data.parts)) types.set(id, deriveType(id, rec, data.axes));

  // P4: the rule table is data. Returns the rule when a (male side) and b are compatible.
  function ruleFor(pa, pb) {
    for (const r of rules) if (r.a.type === pa.type && r.a.gender === pa.gender && r.b.type === pb.type && r.b.gender === pb.gender) return r;
    return null;
  }

  const parts = new Map();          // id -> {id, part, color, t, r, where}
  const stacks = [];                // the pile: loose stacks lying in the world
  const stackOf = new Map();        // id -> stack
  const bonds = new Map();          // "a:aPort" -> bond (a owns the male port)
  const bondsOf = new Map();        // id -> Set of bond keys
  const grid = new Map();           // bucket -> Set of ids (parts in build or pile)
  const solidOf = new Map();        // id -> world AABB that excludes others
  const studIdx = new Map();        // pkey -> [{id, port}] male ports of parts in the build
  const recIdx = new Map();         // pkey -> [{id, port}] female ports of parts in the build
  let hand = null, rev = 0;
  const opLog = [], refusals = [];

  // ---- world helpers ----
  const wPort = (part, i) => { const T = types.get(part.part).ports[i]; return { p: add(rot(part.r, T.p), part.t), n: rot(part.r, T.n) }; };
  function buckets(box, fn) {
    for (let x = Math.floor(box[0] / BUCKET); x <= Math.floor((box[3] - EPS) / BUCKET); x++)
      for (let y = Math.floor(box[1] / BUCKET); y <= Math.floor((box[4] - EPS) / BUCKET); y++)
        for (let z = Math.floor(box[2] / BUCKET); z <= Math.floor((box[5] - EPS) / BUCKET); z++) fn(x + "," + y + "," + z);
  }
  function indexPart(part) {
    const T = types.get(part.part);
    const solid = worldBox(part.where === "build" ? T.body : T.box, part.t, part.r);
    solidOf.set(part.id, solid);
    buckets(solid, (k) => { let s = grid.get(k); if (!s) grid.set(k, s = new Set()); s.add(part.id); });
    if (part.where !== "build") return;
    T.ports.forEach((P, i) => {
      const w = wPort(part, i), idx = P.gender === "male" ? studIdx : recIdx, k = pkey(w.p);
      let a = idx.get(k); if (!a) idx.set(k, a = []); a.push({ id: part.id, port: i });
    });
  }
  function unindexPart(part) {
    const solid = solidOf.get(part.id);
    if (!solid) return;
    buckets(solid, (k) => { const s = grid.get(k); if (s) { s.delete(part.id); if (!s.size) grid.delete(k); } });
    solidOf.delete(part.id);
    if (part.where !== "build") return;
    types.get(part.part).ports.forEach((P, i) => {
      const idx = P.gender === "male" ? studIdx : recIdx, k = pkey(wPort(part, i).p), a = idx.get(k);
      if (a) { const j = a.findIndex((e) => e.id === part.id && e.port === i); if (j >= 0) a.splice(j, 1); if (!a.length) idx.delete(k); }
    });
  }
  function near(box) {
    const out = new Set();
    buckets([box[0] - 8, box[1] - 8, box[2] - 8, box[3] + 8, box[4] + 8, box[5] + 8], (k) => { const s = grid.get(k); if (s) for (const id of s) out.add(id); });
    return out;
  }

  // ---- the pile: stacks of loose parts. A stack tier rests on the stud tops of the tier below,
  // shifted half a pitch so that no stud meets a receptor: lying, not bonded. ----
  function stackPose(st, k) {
    const T = types.get(st.type), fullH = T.box[4] - T.box[1];
    return [st.x + (k % 2) * PITCH / 2, floor.y - k * fullH - T.box[4], st.z + (k % 2) * PITCH / 2];
  }
  function restack(st, from) {
    for (let k = from; k < st.ids.length; k++) {
      const part = parts.get(st.ids[k]);
      unindexPart(part);
      part.t = stackPose(st, k); part.r = IDENTITY.slice(); part.where = "pile";
      indexPart(part);
    }
  }
  function toPile(part) {
    let best = null;
    for (const st of stacks) if (st.type === part.part && (!best || st.ids.length < best.ids.length)) best = st;
    unindexPart(part);
    part.where = "pile";
    best.ids.push(part.id); stackOf.set(part.id, best);
    restack(best, best.ids.length - 1);
  }
  function fromPile(part) {
    const st = stackOf.get(part.id), k = st.ids.indexOf(part.id);
    unindexPart(part);
    st.ids.splice(k, 1); stackOf.delete(part.id);
    restack(st, k);                       // P6: the loose parts above settle
  }
  function layoutPile(inventory) {
    const rnd = mulberry32(seed * 7919 + 13);
    const palette = opts.palette || data.palette;
    const pickColor = () => { let u = rnd(); for (const [c, w] of palette) { if ((u -= w) <= 0) return c; } return palette[0][0]; };
    const maxH = opts.stackHeight || 140, keep = opts.keepOut || [-190, -190, 270, 190];
    const made = [];
    let n = 0;
    for (const [type, count] of Object.entries(inventory)) {
      const T = types.get(type), per = Math.max(1, Math.floor(maxH / (T.box[4] - T.box[1])));
      for (let c = 0; c < count; c += per) {
        const st = { type, x: 0, z: 0, ids: [], w: T.box[3] - T.box[0] + 10, d: T.box[5] - T.box[2] + 10, ox: -T.box[0], oz: -T.box[2], tie: rnd() };
        for (let k = 0; k < Math.min(per, count - c); k++) {
          const id = "p" + String(++n).padStart(3, "0");
          parts.set(id, { id, part: type, color: pickColor(), t: [0, 0, 0], r: IDENTITY.slice(), where: "pile" });
          bondsOf.set(id, new Set());
          st.ids.push(id); stackOf.set(id, st);
        }
        made.push(st);
      }
    }
    made.sort((a, b) => b.d - a.d || a.tie - b.tie);
    const gap = 12;
    function arrange(half) {             // rows around the build area; returns how far the rows reach
      let x = -half, z = -half, rowD = 0;
      for (const st of made) {
        for (;;) {
          if (x + st.w > half) { x = -half; z += rowD + gap; rowD = 0; }
          if (x < keep[2] && x + st.w > keep[0] && z < keep[3] && z + Math.max(st.d, rowD) > keep[1]) { x = keep[2] + gap; continue; }
          break;
        }
        st.x = Math.round(x + st.ox); st.z = Math.round(z + st.oz);
        x += st.w + gap; rowD = Math.max(rowD, st.d);
      }
      return z + rowD;
    }
    let half = opts.fieldHalf || 300;
    while (arrange(half) > half && half < 4000) half += 20;
    for (const st of made) { stacks.push(st); restack(st, 0); }
  }
  layoutPile(opts.inventory || data.pile[String(seed)] || data.pile["1"]);
  const total = parts.size;
  const census0 = census();
  function census() {
    const c = {};
    for (const p of parts.values()) c[p.part] = (c[p.part] || 0) + 1;
    return c;
  }

  // ---- contact: what a pose would touch ----
  // Returns {refusal} or {bonds, rests}.
  function contact(part, t, r) {
    const T = types.get(part.part);
    if (!isQuantized(r)) return { refusal: ["P2", "P2: a bonded pose is quantized; this rotation is not one of the 24 axis-aligned ones"] };
    const body = worldBox(T.body, t, r);
    if (body[4] > floor.y + EPS) return { refusal: ["P5", "P5: volume taken by the floor (bottom at y=" + body[4] + ", floor at y=" + floor.y + ")"] };
    const mine = T.ports.map((P) => ({ P, p: add(rot(r, P.p), t), n: rot(r, P.n) }));
    const found = [];
    mine.forEach((m, i) => {
      const male = m.P.gender === "male";
      for (const e of (male ? recIdx : studIdx).get(pkey(m.p)) || []) {
        if (e.id === part.id) continue;
        const other = parts.get(e.id), oP = types.get(other.part).ports[e.port], w = wPort(other, e.port);
        const rule = male ? ruleFor(m.P, oP) : ruleFor(oP, m.P);
        if (!rule) continue;
        if (Math.hypot(m.p[0] - w.p[0], m.p[1] - w.p[1], m.p[2] - w.p[2]) > tol) continue;
        if (dot(m.n, w.n) > -ntol) continue;
        const b = male ? { a: part.id, aPort: i, b: e.id, bPort: e.port } : { a: e.id, aPort: e.port, b: part.id, bPort: i };
        b.joint = rule.joint; b.p = w.p.map((v) => Math.round(v * 1000) / 1000);
        found.push(b);
      }
    });
    for (const oid of near(body)) {
      if (oid === part.id) continue;
      const other = parts.get(oid), oT = types.get(other.part), oSolid = solidOf.get(oid);
      if (boxesOverlap(body, oSolid)) return { refusal: ["P5", "P5: volume taken by " + oid + " (" + other.where + ")"] };
      // my studs into the other part: only into a receptor that takes them
      for (let i = 0; i < mine.length; i++) {
        if (mine[i].P.gender !== "male") continue;
        if (boxesOverlap(studBox(mine[i].p, mine[i].n), oSolid) && !found.some((b) => b.a === part.id && b.aPort === i && b.b === oid))
          return { refusal: ["P5", "P5: a stud of this part would enter " + oid + " where it has no receptor"] };
      }
      if (other.where !== "build") continue;
      for (let j = 0; j < oT.ports.length; j++) {
        if (oT.ports[j].gender !== "male") continue;
        const w = wPort(other, j);
        if (boxesOverlap(studBox(w.p, w.n), body) && !found.some((b) => b.a === oid && b.aPort === j && b.b === part.id))
          return { refusal: ["P5", "P5: a stud of " + oid + " would enter this part where it has no receptor"] };
      }
    }
    return { bonds: found, rests: Math.abs(body[4] - floor.y) <= EPS };
  }

  function addBond(b) {
    const k = b.a + ":" + b.aPort;
    bonds.set(k, b); bondsOf.get(b.a).add(k); bondsOf.get(b.b).add(k);
  }
  function dropBonds(id) {
    for (const k of [...bondsOf.get(id)]) { const b = bonds.get(k); bonds.delete(k); bondsOf.get(b.a).delete(k); bondsOf.get(b.b).delete(k); }
  }
  const restsOnFloor = (part) => Math.abs(solidOf.get(part.id)[4] - floor.y) <= EPS;
  function groundedSet() {
    const g = new Set(), q = [];
    for (const p of parts.values()) if (p.where === "build" && restsOnFloor(p)) { g.add(p.id); q.push(p.id); }
    while (q.length) {
      const id = q.pop();
      for (const k of bondsOf.get(id)) { const b = bonds.get(k), o = b.a === id ? b.b : b.a; if (!g.has(o)) { g.add(o); q.push(o); } }
    }
    return g;
  }
  // P6: parts that lost their path to the floor fall back to the pile.
  function settle() {
    const g = groundedSet(), fell = [];
    for (const p of parts.values()) if (p.where === "build" && !g.has(p.id)) fell.push(p.id);
    for (const id of fell) { const p = parts.get(id); dropBonds(id); toPile(p); }
    return fell;
  }

  function refuse(op, refusedBy, reason) {
    const out = { ok: false, reason, refusedBy };
    refusals.push({ rev, op: JSON.parse(JSON.stringify(op)), reason, refusedBy });
    if (refusals.length > 2000) refusals.shift();
    return out;
  }
  function accept(entry, extra) {
    rev++;
    opLog.push(Object.assign({ rev }, entry));
    return Object.assign({ ok: true, rev }, extra || {});
  }

  function apply(op) {
    if (!op || typeof op !== "object") return refuse({ op: String(op) }, "P3", "P3: not an operation");
    const part = parts.get(op.id);
    const verbs = {
      pick() {
        if (hand) return refuse(op, "P5", "P5: the hand already holds " + hand + "; one hand, one part");
        if (part.where === "build") {
          const above = [...bondsOf.get(part.id)].map((k) => bonds.get(k)).filter((b) => b.a === part.id).map((b) => b.b);
          if (above.length) return refuse(op, "P4", "P4: clutched from above by " + [...new Set(above)].join(", ") + "; pull it, or take those first");
          unindexPart(part); dropBonds(part.id);
        } else fromPile(part);
        part.where = "hand"; hand = part.id;
        const fell = settle();
        return accept({ op: "pick", id: part.id, fell }, { fell });
      },
      pull() {
        if (part.where !== "build") return refuse(op, "P4", "P4: " + part.id + " is in the " + part.where + ", it has no bond to pull");
        if (hand) return refuse(op, "P5", "P5: the hand already holds " + hand + "; one hand, one part");
        const broken = bondsOf.get(part.id).size;
        unindexPart(part); dropBonds(part.id);
        part.where = "hand"; hand = part.id;
        const fell = settle();
        return accept({ op: "pull", id: part.id, broken, fell }, { broken, fell });
      },
      turn() {
        if (part.where !== "hand") return refuse(op, "P2", "P2: only a part in the hand turns freely; " + part.id + " is in the " + part.where);
        const r = op.r;
        if (!Array.isArray(r) || r.length !== 9 || r.some((v) => !Number.isFinite(v))) return refuse(op, "P1", "P1: r must be a 3 x 3 rotation; a part does not scale or shear");
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
          const d = r[3 * i] * r[3 * j] + r[3 * i + 1] * r[3 * j + 1] + r[3 * i + 2] * r[3 * j + 2];
          if (Math.abs(d - (i === j ? 1 : 0)) > 1e-6) return refuse(op, "P1", "P1: r is not a rotation; a part does not scale or shear");
        }
        part.r = r.slice();
        return accept({ op: "turn", id: part.id, r: r.slice() });
      },
      press() {
        if (part.where !== "hand") return refuse(op, "P8", "P8: " + part.id + " is in the " + part.where + ", not in the hand; a press does not make a part");
        const t = op.t, r = op.r || part.r;
        if (!Array.isArray(t) || t.length !== 3 || t.some((v) => !Number.isFinite(v))) return refuse(op, "P2", "P2: t must be a position [x,y,z] in LDU");
        const c = contact(part, t, r);
        if (c.refusal) return refuse(op, c.refusal[0], c.refusal[1]);
        if (!c.bonds.length && !c.rests) return refuse(op, "P4", "P4: no ports coincide and the part does not rest on the floor (P6: it would fall)");
        part.t = t.slice(); part.r = r.slice(); part.where = "build"; hand = null;
        indexPart(part);
        for (const b of c.bonds) addBond(b);
        return accept({ op: "press", id: part.id, t: t.slice(), r: r.slice(), bonds: c.bonds.length, rests: c.rests }, { bonds: c.bonds.map((b) => Object.assign({}, b)), rests: c.rests });
      },
      drop() {
        if (part.where !== "hand") return refuse(op, "P6", "P6: " + part.id + " is not in the hand; only a held part can be dropped");
        hand = null; toPile(part);
        return accept({ op: "drop", id: part.id });
      },
    };
    if (!Object.prototype.hasOwnProperty.call(verbs, op.op)) return refuse(op, "P1", "P1: '" + op.op + "' is not a verb of this material (pick, turn, press, pull, drop)");
    if (!part) return refuse(op, "P8", "P8: no part '" + op.id + "' exists; parts are not made");
    return verbs[op.op]();
  }

  function getState() {
    return {
      units: "LDU", rev, floor: Object.assign({}, floor), hand,
      parts: [...parts.values()].map((p) => ({ id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: p.where })),
      bonds: [...bonds.values()].map((b) => Object.assign({}, b)),
    };
  }

  // Seat order that any hand can replay: every part bonds to an earlier one or rests on the floor.
  function buildOrder() {
    const g = [], done = new Set();
    const bottom = (id) => solidOf.get(id)[4];
    const heap = [...parts.values()].filter((p) => p.where === "build" && restsOnFloor(p)).map((p) => p.id);
    const queued = new Set(heap);
    while (heap.length) {
      let bi = 0;
      for (let i = 1; i < heap.length; i++) if (bottom(heap[i]) > bottom(heap[bi])) bi = i;
      const id = heap.splice(bi, 1)[0];
      done.add(id); g.push(id);
      for (const k of bondsOf.get(id)) { const b = bonds.get(k), o = b.a === id ? b.b : b.a; if (!queued.has(o)) { queued.add(o); heap.push(o); } }
    }
    return g;
  }

  function exportLDraw(header) {
    const lines = ["0 Lego Morph lineage export", "0 Name: legomorph.ldr", "0 !LEGOMORPH units LDU floor " + floor.y + " rev " + rev + " bonds " + bonds.size];
    for (const h of header || []) lines.push("0 // " + h);
    for (const id of buildOrder()) {
      const p = parts.get(id);
      lines.push("1 " + p.color + " " + p.t.join(" ") + " " + p.r.join(" ") + " " + p.part + ".dat");
    }
    return lines.join("\n") + "\n";
  }
  // Presses every type-1 line of an export with parts taken from this kernel's pile.
  function importLDraw(text) {
    const want = [];
    for (const line of String(text).split(/\r?\n/)) {
      const f = line.trim().split(/\s+/);
      if (f[0] !== "1" || f.length < 15) continue;
      want.push({ color: Number(f[1]), t: f.slice(2, 5).map(Number), r: f.slice(5, 14).map(Number), part: f.slice(14).join(" ").replace(/\.dat$/i, "") });
    }
    let pending = want, placed = 0, progress = true;
    const failed = [];
    while (pending.length && progress) {
      progress = false;
      const next = [];
      for (const w of pending) {
        let inst = null;
        for (const p of parts.values()) if (p.where === "pile" && p.part === w.part && (!inst || (p.color === w.color && inst.color !== w.color))) inst = p;
        if (!inst) { failed.push({ line: w, reason: "P8: the pile holds no " + w.part }); continue; }
        apply({ op: "pick", id: inst.id });
        const res = apply({ op: "press", id: inst.id, t: w.t, r: w.r });
        if (res.ok) { placed++; progress = true; } else { apply({ op: "drop", id: inst.id }); next.push(Object.assign(w, { reason: res.reason })); }
      }
      pending = next;
    }
    return { placed, failed: failed.concat(pending.map((w) => ({ line: w, reason: w.reason }))) };
  }
  // Pose-keyed signature of the build: parts, poses and bond graph, free of instance ids.
  function signature() {
    const sig = (p) => p.part + "@" + p.t.join(",") + "/" + p.r.join(",");
    const P = [...parts.values()].filter((p) => p.where === "build").map(sig).sort();
    const B = [...bonds.values()].map((b) => sig(parts.get(b.a)) + "#" + b.aPort + ">" + sig(parts.get(b.b)) + "#" + b.bPort).sort();
    return { parts: P, bonds: B };
  }

  function invariants(extra = {}) {
    const results = [];
    const build = [...parts.values()].filter((p) => p.where === "build");
    // I1: recomputed from poses and boxes, pairwise through the spatial hash.
    let overlaps = [], pairs = 0;
    for (const p of parts.values()) {
      if (p.where === "hand") continue;
      const sp = solidOf.get(p.id), T = types.get(p.part);
      for (const oid of near(sp)) {
        if (oid === p.id) continue;
        const so = solidOf.get(oid);
        if (oid > p.id) { pairs++; if (boxesOverlap(sp, so)) overlaps.push(p.id + " x " + oid); }
        if (p.where !== "build") continue;
        for (let i = 0; i < T.ports.length; i++) {
          if (T.ports[i].gender !== "male") continue;
          const w = wPort(p, i);
          if (boxesOverlap(studBox(w.p, w.n), so)) {
            const b = bonds.get(p.id + ":" + i);
            if (!(b && b.b === oid)) overlaps.push("stud " + p.id + ":" + i + " in " + oid);
          }
        }
      }
    }
    results.push({ id: "I1", ok: overlaps.length === 0, detail: overlaps.length ? overlaps.slice(0, 8).join("; ") : pairs + " near pairs of " + (parts.size - (hand ? 1 : 0)) + " parts (build and pile) tested, 0 overlaps; a stud is inside another part only at a declared bond" });
    // I2: every bond re-measured; and no coincident compatible pair is missing from the record.
    let bad = [];
    for (const b of bonds.values()) {
      const A = parts.get(b.a), B = parts.get(b.b);
      if (!A || !B || A.where !== "build" || B.where !== "build") { bad.push("bond names a part outside the build"); continue; }
      const pa = types.get(A.part).ports[b.aPort], pb = types.get(B.part).ports[b.bPort];
      const wa = wPort(A, b.aPort), wb = wPort(B, b.bPort);
      if (!pa || !pb || !ruleFor(pa, pb)) bad.push(b.a + ":" + b.aPort + " not compatible with " + b.b + ":" + b.bPort);
      else if (Math.hypot(wa.p[0] - wb.p[0], wa.p[1] - wb.p[1], wa.p[2] - wb.p[2]) > tol) bad.push(b.a + ":" + b.aPort + " not coincident");
      else if (dot(wa.n, wb.n) > -ntol) bad.push(b.a + ":" + b.aPort + " normals not opposed");
    }
    let expected = 0;
    for (const [k, studs] of studIdx) for (const s of studs) for (const r of recIdx.get(k) || []) {
      if (r.id === s.id) continue;
      const A = parts.get(s.id), B = parts.get(r.id);
      if (!ruleFor(types.get(A.part).ports[s.port], types.get(B.part).ports[r.port])) continue;
      expected++;
      if (!bonds.has(s.id + ":" + s.port)) bad.push("unrecorded coincident pair " + s.id + ":" + s.port + " / " + r.id + ":" + r.port);
    }
    results.push({ id: "I2", ok: bad.length === 0, detail: bad.length ? bad.slice(0, 8).join("; ") : bonds.size + " bonds, each a male stud and a derived female receptor, coincident within " + tol + " LDU with opposed normals; " + expected + " coincident pairs found by a fresh scan" });
    // I3
    const g = groundedSet(), floating = build.filter((p) => !g.has(p.id)).map((p) => p.id);
    const comp = components();
    results.push({ id: "I3", ok: floating.length === 0, detail: floating.length ? "floating: " + floating.slice(0, 12).join(", ") : build.length + " parts in the build, all with a bond path to a part that rests on the floor; " + build.filter(restsOnFloor).length + " rest on the floor; bond graph has " + comp + " connected component(s)", components: comp });
    // I4
    const c = census(), same = Object.keys(census0).every((k) => census0[k] === c[k]) && parts.size === total;
    const where = { pile: 0, hand: 0, build: 0 };
    for (const p of parts.values()) where[p.where]++;
    results.push({ id: "I4", ok: same && where.hand <= 1, detail: "pile " + where.pile + " + hand " + where.hand + " + build " + where.build + " = " + parts.size + " (inventory at load: " + total + ")" });
    // I5 is a property of the source text; the page measures it and passes it in.
    results.push(Object.assign({ id: "I5", ok: null, detail: "not measured here" }, extra.I5 || {}));
    // I6: export, import into a fresh kernel with the same pile, compare parts, poses, bond graph.
    let i6 = { ok: true, detail: "" };
    if (!opts.shadow) {
      const shadow = createKernel(data, Object.assign({}, opts, { shadow: true }));
      const res = shadow.importLDraw(exportLDraw());
      const A = signature(), B = shadow.signature();
      const eq = A.parts.length === B.parts.length && A.bonds.length === B.bonds.length && A.parts.every((x, i) => x === B.parts[i]) && A.bonds.every((x, i) => x === B.bonds[i]);
      i6 = { ok: eq && res.failed.length === 0, detail: "export has " + A.parts.length + " lines; a fresh kernel pressed " + res.placed + " of them and reached " + B.bonds.length + " bonds (here: " + A.bonds.length + "); " + (eq ? "same parts, poses and bond graph" : "DIFFERENT") };
    } else i6.detail = "shadow kernel";
    results.push(Object.assign({ id: "I6" }, i6));
    const noReason = refusals.filter((r) => !r.reason || !r.refusedBy).length;
    results.push({ id: "I7", ok: noReason === 0, detail: refusals.length + " refused operations so far, " + noReason + " without a material reason" });
    return { ok: results.every((r) => r.ok !== false), rev, results };
  }
  function components() {
    const seen = new Set();
    let n = 0;
    for (const p of parts.values()) {
      if (p.where !== "build" || seen.has(p.id)) continue;
      n++;
      const q = [p.id]; seen.add(p.id);
      while (q.length) { const id = q.pop(); for (const k of bondsOf.get(id)) { const b = bonds.get(k), o = b.a === id ? b.b : b.a; if (!seen.has(o)) { seen.add(o); q.push(o); } } }
    }
    return n;
  }

  return {
    types, floor, apply, getState, invariants, exportLDraw, importLDraw, signature, buildOrder, components,
    log: () => opLog.map((e) => Object.assign({}, e)),
    refusals: () => refusals.slice(),
    part: (id) => parts.get(id),
    get rev() { return rev; },
    get hand() { return hand; },
    get total() { return total; },
    ports: (typeId) => (types.get(typeId) ? types.get(typeId).ports.map((p) => ({ type: p.type, gender: p.gender, p: p.p.slice(), n: p.n.slice(), derived: !!p.derived })) : null),
    pile: () => [...parts.values()].filter((p) => p.where === "pile"),
    pileCount: () => { const c = {}; for (const p of parts.values()) if (p.where === "pile") c[p.part] = (c[p.part] || 0) + 1; return c; },
    pileField: () => { let m = 0; for (const st of stacks) m = Math.max(m, Math.abs(st.x) + st.w, Math.abs(st.z) + st.d); return m; },
  };
}
