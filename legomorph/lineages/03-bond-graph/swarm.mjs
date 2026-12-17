// Lego Morph lineage 03-bond-graph: the harness. N program hands, one pile, one floor.
// node swarm.mjs            -> writes results.json and replay-log.json next to this file
// node swarm.mjs --quick    -> smaller sweep
// Every run is deterministic: a seeded scheduler picks which hand moves at each tick.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepare, createKernel, makePile, scanSource, place, rotY, mulberry32, replay, ID } from './kernel.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const subset = JSON.parse(fs.readFileSync(path.join(here, 'parts-subset.json'), 'utf8'));
const data = prepare(subset);
const source = scanSource(fs.readFileSync(path.join(here, 'kernel.mjs'), 'utf8'), data);
const quick = process.argv.includes('--quick');
const PITCH = data.floor.pitch, UP = data.floor.up;

// What a hand knows about a part type, read from the data: cell footprint, height, how much of its top carries ports.
const catalog = [...data.defs.values()].map(def => {
  const b = def.body, cu = Math.round((b[3] - b[0]) / PITCH), cv = Math.round((b[5] - b[2]) / PITCH);
  const tops = def.ports.filter(p => p.gender === 'male' && p.n[1] === UP[1] && p.n[0] === 0 && p.n[2] === 0).length;
  const under = def.ports.filter(p => p.gender === 'female' && p.derived).length;
  return { part: def.id, def, cu, cv, h: b[4] - b[1], tops, full: tops === cu * cv, ok: under === cu * cv && cu > 0 && cv > 0 };
}).filter(c => c.ok);

const UNIT = { 3001: 2, 3003: 5, 3004: 6, 3005: 4, 3010: 2, 3020: 2, 3022: 2, 3023: 2, 3024: 2, 3039: 1, '3068b': 1, '3069b': 2 }; // pile per hand
const TARGETS = [
  { kind: 'tower', w: 2, d: 2, courses: [{ h: 24 }, { h: 24 }, { h: 24 }, { h: 24 }, { h: 24, cap: true }] },
  { kind: 'wall', w: 6, d: 1, courses: [{ h: 24 }, { h: 24 }, { h: 24 }, { h: 8, cap: true }] },
  { kind: 'wall', w: 1, d: 6, courses: [{ h: 24 }, { h: 24 }, { h: 24 }, { h: 8, cap: true }] },
  { kind: 'slab', w: 4, d: 2, courses: [{ h: 8 }, { h: 24 }, { h: 8, cap: true }] },
];

function makeHand(i, seed) {
  const rng = mulberry32(seed * 7919 + i * 104729 + 13), target = TARGETS[i % TARGETS.length];
  return { id: 'h' + i, rng, target, origin: null, placed: [], holding: null, queue: [], base: 0, relocating: false, done: false, state: 'active', idle: 0 };
}

// One read of the head revision, and the operations the hand will propose from it.
function plan(h, k, S) {
  h.queue = []; h.base = k.rev;
  h.placed = h.placed.filter(p => { const q = k.part(p.id); return q && q.where === 'build' && q.t[0] === p.t[0] && q.t[1] === p.t[1] && q.t[2] === p.t[2]; });
  if (h.holding) { const q = k.part(h.holding); if (!q || q.where !== 'hand' || q.holder !== h.id) h.holding = null; }
  const T = h.target, f = data.floor;
  if (h.relocating) {
    if (h.holding) { h.queue.push({ op: 'drop', id: h.holding }); return; }
    if (h.placed.length) { const last = h.placed[h.placed.length - 1]; h.queue.push({ op: 'pull', id: last.id }, { op: 'drop', id: last.id }); return; }
    h.relocating = false; h.origin = null;
  }
  if (!h.origin) {
    const H = T.courses.reduce((s, c) => s + c.h, 0), i0 = Math.round(f.extent[0] / PITCH), i1 = Math.round(f.extent[2] / PITCH) - T.w, k0 = Math.round(f.extent[1] / PITCH), k1 = Math.round(f.extent[3] / PITCH) - T.d;
    for (let tries = 0; tries < 30 && !h.origin; tries++) {
      const oi = i0 + Math.floor(h.rng() * (i1 - i0 + 1)), ok = k0 + Math.floor(h.rng() * (k1 - k0 + 1));
      if (k.volumeFree([oi * PITCH, f.y - H, ok * PITCH, (oi + T.w) * PITCH, f.y, (ok + T.d) * PITCH])) h.origin = [oi, ok];
    }
    if (!h.origin) { S.repairs.noSite++; if (++h.idle > 60) { h.done = true; h.state = 'crowded'; } return; }
  }
  // first open cell of the lowest open course
  let baseY = f.y;
  for (let c = 0; c < T.courses.length; c++) {
    const course = T.courses[c], filled = new Set(); for (const p of h.placed) if (p.course === c) for (const cell of p.cells) filled.add(cell);
    let slot = null; for (let ci = 0; ci < T.w && !slot; ci++) for (let ck = 0; ck < T.d && !slot; ck++) if (!filled.has(ci + ',' + ck)) slot = [ci, ck];
    if (!slot) { baseY -= course.h; continue; }
    const last = c === T.courses.length - 1;
    let cands = catalog.filter(t => t.h === course.h && (last || course.cap || t.full));
    cands.sort(course.cap ? (a, b) => a.tops / (a.cu * a.cv) - b.tops / (b.cu * b.cv) || b.cu * b.cv - a.cu * a.cv : (a, b) => b.cu * b.cv - a.cu * a.cv);
    if (h.holding) cands = cands.filter(t => t.part === k.part(h.holding).part);
    const cx = (h.origin[0] + T.w / 2) * PITCH, cz = (h.origin[1] + T.d / 2) * PITCH;
    for (const t of cands) for (const q of t.cu === t.cv ? [0] : [0, 1]) {
      const fu = q ? t.cv : t.cu, fv = q ? t.cu : t.cv, cells = []; let fits = true;
      for (let a = 0; a < fu && fits; a++) for (let b = 0; b < fv && fits; b++) { const ci = slot[0] + a, ck = slot[1] + b; if (ci >= T.w || ck >= T.d || filled.has(ci + ',' + ck)) fits = false; else cells.push(ci + ',' + ck); }
      if (!fits) continue;
      let id = h.holding;
      if (!id) { let best = Infinity; for (const pid of k.pileOf(t.part)) { const p = k.part(pid), d = Math.abs(p.t[0] - cx) + Math.abs(p.t[2] - cz); if (d < best) { best = d; id = pid; } } if (!id) continue; }
      const r = rotY(q), box = place(t.def, [0, 0, 0], r).box;
      const pose = [(h.origin[0] + slot[0]) * PITCH - box[0], baseY - box[4], (h.origin[1] + slot[1]) * PITCH - box[2]];
      if (!h.holding) h.queue.push({ op: 'pick', id });
      h.queue.push({ op: 'press', id, t: pose, r, _course: c, _cells: cells });
      h.idle = 0; return;
    }
    if (h.holding) { h.queue.push({ op: 'drop', id: h.holding }); return; } // the held part fits nowhere here
    S.repairs.starved++; if (++h.idle > 60) { h.done = true; h.state = 'starved'; } return;
  }
  if (h.holding) { h.queue.push({ op: 'drop', id: h.holding }); return; }
  h.done = true; h.state = 'complete';
}

function stepHand(h, k, S, lww) {
  if (!h.queue.length) { plan(h, k, S); S.plans++; return; }
  const q = h.queue[0], op = { op: q.op, id: q.id, hand: h.id, base: h.base }; if (q.t) { op.t = q.t; op.r = q.r; }
  const res = lww ? k.unchecked(op) : k.apply(op);
  S.proposed++;
  if (res.ok) {
    S.accepted++; h.queue.shift();
    if (q.op === 'pick' || q.op === 'pull') { h.holding = q.id; if (q.op === 'pull') h.placed = h.placed.filter(p => p.id !== q.id); }
    else if (q.op === 'drop') h.holding = null;
    else if (q.op === 'press') { h.holding = null; h.placed.push({ id: q.id, course: q._course, cells: q._cells, t: q.t }); }
    if (res.tripped) h.queue = [];
    return;
  }
  S.refused++; S.refusedBy[res.refusedBy] = (S.refusedBy[res.refusedBy] || 0) + 1;
  const key = q.op + ':' + res.refusedBy; S.refusedByOp[key] = (S.refusedByOp[key] || 0) + 1;
  if (res.conflict) S.stale++; if (res.breaker) S.breakerRefusals++;
  h.queue = [];
  if (res.breaker) return;
  if (q.op === 'pick') S.repairs.repick++;
  else if (q.op === 'press' && res.refusedBy === 'P5') { if (h.placed.length) { h.relocating = true; S.repairs.relocate++; } else { h.origin = null; S.repairs.resite++; } }
  else if (q.op === 'pull') { h.placed = h.placed.filter(p => p.id !== q.id); S.repairs.abandon++; }
  else S.repairs.replan++;
}

function pileFor(n, seed) { const counts = {}; for (const [p, c] of Object.entries(UNIT)) counts[p] = c * n; return makePile(data, counts, seed); }
const blank = () => ({ ticks: 0, plans: 0, proposed: 0, accepted: 0, refused: 0, stale: 0, breakerRefusals: 0, refusedBy: {}, refusedByOp: {}, repairs: { repick: 0, resite: 0, relocate: 0, replan: 0, abandon: 0, noSite: 0, starved: 0 } });
const round = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;

// ---- experiment 1: clean hands on the checked kernel ----------------------
function runClean({ n, seed, checkEvery, readSet = true }) {
  const k = createKernel(data, { pile: pileFor(n, seed), checkEvery, readSet, source }), hands = Array.from({ length: n }, (_, i) => makeHand(i, seed));
  const S = blank(), sched = mulberry32(seed), t0 = performance.now(), budget = 400 * n + 2000;
  let active = hands.slice();
  while (active.length && S.ticks < budget) { S.ticks++; stepHand(active[Math.floor(sched() * active.length)], k, S, false); if (S.ticks % 16 === 0) active = active.filter(h => !h.done); }
  const wallMs = performance.now() - t0, st = k.stats(), fin = checkEvery === 1 ? null : k.invariants(), final = fin || k.invariants();
  const ends = {}; for (const h of hands) ends[h.state] = (ends[h.state] || 0) + 1;
  return {
    n, seed, checkEvery, readSet, parts: st.parts, build: st.build, bonds: st.bonds, ticks: S.ticks, plans: S.plans, proposed: S.proposed, accepted: S.accepted, refused: S.refused,
    refusedBy: S.refusedBy, refusedByOp: S.refusedByOp, staleRefusals: S.stale, repairs: S.repairs, hands: ends,
    refusalRate: round(S.refused / Math.max(1, S.proposed), 4), wallMs: round(wallMs), commitsPerSec: Math.round(S.accepted / (wallMs / 1000)),
    kernelUsPerProposal: round((st.applyMs - (checkEvery ? st.checkMs : 0)) * 1000 / Math.max(1, st.proposed), 1), checks: st.checks - 1, checkMsMean: st.checks > 1 ? round((st.checkMs) / st.checks, 3) : null, checkMsTotal: round(st.checkMs),
    checkShareOfWall: round(st.checkMs / wallMs, 3), checkCostMs: Object.fromEntries(Object.entries(st.checkCost).map(([a, b]) => [a, round(b)])),
    breakerTrips: st.trips, finalInvariants: final.ok, finalFailed: final.results.filter(r => !r.ok).map(r => r.id + ': ' + r.detail), hash: k.hash(), rev: k.rev,
  };
}

// ---- experiment 2: the same hands on a kernel that never refuses ----------
// Hands still plan from the revision they read. The kernel applies whatever arrives.
function runNoRefusal({ n, seed }) {
  const k = createKernel(data, { pile: pileFor(n, seed), checkEvery: 0, source }), hands = Array.from({ length: n }, (_, i) => makeHand(i, seed));
  const S = blank(), sched = mulberry32(seed), budget = 400 * n + 2000; let active = hands.slice(), first = null;
  while (active.length && S.ticks < budget) {
    S.ticks++; const before = S.accepted; stepHand(active[Math.floor(sched() * active.length)], k, S, true);
    if (!first && S.accepted > before) { const r = k.invariants(); if (!r.ok) first = { commit: S.accepted, failed: r.results.filter(x => !x.ok).map(x => x.id), detail: r.results.filter(x => !x.ok).map(x => x.id + ': ' + x.detail)[0] }; }
    if (S.ticks % 16 === 0) active = active.filter(h => !h.done);
  }
  const final = k.invariants();
  return { n, seed, commits: S.accepted, firstFailure: first, finalInvariants: final.ok, finalFailed: final.results.filter(r => !r.ok).map(r => r.id), finalDetail: final.results.filter(r => !r.ok).map(r => r.id + ': ' + r.detail) };
}

// ---- experiment 3: a faulty hand on the checked kernel --------------------
const FAULTS = ['overlap', 'floating', 'badbond', 'duplicate', 'transient'];
function runFaults({ n, seed, checkEvery, rate = 0.5, record = false }) {
  const k = createKernel(data, { pile: pileFor(n, seed), checkEvery, source }), hands = Array.from({ length: n }, (_, i) => makeHand(i, seed));
  const bad = { id: 'hX', rng: mulberry32(seed + 999), done: false, faulty: true, pendingUndo: null, turn: 0 };
  const S = blank(), sched = mulberry32(seed), budget = 400 * n + 2000; let active = [...hands, bad];
  const faults = [], trips = []; const byKind = Object.fromEntries(FAULTS.map(f => [f, { injected: 0, tripped: 0, refusedAtDoor: 0, escaped: 0 }]));
  const noteTrip = () => {
    if (!k.breaker().open) return; const b = k.breaker(), f = faults.find(x => x.rev === b.culprit.rev);
    for (const g of faults) if (g.rev >= b.culprit.rev && g.rev <= b.detectedAt) g.tripped = true;
    trips.push({ failed: b.failed, culpritRev: b.culprit.rev, culpritHand: b.culprit.hand, culpritIsFault: !!f, kind: f ? f.kind : null, detectedAt: b.detectedAt, latency: b.detectedAt - b.culprit.rev, rolledBack: b.lost, innocentRolledBack: b.lost - 1, restoredTo: b.restoredTo, restoredOk: b.restoredOk, detail: b.detail.slice(0, 160) });
    if (f) byKind[f.kind].tripped++;
    k.resetBreaker('operator');
  };
  const stepBad = () => {
    if (bad.pendingUndo) { const id = bad.pendingUndo; bad.pendingUndo = null; const p = k.part(id); if (p && p.where === 'build') { k.apply({ op: 'pull', id, hand: 'hX' }); noteTrip(); k.apply({ op: 'drop', id, hand: 'hX' }); noteTrip(); } return; }
    if (bad.rng() > rate) return;
    const kind = FAULTS[bad.turn++ % FAULTS.length], st = k.getState(), pile = st.parts.filter(p => p.where === 'pile'), build = st.parts.filter(p => p.where === 'build');
    if (!pile.length || !build.length) return;
    const victim = build[Math.floor(bad.rng() * build.length)], spare = pile.find(p => p.part === victim.part) || pile[0];
    let raw, door; // door = the same corruption offered through apply(): it must be refused there
    if (kind === 'overlap') { raw = { op: 'press', id: spare.id, t: victim.t, r: victim.r }; }
    else if (kind === 'floating' || kind === 'transient') { raw = { op: 'press', id: spare.id, t: [Math.round((bad.rng() - 0.5) * 20) * PITCH, data.floor.y - 400, Math.round((bad.rng() - 0.5) * 20) * PITCH], r: ID }; }
    else if (kind === 'badbond') { const other = build[Math.floor(bad.rng() * build.length)]; raw = { op: 'bond', a: victim.id, aPort: 's0', b: other.id === victim.id ? 'floor' : other.id, bPort: other.id === victim.id ? 's:0:0' : 's0' }; }
    else { raw = { op: 'spawn', id: victim.id, part: victim.part, color: victim.color, t: [victim.t[0], victim.t[1] - 600, victim.t[2]], r: victim.r, where: 'build' }; }
    if (raw.op === 'press') { k.apply({ op: 'pick', id: spare.id, hand: 'hX' }); noteTrip(); door = k.apply({ ...raw, hand: 'hX' }); k.apply({ op: 'drop', id: spare.id, hand: 'hX' }); noteTrip(); } else door = k.apply({ ...raw, hand: 'hX' });
    if (!door.ok) byKind[kind].refusedAtDoor++;
    const res = k.unchecked({ ...raw, hand: 'hX' }); if (!res.ok) return; byKind[kind].injected++;
    faults.push({ kind, rev: res.tripped ? k.breaker().culprit.rev : res.rev, id: raw.id, tripped: false, doorRefusedBy: door.refusedBy });
    if (kind === 'transient' && !res.tripped) bad.pendingUndo = raw.id;
    noteTrip();
  };
  while (active.some(h => !h.faulty) && S.ticks < budget) {
    S.ticks++; const h = active[Math.floor(sched() * active.length)];
    if (h.faulty) stepBad(); else { stepHand(h, k, S, false); noteTrip(); }
    if (S.ticks % 16 === 0) active = active.filter(x => !x.done);
  }
  const corruptAtEnd = !k.invariants().ok; // a fault inside a window that no check has closed yet
  for (let i = 0; i < 50 && k.auditNow(); i++) noteTrip();
  for (const f of faults) if (!f.tripped) byKind[f.kind].escaped++;
  const final = k.invariants(), st = k.stats(), ends = {}; for (const h of hands) ends[h.state] = (ends[h.state] || 0) + 1;
  const lat = trips.map(t => t.latency), out = {
    n, seed, checkEvery, faultsInjected: faults.length, byKind, trips: trips.length, culpritWasTheFault: trips.filter(t => t.culpritIsFault).length,
    latencyCommitsMean: lat.length ? round(lat.reduce((a, b) => a + b, 0) / lat.length) : 0, latencyCommitsMax: lat.length ? Math.max(...lat) : 0,
    commitsRolledBack: trips.reduce((s, t) => s + t.rolledBack, 0), innocentCommitsRolledBack: trips.reduce((s, t) => s + t.innocentRolledBack, 0), everyRestorePassed: trips.every(t => t.restoredOk),
    corruptWhenHandsFinished: corruptAtEnd, escapedUndetected: faults.filter(f => !f.tripped).length, escapedKinds: [...new Set(faults.filter(f => !f.tripped).map(f => f.kind))],
    accepted: st.accepted, refused: st.refused, checks: st.checks, checkMsTotal: round(st.checkMs), hands: ends, finalInvariants: final.ok, finalFailed: final.results.filter(r => !r.ok).map(r => r.id + ': ' + r.detail), sampleTrips: trips.slice(0, 5),
  };
  if (record) out.record = {
    lineage: k.lineage, meta: { hands: n, faultyHand: 'hX', seed, checkEvery, note: 'journal of one swarm run: every proposal in order, accepted or refused, plus breaker resets' }, checkEvery, locate: true, genesis: k.genesis().parts,
    entries: k.journal().filter(e => e.kind === 'commit' || e.kind === 'refusal' || e.kind === 'reset').map(e => e.kind === 'reset' ? { kind: 'reset', by: e.by } : { kind: e.kind, hand: e.hand, base: e.base, op: e.op, raw: e.raw || undefined, ok: e.kind === 'commit', rev: e.kind === 'commit' ? e.rev : undefined, refusedBy: e.refusedBy }),
    final: { rev: k.rev, hash: k.hash() },
  };
  return out;
}

// ---- the plain demonstration of the breaker, one fault of each kind --------
function demoBreaker() {
  const k = createKernel(data, { pile: makePile(data, data.starter, 1), checkEvery: 1, source }), out = [];
  const ids = part => k.getState().parts.filter(p => p.part === part && p.where === 'pile').map(p => p.id);
  const [a, b, c] = ids('3001'); const press = (id, t) => { k.apply({ op: 'pick', id }); return k.apply({ op: 'press', id, t, r: ID }); };
  press(a, [0, -24, 0]); press(b, [0, -48, 0]);
  const cases = [
    ['overlap', { op: 'press', id: c, t: [0, -24, 0], r: ID }],
    ['floating part', { op: 'press', id: c, t: [100, -200, 100], r: ID }],
    ['bond between incompatible ports', { op: 'bond', a, aPort: 's0', b, bPort: 's0' }],
    ['duplicate part id', { op: 'spawn', id: a, part: '3001', t: [200, -24, 200], r: ID, where: 'build' }],
  ];
  for (const [name, op] of cases) {
    const good = { rev: k.rev, hash: k.hash() };
    if (op.op === 'press') k.apply({ op: 'pick', id: op.id });
    const door = k.apply(op); const held = { rev: k.rev, hash: k.hash() };
    const res = k.unchecked(op), br = k.breaker(), whileOpen = k.apply({ op: 'pick', id: ids('3003')[0] });
    const row = { fault: name, viaApply: { ok: door.ok, refusedBy: door.refusedBy, reason: door.reason }, viaUnchecked: { committedAsRev: br.culprit && br.culprit.rev, tripped: !!res.tripped, failed: br.failed, detail: br.detail }, stateBefore: held, stateAfterRestore: { rev: k.rev, hash: k.hash() }, restoredToLastGood: k.hash() === held.hash, whileOpen: { ok: whileOpen.ok, refusedBy: whileOpen.refusedBy, reason: whileOpen.reason }, inJournal: k.journal().some(e => e.kind === 'breaker' && e.culprit.rev === br.culprit.rev) };
    k.resetBreaker('operator'); if (op.op === 'press') k.apply({ op: 'drop', id: op.id });
    row.invariantsAfterReset = k.invariants().ok; out.push(row);
  }
  return out;
}

// ---- run everything --------------------------------------------------------
const NS = quick ? [1, 4, 16] : [1, 4, 16, 64], SEED = 1, K = 32, results = { lineage: '03-bond-graph', generated: new Date().toISOString(), node: process.version, seed: SEED, floorCells: '32 x 32', pilePerHand: UNIT, sourceScan: source, dataAudit: subset.audit.map(a => ({ id: a.id, source: a.source, studsAgree: a.studsAgree, boxAgree: a.boxAgree })) };
const log = (...a) => console.log(...a);

log('== clean hands, checked kernel ==');
results.clean = [];
runClean({ n: 4, seed: 9, checkEvery: 1 }); runClean({ n: 4, seed: 9, checkEvery: 0 }); // warm the JIT
for (const n of NS) for (const checkEvery of [0, K, 1]) {
  const reps = Array.from({ length: n >= 64 ? 3 : 7 }, () => runClean({ n, seed: SEED, checkEvery })).sort((a, b) => a.wallMs - b.wallMs), r = reps[reps.length >> 1]; r.timing = 'median of ' + reps.length + ' runs'; results.clean.push(r);
  log(`N=${String(n).padStart(2)} check=${checkEvery === 0 ? 'end ' : checkEvery === 1 ? 'each' : 'K=' + K} parts=${r.parts} proposed=${r.proposed} accepted=${r.accepted} refused=${r.refused} (${JSON.stringify(r.refusedBy)}) stale=${r.staleRefusals} repairs=${JSON.stringify(r.repairs)} hands=${JSON.stringify(r.hands)} commits/s=${r.commitsPerSec} kernel=${r.kernelUsPerProposal}us check=${r.checkMsMean}ms x${r.checks} share=${r.checkShareOfWall} final=${r.finalInvariants} hash=${r.hash}`);
}
results.deterministicAcrossCheckModes = NS.every(n => new Set(results.clean.filter(r => r.n === n).map(r => r.hash)).size === 1);
log('same final state in every check mode:', results.deterministicAcrossCheckModes);

log('== seeds 1..5, check at end: refusal rate by N ==');
results.seeds = [];
for (const n of NS) { const rows = [1, 2, 3, 4, 5].map(seed => runClean({ n, seed, checkEvery: 0 })); const row = { n, refusalRate: rows.map(r => r.refusalRate), refusedP4: rows.map(r => r.refusedBy.P4 || 0), stale: rows.map(r => r.staleRefusals), relocate: rows.map(r => r.repairs.relocate), resite: rows.map(r => r.repairs.resite), repick: rows.map(r => r.repairs.repick), complete: rows.map(r => r.hands.complete || 0), allFinalInvariantsOk: rows.every(r => r.finalInvariants) }; results.seeds.push(row); log(JSON.stringify(row)); }

log('== read-set check off: a pick planned for a pile part lands on a build part ==');
results.noReadSet = [];
for (const n of NS) { const rows = [1, 2, 3, 4, 5].map(seed => runClean({ n, seed, checkEvery: 0, readSet: false })); const sum = f => rows.reduce((s, r) => s + f(r), 0); const row = { n, seeds: 5, refusedP4: sum(r => r.refusedBy.P4 || 0), refusedP6: sum(r => r.refusedBy.P6 || 0), refusedI3: sum(r => r.refusedBy.I3 || 0), replans: sum(r => r.repairs.replan), allFinalInvariantsOk: rows.every(r => r.finalInvariants), complete: sum(r => r.hands.complete || 0) }; results.noReadSet.push(row); log(JSON.stringify(row)); }

log('== same hands, kernel that never refuses ==');
results.noRefusal = [];
for (const n of NS) for (const seed of [1, 2, 3]) { const r = runNoRefusal({ n, seed }); results.noRefusal.push(r); log(`N=${n} seed=${seed} commits=${r.commits} firstFailure=${r.firstFailure ? 'commit ' + r.firstFailure.commit + ' ' + r.firstFailure.failed.join(',') + ' (' + r.firstFailure.detail + ')' : 'none'} finalFailed=${r.finalFailed.join(',') || 'none'}`); }

log('== faulty hand, checked kernel ==');
results.faults = [];
for (const checkEvery of [1, 8, 64]) { const r = runFaults({ n: 16, seed: SEED, checkEvery }); results.faults.push(r); log(`K=${checkEvery} faults=${r.faultsInjected} trips=${r.trips} culpritWasTheFault=${r.culpritWasTheFault} latency mean=${r.latencyCommitsMean} max=${r.latencyCommitsMax} rolledBack=${r.commitsRolledBack} innocent=${r.innocentCommitsRolledBack} escaped=${r.escapedUndetected} ${JSON.stringify(r.escapedKinds)} restoresOk=${r.everyRestorePassed} hands=${JSON.stringify(r.hands)} final=${r.finalInvariants} ${r.finalFailed.join(' | ')}`); log('   ', JSON.stringify(r.byKind)); }

log('== breaker demonstration ==');
results.breakerDemo = demoBreaker();
for (const d of results.breakerDemo) log(`${d.fault}: apply -> ${d.viaApply.refusedBy}; unchecked -> tripped=${d.viaUnchecked.tripped} ${d.viaUnchecked.failed}; restored=${d.restoredToLastGood}; while open -> ${d.whileOpen.refusedBy}; journal=${d.inJournal}`);

log('== replay record ==');
const rec = runFaults({ n: 12, seed: 3, checkEvery: 1, rate: 0.35, record: true }), record = rec.record; delete rec.record;
const again = replay(data, record, { source });
results.replay = { hands: 12, entries: record.entries.length, commits: record.entries.filter(e => e.ok).length, refusals: record.entries.filter(e => e.kind === 'refusal').length, trips: rec.trips, finalRev: record.final.rev, finalHash: record.final.hash, replayedSame: again.same, replayDiffs: again.diffs.length, replayInvariants: again.kernel.invariants().ok };
log(JSON.stringify(results.replay));
fs.writeFileSync(path.join(here, 'replay-log.json'), JSON.stringify(record));
fs.writeFileSync(path.join(here, 'results.json'), JSON.stringify(results, null, 1));
log('wrote results.json and replay-log.json');
