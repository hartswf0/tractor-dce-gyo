// test_rig.mjs — numerical invariants of the M-38 R0 rigs. Run: node films/onyx/M-38/R0/test_rig.mjs
// Also writes xsheet.csv, the exposure sheet as solved, one row per drawing (on twos).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import * as R from './rig.js';
import * as Sh from './shapes.js';
const here = path.dirname(fileURLToPath(import.meta.url));
const seg = JSON.parse(fs.readFileSync(path.join(here, 'seg.json'))); const X = R.xsheet(seg.lines);
const fails = [], note = [], d = R.GD, P = R.PD;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = (v, w, tol = 1e-6) => Math.abs(v - w) <= tol;
let minFore = 1e9, minRecoil = 1e9, minShoulder = 1e9, clamps = {}, prevG = null, prevP = null, maxSlideG = 0, maxSlideP = 0, maxMissPlanted = 0, minGap = 1e9, rows = [];
for (let i = 0; i < seg.frames; i++) {
  const t = i / seg.fps, tp = R.onTwos(t), g = R.giantPose(tp, X), p = R.paraPose(tp, X);
  // 1. on twos: frame 2k+1 shows the same drawing as frame 2k
  if (i % 2 === 1) { const g0 = R.giantPose(R.onTwos((i - 1) / seg.fps), X); if (dist(g0.near.wr, g.near.wr) > 1e-9) fails.push(`frame ${i}: not on twos`); }
  // 2. limbs do not detach: every piece starts exactly where its parent piece ends, and keeps its cut length
  for (const A of [g.near, g.far]) { if (!near(dist(A.sh, A.e), d.LUA, 1e-6) || !near(dist(A.e, A.wr), d.LFA, 1e-6)) fails.push(`frame ${i}: giant arm length changed`); }
  for (const L of [g.nearLeg, g.farLeg]) { if (!near(dist(L.hip, L.kn), d.LTH, 1e-6) || !near(dist(L.kn, L.an), d.LSH, 1e-6)) fails.push(`frame ${i}: giant leg length changed`); }
  if (!near(dist(g.hip, g.shoulder), d.LT, 1e-6)) fails.push(`frame ${i}: giant torso length changed`);
  for (const A of [p.near, p.far]) { if (!near(dist(A.sh, A.e), P.LUA * P.S, 1e-6) || !near(dist(A.e, A.wr), P.LFA * P.S, 1e-6)) fails.push(`frame ${i}: parasite arm length changed`);
    for (const f of A.fingers) if (!near(dist(f[0], f[1]), P.F1 * P.S, 1e-6) || !near(dist(f[1], f[2]), P.F2 * P.S, 1e-6)) fails.push(`frame ${i}: finger detached`); }
  for (const L of [p.nearLeg, p.farLeg]) if (!near(dist(L.hip, L.kn), P.LTH * P.S, 1e-6) || !near(dist(L.kn, L.an), P.LSH * P.S, 1e-6)) fails.push(`frame ${i}: parasite leg length changed`);
  // 3. joint-angle limits: count frames where the solver wanted to bend a joint past its limit (the limit held)
  for (const [n, over] of [...g.log, ...p.log]) { clamps[n] = clamps[n] || { frames: 0, max: 0 }; clamps[n].frames++; clamps[n].max = Math.max(clamps[n].max, Math.abs(over)); }
  // 4. point of support: a planted hand/knee/foot does not slide while it bears weight, and it reached the contact plane
  if (prevG) for (const k of ['near', 'far']) { const a = g[k], b = prevG[k]; if (a.stance && b.stance && i % 2 === 0) { const s = dist(a.wr, b.wr); maxSlideG = Math.max(maxSlideG, s); if (s > 0.5) fails.push(`frame ${i}: giant ${k} hand slid ${s.toFixed(2)}px`); }
    if (a.stance) { maxMissPlanted = Math.max(maxMissPlanted, a.miss); if (a.miss > 1) fails.push(`frame ${i}: giant ${k} hand missed the road by ${a.miss.toFixed(1)}px`); } }
  if (prevP && t > 15.0 && t < 24.1) for (const k of ['nearLeg', 'farLeg']) { const a = p[k], b = prevP[k]; if (a.stance && b.stance && i % 2 === 0) { const s = dist(a.an, b.an); maxSlideP = Math.max(maxSlideP, s); if (s > 0.5) fails.push(`frame ${i}: parasite ${k} foot slid ${s.toFixed(2)}px`); } }
  // 5. shadow objects do not merge: the two puppets keep a gap of open light between them
  if (t > 15.0) { const gx = Math.max(g.neck[0] + 120, g.near.wr[0] + 75), px = R.PX0 - Math.max(p.near.wr[0] + 12, p.far.wr[0] + 12, p.chest[0] + 40, p.hip[0] + 40); minGap = Math.min(minGap, px - gx); }
  // 6. the giant's arm never merges with his head (repair after critique, 14.42-14.66 s read as a horn from the crown):
  //    a) whenever the near arm is lifted off the road, its forearm and hand keep an open strip of light from the head and jaw;
  //    b) through the Tantalus snatch and recoil (14.3-14.9 s on this voicing) the whole arm does, wherever it is outside the torso;
  //    c) in every frame the shoulder pin, where the arm joins the body, is not covered by the head.
  if (i % 2 === 0) {
    const w = R.key(tp, X.G.nearW);
    if (w > 0.02) { const f = Sh.armHeadGap(g, d, false).gap; minFore = Math.min(minFore, f); if (f < 6) fails.push(`frame ${i}: giant forearm/hand within ${f.toFixed(1)}px of his head`); }
    if (tp >= X.T(14.3) && tp <= X.T(14.9)) { const f = Sh.armHeadGap(g, d, true).gap; minRecoil = Math.min(minRecoil, f); if (f < 6) fails.push(`frame ${i}: giant arm within ${f.toFixed(1)}px of his head in the recoil`); }
    const sc = Sh.shoulderClear(g, d); minShoulder = Math.min(minShoulder, sc); if (sc <= 0) fails.push(`frame ${i}: giant shoulder pin under his head`);
  }
  prevG = g; prevP = p;
  if (i % 2 === 0) rows.push([i, tp.toFixed(3), g.hip.map(v => v.toFixed(1)).join(' '), (g.torsoA).toFixed(3), g.near.shape, g.near.wr.map(v => v.toFixed(1)).join(' '), g.near.stance ? 'plant' : 'move', g.far.stance ? 'plant' : 'move', g.r.toFixed(2), g.jawRel.toFixed(2),
    t > 14.9 ? (R.PX0 - p.hip[0]).toFixed(1) : '', t > 14.9 ? p.spineA.toFixed(3) : '', p.eye > 0.5 ? 'open' : 'shut', p.mouth > 0.5 ? 'open' : 'shut', p.kneel.toFixed(2)].join(','));
}
if (minGap < 8) fails.push(`puppets came within ${minGap.toFixed(1)}px of each other`);
fs.writeFileSync(path.join(here, 'xsheet.csv'), 'frame,t,giant_hip,giant_torso_a,giant_near_hand,giant_near_wrist,giant_near,giant_far,giant_rise,giant_jaw,parasite_hip_x,parasite_spine_a,parasite_eye,parasite_mouth,parasite_kneel\n' + rows.join('\n') + '\n');
console.log(`frames checked: ${seg.frames}`);
console.log(`max slide of a planted giant hand: ${maxSlideG.toFixed(3)} px; max IK miss while planted: ${maxMissPlanted.toFixed(3)} px; max slide of a planted parasite foot: ${maxSlideP.toFixed(3)} px`);
console.log(`smallest open gap between the two puppets after 15 s: ${minGap.toFixed(1)} px`);
console.log(`arm vs head: forearm/hand gap while lifted >= ${minFore.toFixed(1)} px; whole-arm gap in the recoil >= ${minRecoil.toFixed(1)} px; shoulder pin clear of the head by >= ${minShoulder.toFixed(1)} px`);
console.log('joint limits that held against the solver (joint: frames, max overshoot rad):', Object.entries(clamps).map(([k, v]) => `${k}: ${v.frames}, ${v.max.toFixed(2)}`).join('; ') || 'none');
const evs = R.contactEvents(X, seg.fps, seg.frames); console.log(`contact events: ${evs.length} (${[...new Set(evs.map(e => e.kind))].join(', ')})`);
if (fails.length) { console.log(`FAIL ${fails.length}\n` + [...new Set(fails)].slice(0, 30).join('\n')); process.exit(1); } else console.log('PASS');
