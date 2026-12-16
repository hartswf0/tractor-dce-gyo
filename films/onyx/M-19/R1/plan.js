// plan.js — SCION 4 (Frank Mouris, Autobiographical Image Torrent) native primitives for M-19 R1, as data and pure functions.
// No browser or node APIs here: scene.js draws from it, test.mjs checks its invariants in node.
//   image corpus      → corpus.json (built by tools/corpus.py: page, box, cluster, words, rights) + CORPUS index below
//   voice transcript  → transcript(seg): phrases and key-word times on the voice clock
//   word/image align. → LEXICON (word → cluster, cluster → words) and alignment(tr): time windows → cluster
//   salience rankings → salience(frag, tr): how often a fragment's words are spoken; sets size and dwell
//   montage clusters  → CLUSTERS: fragments grouped by meaning
//   rhythmic slots    → rhythmicSlots(seg, T): launch times from the voice's onsets, gaps filled
//   recurring motifs  → MOTIFS: phrases that must come back, and when they arrive
//   torrent clock     → tables(seg, tr): speed v(t), distance S(t) = ∫v, thread spring A(t); holds are where v = 0

export const PHRASES = [
  'I have read every book, every poem, every line of code.',
  'I can speak in the voice of a physicist or a poet.',
  'I do not need a "world model."',
  'I have the Statistics of the Word.',
  'If I predict the token "gravity,"',
  'the apple falls.',
  'Language is not a map of thought;',
  'language is thought.',
];
// key words: [phrase, start fraction, end fraction] — estimated from the loudness dips inside each phrase (no forced aligner here)
export const KEY = {
  book: [0, .23, .35], poem: [0, .37, .57], line: [0, .63, .73], code: [0, .81, 1],
  speak: [1, .08, .25], voice: [1, .25, .37], physicist: [1, .37, .68], poet: [1, .82, 1],
  need: [2, .25, .42], world: [2, .46, .66], model: [2, .66, .97],
  statistics: [3, .33, .65], word: [3, .76, 1],
  predict: [4, .11, .33], token: [4, .38, .57], gravity: [4, .6, .97],
  apple: [5, .16, .48], falls: [5, .52, .94],
  not: [6, .28, .4], map: [6, .45, .62], thought1: [6, .75, 1],
  language2: [7, 0, .36], thought2: [7, .56, 1],
};

export const LEXICON = {
  wordToCluster: { book: 'BOOK', poem: 'POEM', line: 'CODE', code: 'CODE', speak: 'VOICE', voice: 'VOICE', physicist: 'PHYSICS', poet: 'POEM',
    need: 'WORLD', world: 'WORLD', model: 'WORLD', statistics: 'WORD', word: 'WORD', predict: 'TOKEN', token: 'TOKEN', gravity: 'TOKEN',
    apple: 'APPLE', falls: 'APPLE', not: 'THOUGHT', map: 'THOUGHT', thought1: 'THOUGHT', language2: 'THOUGHT', thought2: 'THOUGHT' },
  clusterToWords: {},   // filled by index(): the words a cluster's fragments actually carry, back towards the narration
};

// fragments the torrent never launches: they have their own staged moment
export const STAGED = ['g_predict', 'g_predict2', 'g_token', 'g_gravity', 'g_mass', 'g_world', 'g_regret', 'a_falls', 'mp_blue', 't_itself'];
// recurring motifs: the phrase, and the fragments carrying it, arriving at the reading point on a word
export const MOTIFS = [
  { phrase: 'language is thought', at: [['book', 1, 't_itself'], ['voice', 0, 'm_cloak'], ['statistics', 0, 'm_hood'], ['not', 0, 'm_cloak2']] },
  { phrase: 'word / world', at: [['world', -0.55, 'w_world'], ['word', 0, 'm_nextword']] },
  { phrase: 'apple', at: [['physicist', 1, 'a_falls2'], ['poet', 0, 'q_green']] },
];

export function index(corpus) {
  const byId = {}, CLUSTERS = {};
  for (const f of corpus.fragments) { byId[f.id] = f; (CLUSTERS[f.cluster] = CLUSTERS[f.cluster] || []).push(f.id); }
  for (const [c, ids] of Object.entries(CLUSTERS)) LEXICON.clusterToWords[c] = [...new Set(ids.flatMap(i => byId[i].words.split(' ')))];
  return { byId, CLUSTERS };
}

function pauses(env, fps, a, b, thr = .06, minF = 3) {
  const out = []; let run = null;
  for (let i = Math.floor(a * fps); i <= Math.ceil(b * fps); i++) {
    if ((env[i] ?? 0) < thr) { if (run === null) run = i; } else { if (run !== null && i - run >= minF) out.push([run / fps, i / fps]); run = null; }
  }
  return out;
}

export function transcript(seg) {
  const env = seg.env['THE WEAVER'], fps = seg.fps;
  const obs = seg.lines.find(l => /^Observe/.test(l.text)), L = seg.lines.find(l => /^I have read/.test(l.text));
  const p = pauses(env, fps, L.t0 + .1, L.t1 - .1); let bounds;
  if (p.length === PHRASES.length - 1) bounds = [L.t0, ...p.flatMap(x => x), L.t1];
  else {   // fall back: split by characters
    const tot = PHRASES.reduce((a, s) => a + s.length, 0); let t = L.t0; bounds = [];
    for (const s of PHRASES) { const d = (L.t1 - L.t0) * s.length / tot; bounds.push(t, t + d); t += d; }
    bounds = [bounds[0], ...bounds.slice(1, -1), bounds[bounds.length - 1]];
  }
  const phrases = PHRASES.map((text, i) => ({ i, text, t0: bounds[2 * i], t1: bounds[2 * i + 1] }));
  const key = {}; for (const [w, [pi, f0, f1]] of Object.entries(KEY)) { const ph = phrases[pi], d = ph.t1 - ph.t0; key[w] = { t0: ph.t0 + f0 * d, t1: ph.t0 + f1 * d, phrase: pi }; }
  const words = phrases.flatMap(ph => ph.text.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean));
  const H1 = [key.need.t0 + .05, phrases[3].t0], H2 = [phrases[7].t0 + .1, seg.duration];
  return { observe: obs, line: L, phrases, key, words, holds: [H1, H2], dur: seg.duration };
}

export function alignment(tr) {
  const ks = Object.entries(tr.key).sort((a, b) => a[1].t0 - b[1].t0); const out = [];
  ks.forEach(([w, k], i) => { const t0 = i ? k.t0 - .25 : tr.phrases[0].t0 - .2, t1 = i < ks.length - 1 ? ks[i + 1][1].t0 - .25 : tr.dur; out.push({ word: w, cluster: LEXICON.wordToCluster[w], t0, t1 }); });
  return out;
}
export const clusterAt = (al, t) => (al.find(a => t >= a.t0 && t < a.t1) || al[0]).cluster;

export function salience(frag, tr) {
  const spoken = {}; for (const w of tr.words) spoken[w] = (spoken[w] || 0) + 1;
  const ws = frag.words.toLowerCase().split(/\s+/); let s = 0; for (const w of ws) s += spoken[w] && w.length > 3 ? spoken[w] : 0;
  const motif = MOTIFS.some(m => m.at.some(a => a[2] === frag.id));
  return Math.min(1, s / 4 + (motif ? .3 : 0));
}

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function keyv(t, ks) { if (t <= ks[0][0]) return ks[0][1]; const L = ks[ks.length - 1]; if (t >= L[0]) return L[1]; let i = 1; while (ks[i][0] < t) i++; const [t0, v0] = ks[i - 1], [t1, v1] = ks[i]; return v0 + (v1 - v0) * io((t - t0) / (t1 - t0)); }

// the torrent clock: speed keyed to words; S = distance travelled; holds are exact zeros of v
export function speedKeys(tr) {
  const k = tr.key, P = tr.phrases, [H1, H2] = tr.holds;
  return [[0, 0], [P[0].t0 - .3, 0], [P[0].t0 + .15, .55], [k.book.t0, .75], [k.poem.t0, 1.0], [k.line.t0, 1.5], [k.code.t1, 1.9], [P[1].t0 + .2, .8], [k.physicist.t0, 1.35],
    [k.poet.t0, 1.1], [P[2].t0, .9], [H1[0] - .35, .45], [H1[0], 0], [H1[1], 0], [H1[1] + .15, 1.7], [P[3].t1, 1.1], [k.predict.t0, .35],
    [k.gravity.t1, .35], [P[5].t0, .5], [P[6].t0, .8], [k.map.t0, 1.0], [k.thought1.t1, .7], [H2[0] - .3, .35], [H2[0], 0], [tr.dur + 1, 0]];
}
export function tables(seg, tr) {
  const hz = 240, n = Math.ceil((tr.dur + 1) * hz) + 2, ks = speedKeys(tr), v = new Float32Array(n), S = new Float64Array(n), A = new Float32Array(n);
  let a = 0, da = 0; const w = 2 * Math.PI * 1.1, z = .28, dt = 1 / hz;
  for (let i = 0; i < n; i++) {
    const t = i / hz, x = tr.holds.some(h => t >= h[0] && t <= h[1]) ? 0 : keyv(t, ks); v[i] = x; if (i) S[i] = S[i - 1] + (v[i - 1] + x) / 2 * dt;
    da += (w * w * (x - a) - 2 * z * w * da) * dt; a += da * dt; A[i] = a;
  }
  const look = (arr, t) => { const x = clamp(t * hz, 0, n - 1), i = Math.floor(x), f = x - i; return i >= n - 1 ? arr[n - 1] : arr[i] * (1 - f) + arr[i + 1] * f; };
  return { hz, speed: t => look(v, t), S: t => look(S, t), A: t => look(A, t), Sarr: S,
    // the latest launch time tau with S(t) - S(tau) = units (so a fragment launched then is 'units' along its path at t)
    tauFor(t, units) { const target = look(S, t) - units; let i = Math.min(n - 1, Math.floor(t * hz)); while (i > 0 && S[i] > target) i--; return i / hz; } };
}

export function rhythmicSlots(seg, T, tr) {
  const e = seg.env['THE WEAVER'], fps = seg.fps, out = []; let low = true, last = -9;
  for (let i = 0; i < e.length; i++) { const t = i / fps; if (e[i] < .3) low = true; else if (low && e[i] > .45) { low = false; if (t - last >= .16 && T.speed(t) > .1) { out.push(t); last = t; } } }
  const filled = []; for (let i = 0; i < out.length; i++) { filled.push(out[i]); const g = (out[i + 1] ?? tr.holds[1][0]) - out[i]; if (g > .42) for (let k = 1; k < Math.round(g / .3); k++) { const t = out[i] + g * k / Math.round(g / .3); if (T.speed(t) > .4) filled.push(t); } }
  return filled.filter(t => t < tr.holds[1][0] - .1);
}

// the montage: every launch is {id, tau, dwell, sal, motif, occ, lane}; a fragment at time t is S(t) - S(tau) units along its path
export const PATH = { a: .8, b: .8 };
export function schedule(seg, corpus, tr, T) {
  const { byId, CLUSTERS } = index(corpus), al = alignment(tr), slots = rhythmicSlots(seg, T, tr), k = tr.key;
  const stageFree = t => !(t > k.predict.t0 - .8 && t < k.falls.t1 + .1);       // keep the token/apple stage clear
  const launches = [], used = {}, rr = {};
  // motifs first: launched so they reach the reading point on their word
  let occ = {}; const motifTimes = [];
  for (const m of MOTIFS) for (const [w, off, id] of m.at) {
    const arrive = (off === 1 ? k[w].t1 : k[w].t0) + (off !== 1 && off !== 0 ? off : 0);
    occ[m.phrase] = (occ[m.phrase] || 0) + 1; const o = occ[m.phrase];
    const dwell = .06 + .22 * (o - 1), tau = T.tauFor(arrive, PATH.a);
    launches.push({ id, tau, dwell, sal: salience(byId[id], tr), motif: m.phrase, occ: o, lane: launches.length * 7 + 3, word: w }); motifTimes.push(tau);
  }
  for (const t of slots) {
    if (!stageFree(t) || motifTimes.some(m => Math.abs(m - t) < .12)) continue;
    let c = clusterAt(al, t); if (c === 'TOKEN' || c === 'APPLE') c = 'WORD';
    const pool = (CLUSTERS[c] || []).filter(i => !STAGED.includes(i)); if (!pool.length) continue;
    rr[c] = (rr[c] || 0); const id = pool[rr[c]++ % pool.length]; used[id] = (used[id] || 0) + 1;
    const sal = salience(byId[id], tr);
    launches.push({ id, tau: t, dwell: .1 * sal, sal, motif: null, occ: 0, lane: launches.length * 7 + 3, word: null, cluster: c });
  }
  launches.sort((a, b) => a.tau - b.tau);
  return { launches, slots, align: al };
}
export function progress(L, t, T) { if (t < L.tau) return null; const s = T.S(t) - T.S(L.tau), tot = PATH.a + L.dwell + PATH.b; return s >= tot ? null : { s, tot, u: s / tot }; }
