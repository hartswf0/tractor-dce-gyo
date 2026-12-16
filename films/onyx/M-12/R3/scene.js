// films/onyx/M-12/R3/scene.js — M-12 R3 "Five red apples" · SCION 92 Hands of Bresson — Gesture Evidence Before a Generalization
// (support: SCION 85 Jeanne Dielman — routine as a measuring instrument).
//
// A short comparative essay under the Foreman's lines. The Bishop's claim (meaning = an object) is shown on the film's own page 3.
// Then the shop routine is cut from four labelled archive excerpts of real hands (Moving Image Archive) beside the film's own page 4:
// a counter, a tray that opens, a count over beans in a palm, a note passed hand to hand. The colour chart is DRAWN (no archive
// shot was found) and says so. The bounded claim: in this routine the hand reaches a thing for "apples" (a label) and for "red"
// (a swatch), but for "five" it only repeats a step — "five" shows up as a procedure, not as something to point at.
// Resisting case, kept on screen: for "apples" and "red" the Bishop's picture does work; the claim is limited to "five".
//
// Native working objects (see RUN.md): EXCERPTS (ledger with source id, source interval, context, gesture phases),
// CLAIMS (claim -> evidence -> counterexample graph, checked in setup), beats() (the voice is the clock), drawExcerpt()
// (comparison layout with source/time label + gesture-phase bar + playhead), routineRail() (SCION 85's stable order),
// gear() (the "procedure" figure), essay sound = the synthetic voice only; archive sound is not used and every label says so.

let P3, PLATE, SLAB, P4, X = {}, B = {};
const BG = '#0f0e0d', INK = '#f4f1ea', ORANGE = '#ff6b35', MUTED = '#a39c90', OK = '#9fd67a', NO = '#ff5a4f';

// ---------- excerpt ledger: source identity, interval, context, gesture phases (clip seconds, source speed 1×) ----------
export const EXCERPTS = {
  shop: { dir: 'assets/x_shop', n: 'EX1', id: '4313fbcd', title: 'What Is Money?', year: 1947, srcIn: 358.892 + 4.6,
    context: 'a customer at a shop counter with a cash register; bills in his hand',
    phases: [[0, .8, 'approach'], [.8, 2.8, 'contact'], [2.8, 5.5, 'hold'], [5.5, 7.0, 'release']] },
  drawer: { dir: 'assets/x_drawer', n: 'EX2', id: 'dd470e66', title: 'Banks And Credits', year: 1948, srcIn: 39.506,
    context: 'a National Cash Register posting tray: a hand on the sheet, the tray shuts, the tray opens, the hand returns',
    phases: [[0, 1.25, 'contact'], [1.25, 1.6, 'release'], [1.6, 3.75, 'shut'], [3.75, 4.1, 'opens'], [4.1, 4.4, 'approach'], [4.4, 4.83, 'contact']] },
  count: { dir: 'assets/x_count', n: 'EX3', id: '904dbb6a', title: 'Science and Agriculture: The Soy Bean', short: 'The Soy Bean', year: 1952, srcIn: 33.634,
    context: 'a finger moves over beans in an open palm, out of doors; not a shop and not a count of five',
    phases: [[0, 1.0, 'contact'], [1.0, 1.9, 'contact'], [1.9, 3.17, 'contact']] },
  handover: { dir: 'assets/x_handover', n: 'EX4', id: 'c33d39ad', title: 'What Is Money?', year: 1947, srcIn: 189.256,
    context: 'a note is unfolded and passed from one hand to another beside a car',
    phases: [[0, 1.35, 'approach'], [1.35, 2.5, 'contact'], [2.5, 3.0, 'release'], [3.0, 4.17, 'hold (empty)']] },
};
// ---------- claim graph: claim -> evidence (excerpt + interval) -> counterexample ----------
export const CLAIMS = [
  { id: 'C1', text: '"five" is settled by a repeated step of the hand, not by a thing it reaches',
    evidence: [['count', 0, 3.17], ['handover', 1.35, 3.0]], counter: ['K1'] },
  { id: 'K1', text: 'RESISTING CASE: for "apples" and "red" the hand does reach a thing (a label, a swatch)',
    evidence: [['drawer', 3.75, 4.83]], drawn: ['colour chart (drawn demonstration)'], limits: 'C1' },
];

// ---------- the clock: sentence beats from pauses in the voice envelope ----------
const PIECES = {
  10: ["But surely, inside the assistant's mind,", 'the image of the slab arose?', 'He understood the meaning', '—which is the object—', 'and thus he acted'],
  11: ['You are obsessed with the furniture of the mind'],
  12: ['Let us try an experiment.', 'Send a man to the shop.', 'Give him a slip of paper marked "five red apples".', 'The shopkeeper opens the drawer marked "apples".',
    'He looks at a colour chart for "red".', 'He recites the numbers one to five.', 'He hands over the fruit.', 'Where, pray tell, is the meaning of the word "five" in that drawer?',
    'Can he point to the "five"?', 'No.', '"Five" is not an object.', 'It is a procedure.', 'It is a gear in the machine of counting.',
    'If you look for the meaning of "five" as if it were a "slab", you are looking for a ghost'],
};
function beats(api) {                       // -> {lineIndex: [{text, t0, t1}]}
  const out = {};
  for (const l of api.seg.lines) {
    const ps = PIECES[l.i] || [l.text], e = api.seg.env[l.speaker], fps = api.fps, gaps = [];
    let run = null;
    for (let f = Math.ceil(l.t0 * fps); f <= Math.floor(l.t1 * fps); f++) {
      const quiet = (e[f] ?? 0) < .06;
      if (quiet && run === null) run = f; if (!quiet && run !== null) { if (f - run >= 4) gaps.push([run / fps, f / fps]); run = null; }
    }
    let segs;
    if (gaps.length === ps.length - 1) { segs = ps.map((p, k) => ({ text: p, t0: k ? gaps[k - 1][1] : l.t0, t1: k < gaps.length ? gaps[k][0] : l.t1 })); }
    else { const tot = ps.reduce((a, p) => a + p.length, 0); let t = l.t0; segs = ps.map(p => { const d = (l.t1 - l.t0) * p.length / tot, o = { text: p, t0: t, t1: t + d }; t += d; return o; }); }
    out[l.i] = segs;
  }
  return out;
}
let BT;
const piece = (li, k) => BT[li][k];
function cue(li, k, word, end = false) {    // time a word in a piece starts (or ends), by character position
  const p = piece(li, k), i = p.text.indexOf(word); const c = i < 0 ? 0 : i + (end ? word.length : 0);
  return p.t0 + (p.t1 - p.t0) * c / p.text.length;
}

export async function setup(api) {
  P3 = await api.img('/media/ch12_THE-BISHOP-vs-THE-FOREMAN/3.png');
  PLATE = await api.img('assets/p3_plate.jpg');
  SLAB = await api.img('assets/slab.png');
  P4 = await api.img('/media/ch12_THE-BISHOP-vs-THE-FOREMAN/4.png');
  for (const k in EXCERPTS) X[k] = await api.clip(EXCERPTS[k].dir);
  BT = beats(api);
  // structural check: every claim marker points at a real excerpt and an interval inside it
  for (const c of CLAIMS) for (const [k, a, b] of c.evidence) {
    if (!X[k]) throw new Error(`claim ${c.id}: no excerpt ${k}`);
    const len = X[k].count / X[k].fps; if (!(a >= 0 && b <= len + .01 && a < b)) throw new Error(`claim ${c.id}: interval ${a}-${b} outside ${k} (${len}s)`);
  }
  // cue table (seconds), all derived from the voice
  const L = 12;
  B = {
    mind: cue(10, 0, 'mind'), arose0: piece(10, 1).t0, arose: cue(10, 1, 'arose'), meaning: cue(10, 2, 'meaning'), object: cue(10, 3, 'object'),
    acted: cue(10, 4, 'acted'), bEnd: piece(10, 4).t1,
    fore0: piece(11, 0).t0, furniture: cue(11, 0, 'furniture'), foreEnd: piece(11, 0).t1,
    exp: piece(L, 0).t0, shop0: piece(L, 1).t0, shopW: cue(L, 1, 'shop'), slip: cue(L, 2, 'slip'),
    five1: cue(L, 2, 'five'), red1: cue(L, 2, 'red'), apples1: cue(L, 2, 'apples'),
    drawer0: piece(L, 3).t0, opens: cue(L, 3, 'opens'), apples2: cue(L, 3, 'apples'),
    chart0: piece(L, 4).t0, chart: cue(L, 4, 'chart'), red2: cue(L, 4, 'red'),
    count0: piece(L, 5).t0, one: cue(L, 5, 'one'), fiveC: cue(L, 5, 'five', true), hand0: piece(L, 6).t0, fruit: cue(L, 6, 'fruit'),
    where0: piece(L, 7).t0, fiveW: cue(L, 7, 'five'), thatDrawer: cue(L, 7, 'drawer'),
    point0: piece(L, 8).t0, point: cue(L, 8, 'point'), no: piece(L, 9).t0,
    notObj0: piece(L, 10).t0, object: cue(L, 10, 'object'), proc0: piece(L, 11).t0, proc: cue(L, 11, 'procedure'),
    gear0: piece(L, 12).t0, gear: cue(L, 12, 'gear'), counting: cue(L, 12, 'counting'),
    ghost0: piece(L, 13).t0, five3: cue(L, 13, 'five'), slabW: cue(L, 13, 'slab'), ghost: cue(L, 13, 'ghost'), end: piece(L, 13).t1,
  };
}

// ---------- helpers ----------
const tc = s => { const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r.toFixed(1).padStart(4, '0')}`; };
function pageView(ctx, im, api, cx, cy, s, box = [0, 0, 1280, 720], k = 1) {   // page px (2881 wide) -> box, centred on (cx, cy), s = screen px per page px
  const [bx, by, bw, bh] = box, sw = bw / s, sh = bh / s;
  let sx = api.clamp(cx - sw / 2, 0, 2881 - sw), sy = api.clamp(cy - sh / 2, 0, 1621 - sh);
  ctx.drawImage(im, sx * k, sy * k, sw * k, sh * k, bx, by, bw, bh);
  return { sx, sy, s, map: (px, py) => [bx + (px - sx) * s, by + (py - sy) * s] };
}
function label(ctx, api, str, x, y, o = {}) {
  ctx.save(); ctx.font = `${o.weight || 700} ${o.size || 13}px "${o.font || 'JetBrains Mono'}"`; const w = ctx.measureText(str).width, h = (o.size || 13) + 10;
  ctx.globalAlpha *= o.alpha ?? 1; const X0 = o.align === 'right' ? x - w - 16 : o.align === 'center' ? x - w / 2 - 8 : x;
  ctx.fillStyle = o.bg || 'rgba(10,10,10,.82)'; ctx.beginPath(); ctx.roundRect(X0, y - h + 5, w + 16, h, 4); ctx.fill();
  if (o.bar) { ctx.fillStyle = o.bar; ctx.fillRect(X0, y - h + 5, 3, h); }
  ctx.fillStyle = o.color || INK; ctx.textBaseline = 'alphabetic'; ctx.fillText(str, X0 + 8, y); ctx.restore(); return w + 16;
}
function card(ctx, api, x, y, w, lines, o = {}) {           // a claim marker: small boxed note with a coloured edge
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; const size = o.size || 17, lh = size * 1.3;
  ctx.font = `${o.weight || 400} ${size}px "Inter"`; const wrapped = lines.flatMap((l, i) => api.wrap(ctx, l, w - 28).map(s => [s, i]));
  const head = o.head ? 22 : 0, h = wrapped.length * lh + 20 + head;
  ctx.fillStyle = 'rgba(14,13,12,.9)'; ctx.strokeStyle = o.edge || ORANGE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = o.edge || ORANGE; ctx.fillRect(x, y, 4, h);
  if (o.head) { ctx.font = '700 12px "JetBrains Mono"'; ctx.fillText(o.head, x + 14, y + 19); }
  ctx.font = `${o.weight || 400} ${size}px "Inter"`;
  wrapped.forEach(([s, i], j) => { ctx.fillStyle = (o.colors && o.colors[i]) || INK; ctx.fillText(s, x + 14, y + head + 10 + size + j * lh); });
  ctx.restore(); return h;
}
const PHASE_COL = { approach: '#6fc3ff', contact: ORANGE, hold: '#ffd166', release: '#9fd67a', shut: '#6b6b6b', opens: '#e58bff', 'hold (empty)': '#c9b37a', refusal: NO };
function drawExcerpt(ctx, api, key, clipT, box, o = {}) {     // comparison layout: a labelled excerpt panel with its gesture-phase bar and playhead
  const E = EXCERPTS[key], c = X[key], len = c.count / c.fps, held = clipT > len - 1 / c.fps || clipT < 0;
  const ct = api.clamp(clipT, 0, len - 1 / c.fps); const [x, y, w, h] = box;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  api.cover(ctx, c.at(ct, false), x, y, w, h, { zoom: o.zoom || 1, cx: o.cx, cy: o.cy });
  if (o.dim) { ctx.fillStyle = `rgba(0,0,0,${o.dim})`; ctx.fillRect(x, y, w, h); }
  ctx.restore();
  ctx.strokeStyle = o.edge || 'rgba(244,241,234,.55)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - .5, y - .5, w + 1, h + 1);
  // source tag (top-left inside the frame)
  label(ctx, api, `${E.n} · ARCHIVE · ${E.short || E.title} (${E.year})`, x + 8, y + 24, { size: 12, bar: ORANGE });
  if (o.tag) label(ctx, api, o.tag, x + w - 8, y + 24, { size: 12, align: 'right', color: '#111', bg: '#ffd166' });
  if (held) label(ctx, api, clipT < 0 ? 'FIRST FRAME HELD' : 'LAST FRAME HELD', x + w - 8, y + h - 10, { size: 11, align: 'right', color: '#111', bg: '#c9c2b8' });
  // phase bar + playhead under the frame
  if (!o.noBar) {
    const py = y + h + 8, ph = 7;
    for (const [a, b, name] of E.phases) { ctx.fillStyle = PHASE_COL[name] || '#888'; ctx.fillRect(x + w * a / len, py, Math.max(1, w * (b - a) / len - 1), ph); }
    const px = x + w * ct / len; ctx.fillStyle = INK; ctx.fillRect(px - 1, py - 3, 2, ph + 6);
    const cur = E.phases.find(([a, b]) => ct >= a && ct < b);
    ctx.font = '400 11px "JetBrains Mono"'; ctx.fillStyle = MUTED; ctx.textBaseline = 'top';
    ctx.fillText(`MIA ${E.id} · src ${tc(E.srcIn + ct)} · 1× · archive sound not used`, x, py + ph + 4);
    if (cur) { ctx.textAlign = 'right'; ctx.fillStyle = PHASE_COL[cur[2]] || INK; ctx.font = '700 11px "JetBrains Mono"'; ctx.fillText(cur[2].toUpperCase(), x + w, py + ph + 4); }
  }
  ctx.restore();
}
function pageCrop(ctx, api, im, cx, cy, s, box, cap, o = {}) {   // the film's own page, as the drawn side of a comparison
  const [x, y, w, h] = box; ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  ctx.fillStyle = '#000'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); const v = pageView(ctx, im, api, cx, cy, s, box); if (o.over) o.over(v); ctx.restore();
  ctx.strokeStyle = 'rgba(244,241,234,.55)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - .5, y - .5, w + 1, h + 1);
  label(ctx, api, cap || 'FILM PAGE 4 · drawn', x + 8, y + 24, { size: 12, bar: '#c9c2b8' });
  ctx.restore(); return v;
}
function ring(ctx, x, y, r, col, a = 1, dash) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 3; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
function gear(ctx, x, y, r, teeth, rot, col, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  const st = Math.PI * 2 / teeth, ro = r + Math.max(12, r * .16);
  for (let i = 0; i < teeth; i++) { const a = i * st, pts = [[a - st * .5, r], [a - st * .22, r], [a - st * .14, ro], [a + st * .14, ro], [a + st * .22, r]];
    pts.forEach(([b, rr], j) => { const x = Math.cos(b) * rr, y = Math.sin(b) * rr; if (i === 0 && j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); }
  ctx.closePath(); ctx.fillStyle = o.fill || 'rgba(255,107,53,.14)'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
  if (o.nums) { ctx.font = '700 22px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < teeth; i++) { const a = i / teeth * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(a) * (r - 22), Math.sin(a) * (r - 22)); ctx.rotate(-rot); ctx.fillStyle = i < o.lit ? ORANGE : 'rgba(244,241,234,.45)'; ctx.fillText(String(i + 1), 0, 0); ctx.restore(); } }
  if (o.hub) { ctx.beginPath(); ctx.arc(0, 0, o.hub, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}
// SCION 85: the routine as a stable order — the rail lights the step being spoken; "five" has no thing in its slot
const STEPS = [['SLIP', 'paper'], ['DRAWER', '"apples"'], ['CHART', '"red"'], ['COUNT', '"five"'], ['HAND OVER', 'fruit']];
function routineRail(ctx, api, t, alpha) {
  if (alpha <= 0) return; const x0 = 230, w = 820 / 5, y = 14;
  const on = t < B.drawer0 ? 0 : t < B.chart0 ? 1 : t < B.count0 ? 2 : t < B.hand0 ? 3 : t < B.where0 ? 4 : t < B.notObj0 ? 3 : -1;
  ctx.save(); ctx.globalAlpha *= alpha;
  STEPS.forEach(([a, b], i) => {
    const x = x0 + i * w, act = i === on;
    ctx.fillStyle = act ? 'rgba(255,107,53,.92)' : 'rgba(20,19,18,.86)'; ctx.beginPath(); ctx.roundRect(x + 3, y, w - 6, 40, 5); ctx.fill();
    ctx.strokeStyle = act ? ORANGE : 'rgba(244,241,234,.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = act ? '#111' : INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(`${i + 1} ${a}`, x + 12, y + 14);
    ctx.font = '400 12px "Inter"'; ctx.fillStyle = act ? '#111' : MUTED; ctx.fillText(b, x + 12, y + 30);
    // a thing the hand reaches? ✓ for drawer and chart once shown; "—" for count once shown
    const shown = [0, B.opens + .4, B.red2 + .2, B.fiveC + .3, B.fruit + .2][i];
    if (i >= 1 && i <= 3 && t > shown) { ctx.font = '700 15px "Inter"'; ctx.textAlign = 'right'; ctx.fillStyle = i === 3 ? NO : (act ? '#111' : OK); ctx.fillText(i === 3 ? 'no thing' : 'thing ✓', x + w - 12, y + 21); }
    if (i < 4) { ctx.fillStyle = 'rgba(244,241,234,.35)'; ctx.beginPath(); ctx.moveTo(x + w - 2, y + 15); ctx.lineTo(x + w + 4, y + 20); ctx.lineTo(x + w - 2, y + 25); ctx.fill(); }
  });
  ctx.restore();
}
function slip(ctx, api, t, x, y, sc) {       // the slip: drawn here, in the page's ink; each word gets its procedure tag as it is spoken
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.04); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.fillStyle = '#f3ead6'; ctx.fillRect(-170, -110, 340, 220); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3; ctx.strokeRect(-170, -110, 340, 220);
  ctx.fillStyle = '#c9b796'; for (let i = 0; i < 5; i++) ctx.fillRect(-150, -60 + i * 36, 300, 1.5);
  const words = [['five', B.five1, 0, ORANGE], ['red', B.red1, 0, '#d8342c'], ['apples', B.apples1, 0, '#6a8f2e']];
  ctx.font = 'italic 700 42px "Merriweather"'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  { const gap = 22, ws = words.map(w => ctx.measureText(w[0]).width), tot = ws.reduce((a, b) => a + b, 0) + gap * 2; let x = -tot / 2; words.forEach((w, i) => { w[2] = x + ws[i] / 2; x += ws[i] + gap; }); }
  for (const [w, tw, wx, col] of words) {
    const k = api.span(t, tw - .15, tw + .25, api.ease.out); ctx.fillStyle = '#2a1d10'; ctx.fillText(w, wx, 12);
    if (k > 0) { ctx.fillStyle = col; ctx.fillRect(wx - ctx.measureText(w).width / 2, 22, ctx.measureText(w).width * k, 5); }
  }
  ctx.font = '700 13px "JetBrains Mono"'; ctx.fillStyle = '#6b5a43'; ctx.textAlign = 'left'; ctx.fillText('DRAWN · the slip of paper', -150, -78);
  ctx.restore();
}
function chartDemo(ctx, api, t, box) {       // DRAWN DEMONSTRATION: no archive colour chart was found
  const [x, y, w, h] = box; ctx.save();
  ctx.fillStyle = '#efe6d2'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  const cols = ['#e9c64a', '#e58a2e', '#d8342c', '#8e2a52', '#3f6db3', '#4f9a4a'], names = ['yellow', 'orange', 'red', 'plum', 'blue', 'green'];
  const sw = (w - 60) / 6, sy = y + 90, sh = 150;
  cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + 30 + i * sw + 4, sy, sw - 8, sh); ctx.strokeStyle = '#2a1d10'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 30 + i * sw + 4, sy, sw - 8, sh);
    ctx.font = '400 14px "Inter"'; ctx.fillStyle = '#2a1d10'; ctx.textAlign = 'center'; ctx.fillText(names[i], x + 30 + (i + .5) * sw, sy + sh + 22); });
  ctx.font = '700 22px "Merriweather"'; ctx.fillStyle = '#2a1d10'; ctx.textAlign = 'right'; ctx.fillText('COLOUR CHART', x + w - 30, y + h - 60);
  // the apple is carried along the chart and stops at the swatch that matches, landing on the word "red"
  const pos = api.key(t, [[B.chart0, 0], [B.chart, .6], [B.red2 + .1, 2]], api.ease.inOut);
  const ax = x + 30 + (pos + .5) * sw, ay = sy - 34 + 6 * Math.sin(t * 7) * (1 - api.span(t, B.red2 - .2, B.red2 + .2));
  if (t > B.red2) { ctx.strokeStyle = OK; ctx.lineWidth = 5; ctx.strokeRect(x + 30 + 2 * sw, sy - 4, sw, sh + 8); }
  ctx.fillStyle = '#d8342c'; ctx.strokeStyle = '#2a1d10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ax, ay, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, ay - 22); ctx.lineTo(ax + 4, ay - 36); ctx.stroke(); ctx.fillStyle = '#4f9a4a'; ctx.beginPath(); ctx.ellipse(ax + 13, ay - 31, 10, 5, -.4, 0, Math.PI * 2); ctx.fill();
  label(ctx, api, 'DRAWN DEMONSTRATION · not archive · no colour-chart shot found', x + 8, y + h - 10, { size: 11, color: '#111', bg: '#c9c2b8' });
  ctx.restore();
}

// ---------- sections ----------
function museum(ctx, t, api) {               // the Bishop's claim on page 3, 0 → the Foreman's first line
  const k = PLATE.width / 2881;
  // camera keys [cx, s]; cy keeps the top of the page (and the lifted slab) in frame
  const cs = api.key(t, [[0, [820, .60]], [B.mind, [1500, .58]], [B.arose0 + .2, [1450, .55]], [B.meaning, [1400, .52]],
    [B.acted - .3, [1600, .56]], [B.fore0 - .1, [1600, .56]], [B.fore0 + .55, [2300, .56]], [B.furniture - .2, [2300, .56]], [B.furniture + .5, [1440, .4443]]]);
  const cam = [cs[0], 360 / cs[1] + 12, cs[1]];
  const v = pageView(ctx, PLATE, api, cam[0], cam[1], cam[2], [0, 0, 1280, 720], k);
  // the slab rises on "arose", glows with the meaning, sinks and greys on "furniture"
  const rise = 70 * api.span(t, B.arose0, B.arose + .4, api.ease.out) - 70 * api.span(t, B.furniture, B.foreEnd, api.ease.in);
  const glow = .5 + .5 * Math.sin(t * 5);
  const [sx, sy] = v.map(1119, 176 - rise);
  ctx.save(); if (t < B.foreEnd) { ctx.shadowColor = `rgba(255,214,120,${.55 + .35 * glow * api.span(t, B.arose0, B.arose)})`; ctx.shadowBlur = 50 * v.s; }
  ctx.drawImage(SLAB, sx, sy, SLAB.width * v.s, SLAB.height * v.s); ctx.restore();
  const grey = api.span(t, B.furniture, B.foreEnd);
  if (grey > 0) { ctx.save(); ctx.globalAlpha = .55 * grey; ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#888'; ctx.fillRect(sx, sy, SLAB.width * v.s, SLAB.height * v.s); ctx.restore(); }
  // claim markers for the Bishop's account (they are his claims, marked as such)
  const eye = v.map(1820, 1150), slabC = v.map(1545, 430 - rise);
  const a1 = api.span(t, B.arose0, B.arose0 + .5) * (1 - api.span(t, B.fore0, B.fore0 + .4));
  if (a1 > 0) {
    ctx.save(); ctx.globalAlpha = a1; ctx.strokeStyle = api.colour('THE BISHOP'); ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 40;
    ctx.beginPath(); ctx.moveTo(eye[0], eye[1]); ctx.quadraticCurveTo(eye[0] + 120, (eye[1] + slabC[1]) / 2, slabC[0], slabC[1] + 80); ctx.stroke(); ctx.restore();
    label(ctx, api, 'THE BISHOP: an image arises in the mind', Math.min(eye[0] + 40, 860), Math.min(eye[1] - 10, 560), { alpha: a1, bar: api.colour('THE BISHOP') });
  }
  const a2 = api.span(t, B.meaning - .2, B.meaning + .3) * (1 - api.span(t, B.fore0, B.fore0 + .4));
  if (a2 > 0) {
    const pulse = 1 + .08 * api.pulse(t, B.object - .1, B.object + .4, .15);
    ctx.save(); ctx.globalAlpha = a2; ctx.translate(slabC[0], slabC[1] + 330 * v.s); ctx.scale(pulse, pulse);
    label(ctx, api, 'MEANING = THE OBJECT ?', 0, 0, { size: 22, align: 'center', color: '#111', bg: api.colour('THE BISHOP') }); ctx.restore();
    if (t > B.acted - .2) {
      const b = api.span(t, B.acted - .2, B.acted + .4), hand = v.map(1700, 1080);
      ctx.save(); ctx.globalAlpha = a2; ctx.strokeStyle = api.colour('THE BISHOP'); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(slabC[0], slabC[1] + 90); ctx.lineTo(api.lerp(slabC[0], hand[0], b), api.lerp(slabC[1] + 90, hand[1] - 70, b)); ctx.stroke(); ctx.restore();
      if (b > .9) label(ctx, api, '→ and so he acts', hand[0] - 300, hand[1] + 10, { size: 15, alpha: a2, color: '#111', bg: api.colour('THE BISHOP') });
    }
  }
  // "furniture of the mind": the plaques are rung one after another
  const plaques = [[230, 120], [255, 440], [140, 740], [700, 310], [1310, 855], [1810, 830], [1520, 1010], [1170, 870], [1930, 640], [2130, 665], [1450, 1220], [1350, 1200]];
  plaques.forEach(([px, py], i) => {
    const a = api.span(t, B.furniture - .25 + i * .07, B.furniture + i * .07) * (1 - api.span(t, B.foreEnd + .1, B.exp));
    if (a > 0) { const [qx, qy] = v.map(px, py); ring(ctx, qx, qy, 24 + 16 * (1 - a), api.colour('THE FOREMAN'), a); }
  });
  const fa = api.span(t, B.furniture, B.furniture + .3) * (1 - api.span(t, B.foreEnd + .1, B.exp));
  if (fa > 0) label(ctx, api, 'THE FOREMAN: furniture of the mind', 40, 70, { size: 16, alpha: fa, bar: api.colour('THE FOREMAN') });
  label(ctx, api, 'FILM PAGE 3 · drawn · the slab cut out and lifted', 1240, 34, { size: 11, align: 'right', alpha: .9 });
}
function shopIntro(ctx, t, api) {           // "Let us try an experiment" — page 4 wide, the routine about to be tested
  const z = api.span(t, B.exp, B.shop0, api.ease.inOut);
  pageView(ctx, P4, api, api.lerp(1440, 520, z * .5), api.lerp(810, 880, z * .5), api.lerp(.4443, .56, z));
  const a = api.span(t, B.exp, B.exp + .3);
  label(ctx, api, 'EXPERIMENT · the shop routine, cut from real hands', 640, 560, { size: 18, align: 'center', alpha: a, color: '#111', bg: ORANGE });
}
function shop(ctx, t, api) {                // EX1: the shop counter, with lead-in context
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  drawExcerpt(ctx, api, 'shop', t - B.shop0 + .6, [300, 74, 680, 456], { tag: 'who is present: a customer, a register' });
  card(ctx, api, 30, 120, 250, ['"Send a man to the shop."', 'A real counter, a real register: the first excerpt sets the place.'], { head: 'CONTEXT', edge: '#c9c2b8', size: 15, colors: [INK, MUTED] });
}
function slipScene(ctx, t, api) {
  const z = api.span(t, B.slip - .5, B.slip + .6, api.ease.inOut);
  pageView(ctx, P4, api, api.lerp(520, 440, z), api.lerp(880, 900, z), api.lerp(.56, .9, z));
  ctx.fillStyle = 'rgba(10,10,10,.35)'; ctx.fillRect(0, 0, 1280, 720);
  slip(ctx, api, t, 900, 330, .95 + .05 * api.span(t, B.slip, B.five1));
  label(ctx, api, 'FILM PAGE 4 · drawn', 20, 590, { size: 11 });
}
function drawerScene(ctx, t, api) {         // EX2 beside the page: a hand reaches a labelled place
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  const open = 3.83, clipT = t - (B.opens + .35) + open;   // the tray opens just after the word "opens"
  drawExcerpt(ctx, api, 'drawer', clipT, [40, 92, 580, 435], { tag: 'a tray, not an apple drawer' });
  const z = api.span(t, B.drawer0, B.apples2, api.ease.inOut);
  pageCrop(ctx, api, P4, api.lerp(1350, 1290, z), api.lerp(900, 820, z), api.lerp(.75, 1.0, z), [660, 92, 580, 435], 'FILM PAGE 4 · drawn', { over: v => {
    const a = api.span(t, B.apples2 - .1, B.apples2 + .3); if (a > 0) { const [x, y] = v.map(1290, 810); ring(ctx, x, y, 110 - 20 * a, OK, a); }
  } });
  const a = api.span(t, B.apples2, B.apples2 + .3);
  if (a > 0) card(ctx, api, 660, 470, 580, ['"apples": the hand goes to a place with a label. Here the Bishop\'s picture works.'], { head: 'RESISTING CASE · K1', edge: OK, alpha: a, size: 16 });
}
function chartScene(ctx, t, api) {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  chartDemo(ctx, api, t, [40, 92, 580, 435]);
  const z = api.span(t, B.chart0, B.red2, api.ease.inOut);
  pageCrop(ctx, api, P4, api.lerp(1320, 1330, z), api.lerp(1000, 1060, z), api.lerp(.8, 1.05, z), [660, 92, 580, 435], 'FILM PAGE 4 · drawn', { over: v => {
    const a = api.span(t, B.red2 - .1, B.red2 + .3); if (a > 0) { const [x, y] = v.map(1330, 1050); ring(ctx, x, y, 120 - 20 * a, OK, a); }
  } });
  const a = api.span(t, B.red2, B.red2 + .3);
  if (a > 0) card(ctx, api, 660, 470, 580, ['"red": the hand holds up a sample beside the fruit. A thing again.'], { head: 'RESISTING CASE · K1', edge: OK, alpha: a, size: 16 });
}
function countTimes() { const a = B.one - .05, b = B.fiveC + .05; return [0, 1, 2, 3, 4].map(i => api_lerp(a, b, i / 4)); }
const api_lerp = (a, b, x) => a + (b - a) * x;
function countScene(ctx, t, api, replay) {   // EX3: the finger over the beans; "one to five" ticks land on the words
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  const t0 = replay ? B.point0 - .3 : B.count0;
  drawExcerpt(ctx, api, 'count', t - t0, [40, 74, 640, 480], { tag: replay ? 'REPLAY · same interval · 1×' : 'a finger over beans in a palm' });
  const ticks = replay ? [0, 1, 2, 3, 4].map(i => B.point0 + .1 + i * .32) : countTimes();
  ticks.forEach((tt, i) => {
    const a = api.span(t, tt - .06, tt + .12, api.ease.out); if (a <= 0) return;
    const x = 740 + i * 100, y = 210; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); const s = 1 + .35 * (1 - a); ctx.scale(s, s);
    ctx.font = '700 72px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = i === 4 ? ORANGE : INK; ctx.fillText(String(i + 1), 0, 0); ctx.restore();
  });
  if (!replay) {
    const a = api.span(t, B.one, B.one + .3);
    if (a > 0) card(ctx, api, 720, 270, 520, ['"five": no drawer, no swatch. The hand repeats one step; the number is where the repeating stops.'], { head: 'CLAIM · C1 ← EX3 0:00–0:03', alpha: a, size: 17 });
  } else {
    // the empty slot: where would the hand point?
    const a = api.span(t, B.point - .1, B.point + .3), r = 64;
    if (a > 0) { ring(ctx, 990, 360, r, INK, a, [8, 8]); label(ctx, api, 'the "five" to point at', 990, 460, { align: 'center', alpha: a, size: 14 }); }
    const n = api.span(t, B.no - .05, B.no + .2, api.ease.back);
    if (n > 0) { ctx.save(); ctx.translate(990, 360); ctx.rotate(-.12); ctx.scale(n, n); ctx.font = '900 64px "Inter"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.strokeText('NO', 0, 0); ctx.fillStyle = NO; ctx.fillText('NO', 0, 0); ctx.restore(); }
    // similar hand, different consequence: a still of the hand on the tray, as a reminder (marked still)
    const c = api.span(t, B.point0, B.point0 + .4);
    if (c > 0) {
      ctx.save(); ctx.globalAlpha = c; api.cover(ctx, X.drawer.images[54], 740, 488, 140, 92); ctx.strokeStyle = OK; ctx.lineWidth = 2; ctx.strokeRect(740, 488, 140, 92); ctx.restore();
      label(ctx, api, 'EX2 still · hand → label: "apples" ✓', 892, 512, { size: 12, alpha: c, color: OK });
      label(ctx, api, 'EX3 · finger → bean, bean, bean: "five" ✗', 892, 545, { size: 12, alpha: c, color: NO });
    }
  }
}
function handScene(ctx, t, api) {           // EX4: the handing over, with a restrained duration marker for the held contact
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  const clipT = t - B.fruit + 1.45 - .1;      // two hands meet on the word "fruit"
  drawExcerpt(ctx, api, 'handover', clipT, [300, 74, 680, 456], { tag: 'a note, not fruit: the last step of the routine' });
  card(ctx, api, 30, 120, 252, ['"five": no drawer, no swatch.', 'The hand repeats one step; the number is where the repeating stops.'], { head: 'CLAIM · C1 ← EX3, EX4', size: 15, colors: [INK, MUTED] });
  card(ctx, api, 1000, 120, 252, ['Release: the note leaves one hand for another.', 'Nothing in it is "five".'], { head: 'EX4 · phases', edge: '#c9c2b8', size: 15, colors: [INK, MUTED], alpha: api.span(t, B.fruit, B.fruit + .3) });
  // duration of the held contact (1.35–2.5 s in clip time) drawn as it happens
  const c0 = 1.35, c1 = 2.5, d = api.clamp(clipT - c0, 0, c1 - c0);
  if (clipT > c0) { ctx.fillStyle = ORANGE; ctx.fillRect(300, 548, 680 * d / (4.17), 4); label(ctx, api, `contact held ${d.toFixed(1)} s`, 990, 556, { size: 12, color: ORANGE }); }
}
function whereScene(ctx, t, api) {          // "Where … is the meaning of 'five' in that drawer?" — the drawers on page 4
  const z = api.span(t, B.where0, B.thatDrawer, api.ease.inOut);
  const v = pageView(ctx, P4, api, api.lerp(1420, 1350, z), api.lerp(900, 1110, z), api.lerp(.62, 1.0, z));
  const a = api.span(t, B.fiveW - .1, B.fiveW + .3);
  if (a > 0) {                                // a search frame sweeps the drawers and settles on NUMBERS
    const sy = api.key(t, [[B.fiveW, 820], [B.thatDrawer - .3, 1050], [B.thatDrawer + .2, 1270]]);
    const [x0, y0] = v.map(1060, sy - 110), [x1, y1] = v.map(1640, sy + 110);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = ORANGE; ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 60; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.restore();
    label(ctx, api, 'looking for "five"…', x0 + 6, y0 - 10, { size: 15, alpha: a, color: '#111', bg: ORANGE });
  }
  label(ctx, api, 'FILM PAGE 4 · drawn', 20, 590, { size: 11 });
}
function procScene(ctx, t, api) {           // "not an object … a procedure … a gear in the machine of counting"
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  const steps = api.clamp(Math.floor((t - B.proc0 + .15) / .3), 0, 5), sub = api.clamp((t - B.proc0 + .15) / .3 - Math.floor((t - B.proc0 + .15) / .3), 0, 1);
  const turn = (t < B.proc0 ? 0 : (Math.min(steps, 5) - 1 + api.ease.out(sub)) * (Math.PI * 2 / 5)) + (t > B.gear ? (t - B.gear) * 1.4 : 0);
  const gx = 360, gy = 300, r = 170;
  // the count clip runs in the gear's hub (EX3, 1×, looping is marked)
  ctx.save(); ctx.beginPath(); ctx.arc(gx, gy, r - 50, 0, Math.PI * 2); ctx.clip(); api.cover(ctx, X.count.at((t - B.notObj0) % 3.1, false), gx - r + 50, gy - r + 50, 2 * r - 100, 2 * r - 100); ctx.restore();
  gear(ctx, gx, gy, r, 5, turn - Math.PI / 2, ORANGE, { nums: true, lit: t < B.proc0 ? 0 : Math.max(steps, t > B.proc ? 5 : 0), hub: r - 50, fill: 'rgba(255,107,53,.10)' });
  label(ctx, api, 'EX3 in the hub · 1× · looped (marked)', gx, gy + r + 44, { size: 11, align: 'center' });
  // "not an object": the empty slot, crossed
  const a = api.span(t, B.notObj0, B.object);
  if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = MUTED; ctx.setLineDash([8, 8]); ctx.lineWidth = 2.5; ctx.strokeRect(720, 90, 200, 140); ctx.setLineDash([]);
    const x = api.span(t, B.object, B.object + .3); ctx.strokeStyle = NO; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(730, 100); ctx.lineTo(730 + 180 * x, 100 + 120 * x); ctx.moveTo(910, 100); ctx.lineTo(910 - 180 * x, 100 + 120 * x); ctx.stroke(); ctx.restore();
    label(ctx, api, 'an OBJECT called "five"', 820, 260, { align: 'center', size: 14, alpha: a }); }
  const p = api.span(t, B.proc - .1, B.proc + .3);
  if (p > 0) label(ctx, api, 'a PROCEDURE: 1 → 2 → 3 → 4 → 5, then stop', 820, 330, { size: 16, alpha: p, color: '#111', bg: ORANGE, align: 'center' });
  // "a gear in the machine": the routine's other steps mesh with the counting gear
  const g = api.span(t, B.gear - .2, B.gear + .4, api.ease.out);
  if (g > 0) {
    const small = [[590, 470, 'DRAWER', OK], [770, 430, 'CHART', OK], [950, 470, 'HAND OVER', '#c9c2b8']];
    small.forEach(([x, y, n, c], i) => { const gg = api.span(t, B.gear - .2 + i * .15, B.gear + .3 + i * .15, api.ease.out); if (gg <= 0) return;
      ctx.save(); ctx.globalAlpha = gg; gear(ctx, x, y, 52, 8, -turn * 2.6 * (i % 2 ? -1 : 1), c, { fill: 'rgba(244,241,234,.06)' }); ctx.restore();
      label(ctx, api, n, x, y + 6, { size: 12, align: 'center', alpha: gg }); });
    label(ctx, api, 'the machine of counting', 770, 560, { size: 14, alpha: g, align: 'center', color: ORANGE });
  }
  // the limit, from the resisting case
  const l = api.span(t, B.counting, B.counting + .4);
  if (l > 0) card(ctx, api, 965, 90, 290, ['"apples" and "red" were settled at a thing (EX2, drawn chart).', 'Only "five" had none. The claim is about "five", not every word.'], { head: 'LIMIT · K1 limits C1', edge: OK, alpha: l, size: 15, colors: [INK, INK] });
}
function ghostScene(ctx, t, api) {          // "…as if it were a slab, you are looking for a ghost" — then the whole page again
  const out = api.span(t, B.ghost + .15, B.end + .55, api.ease.inOut);
  const z = api.span(t, B.ghost0, B.slabW, api.ease.inOut);
  const cx = api.lerp(api.lerp(2250, 2380, z), 1440, out), cy = api.lerp(api.lerp(900, 950, z), 810, out), s = api.lerp(api.lerp(.78, .86, z), .4443, out);
  const v = pageView(ctx, P4, api, cx, cy, s);
  // the slab is lowered toward the empty drawer on "slab", and goes to smoke on "ghost"
  const inA = api.span(t, B.slabW - .25, B.slabW + .2), gone = api.span(t, B.ghost - .3, B.ghost + .5);
  if (inA > 0 && gone < 1) {
    const [x, y] = v.map(2500 - 0, 980 - 260 * gone), w = 300 * v.s, h = w * SLAB.height / SLAB.width;
    ctx.save(); ctx.globalAlpha = inA * (1 - gone); ctx.filter = gone > 0 ? `blur(${(gone * 10).toFixed(1)}px)` : 'none';
    ctx.drawImage(SLAB, x - w / 2, y - h / 2 - 30 * (1 - inA), w, h); ctx.restore();
  }
  // the word being looked for, in the page's own smoke: ringed on "five"
  const fr = api.span(t, B.five3 - .1, B.five3 + .35) * (1 - api.span(t, B.ghost + .1, B.ghost + .6));
  if (fr > 0) { const [fx, fy] = v.map(2450, 735), rr = (80 + 30 * (1 - fr)) * v.s; ring(ctx, fx, fy, rr, ORANGE, fr, [10, 8]);
    label(ctx, api, 'looking for "five" as a thing', Math.min(fx + 10, 1270), fy + rr + 34, { size: 14, alpha: fr, color: '#111', bg: ORANGE, align: 'center' }); }
  const la = api.span(t, B.slabW, B.slabW + .3) * (1 - out);
  if (la > 0) label(ctx, api, '"five" looked for as if it were a slab', 640, 90, { size: 16, align: 'center', alpha: la, bar: api.colour('THE FOREMAN') });
  const end = api.span(t, B.end, B.end + .4) * (1 - api.span(t, api.dur - .35, api.dur - .1));
  if (end > 0) label(ctx, api, 'back to the whole page: the counter, the drawers, the Bishop', 640, 708, { size: 14, align: 'center', alpha: end * .95 });
}

export function draw(ctx, t, api) {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, 1280, 720);
  if (t < B.exp) museum(ctx, t, api);
  else if (t < B.shop0 - .05) shopIntro(ctx, t, api);
  else if (t < B.slip - .35) shop(ctx, t, api);
  else if (t < B.drawer0) slipScene(ctx, t, api);
  else if (t < B.chart0) drawerScene(ctx, t, api);
  else if (t < B.count0) chartScene(ctx, t, api);
  else if (t < B.hand0) countScene(ctx, t, api, false);
  else if (t < B.where0) handScene(ctx, t, api);
  else if (t < B.point0 - .3) whereScene(ctx, t, api);
  else if (t < B.notObj0) countScene(ctx, t, api, true);
  else if (t < B.ghost0) procScene(ctx, t, api);
  else ghostScene(ctx, t, api);
  routineRail(ctx, api, t, api.span(t, B.slip - .35, B.slip) * (1 - api.span(t, B.counting, B.counting + .4)));
  api.vignette(ctx, .3);
  subs(ctx, t, api);
}
// Subtitles in the house style, but timed by the voice's own pauses (beats) so each card changes when the sentence does.
export const subtitles = false;
function cards() {
  if (cards.c) return cards.c; const out = [];
  for (const li of Object.keys(BT)) for (const p of BT[li]) {
    if (p.text.length > 80) { const cut = p.text.indexOf(', you'); const a = p.text.slice(0, cut + 1), b = p.text.slice(cut + 2), tm = p.t0 + (p.t1 - p.t0) * (cut + 1) / p.text.length;
      out.push({ li: +li, text: a, t0: p.t0, t1: tm }, { li: +li, text: b, t0: tm, t1: p.t1 }); }
    else out.push({ li: +li, text: p.text, t0: p.t0, t1: p.t1 });
  }
  out.sort((a, b) => a.t0 - b.t0); out.forEach((c, i) => { const n = out[i + 1]; c.show1 = n && n.t0 - c.t1 < .7 ? n.t0 : c.t1 + .25; });
  return (cards.c = out);
}
function subs(ctx, t, api) {
  const c = cards().find(c => t >= c.t0 - .04 && t < c.show1); if (!c) return; const l = api.lineAt(c.li), W = api.W, H = api.H;
  const size = 27, y0 = H - 54; ctx.save(); ctx.font = `400 ${size}px "Inter"`;
  const lines = api.wrap(ctx, c.text, 980), lh = size * 1.32, top = y0 - (lines.length - 1) * lh, w = Math.max(...lines.map(s => ctx.measureText(s).width));
  ctx.fillStyle = 'rgba(8,8,10,.74)'; const bx = W / 2 - w / 2 - 20, by = top - size - 30, bw = w + 40, bh = lines.length * lh + 44; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
  ctx.fillStyle = api.colour(l.speaker); ctx.fillRect(bx, by, 4, bh);
  ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'left'; ctx.fillText(l.speaker, bx + 16, by + 19);
  ctx.font = `400 ${size}px "Inter"`; ctx.textAlign = 'center'; ctx.fillStyle = '#f4f1ea'; lines.forEach((s, i) => ctx.fillText(s, W / 2, top + i * lh)); ctx.restore();
}
