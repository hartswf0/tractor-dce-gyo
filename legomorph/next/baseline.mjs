// The first next-piece predictors, made of counts only, and their test. One real set is held out; the tables are
// made from the other real sets; at each placement of the held-out set the models rank what comes next.
// Run: node legomorph/next/baseline.mjs [corpusDir]
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { mould, R24, rotIndex, mul } from './corpus.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.argv[2] ?? path.join(here, 'data');
const { models, descs } = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(DIR, 'corpus.json.gz'))));
const TOPJ = 40;     // of the joints seen between two moulds, how many of the most frequent are tried
const WINDOW = 64;   // a new part is joined to one of the parts placed last: how many are looked at
const NEAR = [100, 60, 100]; // two parts are neighbours when their origins are no farther apart than this (LDU; x, y, z in the first part's frame)

// ---------- tokens
const vocab = new Map(), names = [];
const tok = (id) => { const m = mould(id); if (!vocab.has(m)) { vocab.set(m, names.length); names.push(m); } return vocab.get(m); };
const T = (R) => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
const seqs = models.map((m) => ({ name: m.name, group: m.group, set: m.set, steps: m.steps,
  parts: m.parts.map(([id, c, x, y, z, r, step, mat]) => ({ k: tok(id), c, t: [x, y, z], R: r >= 0 ? R24[r] : mat, sq: r >= 0, step })) }));
const V = names.length;
// the joint between an earlier part A and a new part B: B's turn and place as seen from A. A whole number of LDU, and one of the 24 square turns.
function joint(A, B) {
  const Rt = T(A.R), d = [B.t[0] - A.t[0], B.t[1] - A.t[1], B.t[2] - A.t[2]];
  const o = [Rt[0] * d[0] + Rt[1] * d[1] + Rt[2] * d[2], Rt[3] * d[0] + Rt[4] * d[1] + Rt[5] * d[2], Rt[6] * d[0] + Rt[7] * d[1] + Rt[8] * d[2]];
  if (Math.abs(o[0]) > NEAR[0] || Math.abs(o[1]) > NEAR[1] || Math.abs(o[2]) > NEAR[2]) return null;
  const r = rotIndex(mul(Rt, B.R)); if (r < 0) return null;
  const q = o.map((v) => Math.round(v)); if (o.some((v, i) => Math.abs(v - q[i]) > 0.26)) return null;
  return r + ':' + q.join(',');
}
const poseKey = (R, t) => rotIndex(R) + '|' + t.map((v) => Math.round(v * 2) / 2).join(',');
function fromJoint(A, key) { // the pose that this joint gives a new part beside A
  const [r, o] = key.split(':'), q = o.split(',').map(Number), R = A.R;
  return { R: mul(R, R24[+r]), t: [R[0] * q[0] + R[1] * q[1] + R[2] * q[2] + A.t[0], R[3] * q[0] + R[4] * q[1] + R[5] * q[2] + A.t[1], R[6] * q[0] + R[7] * q[1] + R[8] * q[2] + A.t[2]] };
}

// ---------- tables, with what each model gave to them kept apart, so that a held-out model can be taken away
function tables(train) {
  const uni = new Float64Array(V), bi = new Map(), co = new Map(), J = new Map(), Ji = new Map(), own = new Map();
  const add = (map, a, b, n, o, tag) => { let m = map.get(a); if (!m) map.set(a, m = new Map()); m.set(b, (m.get(b) ?? 0) + n); if (o) { const kk = tag + a + '>' + b; o.set(kk, (o.get(kk) ?? 0) + n); } };
  for (const s of train) {
    const o = new Map(); own.set(s, o); const cnt = new Map();
    s.parts.forEach((p, i) => {
      cnt.set(p.k, (cnt.get(p.k) ?? 0) + 1);
      if (i) add(bi, s.parts[i - 1].k, p.k, 1, o, 'b');
      for (let j = Math.max(0, i - WINDOW); j < i; j++) { const A = s.parts[j], key = joint(A, p); if (key) { add(J, A.k * V + p.k, key, 1, o, 'j'); add(Ji, A.k + '|' + key, p.k, 1, null); } }
    });
    for (const [k, n] of cnt) { uni[k] += n; o.set('u' + k, n); }
    for (const j of cnt.keys()) for (const [k, n] of cnt) add(co, j, k, n, null);
    o.cnt = cnt;
  }
  return { uni, bi, co, J, Ji, own };
}

// ---------- the models: each gives every mould a score for "comes next"
function scorer(Tb, held) {
  const o = held ? Tb.own.get(held) : null, sub = (tag, a, b) => (o ? o.get(tag + a + '>' + b) ?? 0 : 0);
  const uni = Float64Array.from(Tb.uni); if (o) for (const [k, n] of o.cnt) uni[k] -= n;
  const N = uni.reduce((a, b) => a + b, 0), pu = uni.map((v) => (v + 0.01) / (N + 0.01 * V));
  const biRow = (a) => { const out = new Float64Array(V); let n = 0; for (const [b, c] of Tb.bi.get(a) ?? []) { const v = c - sub('b', a, b); out[b] = v; n += v; } return [out, n]; };
  const coRow = (j) => { const out = new Float64Array(V); let n = 0; const mine = o?.cnt.has(j); for (const [k, c] of Tb.co.get(j) ?? []) { const v = c - (mine ? o.cnt.get(k) ?? 0 : 0); out[k] = v; n += v; } return [out, n]; };
  const coCache = new Map(), biCache = new Map();
  const jCache = new Map();
  // the joints of a pair of moulds, the most frequent first. Only the TOPJ most frequent are used to make poses.
  const jointRow = (a, k) => { const id = a * V + k, m = Tb.J.get(id); if (!m) return null; let out = jCache.get(id); if (out === undefined) { const list = []; let n = 0; for (const [key, c] of m) { const v = o ? c - sub('j', id, key) : c; if (v > 0) { list.push([key, v]); n += v; } } out = n ? { n, list: list.sort((x, y) => y[1] - x[1]).slice(0, TOPJ) } : null; jCache.set(id, out); } return out; };
  return {
    pu,
    // which part: P(k | the parts placed so far)
    coAdd(state, j) { if (!coCache.has(j)) coCache.set(j, coRow(j)); const [cr, cn] = coCache.get(j); if (!cn) return; state.used++; for (let k = 0; k < V; k++) state.sum[k] += cr[k] / cn; },
    which(prefix, counts, state) {
      const n = prefix.length, out = { unigram: pu };
      const cache = new Float64Array(V); for (const [k, c] of counts) cache[k] = c / n;
      const lam = n / (n + 8); out.cache = pu.map((v, k) => lam * cache[k] + (1 - lam) * v);
      const a = prefix[n - 1].k; if (!biCache.has(a)) biCache.set(a, biRow(a)); const [br, bn] = biCache.get(a);
      const lb = bn / (bn + 5); out.bigram = pu.map((v, k) => (bn ? lb * br[k] / bn : 0) + (1 - lb) * v);
      const cooc = state.sum, used = state.used;
      out.cooc = used ? pu.map((v, k) => 0.9 * cooc[k] / used + 0.1 * v) : pu;
      out.mix = pu.map((v, k) => 0.4 * out.cache[k] + 0.25 * out.bigram[k] + 0.25 * out.cooc[k] + 0.1 * v);
      return out;
    },
    // where: poses for a part of mould k, voted for by the joints that the tables hold between k and the parts placed last
    where(prefix, k, taken) {
      const votes = new Map();
      for (let j = Math.max(0, prefix.length - WINDOW); j < prefix.length; j++) {
        const A = prefix[j], row = jointRow(A.k, k); if (!row) continue;
        const n = row.n;
        for (const [key, c] of row.list) { const p = fromJoint(A, key), pk = poseKey(p.R, p.t); if (taken.has(k + '@' + pk)) continue; const v = votes.get(pk); if (v) v.w += c / n; else votes.set(pk, { w: c / n, p }); }
      }
      return votes;
    },
    // what goes here: the moulds that the tables put at this place beside the parts placed last
    here(prefix, B) {
      const out = new Float64Array(V); let any = false;
      for (let j = Math.max(0, prefix.length - WINDOW); j < prefix.length; j++) {
        const A = prefix[j], key = joint(A, B); if (!key) continue;
        for (const [k, c0] of Tb.Ji.get(A.k + '|' + key) ?? []) { const c = c0 - sub('j', A.k * V + k, key); if (c > 0) { out[k] += c; any = true; } }
      }
      return any ? out : null;
    },
  };
}
const rankOf = (scores, k) => { const s = scores[k]; let r = 1; for (let i = 0; i < scores.length; i++) if (scores[i] > s) r++; return r; };
const topK = (scores, n) => [...scores.keys()].sort((a, b) => scores[b] - scores[a]).slice(0, n);

function evaluate(test, sc, opt = {}) {
  const M = {}, hit = (name, r) => { const m = (M[name] ??= { n: 0, top1: 0, top5: 0, top10: 0, mrr: 0 }); m.n++; if (r === 1) m.top1++; if (r <= 5) m.top5++; if (r <= 10) m.top10++; m.mrr += 1 / r; };
  const W = { n: 0, square: 0, some: 0, among: 0, top1: 0, top5: 0, top20: 0, cands: 0 }, Hr = { n: 0, some: 0 }, Jn = { n: 0, top1: 0, top5: 0, top20: 0 };
  const counts = new Map(), taken = new Set(), every = opt.every ?? 1, state = { sum: new Float64Array(V), used: 0 };
  test.parts.forEach((p, i) => {
    if (i) {
      const prefix = test.parts.slice(0, i), w = sc.which(prefix, counts, state);
      for (const name in w) hit(name, rankOf(w[name], p.k));
      if (opt.where && i % every === 0) {
        W.n++;
        if (rotIndex(p.R) >= 0) {
          W.square++;
          const votes = sc.where(prefix, p.k, taken), truth = poseKey(p.R, p.t), sorted = [...votes].sort((a, b) => b[1].w - a[1].w);
          W.cands += sorted.length; if (sorted.length) W.some++;
          const r = sorted.findIndex(([pk]) => pk === truth) + 1;
          if (r) { W.among++; if (r === 1) W.top1++; if (r <= 5) W.top5++; if (r <= 20) W.top20++; }
          // the whole next token: which part and where, from the 10 most likely moulds
          const cand = [];
          for (const k of topK(w.mix, 10)) { const v = k === p.k ? votes : sc.where(prefix, k, taken); let tot = 0; for (const x of v.values()) tot += x.w; for (const [pk, x] of v) cand.push([w.mix[k] * x.w / tot, k, pk]); }
          cand.sort((a, b) => b[0] - a[0]); const jr = cand.findIndex((c) => c[1] === p.k && c[2] === truth) + 1;
          Jn.n++; if (jr === 1) Jn.top1++; if (jr && jr <= 5) Jn.top5++; if (jr && jr <= 20) Jn.top20++;
        } else Jn.n++;
        const h = sc.here(prefix, p); Hr.n++; if (h) { Hr.some++; hit('here', rankOf(h, p.k)); } else hit('here', V);
      }
    }
    if (!counts.has(p.k)) sc.coAdd(state, p.k);
    counts.set(p.k, (counts.get(p.k) ?? 0) + 1); if (rotIndex(p.R) >= 0) taken.add(p.k + '@' + poseKey(p.R, p.t));
  });
  return { M, W, Hr, Jn };
}
const addInto = (a, b) => { for (const k in b) if (typeof b[k] === 'number') a[k] = (a[k] ?? 0) + b[k]; else addInto((a[k] ??= {}), b[k]); return a; };
const rates = (r) => { const out = { which: {}, where: {}, here: {}, token: {} };
  for (const [name, m] of Object.entries(r.M)) out[name === 'here' ? 'here' : 'which'][name] = { n: m.n, top1: m.top1 / m.n, top5: m.top5 / m.n, top10: m.top10 / m.n, mrr: m.mrr / m.n };
  const W = r.W; if (W?.n) out.where = { asked: W.n, squareTurn: W.square / W.n, truePoseAmongCandidates: W.among / W.n, top1: W.top1 / W.n, top5: W.top5 / W.n, top20: W.top20 / W.n, candidatesOnAverage: W.cands / Math.max(1, W.square) };
  if (r.Jn?.n) out.token = { asked: r.Jn.n, top1: r.Jn.top1 / r.Jn.n, top5: r.Jn.top5 / r.Jn.n, top20: r.Jn.top20 / r.Jn.n };
  if (r.Hr?.n) out.here.aJointWasSeen = r.Hr.some / r.Hr.n;
  return out; };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t0 = Date.now();
  const real = seqs.filter((s) => s.group === 'real'), worlds = seqs.filter((s) => s.group === 'world');
  const Tb = tables(real);
  // 1. each real set held out in turn
  const total = {}, perSet = [];
  for (const s of real) { const r = evaluate(s, scorer(Tb, s), { where: true, every: s.parts.length > 800 ? 4 : 1 }); addInto(total, r); const q = rates(r); perSet.push({ name: s.name, parts: s.parts.length, mixTop5: q.which.mix?.top5, whereTop5: q.where.top5, tokenTop5: q.token.top5 }); process.stderr.write('.'); }
  // 2. the house's own worlds, by the tables of the real sets
  const house = {}; for (const s of worlds) addInto(house, evaluate(s, scorer(Tb, null), { where: true }));
  // 3. how the score grows with the number of sets
  const curve = []; const rng = (() => { let x = 7; return () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648; })();
  const order = real.map((s, i) => [rng(), i]).sort((a, b) => a[0] - b[0]).map((x) => real[x[1]]), testers = order.slice(0, 12);
  for (const n of [2, 5, 10, 20, 31]) { const Tn = tables(order.slice(12, 12 + n)), acc = {}; for (const s of testers) addInto(acc, evaluate(s, scorer(Tn, null), { where: true, every: 4 })); const q = rates(acc); curve.push({ sets: n, placements: order.slice(12, 12 + n).reduce((a, s) => a + s.parts.length, 0), mixTop5: q.which.mix.top5, hereTop5: q.here.here.top5, whereTop5: q.where.top5, tokenTop5: q.token.top5 }); process.stderr.write('+'); }
  const out = { what: 'Count models of the next piece. Each real set is held out in turn; the tables come from the other real sets. A token is a mould: a printed part counts as the plain part.',
    sets: real.length, placements: real.reduce((a, s) => a + s.parts.length, 0), moulds: V, window: WINDOW, jointsTried: TOPJ, heldOut: rates(total), houseWorlds: { models: worlds.length, placements: worlds.reduce((a, s) => a + s.parts.length, 0), ...rates(house) }, curve, perSet, seconds: Math.round((Date.now() - t0) / 1000) };
  fs.writeFileSync(path.join(here, 'results-baseline.json'), JSON.stringify(out, null, 1));
  console.log(JSON.stringify({ heldOut: out.heldOut, house: { which: out.houseWorlds.which.mix, where: out.houseWorlds.where, token: out.houseWorlds.token }, curve, seconds: out.seconds }, null, 1));
}
export { seqs, names, tables, scorer, joint, fromJoint, poseKey, topK, descs, V };
