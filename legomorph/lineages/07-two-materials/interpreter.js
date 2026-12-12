// interpreter.js — the one generic interpreter of material contract files.
//
// A contract (JSON) names a unit of matter (`unit.model`), gives its numbers, and
// maps each hand action to a law (`answers.<action>.law`). This file holds the
// laws. It knows two units of matter: a rigid body with ports, and a field of
// cells. It does not know any material by name: no contract name, part id, or
// part family appears below. Every number and every refusal text is contract data.
//
// The narrow interface the tool sees (see README in LINEAGE.md):
//   touch(target)            does this matter answer at target? -> {d} | null
//   act(action, target, held)-> {ok, load?, events, bonds?} | {ok:false, reason, refusedBy}
//   settle()                 the matter's own rule after any action -> events
//   occupies(box) / topUnder(box) / yieldTo(box) / solidBoxes()   how matters meet
//   state() / invariants() / snapshot() / restore() / solids(held) / exportText() / probe(p)

// ---------- small math (LDraw frame: Y down, boxes are [minX,minY,minZ,maxX,maxY,maxZ]) ----------
const rot = (r, v) => [r[0] * v[0] + r[1] * v[1] + r[2] * v[2], r[3] * v[0] + r[4] * v[1] + r[5] * v[2], r[6] * v[0] + r[7] * v[1] + r[8] * v[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1];
function boxAt(b, t, r) {
  const p = add(rot(r, [b[0], b[1], b[2]]), t), q = add(rot(r, [b[3], b[4], b[5]]), t);
  return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.min(p[2], q[2]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.max(p[2], q[2])];
}
const overlapXZ = (a, b, e) => a[0] < b[3] - e && a[3] > b[0] + e && a[2] < b[5] - e && a[5] > b[2] + e;
const overlap = (a, b, e) => overlapXZ(a, b, e) && a[1] < b[4] - e && a[4] > b[1] + e;
function latticeRot(r) {
  if (!Array.isArray(r) || r.length !== 9) return null;
  const q = r.map(Math.round);
  if (r.some((v, i) => Math.abs(v - q[i]) > 1e-6)) return null;
  for (let i = 0; i < 3; i++) if (Math.abs(q[3 * i]) + Math.abs(q[3 * i + 1]) + Math.abs(q[3 * i + 2]) !== 1) return null;
  const det = q[0] * (q[4] * q[8] - q[5] * q[7]) - q[1] * (q[3] * q[8] - q[5] * q[6]) + q[2] * (q[3] * q[7] - q[4] * q[6]);
  return det === 1 ? q.map(v => v + 0) : null;
}
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hex = s => parseInt(String(s).replace('#', ''), 16);
function mix(a, b, t, shade = 1) {
  const ch = sh => Math.max(0, Math.min(255, Math.round((((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) * shade)));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
const num = v => +(+v).toFixed(4);

// ---------- what every material shares ----------
class Material {
  constructor(blueprint, world) {
    this.contract = blueprint.contract;
    this.name = this.contract.material;
    this.world = world;
    this.version = 0;
    this.issued = { n: 0, bare: 0 };
    this.laws = LAWS[this.contract.unit.model];
    this.checks = CHECKS[this.contract.unit.model];
  }
  others() { return this.world.materials.filter(m => m !== this); }
  refuse(cause) {
    const r = this.contract.refusals[cause] || this.contract.refusals['no-answer'] || {};
    this.issued.n++; if (!r.by) this.issued.bare++;
    return { ok: false, refusedBy: r.by, reason: `${r.by}: ${r.say}`, cause };
  }
  act(action, target, held) {
    const answer = this.contract.answers[action];
    if (!answer || !this.laws[answer.law]) return this.refuse('no-answer');
    this.prepare();
    const res = this.laws[answer.law].call(this, target || {}, held || null, answer);
    if (res.ok) this.version++;
    return res;
  }
  settle() {
    this.prepare();
    const sum = {};
    for (let guard = 0; guard < 64; guard++) {
      let any = false;
      for (const s of this.contract.settle) for (const e of this.laws[s.law].call(this, s)) { sum[e.type] = (sum[e.type] || 0) + e.n; any = true; }
      if (!any) break;
    }
    const events = Object.entries(sum).map(([type, n]) => ({ type, n }));
    if (events.length) this.version++;
    return events;
  }
  invariants() {
    this.prepare();
    return this.contract.invariants.map(inv => ({ id: inv.id, ...this.checks[inv.check].call(this, inv) }));
  }
  prepare() {}
}

// =====================================================================================
// Unit of matter 1: a rigid body with ports
// =====================================================================================
function deriveType(unit, name, row) {
  const g = unit.ports.given, d = unit.ports.derived, [px, , pz] = unit.lattice, b = row.b;
  const ports = (row[g.from] || []).map(p => ({ type: g.type, gender: g.gender, p: [...p], n: g.normal, shape: g.shape }));
  // the body is the box without the zone where given ports protrude
  const top = ports.length ? Math.max(...ports.map(q => q.p[1])) : b[1];
  // derived receptors: one per lattice cell of the bottom face of the box
  const nx = Math.round((b[3] - b[0]) / px), nz = Math.round((b[5] - b[2]) / pz);
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) ports.push({ type: d.type, gender: d.gender, p: [b[0] + px * (i + 0.5), b[4], b[2] + pz * (k + 0.5)], n: d.normal });
  return { name, box: b, body: [b[0], top, b[2], b[3], b[4], b[5]], ports, says: row.d };
}
const matches = (port, side) => port.type === side.type && port.gender === side.gender;
function compat(rules, p, q) {
  for (const rule of rules) {
    if (matches(p, rule.a) && matches(q, rule.b)) return { rule, flip: false };
    if (matches(q, rule.a) && matches(p, rule.b)) return { rule, flip: true };
  }
  return null;
}

class PortedBodies extends Material {
  constructor(blueprint, world, init) {
    super(blueprint, world);
    const u = this.contract.unit;
    this.tol = u.tolerance;
    this.types = {};
    for (const [name, row] of Object.entries(blueprint.deps.catalog.parts)) this.types[name] = deriveType(u, name, row);
    this.units = new Map();
    this.bonds = [];
    if (init && init.heap) this.heap(init.heap);
    this.total = this.units.size;
  }
  // the pile: parts let go one by one over a region; each lies how weight left it
  heap(h) {
    const rng = mulberry(this.world.seed * 7919 + 17), made = [];
    let seq = 0;
    for (const row of h.units) for (let c = 0; c < row.n; c++) {
      seq++;
      const U = { id: this.contract.unit.idPrefix + seq, part: row.part, color: h.colors[(seq - 1) % h.colors.length], t: [0, -1e5, 0], r: IDENT, held: true, pressed: false, home: null };
      this.units.set(U.id, U); made.push(U);
    }
    const order = made.map((U, i) => [rng(), i]).sort((a, b) => a[0] - b[0]).map(e => made[e[1]]);
    const q = this.contract.unit.lattice[0] / 2;
    for (const U of order) {
      const turns = Math.floor(rng() * 4), r = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0, -1, 0, 0], [-1, 0, 0, 0, 1, 0, 0, 0, -1], [0, 0, -1, 0, 1, 0, 1, 0, 0]][turns];
      const x = Math.round((h.region[0] + rng() * (h.region[2] - h.region[0])) / q) * q + Math.round((rng() - 0.5) * 6);
      const z = Math.round((h.region[1] + rng() * (h.region[3] - h.region[1])) / q) * q + Math.round((rng() - 0.5) * 6);
      U.r = r; U.t = this.restPose(U, r, x, z, 0); U.held = false; U.home = { t: [...U.t], r: [...U.r] };
    }
  }
  type(U) { return this.types[U.part]; }
  full(U) { return boxAt(this.type(U).box, U.t, U.r); }
  body(U) { return boxAt(this.type(U).body, U.t, U.r); }
  worldPorts(U, t = U.t, r = U.r) { return this.type(U).ports.map(q => ({ p: add(rot(r, q.p), t), n: rot(r, q.n), q })); }
  bondsOf(U) { return this.bonds.filter(b => b.a === U.id || b.b === U.id); }
  unitAt(target) {
    if (target.id != null) return this.units.get(target.id) || null;
    if (target.p) for (const U of this.units.values()) {
      if (U.held) continue;
      const f = this.full(U), p = target.p;
      if (p[0] >= f[0] - 1 && p[0] <= f[3] + 1 && p[1] >= f[1] - 1 && p[1] <= f[4] + 1 && p[2] >= f[2] - 1 && p[2] <= f[5] + 1) return U;
    }
    return null;
  }
  heldUnit(held, target) {
    if (!held || held.material !== this) return null;
    const U = this.units.get(held.id);
    return U && (target.id == null || target.id === U.id) ? U : null;
  }
  // where a body let go above (x, z) comes to rest: on the highest thing under its footprint
  restPose(U, r, x, z, hover) {
    const b = boxAt(this.type(U).body, [x, 0, z], r);
    let top = this.world.floorY;
    for (const V of this.units.values()) {
      if (V === U || V.held) continue;
      const vf = this.full(V);
      if (overlapXZ(b, vf, this.tol)) top = Math.min(top, vf[1]);
    }
    const sky = [b[0], -1e6, b[2], b[3], -1e6 + 1, b[5]];
    for (const m of this.others()) { const y = m.topUnder(sky); if (y != null) top = Math.min(top, y); }
    return [x, top - b[4] - hover, z];
  }
  components() {
    const live = [...this.units.values()].filter(U => !U.held), parent = new Map(live.map(U => [U.id, U.id]));
    const find = a => { while (parent.get(a) !== a) { parent.set(a, parent.get(parent.get(a))); a = parent.get(a); } return a; };
    for (const b of this.bonds) if (parent.has(b.a) && parent.has(b.b)) parent.set(find(b.a), find(b.b));
    const groups = new Map();
    for (const U of live) { const k = find(U.id); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(U); }
    const of = new Map();
    for (const g of groups.values()) for (const U of g) of.set(U.id, g);
    return { list: [...groups.values()], of };
  }
  onFloor(U) { return Math.abs(this.body(U)[4] - this.world.floorY) <= this.tol; }
  where(U, comps) {
    if (U.held) return 'hand';
    const g = comps.of.get(U.id);
    return g.some(V => this.onFloor(V)) && (g.length > 1 || U.pressed) ? 'build' : 'pile';
  }
  dropOf(members) {
    const inside = new Set(members);
    let drop = Infinity;
    for (const U of members) {
      const B = this.body(U);
      drop = Math.min(drop, this.world.floorY - B[4]);
      for (const V of this.units.values()) {
        if (V.held || inside.has(V)) continue;
        const vf = this.full(V);
        if (overlapXZ(B, vf, this.tol) && vf[1] >= B[4] - this.tol) drop = Math.min(drop, vf[1] - B[4]);
      }
      for (const m of this.others()) { const y = m.topUnder(B); if (y != null) drop = Math.min(drop, y - B[4]); }
    }
    return drop;
  }
  coincident(U, t, r) {
    const out = [], mine = this.worldPorts(U, t, r), myFull = boxAt(this.type(U).box, t, r), rules = this.contract.unit.rules;
    for (const V of this.units.values()) {
      if (V === U || V.held || !overlap(myFull, this.full(V), -this.tol)) continue;
      const theirs = this.worldPorts(V);
      mine.forEach((a, i) => theirs.forEach((b, j) => {
        const c = compat(rules, a.q, b.q);
        if (!c || dist(a.p, b.p) > this.tol || dot(a.n, b.n) > -0.999) return;
        out.push(c.flip ? { a: V.id, aPort: j, b: U.id, bPort: i, joint: c.rule.joint } : { a: U.id, aPort: i, b: V.id, bPort: j, joint: c.rule.joint });
      }));
    }
    return out;
  }
  // the one placement rule: exclusion, then clutch, then weight
  tryPlace(U, t, r) {
    const type = this.type(U), myBody = boxAt(type.body, t, r), myFull = boxAt(type.box, t, r), tol = this.tol;
    const near = [...this.units.values()].filter(V => V !== U && !V.held);
    for (const V of near) if (overlap(myBody, this.body(V), tol)) return this.refuse('volume');
    const bonds = this.coincident(U, t, r);
    for (const V of near) {
      if (!(overlap(myBody, this.full(V), tol) || overlap(myFull, this.body(V), tol))) continue;
      if (!bonds.some(b => b.a === V.id || b.b === V.id)) return this.refuse('no-ports');
    }
    const events = [];
    for (const m of this.others()) if (m.occupies(myFull)) {
      if (!m.yieldTo(myFull)) return this.refuse('volume');
      events.push({ type: 'yield', n: 1 });
    }
    let pressed = true;
    if (!bonds.length) {
      const bottom = myBody[4];
      if (Math.abs(bottom - this.world.floorY) <= tol) events.push({ type: 'rest', n: 1 });
      else if (near.some(V => overlapXZ(myBody, this.full(V), tol) && (Math.abs(this.full(V)[1] - bottom) <= tol || Math.abs(this.body(V)[1] - bottom) <= tol))) return this.refuse('no-ports');
      else if (this.others().some(m => { const y = m.topUnder(myBody); return y != null && Math.abs(y - bottom) <= tol; })) { events.push({ type: 'rest', n: 1 }); pressed = false; }
      else return this.refuse('floating');
    } else events.unshift({ type: 'bond', n: bonds.length });
    U.t = t.map(num); U.r = r; U.held = false; U.pressed = pressed;
    this.bonds.push(...bonds);
    return { ok: true, load: null, bonds: bonds.map(b => ({ ...b })), events };
  }
  // ----- how this matter meets other matter -----
  touch(target) {
    if (target.id != null) return this.units.has(target.id) ? { d: 0 } : null;
    return target.p && this.unitAt(target) ? { d: 0 } : null;
  }
  occupies(box) { for (const U of this.units.values()) if (!U.held && overlap(box, this.body(U), this.tol)) return true; return false; }
  topUnder(box) {
    let top = null;
    for (const U of this.units.values()) {
      if (U.held) continue;
      const f = this.full(U);
      if (overlapXZ(box, f, this.tol) && f[1] >= box[4] - this.tol && (top == null || f[1] < top)) top = f[1];
    }
    return top;
  }
  yieldTo() { return false; }
  solidBoxes() { return [...this.units.values()].filter(U => !U.held).map(U => this.full(U)); }
  probe(p) { const U = this.unitAt({ p }); return U ? { material: this.name, id: U.id, part: U.part } : null; }
  // ----- records -----
  state() {
    const comps = this.components(), ex = this.contract.export;
    return {
      [ex.units]: [...this.units.values()].map(U => ({ id: U.id, part: U.part, color: U.color, t: U.t.map(num), r: [...U.r], where: this.where(U, comps) })),
      [ex.bonds]: this.bonds.map(b => ({ ...b })),
    };
  }
  describe() { return { material: this.name, model: this.contract.unit.model, types: this.types }; }
  snapshot() { return { units: [...this.units.values()].map(U => ({ ...U, t: [...U.t], r: [...U.r], home: U.home && { t: [...U.home.t], r: [...U.home.r] } })), bonds: this.bonds.map(b => ({ ...b })) }; }
  restore(s) { this.units = new Map(s.units.map(U => [U.id, { ...U, t: [...U.t], r: [...U.r] }])); this.bonds = s.bonds.map(b => ({ ...b })); this.version++; }
  exportText() {
    if (!this.contract.export.ldraw) return '';
    const comps = this.components(), lines = [];
    for (const U of this.units.values()) {
      lines.push(`0 !UNIT ${U.id} ${this.where(U, comps)}`);
      lines.push(`1 ${U.color} ${U.t.map(num).join(' ')} ${U.r.join(' ')} ${U.part}.dat`);
    }
    return lines.join('\n');
  }
  importText(text) {
    const out = []; let meta = null;
    for (const line of text.split('\n')) {
      const k = line.trim().split(/\s+/);
      if (k[0] === '0' && k[1] === '!UNIT') meta = { id: k[2], where: k[3] };
      if (k[0] === '1' && k.length >= 15) {
        out.push({ id: meta ? meta.id : `u${out.length}`, held: !!meta && meta.where === 'hand', color: +k[1], t: k.slice(2, 5).map(Number), r: k.slice(5, 14).map(Number), part: k[14].replace(/\.dat$/i, '') });
        meta = null;
      }
    }
    return out;
  }
  solids() {
    const boxes = [], cyls = [], look = this.contract.look;
    for (const U of this.units.values()) {
      const color = hex(look.colors[U.color] || '#888888');
      boxes.push({ box: this.body(U), color, held: U.held });
      for (const w of this.worldPorts(U)) if (w.q.shape) cyls.push({ p: w.p, n: w.n, radius: w.q.shape.radius, height: w.q.shape.height, color, held: U.held });
    }
    return { boxes, cyls };
  }
}

const LAWS = {}, CHECKS = {};

LAWS['ported-body'] = {
  lift(target, held) {
    if (held) return this.refuse('hand-full');
    const U = this.unitAt(target);
    if (!U) return this.refuse('nothing');
    if (U.held) return this.refuse('in-hand');
    const ports = this.worldPorts(U);
    for (const b of this.bondsOf(U)) if (ports[b.a === U.id ? b.aPort : b.bPort].n[1] < -0.5) return this.refuse('held-above');
    const n = this.bondsOf(U).length;
    this.bonds = this.bonds.filter(b => b.a !== U.id && b.b !== U.id);
    U.held = true; U.pressed = false;
    return { ok: true, load: { material: this, id: U.id }, events: [{ type: 'lift', n: 1 }, ...(n ? [{ type: 'unbond', n }] : [])] };
  },
  detach(target, held) {
    if (held) return this.refuse('hand-full');
    const U = this.unitAt(target);
    if (!U) return this.refuse('nothing');
    if (U.held) return this.refuse('in-hand');
    const n = this.bondsOf(U).length;
    if (!n && this.where(U, this.components()) !== 'build') return this.refuse('no-bond');
    this.bonds = this.bonds.filter(b => b.a !== U.id && b.b !== U.id);
    U.held = true; U.pressed = false;
    return { ok: true, load: { material: this, id: U.id }, events: [...(n ? [{ type: 'unbond', n }] : []), { type: 'lift', n: 1 }] };
  },
  move(target, held, answer) {
    const U = this.heldUnit(held, target);
    if (!U) return this.refuse('not-in-hand');
    const r = target.r ? latticeRot(target.r) : U.r;
    if (!r) return this.refuse('pose');
    const q = this.contract.unit.lattice[0] / 2;
    U.t = target.t ? target.t.map(num) : target.p ? this.restPose(U, r, Math.round(target.p[0] / q) * q, Math.round(target.p[2] / q) * q, answer.hover) : U.t;
    U.r = r;
    return { ok: true, load: { ...held }, events: [{ type: 'carry', n: 1 }] };
  },
  release(target, held) {
    const U = this.heldUnit(held, target);
    if (!U) return this.refuse('not-in-hand');
    const at = target.home && U.home ? U.home : { t: target.t || target.p || U.t, r: target.r ? latticeRot(target.r) : U.r };
    if (!at.r) return this.refuse('pose');
    U.r = at.r; U.t = this.restPose(U, U.r, at.t[0], at.t[2], 0).map(num); U.held = false; U.pressed = false;
    return { ok: true, load: null, events: [{ type: 'release', n: 1 }] };
  },
  seat(target, held, answer) {
    const tol = this.tol;
    if (held) { // a part in the hand is pressed on at a pose
      const U = this.heldUnit(held, target);
      if (!U) return this.refuse('not-in-hand');
      const r = target.r ? latticeRot(target.r) : U.r;
      if (!r) return this.refuse('pose');
      if (target.t) return this.tryPlace(U, target.t, r);
      // no pose given: press straight down from where the hand is, to the deepest pose the material accepts
      const q = this.contract.unit.lattice[0] / 2, at = target.p || U.t, x = Math.round(at[0] / q) * q, z = Math.round(at[2] / q) * q;
      const b = boxAt(this.type(U).body, [x, 0, z], r), ys = new Set([this.world.floorY]);
      for (const V of this.units.values()) if (V !== U && !V.held && overlapXZ(b, this.full(V), tol)) { ys.add(this.full(V)[1]); ys.add(this.body(V)[1]); }
      let last = null;
      for (const y of [...ys].sort((a, c) => c - a)) {
        const snap = this.snapshot(), res = this.tryPlace(U, [x, y - b[4], z], r);
        if (res.ok) return res;
        this.restore(snap); last = last || res;
      }
      return last;
    }
    const U = this.unitAt(target);
    if (!U) return this.refuse('nothing');
    const dir = target.dir || [0, 1, 0];
    if (Math.abs(dir[0]) > 0.5 || Math.abs(dir[2]) > 0.5) { // sideways push on a part that lies in the world
      if (this.bondsOf(U).length) return this.refuse('bond-holds');
      const t = [U.t[0] + Math.sign(Math.round(dir[0])) * answer.slide, U.t[1], U.t[2] + Math.sign(Math.round(dir[2])) * answer.slide];
      const body = boxAt(this.type(U).body, t, U.r), full = boxAt(this.type(U).box, t, U.r);
      for (const V of this.units.values()) if (V !== U && !V.held && (overlap(body, this.full(V), tol) || overlap(full, this.body(V), tol))) return this.refuse('rigid');
      for (const m of this.others()) if (m.occupies(full)) return this.refuse('rigid');
      U.t = t; U.pressed = false;
      return { ok: true, events: [{ type: 'slide', n: 1 }] };
    }
    // downward push on a part that lies loose: it seats where ports line up under it
    const mine = this.worldPorts(U), rules = this.contract.unit.rules, full = this.full(U);
    let dy = Infinity;
    for (const V of this.units.values()) {
      if (V === U || V.held || !overlapXZ(full, this.full(V), -tol)) continue;
      for (const a of mine) for (const b of this.worldPorts(V)) {
        if (!compat(rules, a.q, b.q) || dot(a.n, b.n) > -0.999 || Math.abs(a.p[0] - b.p[0]) > tol || Math.abs(a.p[2] - b.p[2]) > tol) continue;
        const d = b.p[1] - a.p[1];
        if (d > tol && d <= answer.seatDepth + tol) dy = Math.min(dy, d);
      }
    }
    if (dy < Infinity) return this.tryPlace(U, [U.t[0], U.t[1] + dy, U.t[2]], U.r);
    if (this.bondsOf(U).length || U.pressed) return this.refuse('rigid-seated');
    if (this.onFloor(U)) { U.pressed = true; return { ok: true, events: [{ type: 'rest', n: 1 }] }; }
    return this.refuse('no-ports');
  },
  'fall-until-held'() {
    const events = [];
    for (let guard = 0; guard < this.units.size + 8; guard++) {
      let moved = false;
      const list = this.components().list.sort((a, b) => Math.max(...b.map(U => this.body(U)[4])) - Math.max(...a.map(U => this.body(U)[4])));
      for (const members of list) {
        const drop = this.dropOf(members);
        if (drop > this.tol && drop < Infinity) {
          for (const U of members) { U.t = [U.t[0], num(U.t[1] + drop), U.t[2]]; U.pressed = false; }
          events.push({ type: 'fall', n: members.length }); moved = true;
        }
      }
      if (!moved) break;
    }
    return events;
  },
};

CHECKS['ported-body'] = {
  'no-overlap'() {
    const live = [...this.units.values()].filter(U => !U.held), bad = [];
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const A = live[i], B = live[j];
      if (overlap(this.body(A), this.body(B), this.tol)) bad.push(`${A.id}/${B.id} bodies`);
      else if ((overlap(this.body(A), this.full(B), this.tol) || overlap(this.full(A), this.body(B), this.tol)) && !this.bonds.some(b => (b.a === A.id && b.b === B.id) || (b.a === B.id && b.b === A.id))) bad.push(`${A.id}/${B.id} protrusion without bond`);
    }
    for (const U of live) for (const m of this.others()) if (m.occupies(this.full(U))) bad.push(`${U.id}/${m.name}`);
    return { ok: !bad.length, detail: bad.length ? bad.slice(0, 6).join('; ') : `${live.length} parts, ${live.length * (live.length - 1) / 2} pairs, 0 overlaps` };
  },
  'bonds-true'() {
    const bad = [];
    for (const b of this.bonds) {
      const A = this.units.get(b.a), B = this.units.get(b.b);
      const pa = A && this.worldPorts(A)[b.aPort], pb = B && this.worldPorts(B)[b.bPort];
      if (!pa || !pb || A.held || B.held || !compat(this.contract.unit.rules, pa.q, pb.q) || dist(pa.p, pb.p) > this.tol || dot(pa.n, pb.n) > -0.999) bad.push(`${b.a}:${b.aPort}-${b.b}:${b.bPort}`);
    }
    return { ok: !bad.length, detail: bad.length ? bad.slice(0, 6).join('; ') : `${this.bonds.length} bonds, all compatible, coincident, opposed` };
  },
  grounded() {
    const comps = this.components(); let build = 0, floating = 0, cut = 0;
    for (const g of comps.list) {
      if (this.dropOf(g) > this.tol) floating += g.length;
      for (const U of g) if (this.where(U, comps) === 'build') { build++; if (!g.some(V => this.onFloor(V))) cut++; }
    }
    return { ok: !floating && !cut, detail: `${build} build parts with a bond path to the floor, ${floating} floating, ${cut} cut off` };
  },
  conserved() { return { ok: this.units.size === this.total, detail: `${this.units.size} of ${this.total} parts` }; },
  'no-id-branch'() { return { ok: true, detail: `STRUCTURAL: ${Object.keys(this.types).length} part types through one derivation; grep in check-separation.cjs` }; },
  roundtrip() {
    const back = this.importText(this.exportText()), live = [...this.units.values()];
    if (back.length !== live.length) return { ok: false, detail: `${back.length} lines for ${live.length} parts` };
    const twin = Object.create(PortedBodies.prototype);
    Object.assign(twin, { contract: this.contract, world: this.world, tol: this.tol, types: this.types, bonds: [], units: new Map(back.map(u => [u.id, { ...u, pressed: false }])) });
    const key = b => [`${b.a}:${b.aPort}`, `${b.b}:${b.bPort}`].sort().join('~'), found = new Set();
    for (const U of twin.units.values()) if (!U.held) for (const b of twin.coincident(U, U.t, U.r)) found.add(key(b));
    const have = new Set(this.bonds.map(key));
    const poses = live.every((U, i) => back[i].part === U.part && back[i].color === U.color && dist(back[i].t, U.t) < 1e-3 && back[i].r.every((v, k) => v === U.r[k]));
    const same = found.size === have.size && [...have].every(k => found.has(k));
    return { ok: poses && same, detail: `${back.length} parts, ${have.size} bonds recorded, ${found.size} found again from poses` };
  },
  reasons() { return { ok: this.issued.bare === 0, detail: `${this.issued.n} refusals, ${this.issued.bare} without a property` }; },
};

// =====================================================================================
// Unit of matter 2: a field of cells
// =====================================================================================
class CellField extends Material {
  constructor(blueprint, world, init) {
    super(blueprint, world);
    const u = this.contract.unit, N = this.contract.numbers;
    this.N = N;
    [this.w, this.h, this.d] = u.cell;
    [this.x0, this.z0] = init.origin;
    [this.nx, this.ny, this.nz] = init.size;
    const n = this.nx * this.ny * this.nz;
    this.fill = new Uint8Array(n); this.comp = new Float32Array(n); this.block = new Uint8Array(n);
    const tan = Math.tan(N.repose.degrees * Math.PI / 180);
    this.nei = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([di, dk]) => ({ di, dk, step: Math.max(1, Math.floor(tan * Math.hypot(di * this.w, dk * this.d) / this.h + 1e-9)) }));
    for (let j = 0; j < (init.bed || 0); j++) for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) { this.fill[this.idx(i, j, k)] = 1; this.comp[this.idx(i, j, k)] = N.compaction.start; }
    for (const p of init.pours || []) { const c = this.cellOf([p.at[0], 0, p.at[1]]); this.pourInto(c[0], c[2], p.cells, [1, 0, 1]); }
    this.inHand = 0;
    this.total = this.count();
  }
  idx(i, j, k) { return (j * this.nz + k) * this.nx + i; }
  inXZ(i, k) { return i >= 0 && k >= 0 && i < this.nx && k < this.nz; }
  cellOf(p) { return [Math.floor((p[0] - this.x0) / this.w), Math.floor((this.world.floorY - p[1]) / this.h), Math.floor((p[2] - this.z0) / this.d)]; }
  free(i, j, k) { const c = this.idx(i, j, k); return !this.fill[c] && !this.block[c]; }
  colTop(i, k, solid) { for (let j = this.ny - 1; j >= 0; j--) { const c = this.idx(i, j, k); if (this.fill[c] || (solid && this.block[c])) return j; } return -1; }
  count() { let n = 0; for (let c = 0; c < this.fill.length; c++) n += this.fill[c]; return n; }
  span(c) { return Math.floor(this.N.span.base + this.N.span.gain * c + 1e-9); }
  loose(c) { return this.comp[c] < this.N.repose.looseBelow; }
  cols(ic, kc, reach) {
    const hx = Math.floor(reach[0] / 2), hz = Math.floor(reach[2] / 2), out = [];
    for (let r = 0; r <= Math.max(hx, hz); r++) for (let k = kc - hz; k <= kc + hz; k++) for (let i = ic - hx; i <= ic + hx; i++) if (Math.max(Math.abs(i - ic), Math.abs(k - kc)) === r && this.inXZ(i, k)) out.push([i, k]);
    return out;
  }
  // other matter in the tray: cells it covers cannot hold cells and act as ground for the cells above
  prepare() {
    this.block.fill(0);
    const e = 0.01, fy = this.world.floorY;
    for (const m of this.others()) for (const b of m.solidBoxes()) {
      const i0 = Math.max(0, Math.ceil((b[0] - this.x0 + e) / this.w - 0.5)), i1 = Math.min(this.nx - 1, Math.floor((b[3] - this.x0 - e) / this.w - 0.5));
      const k0 = Math.max(0, Math.ceil((b[2] - this.z0 + e) / this.d - 0.5)), k1 = Math.min(this.nz - 1, Math.floor((b[5] - this.z0 - e) / this.d - 0.5));
      const j0 = Math.max(0, Math.ceil((fy - b[4] + e) / this.h - 0.5)), j1 = Math.min(this.ny - 1, Math.floor((fy - b[1] - e) / this.h - 0.5));
      for (let j = j0; j <= j1; j++) for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) this.block[this.idx(i, j, k)] = 1;
    }
  }
  range(box) {
    const e = 0.01, fy = this.world.floorY;
    return {
      i0: Math.max(0, Math.floor((box[0] - this.x0 + e) / this.w)), i1: Math.min(this.nx - 1, Math.ceil((box[3] - this.x0 - e) / this.w) - 1),
      k0: Math.max(0, Math.floor((box[2] - this.z0 + e) / this.d)), k1: Math.min(this.nz - 1, Math.ceil((box[5] - this.z0 - e) / this.d) - 1),
      j0: Math.max(0, Math.floor((fy - box[4] + e) / this.h)), j1: Math.min(this.ny - 1, Math.ceil((fy - box[1] - e) / this.h) - 1),
    };
  }
  toppleTarget(i, j, k) {
    let best = null;
    const start = (i * 7 + k * 13 + j * 5) & 7;
    for (let q = 0; q < 8; q++) {
      const nb = this.nei[(start + q) & 7], i2 = i + nb.di, k2 = k + nb.dk;
      if (!this.inXZ(i2, k2) || !this.free(i2, j, k2)) continue;
      let land = j;
      while (land > 0 && this.free(i2, land - 1, k2)) land--;
      const over = (j - land) - nb.step;
      if (over >= 0 && (!best || over > best.over)) best = { i: i2, j: land, k: k2, over };
    }
    return best;
  }
  moveCell(a, b, comp) { this.fill[a] = 0; this.fill[b] = 1; this.comp[b] = comp == null ? this.comp[a] : comp; this.comp[a] = 0; }
  pourInto(ic, kc, n, reach) {
    const cols = this.cols(ic, kc, reach); let placed = 0, miss = 0;
    for (let q = 0; placed < n && miss < cols.length; q++) {
      const [i, k] = cols[q % cols.length]; let j = this.colTop(i, k, true) + 1;
      if (j >= this.ny) { miss++; continue; }
      miss = 0; placed++;
      let c = this.idx(i, j, k), at = [i, j, k];
      this.fill[c] = 1; this.comp[c] = this.N.compaction.start;
      for (let guard = 0; guard < 200 && this.loose(c); guard++) {
        const tgt = this.toppleTarget(at[0], at[1], at[2]);
        if (!tgt) break;
        const c2 = this.idx(tgt.i, tgt.j, tgt.k);
        this.moveCell(c, c2); c = c2; at = [tgt.i, tgt.j, tgt.k];
      }
    }
    return placed;
  }
  heldRun() { // per layer, which cells hold: on matter, or within their span of a cell on matter
    const out = [], size = this.nx * this.nz;
    for (let j = 1; j < this.ny; j++) {
      const d = new Int16Array(size).fill(-1), queue = [];
      for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
        const c = this.idx(i, j, k), under = this.idx(i, j - 1, k);
        if (this.fill[c] && (this.fill[under] || this.block[under])) { d[k * this.nx + i] = 0; queue.push([i, k]); }
      }
      for (let q = 0; q < queue.length; q++) {
        const [i, k] = queue[q], nd = d[k * this.nx + i] + 1;
        for (let s = 0; s < 4; s++) {
          const i2 = i + this.nei[s].di, k2 = k + this.nei[s].dk;
          if (!this.inXZ(i2, k2) || d[k2 * this.nx + i2] >= 0) continue;
          const c = this.idx(i2, j, k2);
          if (this.fill[c] && nd <= this.span(this.comp[c])) { d[k2 * this.nx + i2] = nd; queue.push([i2, k2]); }
        }
      }
      out.push({ j, d });
      if (this.onLayer && this.onLayer(j, d) === false) break;
    }
    return out;
  }
  // ----- how this matter meets other matter -----
  touch(target) {
    if (!target.p) return null;
    const [i, j, k] = this.cellOf(target.p);
    if (!this.inXZ(i, k)) return null;
    if (j >= 0 && j < this.ny && this.fill[this.idx(i, j, k)]) return { d: 0 };
    let top = -1;
    for (const [i2, k2] of this.cols(i, k, [3, 0, 3])) top = Math.max(top, this.colTop(i2, k2));
    return top < 0 ? null : { d: 1 + Math.abs(j - top) * this.h };
  }
  occupies(box) {
    const r = this.range(box);
    for (let j = r.j0; j <= r.j1; j++) for (let k = r.k0; k <= r.k1; k++) for (let i = r.i0; i <= r.i1; i++) if (this.fill[this.idx(i, j, k)]) return true;
    return false;
  }
  topUnder(box) {
    const r = this.range(box), fy = this.world.floorY;
    const jmax = Math.min(this.ny - 1, Math.floor((fy - box[4] + 0.01) / this.h) - 1);
    let best = -1;
    for (let k = r.k0; k <= r.k1; k++) for (let i = r.i0; i <= r.i1; i++) for (let j = jmax; j > best; j--) if (this.fill[this.idx(i, j, k)]) { best = j; break; }
    return best < 0 ? null : fy - (best + 1) * this.h;
  }
  yieldTo(box) {
    const Y = this.N.yield;
    if (!Y) return false;
    const r = this.range(box); let displaced = 0;
    const ring = [];
    for (let k = r.k0 - 1; k <= r.k1 + 1; k++) for (let i = r.i0 - 1; i <= r.i1 + 1; i++) if (this.inXZ(i, k) && (i < r.i0 || i > r.i1 || k < r.k0 || k > r.k1)) ring.push([i, k]);
    if (!ring.length) return false;
    for (let j = r.j0; j <= r.j1; j++) for (let k = r.k0; k <= r.k1; k++) for (let i = r.i0; i <= r.i1; i++) { const c = this.idx(i, j, k); if (this.fill[c]) { this.fill[c] = 0; this.comp[c] = 0; displaced++; } }
    const pack = (i, k, from) => { for (let j = Math.max(0, from); j < this.ny; j++) { const c = this.idx(i, j, k); if (this.fill[c]) this.comp[c] = Math.max(this.comp[c], Y.compact); } };
    for (let k = r.k0; k <= r.k1; k++) for (let i = r.i0; i <= r.i1; i++) for (let j = r.j0 - 1; j >= Math.max(0, r.j0 - Y.depth); j--) { const c = this.idx(i, j, k); if (this.fill[c]) this.comp[c] = Math.max(this.comp[c], Y.compact); }
    for (let q = 0, miss = 0; displaced > 0 && miss < ring.length; q++) {
      const [i, k] = ring[q % ring.length], j = this.colTop(i, k, true) + 1;
      if (j >= this.ny) { miss++; continue; }
      miss = 0; displaced--;
      this.fill[this.idx(i, j, k)] = 1;
    }
    for (const [i, k] of ring) pack(i, k, r.j0 - Y.depth);
    this.inHand += displaced; // nowhere to go: counted, so mass stays honest
    this.version++;
    return true;
  }
  solidBoxes() { return []; }
  probe(p) {
    const [i, j, k] = this.cellOf(p);
    if (!this.inXZ(i, k) || j < 0 || j >= this.ny) return null;
    const c = this.idx(i, j, k);
    return { material: this.name, cell: [i, j, k], filled: !!this.fill[c], compaction: num(this.comp[c]) };
  }
  // ----- records -----
  state() {
    let cells = 0, packed = 0, sum = 0, covered = 0;
    const heights = [];
    for (let k = 0; k < this.nz; k++) {
      const row = [];
      for (let i = 0; i < this.nx; i++) {
        let roof = false, top = 0;
        for (let j = this.ny - 1; j >= 0; j--) {
          const c = this.idx(i, j, k);
          if (this.fill[c]) { cells++; sum += this.comp[c]; if (!this.loose(c)) packed++; if (!roof) top = j + 1; roof = true; } else if (roof && !this.block[c]) covered++;
        }
        row.push(top);
      }
      heights.push(row);
    }
    return { [this.contract.export.as]: { units: 'LDU', origin: [this.x0, this.world.floorY, this.z0], cell: [this.w, this.h, this.d], size: [this.nx, this.ny, this.nz], cells, inHand: this.inHand, loose: cells - packed, packed, meanCompaction: num(cells ? sum / cells : 0), coveredVoids: covered, heights } };
  }
  describe() { return { material: this.name, model: this.contract.unit.model, numbers: this.N, steps: this.nei }; }
  snapshot() { return { fill: this.fill.slice(), comp: this.comp.slice(), inHand: this.inHand }; }
  restore(s) { this.fill.set(s.fill); this.comp.set(s.comp); this.inHand = s.inHand; this.version++; }
  exportText() { return ''; }
  solids(held) {
    const boxes = [], look = this.contract.look, lo = hex(look.loose), hi = hex(look.packed), fy = this.world.floorY;
    const open = (i, j, k) => j >= this.ny || !this.inXZ(i, k) || !this.fill[this.idx(i, j, k)];
    for (let j = 0; j < this.ny; j++) for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
      const c = this.idx(i, j, k);
      if (!this.fill[c]) continue;
      if (!(open(i, j + 1, k) || open(i + 1, j, k) || open(i - 1, j, k) || open(i, j, k + 1) || open(i, j, k - 1) || (j > 0 && open(i, j - 1, k)))) continue;
      const x = this.x0 + i * this.w, z = this.z0 + k * this.d, shade = 0.94 + 0.1 * (((c * 2654435761) >>> 0) / 4294967296);
      boxes.push({ box: [x, fy - (j + 1) * this.h, z, x + this.w, fy - j * this.h, z + this.d], color: mix(lo, hi, this.comp[c], shade) });
    }
    const X1 = this.x0 + this.nx * this.w, Z1 = this.z0 + this.nz * this.d, rim = hex(look.rim), t = 4, up = fy - 8;
    boxes.push({ box: [this.x0 - t, up, this.z0 - t, X1 + t, fy, this.z0], color: rim, fixed: true }, { box: [this.x0 - t, up, Z1, X1 + t, fy, Z1 + t], color: rim, fixed: true },
      { box: [this.x0 - t, up, this.z0, this.x0, fy, Z1], color: rim, fixed: true }, { box: [X1, up, this.z0, X1 + t, fy, Z1], color: rim, fixed: true });
    if (held && held.material === this) {
      const m = Math.min(held.n, 27), s = 5;
      for (let q = 0; q < m; q++) {
        const x = held.at[0] + ((q % 3) - 1.5) * s, z = held.at[2] + ((Math.floor(q / 3) % 3) - 1.5) * s, y = held.at[1] - Math.floor(q / 9) * s;
        boxes.push({ box: [x, y - s, z, x + s, y, z + s], color: lo, held: true });
      }
    }
    return { boxes, cyls: [] };
  }
}

LAWS['cell-field'] = {
  scoop(target, held, answer) { return this.remove(target, held, answer, 'scoop'); },
  dig(target, held, answer) { return this.remove(target, held, answer, 'dig'); },
  move(target, held, answer) {
    if (!held || held.material !== this) return this.refuse('not-in-hand');
    const p = target.t || target.p;
    return { ok: true, load: { ...held, at: p ? [p[0], p[1] - (target.t ? 0 : answer.hover), p[2]] : held.at }, events: [{ type: 'carry', n: 1 }] };
  },
  pour(target, held, answer) {
    if (!held || held.material !== this) return this.refuse('not-in-hand');
    const p = target.home ? held.home : (target.p || target.t || held.at), [i, , k] = this.cellOf(p);
    if (!this.inXZ(i, k)) return this.refuse('outside');
    const placed = this.pourInto(i, k, held.n, answer.reach);
    if (!placed) return this.refuse('full');
    this.inHand -= placed;
    return { ok: true, load: placed < held.n ? { ...held, n: held.n - placed } : null, events: [{ type: 'pour', n: placed }] };
  },
  compact(target, held, answer) {
    const events = []; let load;
    if (held) { // a handful is poured where the hand is, then packed
      if (held.material !== this) return this.refuse('hand-full');
      const poured = LAWS['cell-field'].pour.call(this, target, held, this.contract.answers.put || answer);
      if (!poured.ok) return poured;
      events.push(...poured.events); load = poured.load;
    }
    const p = target.p || target.t || (held && held.at);
    if (!p) return this.refuse('nothing');
    const [ic, , kc] = this.cellOf(p), C = this.N.compaction; let touched = 0, changed = 0;
    for (const [i, k] of this.cols(ic, kc, answer.reach)) {
      const top = this.colTop(i, k);
      for (let j = top; j >= 0 && j > top - answer.reach[1]; j--) {
        const c = this.idx(i, j, k);
        if (!this.fill[c]) continue;
        touched++;
        const v = Math.min(C.max, this.comp[c] + C.perPush);
        if (v !== this.comp[c]) { this.comp[c] = v; changed++; }
      }
    }
    if (!touched) return this.refuse('nothing');
    events.push(changed ? { type: 'compact', n: changed } : { type: 'hold', n: touched });
    return held ? { ok: true, load, events } : { ok: true, events };
  },
  'collapse-spans'() {
    let fell = 0;
    this.onLayer = (j, d) => {
      for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
        const c = this.idx(i, j, k);
        if (!this.fill[c] || d[k * this.nx + i] >= 0) continue;
        let land = j;
        while (land > 0 && this.free(i, land - 1, k)) land--;
        if (land === j) continue;
        this.moveCell(c, this.idx(i, land, k), this.N.compaction.onCollapse); fell++;
      }
    };
    this.heldRun(); this.onLayer = null;
    return fell ? [{ type: 'collapse', n: fell }] : [];
  },
  'relax-slopes'() {
    let total = 0;
    for (let pass = 0; pass < 600; pass++) {
      let moved = 0;
      for (let j = this.ny - 1; j >= 1; j--) for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
        const c = this.idx(i, j, k);
        if (!this.fill[c] || !this.loose(c) || (j + 1 < this.ny && !this.free(i, j + 1, k))) continue;
        const tgt = this.toppleTarget(i, j, k);
        if (tgt) { this.moveCell(c, this.idx(tgt.i, tgt.j, tgt.k)); moved++; }
      }
      total += moved;
      if (!moved) break;
    }
    return total ? [{ type: 'avalanche', n: total }] : [];
  },
};
CellField.prototype.remove = function (target, held, answer, kind) {
  if (held && held.material !== this) return this.refuse('hand-full');
  if (!target.p) return this.refuse('nothing');
  const room = this.N.handful - (held ? held.n : 0);
  if (room <= 0) return this.refuse('handful');
  const [ic, jc, kc] = this.cellOf(target.p), take = []; let top = -1;
  for (const [i, k] of this.cols(ic, kc, answer.reach)) {
    const ct = this.colTop(i, k); top = Math.max(top, ct);
    const j1 = kind === 'scoop' ? ct : Math.min(this.ny - 1, jc - Math.floor(answer.reach[1] / 2) + answer.reach[1] - 1);
    const j0 = kind === 'scoop' ? ct - answer.reach[1] + 1 : jc - Math.floor(answer.reach[1] / 2);
    for (let j = j1; j >= Math.max(0, j0); j--) if (this.fill[this.idx(i, j, k)] && take.length < room) take.push(this.idx(i, j, k));
  }
  if (!take.length) return this.refuse('nothing');
  for (const c of take) { this.fill[c] = 0; this.comp[c] = 0; }
  this.inHand += take.length;
  const at = [target.p[0], this.world.floorY - (top + 1) * this.h - answer.hover, target.p[2]];
  return { ok: true, load: { material: this, n: (held ? held.n : 0) + take.length, at, home: [...target.p] }, events: [{ type: kind, n: take.length }] };
};

CHECKS['cell-field'] = {
  mass() { const n = this.count(); return { ok: n + this.inHand === this.total, detail: `${n} in the tray + ${this.inHand} in the hand = ${n + this.inHand} of ${this.total}` }; },
  repose() {
    let bad = 0, looseTops = 0;
    for (let j = this.ny - 1; j >= 1; j--) for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
      const c = this.idx(i, j, k);
      if (!this.fill[c] || !this.loose(c) || (j + 1 < this.ny && !this.free(i, j + 1, k))) continue;
      looseTops++;
      if (this.toppleTarget(i, j, k)) bad++;
    }
    return { ok: !bad, detail: `${looseTops} loose surface cells, ${bad} over a drop steeper than ${this.N.repose.degrees} degrees (edge step ${this.nei[0].step}, diagonal step ${this.nei[4].step} layers)` };
  },
  spans() {
    let bad = 0, spanning = 0;
    for (const { j, d } of this.heldRun()) for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) {
      if (!this.fill[this.idx(i, j, k)]) continue;
      const v = d[k * this.nx + i];
      if (v < 0) bad++; else if (v > 0) spanning++;
    }
    return { ok: !bad, detail: `${spanning} cells hold over a void within their span, ${bad} beyond it` };
  },
  exclusion() { let bad = 0; for (let c = 0; c < this.fill.length; c++) if (this.fill[c] && this.block[c]) bad++; return { ok: !bad, detail: `${bad} cells inside a rigid part` }; },
  reasons() { return { ok: this.issued.bare === 0, detail: `${this.issued.n} refusals, ${this.issued.bare} without a property` }; },
};

// ---------- loading ----------
const MODELS = { 'ported-body': PortedBodies, 'cell-field': CellField };

export async function loadBlueprint(url) {
  const contract = await (await fetch(url)).json(), deps = {};
  if (contract.unit.catalog) deps.catalog = await (await fetch(new URL(contract.unit.catalog, new URL(url, location.href)))).json();
  return { url, contract, deps };
}
export function instantiate(blueprint, world, init) {
  return new MODELS[blueprint.contract.unit.model](blueprint, world, init || {});
}
