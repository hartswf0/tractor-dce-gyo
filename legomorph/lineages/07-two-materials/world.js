// world.js — the tool: one hand, five actions, any matter.
//
// This file never names a material. It loads the contracts a scene file lists,
// hands each to the generic interpreter, and speaks to every material through
// the same narrow interface: touch, act, settle, and the records.
// The hand's own rules are the only rules here:
//   - an action with a full hand is answered by the matter in the hand
//     (carry, put, push), except take and pull, which reach for what is touched;
//   - an action with an empty hand is answered by the matter the hand touches;
//   - after every accepted action all matter settles by its own rule;
//   - then the invariants run; a failure restores the last passing revision.
import { loadBlueprint, instantiate } from './interpreter.js';

export const ACTIONS = ['take', 'carry', 'put', 'push', 'pull'];

// the five contract operations, as hand actions
const OPS = {
  pick: o => ['take', { id: o.id }],
  turn: o => ['carry', { id: o.id, r: o.r }],
  press: o => ['push', { id: o.id, t: o.t, r: o.r }],
  pull: o => ['pull', { id: o.id }],
  drop: o => ['put', { id: o.id, home: true }],
};
const NEEDS_HAND = { turn: true, press: true, drop: true };

export async function loadScene(url) {
  const scene = await (await fetch(url)).json();
  const blueprints = [];
  for (const entry of scene.materials) blueprints.push(await loadBlueprint(new URL(entry.contract, new URL(url, location.href)).href));
  return { scene, blueprints };
}

export class World {
  constructor(loaded, seed) {
    this.loaded = loaded; this.seed = seed;
    this.floor = { ...loaded.scene.floor }; this.floorY = this.floor.y;
    this.materials = []; this.load = null; this.rev = 0;
    this.entries = []; this.refusals = []; this.tripped = null; this.last = null;
    loaded.scene.materials.forEach((entry, i) => this.materials.push(instantiate(loaded.blueprints[i], this, entry.init)));
    this.settleAll();
  }
  fresh() { return new World(this.loaded, this.seed); }
  touched(target) {
    let best = null;
    for (const m of this.materials) { const hit = m.touch(target); if (hit && (!best || hit.d < best.hit.d)) best = { m, hit }; }
    return best && best.m;
  }
  settleAll() {
    const events = [];
    for (let guard = 0; guard < 24; guard++) {
      let any = false;
      for (const m of this.materials) { const ev = m.settle(); if (ev.length) { any = true; for (const e of ev) events.push({ ...e, of: m.name }); } }
      if (!any) break;
    }
    return events;
  }
  snapshot() { return { load: this.load, parts: this.materials.map(m => m.snapshot()) }; }
  restore(s) { this.load = s.load; this.materials.forEach((m, i) => m.restore(s.parts[i])); }
  reject(action, target, res, m) {
    const out = { ok: false, reason: res.reason, refusedBy: res.refusedBy, action, material: m ? m.name : null };
    this.refusals.push({ rev: this.rev, action, target, reason: out.reason, refusedBy: out.refusedBy, material: out.material });
    this.last = out;
    return out;
  }
  hand(action, target = {}, record) {
    if (!ACTIONS.includes(action)) return this.reject(action, target, { refusedBy: 'hand', reason: 'hand: not one of take, carry, put, push, pull' });
    const held = this.load, reaches = action === 'take' || action === 'pull';
    let m;
    if (held && !reaches) m = held.material;
    else if (!held && (action === 'carry' || action === 'put')) return this.reject(action, target, { refusedBy: 'hand', reason: 'hand: the hand is empty' });
    else m = this.touched(target);
    if (!m) return this.reject(action, target, { refusedBy: 'void', reason: 'void: no matter answers here' });
    if (action === 'carry') { // only the thing in the hand moves; the world is untouched
      const res = m.act(action, target, held);
      if (!res.ok) return this.reject(action, target, res, m);
      this.load = res.load;
      return this.commit(action, target, record, m, res, []);
    }
    const snap = this.snapshot();
    const res = m.act(action, target, held);
    if (!res.ok) { this.restore(snap); return this.reject(action, target, res, m); }
    if ('load' in res) this.load = res.load;
    const settled = this.settleAll();
    const inv = this.invariants();
    if (!inv.ok) { // circuit breaker
      const bad = inv.results.find(r => !r.ok);
      this.restore(snap);
      this.tripped = { rev: this.rev, action, target, failed: bad };
      return this.reject(action, target, { refusedBy: bad.id, reason: `${bad.id}: commit stopped, state restored (${bad.detail})` }, m);
    }
    return this.commit(action, target, record, m, res, settled);
  }
  commit(action, target, record, m, res, settled) {
    this.rev++;
    const entry = record || { op: 'hand', action, target };
    const prev = this.entries[this.entries.length - 1];
    if (action === 'carry' && !record && prev && prev.op === 'hand' && prev.action === 'carry') this.entries[this.entries.length - 1] = entry; else this.entries.push(entry);
    const out = { ok: true, rev: this.rev, action, material: m.name, events: [...res.events, ...settled] };
    if (res.bonds) out.bonds = res.bonds;
    this.last = out;
    return out;
  }
  apply(op) {
    const map = op && OPS[op.op];
    if (!map) return this.reject(op && op.op, op, { refusedBy: 'hand', reason: 'hand: not one of pick, turn, press, pull, drop' });
    const owner = this.touched({ id: op.id });
    if (!owner) return this.reject(op.op, op, { refusedBy: 'void', reason: 'void: no matter answers to this id' });
    if (NEEDS_HAND[op.op] && !(this.load && this.load.material === owner && this.load.id === op.id)) return this.reject(op.op, op, owner.refuse('not-in-hand'), owner);
    const [action, target] = map(op);
    return this.hand(action, target, { ...op });
  }
  replay(entries) { for (const e of entries) e.op === 'hand' ? this.hand(e.action, e.target) : this.apply(e); return this; }
  getState() {
    const s = { units: 'LDU', rev: this.rev, floor: { ...this.floor }, materials: this.materials.map(m => m.name), hand: this.load ? { material: this.load.material.name, id: this.load.id, n: this.load.n } : null };
    for (const m of this.materials) Object.assign(s, m.state());
    return s;
  }
  invariants() {
    const results = [];
    for (const m of this.materials) for (const r of m.invariants()) results.push({ ...r, material: m.name });
    return { ok: results.every(r => r.ok), results };
  }
  exportLDraw() {
    const body = this.materials.map(m => m.exportText()).filter(Boolean).join('\n');
    return `0 Lego Morph lineage 07, revision ${this.rev}\n0 Name: lineage-07.ldr\n0 // floor y=${this.floorY}; ${this.entries.length} logged operations; invariants ${this.invariants().ok ? 'pass' : 'FAIL'}\n${body}\n`;
  }
  probe(p) { for (const m of this.materials) { const hit = m.probe(p); if (hit && hit.filled !== false) return hit; } return null; }
  // the tool-by-material table: every row is run on a fresh copy of the scene, through hand()
  outcomeTable() {
    const rows = [];
    for (const spec of this.loaded.scene.standard || []) {
      const w = this.fresh();
      for (const step of spec.setup || []) for (let q = 0; q < (step[2] || 1); q++) w.hand(step[0], step[1]);
      const before = w.getState(), res = w.hand(spec.probe[0], spec.probe[1]), after = w.getState();
      rows.push({ action: spec.probe[0], situation: spec.situation, material: res.material, ok: res.ok, outcome: say(res), measure: spec.measure ? spec.measure.map(path => `${path} ${dig(before, path)} -> ${dig(after, path)}`).join('; ') : '' });
    }
    const names = this.materials.map(m => m.name), lines = [`| hand action | situation | ${names.join(' | ')} |`, `| --- | --- | ${names.map(() => '---').join(' | ')} |`];
    const merged = new Map();
    for (const r of rows) { const key = r.action + '|' + r.situation; if (!merged.has(key)) merged.set(key, { action: r.action, situation: r.situation, cells: {} }); merged.get(key).cells[r.material] = `${r.ok ? 'accepted' : 'REFUSED'}: ${r.outcome}${r.measure ? ' [' + r.measure + ']' : ''}`; }
    for (const g of merged.values()) lines.push(`| ${g.action} | ${g.situation} | ${names.map(n => g.cells[n] || '').join(' | ')} |`);
    return { rows, markdown: lines.join('\n') };
  }
}
const dig = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
export function say(res) {
  if (!res) return '';
  if (!res.ok) return res.reason;
  return res.events.map(e => `${e.type}${e.n > 1 ? ' x' + e.n : ''}`).join(', ') || 'nothing moved';
}
