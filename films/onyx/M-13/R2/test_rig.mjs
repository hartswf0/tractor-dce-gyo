// test_rig.mjs — numerical invariants of the Golem's reach, at every frame. Run: node films/onyx/M-13/R2/test_rig.mjs
// Writes contacts.json (the contact timeline) and curves.csv (residual, reach, lean, elbow angle per frame). Exits 1 on a failure.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { makeRig, fabrik, LIMITS } from './rig.js';
const D = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(path.join(D, 'seg.json'), 'utf8'));
const R = makeRig(seg), { L1, L2 } = R.constants; const fails = [], notes = [];
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); const check = (ok, msg) => { if (!ok) fails.push(msg); };
let side0 = null, maxFab = 0, rows = ['t,residual_px,reach,lean_deg,elbow_deg,blocked,hand_x,hand_y,target_x,target_y'], events = [], prev = '';
for (let f = 0; f < seg.frames; f++) {
  const t = f / seg.fps, p = R.pose(t);
  check(Math.abs(d(p.S, p.E) - L1) < 1e-6 && Math.abs(d(p.E, p.H) - L2) < 1e-6, `bone length drift at ${t.toFixed(2)}`);
  const side = Math.sign((p.H[0] - p.S[0]) * (p.E[1] - p.S[1]) - (p.H[1] - p.S[1]) * (p.E[0] - p.S[0])), pside = Math.sign((p.H[0] - p.S[0]) * (p.pole[1] - p.S[1]) - (p.H[1] - p.S[1]) * (p.pole[0] - p.S[0]));
  check(side === pside, `elbow not on the pole side at ${t.toFixed(2)}`); if (side0 === null) side0 = side; check(side === side0, `elbow flipped at ${t.toFixed(2)}`);
  check(p.interior >= LIMITS.elbowMin - 1e-9 && p.interior <= LIMITS.elbowMax + 1e-9, `elbow limit at ${t.toFixed(2)}`);
  check(p.lean >= LIMITS.leanMin - 1e-9 && p.lean <= LIMITS.leanMax + 1e-9, `lean limit at ${t.toFixed(2)}`);
  if (p.green.held) check(d([p.green.base[0], p.green.base[1] - 181], p.H) < 1e-6, `green not in the claw at ${t.toFixed(2)}`);
  if (p.red.held) check(d([p.red.base[0], p.red.base[1] - 265], p.H) < 1e-6, `red not in the claw at ${t.toFixed(2)}`);
  if (t < R.T.tGripG) check(!(p.H[0] > 1315 && p.H[0] < 1595 && p.H[1] > 822 + 1e-6), `claw passed through the green cube at ${t.toFixed(2)}`);
  if (p.residual < 0.5) { const n = fabrik(p.S, p.target, L1, L2, p.pole); maxFab = Math.max(maxFab, d(n.E, p.E)); }
  rows.push([t.toFixed(4), p.residual.toFixed(2), p.reach.toFixed(4), (p.lean * 180 / Math.PI).toFixed(3), (p.interior * 180 / Math.PI).toFixed(2), p.blockedBy ? 1 : 0, p.H[0].toFixed(2), p.H[1].toFixed(2), p.asked[0].toFixed(2), p.asked[1].toFixed(2)].join(','));
  const k = JSON.stringify(R.contactsAt(t)); if (k !== prev) { events.push({ t: +t.toFixed(3), frame: f, contacts: R.contactsAt(t) }); prev = k; }
}
const T = R.T, at = t => R.pose(t);
check(R.tBlock !== null, 'the planned reach never meets the green cube');
const rb = at(R.tBlock + 0.5).residual; check(rb > 100, `blocked residual too small (${rb.toFixed(1)} px)`); notes.push(`strikes on the green cube at ${R.strikes.map(x => x.toFixed(2)).join(', ')} s; residual 0.5 s later ${rb.toFixed(1)} px`);
for (const [nm, tt] of [['grip green', T.tGripG + 0.1], ['place green', T.tPlace], ['grip red', T.tGripR + 0.1]]) { const r = at(tt).residual; check(r < 2, `${nm}: residual ${r.toFixed(2)} px`); notes.push(`${nm} at t=${tt.toFixed(2)} s: residual ${r.toFixed(2)} px, reach ${(at(tt).reach * 100).toFixed(1)}% of L1+L2, lean ${(at(tt).lean * 180 / Math.PI).toFixed(1)} deg`); }
const gp = at(T.tPlace + 0.5).green.base; check(Math.abs(gp[1] - 1268) < 1e-6, 'green does not rest on the table');
check(gp[0] - 143 > 1654, 'green placed inside the red block');
notes.push(`analytic two-bone vs FABRIK elbow, worst difference on reachable frames: ${maxFab.toFixed(3)} px`); check(maxFab < 1.0, 'analytic and numerical IK disagree');
notes.push(`order: green grip ${T.tGripG.toFixed(2)} < green placed ${T.tPlace.toFixed(2)} < green released ${T.tRelease.toFixed(2)} < red grip ${T.tGripR.toFixed(2)} < red lifted ${T.tLiftR.toFixed(2)}`);
check(T.tGripG < T.tPlace && T.tPlace < T.tRelease && T.tRelease < T.tGripR && T.tGripR < T.tLiftR, 'stacking order broken');
fs.writeFileSync(path.join(D, 'curves.csv'), rows.join('\n') + '\n');
fs.writeFileSync(path.join(D, 'contacts.json'), JSON.stringify({ units: 'page-3 px, seconds', cues: R.c, tBlock: R.tBlock, strikes: R.strikes, grips: { green: T.tGripG, place: T.tPlace, release: T.tRelease, red: T.tGripR, redLift: T.tLiftR }, events }, null, 1));
console.log(notes.join('\n')); console.log(fails.length ? 'FAIL\n' + [...new Set(fails)].slice(0, 20).join('\n') : `PASS ${seg.frames} frames`); process.exit(fails.length ? 1 : 0);
