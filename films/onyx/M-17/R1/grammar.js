// films/onyx/M-17/R1/grammar.js — the Storyteller as a rewriting grammar (SCION 43 native primitives), pure: no canvas, no clock.
// scene.js draws what this module says; test.mjs checks its invariants frame by frame.
//
//   TYPED ENTITY GRAPH  NODES: every actor on stage has an id, a type (FIGURE | ACTION | MUSE | MACHINE | TALE), motif tags,
//                       and a provenance record (page, box in page pixels, asset file, rights).
//   REWRITE RULES       RULES: split (lift a fragment from its page) · enter (fragment → typed slot on a disc) · exit (reject an
//                       untyped node) · replace (swap two same-typed tokens in the sentence) · merge (sentence → TALE) — each with a
//                       precondition checked by pre(state) and a time taken from the voice.
//   MOTIF TAGS          NODES[*].tags; the merge rule requires the tags 'animal', 'kin' and 'taboo-act' to be present in the sentence.
//   VISUAL ANCHORS      ANCHOR: inset rectangles (where a fragment sits on its page), disc slots, sentence row positions, machine mouth.
//   SCENE-EVENT CONTRACTS  contracts(seg): every rule firing is pinned to a word of the voice track (offset from the line's t0).

export const W = 1280, H = 720;

// ---------- anchors (screen pixels) ----------
export const INSET = {
  p8: { x: 18, y: 14, h: 170, box: [1440, 195, 2860, 1205], file: 'assets/inset_p8.jpg' },
  p4: { x: 1072, y: 14, h: 170, box: [860, 560, 1240, 900], file: 'assets/inset_p4.jpg' },
};
for (const k in INSET) { const I = INSET[k]; I.k = I.h / (I.box[3] - I.box[1]); I.w = (I.box[2] - I.box[0]) * I.k; }
export const pageToInset = (ins, px, py) => [ins.x + (px - ins.box[0]) * ins.k, ins.y + (py - ins.box[1]) * ins.k];
export const DISC = {
  F: { cx: 300, cy: 330, R: 160, r: 100, type: 'FIGURE', label: 'FIGURES' },
  A: { cx: 980, cy: 330, R: 160, r: 100, type: 'ACTION', label: 'ACTIONS' },
};
export const MACHINE = { x: 484, y: 100, h: 400, page: 10, box: [983, 217, 1915, 1411] };
MACHINE.s = MACHINE.h / (MACHINE.box[3] - MACHINE.box[1]); MACHINE.w = (MACHINE.box[2] - MACHINE.box[0]) * MACHINE.s;
export const MOUTH = { x: MACHINE.x + (1745 - 983) * MACHINE.s, y: MACHINE.y + (1190 - 217) * MACHINE.s };   // the front panel of page 10's machine
export const ROW = { y: 528, x0: 640, dx: 140 };
export const rowX = i => ROW.x0 + (i - 2.5) * ROW.dx;
export const INTAKE = -Math.PI / 2;                                             // a disc takes a token at twelve o'clock
export const SIGMA = { F: 1, A: -1 };
export const slotAngle = (s, k) => SIGMA[s] * k * 2 * Math.PI / 3;

// ---------- typed entity graph ----------
export const NODES = [
  { id: 'jaguar',   type: 'FIGURE', tags: ['animal', 'predator'], file: 'assets/tok_jaguar.png',   src: { page: 8, box: [1574, 300, 1834, 419], inset: 'p8' }, scale: 0.5, slot: 0 },
  { id: 'coyote',   type: 'FIGURE', tags: ['animal', 'trickster'], file: 'assets/tok_coyote.png',  src: { page: 8, box: [1503, 419, 1731, 538], inset: 'p8' }, scale: 0.5, slot: 1 },
  { id: 'mil',      type: 'FIGURE', tags: ['kin', 'taboo'],        file: 'assets/tok_mil.png',     src: { page: 8, box: [1467, 556, 1766, 683], inset: 'p8' }, scale: 0.5, slot: 2, name: 'mother-in-law' },
  { id: 'hunt',     type: 'ACTION', tags: ['pursuit'],             file: 'assets/tok_hunt.png',    src: { page: 4, box: [978, 768, 1074, 812], inset: 'p4' },  scale: 0.58, slot: 0 },
  { id: 'copulate', type: 'ACTION', tags: ['taboo-act', 'union'],  file: 'assets/tok_copulate.png', src: { page: 8, box: [1489, 706, 1726, 833], inset: 'p8' }, scale: 0.5, slot: 1 },
  { id: 'die',      type: 'ACTION', tags: ['end'],                 file: 'assets/tok_die.png',     src: { page: 8, box: [1501, 862, 1720, 986], inset: 'p8' },  scale: 0.5, slot: 2 },
  { id: 'muse',     type: 'MUSE',   tags: ['inspiration'],         file: 'assets/ghost.png',       src: { page: 1, box: [385, 60, 925, 430] } },
  { id: 'machine',  type: 'MACHINE', tags: ['storyteller'],        file: 'assets/machine.png',     src: { page: 10, box: [983, 217, 1915, 1411] } },
  { id: 'tale',     type: 'TALE',   tags: ['animal', 'kin', 'taboo-act'], file: 'assets/tale_strip.png', src: { page: 2, box: [1657, 1050, 2037, 1401] } },
];
export const node = id => NODES.find(n => n.id === id);
export const TOKENS = NODES.filter(n => n.type === 'FIGURE' || n.type === 'ACTION');
export const discOf = n => n.type === 'FIGURE' ? DISC.F : DISC.A;
export const tokenSize = n => { const [x0, y0, x1, y1] = n.src.box; const k = n.id === 'hunt' ? 2 : 1; return [(x1 - x0) * k * n.scale, (y1 - y0) * k * n.scale]; };

// the sentence row: first arrangement and the three same-type swaps that reach the told tale
export const ROW0 = ['coyote', 'die', 'mil', 'copulate', 'jaguar', 'hunt'];
export const SWAPS = [[0, 4], [1, 5], [2, 4]];          // → jaguar hunt coyote copulate mil die

// ---------- scene-event contracts: word cues as offsets from the start of line 5 (measured on voice.wav, see RUN.md) ----------
const CUE = { storyteller: 0.03, wait: 1.23, inspiration: 1.53, takes: 2.88, figures: 3.60, jaguar: 4.14, coyote: 4.80, mil: 5.28,
  actions: 6.58, hunt: 7.24, copulate: 7.50, die: 8.22, arranges: 8.64, them: 9.44, click: 10.08, whir: 10.40, story: 10.82, born: 11.45 };
export function contracts(seg) {
  const L4 = seg.lines.find(l => l.i === 4), L5 = seg.lines.find(l => l.i === 5), c = {};
  for (const k in CUE) c[k] = L5.t0 + CUE[k];
  c.behold = L4.t0; c.beholdEnd = L4.t1; c.cut = L5.t0; c.lineEnd = L5.t1;
  return c;
}

// ---------- the rule list, timed by the contracts ----------
export function build(seg) {
  const C = contracts(seg), R = [];
  const lock = { jaguar: C.jaguar + 0.24, coyote: C.coyote + 0.2, mil: C.mil + 0.26, hunt: C.hunt + 0.12, copulate: C.copulate + 0.3, die: C.die + 0.18 };
  const lift = { jaguar: C.jaguar - 0.2, coyote: C.coyote - 0.22, mil: C.mil - 0.18, hunt: C.hunt - 0.32, copulate: C.actions + 0.1, die: C.hunt - 0.05 };   // the long flights across the machine leave early
  R.push({ op: 'exit', node: 'muse', t: C.wait + 0.45, t1: C.inspiration + 0.75, why: 'untyped: no FIGURE or ACTION slot accepts it' });
  for (const n of TOKENS) {
    R.push({ op: 'split', node: n.id, t: lift[n.id], from: `p${n.src.page}`, why: `lift ${n.src.box.join(',')} from page ${n.src.page}` });
    R.push({ op: 'enter', node: n.id, t0: lift[n.id], t: lock[n.id], disc: n.type === 'FIGURE' ? 'F' : 'A', slot: n.slot, why: `${n.type} slot ${n.slot} empty and at intake` });
  }
  const drop0 = C.arranges - 0.02, swapT = [C.arranges + 0.66, C.arranges + 0.88, C.arranges + 1.1];
  ROW0.forEach((id, i) => R.push({ op: 'drop', node: id, t0: drop0 + i * 0.05, t: drop0 + i * 0.05 + 0.4, pos: i, why: `type ${node(id).type} matches row position ${i} (${i % 2 ? 'ACTION' : 'FIGURE'})` }));
  SWAPS.forEach(([a, b], k) => R.push({ op: 'replace', t0: swapT[k], t: swapT[k] + 0.28, a, b, why: 'same type at both positions' }));
  R.push({ op: 'lock', t: C.click - 0.02, why: 'row alternates FIGURE·ACTION and holds animal, kin, taboo-act' });
  R.push({ op: 'merge', t0: C.whir - 0.06, t: C.whir + 0.5, into: 'tale', why: 'locked sentence → TALE' });
  R.push({ op: 'emit', node: 'tale', t0: C.story, t: C.born + 0.12, why: 'TALE leaves the machine' });
  R.sort((a, b) => (a.t0 ?? a.t) - (b.t0 ?? b.t));

  const sine = x => (1 - Math.cos(Math.PI * x)) / 2, ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const kf = (t, ks, e = ease) => { if (t <= ks[0][0]) return ks[0][1]; const Lk = ks[ks.length - 1]; if (t >= Lk[0]) return Lk[1];
    let i = 1; while (ks[i][0] < t) i++; const [t0, v0] = ks[i - 1], [t1, v1, e1] = ks[i]; return v0 + (v1 - v0) * (e1 || e)((t - t0) / (t1 - t0)); };
  // disc angle θ(t): slot k of disc s sits at θ + slotAngle(s, k); at each lock θ puts that slot exactly at INTAKE.
  // disc F turns one way and disc A the other (d = -σ); every keyframe step is in that one direction.
  const TAU = 2 * Math.PI, at = (s, k) => INTAKE - slotAngle(s, k);
  const disc = (s, d, l0, l1, l2, wake) => { const a0 = at(s, 0), a2 = at(s, 2);
    return [[0, a0 - d * 2.3 * TAU], [wake, a0 - d * 2.3 * TAU], [l0 - 0.18, a0], [l0 + 0.08, a0], [l1 - 0.08, at(s, 1)], [l1 + 0.08, at(s, 1)], [l2 - 0.08, a2],
      [C.arranges - 0.1, a2], [C.click - 0.02, a2 + d * 2 * TAU], [C.whir - 0.1, a2 + d * 2 * TAU], [C.whir + 0.6, a2 + d * 6 * TAU], [C.born + 0.6, a2 + d * 7 * TAU]]; };
  const DK = { F: disc('F', -1, lock.jaguar, lock.coyote, lock.mil, C.wait), A: disc('A', 1, lock.hunt, lock.copulate, lock.die, C.wait + 0.1) };
  const theta = (s, t) => kf(t, DK[s]);
  const omega = (s, t) => (theta(s, t + 1 / 48) - theta(s, t - 1 / 48)) * 24;      // rad/s, for blur and ratchet sound
  const rule = (op, id) => R.find(r => r.op === op && r.node === id);

  // the sentence order at time t (who is at position i), following the swaps
  function order(t) { const o = ROW0.slice(); for (const r of R) if (r.op === 'replace' && t >= r.t) { const x = o[r.a]; o[r.a] = o[r.b]; o[r.b] = x; } return o; }
  const typesAlternate = o => o.every((id, i) => node(id).type === (i % 2 ? 'ACTION' : 'FIGURE'));

  // where token n is at time t, and in which state: 'page' | 'flight' | 'disc' | 'drop' | 'row' | 'merge' | 'gone'
  function token(id, t) {
    const n = node(id), D = discOf(n), en = rule('enter', id), dr = rule('drop', id), mg = R.find(r => r.op === 'merge');
    const [w, h] = tokenSize(n), I = INSET[n.src.inset], [bx0, by0, bx1, by1] = n.src.box;
    const home = pageToInset(I, (bx0 + bx1) / 2, (by0 + by1) / 2), homeS = (bx1 - bx0) * I.k / w;
    const ds = n.type === 'FIGURE' ? 'F' : 'A', onDisc = tt => { const a = theta(ds, tt) + slotAngle(ds, n.slot); return [D.cx + D.r * Math.cos(a), D.cy + D.r * Math.sin(a)]; };
    if (t < en.t0) return { id, state: 'page', x: home[0], y: home[1], s: homeS, w, h, rot: 0 };
    if (t < en.t) { const u = sine(clamp((t - en.t0) / (en.t - en.t0))); const [ex, ey] = onDisc(en.t);
      const lift = Math.sin(Math.PI * u) * (n.src.inset === 'p8' && n.type === 'ACTION' ? 120 : 60);
      return { id, state: 'flight', u, x: home[0] + (ex - home[0]) * u, y: home[1] + (ey - home[1]) * u - lift + 30 * u * (1 - u), s: homeS + (1 - homeS) * u, w, h, rot: 0.25 * Math.sin(Math.PI * u) * (n.type === 'ACTION' ? 1 : -1) }; }
    const pos = order(t).indexOf(id);
    if (t < dr.t0) { const [x, y] = onDisc(t); return { id, state: 'disc', x, y, s: 1, w, h, rot: 0 }; }
    if (t < dr.t) { const u = sine(clamp((t - dr.t0) / (dr.t - dr.t0))); const [x0, y0] = onDisc(dr.t0); const x1 = rowX(dr.pos), y1 = ROW.y;
      return { id, state: 'drop', u, x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u - 40 * Math.sin(Math.PI * u), s: 1, w, h, rot: 0 }; }
    if (t < mg.t0 + pos * 0.05) { // in the row: maybe mid-swap
      const sw = R.find(r => r.op === 'replace' && t >= r.t0 && t < r.t && (r.a === order(r.t0).indexOf(id) || r.b === order(r.t0).indexOf(id)));
      if (sw) { const o0 = order(sw.t0), p0 = o0.indexOf(id), p1 = p0 === sw.a ? sw.b : sw.a, u = sine((t - sw.t0) / (sw.t - sw.t0)), up = p0 === sw.a ? -1 : 1;
        return { id, state: 'row', swapping: true, x: rowX(p0) + (rowX(p1) - rowX(p0)) * u, y: ROW.y + up * 62 * Math.sin(Math.PI * u), s: 1, w, h, rot: 0 }; }
      return { id, state: 'row', x: rowX(pos), y: ROW.y, s: 1, w, h, rot: 0 }; }
    const m0 = mg.t0 + pos * 0.05, m1 = m0 + 0.4;
    if (t < m1) { const u = sine((t - m0) / (m1 - m0)); return { id, state: 'merge', u, x: rowX(pos) + (MOUTH.x - rowX(pos)) * u, y: ROW.y + (MOUTH.y - ROW.y) * u - 50 * Math.sin(Math.PI * u), s: 1 - 0.85 * u, w, h, rot: 0 }; }
    return { id, state: 'gone', x: MOUTH.x, y: MOUTH.y, s: 0, w, h, rot: 0 };
  }
  // which rule fired last (for the on-screen rule log)
  function log(t, n = 3) { return R.filter(r => (r.t0 ?? r.t) <= t && r.op !== 'drop').slice(-n); }
  return { C, R, DK, lock, lift, theta, omega, order, typesAlternate, token, log, rule };
}
