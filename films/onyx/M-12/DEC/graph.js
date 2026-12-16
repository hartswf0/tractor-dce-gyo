// films/onyx/M-12/DEC/graph.js — the swarm's native formal language for DEC, kept as data and pure functions.
// Imported by scene.js (to draw) and check.mjs (to test numerically). Nothing here draws; nothing here reads a clock.
//
// Typed entity graph: ENTITIES (typed nodes with page provenance, anchors in page px, motif tags, rights).
// Rewrite rules: RULES (kind = replace | merge | split | enter | exit), each with a precondition pre(g) and apply(g).
// Scene-event contracts: events(c) — every rule application has a time, a visible cause and the rule it fires.
// graphAt(t, c) replays the contracts up to t and returns the graph, the trace and any precondition violations.
// Time base: seconds from the start of the segment, 24 fps; word cues are fractions of the presenter's line (voice is the clock).

// word onsets measured by hand from voice.wav (20 ms RMS + spectral centroid), stored as fractions of line -2 so a re-voice rescales
export const WORDS = { decision: .006, foreman: .236, ninety: .364, two: .491, bishop: .606, thirty: .739, five: .855, end: .976 };
export function cues(line) {
  const c = {}; for (const k in WORDS) c[k] = line.t0 + WORDS[k] * (line.t1 - line.t0);
  // after the line, the rewrite passage: each beat is caused by the one before it (gaps are travel or settle times)
  c.cut12 = line.t1 + .15;          // cut on the line's end to the fallen Bishop's page
  c.stomp = c.cut12 + .30;          // the Foreman's front boot lands
  c.hit = c.stomp + .38;            // the ground wave from the boot reaches the stone
  c.land = c.hit + .38;             // the plaque, free, hits the ground
  c.split = c.land + .18;           // it breaks between its noun and its predicate
  c.stand = c.split + .45;          // the noun half tips up onto its edge
  c.retype = c.stand + .38;         // ':' is chiselled off, '!' typed
  c.merge = c.retype + .45;         // a handle from the Foreman's side drives into it
  c.call = c.merge + .12;           // the Foreman's own 'SLAB' balloon lights: the call
  c.launch = c.call + .10;          // the new tool answers the call
  c.cut11 = c.launch + .42;         // cut to the toolbox page
  c.enter = c.cut11 + .42;          // it drops into the box
  return c;
}

export const RIGHTS = 'project-owned page, ch12 (see BRIEF RIGHTS_SCOPE)';
// page 12 plaque frame (assets.json frame_box) and its quad; page 11 box
export const PB = [2235, 880, 2715, 1420], QUAD = [[2345, 895], [2700, 906], [2585, 1405], [2255, 1372]];
export const ENTITIES = () => ({
  bishop:  { type: 'Actor', name: 'THE BISHOP', pages: [9, 12], tags: ['reference', 'label'] },
  foreman: { type: 'Actor', name: 'THE FOREMAN', pages: [9, 11, 12], tags: ['use', 'tool'] },
  v35:     { type: 'Verdict', of: 'bishop', score: 35, grade: 'FAIL', page: 9, box: [340, 395, 1040, 750], src: 'score35.png', tags: ['verdict'] },
  v92:     { type: 'Verdict', of: 'foreman', score: 92, grade: 'DISTINCTION', page: 9, box: [1885, 350, 2650, 715], src: 'score92.png', tags: ['verdict'] },
  stone:   { type: 'Stone', page: 12, anchor: [2480, 1150], tags: ['slab'] },
  plaque:  { type: 'Plaque', text: 'SLAB: A THING', owner: 'bishop', on: 'stone', loose: false, page: 12, quad: QUAD, src: 'head.png+chunk*.png', tags: ['slab', 'label', 'reference'], rights: RIGHTS },
  handle:  { type: 'Handle', from: 'foreman', invented: true, tags: ['use'] },
  toolbox: { type: 'Toolbox', owner: 'foreman', page: 11, holds: ['BRAKE', 'SWITCH', 'LEVER'], anchor: [1580, 1150], tags: ['use', 'tool'] },
});

// rewrite rules: preconditions are checked when the contract fires; a failed precondition is recorded, never silently applied
export const RULES = {
  verdict: { kind: 'replace', what: 'a FAIL verdict loosens every plaque its owner hung',
    pre: g => g.v35 && g.v35.grade === 'FAIL' && g.plaque && g.plaque.owner === g.v35.of,
    apply: g => { g.plaque.loose = true; } },
  exit:    { kind: 'exit', what: 'a loose plaque leaves its stone when the stone is struck',
    pre: g => g.plaque && g.plaque.loose && g.plaque.on === 'stone' && g._impact === 'stone',
    apply: g => { g.plaque.on = null; g.plaque.state = 'falling'; } },
  split:   { kind: 'split', what: 'a fallen plaque breaks into its noun and its predicate',
    pre: g => g.plaque && g.plaque.on === null && g.plaque.state === 'landed' && /^(\w+): (.+)$/.test(g.plaque.text),
    apply: g => { const [, noun, pred] = g.plaque.text.match(/^(\w+): (.+)$/); g.head = { type: 'Fragment', text: noun + ':', page: 12, src: 'head.png', tags: ['slab'], rights: g.plaque.rights, from: 'plaque' };
      g.tail = { type: 'Rubble', text: pred, page: 12, src: 'chunk*.png', from: 'plaque', rights: g.plaque.rights }; delete g.plaque; } },
  retype:  { kind: 'replace', what: 'a bare noun is retyped as a call: ":" becomes "!"',
    pre: g => g.head && g.head.type === 'Fragment' && /:$/.test(g.head.text),
    apply: g => { g.head = { ...g.head, type: 'Command', text: g.head.text.replace(/:$/, '!'), src: 'head_x.png + typed "!"' }; } },
  merge:   { kind: 'merge', what: 'a call joined to a handle is a tool',
    pre: g => g.head && g.head.type === 'Command' && g.handle && !g.tool,
    apply: g => { g.tool = { type: 'Tool', text: g.head.text, parts: ['head', 'handle'], owner: g.handle.from, tags: ['slab', 'use', 'tool'], rights: g.head.rights }; delete g.head; delete g.handle; } },
  enter:   { kind: 'enter', what: 'a tool enters the toolbox of the one who uses it',
    pre: g => g.tool && g.toolbox && g.tool.owner === g.toolbox.owner,
    apply: g => { g.toolbox.holds = [...g.toolbox.holds, g.tool.text]; g.tool.in = 'toolbox'; } },
  rubble:  { kind: 'exit', what: 'the predicate crumbles to dust and leaves the graph',
    pre: g => g.tail && g.tail.type === 'Rubble', apply: g => { delete g.tail; } },
};

// scene-event contracts: time, the visible cause, the rule that fires (or a state change with no rule)
export function events(c) {
  return [
    { t: c.two, cause: 'spoken "ninety-two": the Foreman\'s score punches out', rule: null },
    { t: c.five, cause: 'spoken "thirty-five": the Bishop\'s FAIL stamps down', rule: 'verdict' },
    { t: c.stomp, cause: 'the Foreman\'s boot lands; a ground wave leaves it', rule: null },
    { t: c.hit, cause: 'the ground wave reaches the stone', rule: 'exit', impact: 'stone' },
    { t: c.land, cause: 'the plaque hits the ground', rule: null, state: g => { if (g.plaque) g.plaque.state = 'landed'; } },
    { t: c.split, cause: 'the landing cracks it along the line between noun and predicate', rule: 'split' },
    { t: c.split + .6, cause: 'the predicate has crumbled to dust', rule: 'rubble' },
    { t: c.retype, cause: 'the noun half stands; a chisel takes the colon, a type bar strikes "!"', rule: 'retype' },
    { t: c.merge, cause: 'a handle from the Foreman\'s side drives into it', rule: 'merge' },
    { t: c.enter, cause: 'answering the Foreman\'s call, it drops into his box', rule: 'enter' },
  ];
}

export function graphAt(t, c) {
  const g = ENTITIES(), trace = [], violations = [];
  for (const e of [...events(c)].sort((a, b) => a.t - b.t)) {
    if (e.t > t) break;
    if (e.state) e.state(g);
    g._impact = e.impact || null;
    if (e.rule) { const r = RULES[e.rule]; if (r.pre(g)) { r.apply(g); trace.push({ t: e.t, rule: e.rule, kind: r.kind, cause: e.cause }); } else violations.push({ t: e.t, rule: e.rule, cause: e.cause }); }
    delete g._impact;
  }
  return { g, trace, violations };
}
// the motif invariant: the token SLAB is on screen in some entity from the plaque's first frame to the end
export const slabCarrier = g => ['plaque', 'head', 'tool'].find(k => g[k] && /SLAB/.test(g[k].text)) || null;
