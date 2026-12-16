// test_machine.mjs — model-based tests of machine.js (node films/onyx/M-20/R2/test_machine.mjs). Writes trace.json.
// Assertions only where the representation supports them; whether the refusal READS is left to viewing.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { simulate, STATES, TRANSITIONS, HOME_X, TOM_X } from './machine.js';
const D = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(D + '/seg.json')); const cj = JSON.parse(fs.readFileSync(D + '/cues.json'));
const C = {}; for (const [k, v] of Object.entries(cj)) if (k[0] !== '_') C[k] = seg.lines.find(l => l.i === v[0]).t0 + v[1];
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const S = simulate(C), N = simulate(C, { noSeed: true }), O = simulate(C, { obedient: true });
const visited = new Set(S.trace.filter(r => r.to).map(r => r.to));
const intended = ['SLEEP', 'WAKE', 'CHECK', 'REFLECT', 'PLAN', 'WALK', 'PERCEIVE', 'REFUSE', 'RETRIEVE', 'COMPOSE', 'SPEAK'];
ok(intended.every(s => visited.has(s)), 'every intended state is reached: ' + intended.filter(s => !visited.has(s)).join(',') );
ok(!visited.has('GREET') && !visited.has('ROUTINE'), 'no unintended state (GREET, ROUTINE) in the film run');
ok(S.at(48.49).state === 'SPEAK', 'the round ends in SPEAK, not absorbed elsewhere (final ' + S.at(48.49).state + ')');
ok(N.trace.some(r => r.to === 'ROUTINE') && !N.trace.some(r => r.to === 'PLAN'), 'without the seed the same beats lead to ROUTINE, never to PLAN (choice conditioned on memory)');
ok(O.trace.some(r => r.to === 'GREET'), 'regression: an obedient variant DOES run greet() on the same command');
ok(S.refusals.length === 1 && S.refusals[0].cmd === 'greet()', 'greet() is refused once, with a reason: ' + JSON.stringify(S.refusals[0]));
ok(S.ignored.length === 2, 'script and PARTY MODE commands find no edge while she sleeps: ' + S.ignored.map(i => i.cmd).join(','));
let maxStep = 0; for (let i = 1; i < S.frames.length; i++) maxStep = Math.max(maxStep, Math.abs(S.frames[i].x - S.frames[i - 1].x));
ok(maxStep * 60 / 24 < 10, `locomotion continuity: largest move per film frame ${(maxStep * 60 / 24).toFixed(2)} page px (< 10)`);
const tr = (to) => S.trace.find(r => r.to === to)?.t;
ok(tr('REFLECT') && tr('PLAN') - tr('REFLECT') >= STATES.REFLECT.minDwell - 1e-6, `the reflection is held ${(tr('PLAN') - tr('REFLECT')).toFixed(2)} s before planning (window ${STATES.REFLECT.minDwell} s)`);
ok(tr('SPEAK') > tr('RETRIEVE'), 'she speaks only after retrieving Tom');
const cues = { wake: 'WAKE', check: 'CHECK', reflect: 'REFLECT', plans: 'PLAN', walk: 'WALK', sees: 'PERCEIVE', retrieve: 'RETRIEVE', generates: 'COMPOSE', hey: 'SPEAK' };
for (const [c, st] of Object.entries(cues)) ok(Math.abs(tr(st) - C[c]) < 0.45, `${st} begins on the word (“${c}” ${C[c].toFixed(2)} s, state ${tr(st).toFixed(2)} s)`);
ok(Math.abs(S.at(48.49).x - (TOM_X - 272 + 56)) < 1, 'she ends beside Tom at x ' + S.at(48.49).x.toFixed(1));
fs.writeFileSync(D + '/trace.json', JSON.stringify({ cues: C, film: S.trace, refusals: S.refusals, ignored: S.ignored, no_seed: N.trace, obedient: O.trace }, null, 1));
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
