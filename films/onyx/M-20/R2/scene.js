// M-20 R2 "The Valentine's seed" — SCION 48 State Machines (lead) with SCION 96 Gesture and Response (support).
// Treatment: cut. Every figure is a SAM 2 cut-out from the film's own pages (assets/assets.json), standing on plates
// repainted from those pages (plates.py). Isabella and Tom are not keyframed: machine.js decides their states from the
// world's events, guards and memory; this file only stages what the machine says. Pure in t (simulate() is a
// deterministic replay computed once in setup).
import { simulate, STATES, HOME_X, TOM_X, score } from './machine.js';

const ORANGE = '#ff6b35', PINK = '#ff6fd0', TEAL = '#7fe3d2', INK = '#0b0c10';
const STREET = { x: 154, y: 268, w: 1770, h: 996, base: 1280 / 1770 };       // page-4 pixels
const ROOM = { x: 148, y: 58, w: 2585, h: 1243, base: 0.66 };                 // page-3 pixels
const FEET = 1164, TOM_FEET = 1165, VX = 1990, VY = 470;
let I = {}, C = {}, SIM, api;

const SMALLVILLE = [                                                          // the Simulacrum's stream: what happened in Smallville
  '06:58 John Lin\'s alarm rang', '07:00 John Lin woke up', '07:01 John Lin brushed his teeth', '07:04 Tom unlocked the cafe',
  '07:06 Mei Lin put the kettle on', '07:10 Eddy Lin practised piano', '07:12 the kettle boiled', '07:15 Isabella wiped the counter',
  '07:21 Klaus read about gentrification', '07:30 Maria lost at a video game', '07:33 Sam talked about the election', '07:40 a dog crossed Main St.',
  '07:44 Tom ordered a black coffee', '07:52 Carmen opened the shop', '08:00 the cafe opened', '08:03 Eddy hummed a new tune',
  '08:10 John Lin opened the pharmacy', '08:12 Isabella laughed', '08:20 a cloud passed over', '08:31 Klaus forgot his scarf',
  '08:40 Ayesha wrote a poem', '08:45 Tom swept the porch', '08:51 Mei Lin waved at Isabella', '09:00 Smallville, every minute of it',
];

export async function setup(a) {
  api = a;
  const names = ['street.jpg', 'room.jpg', 'simulacrum.png', 'isabella.png', 'tom.png', 'simulator.png', 'balloon_ifthen.png',
    'balloon_heytom.png', 'w_simulacrum.png', 'w_orb.png', 'w_isabella.png', 'w_valentine.png'];
  await Promise.all(names.map(async n => { I[n.split('.')[0]] = await api.img('assets/' + n); }));
  const cj = await api.json('cues.json');
  for (const [k, v] of Object.entries(cj)) if (k[0] !== '_') C[k] = api.lineAt(v[0]).t0 + v[1];
  SIM = simulate(C);
}

// ---------- camera: world (page px) → screen, clamped so the plate always fills the frame
function camera(ctx, P, cx, cy, z) {
  const S = P.base * z, hw = 640 / S, hh = 360 / S;
  cx = api.clamp(cx, P.x + hw, P.x + P.w - hw); cy = api.clamp(cy, P.y + hh, P.y + P.h - hh);
  const cam = { S, cx, cy, sx: x => 640 + (x - cx) * S, sy: y => 360 + (y - cy) * S, world: () => ctx.setTransform(S, 0, 0, S, 640 - cx * S, 360 - cy * S) };
  cam.world(); return cam;
}
const screen = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function shadow(ctx, x, y, rx, a = .32) { ctx.save(); ctx.fillStyle = `rgba(20,12,6,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }

// ---------- pixel-style UI pieces (screen space)
function pixBox(ctx, x, y, w, h, o = {}) {
  const n = o.notch ?? 6; ctx.save(); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.beginPath(); ctx.moveTo(x + n, y); ctx.lineTo(x + w - n, y); ctx.lineTo(x + w - n, y + n / 2); ctx.lineTo(x + w, y + n / 2); ctx.lineTo(x + w, y + h - n / 2);
  ctx.lineTo(x + w - n, y + h - n / 2); ctx.lineTo(x + w - n, y + h); ctx.lineTo(x + n, y + h); ctx.lineTo(x + n, y + h - n / 2); ctx.lineTo(x, y + h - n / 2);
  ctx.lineTo(x, y + n / 2); ctx.lineTo(x + n, y + n / 2); ctx.closePath();
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 18; }
  ctx.fillStyle = o.fill || '#fff'; ctx.fill(); ctx.shadowBlur = 0;
  if (o.stroke) { ctx.lineWidth = o.lw || 3; ctx.strokeStyle = o.stroke; ctx.stroke(); }
  ctx.restore();
}
function txt(ctx, s, x, y, o = {}) { return api.text(ctx, s, x, y, { font: 'JetBrains Mono', weight: 700, size: 14, color: '#fff', ...o }); }
function thought(ctx, x, y, w, h, lines, tail, o = {}) {           // white pixel balloon with two trailing squares toward tail
  const a = o.alpha ?? 1; if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  if (tail) { const [tx, ty] = tail, mx = x + w * .3, my = y + h; [[.45, 9], [.75, 6]].forEach(([f, r]) => { const px = api.lerp(mx, tx, f), py = api.lerp(my, ty, f);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); ctx.strokeRect(px - r, py - r, 2 * r, 2 * r); }); }
  pixBox(ctx, x, y, w, h, { fill: o.fill || '#fbfaf5', stroke: '#111', lw: 4, notch: 10, glow: o.glow, glowR: 24 });
  const size = o.size || 19; lines.forEach((l, i) => txt(ctx, l, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * size * 1.25 + size * .36, { size, color: o.color || '#141414', align: 'center' }));
  ctx.restore();
}
function cross(ctx, x, y, r, a = 1, lw = 9) {                      // red pixel ✕ stamp
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'square'; ctx.strokeStyle = '#111'; ctx.lineWidth = lw + 6;
  for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(x - r, y - r * s); ctx.lineTo(x + r, y + r * s); ctx.stroke(); }
  ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = lw; for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(x - r, y - r * s); ctx.lineTo(x + r, y + r * s); ctx.stroke(); }
  ctx.restore();
}
function bang(ctx, x, y, s, a, ch = '!', col = '#ffd23f') {         // "!" / "?" pop above a head
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  pixBox(ctx, -17, -46, 34, 46, { fill: col, stroke: '#111', lw: 3, notch: 6 }); txt(ctx, ch, 0, -12, { size: 30, color: '#111', align: 'center' }); ctx.restore();
}
function glow(ctx, x, y, r, a, col = '255,111,208') {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${.9 * a})`); g.addColorStop(.35, `rgba(${col},${.35 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
function memCard(ctx, x, y, w, m, o = {}) {                        // one entry of a memory stream
  const a = o.alpha ?? 1; if (a <= .01) return; const seed = m.seed, hi = o.hi;
  pixBox(ctx, x, y, w, 30, { fill: seed ? 'rgba(52,14,40,.93)' : 'rgba(13,15,20,.9)', stroke: hi ? ORANGE : seed ? PINK : 'rgba(127,227,210,.55)', lw: hi || seed ? 3 : 2,
    notch: 4, alpha: a, glow: seed && o.glow ? PINK : null, glowR: 14 + 16 * (o.glow || 0) });
  ctx.save(); ctx.globalAlpha *= a; txt(ctx, m.stamp, x + 10, y + 20, { size: 11, weight: 400, color: seed ? '#ffb3e6' : '#8fa3a0' });
  txt(ctx, m.text, x + 106, y + 20, { size: 13, weight: 700, color: seed ? '#ffe3f6' : '#e9f2ef' });
  if (o.bar != null) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x + w - 64, y + 11, 54, 8); ctx.fillStyle = hi ? ORANGE : TEAL; ctx.fillRect(x + w - 64, y + 11, 54 * o.bar, 8); }
  ctx.restore();
}

// ---------- the state status line (top right): who, state, and the reason the machine gives
const CHAIN = ['SLEEP', 'WAKE', 'CHECK', 'REFLECT', 'PLAN', 'WALK', 'PERCEIVE', 'RETRIEVE', 'COMPOSE', 'SPEAK'];
function status(ctx, t, s, note, tom) {
  const x = 908, y = 16, w = 356, h = tom ? 92 : 74; pixBox(ctx, x, y, w, h, { fill: 'rgba(11,12,16,.86)', stroke: 'rgba(255,107,53,.8)', lw: 2, notch: 6 });
  txt(ctx, 'ISABELLA', x + 14, y + 22, { size: 12, color: ORANGE });
  const st = s.state === 'PERCEIVE' ? 'WATCH' : s.state, fresh = api.clamp((t - s.since) / .25);
  txt(ctx, st, x + 92, y + 23, { size: 17, color: s.state === 'REFUSE' ? '#ff5a5a' : '#fff', alpha: .4 + .6 * fresh });
  const k = CHAIN.indexOf(s.state === 'REFUSE' ? 'PERCEIVE' : s.state);
  CHAIN.forEach((c, i) => { ctx.fillStyle = i < k ? 'rgba(255,107,53,.55)' : i === k ? ORANGE : 'rgba(255,255,255,.18)'; ctx.fillRect(x + 220 + i * 13, y + 13, 9, 9); });
  if (note) txt(ctx, note, x + 14, y + 47, { size: 12, weight: 400, color: '#cfd6d4' });
  if (s.intention) txt(ctx, 'intention: ' + s.intention, x + 14, y + 64, { size: 12, weight: 400, color: '#ffc7a8' });
  if (tom) { txt(ctx, 'TOM', x + 14, y + 83, { size: 12, color: '#9fc3ff' }); txt(ctx, tom, x + 92, y + 83, { size: 12, color: '#fff' }); }
}

export function draw(ctx, t) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1280, 720);
  if (t < C.room) shot1(ctx, t); else if (t < C.street) shotRoom(ctx, t); else shotStreet(ctx, t);
  screen(ctx); api.vignette(ctx, .35);
}

// ===== SHOT 1 · the street: the Simulacrum and her swirling log; the Simulator's loop (0 → "Watch this")
function shot1(ctx, t) {
  const k = api.key(t, [[0, [560, 790, 1.42]], [C.repr, [585, 790, 1.38]], [C.noscript - .1, [600, 790, 1.36]], [C.noscript + 1.3, [830, 780, 1.1]],
    [C.boring - .2, [880, 785, 1.1]], [C.watch, [860, 785, 1.12]], [C.room, [600, 760, 1.55]]]);
  const cam = camera(ctx, STREET, k[0], k[1], k[2]);
  ctx.drawImage(I.street, STREET.x, STREET.y, STREET.w, STREET.h);
  // Tom at his door (IDLE): breathes
  shadow(ctx, TOM_X, TOM_FEET, 95); api.sprite(ctx, I.tom, { x: TOM_X, y: TOM_FEET, pivot: [.5, 1], sy: 1 + .006 * Math.sin(t * 2.3) });
  // the Simulator: one state, one loop, period exactly 1 s — the same hop and the same flash forever
  const p = ((t - .25) % 1 + 1) % 1, hop = p < .12 ? -9 : 0;
  shadow(ctx, HOME_X, FEET, 150); api.sprite(ctx, I.simulator, { x: HOME_X, y: FEET + hop, pivot: [.5, 1], scale: .82, flip: true });
  // swirl centre and the Simulacrum
  const rise = api.span(t, C.this, C.room, api.ease.inOut) * 40, bob = 6 * Math.sin(t * 2.4) - rise;
  const shake = .045 * Math.sin((t - C.boring) * 14) * api.pulse(t, C.boring, C.boring + .8, .12);
  const ox = 663, oy = 788 + bob, sw = api.span(t, C.stream, C.swirl + 2.4, api.ease.out) * (1 - api.span(t, C.watch + .2, C.room, api.ease.in));
  const dim = 1 - .45 * api.pulse(t, C.boring - .1, C.watch, .25);
  const cards = swirlCards(t, 760, 640, sw, dim, ox, oy);
  cards.filter(c => c.back).forEach(c => c.draw(ctx));
  shadow(ctx, 470, 1104, 120, .22);
  api.sprite(ctx, I.simulacrum, { x: 512, y: 1098 + bob, pivot: [.5, 1], rot: shake + .05 * api.span(t, C.this, C.room) });
  glow(ctx, ox, oy, 70 + 30 * Math.sin(t * 3) + 160 * api.pulse(t, C.stream - .1, C.stream + .7, .2) + 900 * api.span(t, C.this + .2, C.room, api.ease.in), .8);
  cards.filter(c => !c.back).forEach(c => c.draw(ctx));
  // the Simulator's script, from "She holds no script": IF TIME=7:00 THEN WAKEUP, flashing on his beat
  // (ease.back(0) is 2e-16, not 0: gate on the clock, not on the eased value, or anything tied to it shows before its cue)
  const sIn = t < C.noscript ? 0 : api.span(t, C.noscript, C.noscript + .45, api.ease.back);
  if (sIn > 0) { if (p < .12) glow(ctx, 1040, 600 + hop * .5, 150 * sIn, .55, '255,107,53');           // the beat: a warm pulse behind it
    api.sprite(ctx, I.balloon_ifthen, { x: 1040, y: 600 + hop * .5, pivot: [.5, .5], scale: .5 * sIn }); }
  screen(ctx);
  // labels in the page's own lettering style
  const nA = api.pulse(t, C.name - .1, C.noscript + 2.5, .3);
  if (nA > 0) { txt(ctx, 'THE SIMULACRUM', cam.sx(560) + 10, cam.sy(640), { size: 34, stroke: '#111', strokeW: 8, alpha: nA });
    txt(ctx, 'generative agents + LLMs', cam.sx(560) + 12, cam.sy(640) + 30, { size: 17, weight: 400, color: '#ffd6ef', stroke: '#111', strokeW: 5, alpha: nA * api.span(t, C.repr, C.repr + .4) }); }
  const mA = api.span(t, C.noscript + .9, C.noscript + 1.4) * (1 - api.span(t, C.watch, C.watch + .4));
  if (mA > 0) txt(ctx, 'THE SIMULATOR', cam.sx(HOME_X + 170), cam.sy(860), { size: 20, stroke: '#111', strokeW: 6, alpha: mA * .9 });
  const msA = api.span(t, C.stream + .2, C.stream + .8) * (1 - api.span(t, C.boring - .4, C.boring));
  if (msA > 0) txt(ctx, 'MEMORY STREAM', cam.sx(ox) + 30, cam.sy(oy) + 50, { size: 18, color: PINK, stroke: '#111', strokeW: 6, alpha: msA });
  // the flash that carries "Watch this" into the whisper
  const fl = api.span(t, C.room - .35, C.room); if (fl > 0) { ctx.fillStyle = `rgba(255,190,235,${fl * .85})`; ctx.fillRect(0, 0, 1280, 720); }
}
function swirlCards(t, cx, cy, grow, dim, ox, oy) {
  const out = [];
  SMALLVILLE.forEach((s, i) => {
    const born = C.stream + i * .17, a = api.span(t, born, born + .35) * dim; if (a <= 0 || grow <= 0) return;
    const th = i * .9 + (t - C.stream) * (.42 - .22 * (1 - dim)), r = (70 + i * 13) * grow, out1 = api.span(t, born, born + .6, api.ease.out);
    const x = api.lerp(ox, cx + Math.cos(th) * r * 1.5, out1), y = api.lerp(oy, cy + Math.sin(th) * r * .5, out1), back = Math.sin(th) < 0;
    out.push({ back, draw: ctx => { ctx.save(); ctx.globalAlpha = a * (back ? .6 : 1); ctx.font = '700 16px "JetBrains Mono"'; const w = ctx.measureText(s).width;
      ctx.fillStyle = 'rgba(20,10,24,.74)'; ctx.fillRect(x - w / 2 - 6, y - 14, w + 12, 20); ctx.fillStyle = i === SMALLVILLE.length - 1 ? '#fff' : back ? '#d9b3cf' : '#ffe6f6';
      ctx.textAlign = 'center'; ctx.fillText(s, x, y + 1); ctx.restore(); } });
  });
  return out;
}

// ===== SHOTS 2–3 · the room: one whisper; the commands she does not use; the seed planted in the stream
function shotRoom(ctx, t) {
  const z = api.lerp(1.0, 1.07, api.span(t, C.room, C.street));
  const cam = camera(ctx, ROOM, 1230, 760, z);
  ctx.drawImage(I.room, ROOM.x, ROOM.y, ROOM.w, ROOM.h);
  const lean = .032 * api.span(t, C.whisper, C.whisper + 1.3, api.ease.inOut) * (1 - api.span(t, C.valentine + .3, C.valentine + 1.5, api.ease.inOut));
  const no = .03 * Math.sin((t - C.script_x) * 15) * api.pulse(t, C.script_x, C.script_x + .7, .1) + .03 * Math.sin((t - C.pm_word) * 15) * api.pulse(t, C.pm_word, C.pm_word + .7, .1);
  const bob = 4 * Math.sin(t * 2.2);
  api.sprite(ctx, I.w_simulacrum, { x: 889.5, y: 1309 + bob, pivot: [.5, 1], rot: lean + no, scale: 1 / .9967 });
  const recv = .012 * api.pulse(t, C.ear, C.ear + 1.2, .3);               // Isabella only barely receives: she is asleep
  api.sprite(ctx, I.w_isabella, { x: 1840.5, y: 1308, pivot: [.5, 1], sy: 1 + .005 * Math.sin(t * 1.9), rot: -recv });
  // the orb: from her hand to Isabella's ear (the one whisper)
  const u = api.span(t, C.whisper + .5, C.ear, api.ease.inOut), hx = 1426 + lean * 500, hy = 811 + bob;
  const ex = 1748, ey = 738, mx = 1640, my = 560;
  const bx = (1 - u) * (1 - u) * hx + 2 * u * (1 - u) * mx + u * u * ex, by = (1 - u) * (1 - u) * hy + 2 * u * (1 - u) * my + u * u * ey;
  const oa = 1 - api.span(t, C.ear - .15, C.ear + .1);
  if (oa > 0) { glow(ctx, bx, by, 150 * (1 - .7 * u), .6 * oa); api.sprite(ctx, I.w_orb, { x: bx, y: by, pivot: [.5, .5], scale: 1 - .85 * u, alpha: oa }); }
  glow(ctx, ex, ey, 120, .9 * api.pulse(t, C.ear - .05, C.ear + .6, .25));
  // her thought, unformed: "Valentine Party?" — then it shrinks into a seed and drops into the stream
  const vIn = api.span(t, C.valentine, C.valentine + .5, api.ease.back), vOut = api.span(t, C.seed - .1, C.seed + .35, api.ease.in);
  if (vIn > 0 && vOut < 1) api.sprite(ctx, I.w_valentine, { x: VX, y: VY + 6 * Math.sin(t * 2), pivot: [.5, .5], scale: .42 * vIn * (1 - vOut), alpha: .92 * (1 - vOut) });
  // night
  screen(ctx); ctx.fillStyle = 'rgba(16,22,64,.30)'; ctx.fillRect(0, 0, 1280, 720);
  cam.world();
  // the Simulator's way, not used: a script, then a PARTY MODE switch — each crossed out and dropped
  const sA = api.span(t, C.script_off, C.script_off + .35, api.ease.out), sF = api.span(t, C.script_x + .35, C.partymode, api.ease.in);
  if (sA > 0 && sF < 1) { api.sprite(ctx, I.balloon_ifthen, { x: 760 - 200 * (1 - sA), y: 470 + 500 * sF, pivot: [.5, .5], scale: .62, rot: .5 * sF, alpha: 1 - sF });
    screen(ctx); cross(ctx, cam.sx(760), cam.sy(470 + 500 * sF), 60, api.span(t, C.script_x, C.script_x + .12) * (1 - sF)); cam.world(); }
  screen(ctx);
  const pA = api.span(t, C.partymode, C.partymode + .35, api.ease.back), pF = api.span(t, C.pm_word + .5, C.plant - .1, api.ease.in);
  if (pA > 0 && pF < 1) {
    const x = cam.sx(1390) - 130, y = cam.sy(560) + 260 * pF; ctx.save(); ctx.translate(x + 130, y + 45); ctx.rotate(-.35 * pF); ctx.scale(pA, pA); ctx.translate(-x - 130, -y - 45);
    pixBox(ctx, x, y, 260, 90, { fill: '#cfe3f2', stroke: '#111', lw: 4, alpha: 1 - pF });
    ctx.globalAlpha = 1 - pF; txt(ctx, 'PARTY MODE', x + 18, y + 36, { size: 22, color: '#14324a' });
    ctx.fillStyle = '#5c6b77'; ctx.fillRect(x + 18, y + 52, 74, 24); ctx.fillStyle = '#e9eef2'; ctx.fillRect(x + 20, y + 54, 30, 20); txt(ctx, 'OFF', x + 104, y + 71, { size: 16, color: '#14324a' });
    txt(ctx, 'IF-THEN', x + 170, y + 71, { size: 13, color: '#46637a' }); ctx.restore();
    cross(ctx, x + 130, y + 45, 46, api.span(t, C.pm_word, C.pm_word + .12) * (1 - pF));
  }
  // the memory stream opens; the seed falls into it and becomes an entry
  const S = SIM.at(t), mem = SIM.memory, colA = api.span(t, C.plant, C.plant + .5);
  const colX = 440, colY = 118, cw = 430;
  if (colA > 0) {
    txt(ctx, 'ISABELLA · MEMORY STREAM', colX, colY - 12, { size: 13, color: TEAL, alpha: colA });
    mem.forEach((m, i) => { const born = m.seed ? m.t : C.plant + i * .08; const a = colA * api.span(t, born, born + .25);
      memCard(ctx, colX, colY + i * 36 + (m.seed ? 10 * (1 - api.span(t, born, born + .3, api.ease.back)) : 0), cw, m, { alpha: a, glow: m.seed ? api.pulse(t, C.stream2 - .1, C.stream2 + .8, .2) : 0 }); });
    const ins = mem.find(m => m.seed); const fall = api.span(t, C.seed + .05, ins.t, api.ease.in);   // the seed: from her thought to its slot
    if (fall > 0 && fall < 1) { const sx = api.lerp(cam.sx(VX), colX + cw / 2, fall), sy = api.lerp(cam.sy(VY), colY + 5 * 36 + 15, fall);
      glow(ctx, sx, sy, 40, 1); ctx.fillStyle = PINK; ctx.fillRect(sx - 6, sy - 6, 12, 12); ctx.strokeStyle = '#111'; ctx.lineWidth = 2; ctx.strokeRect(sx - 6, sy - 6, 12, 12); }
  }
  // what the machine says while she sleeps
  let note = null;
  if (t >= C.script_x && t < C.partymode + .3) note = 'script: no edge from SLEEP — ignored';
  else if (t >= C.pm_word && t < C.plant) note = 'PARTY MODE: no such state — ignored';
  else if (t >= C.seed + .55) note = 'memory += "Valentine\'s Day party" (imp. 8)';
  else if (t >= C.ear) note = 'whisper received: no action while asleep';
  status(ctx, t, S, note);
  txt(ctx, 'ISABELLA', cam.sx(1610), cam.sy(640), { size: 22, stroke: '#111', strokeW: 6, align: 'center', alpha: api.pulse(t, C.isabella - .1, C.isabella + 2.6, .25) * (1 - colA) });
  const fo = api.span(t, C.street - .25, C.street); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo * .6})`; ctx.fillRect(0, 0, 1280, 720); }
}

// ===== SHOT 4 · the street, morning: wake, check, reflect (the hold), plan, walk, see Tom, refuse greet(), retrieve, speak
function shotStreet(ctx, t) {
  const S = SIM.at(t), x = S.x;
  const k = api.key(t, [[C.street, [1045, 800, 1.18]], [C.walk + .1, [1055, 800, 1.18]], [C.sees + .2, [1330, 805, 1.2]], [C.retrieve, [1335, 805, 1.22]],
    [C.hey, [1335, 815, 1.28]], [48.5, [1340, 818, 1.31]]]);
  const cam = camera(ctx, STREET, k[0], k[1], k[2]);
  ctx.drawImage(I.street, STREET.x, STREET.y, STREET.w, STREET.h);
  const st = S.state, since = S.since, ws = SIM.trace.find(r => r.to === 'WAKE').t;
  // the Simulacrum watches from the left; her orb answers when Isabella holds the seed
  // once Isabella sets off on her own plan the ghost withdraws: she drifts back and dissolves, wholly gone before the
  // camera's push-in would cut her at the frame edge (repair: she used to stay, cropped to a hand, to the last frame)
  const gone = api.span(t, C.walk - .3, C.walk + .9, api.ease.inOut);
  if (gone < 1) { const sb = 5 * Math.sin(t * 2.4) - 30 * gone, gx = -70 * gone; shadow(ctx, 470 + gx, 1104, 120, .22 * (1 - gone));
    api.sprite(ctx, I.simulacrum, { x: 512 + gx, y: 1098 + sb, pivot: [.5, 1], alpha: 1 - gone });
    glow(ctx, 663 + gx, 788 + sb, 60 + 20 * Math.sin(t * 3) + 120 * api.pulse(t, C.reflect, C.want + .6, .4) + 90 * api.pulse(t, C.walk - .4, C.walk + .2, .2), .75 * (1 - gone)); }
  // Tom: IDLE → NOTICE (leans toward her) → LISTEN → CONSIDER (his answer belongs to the next round)
  const tomLean = S.tom === 'IDLE' ? 0 : S.tom === 'NOTICE' ? -.02 : -.035;
  shadow(ctx, TOM_X, TOM_FEET, 95); api.sprite(ctx, I.tom, { x: TOM_X, y: TOM_FEET, pivot: [.5, 1], rot: tomLean * api.span(t, SIM.trace.find(r => r.to === 'PERCEIVE').t, SIM.trace.find(r => r.to === 'PERCEIVE').t + .4), sy: 1 + .006 * Math.sin(t * 2.3) });
  // Isabella
  const awake = api.span(t, ws, ws + .6), hop = -16 * api.pulse(t, ws, ws + .3, .12);
  const walking = S.moving, ph = (t - since) * 4.2, step = walking ? -Math.abs(Math.sin(ph * Math.PI)) * 9 : 0;
  const breath = (st === 'REFLECT' ? 0 : 1) * .006 * Math.sin(t * 2.1);                       // the hold: even her breathing stops
  const gazeUp = (st === 'CHECK' || st === 'REFLECT') ? -.025 * api.span(t, since, since + .4) : 0;
  const tug = st === 'PERCEIVE' || st === 'REFUSE' ? api.pulse(t, C.greet_word - .05, C.greet_word + .18, .05) : 0;
  const resist = st === 'REFUSE' ? -.05 * api.span(t, since + .1, since + .35, api.ease.out) * (1 - api.span(t, since + .7, since + 1.2)) : 0;
  const ix = x + 8 * tug + (walking ? 0 : 0), rot = gazeUp + .035 * tug + resist + (walking ? .03 * Math.sin(ph * Math.PI) : 0);
  shadow(ctx, ix, FEET, 82);
  ctx.save(); if (awake < 1) ctx.filter = `grayscale(${.9 * (1 - awake)}) brightness(${.55 + .45 * awake})`;
  api.sprite(ctx, I.isabella, { x: ix, y: FEET + hop + step, pivot: [.5, 1], rot, sy: 1 + breath }); ctx.restore();
  // greet(): a command on strings from above, strings to her shoulders; she leans away, the strings snap, it falls
  const gIn = api.span(t, C.greet, C.greet + .55, api.ease.out), snap = api.span(t, C.snap, C.snap + .1), gFall = api.span(t, C.snap, C.snap + .8, api.ease.in);
  const chipX = x + 10 - 330 * gFall, chipY = api.lerp(330, 600, gIn) + 420 * gFall;
  if (gIn > 0 && gFall < 1) {
    ctx.save(); ctx.strokeStyle = 'rgba(235,235,235,.85)'; ctx.lineWidth = 2.5;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(chipX + s * 70, 330); ctx.lineTo(chipX + s * 70, chipY - 30); ctx.stroke();   // strings from the sky
      if (snap < 1) { const sx = ix + s * 52, sy = 905; ctx.beginPath(); ctx.moveTo(chipX + s * 70, chipY + 30);
        const sag = 40 * (1 - tug) * (1 - api.span(t, C.greet_word, C.greet_word + .1)); ctx.quadraticCurveTo((chipX + s * 70 + sx) / 2, (chipY + sy) / 2 + sag, sx, sy); ctx.stroke(); }
      else { const d = 120 * gFall + 30; ctx.beginPath(); ctx.moveTo(chipX + s * 70, chipY + 30); ctx.lineTo(chipX + s * 85, chipY + 30 + d); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ix + s * 52, 905); ctx.lineTo(ix + s * 64, 905 - 40 + 140 * gFall); ctx.stroke(); } }
    ctx.restore();
  }
  // the memory stream above her head (her persistent world data)
  screen(ctx);
  const mem = SIM.memory.filter(m => !m.seed || m.t <= t), cx = cam.sx(x), headY = cam.sy(726 + hop + step);
  const pT = SIM.trace.find(r => r.to === 'PERCEIVE').t, attend = .65 * api.pulse(t, pT, SIM.trace.find(r => r.to === 'RETRIEVE').t, .3);   // eyes on Tom, not on memory
  const colA = api.span(t, C.check, C.check + .4) * (1 - .45 * api.span(t, C.hey, C.hey + .6)) * (1 - attend), cw = 430;
  const colX = api.clamp(cx - cw / 2 - 40, 16, 1280 - cw - 16), colTop = Math.max(40, headY - 40 - 36 * (mem.length + 1));
  const ret = SIM.trace.find(r => r.to === 'RETRIEVE').t, retOn = api.span(t, ret, ret + .7), winner = SIM.world.retrieved;
  if (colA > 0) {
    txt(ctx, 'ISABELLA · MEMORY', colX, colTop - 8, { size: 12, color: TEAL, alpha: colA });
    mem.forEach((m, i) => { const born = C.check + i * .12, a = colA * api.span(t, born, born + .3);
      const focus = st === 'REFLECT' || st === 'PLAN' ? (m.seed ? 1 : .35) : 1, sc = score(m, ret);
      const fly = m === winner ? api.span(t, ret + 1.0, ret + 1.6, api.ease.in) : 0;
      if (fly >= 1) return;
      memCard(ctx, api.lerp(colX, cx - cw / 2, fly), api.lerp(colTop + i * 36, headY + 10, fly), cw * (1 - .7 * fly), m,
        { alpha: a * (t > ret && m !== winner ? 1 - .5 * retOn : focus) * (1 - fly), glow: m.seed ? api.pulse(t, C.reflect, C.plans, .3) : 0,
          hi: m === winner && t > ret + .5, bar: t > ret ? sc.total * api.span(t, ret + .05 * i, ret + .6 + .05 * i) : null }); });
  }
  // REFLECT → the thought; PLAN → the list (right of the stream)
  const bx = 930, by = 124;
  const thA = api.span(t, C.want, C.want + .3, api.ease.back) * (1 - api.span(t, C.plans - .1, C.plans + .2));
  if (thA > 0) thought(ctx, bx, by, 300, 96, ['I WANT TO THROW', 'A PARTY.'], [cx + 30, headY - 10], { alpha: Math.min(1, thA), glow: 'rgba(255,111,208,.6)' });
  const plA = api.span(t, C.plans, C.plans + .3, api.ease.back) * (1 - .55 * api.span(t, C.sees, C.sees + .5));
  if (plA > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, plA); pixBox(ctx, bx, by, 260, 112, { fill: '#fbfaf5', stroke: '#111', lw: 4, notch: 10 });
    txt(ctx, 'PLAN · FEB 14', bx + 16, by + 30, { size: 17, color: ORANGE });
    [['decorations', C.decor], ['guests', C.guests]].forEach(([s, c], i) => { const a = api.span(t, c, c + .25); ctx.globalAlpha = Math.min(1, plA) * a;
      ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.strokeRect(bx + 18, by + 47 + i * 30, 16, 16); txt(ctx, 'I need ' + s, bx + 46, by + 61 + i * 30, { size: 16, color: '#141414' }); });
    ctx.restore(); }
  // waking "!", seeing Tom "!", the attention line, the refusal, the dialogue being composed, the balloon
  bang(ctx, cx + 6, headY - 14, api.span(t, ws, ws + .2, api.ease.back), api.pulse(t, ws, ws + .9, .15));
  const pt = SIM.trace.find(r => r.to === 'PERCEIVE').t;
  bang(ctx, cx + 6, headY - 14, api.span(t, pt, pt + .2, api.ease.back), api.pulse(t, pt, pt + .9, .15));
  const att = api.pulse(t, pt + .05, C.greet + .3, .2);
  if (att > 0) { ctx.save(); ctx.globalAlpha = att * .9; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + 22, headY + 52); ctx.lineTo(cam.sx(TOM_X) - 20, cam.sy(780)); ctx.stroke(); ctx.restore(); }
  if (gIn > 0 && gFall < 1) {                                                     // the command chip (screen space, over the strings)
    const X = cam.sx(chipX), Y = cam.sy(chipY), red = snap > 0 || api.pulse(t, C.greet_word, C.snap, .05) > .5 && Math.floor(t * 12) % 2 === 0;
    ctx.save(); ctx.translate(X, Y); ctx.rotate(-.9 * gFall); ctx.translate(-X, -Y);
    pixBox(ctx, X - 105, Y - 26, 210, 52, { fill: snap > 0 ? '#f2c4c4' : '#cfe3f2', stroke: '#111', lw: 4 });
    txt(ctx, snap > 0 ? 'REFUSED' : '▶ RUN greet()', X, Y + 7, { size: 18, color: snap > 0 ? '#a01010' : '#14324a', align: 'center' });
    if (snap > 0) { ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 10, Y - 26); ctx.lineTo(X + 6, Y - 4); ctx.lineTo(X - 6, Y + 8); ctx.lineTo(X + 8, Y + 26); ctx.stroke(); }
    ctx.restore();
  }
  const typing = st === 'COMPOSE' ? 1 : 0;
  if (typing) { const a = api.span(t, since, since + .2); ctx.save(); ctx.globalAlpha = a; pixBox(ctx, cx - 4, headY - 70, 86, 44, { fill: '#fbfaf5', stroke: '#111', lw: 3, notch: 8 });
    for (let i = 0; i < 3; i++) { ctx.fillStyle = '#111'; ctx.fillRect(cx + 14 + i * 20, headY - 52 - 5 * Math.max(0, Math.sin((t - since) * 8 - i)), 9, 9); } ctx.restore(); }
  if (st === 'SPEAK') {                                                         // the page's own balloon, tail tip above her head
    const a = api.span(t, since, since + .35, api.ease.back), b = I.balloon_heytom, s = cam.S * .76;
    api.sprite(ctx, b, { x: cx - 8, y: headY - 6, pivot: [.45, .98], scale: s * a });
  }
  if (S.tom === 'CONSIDER') bang(ctx, cam.sx(TOM_X) + 10, cam.sy(712) - 8, api.span(t, C.hey + 2.0, C.hey + 2.25, api.ease.back), 1, '?', '#9fd0ff');
  // morning light over the wake
  const warm = 1 - api.span(t, C.street + .2, C.street + 2.6); if (warm > 0) { ctx.fillStyle = `rgba(255,170,90,${.22 * warm})`; ctx.fillRect(0, 0, 1280, 720); ctx.fillStyle = `rgba(10,14,40,${.35 * (1 - awake)})`; ctx.fillRect(0, 0, 1280, 720); }
  // status line
  let note = null; const r = SIM.refusals[0];
  if (st === 'SLEEP') note = 'clock: dawn';
  else if (st === 'WAKE') note = 'woke: no script ran';
  else if (st === 'CHECK') note = `memory: ${mem.length} entries · 1 unreflected (imp. 8)`;
  else if (st === 'REFLECT') note = `holding — window ${STATES.REFLECT.minDwell}s before any plan`;
  else if (st === 'PLAN') note = 'guard: intention = party → plan';
  else if (st === 'WALK') note = 'goal: the cafe';
  else if (st === 'PERCEIVE' && t < C.greet_word) note = 'sees Tom · no memory retrieved yet';
  else if (st === 'REFUSE' || (st === 'PERCEIVE' && t >= C.greet_word)) note = 'greet() refused: ' + r.reason;
  else if (st === 'RETRIEVE') note = `best match: "${winner.text}"`;
  else if (st === 'COMPOSE') note = 'guard: retrieved ✓ · plan needs guests ✓';
  else if (st === 'SPEAK') note = 'speaks — the answer is Tom\'s to give';
  status(ctx, t, S, note, S.tom === 'IDLE' ? 'IDLE' : S.tom === 'NOTICE' ? 'NOTICE — watching her' : S.tom === 'LISTEN' ? 'LISTEN' : 'CONSIDER');
}
