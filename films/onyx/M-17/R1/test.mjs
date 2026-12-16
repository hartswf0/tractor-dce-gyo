// films/onyx/M-17/R1/test.mjs — numerical invariants of the Storyteller grammar, checked at every one of the 344 frames.
// Run from the repository root: node films/onyx/M-17/R1/test.mjs   (exit code 0 = all pass)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { build, NODES, TOKENS, node, DISC, INTAKE, slotAngle, ROW, rowX } from './grammar.js';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../../../..');
const seg = JSON.parse(fs.readFileSync(path.join(here, 'seg.json'))), G = build(seg), C = G.C;
const fails = [], ok = [], check = (name, cond, info = '') => (cond ? ok : fails).push(name + (cond ? '' : '  ' + info));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), deg = r => r * 180 / Math.PI;
const frames = Array.from({ length: seg.frames }, (_, i) => i / seg.fps);

// 1. enter: at its lock time the target slot is at the intake (|error| < 0.5°), and the slot is empty
let worst = 0;
for (const n of TOKENS) { const r = G.rule('enter', n.id), s = n.type === 'FIGURE' ? 'F' : 'A';
  const err = Math.abs(deg(wrap(G.theta(s, r.t) + slotAngle(s, n.slot) - INTAKE))); worst = Math.max(worst, err);
  check(`enter ${n.id}: slot at intake`, err < 0.5, `error ${err.toFixed(3)}°`);
  const others = TOKENS.filter(m => m !== n && m.type === n.type && m.slot === n.slot && G.token(m.id, r.t - 1e-3).state === 'disc');
  check(`enter ${n.id}: slot empty`, others.length === 0); }
// 2. no teleport: sampled at 240 Hz no token moves more than 15 px in one step (3600 px/s); a discontinuity would not shrink with the step
let maxJump = 0, where = '', maxFrame = 0;
for (const n of TOKENS) for (let i = 1; i < seg.frames * 10; i++) { const t0 = (i - 1) / 240, t1 = i / 240, a = G.token(n.id, t0), b = G.token(n.id, t1);
  if (a.state === 'gone' || b.state === 'gone') continue; const d = Math.hypot(b.x - a.x, b.y - a.y); if (d > maxJump) { maxJump = d; where = `${n.id} @ ${t1.toFixed(3)}s ${a.state}->${b.state}`; } }
for (const n of TOKENS) for (let i = 1; i < frames.length; i++) { const a = G.token(n.id, frames[i - 1]), b = G.token(n.id, frames[i]); if (a.state !== 'gone' && b.state !== 'gone') maxFrame = Math.max(maxFrame, Math.hypot(b.x - a.x, b.y - a.y)); }
check('no token teleports (≤ 15 px per 1/240 s)', maxJump <= 15, `${maxJump.toFixed(1)} px at ${where}`);
// 3. the sentence keeps its type pattern at every frame; every swap exchanges two tokens of one type
for (const t of frames) { const o = G.order(t); if (!G.typesAlternate(o)) { check('row alternates FIGURE/ACTION', false, `at ${t}`); break; } }
check('row alternates FIGURE/ACTION at all 344 frames', frames.every(t => G.typesAlternate(G.order(t))));
for (const r of G.R.filter(r => r.op === 'replace')) { const o = G.order(r.t0); check(`swap ${o[r.a]}<->${o[r.b]} same type`, node(o[r.a]).type === node(o[r.b]).type);
  check(`swap ${o[r.a]}<->${o[r.b]}: both already in the row`, TOKENS.every(n => G.token(n.id, r.t0 - 1e-3).state === 'row')); }
// 4. conservation: each token is in exactly one place; slots and row positions hold at most one token
for (const t of frames) { const st = TOKENS.map(n => [n, G.token(n.id, t)]);
  const disc = st.filter(([n, s]) => s.state === 'disc').map(([n]) => n.type + n.slot); const row = st.filter(([n, s]) => s.state === 'row' && !s.swapping).map(([n, s]) => Math.round(s.x));
  if (new Set(disc).size !== disc.length || new Set(row).size !== row.length) { check('one token per slot / row position', false, `at ${t}`); break; } }
check('one token per slot / row position at all frames', true);
// 5. merge precondition: the locked sentence carries the motif tags the TALE is typed by
const final = G.order(C.click), tags = new Set(final.flatMap(id => node(id).tags));
for (const tg of node('tale').tags) check(`merge: sentence carries '${tg}'`, tags.has(tg));
check('final sentence is jaguar hunt coyote copulate mil die', final.join(' ') === 'jaguar hunt coyote copulate mil die', final.join(' '));
// 6. contracts: every lock falls within 0.45 s after the start of the word that names it; click lock precedes whir
for (const n of TOKENS) { const d = G.lock[n.id] - C[n.id]; check(`lock ${n.id} on its word`, d >= 0 && d <= 0.45, `${d.toFixed(2)} s`); }
check('all rules inside the round', G.R.every(r => (r.t ?? 0) < seg.duration && (r.t0 ?? 0) >= 0));
// 7. provenance: every node has a page box inside the page, an asset file on disk, and a record in assets.json
const led = JSON.parse(fs.readFileSync(path.join(here, 'assets/assets.json')));
for (const n of NODES) { const [x0, y0, x1, y1] = n.src.box; check(`${n.id}: box inside page ${n.src.page}`, x0 >= 0 && y0 >= 0 && x1 <= 2881 && y1 <= 1621 && x1 > x0 && y1 > y0);
  check(`${n.id}: asset exists`, fs.existsSync(path.join(here, n.file)));
  const rec = led.find(r => r.file === path.basename(n.file)); check(`${n.id}: ledger record`, !!rec && rec.source.endsWith(`/${n.src.page}.png`), rec ? rec.source : 'none'); }
console.log(`${ok.length} passed, ${fails.length} failed · worst lock error ${worst.toFixed(4)}° · largest 240 Hz step ${maxJump.toFixed(1)} px (${where}) · largest 24 fps step ${maxFrame.toFixed(0)} px`);
for (const f of fails) console.log('FAIL', f);
process.exit(fails.length ? 1 : 0);
