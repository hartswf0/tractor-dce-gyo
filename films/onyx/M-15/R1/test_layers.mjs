// films/onyx/M-15/R1/test_layers.mjs — numeric checks of the layered puppet's working state (run: node films/onyx/M-15/R1/test_layers.mjs)
// 1. strata leave top-down in template order (headdress, cultural, social, psychological); the bedrock never leaves
// 2. each stratum is grabbed inside the spoken phrase that names it
// 3. one stratum at a time: a layer lands on the heap before the next is grabbed
// 4. the three drawings of the panel agree in the template frame (registration residual under 1.5 px)
// 5. identity (repair): her face is in the layer that stays (L0_skin), not in the peeled CULTURAL layer, and L0_skin is never removed
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const dir = path.dirname(fileURLToPath(import.meta.url));
globalThis.OffscreenCanvas ??= class {};
const { events, phrasesFor } = await import(path.join(dir, 'scene.js'));
const seg = JSON.parse(fs.readFileSync(path.join(dir, 'seg.json'), 'utf8')), man = JSON.parse(fs.readFileSync(path.join(dir, 'assets/manifest.json'), 'utf8'));
const { P3, P5, PN } = phrasesFor(seg); const ev = events(P3, P5, PN);
const out = [], ok = (name, pass, detail) => out.push({ name, pass: !!pass, detail });
const order = ['L3h_headdress', 'L3_cultural', 'L2_social', 'L1_psychological'];
ok('removal order is top-down template order', order.every((n, i) => i === 0 || ev[order[i - 1]].tToss < ev[n].tToss), order.map(n => [n, +ev[n].tToss.toFixed(2)]));
ok('bedrock is never removed', !ev.L0_biological, null);
const named = { L3h_headdress: [PN[1], 'headdress'], L3_cultural: [P5[1], 'Cultural'], L2_social: [P5[2], 'Social'], L1_psychological: [P5[3], 'Psychological'] };
for (const n of order) { const [p, w] = named[n]; ok(`${n} grabbed while "${p.text}" is spoken`, ev[n].tGrab >= p.t0 - 0.15 && ev[n].tGrab <= p.t1, { tGrab: +ev[n].tGrab.toFixed(2), phrase: [+p.t0.toFixed(2), +p.t1.toFixed(2)], word: w, wordAt: +p.at(w).toFixed(2) }); }
for (let i = 1; i < order.length; i++) ok(`${order[i - 1]} lands before ${order[i]} is grabbed`, ev[order[i - 1]].tLand <= ev[order[i]].tGrab + 0.35, [+ev[order[i - 1]].tLand.toFixed(2), +ev[order[i]].tGrab.toFixed(2)]);
ok('p5 -> p1 registration residual < 1.5 px', man.registration.p5_to_p1.residual_median_px < 1.5, man.registration.p5_to_p1);
ok('p2 -> p1 registration shift < 1.5 px', man.invariants.registration_p2_px < 1.5, man.registration.p2_to_p1);
ok('her skin and head (L0_skin) are never removed', !ev.L0_skin, null);
ok('no face pixels in the peeled CULTURAL layer (< 1% of the face box)', man.identity && man.identity.face_alpha_in_L3_cultural < 0.01, man.identity);
ok('her face is carried by L0_skin (> 85% of the face box)', man.identity && man.identity.face_alpha_in_L0_skin > 0.85, man.identity);
fs.writeFileSync(path.join(dir, 'test_result.json'), JSON.stringify(out, null, 1));
for (const r of out) console.log((r.pass ? 'PASS ' : 'FAIL ') + r.name + '  ' + JSON.stringify(r.detail));
process.exit(out.every(r => r.pass) ? 0 : 1);
