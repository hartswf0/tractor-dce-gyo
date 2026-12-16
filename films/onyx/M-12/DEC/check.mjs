// films/onyx/M-12/DEC/check.mjs — the rule verifier. Replays the graph at every frame and tests the numeric invariants.
//   node films/onyx/M-12/DEC/check.mjs   -> check.json (results) and cues.json (event times for sound.py)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { cues, events, graphAt, RULES, slabCarrier } from './graph.js';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const seg = JSON.parse(fs.readFileSync(path.join(HERE, 'seg.json'))), A = JSON.parse(fs.readFileSync(path.join(HERE, 'assets/assets.json')));
const line = seg.lines.find(l => l.i === -2), c = cues(line), out = { tests: [], cues: c };
const test = (name, ok, detail) => { out.tests.push({ name, ok: !!ok, detail }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + JSON.stringify(detail) : '')); };

// 1. every contract fires with its preconditions met, at every frame
let viol = [], noSlab = [];
for (let i = 0; i < seg.frames; i++) { const t = i / seg.fps, { g, violations } = graphAt(t, c); viol.push(...violations.map(v => ({ ...v, frame: i })));
  if (!slabCarrier(g)) noSlab.push(i); }
test('every rewrite meets its preconditions (all 216 frames)', viol.length === 0, viol.slice(0, 3));
// 2. motif invariant: the token SLAB is carried by some entity in every frame
test('token SLAB carried by plaque | head | tool in every frame', noSlab.length === 0, { frames_without: noSlab.length });
// 3. final state: the toolbox holds the new tool, the predicate is gone, the plaque no longer exists
const end = graphAt(9, c).g;
test('final graph: toolbox holds SLAB!; plaque and predicate gone', end.toolbox.holds.includes('SLAB!') && !end.plaque && !end.tail && end.tool && end.tool.in === 'toolbox', end.toolbox.holds);
// 4. rule kinds are from the swarm's language; trace order equals contract order
const trace = graphAt(9, c).trace; test('trace uses only replace/merge/split/enter/exit', trace.every(r => ['replace', 'merge', 'split', 'enter', 'exit'].includes(r.kind)), trace.map(r => r.kind + ':' + r.rule));
test('event times increase and lie inside the 9.000 s round', events(c).every((e, i, E) => e.t >= 0 && e.t < seg.duration && (!i || e.t >= E[i - 1].t)), events(c).map(e => +e.t.toFixed(3)));
// 5. causes: the verdict precedes the footfall precedes the exit; the exit is after the spoken line ends (nothing hides under speech)
test('verdict ("thirty-five") before the footfall before the exit', c.five < c.stomp && c.stomp < c.hit, { five: c.five, stomp: c.stomp, hit: c.hit });
test('the rewrite passage starts after the line ends', c.cut12 >= line.t1, { cut12: c.cut12, line_end: line.t1 });
// 6. area conservation at the split: head + tail = plaque; chunks = tail (pixels on page 12)
const ar = A.pieces.plaque.area; test('split conserves area: head + tail = plaque, chunks = tail', ar.head + ar.tail === ar.plaque && ar.chunks === ar.tail, ar);
// 7. provenance: every drawn piece names its page and rights
const miss = Object.entries(A.pieces).filter(([k, v]) => !v.page || !v.rights).map(([k]) => k); test('every piece in assets.json has page + rights', miss.length === 0, miss);
// 9. the verifier can fail: move the verdict after the stone is struck and the exit must be refused
const bad = graphAt(9, { ...c, five: c.hit + .1, two: c.two }); test('negative control: exit refused when the verdict comes after the impact', bad.violations.some(v => v.rule === 'exit'), bad.violations.map(v => v.rule));
// 8. score cues land on the words they belong to (the measured onsets lie inside the spoken line)
test('number cues inside the spoken line', [c.two, c.five].every(x => x > line.t0 && x < line.t1), { two: c.two, five: c.five });
// graph trace: the graph after every contract (what exists, what each node is, what it says)
const snap = g => Object.fromEntries(Object.entries(g).map(([k, v]) => [k, { type: v.type, ...(v.text ? { text: v.text } : {}), ...(v.holds ? { holds: v.holds } : {}), ...(v.on !== undefined ? { on: v.on } : {}), ...(v.loose !== undefined ? { loose: v.loose } : {}), ...(v.owner ? { owner: v.owner } : {}) }]));
fs.writeFileSync(path.join(HERE, 'trace.json'), JSON.stringify([...events(c)].sort((a, b) => a.t - b.t).map(e => ({ t: +e.t.toFixed(3), cause: e.cause, rule: e.rule, kind: e.rule ? RULES[e.rule].kind : null, graph: snap(graphAt(e.t, c).g) })), null, 1));
fs.writeFileSync(path.join(HERE, 'check.json'), JSON.stringify(out, null, 1)); fs.writeFileSync(path.join(HERE, 'cues.json'), JSON.stringify(c, null, 1));
console.log(out.tests.every(t => t.ok) ? 'ALL PASS' : 'SOME FAILED'); process.exit(out.tests.every(t => t.ok) ? 0 : 1);
