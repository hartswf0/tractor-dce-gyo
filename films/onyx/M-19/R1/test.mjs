// node films/onyx/M-19/R1/test.mjs — numerical invariants of the montage (structural checks, not a viewing)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { transcript, tables, schedule, progress, index, salience, MOTIFS, STAGED } from './plan.js';
const D = path.dirname(fileURLToPath(import.meta.url));
const seg = JSON.parse(fs.readFileSync(D + '/seg.json')), corpus = JSON.parse(fs.readFileSync(D + '/corpus.json'));
const tr = transcript(seg), T = tables(seg, tr), { launches } = schedule(seg, corpus, tr, T), { byId } = index(corpus);
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
console.log('phrases:', tr.phrases.map(p => `${p.t0.toFixed(2)}-${p.t1.toFixed(2)}`).join(' '));
console.log('holds:', tr.holds.map(h => h.map(x => x.toFixed(2)).join('-')).join(', '));
// 1. holds are real stops: no fragment moves between any two frames inside a hold
for (const [a, b] of tr.holds) { let maxd = 0; for (let t = a; t + 1 / 24 <= b; t += 1 / 24) for (const L of launches) { const p0 = progress(L, t, T), p1 = progress(L, t + 1 / 24, T); if (p0 && p1) maxd = Math.max(maxd, Math.abs(p1.s - p0.s)); } ok(maxd === 0, `hold ${a.toFixed(2)}-${b.toFixed(2)}: max path change between frames = ${maxd}`); }
// 2. density of the proof passage (5.3 s - 20.4 s): 25-50 images, counting the staged ones (globe, 7 token/apple/map pieces, final balloon)
const STAGED_IN_PROOF = 1 + 5 + 1 + 1 + 1;
const inProof = launches.filter(L => L.tau >= 5.3 && L.tau < 20.4).length + STAGED_IN_PROOF;
ok(inProof >= 25 && inProof <= 50, `proof passage 5.3-20.4 s shows ${inProof} images (25-50 wanted)`);
ok(launches.length + STAGED.length >= 25, `whole round: ${launches.length} torrent launches + ${STAGED.length + 1} staged pieces`);
// 3. recurrence: 'language is thought' arrives at least four times before its final hold
const lit = launches.filter(L => L.motif === 'language is thought'); ok(lit.length >= 4, `'language is thought' recurs ${lit.length} times in the torrent, then holds`);
// 4. recurrence makes legibility: each later occurrence dwells longer than the one before
ok(lit.every((L, i) => !i || L.dwell > lit[i - 1].dwell), `dwell grows with recurrence: ${lit.map(L => L.dwell.toFixed(2)).join(' < ')}`);
// 5. no launch inside a hold
ok(!launches.some(L => tr.holds.some(h => L.tau > h[0] && L.tau < h[1])), 'no launch inside a hold');
// 6. provenance: every fragment is a rectangle inside its own page, with a rights note
ok(corpus.fragments.every(f => f.box[0] >= 0 && f.box[1] >= 0 && f.box[2] <= 2881 && f.box[3] <= 1621 && f.box[2] > f.box[0] && f.box[3] > f.box[1] && f.rights && f.page >= 1 && f.page <= 12), `all ${corpus.fragments.length} fragments lie inside their pages and carry a rights note`);
// 7. no stretch over 4 s without a launch or a staged event
const ev = [...launches.map(L => L.tau), tr.observe.t0, tr.key.world.t0, tr.key.model.t0, tr.key.predict.t0, tr.key.token.t0, tr.key.gravity.t0, tr.key.falls.t0, tr.key.map.t0, tr.key.thought1.t0, tr.key.thought2.t0, seg.duration].sort((a, b) => a - b);
let gap = 0; for (let i = 1; i < ev.length; i++) gap = Math.max(gap, ev[i] - ev[i - 1]); ok(gap < 4, `longest stretch without a new image or staged event: ${gap.toFixed(2)} s`);
if (process.argv.includes('-v')) {
  for (const L of launches) console.log(`  ${L.tau.toFixed(2)}  ${L.id.padEnd(13)} ${(L.cluster || '').padEnd(8)} sal ${L.sal.toFixed(2)} dwell ${L.dwell.toFixed(2)}${L.motif ? '  MOTIF ' + L.motif + ' #' + L.occ + ' on "' + L.word + '"' : ''}`);
  const rank = corpus.fragments.map(f => [f.id, salience(f, tr)]).sort((a, b) => b[1] - a[1]); console.log('salience ranking:', rank.slice(0, 12).map(r => r[0] + ' ' + r[1].toFixed(2)).join(', '));
}
process.exit(fail ? 1 : 0);
