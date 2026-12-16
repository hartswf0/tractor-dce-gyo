// films/onyx/M-12/R4/check.mjs — structural checks of the two cuts, and the record of them (edl.json).
// Run from the repository root: node films/onyx/M-12/R4/check.mjs
// Measured, not perceptual: both EDLs use only the declared source take; retained / omitted source intervals;
// the source-time alignment map (source -> output) is invertible inside each cut; the equal-duration variant is equal;
// the blow (source 4.75 s) is retained by every cut; the round times of every playback of the blow (used by build_sound.py).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { TAKE, ACTIONS, EDL, IMPACT, edlDur, edlAt, edlOut, impactOut } from './take.js'; import { makeCues } from './cues.js';
const dir = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(path.join(dir, 'seg.json'))); const cue = makeCues(seg);
const fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const rec = { source_pool: { page: TAKE.page, take: TAKE.id, dur: TAKE.dur, assets: 'assets/assets.json (all cards from page 6)' }, actions: ACTIONS, cuts: {} };
for (const [k, e] of Object.entries(EDL)) {
  let prev = -1;
  for (const [a, b] of e.events) { ok(a >= 0 && b <= TAKE.dur && b > a, `${k}: event ${a}-${b} outside the take`); ok(a >= prev, `${k}: events not in source order`); prev = b; }
  const kept = e.events.map(([a, b]) => [a, b]), om = []; let c = 0; for (const [a, b] of kept) { if (a > c) om.push([c, +a.toFixed(2)]); c = b; } if (c < TAKE.dur) om.push([c, TAKE.dur]);
  // alignment map round trip: every retained source frame maps to an output time and back
  let maxErr = 0; for (const [a, b] of kept) for (let s = a; s < b - 1e-6; s += 1 / 24) { const u = edlOut(e, s); const r = edlAt(e, u); maxErr = Math.max(maxErr, Math.abs(r.s - s)); }
  ok(maxErr < 1e-6, `${k}: alignment map does not round-trip (${maxErr})`);
  ok(edlOut(e, IMPACT + 0.001) !== null, `${k}: the blow is not retained`);
  const byAction = ACTIONS.map(q => ({ who: q.who, name: q.name, retained_s: +kept.reduce((d, [a, b]) => d + Math.max(0, Math.min(b, q.b) - Math.max(a, q.a)), 0).toFixed(3), of_s: +(q.b - q.a).toFixed(3) }));
  const sum = w => +byAction.filter(q => q.who === w).reduce((d, q) => d + q.retained_s, 0).toFixed(3);
  rec.cuts[k] = { title: e.title, dur: +edlDur(e).toFixed(3), events: e.events.map(([a, b, w]) => ({ src_in: a, src_out: b, word: w, out_in: +edlOut(e, a).toFixed(3) })), retained: kept, omitted: om,
    blow_out_time: +impactOut(e).toFixed(3), seconds_of_mason: sum('mason'), seconds_of_builder_B_work: +byAction.filter(q => q.who === 'B' && q.name !== 'grips' && q.name !== 'done').reduce((d, q) => d + q.retained_s, 0).toFixed(3), by_action: byAction, map_roundtrip_max_err: maxErr };
}
ok(Math.abs(edlDur(EDL.Aeq) - edlDur(EDL.B)) < 1e-9, 'equal-duration variant is not equal to B');
// controlled variables: the same drawTake() for every playback; same command-word type/position/rule; no music; same blow sound sample
rec.controlled = { picture: 'every playback calls drawTake(ctx, s) from take.js with the same cards; jaws follow the round voice in every playback by the same rule',
  commentary: 'command words: Inter 800 62px at (64,118), a word appears on the first frame of its interval (SLAB on the blow), current word orange, in both cuts',
  sound: 'voice track (synthetic, Kokoro-82M) + one synthesized blow sample at each playback of source 4.75 s, same gain; no music in any version',
  labels: 'slates name the cut and its length only (CUT A · 1.9 s / CUT B · 4.2 s); no evaluative label' };
// round placement (same formulas as scene.js setup)
const aStart = cue(13, 'Slab') - impactOut(EDL.A), bStart = cue(13, 'The mind'), srcStart = cue(15, 'swings') - IMPACT, rep0 = cue(15, 'It is woven');
rec.round = { cutA: [aStart, aStart + edlDur(EDL.A)], cutB: [bStart, bStart + edlDur(EDL.B)], source_uncut: [srcStart, srcStart + TAKE.dur], replay: [rep0, rep0 + 6.70 - 2.45, 'source 2.45-6.70'],
  blows: [aStart + impactOut(EDL.A), bStart + impactOut(EDL.B), srcStart + IMPACT, rep0 + IMPACT - 2.45].map(x => +x.toFixed(3)),
  cue_slab: +cue(13, 'Slab').toFixed(3), cue_swings: +cue(15, 'swings').toFixed(3) };
ok(rec.round.cutA[1] <= rec.round.cutB[0] && rec.round.cutB[1] <= rec.round.source_uncut[0], 'playbacks overlap');
ok(rec.round.replay[1] <= seg.duration + 1e-6, 'replay runs past the end');
rec.checks = { passed: fails.length === 0, failures: fails };
fs.writeFileSync(path.join(dir, 'edl.json'), JSON.stringify(rec, null, 1));
console.log(JSON.stringify({ A: rec.cuts.A.dur, B: rec.cuts.B.dur, Aeq: rec.cuts.Aeq.dur, blows: rec.round.blows, omittedA: rec.cuts.A.omitted, omittedB: rec.cuts.B.omitted, B_work_A: rec.cuts.A.seconds_of_builder_B_work, B_work_B: rec.cuts.B.seconds_of_builder_B_work, fails }));
process.exit(fails.length ? 1 : 0);
