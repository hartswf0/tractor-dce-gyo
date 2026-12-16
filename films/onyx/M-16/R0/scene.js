// films/onyx/M-16/R0/scene.js — M-16 R0 "Bell: the Library of Mind" · SCION 74 The Falls (a world emerging from a directory),
// with SCION 44's idea of moving through a flat page as a space (the catalogue card is a window into page 1).
// Three boards, each a whole page held and moved through, cut on the line:
//   A  the catalogue drawer (canvas-drawn cards over page 4's shelves): schema card, the riffle (card № 0001 is shown), the card
//      "SCHOLARS, ARGUING" lifts out; its two portrait windows are page 1 itself, and the card opens until page 1 is the frame.
//   B  page 1: case 0-B is covered by a NOT FILED card (its evidence object, the orb, stays on top); case 0-A's record types itself
//      field by field as the narrator says each thing.
//   C  page 4: facts are filed onto standard cards, the standard card becomes the question, the deck is shuffled blindly, the
//      matching card is № 0001 from the riffle, and the schema gains a field only the missing entry could fill.
// Native SCION 74 state is in directory.json (made by directory.py): cases, schema v1/v2, cards, xrefs, missing register, cues.
// Primitives by name: case identifiers -> caseRecord(), notFiled(); schema -> schemaStrip(); biography fields with sources ->
// fieldRows(); cross-reference graph -> the match block and the orb spark in boardC(); portraits and evidence objects -> scholarsCard(),
// orbOn(); narration register and room cues -> C (cues) here and sound.py.
let P1, P4, ORB, DIR, C, ORBBOX;
const INK = '#2a2118', PAPER = '#f1e8d2', RULE_R = 'rgba(196,58,48,.75)', RULE_B = 'rgba(70,110,170,.28)', OR = '#ff6b35';
const PW = 2881, PH = 1621;

export async function setup(api) {
  P1 = await api.img('/media/ch16_THE-ARCHIVIST-vs-THE-WIZARD/1.png');
  P4 = await api.img('/media/ch16_THE-ARCHIVIST-vs-THE-WIZARD/4.png');
  ORB = await api.img('assets/orb.png');
  DIR = await api.json('directory.json'); C = DIR.cues;
  ORBBOX = DIR.cases.find(c => c.id === '0-B').evidence.figure_box;
}

// ---------- drawing helpers ----------
function T(ctx, s, x, y, o = {}) {
  ctx.save(); ctx.font = `${o.style || 'normal'} ${o.weight || 400} ${o.size || 20}px "${o.font || 'Inter'}"`; ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic'; ctx.fillStyle = o.color || INK; if (o.alpha != null) ctx.globalAlpha *= o.alpha; ctx.fillText(s, x, y); ctx.restore();
}
// The drawn panel inside each page, in page pixels, measured from the page's own ink rules (repair pass): the cream outer border and
// the printed caption plate along the bottom ("To stay complete you must document non-change forever." on page 4, "FEATURING: …"
// on page 1) are page furniture, not picture. The camera is clamped to this box, so a framing can never show them.
// page 4: border rule y 24-30, x 28-34 / 2844-2850; caption plate outline from y 1392.  page 1: rule y 12-18; caption rule y 1502-1508.
const FULL = [0, 0, PW, PH], ART = { 1: [40, 22, 2840, 1498], 4: [40, 36, 2840, 1386] };
function camOf(fx, fy, s, b = FULL) {   // page point (fx, fy) at the screen centre, scale s; clamped so box b always covers the frame
  s = Math.max(s, 1280 / (b[2] - b[0]), 720 / (b[3] - b[1]));
  fx = Math.min(b[2] - 640 / s, Math.max(b[0] + 640 / s, fx)); fy = Math.min(b[3] - 360 / s, Math.max(b[1] + 360 / s, fy));
  return { s, X: px => 640 + (px - fx) * s, Y: py => 360 + (py - fy) * s };
}
const boxLerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
function page(ctx, im, c) { ctx.drawImage(im, 0, 0, PW, PH, c.X(0), c.Y(0), PW * c.s, PH * c.s); }
function paper(ctx, x, y, w, h, o = {}) {      // an index card: cream stock, red head rule, faint blue rules, ink edge
  ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; }
  ctx.fillStyle = o.fill || PAPER; ctx.fillRect(x, y, w, h); ctx.shadowColor = 'transparent';
  const head = y + (o.head ?? Math.min(54, h * .2)); ctx.strokeStyle = RULE_B; ctx.lineWidth = 1;
  for (let ry = head + (o.gap || 30); ry < y + h - 8; ry += o.gap || 30) { ctx.beginPath(); ctx.moveTo(x + 6, ry); ctx.lineTo(x + w - 6, ry); ctx.stroke(); }
  ctx.strokeStyle = RULE_R; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 4, head); ctx.lineTo(x + w - 4, head); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); ctx.restore();
}
const typed = (s, t, a, b) => s.slice(0, Math.round(s.length * Math.min(1, Math.max(0, (t - a) / (b - a)))));
function stamp(ctx, s, x, y, t, t0, o = {}) {   // a rubber stamp that lands at t0
  if (t < t0) return; const k = Math.min(1, (t - t0) / .14), sc = 1 + 0.6 * (1 - k);
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.12); ctx.scale(sc, sc); ctx.globalAlpha *= k * (o.alpha ?? .92);
  ctx.font = `700 ${o.size || 30}px "JetBrains Mono"`; const w = ctx.measureText(s).width + 24, h = (o.size || 30) + 16;
  ctx.strokeStyle = o.color || OR; ctx.lineWidth = 3.5; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = o.color || OR; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 2); ctx.restore();
}
function orbOn(ctx, x, y, w, t, glow = 0) {    // the evidence object of missing entry 0-B (SAM 2 cut from page 1)
  const h = w * ORB.height / ORB.width; ctx.save();
  const g = .35 + .25 * Math.sin(t * 2.3) + glow; ctx.shadowColor = `rgba(255,200,90,${Math.min(1, g)})`; ctx.shadowBlur = 18 + 30 * glow;
  ctx.drawImage(ORB, x - w / 2, y - h / 2, w, h); ctx.restore();
}

// ---------- board A: the catalogue drawer ----------
const DRW = { x: 330, w: 620, h: 372, bottom: 500, front: 440 };
function drawerCard(ctx, k, x, y, w, h, api) {      // the face of card k of the riffle (0 = schema card, 1..9 = facts, 10 = scholars tab)
  paper(ctx, x, y, w, h, { head: 64, gap: 34 });
  const cards = DIR.cards.drawer;
  if (k === 0) {
    T(ctx, 'THE LIBRARY OF MIND', x + 28, y + 46, { font: 'Merriweather', weight: 700, size: 30 });
    T(ctx, 'general catalogue: every book of the world, one card each', x + 28, y + 104, { font: 'Merriweather', style: 'italic', size: 18 });
    T(ctx, 'SCHEMA v1 — every record has these fields:', x + 28, y + 168, { font: 'JetBrains Mono', size: 15, weight: 700 });
    ['NAME', 'REPRESENTS', 'PATIENCE', 'IMAGINATION', 'METHOD'].forEach((f, i) => T(ctx, '▸ ' + f, x + 40 + (i % 3) * 190, y + 206 + Math.floor(i / 3) * 34, { font: 'JetBrains Mono', size: 16 }));
  } else if (k <= cards.length) {
    const c = cards[k - 1];
    T(ctx, '№ ' + c.no, x + 28, y + 44, { font: 'JetBrains Mono', size: 20, weight: 700, color: k === 1 ? OR : INK });
    T(ctx, 'FACT', x + w - 26, y + 44, { font: 'JetBrains Mono', size: 14, align: 'right', color: '#6b5a44' });
    const lines = api.wrap(Object.assign(ctx, { font: '400 34px "Merriweather"' }), c.text, w - 70);
    lines.forEach((l, i) => T(ctx, l, x + 34, y + 140 + i * 46, { font: 'Merriweather', size: 34 }));
  }
}
function tab(ctx, k, x, y) {   // the index tab on top of a standing card
  const no = k === 0 ? 'v1' : k <= 9 ? DIR.cards.drawer[k - 1].no : '0010';
  ctx.save(); ctx.fillStyle = '#e6dbc0'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5; const tx = x + 40 + (k % 5) * 108 + (k % 10 >= 5 ? 54 : 0);
  ctx.fillRect(tx, y - 18, 92, 20); ctx.strokeRect(tx, y - 18, 92, 20); T(ctx, no, tx + 46, y - 3, { font: 'JetBrains Mono', size: 12, align: 'center' }); ctx.restore();
}
function scholarsCard(ctx, t, api, cm, paperA, clipK) {
  // the card "SCHOLARS, ARGUING" is laid out in page-1 pixels: its two windows ARE page 1 (the portraits are found, not pasted)
  const R = [250, 160, 2650, 1600], WA = DIR.cases[0].portrait.crop, WB = DIR.cases[1].portrait.crop;
  const X = cm.X, Y = cm.Y, s = cm.s, rr = b => [X(b[0]), Y(b[1]), (b[2] - b[0]) * s, (b[3] - b[1]) * s];
  const clip = R.map((v, i) => api.lerp(v, [0, 0, PW, PH][i], clipK));
  ctx.save(); ctx.beginPath(); ctx.rect(...rr(clip)); ctx.clip(); page(ctx, P1, cm); ctx.restore();
  if (paperA <= 0) return;
  ctx.save(); ctx.globalAlpha = paperA;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.beginPath(); ctx.rect(...rr(R)); ctx.rect(...rr(WA)); ctx.rect(...rr(WB)); ctx.fillStyle = PAPER; ctx.fill('evenodd'); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.rect(...rr(R)); ctx.rect(...rr(WA)); ctx.rect(...rr(WB)); ctx.clip('evenodd');
  ctx.strokeStyle = RULE_B; ctx.lineWidth = 1; for (let py = 360; py < 1590; py += 120) { ctx.beginPath(); ctx.moveTo(X(270), Y(py)); ctx.lineTo(X(2630), Y(py)); ctx.stroke(); }
  ctx.strokeStyle = RULE_R; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(X(260), Y(370)); ctx.lineTo(X(2640), Y(370)); ctx.stroke(); ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(...rr(R));
  // the windows: each scholar's frame lights when it is that scholar's turn in the argument (alternating on the voice)
  const arg = t > C.arguing && t < C.shelves + .4, turn = Math.floor((t - C.arguing) / .42) % 2, e = api.env('NARRATOR', t);
  [[WA, 0], [WB, 1]].forEach(([w, i]) => { ctx.strokeStyle = arg && turn === i ? OR : INK; ctx.lineWidth = arg && turn === i ? 3 + 4 * e : 2.5; ctx.strokeRect(...rr(w)); });
  const fs = v => v * s;
  T(ctx, '№ 0010', X(330), Y(310), { font: 'JetBrains Mono', size: fs(78), weight: 700 });
  T(ctx, 'SCHOLARS, ARGUING', X(1450), Y(310), { font: 'Merriweather', size: fs(100), weight: 700, align: 'center' });
  T(ctx, '2 entries', X(2590), Y(310), { font: 'JetBrains Mono', size: fs(66), align: 'right', color: '#6b5a44' });
  T(ctx, 'entry 0-A', X((WA[0] + WA[2]) / 2), Y(WA[3] + 110), { font: 'JetBrains Mono', size: fs(78), weight: 700, align: 'center' });
  T(ctx, 'entry 0-B', X((WB[0] + WB[2]) / 2), Y(WB[3] + 110), { font: 'JetBrains Mono', size: fs(78), weight: 700, align: 'center' });
  T(ctx, 'vs', X(1485), Y(760), { font: 'Merriweather', style: 'italic', size: fs(150), align: 'center', color: '#6b5a44' });
  const sub = 'subject: how to organize the shelves'; T(ctx, sub, X(330), Y(1440), { font: 'Merriweather', style: 'italic', size: fs(96) });
  if (t > C.shelves - .1) { const k = api.span(t, C.shelves - .1, C.shelves + .35, api.ease.out); ctx.font = `italic 400 ${fs(96)}px "Merriweather"`;
    const w0 = ctx.measureText('subject: how to organize the ').width, w1 = ctx.measureText('shelves').width;
    ctx.strokeStyle = OR; ctx.lineWidth = Math.max(2, fs(16)); ctx.beginPath(); ctx.moveTo(X(330) + w0, Y(1470)); ctx.lineTo(X(330) + w0 + w1 * k, Y(1470)); ctx.stroke(); }
  ctx.restore();
}
function boardA(ctx, t, api) {
  // background: page 4's shelves, dim and soft, drifting (the library before any record is opened)
  const bg = camOf(1440 + 40 * t, 330, .66 + .004 * t, ART[4]), drop = api.span(t, C.scholars + .05, C.scholars + .85, api.ease.in);
  ctx.save(); ctx.filter = 'blur(3px) brightness(.42) saturate(.8)'; page(ctx, P4, bg); ctx.restore();
  ctx.fillStyle = `rgba(8,7,6,${.25 + .6 * api.span(t, C.scholars + .3, 6.6)})`; ctx.fillRect(0, 0, 1280, 720);
  // riffle position: 0 = schema card; flips to № 0001 and holds it; then runs to the scholars card (10)
  const r = api.key(t, [[C.riffle - .05, 0], [C.riffle + .3, 1, api.ease.inOut], [C.riffle + 1.0, 1], [C.scholars - .02, 10, api.ease.inOut], [99, 10]]);
  const k0 = Math.floor(r + 1e-6), f = r - k0, dy = 340 * drop;
  // standing cards behind the front one: tabs visible, stepping back
  for (let j = 5; j >= 1; j--) { const k = k0 + j; if (k > 10) continue; const sc = 1 - .025 * j, w = DRW.w * sc, x = 640 - w / 2, y = DRW.bottom - DRW.h * sc - 12 * j + dy;
    if (k === 10 && drop > 0) continue; paper(ctx, x, y, w, DRW.h * sc, { shadow: false, fill: j > 2 ? '#d9cfb6' : '#e6dcc4' }); tab(ctx, k, x, y); }
  // the front card (or the scholars card, which is drawn in page coordinates)
  if (k0 < 10) {
    if (f > 0 && k0 + 1 < 10) { const y1 = DRW.bottom - DRW.h + dy; drawerCard(ctx, k0 + 1, DRW.x, y1, DRW.w, DRW.h, api); tab(ctx, k0 + 1, DRW.x, y1); }
    const y = DRW.bottom - DRW.h + dy, h = DRW.h * Math.cos(f * Math.PI / 2);
    ctx.save(); ctx.translate(0, DRW.bottom + dy); ctx.scale(1, Math.max(.001, Math.cos(f * Math.PI / 2))); ctx.translate(0, -(DRW.bottom + dy));
    drawerCard(ctx, k0, DRW.x, y, DRW.w, DRW.h, api); tab(ctx, k0, DRW.x, y);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${.5 * f})`; ctx.fillRect(DRW.x, y, DRW.w, DRW.h); } ctx.restore();
  }
  // the drawer front (wood, brass label)
  const fy = DRW.front + dy; if (fy < 720) {
    const g = ctx.createLinearGradient(0, fy, 0, fy + 150); g.addColorStop(0, '#6e4527'); g.addColorStop(1, '#3a2312');
    ctx.fillStyle = g; ctx.fillRect(270, fy, 740, 150); ctx.strokeStyle = '#1c1008'; ctx.lineWidth = 3; ctx.strokeRect(270, fy, 740, 150);
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(560, fy + 22, 160, 44); ctx.strokeStyle = '#5b4316'; ctx.strokeRect(560, fy + 22, 160, 44);
    T(ctx, 'DRAWER 0', 640, fy + 51, { font: 'JetBrains Mono', size: 17, weight: 700, align: 'center', color: '#2b1d07' });
  }
}

// ---------- board B: page 1, the records ----------
function notFiled(ctx, cm, t, api) {   // case 0-B: a blank card over the person; the evidence object stays on top
  const k = api.span(t, C.one, C.one + .22, api.ease.out); if (k <= 0) return;
  // laid out so the whole card stays inside the frame for all of board B and covers the person, with its number clear of the orb
  const R = [1720, 330, 2300, 1300], X = cm.X, Y = cm.Y, s = cm.s, cx = X((R[0] + R[2]) / 2), cy = Y((R[1] + R[3]) / 2), w = (R[2] - R[0]) * s, h = (R[3] - R[1]) * s;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(.035); const sc = 1 + .25 * (1 - k); ctx.scale(sc, sc); ctx.globalAlpha = k;
  paper(ctx, -w / 2, -h / 2, w, h, { head: 120 * s, gap: 105 * s });
  T(ctx, '№ 0-B', w / 2 - 34 * s, -h / 2 + 92 * s, { font: 'JetBrains Mono', size: 66 * s, weight: 700, align: 'right' });
  ['NAME', 'REPRESENTS', 'PATIENCE', 'IMAGINATION', 'METHOD'].forEach((f, i) => {
    T(ctx, f, -w / 2 + 50 * s, -h / 2 + (420 + i * 82) * s, { font: 'JetBrains Mono', size: 40 * s, color: '#6b5a44' });
    T(ctx, '—', -w / 2 + 450 * s, -h / 2 + (420 + i * 82) * s, { font: 'JetBrains Mono', size: 40 * s }); });
  ctx.restore();
  const sx = X(2010), sy = Y(1135);
  stamp(ctx, 'NOT FILED', sx, sy, t, C.one + .25, { size: Math.max(24, 70 * s), rot: -.16, color: '#d9472b' });
  if (t > C.one + .5) T(ctx, 'see R1', sx + 8, sy + Math.max(46, 120 * s), { font: 'JetBrains Mono', size: Math.max(18, 48 * s), weight: 700, align: 'center', color: '#d9472b', alpha: api.span(t, C.one + .5, C.one + .8) });
  const b = ORBBOX; orbOn(ctx, X((b[0] + b[2]) / 2), Y((b[1] + b[3]) / 2), (b[2] - b[0]) * s, t, .35 * api.pulse(t, C.one + .3, C.one + 1.2));
}
function bar(ctx, x, y, w, v, col) { ctx.fillStyle = 'rgba(42,33,24,.12)'; ctx.fillRect(x, y, w, 14); ctx.fillStyle = col; ctx.fillRect(x, y, w * v, 14); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, 14); }
function caseRecord(ctx, t, api) {     // case 0-A writes itself as the narrator asserts each field
  const k = api.span(t, C.one + .2, C.one + .7, api.ease.out); if (k <= 0) return;
  const x = 486, y = 96 + 40 * (1 - k), w = 430, h = 462, F = DIR.cases[0].fields;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-.014); ctx.translate(-(x + w / 2), -(y + h / 2));
  paper(ctx, x, y, w, h, { head: 50, gap: 30 });
  T(ctx, '№ 0-A', x + 22, y + 35, { font: 'JetBrains Mono', size: 20, weight: 700 }); T(ctx, 'CASE RECORD · schema v1', x + w - 20, y + 34, { font: 'JetBrains Mono', size: 13, align: 'right', color: '#6b5a44' });
  fieldRows(ctx, t, api, x, y, w, F);
  ctx.restore();
}
function fieldRows(ctx, t, api, x, y, w, F) {
  const lab = (s, yy) => T(ctx, s, x + 22, yy, { font: 'JetBrains Mono', size: 13, weight: 700, color: '#6b5a44' });
  lab('NAME', y + 80); const nm = F.NAME.v; T(ctx, typed(nm, t, C.archivist_name - .05, C.archivist_name + .45), x + 22, y + 114, { font: 'Merriweather', size: 30, weight: 700 });
  lab('REPRESENTS', y + 152); const rep = F.REPRESENTS.v, cut = rep.indexOf('/ ') + 1, tp = typed(rep, t, C.represents + .35, C.represents_end - .2);
  T(ctx, tp.slice(0, cut), x + 22, y + 184, { size: 23, weight: 700 }); T(ctx, tp.slice(cut).trim(), x + 22, y + 214, { size: 23, weight: 700 });
  lab('PATIENCE', y + 254); const pv = api.span(t, C.immense, 18.1, x => 1 - Math.pow(1 - x, 1.6)); bar(ctx, x + 22, y + 266, 290, pv, '#5f8f4e');
  if (t > C.immense) T(ctx, F.PATIENCE.label, x + 324, y + 279, { font: 'Merriweather', style: 'italic', size: 19, alpha: api.span(t, C.immense, C.immense + .3) });
  lab('IMAGINATION', y + 318); bar(ctx, x + 22, y + 330, 290, 0, OR);
  if (t > C.zero) stamp(ctx, 'ZERO', x + 372, y + 336, t, C.zero, { size: 26, rot: -.1 });
  lab('METHOD', y + 386); const m = t > C.shuffling ? typed(F.METHOD.v, t, C.shuffling, C.deck) : '—'; T(ctx, m, x + 22, y + 418, { font: 'Merriweather', size: 22 });
}
function boardB(ctx, t, api) {
  const u = api.span(t, C.one, C.one + 1.25, api.ease.inOut), d = api.span(t, C.one + 1.25, C.insists);
  const cm = camOf(api.lerp(1440.5, 1250, u) + 20 * d, api.lerp(810.5, 880, u) + 10 * d, api.lerp(.4443, .56, u) + .035 * d, boxLerp(FULL, ART[1], u));
  page(ctx, P1, cm); notFiled(ctx, cm, t, api); caseRecord(ctx, t, api);
}

// ---------- board C: page 4, the deck ----------
const BOXES = [[679, 905], [1183, 935], [1657, 935], [2264, 905]];
function schemaStrip(ctx, t, api, x, y) {   // the directory's own schema, revised once at the end
  const rev = api.span(t, C.found, C.found + .45, api.ease.out), F = ['NAME', 'REPRESENTS', 'PATIENCE', 'IMAGINATION', 'METHOD'];
  ctx.save(); ctx.font = '700 15px "JetBrains Mono"'; let s = 'SCHEMA ' + (rev > .5 ? 'v2' : 'v1') + '  ·  ' + F.join(' · ');
  const add = '  · IGNORE: —', w0 = ctx.measureText(s).width, wa = ctx.measureText(add).width, W = w0 + wa * rev + 36;
  ctx.fillStyle = 'rgba(10,9,8,.82)'; ctx.fillRect(x - W / 2, y, W, 40); ctx.strokeStyle = rev > 0 ? OR : 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.strokeRect(x - W / 2, y, W, 40);
  T(ctx, s, x - W / 2 + 18, y + 26, { font: 'JetBrains Mono', size: 15, weight: 700, color: '#e9e2d4' });
  if (rev > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - W / 2 + 18 + w0, y, wa * rev + 2, 40); ctx.clip(); T(ctx, add, x - W / 2 + 18 + w0, y + 26, { font: 'JetBrains Mono', size: 15, weight: 700, color: OR }); ctx.restore(); }
  if (rev > .5) { ctx.strokeStyle = OR; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - W / 2 + 18 + 70, y + 34); ctx.lineTo(x - W / 2 + 18 + 92, y + 34); ctx.stroke(); }
  ctx.restore(); return { x1: x - W / 2 + 18 + w0 + wa * .6, y: y + 40 };
}
function miniA(ctx, t, api) {   // case 0-A, carried over as a slip: name and METHOD (filled when he shuffles)
  const x = 24, y = 78, w = 330, h = 104; paper(ctx, x, y, w, h, { head: 34, gap: 26 });
  T(ctx, '№ 0-A · The Archivist', x + 14, y + 25, { font: 'JetBrains Mono', size: 15, weight: 700 });
  T(ctx, 'METHOD', x + 14, y + 60, { font: 'JetBrains Mono', size: 12, weight: 700, color: '#6b5a44' });
  const m = t > C.shuffling ? typed(DIR.cases[0].fields.METHOD.v, t, C.shuffling, C.deck - .3) : '—';
  T(ctx, m, x + 14, y + 88, { font: 'Merriweather', size: 19, weight: 700, color: t > C.shuffling ? '#b8401c' : INK });
}
function miniB(ctx, t, api) {   // case 0-B, still not filed; the orb is still pinned to it
  const x = 1066, y = 78, w = 190, h = 118; paper(ctx, x, y, w, h, { head: 32, gap: 26 });
  T(ctx, '№ 0-B', x + 12, y + 24, { font: 'JetBrains Mono', size: 15, weight: 700 }); T(ctx, 'NOT FILED', x + 12, y + 108, { font: 'JetBrains Mono', size: 13, weight: 700, color: '#d9472b' });
  const glow = api.span(t, C.found, C.found + .3) * (1 - .5 * api.span(t, C.found + .6, 29.2)); orbOn(ctx, x + 132, y + 62, 92, t, glow);
  return { x: x + 132, y: y + 62 };
}
function factCard(ctx, s, x, y, w, rot, alpha = 1) {
  const h = w * .6; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha; paper(ctx, -w / 2, -h / 2, w, h, { head: h * .22, gap: h * .17 });
  T(ctx, s, 0, h * .16, { font: 'Merriweather', size: w * .095, weight: 700, align: 'center' }); ctx.restore();
}
const LAY = { q: [230, 372, 330], deck: [1050, 360, 250, 150], ans: [640, 455, 300, 176] };   // board C: question card, deck, answer card
function boardC(ctx, t, api) {
  const v = api.span(t, C.insists, 29.25, api.ease.inOut), cm = camOf(1440, api.lerp(720, 690, v), api.lerp(.54, .575, v), ART[4]);
  page(ctx, P4, cm);
  // blindly: a band is tied across his spectacles when the word comes
  const bk = api.span(t, C.blindly - .05, C.blindly + .25, api.ease.back);
  if (bk > 0) { const gx = cm.X(1442), gy = cm.Y(512), w = 360 * cm.s * bk, h = 96 * cm.s;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(-.04); ctx.fillStyle = '#17120e'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.quadraticCurveTo(0, -h / 2 - 8 * cm.s, w / 2, -h / 2); ctx.lineTo(w / 2, h / 2); ctx.quadraticCurveTo(0, h / 2 + 10 * cm.s, -w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.moveTo(w / 2 - 4, -6); ctx.lineTo(w / 2 + 26 * bk, -22); ctx.lineTo(w / 2 + 20 * bk, 4); ctx.closePath(); ctx.fill();
    ctx.restore(); }
  // every fact on a card: four facts are written on cards and filed into the boxes on the desk
  const facts = DIR.cards.drawer.slice(1, 5), SX = [190, 420, 860, 1090];
  facts.forEach((c, i) => {
    const a = C.fact - .15 + i * .3, b = a + 1.0; if (t < a || t > b + .2) return; const k = api.span(t, a + .35, b, api.ease.in), pop = api.span(t, a, a + .2, api.ease.back);
    const [bx, by] = BOXES[i], x = api.lerp(SX[i], cm.X(bx), k), y = api.lerp(300, cm.Y(by) - 10, k);
    factCard(ctx, c.text, x, y, api.lerp(250, 90, k) * pop, (i - 1.5) * .06 * (1 - k), 1 - api.span(t, b - .1, b + .15));
  });
  // the standard card: a template, then it is the question (Q-1 refers back to "how to organize the shelves")
  const sk = api.span(t, C.standard - .1, C.standard + .3, api.ease.back), toQ = api.span(t, C.question + 1.0, C.blindly - .1, api.ease.inOut);
  if (sk > 0) {
    const w = api.lerp(400, LAY.q[2], toQ), h = w * .6, cx = api.lerp(640, LAY.q[0], toQ), cy = api.lerp(430, LAY.q[1], toQ);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sk, sk); ctx.rotate(-.02 * toQ);
    paper(ctx, -w / 2, -h / 2, w, h, { head: 44, gap: 30 });
    ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10);
    if (t <= C.question - .1) { T(ctx, 'STANDARD INDEX CARD', -w / 2 + 18, -h / 2 + 30, { font: 'JetBrains Mono', size: 15, weight: 700 });
      T(ctx, '3 × 5 in · one fact', 0, 30, { font: 'Merriweather', style: 'italic', size: 26, align: 'center', color: '#6b5a44' }); }
    else { T(ctx, 'Q-1 · QUESTION', -w / 2 + 18, -h / 2 + 30, { font: 'JetBrains Mono', size: 15, weight: 700, color: '#b8401c' });
      const qs = typed(DIR.cards.question.text, t, C.question - .1, C.question + .9), fs = Math.round(w * .076);
      const L = api.wrap(Object.assign(ctx, { font: `700 ${fs}px "Merriweather"` }), DIR.cards.question.text, w - 40); let n = 0;
      L.forEach((l, i) => { const part = qs.slice(n, n + l.length); n += l.length + 1; T(ctx, part, -w / 2 + 20, -h / 2 + 50 + fs * 1.3 * (i + 1), { font: 'Merriweather', size: fs, weight: 700 }); }); }
    ctx.restore();
  }
  // the deck, shuffled blindly: the two halves arc over each other; a counter of cards tried
  const dk = api.span(t, C.blindly - .3, C.blindly + .2, api.ease.out), done = api.span(t, C.match - .1, C.match + .5, api.ease.inOut);
  if (dk > 0) {
    const [cx, cy, w, h] = LAY.deck, sh = t > C.shuffling - .2 && t < C.match + .1;
    const sp = sh ? 1 - .75 * api.span(t, C.until, C.match) : 0, ph = (t - C.shuffling) * 2.6, facts9 = DIR.cards.drawer;
    ctx.save(); ctx.globalAlpha = dk; ctx.translate(0, 40 * (1 - dk));
    for (let j = 0; j < 9; j++) {   // nine cards stand for the deck; each half lifts and arcs over in turn
      const half = j % 2, fr = ((ph + j * .11) % 1 + 1) % 1, lift = sh ? Math.sin(Math.PI * fr) * sp : 0;
      const ox = sh ? (half ? 1 : -1) * 110 * Math.sin(Math.PI * fr) * sp : 0, oy = -j * 3 - 60 * lift, x = cx - w / 2 + ox, y = cy - h / 2 + oy;
      paper(ctx, x, y, w, h, { head: 30, gap: 24, fill: j % 3 ? '#efe5cc' : PAPER });
      const c = facts9[(((j * 4 + (sh ? Math.floor((t - C.shuffling) * 7) : 0)) % 9) + 9) % 9];   // each card shows the fact it carries
      if (j === 8 || lift > .5) { T(ctx, '№ ' + c.no, x + 12, y + 21, { font: 'JetBrains Mono', size: 12, weight: 700 }); T(ctx, c.text.length > 27 ? c.text.slice(0, 26) + '…' : c.text, x + w / 2, y + 88, { font: 'Merriweather', size: 17, align: 'center' }); }
    }
    const tried = Math.round(48211 * Math.pow(api.span(t, C.shuffling, C.match), 2.2));
    ctx.fillStyle = 'rgba(12,10,8,.86)'; ctx.fillRect(cx - 105, cy + 92, 210, 66); ctx.strokeStyle = 'rgba(255,107,53,.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 105, cy + 92, 210, 66);
    T(ctx, 'CARDS TRIED', cx, cy + 112, { font: 'JetBrains Mono', size: 13, weight: 700, align: 'center', color: '#e9e2d4' });
    T(ctx, tried.toLocaleString('en-US'), cx, cy + 148, { font: 'JetBrains Mono', size: 32, weight: 700, align: 'center', color: t > C.shuffling ? OR : '#e9e2d4' });
    ctx.restore();
  }
  // the match: one card comes out of the deck — it is № 0001, the first card of the drawer riffle
  if (t > C.match - .1) {
    const [ax, ay, w, h] = LAY.ans, x = api.lerp(LAY.deck[0], ax, done), y = api.lerp(LAY.deck[1], ay, done) - 70 * Math.sin(Math.PI * done);
    ctx.save(); ctx.translate(x, y); ctx.rotate(.03 * done); paper(ctx, -w / 2, -h / 2, w, h, { head: 40, gap: 28 });
    T(ctx, '№ 0001', -w / 2 + 16, -h / 2 + 28, { font: 'JetBrains Mono', size: 18, weight: 700, color: OR });
    T(ctx, 'RULE: one fact', 0, 8, { font: 'Merriweather', size: 26, weight: 700, align: 'center' });
    T(ctx, 'per standard card.', 0, 44, { font: 'Merriweather', size: 26, weight: 700, align: 'center' }); ctx.restore();
    if (done >= 1) { ctx.save(); ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(LAY.q[0] + 120, LAY.q[1] + 105); ctx.quadraticCurveTo(LAY.q[0] + 150, ay, ax - w / 2 - 6, ay); ctx.stroke(); ctx.restore(); }
  }
  stamp(ctx, 'MATCH', 735, 382, t, C.found, { size: 36, rot: -.12 });
  // header: schema, the two records
  const sp = schemaStrip(ctx, t, api, 640, 22); miniA(ctx, t, api); const ob = miniB(ctx, t, api);
  // the revision is pulled by the missing entry: a spark runs from 0-B's orb to the new field; the field itself stays blank
  const sk2 = api.span(t, C.found + .05, C.found + .5, api.ease.out);
  if (sk2 > 0) {
    const tx = 905, ty = 104, fk = api.span(t, C.found + .35, C.found + .6, api.ease.back);
    ctx.save(); ctx.strokeStyle = 'rgba(255,190,90,.9)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(ob.x - 40, ob.y);
    ctx.quadraticCurveTo(api.lerp(ob.x - 40, tx + 90, .5), ob.y + 30, api.lerp(ob.x - 40, tx + 90, sk2), api.lerp(ob.y, ty, sk2)); ctx.stroke(); ctx.restore();
    if (fk > 0) { ctx.save(); ctx.translate(tx, ty); ctx.scale(fk, fk); ctx.fillStyle = 'rgba(14,11,9,.92)'; ctx.fillRect(-150, -26, 240, 52); ctx.strokeStyle = OR; ctx.lineWidth = 2.5; ctx.strokeRect(-150, -26, 240, 52);
      T(ctx, 'NEW FIELD', -138, -6, { font: 'JetBrains Mono', size: 11, weight: 700, color: '#bfb6a6' }); T(ctx, 'IGNORE: —', -138, 18, { font: 'JetBrains Mono', size: 22, weight: 700, color: OR });
      T(ctx, 'v2', 74, 12, { font: 'JetBrains Mono', size: 14, weight: 700, color: '#bfb6a6', align: 'right' }); ctx.restore(); }
  }
}

export function draw(ctx, t, api) {
  if (t < C.one) boardA(ctx, t, api);
  if (t >= C.scholars - .02 && t < C.one) {
    const s0 = 620 / 2400 * (1 + .22 * api.span(t, C.scholars + .4, C.shelves - .45, api.ease.inOut)), u = api.span(t, C.shelves - .45, C.one - .2, api.ease.inOut), s = api.lerp(s0, .4443, u);
    const cx = api.lerp(640, 640 + (1450 - 1440.5) * .4443, u), cy = api.lerp(DRW.bottom - DRW.h / 2 - 30 * api.span(t, C.scholars, C.scholars + .6, api.ease.out), 360 + (880 - 810.5) * .4443, u);
    const cm = { s, X: px => cx + (px - 1450) * s, Y: py => cy + (py - 880) * s };
    scholarsCard(ctx, t, api, cm, 1 - api.span(t, C.shelves - .25, C.one - .25), api.span(t, C.shelves - .4, C.one - .25, api.ease.inOut));
  }
  if (t >= C.one && t < C.insists) boardB(ctx, t, api);
  if (t >= C.insists) boardC(ctx, t, api);
  api.vignette(ctx, .4);
}
