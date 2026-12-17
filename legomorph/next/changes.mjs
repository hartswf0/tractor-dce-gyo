// Two more readings of the count models of "which part comes next".
// 1. Repeat and change. A set repeats itself, so "the last mould again" is a strong guess. The steps are split into
//    those where the mould is the same as the last one and those where it changes, and each model is scored on both.
// 2. The split of the Landing. The Post Island page of in-other-worlds (beacon/300/training/) holds out six kits and
//    fits on 23. The same six are held out here, so that the two tests can be read side by side.
// Run: node legomorph/next/changes.mjs [corpusDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seqs, tables, scorer, V } from './baseline.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const real = seqs.filter((s) => s.group === 'real');
const MODELS = ['unigram', 'cache', 'bigram', 'cooc', 'mix'], KS = [1, 3, 5, 10];
const blank = () => ({ steps: 0, repeat: 0, change: 0, all: Object.fromEntries(MODELS.map((m) => [m, KS.map(() => 0)])), onRepeat: Object.fromEntries(MODELS.map((m) => [m, KS.map(() => 0)])), onChange: Object.fromEntries(MODELS.map((m) => [m, KS.map(() => 0)])) });
function run(s, sc, acc) {
  const counts = new Map(), state = { sum: new Float64Array(V), used: 0 }, prefix = [];
  for (let i = 0; i < s.parts.length; i++) {
    const p = s.parts[i];
    if (i) {
      const out = sc.which(prefix, counts, state), same = prefix[i - 1].k === p.k;
      acc.steps++; acc[same ? 'repeat' : 'change']++;
      for (const m of MODELS) { const sco = out[m], v = sco[p.k]; let rank = 1; for (let k = 0; k < V; k++) if (sco[k] > v) rank++; KS.forEach((K, j) => { if (rank <= K) { acc.all[m][j]++; acc[same ? 'onRepeat' : 'onChange'][m][j]++; } }); }
    }
    prefix.push(p); if (!counts.has(p.k)) sc.coAdd(state, p.k); counts.set(p.k, (counts.get(p.k) ?? 0) + 1);
  }
}
const rates = (a) => ({ steps: a.steps, repeatTheLastMould: a.repeat / a.steps, stepsWhereTheMouldChanges: a.change,
  all: Object.fromEntries(MODELS.map((m) => [m, Object.fromEntries(KS.map((K, j) => ['top' + K, a.all[m][j] / a.steps]))])),
  whenTheMouldRepeats: Object.fromEntries(MODELS.map((m) => [m, Object.fromEntries(KS.map((K, j) => ['top' + K, a.onRepeat[m][j] / Math.max(1, a.repeat)]))])),
  whenTheMouldChanges: Object.fromEntries(MODELS.map((m) => [m, Object.fromEntries(KS.map((K, j) => ['top' + K, a.onChange[m][j] / Math.max(1, a.change)]))])) });

// 1. each real set held out in turn
const Tb = tables(real), loo = blank();
for (const s of real) run(s, scorer(Tb, s), loo);
// 2. the Landing's six held-out kits, tables from the other real sets that the Landing fits on
const HOLD = ['10246', '31048', '4918', '30023', '6071', '6278'];
const LAND = ['10185', '10190', '10218', '10224', '10243', '1621', '21318', '4838', '4915', '5935', '7637', '889', 'car', '21309', '21325', '40380', '6066', '6080', '6264', '6285', '6716', '6769', '7410'];
const is = (s, list) => list.some((h) => String(s.set ?? s.name).startsWith(h) || s.name.startsWith(h));
const test = real.filter((s) => is(s, HOLD)), fitOn = real.filter((s) => !is(s, HOLD) && is(s, LAND)), rest = real.filter((s) => !is(s, HOLD));
const landing = blank(), landingAll = blank();
{ const T1 = tables(fitOn), sc = scorer(T1, null); for (const s of test) run(s, sc, landing); }
{ const T2 = tables(rest), sc = scorer(T2, null); for (const s of test) run(s, sc, landingAll); }
const out = { what: 'Which part comes next, by count models. Steps are split into those where the mould is the same as the last one and those where it changes.',
  moulds: V, eachSetHeldOut: { sets: real.length, ...rates(loo) },
  landingSplit: { heldOut: test.map((s) => s.name), fittedOn: fitOn.map((s) => s.name), ...rates(landing) },
  landingSplitAllOtherSets: { fittedOn: rest.length, ...rates(landingAll) },
  theLanding: { source: 'in-other-worlds, legomorph/beacon/300/training.json at main d170db25', designs: 100, trainingKits: 23, heldOutKits: 6, predictions: 1909, repeat: 898, changes: 1011, rank1: 895, rank3: 1186, prior1: 204, prior3: 456, changeRank1: 2, changeRank3: 291 } };
fs.writeFileSync(path.join(here, 'results-changes.json'), JSON.stringify(out, null, 1));
const show = (r) => ({ steps: r.steps, repeat: +(100 * r.repeatTheLastMould).toFixed(1), mixAll: r.all.mix, bigramAll: r.all.bigram, mixChange: r.whenTheMouldChanges.mix, bigramChange: r.whenTheMouldChanges.bigram, cacheChange: r.whenTheMouldChanges.cache, coocChange: r.whenTheMouldChanges.cooc, uniChange: r.whenTheMouldChanges.unigram });
console.log(JSON.stringify({ loo: show(out.eachSetHeldOut), landing: { held: out.landingSplit.heldOut, fit: out.landingSplit.fittedOn.length, ...show(out.landingSplit) }, landingAll: show(out.landingSplitAllOtherSets) }, null, 1));
