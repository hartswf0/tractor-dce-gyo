#!/usr/bin/env node
// films/onyx/M-12/R2/probe.mjs — the stability tester. Runs rig.js (the same code scene.js draws) on every frame of the round
// and measures what SCION 33's bar asks for; writes contacts.json (contact timeline: the sound and the RUN.md use it),
// errors.json (per-frame error curves), errors.svg (the curves drawn) and exits non-zero if an assertion fails.
//   node films/onyx/M-12/R2/probe.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const D = path.dirname(fileURLToPath(import.meta.url));
const { makeRig, ik2, ccd2, poleSide } = await import(path.join(D, 'rig.js'));
const seg = JSON.parse(fs.readFileSync(path.join(D, 'seg.json'))), R = JSON.parse(fs.readFileSync(path.join(D, 'assets/rig.json')));
const rig = makeRig(seg, R), C = rig.C, N = seg.frames, fps = seg.fps;
const CONTACT = ['resist', 'bear', 'carry', 'place', 'set'];
const E = { t: [], footSlip: [], footSink: [], kneeAhead: [], reachRes: [], legRes: [], ccdDiff: [], lean: [], dTorso: [], comMargin: [], slabMoveBeforeGrip: [] };
const fail = []; let prev = null;
// where each planted foot was put down (the lock), per landing
const lockX = {};
for (let i = 0; i < N; i++) {
  const t = i / fps, p = rig.pose(t); E.t.push(+t.toFixed(4));
  let slip = 0, sink = 0, knee = 1e9, legRes = 0, ccd = 0;
  for (const nm of ['near', 'far']) {
    const L = p.legs[nm], key = nm + '@' + L.land.toFixed(3);
    if (L.planted) {                                                     // lock: the ankle may not move while the foot is down
      if (!(key in lockX)) lockX[key] = { x: L.ankle.x, y: L.ankle.y };
      slip = Math.max(slip, Math.abs(L.ankle.x - lockX[key].x)); sink = Math.max(sink, Math.abs(L.ankle.y - (rig.G - rig.ANK_H)));
    }
    // knee direction: the knee must sit ahead (in the facing direction) of the hip->ankle line
    const u = (L.knee.y - L.hip.y) / Math.max(1e-6, L.ankle.y - L.hip.y), lineX = L.hip.x + (L.ankle.x - L.hip.x) * u;
    knee = Math.min(knee, p.f * (L.knee.x - lineX));
    legRes = Math.max(legRes, L.res);
    // the numerical solver, from a neutral start, against the analytic answer (mid-joint distance)
    const pole = poleSide(L.hip.x, L.hip.y, L.target.x, L.target.y, L.hip.x + p.f * 400, L.hip.y + 150);
    const a = ik2(L.hip.x, L.hip.y, L.target.x, L.target.y, rig.LT, rig.LS, pole), n = ccd2(L.hip.x, L.hip.y, L.target.x, L.target.y, rig.LT, rig.LS, pole, Math.PI / 2 - p.f * .3, p.f * .4, 400);
    ccd = Math.max(ccd, Math.hypot(a.mx - n.mx, a.my - n.my));
  }
  const held = p.slabs.find(s => s.id === p.held), inContact = held && CONTACT.includes(held.state);
  E.footSlip.push(+slip.toFixed(3)); E.footSink.push(+sink.toFixed(3)); E.kneeAhead.push(+knee.toFixed(2)); E.legRes.push(+legRes.toFixed(3)); E.ccdDiff.push(+ccd.toFixed(3));
  E.reachRes.push(inContact ? +p.res.toFixed(3) : null);
  const lean = p.f * p.torso; E.lean.push(+(lean * 180 / Math.PI).toFixed(2));
  E.dTorso.push(prev && prev.f === p.f && Math.abs(p.fd) > .99 && Math.abs(prev.fd) > .99 ? +(Math.abs(p.torso - prev.torso) * 180 / Math.PI).toFixed(2) : null);
  E.comMargin.push(held && held.state === 'carry' && p.legs.near.planted && p.legs.far.planted ? +p.comMargin.toFixed(1) : null);
  // the world answers contact: before its grip a stone has not moved; during 'resist' it still has not
  const moved = p.slabs.map(s => s.state === 'rest' || s.state === 'resist' ? Math.hypot(s.x - (s.id === 'A' ? rig.A0.x : rig.B0.x), s.y - (s.id === 'A' ? rig.A0.y : rig.B0.y)) : 0);
  E.slabMoveBeforeGrip.push(+Math.max(...moved).toFixed(3));
  prev = p;
}
const mx = a => Math.max(...a.filter(v => v != null)), mn = a => Math.min(...a.filter(v => v != null));
const A = [
  ['planted feet do not slide (max ankle drift while planted, px)', mx(E.footSlip), v => v < 0.01],
  ['planted feet stay on the ground (max ankle height error, px)', mx(E.footSink), v => v < 0.01],
  ['knees bend forward, never backward (min knee lead over hip-ankle line, px)', mn(E.kneeAhead), v => v > -0.5],
  ['legs reach their ankle targets (max leg residual, px)', mx(E.legRes), v => v < 0.5],
  ['hands on the stone while in contact (max reach residual, px)', mx(E.reachRes), v => v < 2],
  ['analytic and numerical (CCD) two-bone answers agree (max knee distance, px)', mx(E.ccdDiff), v => v < 1],
  ['torso lean inside its limit (deg, range)', [mn(E.lean), mx(E.lean)], v => v[0] >= -25.01 && v[1] <= 100.01],
  ['no pose pops (max torso change in one frame outside turns, deg)', mx(E.dTorso), v => v < 12],
  ['carried weight over the feet (min centre-of-mass margin while carrying, px)', mn(E.comMargin), v => v > 0],
  ['the stone does not move before his hands are on it, nor while it resists (max drift, px)', mx(E.slabMoveBeforeGrip), v => v < 0.01],
];
const report = A.map(([name, val, ok]) => ({ name, value: Array.isArray(val) ? val.map(v => +v.toFixed(3)) : +val.toFixed(3), pass: ok(val) }));
for (const r of report) { console.log((r.pass ? 'PASS ' : 'FAIL ') + r.name + ': ' + JSON.stringify(r.value)); if (!r.pass) fail.push(r.name); }

// contact timeline: every event that changes the world, with its kind (SCION 33 §7 vocabulary) and where it happens
const ev = [];
for (const nm of ['near', 'far']) rig.steps[nm].forEach(([tl, x], k) => { if (tl > 0) { ev.push({ t: +(tl - .34).toFixed(3), kind: 'release', who: 'foot-' + nm, x }); ev.push({ t: +tl.toFixed(3), kind: 'bear', who: 'foot-' + nm, x }); } });
ev.push({ t: C.glass, kind: 'touch', who: 'glass case', note: 'case lowered over the stack ("frozen in glass")' });
for (const [k, n] of [['label1', 'WALL'], ['label2', 'FOREMAN'], ['label3', 'SLAB'], ['gesture', 'BUILDER B']]) ev.push({ t: +(C[k] + (k === 'gesture' ? 2 : 0)).toFixed(3), kind: 'touch', who: 'label ' + n });
ev.push({ t: C.shout, kind: 'force', who: 'the word', note: 'Slab!' }, { t: C.shatter, kind: 'recoil', who: 'glass case', note: 'shatters' });
ev.push({ t: +(C.shatter + .05).toFixed(3), kind: 'slip', who: 'labels WALL/FOREMAN/BUILDER B', note: 'knocked off' });
for (const [g, l, sh, pl, re, id] of [[C.grip1, C.lift1, C.shoulder1, C.place1, C.release1, 'A'], [C.grip2, C.lift2, C.turn2 - .1, C.place2, C.release2, 'B']]) {
  ev.push({ t: g, kind: 'grip', who: 'hands/stone ' + id }, { t: g, kind: 'resist', who: 'stone ' + id, note: 'heavy: does not move for ' + (l - g).toFixed(2) + ' s' });
  ev.push({ t: l, kind: 'bear', who: 'stone ' + id, note: 'leaves the stack' }, { t: sh, kind: 'bear', who: 'stone ' + id, note: 'overhead' });
  ev.push({ t: pl, kind: 'bear', who: 'wall', note: 'stone ' + id + ' lands on the wall' }, { t: re, kind: 'release', who: 'hands/stone ' + id });
}
ev.push({ t: +(C.lift1 + .12).toFixed(3), kind: 'slip', who: 'label SLAB', note: 'falls off stone A onto stone B' }, { t: +(C.lift2 + .1).toFixed(3), kind: 'slip', who: 'label SLAB', note: 'falls off stone B into the dust' });
ev.push({ t: C.lever + .5, kind: 'force', who: 'Foreman arm', note: 'throws a lever: CLANK' }, { t: C.malletHit, kind: 'force', who: 'mallet', note: 'CLANK' }, { t: C.shout2, kind: 'force', who: 'the word', note: 'Slab! (second)' });
for (const [t0, nf] of [[C.turn1, 'right'], [C.turnBack, 'left'], [C.turn2, 'right'], [C.faceBoss, 'left']]) ev.push({ t: t0, kind: 'turn', who: 'Builder B', note: 'faces ' + nf });
ev.sort((a, b) => a.t - b.t);
fs.writeFileSync(path.join(D, 'contacts.json'), JSON.stringify({ about: 'contact timeline of M-12 R2, from rig.js (times in s from the round start)', cues: C, events: ev }, null, 1));
fs.writeFileSync(path.join(D, 'errors.json'), JSON.stringify({ about: 'per-frame error curves from probe.mjs; null = not in contact / not applicable', assertions: report, ...E }));

// error curves as an SVG
const Wd = 1200, Hr = 90, rows = [['footSlip', 'foot slip (px)', 2], ['reachRes', 'reach residual in contact (px)', 4], ['ccdDiff', 'analytic vs CCD knee (px)', 2],
  ['kneeAhead', 'knee lead (px, >0 = forward)', null], ['lean', 'torso lean (deg)', null], ['comMargin', 'COM margin carrying (px)', null]];
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${rows.length * (Hr + 30) + 30}" font-family="monospace" font-size="12"><rect width="100%" height="100%" fill="#14100c"/>`;
rows.forEach(([k, label, fixed], r) => {
  const y0 = 30 + r * (Hr + 30), vals = E[k], v2 = vals.filter(v => v != null), lo = fixed != null ? 0 : Math.min(0, ...v2), hi = fixed != null ? fixed : Math.max(...v2, lo + 1);
  svg += `<text x="10" y="${y0 - 8}" fill="#ff6b35">${label}  [${lo.toFixed(1)} … ${hi.toFixed(1)}]</text><rect x="10" y="${y0}" width="${Wd - 20}" height="${Hr}" fill="none" stroke="#444"/>`;
  if (lo < 0 && hi > 0) svg += `<line x1="10" x2="${Wd - 10}" y1="${y0 + Hr * hi / (hi - lo)}" y2="${y0 + Hr * hi / (hi - lo)}" stroke="#555" stroke-dasharray="4 4"/>`;
  let d = '', pen = false; vals.forEach((v, i) => { if (v == null) { pen = false; return; } const x = 10 + (Wd - 20) * i / (N - 1), y = y0 + Hr * (hi - Math.min(hi, Math.max(lo, v))) / (hi - lo); d += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); pen = true; });
  svg += `<path d="${d}" fill="none" stroke="#e8d7b0" stroke-width="1.2"/>`;
});
for (let s = 0; s <= 52; s += 4) svg += `<text x="${10 + (Wd - 20) * s * fps / (N - 1)}" y="${rows.length * (Hr + 30) + 20}" fill="#999">${s}s</text>`;
fs.writeFileSync(path.join(D, 'errors.svg'), svg + '</svg>');
console.log(`frames ${N}; events ${ev.length}; wrote contacts.json errors.json errors.svg`);
process.exit(fail.length ? 1 : 0);
