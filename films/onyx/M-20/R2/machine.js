// machine.js — the cast of R2 as finite-state machines (SCION 48's native primitives), pure and testable in node.
// Isabella and Tom are not keyframed: scene.js asks simulate() what each one is doing, and simulate() replays the world's
// events through guarded, prioritised transitions with action windows, over persistent world data (the memory stream).
// Time base: seconds from the start of the round (the voice track is the clock). Coordinates: page-4 pixels
// (media/ch20_…/4.png), the same pixels the street plate and the cut-outs are in. Facing: +1 = screen right.
//
// Inputs (typed):  events [{t, ev, ...}]  ev ∈ clock:dawn | beat:* (opportunities offered by the round's clock)
//                                          | cmd:* (a button pressed by someone outside the character) | mem:insert
// Outputs (typed): frames of {t, state, since, x, lean, intention, plan[], memory[], retrieved, refusals[], tom}
//
// What makes a character able to refuse: a cmd:* event is only an INPUT. It moves Isabella only if a transition exists
// from her current state AND its guard holds on her own declared state. A beat:* is an opportunity, not an order: the
// guard reads the memory stream, so without the seed the same beats lead her to her ordinary morning (ROUTINE).

export const HOME_X = 1024, TOM_X = 1563, STOP_GAP = 272, WALK_V = 222, SEE_RANGE = 285, APPROACH = 56;

export const STATES = {           // minDwell = action window: earliest the state may be left (an early event waits)
  SLEEP:    { minDwell: 0,    label: 'sleep' },
  WAKE:     { minDwell: 0.9,  label: 'wake' },
  CHECK:    { minDwell: 0.9,  label: 'check memory' },
  REFLECT:  { minDwell: 1.9,  label: 'reflect' },          // the pause: she may not plan before she has held the thought
  PLAN:     { minDwell: 1.6,  label: 'plan' },
  WALK:     { minDwell: 0.4,  label: 'walk' },
  PERCEIVE: { minDwell: 0.5,  label: 'watch' },
  REFUSE:   { minDwell: 0.8,  label: 'refuse' },
  RETRIEVE: { minDwell: 1.2,  label: 'retrieve' },
  COMPOSE:  { minDwell: 0.9,  label: 'compose' },
  SPEAK:    { minDwell: 0,    label: 'speak' },
  ROUTINE:  { minDwell: 0,    label: 'routine' },          // counterfactual: the morning without the seed
  GREET:    { minDwell: 0,    label: 'greet()' },          // only reachable by the obedient variant used in tests
};

const imp = w => w.memory.filter(m => m.importance >= 7 && !m.reflected);
const tomMem = w => w.memory.filter(m => m.about === 'Tom');
export const score = (m, t) => {                             // retrieval score = recency + importance + relevance (each 0..1)
  const rec = Math.exp(-(t - m.t) / 40), im = m.importance / 10, rel = m.about === 'Tom' ? (m.warm ? 0.95 : 0.7) : 0.08;
  return { rec, im, rel, total: (rec + im + rel) / 3 };
};

// transitions: from, on (event or 'auto'), guard(world, ev) → bool, to, priority, effect(world, ev)
export const TRANSITIONS = [
  { from: 'SLEEP', on: 'clock:dawn', to: 'WAKE', priority: 1, guard: () => true },
  { from: 'WAKE', on: 'beat:check', to: 'CHECK', priority: 1, guard: () => true },
  { from: 'CHECK', on: 'beat:reflect', to: 'REFLECT', priority: 2, guard: w => imp(w).length > 0,
    effect: w => { const m = imp(w)[0]; m.reflected = true; w.intention = 'throw a party'; } },
  { from: 'CHECK', on: 'beat:reflect', to: 'ROUTINE', priority: 1, guard: () => true, effect: w => { w.intention = 'open the cafe'; } },
  { from: 'REFLECT', on: 'beat:plan', to: 'PLAN', priority: 1, guard: w => w.intention === 'throw a party',
    effect: w => { w.plan = [{ item: 'decorations', t: null }, { item: 'guests', t: null }]; } },
  { from: 'PLAN', on: 'beat:walk', to: 'WALK', priority: 1, guard: w => w.plan.some(p => p.item === 'guests'),
    effect: w => { w.goal = TOM_X - STOP_GAP; } },
  { from: 'WALK', on: 'auto', to: 'PERCEIVE', priority: 1, guard: w => Math.abs(TOM_X - w.x) <= SEE_RANGE && w.facing > 0 },
  { from: 'PERCEIVE', on: 'cmd:greet', to: 'GREET', priority: 3, guard: w => w.obedient },
  { from: 'PERCEIVE', on: 'cmd:greet', to: 'REFUSE', priority: 2, guard: w => !w.retrieved,
    effect: (w, e) => w.refusals.push({ t: e.t, cmd: 'greet()', reason: 'no memory of Tom retrieved yet' }) },
  { from: 'REFUSE', on: 'auto', to: 'PERCEIVE', priority: 1, guard: () => true },
  { from: 'PERCEIVE', on: 'beat:retrieve', to: 'RETRIEVE', priority: 1, guard: w => tomMem(w).length > 0,
    effect: (w, e) => { const c = tomMem(w).map(m => ({ m, s: score(m, e.t) })).sort((a, b) => b.s.total - a.s.total);
      w.candidates = c; w.retrieved = c[0].m; } },
  { from: 'RETRIEVE', on: 'beat:compose', to: 'COMPOSE', priority: 1, guard: w => !!w.retrieved && w.candidates[0].s.rel >= 0.5,
    effect: w => { w.goal = TOM_X - STOP_GAP + APPROACH; } },
  { from: 'COMPOSE', on: 'beat:speak', to: 'SPEAK', priority: 1, guard: w => !!w.retrieved && w.plan.some(p => p.item === 'guests'),
    effect: (w, e) => { w.said = 'Hey Tom, are you free on the 14th?'; w.saidAt = e.t; } },
];

export function memoryAtStart() {                               // persistent world data: Isabella's memory stream (Feb 12–13)
  return [
    { t: -40, stamp: 'Feb 12 08:00', text: 'opened the cafe', importance: 2 },
    { t: -36, stamp: 'Feb 12 09:15', text: 'Tom ordered a black coffee', importance: 3, about: 'Tom' },
    { t: -30, stamp: 'Feb 12 13:40', text: 'Tom laughed at my joke', importance: 5, about: 'Tom', warm: true },
    { t: -24, stamp: 'Feb 12 18:02', text: 'swept the floor', importance: 1 },
    { t: -20, stamp: 'Feb 12 21:30', text: 'went to bed', importance: 1 },
  ];
}

export function eventsFrom(C, o = {}) {                       // the world's events, placed on the voice's clock
  const E = [
    { t: C.script_x, ev: 'cmd:script' }, { t: C.pm_word, ev: 'cmd:partymode' },
    { t: C.seed + 0.55, ev: 'mem:insert', mem: { stamp: 'Feb 13 23:58', text: "I want to throw a Valentine's Day party", importance: 8, seed: true } },
    { t: C.wake + 0.38, ev: 'clock:dawn' }, { t: C.check, ev: 'beat:check' }, { t: C.reflect, ev: 'beat:reflect' },
    { t: C.plans, ev: 'beat:plan' }, { t: C.walk + 0.18, ev: 'beat:walk' },
    { t: C.greet_word, ev: 'cmd:greet' }, { t: C.retrieve, ev: 'beat:retrieve' }, { t: C.generates, ev: 'beat:compose' },
    { t: C.hey - 0.05, ev: 'beat:speak' },
  ];
  return E.filter(e => !(o.noSeed && e.ev === 'mem:insert')).sort((a, b) => a.t - b.t);
}

// simulate: replay at a fixed step; returns a lookup at(t). Pure: the same cues give the same history.
export function simulate(C, o = {}) {
  const dt = 1 / 240, T = o.until ?? 48.5, ev = eventsFrom(C, o), w = {
    state: 'SLEEP', since: 0, x: HOME_X, facing: 1, memory: memoryAtStart(), intention: null, plan: [], refusals: [], obedient: !!o.obedient,
    retrieved: null, candidates: null, goal: null, said: null, trace: [], ignored: [], pending: [],
  };
  w.trace.push({ t: 0, from: null, to: 'SLEEP', on: 'init' });
  const frames = []; let k = 0;
  const fire = (e, t) => {
    if (e.ev === 'mem:insert') { w.memory.push({ ...e.mem, t }); w.trace.push({ t, on: 'mem:insert', note: e.mem.text }); return true; }
    const cand = TRANSITIONS.filter(r => r.from === w.state && r.on === e.ev).sort((a, b) => b.priority - a.priority);
    if (!cand.length) { if (e.ev.startsWith('cmd:')) { w.ignored.push({ t, cmd: e.ev, state: w.state, reason: `no edge from ${w.state}` });
        w.trace.push({ t, on: e.ev, note: `ignored: no edge from ${w.state}` }); } return true; }
    if (t - w.since < STATES[w.state].minDwell) return false;                   // inside the action window: wait
    const r = cand.find(r => r.guard(w, e)); if (!r) { w.trace.push({ t, on: e.ev, note: 'all guards false' }); return true; }
    r.effect && r.effect(w, { ...e, t }); w.trace.push({ t, from: w.state, to: r.to, on: e.ev, priority: r.priority });
    w.state = r.to; w.since = t; return true;
  };
  for (let i = 0, t = 0; t <= T + 1e-9; i++, t = i * dt) {
    while (k < ev.length && ev[k].t <= t) w.pending.push(ev[k++]);
    w.pending = w.pending.filter(e => !fire(e, t));                             // early events stay pending until their window opens
    for (const r of TRANSITIONS.filter(r => r.from === w.state && r.on === 'auto').sort((a, b) => b.priority - a.priority))
      if (t - w.since >= STATES[w.state].minDwell && r.guard(w)) { w.trace.push({ t, from: w.state, to: r.to, on: 'auto' }); w.state = r.to; w.since = t; break; }
    if (w.goal != null && Math.abs(w.goal - w.x) > 0.5) {                       // locomotion: constant speed, ease in the last 30 px
      const d = w.goal - w.x, v = WALK_V * Math.min(1, Math.abs(d) / 30 + 0.25); w.x += Math.sign(d) * Math.min(Math.abs(d), v * dt);
    }
    if (i % 4 === 0) frames.push({ t, state: w.state, since: w.since, x: w.x, moving: w.goal != null && Math.abs(w.goal - w.x) > 0.5,
      intention: w.intention, plan: w.plan.map(p => p.item), mem: w.memory.length, retrieved: w.retrieved, candidates: w.candidates,
      refusals: w.refusals.length, ignored: w.ignored.length, said: w.said, tom: tomState(w, t) });
  }
  const at = t => frames[Math.max(0, Math.min(frames.length - 1, Math.round(t * 60)))];
  return { at, frames, trace: w.trace, memory: w.memory, refusals: w.refusals, ignored: w.ignored, world: w };
}

// Tom: IDLE until someone who is watching him comes within range; LISTEN while spoken to; then CONSIDER (his answer is R3's).
function tomState(w, t) {
  if (w.state === 'SPEAK') return t - w.saidAt < 2.0 ? 'LISTEN' : 'CONSIDER';
  if (['PERCEIVE', 'REFUSE', 'RETRIEVE', 'COMPOSE'].includes(w.state) && Math.abs(TOM_X - w.x) <= SEE_RANGE) return 'NOTICE';
  return 'IDLE';
}
