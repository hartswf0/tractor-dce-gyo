// M-31 R0 "Bell: the marketplace" — SCION 70 Report: event and broadcast divergence (support: SCION 84 Pickpocket, the
// megaphone as the transferred object). The chapter's pages are treated as RECORDS of the scene the narration describes:
// they are shown whole or through a camera move, never re-staged. One alteration, made after independent critique: page 1's
// swastika armband on the figure page 4 names as Stuart Hall is painted out of assets/page1.jpg (paintout.py; assets.json),
// and the opening plate says a mark was painted out. Everything this film adds is marked as its own:
// corner brackets and tags (evidence status), ON AIR lamps (who holds a megaphone on that page), a labelled editorial loop,
// one blank interval where no page shows what is said, and a ledger that checks the narrator's list against the pages.
// draw() is pure in t. Cue times are measured word times from voice.wav, stored as times and mapped through the line's t0/t1.

const ORANGE = '#ff6b35', CREAM = '#f4f1ea', GREY = '#9a958c', DIM = '#5d5a55', RED = '#d6281f', INK = 'rgba(8,8,10,.84)';
const C_HEG = '#6fc3ff';                       // THE HEGEMON (this round has no Hegemon voice, so api.colour cannot give him his own)
let C_POP = '#ffb347';                         // THE POPULIST: api.colour('THE POPULIST') in setup (R1, where he speaks, gives the same)
const PW = 2881, PH = 1621, FULL = 1280 / PW;  // page size; FULL = the scale at which a page fills the frame (0.4443)
const PAGES = [1, 2, 3, 4, 11];

// Word times in seconds, measured on voice.wav (10 ms RMS; pauses = runs under 2% of peak; words inside a phrase from the
// energy dips). They are re-mapped through the spoken line's t0..t1 in setup(), so a re-voiced line stretches with them.
const MEAS_T0 = 0.50, MEAS_T1 = 21.72;
const MEAS = {
  market: 1.40, history: 2.10, pound: 3.30,                       // "In a crowded marketplace where history is sold by the pound,"
  two: 3.84, struggle: 4.27, mega: 5.10, p2end: 5.82,             // "two figures struggle over a megaphone."
  loop: 5.95, one: 6.42, populist: 6.94, descr: 7.94, culture: 9.41,   // "One is THE POPULIST (representing the "Descriptive" view of Culture)."
  blank: 9.70, pause3: 10.17,                                     // pause 10.17-10.76 (room silence of the voice track)
  p2: 10.95, cap: 11.15, and: 11.68, vast: 12.0, list: 12.54, p4end: 13.66,   // "He wears a cap and holds a vast inventory list."
  believe: 14.24, popcult: 14.99, simply: 16.06, whatever: 16.67, p5end: 17.66, // "He believes that popular culture is simply whatever the people do,"
  pigeon: 17.96, stamp: 19.24, mirror: 20.46, end: 21.65,         // "pigeon-fancying, stamp-collecting, reading the Daily Mirror."
};
// Subtitle cards: one per spoken phrase, timed on the measured pauses (the house splitter times cards by character count).
const CARDS = [
  [0.50, 'In a crowded marketplace where history is sold by the pound,'],
  [3.76, 'two figures struggle over a megaphone.'],
  [6.10, 'One is THE POPULIST (representing the "Descriptive" view of Culture).'],
  [10.45, 'He wears a cap and holds a vast inventory list.'],
  [13.95, 'He believes that popular culture is simply whatever the people do,'],
  [17.80, 'pigeon-fancying, stamp-collecting, reading the Daily Mirror.'],
];

let IMG = {}, T = {}, SHOTS = [], api_;

export async function setup(api) {
  api_ = api;
  for (const n of PAGES) IMG[n] = await api.img(`assets/page${n}.jpg`);
  C_POP = api.colour('THE POPULIST');
  const L = api.lineAt(0), m = x => L.t0 + (x - MEAS_T0) * (L.t1 - L.t0) / (MEAS_T1 - MEAS_T0);
  for (const k in MEAS) T[k] = m(MEAS[k]);
  T.restore = m(21.58);
  // the house subtitle reads l._c when l._m matches its card length: give it the phrase cards on measured times
  L._c = CARDS.map(([a, s], i) => ({ text: s, t0: i ? m(a) : L.t0, t1: i < CARDS.length - 1 ? m(CARDS[i + 1][0]) : L.t1 })); L._m = 84;
  const pass = (T.blank - T.loop) / 3;
  T.pass = [0, 1, 2].map(i => T.loop + i * pass); T.passLen = pass;
  // the shot list: page, camera keys [t, [cx, cy, scale]] (page point cx,cy at the frame centre), overlay
  SHOTS = [
    { a: 0, b: T.two, pg: 1, rec: 'A', keys: [[0, [PW / 2, PH / 2, FULL]], [0.6, [PW / 2, PH / 2, FULL]], [T.two, [1260, 740, 0.52]]], over: shotMarket },
    { a: T.two, b: T.loop, pg: 1, rec: 'A', keys: [[T.two, [1260, 740, 0.52]], [T.two + 0.45, [1405, 625, 0.53]], [T.loop, [1405, 615, 0.545]]], over: shotTwo },
    ...[1, 4, 11].map((pg, i) => ({ a: T.pass[i], b: T.pass[i] + pass, pg, loop: i, rec: ['A', 'B', 'C'][i],
      keys: [[T.pass[i], [PW / 2, PH / 2, FULL]], [T.pass[i] + pass, [PW / 2, 760, FULL * 1.1]]], over: shotLoop })),
    { a: T.blank, b: T.p2, pg: 0, over: shotBlank },
    { a: T.p2, b: T.believe - 0.14, pg: 2, rec: 'D', keys: [[T.p2, [1660, 470, 0.86]], [T.and, [1660, 490, 0.82]], [T.p4end - 0.25, [1640, 618, 0.62]]], over: shotCap },   // tilt stops above the page's own lower third (it would sit under the subtitle)
    { a: T.believe - 0.14, b: T.whatever - 0.05, pg: 2, rec: 'D', keys: [[T.believe - 0.14, [1880, 600, 0.6]], [T.whatever, [1900, 590, 0.63]]], over: shotBelieve },
    { a: T.whatever - 0.05, b: T.pigeon - 0.11, pg: 1, rec: 'A', keys: [[T.whatever - 0.05, [2215, 515, 0.97]], [T.pigeon, [2220, 505, 1.0]]], over: shotDo },
    { a: T.pigeon - 0.11, b: T.stamp - 0.09, pg: 2, rec: 'D', keys: [[T.pigeon - 0.11, [1250, 1290, 0.78]], [T.stamp, [1300, 1290, 0.8]]], over: shotLedger },
    { a: T.stamp - 0.09, b: T.mirror - 0.06, pg: 3, rec: 'E', keys: [[T.stamp - 0.09, [1800, 1285, 0.78]], [T.mirror, [1830, 1290, 0.8]]], over: shotLedger },
    { a: T.mirror - 0.06, b: T.restore, pg: 2, rec: 'D', keys: [[T.mirror - 0.06, [1650, 1290, 0.78]], [T.restore, [1620, 1290, 0.8]]], over: shotLedger },
    { a: T.restore, b: 1e9, pg: 1, rec: 'A', keys: [[T.restore, [PW / 2, PH / 2, FULL]]], over: shotRestore },
  ];
}

// ---------- camera: a page point (cx, cy) at the frame centre, scale s; P() maps page px to screen px ----------
function camAt(sh, t) { const [cx, cy, s] = api_.key(t, sh.keys); return { cx, cy, s, P: (x, y) => [640 + (x - cx) * s, 360 + (y - cy) * s], R: (x0, y0, x1, y1) => [640 + (x0 - cx) * s, 360 + (y0 - cy) * s, 640 + (x1 - cx) * s, 360 + (y1 - cy) * s] }; }
function drawPage(ctx, n, c) {
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(IMG[n], 640 - c.cx * c.s, 360 - c.cy * c.s, PW * c.s, PH * c.s); ctx.restore();
}

// ---------- marks this film adds (all in its own type, on ink plates; the pages' own type is never imitated) ----------
const ap = (t, t0, d = 0.22) => api_.span(t, t0, t0 + d, api_.ease.out);
const FONT = { mono: 'JetBrains Mono', sans: 'Inter', serif: 'Merriweather' };
const SZ = 1.17;                                 // one type scale for every plate
function fontOf(r) { return `${r.it ? 'italic ' : ''}${r.w || 400} ${Math.round((r.size || 15) * SZ)}px "${FONT[r.f || 'mono']}"`; }
// rows: [{s, f, size, w, c, it}]; o: {al: 'l'|'c'|'r', a, bar, dash}; returns the plate rect
function plate(ctx, x, y, rows, o = {}) {
  if ((o.a ?? 1) <= 0.01) return null;
  ctx.save(); ctx.globalAlpha *= (o.a ?? 1);
  let w = 0; const hs = rows.map(r => { ctx.font = fontOf(r); w = Math.max(w, ctx.measureText(r.s).width); return Math.round((r.size || 15) * SZ) * 1.36; });
  const pad = 10, bw = w + pad * 2 + (o.bar ? 4 : 0), bh = hs.reduce((a, b) => a + b, 0) + pad * 1.2;
  const bx = Math.min(1272 - bw, Math.max(8, o.al === 'c' ? x - bw / 2 : o.al === 'r' ? x - bw : x));   // kept inside the frame
  ctx.fillStyle = o.bg || INK; ctx.beginPath(); ctx.roundRect(bx, y, bw, bh, 5); ctx.fill();
  if (o.dash) { ctx.setLineDash([6, 4]); ctx.strokeStyle = o.dash; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
  if (o.bar) { ctx.fillStyle = o.bar; ctx.fillRect(bx, y, 4, bh); }
  let yy = y + pad * 0.6; rows.forEach((r, i) => { ctx.font = fontOf(r); ctx.fillStyle = r.c || CREAM; ctx.textBaseline = 'top'; ctx.fillText(r.s, bx + pad + (o.bar ? 4 : 0), yy + hs[i] * 0.12); yy += hs[i]; });
  ctx.restore(); return { x: bx, y, w: bw, h: bh };
}
function corners(ctx, [x0, y0, x1, y1], col, k) {               // viewfinder brackets that close in on what is marked
  if (k <= 0.01) return; const d = (1 - k) * 26; x0 -= d; y0 -= d; x1 += d; y1 += d; const L = Math.min(22, (x1 - x0) / 3, (y1 - y0) / 3);
  ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'square';
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 4;
  for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); ctx.stroke(); }
  ctx.restore();
}
function onAir(ctx, x, y, a, lv, sub) {                          // the lamp follows whoever holds a megaphone on that page
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; const w = 112, h = 28;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.fillStyle = '#1b0706'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 4); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = RED; ctx.lineWidth = 2; ctx.stroke();
  const g = 0.45 + 0.55 * lv; ctx.fillStyle = `rgba(255,${60 + 90 * g | 0},${50 + 40 * g | 0},${0.55 + 0.45 * g})`; ctx.beginPath(); ctx.arc(x - w / 2 + 13, y, 5 + 1.5 * lv, 0, 7); ctx.fill();
  ctx.font = '700 15px "JetBrains Mono"'; ctx.fillStyle = '#ffd9d2'; ctx.textBaseline = 'middle'; ctx.fillText('ON AIR', x - w / 2 + 28, y + 1);
  if (sub) { ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'center'; const sw = ctx.measureText(sub).width + 12; ctx.fillStyle = 'rgba(8,8,10,.8)'; ctx.fillRect(x - sw / 2, y + h / 2 + 2, sw, 19); ctx.fillStyle = CREAM; ctx.fillText(sub, x, y + h / 2 + 12); }
  ctx.restore();
}
function offAir(ctx, x, y, a) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; const w = 112, h = 28;
  ctx.fillStyle = 'rgba(20,20,22,.85)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 4); ctx.fill(); ctx.strokeStyle = DIM; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 15px "JetBrains Mono"'; ctx.fillStyle = GREY; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText('OFF AIR', x, y + 1); ctx.restore();
}

// ---------- the film's own top line: three clocks (event / record / broadcast) and the page rail ----------
function topBar(ctx, t, sh, api) {
  ctx.save(); ctx.fillStyle = 'rgba(6,6,8,.9)'; ctx.fillRect(0, 0, 1280, 30);
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 30, 1280, 1.5);
  ctx.font = '700 12px "JetBrains Mono"'; ctx.textBaseline = 'middle'; ctx.fillStyle = ORANGE; ctx.fillText('REPORT · M-31 R0', 12, 15);
  ctx.font = '400 12px "JetBrains Mono"'; ctx.fillStyle = GREY; ctx.fillText('EVENT TIME', 158, 15); ctx.fillStyle = CREAM; ctx.fillText('not stated on any page', 240, 15);
  // record: which page of 12 is on screen; the rail lights the page, visited pages stay dim: the film's order is not the pages' order
  ctx.fillStyle = GREY; ctx.fillText('RECORD', 452, 15);
  const seen = new Set(SHOTS.filter(s => s.a <= t && s.pg).map(s => s.pg));
  for (let i = 1; i <= 12; i++) {
    const x = 510 + (i - 1) * 25, on = sh.pg === i, was = seen.has(i);
    ctx.fillStyle = on ? ORANGE : was ? 'rgba(255,107,53,.28)' : 'rgba(255,255,255,.06)'; ctx.fillRect(x, 6, 22, 18);
    ctx.fillStyle = on ? '#140804' : was ? CREAM : DIM; ctx.textAlign = 'center'; ctx.font = `${on ? 700 : 400} 11px "JetBrains Mono"`; ctx.fillText(String(i), x + 11, 15.5);
  }
  ctx.textAlign = 'left'; ctx.font = '400 12px "JetBrains Mono"';
  ctx.fillStyle = GREY; ctx.fillText(sh.pg ? `p.${sh.pg}` : 'none', 815, 15);
  const f = Math.floor(t * api.fps), ss = Math.floor(f / api.fps), ff = f % api.fps;
  ctx.fillStyle = GREY; ctx.fillText('BROADCAST', 1000, 15); ctx.fillStyle = CREAM; ctx.fillText(`00:00:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`, 1080, 15);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(1262, 15, 4 + 1.5 * api.env('NARRATOR', t), 0, 7); ctx.fill();
  ctx.restore();
}
// the megaphone count, kept as a running tally once the narrator has said "a megaphone"
function tally(ctx, t) {
  const a = ap(t, T.mega + 0.15); if (a <= 0.01) return;
  const seen = [['p.1', 2, T.mega + 0.15], ['p.4', 1, T.pass[1]], ['p.11', 2, T.pass[2]]].filter(r => t >= r[2]);
  ctx.save(); ctx.globalAlpha *= a; ctx.font = '700 14px "JetBrains Mono"'; ctx.textBaseline = 'middle';
  const parts = [['MEGAPHONES', ORANGE], ['said 1', CREAM], ...seen.map(([p, n]) => [`${p}: ${n}`, n === 1 ? GREY : CREAM])];
  const ws = parts.map(([s]) => ctx.measureText(s).width), W = ws.reduce((x, y) => x + y + 22, 0) + 6;
  let x = 1272 - W; ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(x - 8, 37, W + 8, 28, 5); ctx.fill(); ctx.fillStyle = ORANGE; ctx.fillRect(x - 8, 37, 4, 28);
  parts.forEach(([s, col], i) => { ctx.fillStyle = col; ctx.fillText(s, x + 4, 51.5); x += ws[i] + 22; if (i > 0 && i < parts.length - 1) { ctx.fillStyle = DIM; ctx.fillText('|', x - 13, 51.5); } });
  ctx.restore();
}

// ---------- shots ----------
function shotMarket(ctx, t, c, api) {
  const a0 = 1 - api.span(t, T.history - 0.25, T.history);
  plate(ctx, 14, 40, [{ s: 'RECORD A · page 1 of 12', w: 700, size: 14, c: ORANGE }, { s: 'a drawn broadcast frame of the scene the narration describes', size: 13 }, { s: 'not a recording · no date · one mark painted out by this film', size: 13, c: GREY }], { a: a0, bar: ORANGE });
  const k1 = ap(t, T.market), r1 = c.R(880, 790, 1120, 1010); corners(ctx, r1, CREAM, k1);
  plate(ctx, r1[2] + 4, r1[3] + 8, [{ s: 'MARKETPLACE', w: 700, size: 13 }, { s: 'shown: stalls, a crowd', size: 13, c: GREY }], { al: 'r', a: k1 });
  const k2 = ap(t, T.history), r2 = c.R(1190, 800, 1370, 980); corners(ctx, r2, ORANGE, k2);
  plate(ctx, r2[0] + 6, r2[3] + 8, [{ s: '"history ... sold by the pound"', w: 700, size: 13, c: ORANGE }, { s: 'shown: a book titled HISTORY, held', size: 13 }, { s: 'not shown: a sale, a scale', size: 13, c: GREY }], { a: k2 });
}
function megAnchors(pg) {    // page px under each megaphone where its lamp sits, and who holds it
  return { 1: [[1000, 830, 'THE HEGEMON · CONTROL'], [1830, 845, 'THE POPULIST · AUTHENTIC']], 4: [[760, 700, 'THE HEGEMON']], 11: [[1010, 455, 'THE POPULIST'], [1660, 760, 'THE HEGEMON']] }[pg];
}
function shotTwo(ctx, t, c, api) {
  const k = ap(t, T.two + 0.05);
  const [hx, hy] = c.P(590, 330), [px, py] = c.P(2195, 372);
  plate(ctx, hx, hy - 34, [{ s: 'THE HEGEMON', w: 700, size: 14, c: C_HEG }], { al: 'c', a: k, bar: C_HEG });
  plate(ctx, px, py - 34, [{ s: 'THE POPULIST', w: 700, size: 14, c: C_POP }], { al: 'c', a: k, bar: C_POP });
  // "struggle over a megaphone": one lamp, contested, swings between the two holders; on "megaphone" it splits in two
  const [A, B] = megAnchors(1).map(([x, y]) => c.P(x, y)), lv = api.env('NARRATOR', t);
  if (t >= T.struggle && t < T.mega) {
    const u = (t - T.struggle) / (T.mega - T.struggle), p = 0.5 - 0.5 * Math.cos(Math.PI * 2 * u);   // A → B → A
    onAir(ctx, api.lerp(A[0], B[0], p), api.lerp(A[1], B[1], p), ap(t, T.struggle, 0.12), lv);
  } else if (t >= T.mega) {
    const sp = api.span(t, T.mega, T.mega + 0.3, api.ease.out);
    onAir(ctx, A[0], A[1], 1, lv, sp > 0.9 ? 'CONTROL' : null);
    onAir(ctx, api.lerp(A[0], B[0], sp), api.lerp(A[1], B[1], sp), 1, lv, sp > 0.9 ? 'AUTHENTIC' : null);
    const k2 = ap(t, T.mega + 0.1, 0.25);
    plate(ctx, 640, 44, [{ s: 'SAID    "a megaphone": one, struggled over', size: 15, w: 700 }, { s: 'SHOWN   page 1: two, one in each hand', size: 15, w: 700, c: ORANGE }], { al: 'c', a: k2, bar: ORANGE });
  }
}
function shotLoop(ctx, t, c, api, sh) {
  const i = sh.loop, u = t - sh.a, lv = api.env('NARRATOR', t);
  // rewind tear at the head of each pass: the film's own repeat announces itself
  if (u < 0.16) { ctx.save(); const k = 1 - u / 0.16; for (let j = 0; j < 7; j++) { const y = ((j * 131 + u * 2600) % 720); ctx.fillStyle = `rgba(255,${120 + j * 10},80,${0.35 * k})`; ctx.fillRect(0, y, 1280, 6 + j * 3); } ctx.restore(); }
  // the loop frame: an orange border round the whole picture while the film repeats
  ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 8; ctx.strokeRect(4, 34, 1272, 682); ctx.restore();
  plate(ctx, 14, 42, [{ s: `↻ EDITORIAL LOOP ${i + 1}/3 · repeated by this film`, w: 700, size: 15, c: ORANGE },
    { s: '“…two figures struggle over a megaphone.”', f: 'serif', it: true, size: 16 },
    { s: `spoken once, at 0:03.8–0:05.8 · now against record ${sh.rec}, page ${sh.pg}`, size: 12, c: GREY }], { bar: ORANGE });
  for (const [x, y, who] of megAnchors(sh.pg)) { const [sx, sy] = c.P(x, y); onAir(ctx, sx, sy, ap(t, sh.a + 0.12, 0.15), lv, who); }
  // follow THE POPULIST from record to record: what he holds decides whether he is on air
  const pop = { 1: [2230, 930, 'cap · list · megaphone', true], 4: [330, 800, 'no cap · a list · no megaphone', false], 11: [420, 1010, 'cap · megaphone', true] }[sh.pg];
  const [qx, qy] = c.P(pop[0], pop[1]), k = ap(t, Math.max(sh.a + 0.18, T.one));
  const rows = [{ s: 'THE POPULIST', w: 700, size: 14, c: C_POP }, { s: pop[2], size: 13 }];
  if (t >= T.descr) rows.push({ s: '"Descriptive" view: the narrator\'s label', size: 12, c: GREY });
  const r = plate(ctx, qx, qy, rows, { al: 'c', a: k, bar: C_POP });
  if (!pop[3] && r) offAir(ctx, r.x + r.w / 2, r.y - 20, k);
  if (sh.pg === 11) plate(ctx, 640, 520, [{ s: 'SOURCE REPEAT', w: 700, size: 13 }, { s: "page 11 restages page 1's line-up: the chapter's own repetition", size: 12 }], { al: 'c', a: ap(t, sh.a + 0.35), dash: CREAM, bg: 'rgba(8,8,10,.7)' });
}
function shotBlank(ctx, t, c, api) {
  ctx.fillStyle = '#121214'; ctx.fillRect(0, 0, 1280, 720);
  const k = ap(t, T.blank + 0.08, 0.2);
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = '700 15px "JetBrains Mono"'; ctx.fillStyle = GREY; ctx.fillText('NO RECORD', 640, 226);
  ctx.font = '700 40px "Inter"'; ctx.fillStyle = CREAM; ctx.fillText('One megaphone, two hands.', 640, 290);
  ctx.font = 'italic 400 21px "Merriweather"'; ctx.fillStyle = '#d8d2c6'; ctx.fillText('The struggle is said. None of the twelve pages shows it.', 640, 338);
  ctx.font = '400 14px "JetBrains Mono"'; ctx.fillStyle = GREY; ctx.fillText('this frame is left empty rather than filled in', 640, 384);
  ctx.strokeStyle = 'rgba(244,241,234,.18)'; ctx.lineWidth = 1; ctx.strokeRect(330, 180, 620, 236);
  ctx.restore();
}
function shotCap(ctx, t, c, api) {
  const lv = api.env('NARRATOR', t);
  const kc = ap(t, T.cap), [cx0, cy0, cx1, cy1] = c.R(1555, 270, 1805, 425);
  if (kc > 0.01) { ctx.save(); ctx.globalAlpha = kc; ctx.strokeStyle = C_POP; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.beginPath();
    ctx.ellipse((cx0 + cx1) / 2, (cy0 + cy1) / 2, (cx1 - cx0) / 2 + 14 * (1 - kc) + 6, (cy1 - cy0) / 2 + 14 * (1 - kc) + 4, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  plate(ctx, cx1 + 18, cy0, [{ s: 'CAP', w: 700, size: 14, c: C_POP }, { s: 'shown on pages 1, 2, 11', size: 13 }, { s: 'not on page 4', size: 13, c: GREY }], { a: kc * (1 - api.span(t, T.list - 0.2, T.list + 0.1)), bar: C_POP });
  const kl = ap(t, T.list), rl = c.R(1640, 715, 1965, 1240); corners(ctx, rl, C_POP, kl);
  const [lx, ly] = c.P(1620, 620); plate(ctx, lx, ly, [{ s: 'INVENTORY LIST', w: 700, size: 14, c: C_POP }, { s: 'shown: page 2, and in his hand', size: 13 }, { s: 'on pages 1 and 4', size: 13 }], { al: 'r', a: kl, bar: C_POP });
  // no megaphone on this page: the channel's host wears the microphone, so the lamp goes to him
  const ka = ap(t, T.vast), [mx, my] = c.P(790, 742);
  if (ka > 0.01) { corners(ctx, [mx - 16, my - 16, mx + 16, my + 16], RED, ka); onAir(ctx, mx, my + 46, ka, lv);
    plate(ctx, mx, my + 76, [{ s: "the host's lapel mic", size: 13, w: 700 }, { s: 'no megaphone on page 2', size: 13, c: GREY }], { al: 'c', a: ka }); }
  plate(ctx, 14, 40, [{ s: 'RECORD D · page 2', w: 700, size: 14, c: ORANGE }, { s: "the channel's own studio frame", size: 13, c: GREY }], { a: 1 - api.span(t, T.vast - 0.3, T.vast), bar: ORANGE });
}
function shotBelieve(ctx, t, c, api) {
  const k1 = ap(t, T.believe);
  plate(ctx, 24, 410, [{ s: 'HE BELIEVES', w: 700, size: 14, c: ORANGE }, { s: "the narrator's claim about his mind", size: 13 }, { s: 'a page can show only what he says', size: 13, c: GREY }], { a: k1, bar: ORANGE });
  const k2 = ap(t, T.popcult), rb = c.R(2005, 695, 2625, 925); corners(ctx, rb, C_POP, k2);
  plate(ctx, rb[0], rb[1] - 58, [{ s: 'HIS WORDS · page 2 balloon', w: 700, size: 13, c: C_POP }, { s: 'verbatim, in his own frame', size: 13 }], { a: k2, bar: C_POP });
  const k3 = ap(t, T.simply), rr = c.R(2055, 135, 2605, 445); corners(ctx, rr, CREAM, k3);
  plate(ctx, rr[0] - 12, rr[1] + 10, [{ s: 'CHANNEL CONTEXT', w: 700, size: 13 }, { s: 'the page\'s own rating:', size: 13 }, { s: '99,980, rising', size: 13, c: GREY }], { al: 'r', a: k3 });
}
function shotDo(ctx, t, c, api) {
  const lv = api.env('NARRATOR', t), k = ap(t, T.whatever + 0.02), rb = c.R(1740, 228, 2112, 532); corners(ctx, rb, C_POP, k);
  plate(ctx, 1268, 44, [{ s: 'HIS WORDS · page 1 balloon', w: 700, size: 14, c: C_POP }, { s: '"IT\'S WHAT THE PEOPLE DO!"', size: 14 }, { s: 'narration: "whatever the people do"', size: 13, c: GREY }, { s: 'a close paraphrase', size: 13, c: GREY }], { al: 'r', a: k, bar: C_POP });
  const [mx, my] = c.P(1760, 640); onAir(ctx, mx - 30, my, 1, lv, 'AUTHENTIC');
}
// the ledger: the narrator's inventory checked, item by item, against the pages
function shotLedger(ctx, t, c, api, sh) {
  const rows = [
    [T.pigeon, '"pigeon-fancying"', '"PIGEON TIPS", page 2 ticker', 'SHOWN, as tips', CREAM],
    [T.stamp, '"stamp-collecting"', 'a "STAMP COLLE…" badge, page 3: on THE HEGEMON\'s APPROVED roll', 'SHOWN, other hands', ORANGE],
    [T.mirror, '"the Daily Mirror"', 'named on no page; nearest: "TABLOID CLIPPINGS", page 2', 'NOT SHOWN BY NAME', GREY],
  ];
  ctx.save(); ctx.fillStyle = 'rgba(6,6,8,.88)'; ctx.fillRect(0, 31, 1280, 122);
  ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = ORANGE; ctx.textBaseline = 'middle';
  ctx.fillText('SAID (narration)', 20, 48); ctx.fillText('ON THE PAGES', 214, 48); ctx.fillText('STATUS', 1050, 48);
  rows.forEach(([t0, said, shown, st, col], i) => { const k = ap(t, t0, 0.2), y = 76 + i * 27; if (k <= 0.01) return; ctx.globalAlpha = k;
    const cur = (i === 2 && t >= T.mirror) || (i === 1 && t >= T.stamp && t < T.mirror) || (i === 0 && t < T.stamp);
    if (cur) { ctx.fillStyle = 'rgba(255,107,53,.14)'; ctx.fillRect(10, y - 13, 1260, 26); }
    ctx.font = 'italic 400 16px "Merriweather"'; ctx.fillStyle = CREAM; ctx.fillText(said, 20, y);
    ctx.font = '400 14.5px "JetBrains Mono"'; ctx.fillStyle = CREAM; ctx.fillText(shown, 214, y);
    ctx.font = '700 14.5px "JetBrains Mono"'; ctx.fillStyle = col; ctx.fillText(st, 1050, y); ctx.globalAlpha = 1; });
  ctx.restore();
  if (sh.pg === 2 && t < T.stamp) corners(ctx, c.R(752, 1372, 1185, 1492), CREAM, ap(t, T.pigeon));
  if (sh.pg === 3) { corners(ctx, c.R(1985, 1385, 2235, 1545), ORANGE, ap(t, T.stamp + 0.05)); corners(ctx, c.R(1130, 955, 1720, 1185), RED, ap(t, T.stamp + 0.45));
    const [x, y] = c.P(1430, 1200); plate(ctx, x, y + 6, [{ s: "THE HEGEMON's roll: APPROVED", size: 13, w: 700, c: ORANGE }], { al: 'c', a: ap(t, T.stamp + 0.45) }); }
  if (sh.pg === 2 && t >= T.mirror - 0.1) corners(ctx, c.R(1245, 1372, 1935, 1492), GREY, ap(t, T.mirror));
}
function shotRestore(ctx, t, c, api) {
  const lv = api.env('NARRATOR', t);
  for (const [x, y, who] of megAnchors(1)) { const [sx, sy] = c.P(x, y); onAir(ctx, sx, sy, 1, lv, who); }
  plate(ctx, 14, 40, [{ s: 'RECORD A · page 1, restored whole', w: 700, size: 14, c: ORANGE }, { s: 'as first shown: both men on air at once', size: 13 }], { bar: ORANGE });
}

export function draw(ctx, t, api) {
  const sh = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  let c = null;
  if (sh.pg) { c = camAt(sh, t); drawPage(ctx, sh.pg, c); }
  sh.over(ctx, t, c, api, sh);
  if (t < T.p2 || sh.over === shotRestore) tally(ctx, t);
  topBar(ctx, t, sh, api);
}
