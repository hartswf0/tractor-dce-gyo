// perf.js — the performance layer for THE SCEPTIC (SCION 22, Character-Animator-style live performance capture).
// Pure functions of seg.json: no DOM, no clock, no randomness. scene.js draws with it; test_perf.mjs checks it in node.
//
// Time base: seconds t, sampled at seg.fps (24). Envelope frame f covers t = f / fps.
// Pipeline:  capture (voice envelope = the only real performance record we have)
//            → gates (phrases(): voiced runs split by silences ≥ MIN_GAP frames; dips(): word-boundary minima inside them)
//            → beats (BEATS: an editable beat sheet; every beat is anchored to a phrase and a dip, never to a typed second)
//            → take  (editedTake(): held poses + gesture impulses + gated visemes;  liveTake(): continuous raw response)
// A re-voiced or retimed capture moves the phrases and dips, and every beat moves with them (test_perf.mjs, retime test).

export const SPEAKER = 'THE SCEPTIC';
export const GATE = 0.06;      // envelope below this is silence
export const MIN_GAP = 3;      // frames of silence that end a phrase
export const DIP = 0.35;       // a local minimum below this inside a phrase is a word boundary
export const EDGE = 2;         // dips this close (frames) to a phrase edge are ignored

// The script, phrase by phrase, as the gate is expected to split it (7 phrases for this voice track).
export const PHRASE_TEXT = [
  'Can machines think?', 'Absurd.', "Thinking is a function of man's immortal soul.",
  'A machine cannot write a sonnet', 'because of emotions felt.',
  'A machine cannot enjoy strawberries and cream.', 'A machine cannot make a mistake.',
];

// ---- gates ---------------------------------------------------------------------------------------------------------
export function phrases(seg, who = SPEAKER) {
  const e = seg.env[who], fps = seg.fps, out = [];
  let f0 = null, last = -1, quiet = 0;
  for (let f = 0; f <= e.length; f++) {
    const v = f < e.length ? e[f] : 0;
    if (v >= GATE) { if (f0 === null) f0 = f; last = f; quiet = 0; }
    else if (f0 !== null) { quiet++; if (quiet >= MIN_GAP || f === e.length) { out.push({ f0, f1: last + 1 }); f0 = null; quiet = 0; } }
  }
  return out.map((p, i) => {
    const dips = [];
    for (let f = p.f0 + EDGE + 1; f < p.f1 - EDGE - 1; f++) if (e[f] < DIP && e[f] < e[f - 1] && e[f] <= e[f + 1]) dips.push(f / fps);
    return { i, f0: p.f0, f1: p.f1, t0: p.f0 / fps, t1: p.f1 / fps, dips, text: PHRASE_TEXT[i] || '' };
  });
}

// ---- beats: the editable beat sheet ---------------------------------------------------------------------------------
// at: 'start' | 'end' | 'last' (last dip) | number k (k-th dip).  Change a beat here and the whole take follows.
export const BEATS = [
  { id: 'ask',      ph: 0, at: 'start', act: 'pose:ask',        word: 'Can' },
  { id: 'think',    ph: 0, at: 0,       act: 'cock',            word: 'think?' },
  { id: 'absurd',   ph: 1, at: 'start', act: 'recoil+stamp',    word: 'Absurd.' },
  { id: 'thinking', ph: 2, at: 'start', act: 'gears',           word: 'Thinking' },
  { id: 'soul',     ph: 2, at: 'last',  act: 'pose:lofty+glow', word: 'soul.' },
  { id: 'machine1', ph: 3, at: 'start', act: 'pose:address',    word: 'A machine' },
  { id: 'cannot1',  ph: 3, at: 0,       act: 'jab',             word: 'cannot' },
  { id: 'sonnet',   ph: 3, at: 2,       act: 'item:sonnet',     word: 'sonnet' },
  { id: 'felt',     ph: 4, at: 'last',  act: 'stamp',           word: 'felt.' },
  { id: 'machine2', ph: 5, at: 'start', act: 'pose:address',    word: 'A machine' },
  { id: 'cannot2',  ph: 5, at: 0,       act: 'jab',             word: 'cannot' },
  { id: 'straw',    ph: 5, at: 1,       act: 'item:strawberry', word: 'strawberries' },
  { id: 'cream',    ph: 5, at: 'last',  act: 'item:cream+stamp',word: 'cream.' },
  { id: 'machine3', ph: 6, at: 'start', act: 'pose:address',    word: 'A machine' },
  { id: 'cannot3',  ph: 6, at: 0,       act: 'jab',             word: 'cannot' },
  { id: 'mistake',  ph: 6, at: 2,       act: 'item:zero_one',   word: 'mistake' },
  { id: 'take',     ph: 6, at: 'last',  act: 'stamp',           word: '-take.' },
  { id: 'end',      ph: 6, at: 'end',   act: 'pose:final',      word: '(silence)' },
];

export function resolveBeats(ps, beats = BEATS) {
  const out = {};
  for (const b of beats) {
    const p = ps[b.ph]; if (!p) { out[b.id] = null; continue; }
    let t;
    if (b.at === 'start') t = p.t0; else if (b.at === 'end') t = p.t1;
    else if (b.at === 'last') t = p.dips.length ? p.dips[p.dips.length - 1] : p.t1 - 0.3;
    else t = p.dips[b.at] ?? p.t0 + (p.t1 - p.t0) * (b.at + 1) / (p.dips.length + 2);   // fallback: proportional place
    out[b.id] = t;
  }
  return out;
}

// ---- small maths (copied from lib.js so this file runs in node) -----------------------------------------------------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const inOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const outC = x => 1 - Math.pow(1 - x, 3);
function noise(x, seed = 0) { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; }
export function envAt(seg, t, who = SPEAKER) { const e = seg.env[who], x = t * seg.fps, i = Math.floor(x); return i < 0 || i >= e.length ? 0 : lerp(e[i], e[Math.min(e.length - 1, i + 1)], x - i); }
// a gesture impulse: small anticipation before tb, peak just after it, damped settle. Returns 0 far from tb.
export function impulse(t, tb, { pre = 0.12, rise = 0.07, decay = 0.38, anti = 0.3 } = {}) {
  const d = t - tb;
  if (d < -pre || d > rise + decay * 3) return 0;
  if (d < 0) return -anti * Math.sin(Math.PI * (d + pre) / pre);
  if (d < rise) return outC(d / rise);
  return Math.exp(-(d - rise) / decay) * Math.cos((d - rise) * 7);
}

// ---- visemes: gated, triggered mouth shapes --------------------------------------------------------------------------
// Classes: rest (silence, closed), M (closure at a word boundary), E (small), O (mid), A (wide). Min hold 2 frames.
export const VISEME_OPEN = { rest: 0, M: 0.05, E: 0.32, O: 0.62, A: 1 };
export function visemes(seg, ps, who = SPEAKER) {
  const e = seg.env[who], n = e.length, cls = new Array(n).fill('rest');
  const inPh = new Array(n).fill(-1); ps.forEach(p => { for (let f = p.f0; f < p.f1; f++) inPh[f] = p.i; });
  const dipF = new Set(ps.flatMap(p => p.dips.map(t => Math.round(t * seg.fps))));
  let held = 0;
  for (let f = 0; f < n; f++) {
    if (inPh[f] < 0) { cls[f] = 'rest'; held = 0; continue; }
    let c = dipF.has(f) && e[f] < 0.2 ? 'M' : e[f] < 0.3 ? 'E' : e[f] < 0.62 ? 'O' : 'A';
    const prev = f > 0 ? cls[f - 1] : 'rest';
    if (c !== prev && prev !== 'rest' && c !== 'M' && held < 2) c = prev;     // hysteresis: hold a shape ≥ 2 frames
    held = c === prev ? held + 1 : 1; cls[f] = c;
  }
  return { cls, open: cls.map(c => VISEME_OPEN[c]), inPh };
}

// ---- poses (held expressions) ---------------------------------------------------------------------------------------
// lean: screen px (+ toward the machine); pitch: radians (+ chin down); lid: 0 open .. 1 shut; gy: iris offset (− up)
export const POSES = {
  neutral: { lean: 0,   pitch: 0,      lid: .18, gy: 0 },
  ask:     { lean: 7,   pitch: -.012,  lid: 0,   gy: 0 },
  verdict: { lean: -14, pitch: -.05,   lid: .56, gy: -1 },
  lofty:   { lean: -9,  pitch: -.065,  lid: .46, gy: -4 },
  address: { lean: 9,   pitch: .018,   lid: .3,  gy: 2 },
  final:   { lean: -7,  pitch: -.055,  lid: .58, gy: -2 },
};

// ---- the edited take ------------------------------------------------------------------------------------------------
export function editedTake(seg) {
  const ps = phrases(seg), b = resolveBeats(ps), vis = visemes(seg, ps), fps = seg.fps;
  // pose schedule: [time the pose is reached, pose, transition seconds]
  const sched = [[0, 'neutral', .01], [b.ask, 'ask', .3], [b.absurd + .06, 'verdict', .1], [b.soul + .1, 'lofty', .45],
    [b.machine1 + .12, 'address', .3], [b.machine2 + .12, 'address', .3], [b.machine3 + .12, 'address', .3], [b.end + .35, 'final', .5]];
  const pose = t => {
    let cur = POSES.neutral;
    for (let k = 0; k < sched.length; k++) {
      const [tk, name, tr] = sched[k], P = POSES[name];
      if (t >= tk) cur = P; else if (t > tk - tr) { const x = inOut((t - (tk - tr)) / tr); const o = {}; for (const key in P) o[key] = lerp(cur[key], P[key], x); return o; } else break;
    }
    return cur;
  };
  const jabs = ['cannot1', 'cannot2', 'cannot3'].map(id => ({ t: b[id], a: 8 + 14 * Math.max(...[0, .05, .1, .15, .2].map(d => envAt(seg, b[id] + d))) }));  // his voice sets the size
  const stamps = [['absurd', 0], ['felt', 1], ['cream', 2], ['take', 3]].map(([id, k]) => ({ t: b[id] + .08, block: k }));
  // deliberate blinks: only in pauses after a phrase, never mid-word
  const blinks = [1, 2, 4, 5].map(i => ps[i] ? ps[i].t1 + .05 : null).filter(x => x !== null);
  // gears: turn with the gated voice, three times faster while he says "Thinking is a function…"
  const n = seg.env[SPEAKER].length, gear = new Float64Array(n + 1);
  for (let f = 0; f < n; f++) gear[f + 1] = gear[f] + (vis.inPh[f] >= 0 ? seg.env[SPEAKER][f] * (vis.inPh[f] === 2 ? 3 : 1) : 0) / fps;
  const at = (arr, t) => { const x = clamp(t * fps, 0, arr.length - 1), i = Math.floor(x); return lerp(arr[i], arr[Math.min(arr.length - 1, i + 1)], x - i); };
  return {
    mode: 'edited', ps, beats: b, vis, stamps, jabs, blinks,
    state(t) {
      const P = pose(t); let lean = P.lean, pitch = P.pitch, lid = P.lid, gy = P.gy;
      for (const j of jabs) { const k = impulse(t, j.t); lean += j.a * k; pitch += .04 * k; }
      { const k = impulse(t, b.absurd, { pre: .1, rise: .06, decay: .3 }); lean -= 10 * k; pitch -= .03 * k; }
      { const k = impulse(t, b.think, { pre: .1, rise: .12, decay: .4, anti: .2 }); pitch -= .02 * k; }
      for (const s of stamps.slice(1)) pitch += .02 * impulse(t, s.t, { pre: .05, rise: .06, decay: .2, anti: 0 });
      for (const tb of blinks) { const d = t - tb; if (d > 0 && d < .2) lid = Math.max(lid, d < .06 ? d / .06 : d < .1 ? 1 : 1 - (d - .1) / .1); }
      const f = Math.round(t * fps), jaw = f >= 0 && f < vis.open.length ? vis.open[f] : 0;
      const glow = t < b.soul ? 0 : t < b.soul + .15 ? (t - b.soul) / .15 : lerp(1, .45, clamp((t - b.soul - .15) / 1.5));
      return { lean, pitch, lid: clamp(lid), gy, jaw, gear: at(gear, t), glow };
    },
  };
}

// ---- the live take: what continuous capture does by itself (kept for the live/processed comparison) ----------------
export function liveTake(seg) {
  const ps = phrases(seg), b = resolveBeats(ps), fps = seg.fps, e = seg.env[SPEAKER], n = e.length;
  // triggers fire on every loud onset (env crossing .9, 0.25 s refractory): that is how a loudness-bound trigger behaves
  const trig = []; let lastT = -9;
  for (let f = 1; f < n; f++) if (e[f] >= .9 && e[f - 1] < .9 && f / fps - lastT > .25) { trig.push(f / fps); lastT = f / fps; }
  const gear = new Float64Array(n + 1); for (let f = 0; f < n; f++) gear[f + 1] = gear[f] + e[f] / fps;
  const at = (arr, t) => { const x = clamp(t * fps, 0, arr.length - 1), i = Math.floor(x); return lerp(arr[i], arr[Math.min(arr.length - 1, i + 1)], x - i); };
  return {
    mode: 'live', ps, beats: b, triggers: trig,
    stamps: trig.map((t, k) => ({ t, block: Math.min(3, k) })), jabs: trig.map(t => ({ t, a: 16 })), blinks: [],
    state(t) {
      const v = envAt(seg, t);
      let lean = 16 * v - 4 + 3 * noise(t * 6, 1), pitch = .035 * (v - .4) + .012 * noise(t * 9, 3);
      for (const tb of trig) { const k = impulse(t, tb); lean += 12 * k; pitch += .03 * k; }
      let lid = .15 + .1 * noise(t * 3, 4); const bl = noise(t * 1.3, 7); if (bl > .72) lid = 1;   // sensor blinks land anywhere
      return { lean, pitch, lid: clamp(lid), gy: 3.2 * noise(t * 8, 5), jaw: clamp(v * 1.05 + .08 * noise(t * 20, 6)), gear: at(gear, t), glow: v };
    },
  };
}
