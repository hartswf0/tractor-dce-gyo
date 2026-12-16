// M-27 · R0 “Bell: the telegraph office” — SCION 17 South Park (Repeatable Graphic Grammar), with SCION 6 Whitney (harmonic motion).
// The key's click sets the cutting pattern. assets/morse.json (built by build_assets.py from seg.json) holds every key-down of the
// round: each shot begins on the first key-down of its Morse word, the B inserts cut on every dah, and everything that moves
// (the key hand, the tape, the arrow in the pipe, the camera steps, the stopwatch hand, the messages on the wire, the horse) moves
// only while the key is closed. The same key-downs are the clicks in round.wav.
//
// Native primitives of the swarm, as typed data + functions (see RUN.md):
//   KIT       cutout shape kit: pieces with page, page box, pivot — drawn in page coordinates by piece()
//   FACE      face direction states (+1 faces screen-right, -1 screen-left) — facing() places name cards and sends messages
//   MOUTH / PHONEME   mouth shapes and the phoneme chart (voice level -> shape) — mouthFor(); only the narrator speaks this round
//   EXPR      expression atlas: which drawn face of each figure a beat uses
//   TEMPLATES reusable stage / blocking templates (wide two-shot, single, insert, track) -> a camera in page coordinates
//   SHOTS     the shot list: shot letter -> template + action; a recast is a data change
// Time base: seconds from the segment start; page coordinates are pixels of the 2881×1621 figure pages.

const PW = 2881, PH = 1621, K0 = 1280 / PW;
const TX = '#ffb347', RT = '#6fc3ff', ORANGE = '#ff6b35', INK = '#16120f', PAPER = '#efe6cf';
let A = {}, M = null, KIT = {}, PH_ = [], SH = {}, WORD = {};

// ---------- primitives ----------
export const FACE = { tx2: +1, rt2: -1, tx1: +1, tx5: +1 };
export const MOUTH = { closed: 0, mid: 6, open: 13 };                                  // jaw drop in page px
export const PHONEME = [[0.06, 'closed'], [0.45, 'mid'], [1.01, 'open']];             // voice level -> mouth shape
export const EXPR = { tx2: 'stern (page 2)', tx1: 'scowl, pointing (page 1)', tx5: 'eyes shut, intent at the key (page 5)', rt2: 'reading, eyes down (page 2)' };
const SPEAKER = { tx2: 'THE TRANSMITTER', tx1: 'THE TRANSMITTER', tx5: 'THE TRANSMITTER', rt2: 'THE RITUALIST' };
const facing = who => FACE[who] || 1;
function mouthFor(api, who, t) { const e = api.env(SPEAKER[who], t); return PHONEME.find(([lv]) => e < lv)[1]; }   // narrator lines leave every figure 'closed'

// ---------- the Morse clock ----------
const keysOf = s => M.keys.filter(k => k.shot === s);
const keyDown = t => M.keys.find(k => t >= k.t0 && t < k.t1) || null;
function press(t) {                                                                       // 1 while the key is closed, a 50 ms fall after
  if (keyDown(t)) return 1; let last = null; for (const k of M.keys) if (k.t1 <= t) last = k; return last ? Math.exp(-(t - last.t1) / 0.05) * (t - last.t1 < .4) : 0;
}
function accum(s, t) {                                                                    // share of the shot's key-down time already sent, 0..1
  const ks = keysOf(s), tot = ks.reduce((a, k) => a + k.t1 - k.t0, 0); let d = 0;
  for (const k of ks) d += Math.max(0, Math.min(t, k.t1) - k.t0); return d / tot;
}
const started = (s, t) => keysOf(s).filter(k => k.t0 <= t);
function sinceKey(t) { let last = null; for (const k of M.keys) if (k.t0 <= t) last = k; return last ? t - last.t0 : 9; }

// ---------- stage ----------
function camK(c) { return K0 * c.z; }
function clampCam(c) { const k = camK(c), hw = 640 / k, hh = 360 / k; return { ...c, cx: Math.min(PW - hw, Math.max(hw, c.cx)), cy: Math.min(PH - hh, Math.max(hh, c.cy)) }; }
function view(ctx, c) { const k = camK(c); ctx.setTransform(k, 0, 0, k, 640 - c.cx * k, 360 - c.cy * k); }
const toScreen = (c, x, y) => { const k = camK(c); return [640 + (x - c.cx) * k, 360 + (y - c.cy) * k]; };
function piece(ctx, name, o = {}) {                                                       // draw a KIT piece where it sits on its page, optionally popped/rotated
  const p = KIT[name], [x0, y0] = p.box, pv = o.pivot || p.pivot; ctx.save();
  if (o.rot || o.s || o.dy || o.dx) { ctx.translate(pv[0] + (o.dx || 0), pv[1] + (o.dy || 0)); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1); ctx.translate(-pv[0], -pv[1]); }
  if (o.alpha != null) ctx.globalAlpha = o.alpha; ctx.drawImage(p.img, x0, y0); ctx.restore();
}
const pop = (t, at, d = .32) => { const x = (t - at) / d; return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x) * (1 - x * .35); };

// templates: each returns a camera {page, cx, cy, z}
export const TEMPLATES = {
  wide2: (page, push = 0) => ({ page, cx: PW / 2, cy: PH / 2, z: 1 + push }),
  single: (page, who, z = 1.55) => ({ page, cx: KIT[who].focus[0], cy: KIT[who].focus[1], z }),
  insert: (page, x, y, z) => ({ page, cx: x, cy: y, z }),
  track: (page, ks, t, api) => { const v = api.key(t, ks.map(([tt, x, y, z]) => [tt, [x, y, z]])); return { page, cx: v[0], cy: v[1], z: v[2] }; },
};

// ---------- setup ----------
export async function setup(api) {
  const rec = await api.json('assets/assets.json'); M = await api.json('assets/morse.json');
  const R = f => rec.find(r => r.file === f);
  A.p2 = await api.img('assets/p2_plate.jpg'); A.p1 = await api.img('assets/p1_plate.jpg'); A.p8 = await api.img('assets/p8_plate.jpg');
  A.p5 = await api.img('/media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/5.png');
  const mk = async (name, file, box, pivot, focus) => { KIT[name] = { img: await api.img('assets/' + file), box, pivot, focus, file }; };
  await mk('tx2', 'tx2_body.png', R('tx2_body.png').page_box, [480, 1560], [760, 780]);
  await mk('arm2', 'tx2_arm.png', R('tx2_arm.png').page_box, R('tx2_arm.png').pivot_page);
  await mk('rt2', 'rt2_clean.png', R('rt2_clean.png').page_box, [2350, 1560], [2200, 780]);
  await mk('horse1', 'horse1.png', R('horse1.png').figure_box, [1098, 900]);
  await mk('arrow8', 'arrow8.png', R('arrow8.png').figure_box, [750, 716]);
  for (const s of M.shots) SH[s.name] = s;
  PH_ = M.phrases;
  // word cues inside phrases: offsets (s) from the phrase start, read off the narrator's loudness envelope (estimated, not aligned)
  const P = (i, d) => PH_[i][0] + d;
  WORD = { two: P(2, 0), figures: P(2, .25), machine: P(2, 1.06), transmitter: P(3, .58), transmission: P(4, .80), communication: P(4, 1.88),
    uniform: P(5, 1.0), stopwatch: P(6, .62), movement: P(7, 1.63), across: P(7, 2.88), control: P(8, .75) };
}

// ---------- page 2: the telegraph office rig ----------
const HAND_TIP = [965, 905];
function office(ctx, t, api, o = {}) {
  ctx.drawImage(A.p2, 0, 0, PW, PH);
  const pr = press(t);
  const lt = o.liftTx || 0, lr = o.liftRt || 0;
  piece(ctx, 'rt2', { s: 1 + .035 * lr, dy: -14 * lr });
  piece(ctx, 'tx2', { s: 1 + .035 * lt, dy: -14 * lt });
  ctx.save(); if (lt) { const pv = KIT.tx2.pivot; ctx.translate(pv[0], pv[1] - 14 * lt); ctx.scale(1 + .035 * lt, 1 + .035 * lt); ctx.translate(-pv[0], -pv[1]); }
  piece(ctx, 'arm2', { rot: .05 * pr });                                                   // the key hand closes the circuit
  ctx.restore();
  if (pr > .3) spark(ctx, HAND_TIP[0] + 8, HAND_TIP[1] + 12 * pr, 34 * pr, t);
  messages(ctx, t);                                                                       // every key-down rides the wire, in every office shot
}
function spark(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = r * .18; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + (Math.floor(t * 24) % 2) * .5; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .35, Math.sin(a) * r * .35); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
  ctx.restore();
}
// the bolt on page 2 and the sky beyond it: the path every message follows
const WIRE = [[975, 880], [905, 770], [1345, 600], [1285, 678], [1660, 605], [1815, 550], [1960, 410], [2120, 215], [2950, 140]];
const WL = (() => { const L = [0]; for (let i = 1; i < WIRE.length; i++) L.push(L[i - 1] + Math.hypot(WIRE[i][0] - WIRE[i - 1][0], WIRE[i][1] - WIRE[i - 1][1])); return L; })();
function along(s) { s = Math.max(0, s); let i = 1; while (i < WL.length - 1 && WL[i] < s) i++; const u = Math.min(1, (s - WL[i - 1]) / (WL[i] - WL[i - 1])); return [WIRE[i - 1][0] + (WIRE[i][0] - WIRE[i - 1][0]) * u, WIRE[i - 1][1] + (WIRE[i][1] - WIRE[i - 1][1]) * u]; }
function messages(ctx, t, shot, v = 650) {                                                // each key-down leaves as a dot or dash and rides the wire
  for (const k of (shot ? keysOf(shot) : M.keys)) { if (k.t0 > t) break; const a = v * (t - Math.min(t, k.t1)), b = v * (t - k.t0); if (a > WL[WL.length - 1]) continue;
    const pts = [along(a)]; for (let i = 1; i < WL.length; i++) if (WL[i] > a && WL[i] < b) pts.push(WIRE[i]); pts.push(along(b));
    for (const [w, c] of [[40, INK], [26, ORANGE]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } }
}
function brackets(ctx, c, x0, y0, x1, y1, col, a = 1, grow = 0) {                         // focus brackets: the round's pointing device
  let [X0, Y0] = toScreen(c, x0, y0), [X1, Y1] = toScreen(c, x1, y1); X0 -= grow; Y0 -= grow; X1 += grow; Y1 += grow; const L = Math.min(46, (X1 - X0) / 4);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'square';
  for (const [x, y, dx, dy] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X0, Y1, 1, -1], [X1, Y1, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * L); ctx.stroke(); }
  ctx.restore();
}
function badge(ctx, x, y, n, col, s) { if (s <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '700 30px "Inter"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, 0, 2); ctx.restore(); }
function card(ctx, api, str, x, y, col, t, at, o = {}) {                                   // a type card that slams in on its word
  const a = api.span(t, at, at + .16, api.ease.back); if (t < at) return; const size = o.size || 40;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `700 ${size}px "Inter"`; const w = ctx.measureText(str).width + 36, h = size + 26;
  ctx.translate(x + (o.align === 'right' ? -w : 0) + w / 2, y + h / 2); ctx.rotate((o.rot || 0) * (1 - .3 * (1 - a))); const s = 1.5 - .5 * a; ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a * 1.5);
  ctx.fillStyle = 'rgba(14,12,12,.9)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, 7, h);
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 4, 2); ctx.restore();
}

// ---------- page 1: the stopwatch hand (drawn over the page's own) ----------
const WATCH = [381, 909, 36];
function watchAngle(t) {                                                                  // degrees clockwise from 12; ticks only on key-downs in G and I
  let a = 45; for (const s of ['G', 'I']) for (const k of keysOf(s)) if (k.t0 <= t) a += (k.sym === '-' ? 30 : 15) * api_.ease.back(api_.clamp((t - k.t0) / .07)); return a;
}
let api_ = null;
function stopwatch(ctx, t) {
  const [x, y, r] = WATCH; ctx.save(); ctx.fillStyle = '#e4efee'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#9fb3b4'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8); ctx.lineTo(x + Math.sin(a) * r * .95, y - Math.cos(a) * r * .95); ctx.stroke(); }
  const a = watchAngle(t) * Math.PI / 180; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - Math.sin(a) * 6, y + Math.cos(a) * 6); ctx.lineTo(x + Math.sin(a) * r * .86, y - Math.cos(a) * r * .86); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill(); ctx.restore();
}
function page1(ctx, t, horseAt) {
  ctx.drawImage(A.p1, 0, 0, PW, PH); stopwatch(ctx, t);
  const h = horseAt || [0, 0, 0]; piece(ctx, 'horse1', { dx: h[0], dy: h[1], rot: h[2] });
}

// ---------- the tape: every key-down printed, letters decoded under their marks ----------
function tape(ctx, t, api) {
  const HEAD = 1232, X0 = 400, Y = 10, Hh = 48, V = 150; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(X0, 0, X0 + 120, 0); g.addColorStop(0, 'rgba(239,230,207,0)'); g.addColorStop(1, 'rgba(239,230,207,.94)');
  ctx.fillStyle = g; ctx.fillRect(X0, Y, HEAD - X0 + 14, Hh); ctx.beginPath(); ctx.rect(X0, Y, HEAD - X0, Hh); ctx.clip();
  ctx.fillStyle = INK;
  for (const k of M.keys) { if (k.t0 > t) break; const xa = HEAD - (t - k.t0) * V, xb = HEAD - (t - Math.min(t, k.t1)) * V; if (xb < X0) continue;
    ctx.beginPath(); ctx.roundRect(xa, Y + 8, Math.max(8, xb - xa), 11, 5); ctx.fill(); }
  ctx.font = '700 18px "JetBrains Mono"'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
  for (const s of M.shots) for (const l of s.letters) { if (l.t1 > t) continue; const xa = HEAD - (t - (l.t0 + l.t1) / 2) * V; if (xa < X0 - 20) continue; ctx.fillStyle = s.name === cur(t).name ? '#d9480f' : '#4a4036'; ctx.fillText(l.ch, xa, Y + 41); }
  ctx.restore();
  ctx.save(); ctx.fillStyle = INK; ctx.fillRect(HEAD, Y - 3, 5, Hh + 6); ctx.fillStyle = press(t) > .5 ? ORANGE : '#3a332c'; ctx.beginPath(); ctx.arc(HEAD + 20, Y + Hh / 2, 8, 0, 7); ctx.fill(); ctx.restore();
}
const cur = t => { let s = M.shots[0]; for (const x of M.shots) if (t >= x.t0) s = x; return s; };

// ---------- shots ----------
function shotA(ctx, t, api) {                                                             // “In a nineteenth-century telegraph office,”
  const c = clampCam(TEMPLATES.insert(2, api.lerp(1440, 1180, api.span(t, 0, 3, api.ease.inOut)), api.lerp(810, 800, api.span(t, 0, 3)), 1 + .16 * api.span(t, 0, 3, api.ease.inOut)));
  view(ctx, c); office(ctx, t, api); return c;
}
function shotB(ctx, t, api) {                                                             // “where the air hums with the click-clack of Morse code,” — cut on every dah
  const cuts = keysOf('B').filter(k => k.sym === '-').map(k => k.t0); let n = 0; cuts.forEach((c0, i) => { if (t >= c0) n = i; });
  const u = t - cuts[n], pr = press(t);
  const ins = [
    () => { const c = clampCam(TEMPLATES.insert(2, 905, 860, 3.3 + .1 * u)); view(ctx, c); office(ctx, t, api); return c; },
    () => { const c = clampCam(TEMPLATES.insert(5, 800, 760, 2.7 + .08 * u)); view(ctx, c); ctx.drawImage(A.p5, 0, 0, PW, PH);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [x, y] of [[700, 690], [900, 660], [800, 820]]) { const g = ctx.createRadialGradient(x, y, 0, x, y, 150); g.addColorStop(0, `rgba(255,225,80,${.75 * pr})`); g.addColorStop(1, 'rgba(255,225,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 150, 300, 300); } ctx.restore();
      if (pr > .3) spark(ctx, 790, 800, 40 * pr, t); return c; },
    () => { const c = clampCam(TEMPLATES.insert(2, 1330, 650, 2.5 + .1 * u)); view(ctx, c); office(ctx, t, api);
      return c; },
    () => { const c = clampCam(TEMPLATES.insert(5, 560, 640, 2.0)); view(ctx, c); ctx.drawImage(A.p5, 0, 0, PW, PH); if (pr > .3) spark(ctx, 790, 800, 40 * pr, t); return c; },
    () => { const c = clampCam(TEMPLATES.insert(2, 1000, 840, 2.6 - .25 * api.span(u, 0, .9, api.ease.out))); view(ctx, c); office(ctx, t, api); return c; },
  ];
  return ins[Math.min(n, ins.length - 1)]();
}
function shotC(ctx, t, api) {                                                             // “two figures stand over a machine.”
  const c = clampCam(TEMPLATES.wide2(2, .03 * api.span(t, SH.C.t0, SH.C.t1)));
  view(ctx, c); office(ctx, t, api, { liftTx: pop(t, WORD.two), liftRt: pop(t, WORD.figures) });
  const [ax, ay] = toScreen(c, 450, 215), [bx, by] = toScreen(c, 2330, 195);
  badge(ctx, ax, ay + 6, '1', TX, api.span(t, WORD.two, WORD.two + .14, api.ease.back)); badge(ctx, bx, by + 6, '2', RT, api.span(t, WORD.figures, WORD.figures + .14, api.ease.back));
  const m = api.span(t, WORD.machine, WORD.machine + .18, api.ease.back); if (m > 0) brackets(ctx, c, 700, 760, 1265, 1330, ORANGE, Math.min(1, m), 30 * (1 - m));
  return c;
}
function shotD(ctx, t, api) {                                                             // “One is The Transmitter,”
  const c = clampCam({ ...TEMPLATES.single(2, 'tx2', 1.5 + .06 * api.span(t, SH.D.t0, SH.D.t1)) }); view(ctx, c); office(ctx, t, api, { liftTx: pop(t, SH.D.t0 + .04, .26) });
  const [fx] = toScreen(c, 980, 0); card(ctx, api, 'THE TRANSMITTER', facing('tx2') > 0 ? fx + 30 : fx - 30, 140, TX, t, WORD.transmitter, { align: facing('tx2') > 0 ? 'left' : 'right', rot: -.03 });
  return c;
}
function shotE(ctx, t, api) {                                                             // “representing the Transmission View of Communication.”
  const c = clampCam(TEMPLATES.insert(8, 790, 640, 1.95 + .08 * api.span(t, SH.E.t0, SH.E.t1))); view(ctx, c);
  ctx.drawImage(A.p8, 0, 0, PW, PH);
  ctx.fillStyle = '#f3e8d2'; ctx.fillRect(800, 905, 620, 395);                              // the verdict's '65/100' figure is for the Decision, not the bell
  const pr = press(t), sent = accum('E', t);
  ctx.save(); ctx.beginPath(); ctx.rect(400, 600, 745, 220); ctx.clip();                   // the inside of the pipe
  piece(ctx, 'arrow8', { dx: api.lerp(-620, 660, sent) }); ctx.restore();
  for (const [x, y, on] of [[205, 712, pr], [1278, 712, pop(t, keysOf('E').slice(-1)[0].t1 + .02, .3)]]) { if (on <= .02) continue; ctx.save(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 10; ctx.globalAlpha = on; ctx.beginPath(); ctx.arc(x, y, 70 + 26 * on, 0, 7); ctx.stroke(); ctx.restore(); }
  card(ctx, api, 'TRANSMISSION VIEW', 70, 96, TX, t, WORD.transmission, { rot: -.025 });
  card(ctx, api, 'of communication', 96, 170, '#e8e1d4', t, WORD.communication, { size: 28 });
  return c;
}
function shotF(ctx, t, api) {                                                             // “He wears a conductor's uniform” — the camera steps down him on the key
  const s = api.ease.inOut(accum('F', t)); const c = clampCam(TEMPLATES.insert(1, 470, api.lerp(470, 860, s), 2.45)); view(ctx, c); page1(ctx, t);
  if (t >= WORD.uniform) brackets(ctx, c, 120, 560, 690, 1150, TX, api.span(t, WORD.uniform, WORD.uniform + .12), 20 * (1 - api.span(t, WORD.uniform, WORD.uniform + .2)));
  return c;
}
function shotG(ctx, t, api) {                                                             // “and holds a stopwatch.”
  const c = clampCam(TEMPLATES.insert(1, 420, 880, 3.6 + .5 * api.span(t, WORD.stopwatch - .1, WORD.stopwatch + .15, api.ease.out))); view(ctx, c); page1(ctx, t);
  if (t >= WORD.stopwatch) { const [x, y] = toScreen(c, WATCH[0], WATCH[1]); const r = WATCH[2] * camK(c) * 1.45; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = TX; ctx.lineWidth = 6; ctx.globalAlpha = api.span(t, WORD.stopwatch, WORD.stopwatch + .1); ctx.beginPath(); ctx.arc(x, y, r + 30 * pop(t, WORD.stopwatch, .25), 0, 7); ctx.stroke(); ctx.restore(); }
  return c;
}
function shotH(ctx, t, api) {                                                             // “He sees communication as the movement of messages across space”
  const t0 = SH.H.t0; const c = clampCam(TEMPLATES.track(2, [[t0, 960, 830, 2.6], [t0 + 1.3, 1250, 680, 2.1], [WORD.movement + .3, 1640, 560, 1.75], [WORD.across - .1, 1500, 760, 1.12], [SH.H.t1, 1440, 790, 1.04]], t, api));
  view(ctx, c); office(ctx, t, api);
  return c;
}
function shotI(ctx, t, api) {                                                             // “for the purpose of control.”
  const c = clampCam(TEMPLATES.insert(1, 620, 685, 2.45 + .12 * api.span(t, WORD.control, WORD.control + .3, api.ease.out))); view(ctx, c);
  const ks = started('I', t), k = ks[ks.length - 1], u = k ? api.clamp((t - k.t0) / .16) : 1, side = ks.length % 2 ? 1 : -1;   // a cutout gallop: one bound per key-down
  page1(ctx, t, [8 * Math.sin(Math.PI * u), -26 * Math.sin(Math.PI * u), side * .09 * Math.sin(Math.PI * u)]);
  card(ctx, api, 'CONTROL', 820, 150, ORANGE, t, WORD.control, { size: 64, rot: -.07 });
  return c;
}
export const SHOTS = { A: shotA, B: shotB, C: shotC, D: shotD, E: shotE, F: shotF, G: shotG, H: shotH, I: shotI };

export function draw(ctx, t, api) {
  api_ = api; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0d0d10'; ctx.fillRect(0, 0, api.W, api.H);
  const s = cur(t); SHOTS[s.name](ctx, t, api); ctx.setTransform(1, 0, 0, 1, 0, 0);
  void mouthFor(api, 'tx2', t);                                                           // every figure's mouth is 'closed' this round: no one but the narrator speaks
  api.vignette(ctx, .28); tape(ctx, t, api);
}
