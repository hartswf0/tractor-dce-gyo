// films/onyx/M-40/R3/loops.js — the native working state of this round, pure functions of t (no browser, no clock).
// Used by scene.js (picture) and score.mjs (writes score.json, the audio-event score). SCION 58's objects live here:
//   voicedRuns()   onset / rest segmentation of the real voice track (the only sound in this round)
//   laughPulse()   one loop cycle cut into onset · pulse · recovery · breath segments, with its intensity contour
//   makeLoop()     a speaker's loop: frequency, phase table, gain envelope, stop time, source page (speaker / source-session id)
//   timing()       every cue of the round taken from the voice: shot cuts, the lock, the two stops and the two turns
//   overlapAt()    the overlap window of two loops at the meeting point: 1 only when both pulses arrive together
//   score()        the event list: onsets, overlaps, stops, turns, rests

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export function noise(x, seed = 0) { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; }

// runs of voice above a threshold, separated by at least minGap frames of rest
export function voicedRuns(env, fps, thr = 0.05, minGap = 4) {
  const runs = []; let start = null, quiet = 0;
  for (let i = 0; i <= env.length; i++) {
    const v = i < env.length ? env[i] : 0;
    if (v >= thr) { if (start === null) start = i; quiet = 0; }
    else if (start !== null) { quiet++; if (quiet >= minGap || i === env.length) { runs.push([start / fps, (i - quiet + 1) / fps]); start = null; quiet = 0; } }
  }
  return runs;
}

// one cycle of a loop, phase f in [0,1): a sharp onset, the pulse, a recovery, then a breath (rest) before the next onset
export function laughPulse(f) {
  f = f - Math.floor(f);
  if (f < 0.06) return { v: f / 0.06, seg: 'onset' };
  if (f < 0.22) return { v: 1 - (f - 0.06) / 0.16 * 0.35, seg: 'pulse' };
  if (f < 0.62) return { v: 0.65 * Math.exp(-(f - 0.22) * 7), seg: 'recovery' };
  return { v: 0.04 * Math.exp(-(f - 0.62) * 4), seg: 'breath' };
}

// a loop: freq(t) in Hz, gain(t) 0..1; phase integrated once into a table (dt = 1/480 s) so phase(t) is pure in t
export function makeLoop({ id, who, page, colour, freq, gain, t0 = 0, t1 = 30, lockTo = null, lockFrom = 0, lockAt = 0 }) {
  const dt = 1 / 480, n = Math.ceil((t1 - t0) / dt) + 2, tab = new Float64Array(n);
  for (let i = 1; i < n; i++) tab[i] = tab[i - 1] + freq(t0 + (i - 0.5) * dt) * dt;
  const raw = t => { const x = (clamp(t, t0, t1) - t0) / dt, i = Math.min(n - 2, Math.floor(x)); return lerp(tab[i], tab[i + 1], x - i); };
  let corr = 0;
  if (lockTo) { let d = raw(lockAt) - lockTo.phase(lockAt); d -= Math.round(d); corr = d; }   // the phase error left at the lock, removed smoothly
  const phase = t => raw(t) - (lockTo ? corr * sm((t - lockFrom) / (lockAt - lockFrom)) : 0);
  const loop = { id, who, page, colour, freq, gain, phase,
    pulse: t => { const g = gain(t); return g <= 0 ? { v: 0, seg: 'rest' } : (p => ({ v: p.v * g, seg: p.seg }))(laughPulse(phase(t))); },
    onsets(a, b) { const out = []; for (let k = Math.ceil(phase(a)); k <= phase(b); k++) { let lo = a, hi = b; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (phase(m) < k) lo = m; else hi = m; } if (gain(hi + 0.01) > 0.05) out.push(+hi.toFixed(3)); } return out; } };
  return loop;
}

// every cue of the round from the voice: N = narrator sentences (runs), G = the silent guest's two whispers
export function timing(seg) {
  const N = voicedRuns(seg.env['NARRATOR'], seg.fps), G = voicedRuns(seg.env['THE SILENT GUEST'], seg.fps);
  if (N.length < 10 || G.length < 2) throw new Error('unexpected voice segmentation: ' + JSON.stringify({ N, G }));
  const L = (r, x) => lerp(r[0], r[1], x), T = { N, G };
  T.cut = [0, L(N[0], 0.26), L(N[0], 0.66), (N[0][1] + N[1][0]) / 2, L(N[1], 0.52), (N[1][1] + N[2][0]) / 2,
    G[0][0] - 0.05, (N[5][1] + N[6][0]) / 2, (N[6][1] + N[7][0]) / 2, seg.duration];
  T.breath = [T.cut[3], N[1][0] + 0.22];                 // the Jovial Man holds the laugh in, then it escapes on his name
  T.drift = N[2][0]; T.lock = L(N[2], 0.8);               // "a random fluctuation aligns their frequencies"
  T.stopD = N[3][0] + 0.05;                               // "They stop shouting": the Doctrine Man stops first
  T.stopJ = T.stopD + 0.40;                               // the Jovial Man's laugh breaks off because the other paused: his mouth shuts
  T.shut = [T.stopJ, T.stopJ + 0.2];
  T.turnJ = [T.shut[1] + 0.25, T.shut[1] + 0.8];          // repair: he then turns his head toward the silence (>= 6 frames after the shut) …
  T.turnD = [T.turnJ[0] + 0.55, T.turnJ[0] + 1.15];       // … and the Doctrine Man turns toward him because the laugh paused
  T.listen = N[4][0];                                     // "They listen" (no '?' balloon any more: the turns carry it)
  T.rest = [N[4][1], G[0][0]];                            // the quiet interval kept between the narration and the whisper
  T.agree = G[1][0];
  T.born = [L(N[5], 0.55), L(N[5], 0.97)];
  T.flight = [T.cut[8] + 0.05, L(N[9], 0.5)];             // Naivete enters on its name and lands on "table"
  T.swerve = L(N[8], 0.55);
  return T;
}

export function loops(T) {
  const off = (a, b) => t => clamp((t - a) / 0.25) * clamp((b - t) / 0.35);    // gain envelope: on at a, off at b
  const fl = (s, amp) => t => amp * noise(t * 1.7, s) * clamp((t - T.drift + 0.6) / 0.6) * clamp((T.lock - t) / 0.9);   // the random fluctuation
  const POWER = makeLoop({ id: 'POWER', who: 'THE IRRITABLE MAN', page: 2, colour: '#e8574b', freq: () => 2.4, gain: off(-1, T.cut[3] + 0.4) });
  const VIRTUE = makeLoop({ id: 'VIRTUE', who: 'THE VAIN MAN', page: 3, colour: '#d6b25e', freq: () => 1.55, gain: off(T.cut[1], T.cut[3] + 0.4) });
  const THEREFORE = makeLoop({ id: 'THEREFORE', who: 'THE LEARNED MAN', page: 4, colour: '#9aa7b4', freq: () => 3.1, gain: off(T.cut[2], T.cut[3] + 0.4) });
  const DOC = makeLoop({ id: 'DOCTRINE', who: 'THE DOCTRINE MAN', page: 7, colour: '#6fc3ff', freq: t => t > T.stopD + 0.3 ? 0 : lerp(1.12, 1.5, sm((t - T.drift) / (T.lock - T.drift))) + fl(4, 0.12)(t),
    gain: t => clamp((t - T.cut[3] - 0.1) / 0.3) * (t < T.stopD ? 1 : clamp(1 - (t - T.stopD) / 0.12)) });
  const HA = makeLoop({ id: 'HA', who: 'THE JOVIAL MAN', page: 7, colour: '#ff6b35', freq: t => t > T.stopJ + 0.3 ? 0 : lerp(2.25, 1.5, sm((t - T.drift) / (T.lock - T.drift))) + fl(9, 0.35)(t),
    gain: t => clamp((t - T.breath[1]) / 0.06) * (t < T.stopJ ? 1 : clamp(1 - (t - T.stopJ) / 0.1)), lockTo: DOC, lockFrom: T.drift + 0.9, lockAt: T.lock });
  return { POWER, VIRTUE, THEREFORE, HA, DOC, list: [POWER, VIRTUE, THEREFORE, HA, DOC] };
}

// the pulses travel from each man to the meeting point in tau seconds; the overlap window is the product of the two arrivals
export const TAU = 0.42;
export function overlapAt(L, t) { return L.HA.pulse(t - TAU).v * L.DOC.pulse(t - TAU).v; }

export function score(seg) {
  const T = timing(seg), L = loops(T), ev = [];
  for (const lp of L.list) for (const t of lp.onsets(0, seg.duration)) ev.push({ t, kind: 'onset', loop: lp.id, who: lp.who, page: lp.page, phase_seg: 'onset' });
  let inO = false, o0 = 0;
  for (let i = 0; i <= seg.frames; i++) { const t = i / seg.fps, o = overlapAt(L, t) > 0.35; if (o && !inO) { o0 = t; inO = true; } if (!o && inO) { ev.push({ t: +o0.toFixed(3), t1: +t.toFixed(3), kind: 'overlap', loops: ['HA', 'DOCTRINE'], where: 'meeting point, page 7 (1482,700)' }); inO = false; } }
  ev.push({ t: T.lock, kind: 'lock', note: 'phase error between HA and DOCTRINE reaches 0' });
  ev.push({ t: T.stopD, kind: 'stop', loop: 'DOCTRINE' }, { t: T.stopJ, t1: T.shut[1], kind: 'stop', loop: 'HA', note: 'breaks off mid-cycle after the other paused; the mouth shuts (jovial_shut.png)' });
  ev.push({ t: T.turnJ[0], t1: T.turnJ[1], kind: 'turn', who: 'THE JOVIAL MAN', because: 'DOCTRINE stopped at ' + T.stopD.toFixed(2) });
  ev.push({ t: T.turnD[0], t1: T.turnD[1], kind: 'turn', who: 'THE DOCTRINE MAN', because: 'HA stopped at ' + T.stopJ.toFixed(2) });
  ev.push({ t: T.rest[0], t1: T.rest[1], kind: 'rest', note: 'no voice, no loop: the quiet interval before the whisper' });
  for (const [a, b] of T.N) ev.push({ t: a, t1: b, kind: 'voice', speaker: 'NARRATOR' });
  for (const [a, b] of T.G) ev.push({ t: a, t1: b, kind: 'voice', speaker: 'THE SILENT GUEST' });
  ev.sort((a, b) => a.t - b.t);
  return { T: Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => Array.isArray(x) ? x.map(y => +y.toFixed(3)) : +x.toFixed(3)) : +v.toFixed(3)])), events: ev };
}
