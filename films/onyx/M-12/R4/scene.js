// films/onyx/M-12/R4/scene.js — M-12 R4 "The bloated command" · SCION 93 (What Is Neorealism? — counterfactual cuts from shared material)
// One source take of page 6 (take.js) is cut twice: A under "Slab!" (1.9 s), B under "Bring me a slab" (4.2 s). Same blow, same stone.
// Round plan (round seconds; every cue below is read from the voice through cues.js):
//   0.0–7.8   the page alive: the Bishop talks, mimes the signalman's lever, his thought-cloud swells on "sentence"
//   7.9–9.8   PLAYBACK  cut A  (the blow lands on the spoken "Slab!")
//   9.8–14.3  the cloud: "Slab!" is set as the last word of a sentence with three empty slots; "Bring me a" fill them on the words
//   14.5–18.7 PLAYBACK  cut B  (each command word rides one retained interval)
//   19.3      "Nonsense!": the Foreman's own '!' balloon
//   22.2–29.4 PLAYBACK  the source take, uncut, 7.0 s (the pool both cuts came from), entered on a hard cut
//   29.8–40   DIAGNOSTIC (dark, mono, labelled): source-time map, both EDLs, a synchronized sweep of both cuts over source time
//   40–42.6   one original question, no verdict
//   43–47.25  REPLAY of source 2.45–6.70 on the whole page; the cloud's words fall into the actions they name; the cloud is left empty
import { TAKE, ACTIONS, EDL, IMPACT, edlDur, edlAt, edlOut, impactOut, drawTake, builder } from './take.js';
import { makeCues } from './cues.js';

const P = {}, box = {}; let A, cue, T;
const NAMES = ['plate', 'f_body', 'f_armfar', 'f_armnear', 'mallet', 'b_upper', 'b_legs', 'bishop_arm', 'bishop_face', 'cloud', 'cloud_blank', 'bang'];
const ORANGE = '#ff6b35', INK = '#f4f1ea', DARK = '#0d0d10';

export async function setup(api) {
  const recs = await api.json('assets/assets.json');
  for (const n of NAMES) { const f = n === 'plate' ? 'plate.jpg' : n + '.png'; P[n] = await api.img('assets/' + f); box[n] = recs.find(r => r.file === f).figure_box; }
  A = { P, box, api }; cue = makeCues(api.seg); layoutSlots();
  const slab = cue(13, 'Slab');
  T = {
    signal: cue(13, 'signaling'), pulling: cue(13, 'pulling'), levers: cue(13, 'levers'), sentence: cue(13, 'sentence'),
    aStart: slab - impactOut(EDL.A),                          // cut A is placed so its blow lands on the spoken "Slab!"
    frag: cue(13, 'broken'), bring: cue(13, 'Bring'), me: cue(13, 'me a'), a: cue(13, ' a slab'), slab2: cue(13, 'slab"'),
    bStart: cue(13, 'The mind'), nonsense: api.lineAt(14).t0, srcStart: 0,
    callSlab: cue(15, 'You call'), callBring: cue(15, 'I call'), toSay: cue(15, 'To say'), sameWork: cue(15, 'same work'),
    heat: api.lineAt(15).t0 + 19.62, woven: cue(15, 'It is woven'), hover: cue(15, 'not hovering'), cloud: cue(15, 'cloud'),
  };
  // the uncut source take is placed so the blow falls on "...every time he swings his arm"
  T.srcStart = cue(15, 'swings') - IMPACT;
  T.aEnd = T.aStart + edlDur(EDL.A); T.bEnd = T.bStart + edlDur(EDL.B); T.srcEnd = T.srcStart + TAKE.dur;
  T.diag0 = T.srcEnd + 0.35; T.diag1 = T.woven - 0.45; T.q0 = 40.0; T.rep0 = T.woven;
  T.sweep0 = T.toSay - 0.1; T.sweep1 = T.sameWork + 0.55;
}

// ------------------------------------------------------------------------------------------------ what the page shows at round time t
// srcAt(t): which playback is on and the source time it shows (the only place round time becomes source time)
function srcAt(t) {
  if (t < T.aStart) return { mode: 'page', s: 0 };
  if (t < T.aEnd) { const r = edlAt(EDL.A, t - T.aStart); return { mode: 'A', s: r.s, k: r.k, u: t - T.aStart }; }
  if (t < T.bStart) return { mode: 'page', s: EDL.A.events.at(-1)[1] };
  if (t < T.bEnd) { const r = edlAt(EDL.B, t - T.bStart); return { mode: 'B', s: r.s, k: r.k, u: t - T.bStart }; }
  if (t < T.srcStart - 0.15) return { mode: 'page', s: EDL.B.events.at(-1)[1] };
  if (t < T.srcStart) return { mode: 'slate', s: 0 };
  if (t < T.diag0) return { mode: 'source', s: Math.min(TAKE.dur, t - T.srcStart) };
  if (t < T.rep0) return { mode: 'diag', s: 0 };
  return { mode: 'replay', s: Math.min(6.7, 2.45 + (t - T.rep0)) };
}
const VIEW = { wide: [1440, 810, 0.4443], bishop: [800, 790, 0.6], cut: [1750, 969, 0.736], cloud: [900, 620, 0.82], fore: [2080, 720, 0.8] };
function camera(t, api) {
  const k = (a, b) => [[a, VIEW[b]]], ks = [
    [0, VIEW.wide], [0.5, VIEW.wide], [3.6, [860, 790, 0.56]], [T.pulling - 0.4, VIEW.bishop], [T.levers + 0.5, [790, 790, 0.62]], [T.sentence - 0.6, [1180, 720, 0.5]],
    [T.aStart - 0.45, [1200, 720, 0.5]], [T.aStart - 0.05, VIEW.cut], [T.aEnd, VIEW.cut], [T.aEnd + 0.7, VIEW.cloud], [T.bStart - 0.45, [880, 600, 0.86]], [T.bStart - 0.05, VIEW.cut],
    [T.bEnd + 0.2, VIEW.cut], [T.nonsense - 0.05, VIEW.fore], [T.srcStart - 1.6, [2075, 740, 0.84]], [T.srcStart - 0.2, VIEW.cut], [T.diag0, [1740, 960, 0.75]],
  ];
  if (t >= T.diag0 + 1) return VIEW.wide;
  return api.key(t, ks);
}
function withCam(ctx, cam, sh, fn) { const [cx, cy, z] = cam; ctx.save(); ctx.translate(640 - cx * z + sh[0] * z, 360 - cy * z + sh[1] * z); ctx.scale(z, z); fn(); ctx.restore(); }

// the debate layer on the page (round time): the Bishop's jaw and lever arm, the cloud, the '!' balloon
function bishopArm(t, api) {
  const pump = (c, w) => Math.exp(-Math.pow((t - c) / w, 2));
  return 0.20 * (pump(T.pulling + 0.12, 0.18) + pump(T.levers + 0.15, 0.2));
}
function drawDebate(ctx, t, api, o) {
  const g = bishopArm(t, api);
  ctx.save(); ctx.translate(712, 955); ctx.rotate(g); ctx.translate(-712, -955); ctx.drawImage(P.bishop_arm, box.bishop_arm[0], box.bishop_arm[1]); ctx.restore();
  const jb = api.env('THE BISHOP', t);
  api.sprite(ctx, P.bishop_face, { x: box.bishop_face[0], y: box.bishop_face[1], pivot: [0, 0], jaw: { x0: 86, y0: 157, x1: 156, y1: 205, open: 7 * jb } });
  drawCloud(ctx, t, api, o);
  // the Foreman's '!' balloon: a small flick on "signaling", the full pop on "Nonsense!"
  const pop = api.pulse(t, T.nonsense - 0.05, T.nonsense + 0.75, 0.12), flick = api.pulse(t, T.signal, T.signal + 0.35, 0.12);
  const sc = 1 + 0.22 * pop * (1 + 0.15 * Math.sin((t - T.nonsense) * 40) * Math.exp(-(t - T.nonsense) * 4)) + 0.08 * flick;
  if (sc > 1.001) { ctx.save(); ctx.translate(1880, 420); ctx.scale(sc, sc); ctx.rotate(0.05 * pop * Math.sin((t - T.nonsense) * 30)); ctx.translate(-1880, -420); ctx.drawImage(P.bang, box.bang[0], box.bang[1]); ctx.restore(); }
}
// the cloud's words, in page pixels: four slots inside the Bishop's thought
const SLOTS = [{ w: 'Bring' }, { w: 'me' }, { w: 'a' }, { w: 'slab' }], SLOT_Y = 458, CLOUD_FONT = '700 56px "Merriweather"';
function layoutSlots() {   // centre the four words in the cloud; the last slot is wide enough for the bare "SLAB!"
  const c = document.createElement('canvas').getContext('2d'); c.font = CLOUD_FONT; const sp = c.measureText(' ').width * 1.4;
  const ws = SLOTS.map((q, i) => Math.max(c.measureText(q.w).width, i === 3 ? c.measureText('SLAB!').width : 0)); const tot = ws.reduce((a, b) => a + b, 0) + sp * 3;
  let x = 1032 - tot / 2; SLOTS.forEach((q, i) => { q.x = x; q.wd = ws[i]; x += ws[i] + sp; });
}
function cloudWord(i, t) {                               // 0 hidden, 1 shown; 'frag' = the bare word in its slot before the others
  if (t < T.frag - 0.2) return 0;
  if (i === 3) return t >= T.frag + 0.2 ? 1 : 0;
  const when = [T.bring, T.me, T.a][i]; return t >= when - 0.05 ? 1 : 0;
}
function drawCloud(ctx, t, api, o) {
  const swell = 1 + 0.05 * api.pulse(t, T.sentence - 0.1, T.sentence + 0.6, 0.2);
  const blank = api.span(t, T.aStart - 0.3, T.aStart);                      // emptied while the camera is away, before cut A plays
  ctx.save(); ctx.translate(1030, 430); ctx.scale(swell, swell); ctx.translate(-1030, -430);
  if (blank < 1) ctx.drawImage(P.cloud, box.cloud[0], box.cloud[1]);
  if (blank > 0) { ctx.globalAlpha = blank; ctx.drawImage(P.cloud_blank, box.cloud_blank[0], box.cloud_blank[1]); ctx.globalAlpha = 1; }
  if (blank > 0 && t >= T.frag - 0.6) {
    ctx.font = CLOUD_FONT; ctx.textBaseline = 'alphabetic';
    for (let i = 0; i < 4; i++) {
      const sl = SLOTS[i], shown = cloudWord(i, t), fall = o.fall ? o.fall(i) : null; if (fall && fall.gone) continue;
      if (!shown) { ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(60,50,40,.6)'; ctx.lineWidth = 3; ctx.strokeRect(sl.x - 4, SLOT_Y - 46, sl.wd + 8, 60); ctx.setLineDash([]); continue; }
      if (fall && fall.moving) continue;                // drawn by the replay layer while it falls
      const fresh = i < 3 ? api.span(t, [T.bring, T.me, T.a][i] - 0.05, [T.bring, T.me, T.a][i] + 0.25) : 1;
      ctx.save(); ctx.translate(sl.x, SLOT_Y); const sc = 0.6 + 0.4 * api.ease.back(fresh); ctx.scale(sc, sc);
      const isSlab = i === 3, bare = isSlab && t < T.slab2;                     // the fragment keeps its shout until the sentence takes it in
      ctx.fillStyle = bare ? ORANGE : '#2a1d18'; ctx.fillText(bare ? 'SLAB!' : sl.w, 0, 0); ctx.restore();
    }
  }
  ctx.restore();
}

// the command layer of the two cuts: identical type, position and timing rule in A and B (a word appears with the first frame of its interval)
function commandLayer(ctx, e, u, api) {
  let o = 0; const words = [];
  for (const [a, b, w] of e.events) { if (w && u >= o + (w.startsWith('SLAB') ? (IMPACT - a) : 0)) words.push({ w, age: u - o - (w.startsWith('SLAB') ? (IMPACT - a) : 0) }); o += b - a; }
  if (!words.length) return;
  let x = 64; ctx.save(); ctx.font = '800 62px "Inter"'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  words.forEach((wd, i) => { const last = i === words.length - 1, sc = 0.7 + 0.3 * api.ease.back(api.clamp(wd.age / 0.22));
    ctx.save(); ctx.translate(x, 118); ctx.scale(sc, sc); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(12,10,10,.9)'; ctx.strokeText(wd.w, 0, 0); ctx.fillStyle = last ? ORANGE : INK; ctx.fillText(wd.w, 0, 0); ctx.restore();
    x += ctx.measureText(wd.w + ' ').width; });
  ctx.restore();
}
function slate(ctx, txt, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = '700 15px "JetBrains Mono"'; const w = ctx.measureText(txt).width;
  ctx.fillStyle = 'rgba(10,10,12,.78)'; ctx.fillRect(1280 - w - 44, 22, w + 24, 30); ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(txt, 1280 - w - 32, 38); ctx.restore();
}

// ------------------------------------------------------------------------------------------------ the replay: words fall into the work they name
const FALL = [{ to: [1300, 1110], at: 0.55 }, { to: [1150, 990], at: 0.95 }, { to: [1250, 1060], at: 1.3 }, { to: [1752, 1150], at: null }];
function fallState(t) {
  return i => {
    if (t < T.rep0) return null;
    const t0 = T.rep0 + (FALL[i].at ?? (IMPACT - 2.45 - 0.75)), t1 = FALL[i].at == null ? T.rep0 + IMPACT - 2.45 : t0 + 0.75;
    return { moving: t >= t0 && t < t1 + 0.6, gone: t >= t1 + 0.6, u: (t - t0) / (t1 - t0), t0, t1 };
  };
}
function drawFalling(ctx, t, api) {
  const fs = fallState(t); ctx.save(); ctx.font = CLOUD_FONT;
  for (let i = 0; i < 4; i++) { const f = fs(i); if (!f || !f.moving) continue; const sl = SLOTS[i], u = api.clamp(f.u), e = u * u;
    const x = api.lerp(sl.x, FALL[i].to[0], u), y = api.lerp(SLOT_Y, FALL[i].to[1], e) - 60 * Math.sin(Math.PI * u) * 0;
    const land = api.clamp((t - f.t1) / 0.6); const big = 1 + 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.3)) + 0.5 * u; ctx.save(); ctx.globalAlpha = 1 - land; ctx.translate(x, y); ctx.scale(big * (1 - 0.4 * land), big * (1 - 0.4 * land));
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(250,244,230,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(SLOTS[i].w, 0, 0); ctx.fillStyle = '#2a1d18'; ctx.fillText(SLOTS[i].w, 0, 0); ctx.restore();
    if (land > 0 && land < 1) { const r = 30 + 90 * land, g = ctx.createRadialGradient(x + 60, y - 20, 0, x + 60, y - 20, r); g.addColorStop(0, `rgba(236,214,172,${0.6 * (1 - land)})`); g.addColorStop(1, 'rgba(236,214,172,0)'); ctx.fillStyle = g; ctx.fillRect(x + 60 - r, y - 20 - r, 2 * r, 2 * r); } }
  ctx.restore();
}

// ------------------------------------------------------------------------------------------------ the diagnostic (never mistaken for playback)
const MAP = { x0: 170, x1: 1170, yS: 372 }; const sx = s => MAP.x0 + (MAP.x1 - MAP.x0) * s / TAKE.dur;
const MON = { A: [150, 76, 427, 240], B: [703, 76, 427, 240] };
function monitor(ctx, name, S, t, api, live) {
  const e = EDL[name], [x, y, w, h] = MON[name], z = w / 1740, out = edlOut(e, S);
  let s = S, omitted = out === null;
  if (omitted) { let last = e.events[0][0]; for (const [a, b] of e.events) if (b <= S) last = b; s = last; }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h);
  ctx.translate(x + w / 2 - 1750 * z, y + h / 2 - 969 * z); ctx.scale(z, z); drawTake(ctx, s, A, { ghost: true }); ctx.restore();
  ctx.save();
  if (omitted && live) { ctx.fillStyle = 'rgba(8,8,10,.72)'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = -h; k < w; k += 16) { ctx.moveTo(x + k, y + h); ctx.lineTo(x + k + h, y); } ctx.save(); ctx.rect(x, y, w, h); ctx.clip(); ctx.stroke(); ctx.restore();
    ctx.font = '700 17px "JetBrains Mono"'; ctx.fillStyle = '#d8d2c6'; ctx.textAlign = 'center'; ctx.fillText(`OMITTED IN ${name}`, x + w / 2, y + h / 2 + 6); }
  ctx.strokeStyle = name === 'A' ? '#e8e2d6' : '#e8e2d6'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  ctx.font = '700 15px "JetBrains Mono"'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.fillText(`${name} · ${EDL[name].title} · ${edlDur(e).toFixed(1)} s`, x, y + h + 20);
  if (live) { const rd = omitted ? '—' : `out ${out.toFixed(2)}`, rw = ctx.measureText(rd).width;   // readout inside the monitor's corner, clear of the title
    ctx.fillStyle = 'rgba(10,10,12,.85)'; ctx.fillRect(x + w - rw - 16, y + h - 28, rw + 12, 24); ctx.textAlign = 'right'; ctx.fillStyle = omitted ? '#8a857c' : ORANGE; ctx.fillText(rd, x + w - 10, y + h - 10); }
  ctx.restore();
}
function drawDiagnostic(ctx, t, api) {
  const fin = api.span(t, T.diag0, T.diag0 + 0.35), fout = 1 - api.span(t, T.diag1 - 0.35, T.diag1);
  ctx.save(); ctx.globalAlpha = Math.min(fin, fout); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = DARK; ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1; ctx.beginPath(); for (let x = 0; x < 1280; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, 720); } for (let y = 0; y < 720; y += 40) { ctx.moveTo(0, y); ctx.lineTo(1280, y); } ctx.stroke();
  ctx.font = '700 14px "JetBrains Mono"'; ctx.fillStyle = ORANGE; ctx.fillText('DIAGNOSTIC · SOURCE-TIME ALIGNMENT · NOT PLAYBACK', 24, 30);
  ctx.fillStyle = '#8f897f'; ctx.textAlign = 'right'; ctx.fillText(`source pool: page 6 · ${TAKE.id} · ${TAKE.dur.toFixed(1)} s`, 1256, 30); ctx.textAlign = 'left';
  const q = api.span(t, T.q0, T.q0 + 0.5), dim = 1 - 0.86 * q;
  ctx.globalAlpha *= dim;
  // synchronized sweep of source time
  const sweeping = t >= T.sweep0, S = sweeping ? Math.min(TAKE.dur, TAKE.dur * api.clamp((t - T.sweep0) / (T.sweep1 - T.sweep0))) : null;
  const rowA = api.span(t, T.callSlab - 0.1, T.callSlab + 0.9, api.ease.out), rowB = api.span(t, T.callBring - 0.1, T.callBring + 1.3, api.ease.out);
  // monitors: before the sweep, each shows its own cut's blow frame
  monitor(ctx, 'A', sweeping ? S : IMPACT + 0.02, t, api, sweeping);
  ctx.save(); ctx.globalAlpha *= Math.max(0.25, rowB); monitor(ctx, 'B', sweeping ? S : IMPACT + 0.02, t, api, sweeping); ctx.restore();
  // source axis with its annotated intervals
  ctx.font = '600 14px "JetBrains Mono"';
  const tracks = [['mason', MAP.yS], ['B', MAP.yS + 26]];
  ctx.fillStyle = '#8f897f'; ctx.textAlign = 'right'; ctx.fillText('SOURCE s', MAP.x0 - 12, MAP.yS - 7); ctx.fillText('mason', MAP.x0 - 12, MAP.yS + 14); ctx.fillText('builder B', MAP.x0 - 12, MAP.yS + 40); ctx.textAlign = 'left';
  for (const [who, y] of tracks) for (const a of ACTIONS.filter(q => q.who === who)) {
    const x0 = sx(a.a), x1 = sx(a.b); ctx.fillStyle = who === 'mason' ? 'rgba(255,107,53,.22)' : 'rgba(111,195,255,.20)'; ctx.fillRect(x0 + 1, y, x1 - x0 - 2, 20);
    ctx.fillStyle = who === 'mason' ? '#ffb08a' : '#a9dcff'; if (x1 - x0 > ctx.measureText(a.name).width + 8) ctx.fillText(a.name, x0 + 5, y + 15); else if (a.name === 'strike') { ctx.textAlign = 'center'; ctx.fillText('▼ strike', (x0 + x1) / 2, y - 6); ctx.textAlign = 'left'; } }
  ctx.strokeStyle = '#5c5850'; ctx.beginPath(); for (let s = 0; s <= 7; s++) { ctx.moveTo(sx(s), MAP.yS - 4); ctx.lineTo(sx(s), MAP.yS - 0); } ctx.stroke();
  ctx.fillStyle = '#6d685f'; ctx.font = '500 12px "JetBrains Mono"'; for (let s = 0; s <= 7; s++) ctx.fillText(`${s}s`, sx(s) - 6, MAP.yS - 7); ctx.font = '600 14px "JetBrains Mono"';
  // the two EDLs: retained boxes on the source axis, connectors down to their output bars (the alignment map)
  const rows = [['A', rowA, MAP.yS + 62, 502], ['B', rowB, MAP.yS + 92, 542]];
  for (const [name, grow, ys, yo] of rows) { if (grow <= 0) continue; const e = EDL[name];
    ctx.save(); ctx.globalAlpha *= grow;
    ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(`retained ${name}`, MAP.x0 - 12, ys + 15); ctx.fillText(`output ${name}`, MAP.x0 - 12, yo + 15); ctx.textAlign = 'left';
    // omitted stretches hatched
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.save(); ctx.beginPath(); ctx.rect(sx(0), ys, sx(7) - sx(0), 20); ctx.clip(); ctx.beginPath(); for (let k = sx(0) - 20; k < sx(7); k += 8) { ctx.moveTo(k, ys + 20); ctx.lineTo(k + 20, ys); } ctx.stroke(); ctx.restore();
    let o = 0; e.events.forEach(([a, b, w], k) => {
      const g = api.clamp(grow * e.events.length - k); if (g <= 0) { o += b - a; return; }
      const X0 = sx(a), X1 = sx(b), O0 = MAP.x0 + (MAP.x1 - MAP.x0) * o / TAKE.dur, O1 = O0 + (X1 - X0);
      ctx.fillStyle = DARK; ctx.fillRect(X0, ys, X1 - X0, 20); ctx.fillStyle = '#e8e2d6'; ctx.fillRect(X0 + 1, ys + 1, X1 - X0 - 2, 18);
      ctx.fillStyle = 'rgba(232,226,214,.13)'; ctx.beginPath(); ctx.moveTo(X0, ys + 20); ctx.lineTo(X1, ys + 20); ctx.lineTo(api.lerp(X1, O1, g), api.lerp(ys + 20, yo, g)); ctx.lineTo(api.lerp(X0, O0, g), api.lerp(ys + 20, yo, g)); ctx.fill();
      if (g >= 1) { ctx.fillStyle = name === 'A' ? '#d9d3c6' : '#d9d3c6'; ctx.fillRect(O0 + 1, yo, O1 - O0 - 2, 20); ctx.fillStyle = DARK; ctx.fillRect(O1 - 1, yo, 2, 20);
        if (w) { ctx.fillStyle = ORANGE; ctx.font = '800 15px "Inter"'; ctx.fillText(w, O0 + 4, yo + 15); ctx.font = '600 14px "JetBrains Mono"'; } }
      o += b - a; });
    if (grow >= 1) { ctx.fillStyle = '#b8b1a4'; const L = MAP.x0 + (MAP.x1 - MAP.x0) * edlDur(e) / TAKE.dur; ctx.fillText(`${edlDur(e).toFixed(1)} s · ${e.events.length} pieces`, L + 10, yo + 15); }
    ctx.restore(); }
  // sweep: playhead on the source axis and the output cursors
  if (sweeping) { const X = sx(S); ctx.strokeStyle = ORANGE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, MAP.yS - 14); ctx.lineTo(X, MAP.yS + 116); ctx.stroke();
    // the playhead readout sits in the free column right of the source axis (it used to ride the playhead and ran into the monitor labels)
    ctx.fillStyle = ORANGE; ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'left'; ctx.fillText(`src ${S.toFixed(2)}`, MAP.x1 + 14, MAP.yS + 15); ctx.fillText(`sync ×${(TAKE.dur / (T.sweep1 - T.sweep0)).toFixed(1)}`, MAP.x1 + 14, MAP.yS + 41);
    for (const [name, , , yo] of rows) { const out = edlOut(EDL[name], S); if (out === null) continue; const O = MAP.x0 + (MAP.x1 - MAP.x0) * out / TAKE.dur; ctx.beginPath(); ctx.moveTo(O, yo - 4); ctx.lineTo(O, yo + 24); ctx.stroke(); } }
  // the shared interval: same frames in both cuts
  const shared = api.span(t, T.sameWork - 0.6, T.sameWork - 0.3);
  if (shared > 0) { const X0 = sx(4.40), X1 = sx(5.30); ctx.save(); ctx.globalAlpha *= shared; ctx.strokeStyle = ORANGE; ctx.lineWidth = 3;
    ctx.strokeRect(X0 - 3, MAP.yS + 58, X1 - X0 + 6, 58); for (const n of ['A', 'B']) { const [x, y, w, h] = MON[n]; ctx.strokeRect(x - 4, y - 4, w + 8, h + 8); }
    ctx.font = '700 17px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.fillStyle = DARK; ctx.fillRect(640 - ctx.measureText('shared by A and B: source 4.40–5.30 s, the same frames').width / 2 - 10, 44, ctx.measureText('shared by A and B: source 4.40–5.30 s, the same frames').width + 20, 24);
    ctx.fillStyle = ORANGE; ctx.fillText('shared by A and B: source 4.40–5.30 s, the same frames', 640, 62); ctx.restore(); }
  ctx.restore();
  // the one question (no verdict)
  if (q > 0) { ctx.save(); ctx.globalAlpha = q * fout; ctx.fillStyle = 'rgba(13,13,16,.85)'; ctx.fillRect(120, 180, 1040, 200); ctx.textAlign = 'center';
    ctx.font = '700 14px "JetBrains Mono"'; ctx.fillStyle = ORANGE; ctx.fillText('QUESTION', 640, 214);
    api.text(ctx, 'With the same blow in both cuts, whose work did each cut make the event: the mason’s swing, or the carrying and waiting around it?', 640, 262, { size: 34, font: 'Merriweather', style: 'italic', weight: 400, color: INK, align: 'center', maxW: 960, lh: 1.32 });
    ctx.restore(); }
}

// ------------------------------------------------------------------------------------------------ draw
export function draw(ctx, t, api) {
  const st = srcAt(t);
  if (st.mode === 'diag' && t > T.diag0 + 0.35 && t < T.diag1 - 0.35) { drawDiagnostic(ctx, t, api); return; }
  const cam = camera(t, api), live = ['A', 'B', 'source', 'replay'].includes(st.mode);
  const sh = live ? shakeOf(st.s) : [0, 0];
  const breath = Math.sin(t * 1.7);
  const fall = st.mode === 'replay' ? fallState(t) : null;
  withCam(ctx, cam, sh, () => {
    drawTake(ctx, st.mode === 'diag' ? (t < T.diag0 + 1 ? TAKE.dur : 2.45) : st.s, A, { breath, jawF: api.env('THE FOREMAN', t) });
    drawDebate(ctx, t, api, { fall });
    if (fall) drawFalling(ctx, t, api);
  });
  if (st.mode === 'A' || st.mode === 'B') commandLayer(ctx, EDL[st.mode], st.u, api);
  // the fragment's flight: the "SLAB!" of cut A travels from the command line into the cloud's last slot
  if (t >= T.aEnd && t < T.frag + 0.4) { const u = api.span(t, T.frag - 0.55, T.frag + 0.2, api.ease.inOut); if (u < 1) {
    const [cx, cy, z] = cam, tx = 640 + (SLOTS[3].x - cx) * z, ty = 360 + (SLOT_Y - cy) * z;
    ctx.save(); ctx.font = '800 62px "Inter"'; ctx.lineJoin = 'round'; const x = api.lerp(64, tx, u), y = api.lerp(118, ty, u), sc = api.lerp(1, 0.82, u);
    ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(12,10,10,.9)'; ctx.strokeText('SLAB!', 0, 0); ctx.fillStyle = ORANGE; ctx.fillText('SLAB!', 0, 0); ctx.restore(); } }
  // labels: the playback slates (small, top right)
  // (repair: the 6-frame dip to black that stood here read as a dropout mid-sentence; the source take now enters on a hard cut)
  if (st.mode === 'A') slate(ctx, 'CUT A · 1.9 s');
  if (st.mode === 'B') slate(ctx, 'CUT B · 4.2 s');
  if (st.mode === 'source' || st.mode === 'slate') slate(ctx, `SOURCE TAKE · uncut · ${st.s.toFixed(1)} / 7.0 s`);
  if (st.mode === 'replay') slate(ctx, 'REPLAY · source 2.45–6.70 s', 1 - api.span(t, 46.6, 47.0));
  if (st.mode === 'diag') drawDiagnostic(ctx, t, api);
}
function shakeOf(s) { if (s < IMPACT) return [0, 0]; const w = s - IMPACT, k = 9 * Math.exp(-w * 10); return [k * Math.sin(w * 70), k * Math.cos(w * 53)]; }
