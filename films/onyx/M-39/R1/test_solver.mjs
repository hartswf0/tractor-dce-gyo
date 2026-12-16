// films/onyx/M-39/R1/test_solver.mjs — unit tests, solver trace and sound cue sheet for R1.  Run: node films/onyx/M-39/R1/test_solver.mjs
// Writes (next to this file): solver_trace.json (per frame: residuals, engagement, feet, status, key points), events.json
// (the cue sheet sfx.py turns into sound), tests.txt (the assertions and their measured values). Exit code 1 if any test fails.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { simulate, tortoiseReach, TOL, L, G, VERSION, wingAngle, duckKey, key } from './solver.js';
const DIR = path.dirname(fileURLToPath(import.meta.url)), seg = JSON.parse(fs.readFileSync(path.join(DIR, 'seg.json')));
const S = simulate(seg), C = S.cues, out = [], r2 = v => v == null ? null : Math.round(v * 100) / 100; let fails = 0;
const test = (name, ok, measured) => { out.push(`${ok ? 'PASS' : 'FAIL'}  ${name}  —  ${measured}`); if (!ok) fails++; };
const PTS = ['A', 'M', 'B', 'TJ', 'TC', 'TFb', 'TFf', 'duck_aP', 'duck_ab', 'duck_bP', 'duck_bb'];
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// 1 · residuals within declared tolerances once each relation is fully engaged
const mx = { A: 0, B: 0, M: 0, L: 0, rigid: 0 };
for (const s of S.states) { for (const k of ['A', 'B', 'M']) if (s.res[k] != null && s.engaged[k] >= 1) mx[k] = Math.max(mx[k], s.res[k]); mx.L = Math.max(mx.L, s.res.L); mx.rigid = Math.max(mx.rigid, s.res.Trigid); }
for (const k of ['A', 'B', 'M']) test(`contact ${k} (held-by) residual < ${TOL.contact} px on every engaged frame`, mx[k] < TOL.contact, `max ${mx[k].toFixed(4)} px`);
test(`stick |AB| = ${L} within ${TOL.length} px on every frame`, mx.L < TOL.length, `max ${mx.L.toFixed(3)} px`);
test(`tortoise body lengths rigid within ${TOL.rigid} px`, mx.rigid < TOL.rigid, `max ${mx.rigid.toFixed(3)} px`);
test('every frame of the round reports SOLVED', S.states.every(s => s.solved), `${S.states.filter(s => !s.solved).length} unsolved frames`);

// 2 · no hidden teleporting: at each relation switch the bodies move no more than on the frames around it
let worst = { r: 0 };
for (const ev of S.events.filter(e => ['grab', 'bite', 'liftoff', 'stick-up'].includes(e.type))) {
  const i = Math.ceil(ev.t * seg.fps); if (i < 3 || i > S.states.length - 2) continue;
  for (const k of PTS) { const jump = d(S.states[i].P[k], S.states[i - 1].P[k]), before = d(S.states[i - 1].P[k], S.states[i - 2].P[k]), after = d(S.states[i + 1].P[k], S.states[i].P[k]);
    const ratio = jump / (Math.max(before, after) + 3); if (ratio > worst.r) worst = { r: ratio, k, ev: ev.type + '@' + ev.t.toFixed(2), jump }; } }
test('no point jumps at a relation switch (jump <= neighbours + 3 px)', worst.r <= 1, `worst ${worst.k} at ${worst.ev}: ${(worst.jump || 0).toFixed(2)} px, ratio ${worst.r.toFixed(2)}`);
let vmax = { v: 0 }; for (let i = 1; i < S.states.length; i++) for (const k of PTS) { const v = d(S.states[i].P[k], S.states[i - 1].P[k]); if (v > vmax.v) vmax = { v, k, t: S.states[i].t }; }
test('no point moves more than 70 px in one frame', vmax.v < 70, `max ${vmax.v.toFixed(1)} px (${vmax.k} at ${vmax.t.toFixed(2)} s)`);

// 3 · stable under small pointer changes: nudge both ducks' keyed targets by 2 px, the solved stick and tortoise move by a bounded amount
for (const [label, jit] of [['+2 px x', () => [2, 0]], ['-2 px y', () => [0, -2]], ['2 px wobble', (dd, t) => [2 * Math.sin(t * 7 + (dd === 'duck_a' ? 0 : 1)), 2 * Math.cos(t * 5)]]]) {
  const S2 = simulate(seg, { jitter: jit }); let dev = 0, at = 0; for (let i = 0; i < S.states.length; i++) for (const k of ['A', 'B', 'M', 'TJ', 'TC']) { const v = d(S.states[i].P[k], S2.states[i].P[k]); if (v > dev) { dev = v; at = S.states[i].t; } }
  test(`pointer change ${label}: stick and tortoise move < 12 px`, dev < 12, `max deviation ${dev.toFixed(2)} px at ${at.toFixed(2)} s; ${S2.states.filter(s => !s.solved).length} unsolved frames`);
}

// 4 · solvable / unsolvable states are identified
const near = tortoiseReach([S.R.MH[0], S.R.MH[1]], S.R.fbHome), far = tortoiseReach([S.R.MH[0], S.R.MH[1] - 200], S.R.fbHome);
test('bite target at the hold height is reachable with planted feet', near.reachable && near.residual < .5, `residual ${near.residual.toFixed(3)} px, shuffle ${(near.fb[0] - S.R.fbHome).toFixed(1)} px`);
test('a bite target 200 px higher is reported unreachable', !far.reachable, `reachable=${far.reachable}, residual ${far.residual.toFixed(1)} px`);
const S3 = simulate(seg, { jitter: (dd, t) => dd === 'duck_b' && t > C.lift1 + .3 ? [Math.min(400, (t - C.lift1 - .3) * 900), 0] : [0, 0] });
const firstBad = S3.states.find(s => !s.solved);
test('ducks pulled apart beyond the stick: the solver flags UNSOLVABLE', !!firstBad, firstBad ? `first flagged at ${firstBad.t.toFixed(2)} s (B ${r2(firstBad.res.B)} px, |AB| err ${r2(firstBad.res.L)} px)` : 'never flagged');

// 5 · contact and reach: feet planted until the lift, the reach chooses a believable pose
const bite = S.events.find(e => e.type === 'bite'), lift = S.events.find(e => e.type === 'liftoff');
const planted = S.states.filter(s => s.t > bite.t && s.t < lift.t - .05), fbx = planted.map(s => s.P.TFb[0]);
test('back feet do not slide between bite and lift-off', Math.max(...fbx) - Math.min(...fbx) < .5, `slide ${(Math.max(...fbx) - Math.min(...fbx)).toFixed(3)} px over ${planted.length} frames`);
const nose = planted.map(s => Math.atan2(s.P.TJ[1] - s.P.TFb[1], s.P.TJ[0] - s.P.TFb[0]) * 180 / Math.PI);
test('the reach rears the tortoise nose-up 20..50 deg about its back feet (not over, not under)', nose.every(a => a < -20 && a > -50), `jaw elevation ${Math.min(...nose).toFixed(1)}..${Math.max(...nose).toFixed(1)} deg`);
test('lift-off happens while the narrator says "They lift off."', lift.t > C.up0 && lift.t < C.n.t1 + .3, `feet leave the ground at ${lift.t.toFixed(2)} s (line ends ${C.n.t1})`);
const grabA = S.events.find(e => e.type === 'grab' && e.who === 'duck_a'), grabB = S.events.find(e => e.type === 'grab' && e.who === 'duck_b');
test('both beaks hold the ends before "beaks" is spoken', grabB.t < C.n.t0 + 2.5, `A ${grabA.t.toFixed(2)} s, B ${grabB.t.toFixed(2)} s`);

// trace + cue sheet
const trace = S.states.map(s => ({ i: s.i, t: r2(s.t), res: Object.fromEntries(Object.entries(s.res).map(([k, v]) => [k, v == null ? null : Math.round(v * 1000) / 1000])), engaged: s.engaged,
  feet: s.feet, solved: s.solved, P: Object.fromEntries(PTS.map(k => [k, s.P[k].map(v => Math.round(v * 10) / 10)])) }));
fs.writeFileSync(path.join(DIR, 'solver_trace.json'), JSON.stringify({ version: VERSION, fps: seg.fps, tol: TOL, relations: S.R.relations, events: S.events, frames: trace }));
const cue = [];                                                        // sound events, each tied to an action the solver or the keys produced
const steps = []; for (let k = 1; ; k++) { const t = .2 + k / 1.45; if (t >= C.walkEnd) break; steps.push(t); } steps.forEach(t => cue.push({ t, type: 'step' }));
for (const dd of ['duck_a', 'duck_b']) { let prev = 0; for (let t = 0; t < seg.duration; t += 1 / 240) { const w = wingAngle(S.R, dd, t), k = duckKey(S.R, dd, t); if (k.amp > .3 && prev > w + 1e-4 && cue.filter(c => c.who === dd && c.type === 'flap' && t - c.t < .12).length === 0 && w > -.12) cue.push({ t, type: 'flap', who: dd, amp: r2(k.amp) }); prev = w; } }
for (const [t, type] of [[C.tapA, 'pen'], [C.tapB, 'pen'], [C.tapM, 'pen'], [C.find + .05, 'trace']]) cue.push({ t, type, dur: type === 'trace' ? C.findEnd - C.find - .05 : 0 });
for (const e of S.events) cue.push({ t: e.t, type: e.type, who: e.who });
cue.push({ t: C.up0, type: 'whoosh', dur: seg.duration - C.up0 });
cue.sort((a, b) => a.t - b.t); fs.writeFileSync(path.join(DIR, 'events.json'), JSON.stringify(cue.map(c => ({ ...c, t: Math.round(c.t * 1000) / 1000 })), null, 0));
out.unshift(`R1 solver ${VERSION} · ${S.states.length} frames · ${new Date(0).toISOString().slice(0, 0)}events: ${S.events.map(e => e.type + '@' + e.t.toFixed(2)).join(' ')}`);
fs.writeFileSync(path.join(DIR, 'tests.txt'), out.join('\n') + `\n${fails ? fails + ' FAILED' : 'all passed'}\n`); console.log(out.join('\n')); console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
