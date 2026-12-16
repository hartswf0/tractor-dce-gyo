// films/onyx/M-22/R2/probe.mjs — run the scene's own rig (rig.js) headless, frame by frame.
//   node films/onyx/M-22/R2/probe.mjs
// Writes trace.json (solver trace: every frame's goal, joints, residuals, solvable flag) and probe.json (cue times and the
// per-frame circuit state that build_sound.py turns into sound), and runs the unit tests below. Exit code 1 if any fails.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { RIG, TRACK, knobY, plan, sliderU, handGoal, solvePose, residuals, TOL, phaseAt, circuitAt, grip, ratioOf } from './rig.js';
const D = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(path.join(D, 'seg.json')));
const c = plan(seg), fps = seg.fps, frames = seg.frames;
const tests = []; const ok = (name, pass, detail) => tests.push({ name, pass: !!pass, detail });

const trace = [], snd = []; let prev = null, maxJump = 0, maxJumpAt = 0, maxRes = { hand: 0, L1: 0, L2: 0, hip: 0 }, maxSens = 0;
for (let f = 0; f < frames; f++) {
  const t = f / fps, ph = phaseAt(t, c), ck = circuitAt(t, c, ph);
  snd.push([+t.toFixed(4), +ck.f.toFixed(4), +ck.mag.toFixed(4), +ph.toFixed(4), ck.glitch ? 1 : 0, +grip(t, c).toFixed(3)]);
  if (t < c.cut3) continue;                                         // the jointed puppet exists on stage 3 only
  const hg = handGoal(t, c), p = solvePose(hg.goal), r = residuals(p);
  for (const k in maxRes) maxRes[k] = Math.max(maxRes[k], r[k]);
  if (prev) { const j = Math.max(Math.hypot(p.H[0] - prev.H[0], p.H[1] - prev.H[1]), Math.hypot(p.E[0] - prev.E[0], p.E[1] - prev.E[1])); if (j > maxJump) { maxJump = j; maxJumpAt = t; } }
  // stability: move the pointer 1 px in 8 directions; the elbow may move at most 8 px
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = solvePose([hg.goal[0] + Math.cos(a), hg.goal[1] + Math.sin(a)]); maxSens = Math.max(maxSens, Math.hypot(q.E[0] - p.E[0], q.E[1] - p.E[1])); }
  trace.push({ f, t: +t.toFixed(3), u: +sliderU(t, c).toFixed(4), grip: +hg.grip.toFixed(3), goal: hg.goal.map(v => +v.toFixed(2)), S: p.S.map(v => +v.toFixed(2)), E: p.E.map(v => +v.toFixed(2)),
    H: p.H.map(v => +v.toFixed(2)), theta: +p.theta.toFixed(5), reach: +p.reach.toFixed(4), solvable: p.solvable, res: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +v.toExponential(2)])) });
  prev = p;
}
const solvedFrames = trace.filter(x => x.solvable).length;
ok('every stage-3 frame is solvable (hand goal within reach)', solvedFrames === trace.length, `${solvedFrames}/${trace.length}`);
ok(`hand residual ≤ ${TOL.hand} px`, maxRes.hand <= TOL.hand, maxRes.hand.toExponential(2));
ok('bone lengths held (|upper|−L1, |fore|−L2 ≤ 1e-6 px)', maxRes.L1 <= TOL.L1 && maxRes.L2 <= TOL.L2, `${maxRes.L1.toExponential(2)}, ${maxRes.L2.toExponential(2)}`);
ok('hips pinned (hip residual 0)', maxRes.hip <= TOL.hip, maxRes.hip.toExponential(2));
ok(`no teleport: hand and elbow move ≤ ${TOL.jumpPerFrame} px per frame`, maxJump <= TOL.jumpPerFrame, `max ${maxJump.toFixed(2)} px at t=${maxJumpAt.toFixed(2)}s`);
ok('stable under small pointer changes: 1 px of pointer moves the elbow ≤ 8 px', maxSens <= 8, `max ${maxSens.toFixed(2)} px`);
// while held, the hand is ON the knob and the knob is ON its track
const held = trace.filter(x => x.grip >= 0.999);
ok('held-by: while gripping, hand = knob (≤ 0.5 px)', held.every(x => Math.hypot(x.H[0] - (TRACK.x - 8), x.H[1] - (knobY(x.u) - 2)) <= 0.5), `${held.length} frames held`);
ok('supported-on: knob stays on its track', trace.every(x => knobY(x.u) >= TRACK.y0 - 1e-9 && knobY(x.u) <= TRACK.y1 + 1e-9));
// unsolvable states are identified, not hidden: a goal past full reach must be reported, and the hand stops at the bone limit
{ const far = [RIG.shoulder[0] + 700, RIG.shoulder[1] - 300], p = solvePose(far), r = residuals(p);
  ok('unsolvable goal is flagged (solvable=false, residual > 0, bones still exact)', !p.solvable && r.hand > 1 && r.L1 < 1e-6 && r.L2 < 1e-6, `residual ${r.hand.toFixed(1)} px, reach ${(p.reach * 100).toFixed(0)}%`); }
// the elbow chooses the believable branch: never above the shoulder→hand line (screen y down)
ok('elbow-down branch on every frame', trace.every(x => { const cr = (x.H[0] - x.S[0]) * (x.E[1] - x.S[1]) - (x.H[1] - x.S[1]) * (x.E[0] - x.S[0]); return cr >= -1e-6; }));
// every waveform answers the slider: across the drag, |H| falls and the frequency rises
{ const a = circuitAt(c.slider, c, 0), b = circuitAt(c.change + 0.35, c, 0); ok('drag answers: f up and |H| down between "slider" and "change"', b.f > a.f * 2 && b.mag < a.mag * 0.7, `f ${a.f.toFixed(2)}→${b.f.toFixed(2)} Hz, |H| ${a.mag.toFixed(2)}→${b.mag.toFixed(2)}`); }
// the phase is continuous (a drag never makes a waveform jump)
{ let mx = 0; for (let f = 1; f < frames; f++) mx = Math.max(mx, snd[f][3] - snd[f - 1][3]); ok('waveform phase advances smoothly (≤ 1 rad per frame)', mx <= 1, `max ${mx.toFixed(3)} rad/frame`); }

fs.writeFileSync(path.join(D, 'trace.json'), JSON.stringify({ about: 'solver trace of R2, page-3 pixels; one entry per stage-3 frame', tolerances: TOL, L1: RIG.L1, L2: RIG.L2, frames: trace }));
fs.writeFileSync(path.join(D, 'probe.json'), JSON.stringify({ cues: c, cols: ['t', 'f_display_Hz', 'mag', 'phase', 'glitch', 'grip'], frames: snd, tests }, null, 0));
for (const x of tests) console.log((x.pass ? 'PASS ' : 'FAIL ') + x.name + (x.detail ? '  [' + x.detail + ']' : ''));
process.exit(tests.every(x => x.pass) ? 0 : 1);
