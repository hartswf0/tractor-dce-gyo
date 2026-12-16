// films/onyx/M-21/R2/probe.mjs — numeric invariants of the metamorphosis, run in node against the real scene.js setup:
//   node films/onyx/M-21/R2/probe.mjs
// 1. no unintended topological flip: every in-between contour (Child -> steeple -> Child, ? -> butterfly) is a simple
//    polygon (0 self-intersections) and keeps the orientation (sign of area) of its keys;
// 2. key recognitions at planned frames: the contour equals the Child key before the gather and after the return, and the
//    steeple key once the pyramid has landed (max point distance < 0.5 px).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { rand, noise } from '../../../../tools/onyx/lib.js';
import * as M from './morph.js';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const stub = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : (k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {})), set: (o, k, v) => (o[k] = v, true) });
globalThis.document = { createElement: () => ({ getContext: () => stub() }) };
const seg = JSON.parse(fs.readFileSync(path.join(DIR, 'seg.json')));
const sizeOf = f => { const b = fs.readFileSync(f); if (b.toString('ascii', 1, 4) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  let i = 2; while (i < b.length) { const m = b[i + 1], L = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc2) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) }; i += 2 + L; } };
const api = { seg, rand, noise, async img(p) { return sizeOf(path.join(DIR, p)); }, async json(p) { return JSON.parse(fs.readFileSync(path.join(DIR, p))); } };
const S = await import('./scene.js'); await S.setup(api); const { CORR, QCORR, PLAN, C } = S._state();
const fails = []; const rep = [];
function sweep(name, f, t0, t1, keyA) {
  const sA = Math.sign(M.signedArea(keyA)); let worst = 0, flips = 0, n = 0;
  for (let fr = Math.floor(t0 * 24); fr <= Math.ceil(t1 * 24); fr++) { const P = f(fr / 24, fr); const x = M.selfIntersections(P); worst = Math.max(worst, x); if (Math.sign(M.signedArea(P)) !== sA) flips++; n++; if (x) fails.push(`${name}: frame ${fr} (t=${(fr / 24).toFixed(2)}) has ${x} self-intersections`); }
  rep.push(`${name}: ${n} frames ${t0.toFixed(2)}–${t1.toFixed(2)} s, max self-intersections ${worst}, orientation flips ${flips}`); if (flips) fails.push(`${name}: ${flips} orientation flips`);
}
const dist = (P, Q) => Math.max(...P.map((p, i) => Math.hypot(p[0] - Q[i][0], p[1] - Q[i][1])));
sweep('Child->steeple->Child contour', (t, fr) => S.contourAt(t, fr), PLAN.dis[0] - .2, PLAN.rev[1] + .2, CORR.A);
sweep('? -> butterfly contour', t => S.qContourAt(t), PLAN.qbf[0] - .1, PLAN.qbf[1] + .1, QCORR.A);
for (const [label, t, key] of [['Child key before the gather', PLAN.dis[0] - .1, CORR.A], ['steeple key after "pyramid"', PLAN.pyr[1] + .05, CORR.B], ['Child key after the return', PLAN.rev[1] + .05, CORR.A]]) {
  const d = dist(S.contourAt(t, Math.round(t * 24)), key); rep.push(`${label} (t=${t.toFixed(2)}): max distance ${d.toFixed(3)} px`); if (d > .5) fails.push(`${label}: ${d.toFixed(2)} px off`); }
rep.push(`intervention frames on the ? -> wing in-between: ${S.Q_INTERVENTIONS.map(q => q.f0).join(", ") || "none"}; on the Child contour: ${S.INTERVENTIONS.length}`); console.log(rep.join('\n')); console.log(fails.length ? 'FAIL\n' + fails.slice(0, 20).join('\n') : 'PASS');
fs.writeFileSync(path.join(DIR, 'probe.json'), JSON.stringify({ report: rep, fails, pass: !fails.length, cues: C, plan: PLAN }, null, 1));
process.exit(fails.length ? 1 : 0);
