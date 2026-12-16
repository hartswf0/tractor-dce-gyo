// films/onyx/M-12/DEC/scene.js — M-12 · DEC "Decision" · SCION 43 Collage Graph Rewriting (board treatment).
// Three of the film's verdict pages, used whole as storyboard frames: page 9 (the scores), page 12 (the Bishop's fallen
// plaque 'SLAB: A THING'), page 11 (the Foreman's toolbox). The scores land on the spoken numbers; the FAIL verdict loosens
// the Bishop's plaque; the Foreman's footfall knocks it off its stone; it breaks into noun and predicate, the predicate
// crumbles, the noun is retyped from 'SLAB:' to 'SLAB!', takes a handle, and drops into the toolbox as a tool.
// The graph, the rules and the event contracts live in graph.js; this file only stages and draws them.
import { cues, events, graphAt, RULES, PB, QUAD } from './graph.js';

const PW = 2881, PH = 1621, COVER = Math.max(1280 / PW, 720 / PH);
const BISHOP_C = '#ffb347', FOREMAN_C = '#6fc3ff', ORANGE = '#ff6b35';   // the film's pair colours (R3, R4) and the house orange
let P = {}, A, c, EV, JOINT, HC;

export async function setup(api) {
  const L = ['plate9.jpg', 'plate11.jpg', 'plate12.jpg', 'score35.png', 'score92.png', 'head.png', 'head_x.png', 'front11.png', 'foreman12.png'];
  for (const f of L) P[f.split('.')[0]] = await api.img('assets/' + f);
  A = await api.json('assets/assets.json');
  P.chunks = await Promise.all(A.pieces.plaque.chunks.map(k => api.img('assets/' + k.file)));
  c = cues(api.lineAt(-2)); EV = events(c);
  HC = A.pieces.plaque.head_centroid.map((v, i) => v - PB[i]);           // head centroid, plaque-frame px
  JOINT = [250, 200];                                                      // where the handle meets the noun half (plaque-frame px)
}

// ---------- camera: page px centre + zoom (1 = whole page), clamped inside the page ----------
function camera(ctx, api, cx, cy, z, sh = [0, 0]) {
  const s = COVER * z, hw = api.W / 2 / s, hh = api.H / 2 / s;
  cx = api.clamp(cx, hw, PW - hw); cy = api.clamp(cy, hh, PH - hh);
  ctx.setTransform(s, 0, 0, s, api.W / 2 - cx * s + sh[0], api.H / 2 - cy * s + sh[1]); return s;
}
const shake = (api, t, t0, amp, dur = .35, seed = 1) => { if (t < t0 || t > t0 + dur) return [0, 0]; const k = 1 - (t - t0) / dur, f = 38;
  return [amp * k * k * api.noise((t - t0) * f, seed), amp * k * k * api.noise((t - t0) * f, seed + 9)]; };
const addShake = (...s) => s.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
const bump = (t, t0, d = .5) => t < t0 ? 0 : Math.exp(-(t - t0) / d * 3) * Math.sin(Math.min(1, (t - t0) / d) * Math.PI * 2.5 + Math.PI / 2) * (t - t0 < d * 3 ? 1 : 0);

// a piece placed by: page position of its pivot, rotation, scale x/y, local pivot (px in the plaque frame)
function piece(ctx, im, px, py, rot, sx, sy, lx, ly, alpha = 1) {
  ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(sx, sy); ctx.translate(-lx, -ly); ctx.globalAlpha *= alpha; ctx.drawImage(im, 0, 0); ctx.restore();
}
function dust(ctx, api, x, y, t, t0, n, spread, seed, col = '200,170,120', life = .7, rise = 60) {
  if (t < t0 || t > t0 + life) return; const r = api.rand(seed), k = (t - t0) / life;
  for (let i = 0; i < n; i++) { const a = r() * Math.PI - Math.PI, v = spread * (.4 + r()), rr = 18 + 40 * r();
    const px = x + Math.cos(a) * v * api.ease.out(k), py = y + Math.sin(a) * v * .35 * api.ease.out(k) - rise * k * r();
    ctx.fillStyle = `rgba(${col},${(.55 * (1 - k)).toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, rr * (1 + k * 1.6), 0, Math.PI * 2); ctx.fill(); }
}
function glow(ctx, x, y, r, a, col = '255,200,110') {
  if (a <= .002) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}

// ---------- the tool: noun half (head) on a handle; drawn about the joint ----------
function handle(ctx, len, w) {
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#6b3f1d'); g.addColorStop(.45, '#b77a43'); g.addColorStop(1, '#5a3315');
  ctx.fillStyle = g; ctx.strokeStyle = '#1d120a'; ctx.lineWidth = 6; ctx.beginPath();
  ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w * .42, len); ctx.quadraticCurveTo(0, len + 14, -w * .42, len); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,20,8,.55)'; ctx.lineWidth = 3; for (const [a, b] of [[-.18, .35], [.12, .7], [-.05, .9]]) { ctx.beginPath(); ctx.moveTo(w * a, len * (b - .25)); ctx.lineTo(w * a * .8, len * b); ctx.stroke(); }
  ctx.fillStyle = '#3a3633'; ctx.strokeStyle = '#111'; ctx.lineWidth = 4; ctx.beginPath(); ctx.rect(-w * .62, -6, w * 1.24, 30); ctx.fill(); ctx.stroke();   // iron collar
}
function bang(ctx, api, t, k = 1) {               // the typed '!': carved like the plaque's own serif italic
  if (t < c.retype) return; const s = api.span(t, c.retype, c.retype + .14, api.ease.out), sc = 1.9 - .9 * s;
  ctx.save(); ctx.translate(326, 186); ctx.scale(sc, sc); ctx.font = 'italic 700 92px "Merriweather"'; ctx.textAlign = 'center'; ctx.globalAlpha *= Math.min(1, s * 2) * k;
  ctx.fillStyle = 'rgba(255,240,205,.55)'; ctx.fillText('!', 3, 3); ctx.fillStyle = '#35261a'; ctx.fillText('!', 0, 0); ctx.restore();
}
function tool(ctx, api, t, x, y, rot, k, handleLen, handleIn = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  if (handleLen > 0) { ctx.save(); ctx.translate(0, -8 + (1 - handleIn) * 60); ctx.globalAlpha *= Math.min(1, handleIn * 3); handle(ctx, handleLen, 46); ctx.restore(); }
  ctx.translate(-JOINT[0], -JOINT[1]); ctx.drawImage(t >= c.retype - .04 ? P.head_x : P.head, 0, 0); bang(ctx, api, t); ctx.restore();
}

// ---------- rule captions: the graph trace, on screen, in the film's mono ----------
const CAPS = () => [
  [c.five + .05, c.cut12 + .05, ['verdict', 'BISHOP 35 FAIL', ' -> his plaques loosen'], BISHOP_C],
  [c.hit, c.split, ['rule exit', 'plaque', ' leaves the stone'], ORANGE],
  [c.split, c.retype - .05, ['rule split', 'SLAB: | A THING', ' -> noun + rubble'], ORANGE],
  [c.retype, c.merge, ['rule retype', 'SLAB:', ' -> SLAB!'], ORANGE],
  [c.merge, c.cut11 + .02, ['rule merge', 'SLAB! + handle', ' -> tool'], ORANGE],
  [c.enter - .02, 9.1, ['rule enter', 'tool', ' -> the Foreman\'s toolbox'], FOREMAN_C],
];
function caption(ctx, api, t) {
  const cap = CAPS().find(([a, b]) => t >= a && t < b); if (!cap) return; const [a, b, [tag, sub, rest], col] = cap;
  const n = Math.floor(api.clamp((t - a) / .25) * (sub.length + rest.length)), shown = (sub + rest).slice(0, n), al = api.clamp((b - t) / .12) * api.clamp((t - a) / .06);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = al; ctx.font = '700 15px "JetBrains Mono"'; const tw = ctx.measureText(tag.toUpperCase()).width;
  ctx.font = '400 22px "JetBrains Mono"'; const w = Math.max(tw, ctx.measureText(sub + rest).width) + 40;
  const X = api.W - 26 - w, Y = t < api.lineAt(-2).t1 + .1 ? 24 : api.H - 24 - 70; ctx.fillStyle = 'rgba(8,8,10,.8)'; ctx.beginPath(); ctx.roundRect(X, Y, w, 70, 6); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(X, Y, 4, 70);
  ctx.font = '700 15px "JetBrains Mono"'; ctx.fillText(tag.toUpperCase(), X + 18, Y + 22);
  ctx.font = '400 22px "JetBrains Mono"'; ctx.fillStyle = '#f4f1ea'; ctx.fillText(shown.slice(0, sub.length), X + 18, Y + 54);
  if (shown.length > sub.length) { const sw = ctx.measureText(sub).width; ctx.fillStyle = '#c9c2b8'; ctx.fillText(shown.slice(sub.length), X + 18 + sw, Y + 54); }
  ctx.restore();
}

// ---------- shot 1: page 9, the scores land on the numbers ----------
function shot9(ctx, t, api) {
  const k = api.key, cam = k(t, [[0, [1440, 810, 1.0]], [c.decision, [1440, 810, 1.0]], [c.decision + .7, [1460, 830, 1.13]],
    [c.foreman, [1500, 800, 1.16]], [c.foreman + .45, [2240, 820, 1.42]], [c.bishop - .02, [2300, 815, 1.46]],
    [c.bishop + .32, [760, 820, 1.42]], [c.five, [740, 815, 1.46]], [c.cut12, [720, 800, 1.56]]]);
  const sh = addShake(shake(api, t, c.two, 9, .3, 3), shake(api, t, c.five, 16, .45, 5));
  camera(ctx, api, cam[0], cam[1], cam[2], sh);
  ctx.drawImage(P.plate9, 0, 0, PW, PH);
  // the judge's rubric lights on "Decision"
  glow(ctx, 1660, 810, 260, .45 * api.pulse(t, c.decision, c.foreman - .1, .25), '120,200,255');
  // the Foreman's light: rays breathe, flare on "two"
  const fl = .18 + .1 * Math.sin(t * 5) + .65 * Math.exp(-Math.max(0, t - c.two) * 3.2) * (t >= c.two ? 1 : 0);
  glow(ctx, 2230, 760, 900, fl * .5);
  // the Bishop's storm: rain, heavier and colder after "thirty-five"
  const storm = .35 + .65 * api.span(t, c.five, c.five + .35);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 120, 1330, 1450); ctx.clip(); ctx.strokeStyle = `rgba(200,225,255,${.22 + .2 * storm})`; ctx.lineWidth = 3;
  const r = api.rand(7); for (let i = 0; i < 60 + 70 * storm; i++) { const x0 = r() * 1500 - 100, sp = 1800 + 900 * r(), y = ((r() * 1700 + t * sp) % 1700) - 100; ctx.beginPath(); ctx.moveTo(x0 + y * .18, y); ctx.lineTo(x0 + (y + 46) * .18, y + 46); ctx.stroke(); }
  ctx.fillStyle = `rgba(20,30,60,${.22 * api.span(t, c.five, c.five + .4)})`; ctx.fillRect(0, 0, 1330, PH); ctx.restore();
  // scores: drawn where they sit on the page (saved at 0.8), pivot at the box centre
  const b92 = A.pieces.score92.box, b35 = A.pieces.score35.box;
  const s92 = 1 + (t < c.two ? -.04 * api.span(t, c.ninety, c.two) : .32 * bump(t, c.two, .55));
  piece(ctx, P.score92, (b92[0] + b92[2]) / 2, (b92[1] + b92[3]) / 2, -.01 * bump(t, c.two, .5), s92 / .8, s92 / .8, P.score92.width / 2, P.score92.height / 2);
  const lift = api.span(t, c.thirty, c.five - .1, api.ease.out), slam = api.span(t, c.five - .1, c.five, api.ease.in);
  const s35 = t < c.five - .1 ? 1 + .18 * lift : t < c.five ? 1.18 - .18 * slam : 1 - .05 * bump(t, c.five, .4);
  const drop = t >= c.five ? 14 * api.span(t, c.five, c.five + .5, api.ease.out) : -12 * lift;
  piece(ctx, P.score35, (b35[0] + b35[2]) / 2, (b35[1] + b35[3]) / 2 + drop, t >= c.five ? .035 * api.span(t, c.five, c.five + .5, api.ease.out) : -.02 * lift, s35 / .8, s35 / .8, P.score35.width / 2, P.score35.height / 2);
  if (t >= c.five) { ctx.save(); ctx.globalAlpha = .85 * (1 - api.span(t, c.five, c.five + .3)); ctx.strokeStyle = '#ff3b2f'; ctx.lineWidth = 26;   // stamp ring
    const rr = 330 + 300 * api.span(t, c.five, c.five + .3, api.ease.out); ctx.beginPath(); ctx.ellipse(690, 570, rr, rr * .55, -.05, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}

// ---------- shot 2: page 12, the plaque leaves the stone and is rewritten ----------
const GROUND = 1465;
function shot12(ctx, t, api) {
  const k = api.key, cam = k(t, [[c.cut12, [1650, 900, 1.2]], [c.stomp + .14, [1680, 905, 1.24]], [c.hit + .12, [2034, 1144, 1.62]], [c.land, [2040, 1150, 1.7]],
    [c.merge, [2040, 1120, 1.72]], [c.launch, [1330, 800, 1.1]], [c.cut11, [1300, 790, 1.1]]]);
  const sh = addShake(shake(api, t, c.stomp, 12, .3, 11), shake(api, t, c.hit, 7, .25, 13), shake(api, t, c.land, 11, .3, 17), shake(api, t, c.merge, 6, .2, 19));
  camera(ctx, api, cam[0], cam[1], cam[2], sh);
  ctx.drawImage(P.plate12, 0, 0, PW, PH);
  // the Foreman walks on: a stride whose heel-strike is the cause of everything after it
  const fdx = 30 * api.span(t, c.cut12, c.cut11), ph = ((t - c.stomp) / .62 % 1 + 1) % 1, fdy = -16 * Math.sin(Math.PI * ph) * (t < c.stomp ? 1 : .6);
  const fsq = 1 - .02 * Math.exp(-Math.max(0, t - c.stomp) * 12) * (t >= c.stomp ? 1 : 0), FB = A.pieces.foreman12.box;
  ctx.save(); ctx.translate(FB[0] + fdx, FB[3] + fdy); ctx.scale(1 / .7, fsq / .7); ctx.drawImage(P.foreman12, 0, -P.foreman12.height); ctx.restore();
  // the footfall and the ground wave it sends to the stone
  dust(ctx, api, 1150 + fdx, 1425, t, c.stomp, 14, 220, 21, '200,165,110', .8, 90);
  if (t >= c.stomp && t < c.hit + .35) { const w = api.span(t, c.stomp, c.hit), x = api.lerp(1200, 2290, w), y = api.lerp(1440, 1430, w);
    for (let i = 0; i < 7; i++) { const xi = x - i * 70, ai = (1 - i / 7) * (t < c.hit ? 1 : 1 - api.span(t, c.hit, c.hit + .35));
      if (xi < 1180) continue; ctx.fillStyle = `rgba(215,180,125,${(.8 * ai).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(xi, y - 14 - 34 * Math.sin(i * .9 + t * 30) ** 2, 85 - i * 7, 34, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = `rgba(60,35,15,${.6 * (t < c.hit ? 1 : 0)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 260, y + 18); for (let i = 0; i <= 10; i++) ctx.lineTo(x - 260 + i * 26, y + 18 + 8 * Math.sin(i * 1.7 + t * 40)); ctx.stroke(); }
  // the plaque: whole until the split. Pivot = middle of its bottom edge (plaque frame 185,510 = page 2420,1390)
  const pv = [185, 510], base = [2420, 1390];
  const jit = t >= c.hit && t < c.hit + .08 ? 4 * Math.sin(t * 300) : 0;
  const f = api.span(t, c.hit + .06, c.land, api.ease.in);
  const lyS = t < c.land ? 1 - .5 * f : .5 + .05 * bump(t, c.land, .25), py = base[1] + 70 * f, rot = .05 * f, bx = base[0] - 90 * f;
  if (t < c.split) {
    piece(ctx, P.head, bx + jit, py, rot, 1, lyS, pv[0], pv[1]); for (const im of P.chunks) piece(ctx, im, bx + jit, py, rot, 1, lyS, pv[0], pv[1]);
    if (t >= c.hit && t < c.hit + .3) glow(ctx, 2470, 1150, 300, .5 * (1 - api.span(t, c.hit, c.hit + .3)), '255,150,80');
  }
  // the precondition carried across the cut: the FAIL verdict's red marks the Bishop's plaque as loose until it goes
  if (t < c.hit + .06) { ctx.save(); ctx.strokeStyle = `rgba(255,59,47,${(.6 + .3 * Math.sin(t * 16)) * api.span(t, c.cut12, c.cut12 + .2)})`; ctx.lineWidth = 14; ctx.setLineDash([30, 16]);
    ctx.beginPath(); QUAD.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); ctx.restore(); }
  dust(ctx, api, 2330, GROUND, t, c.land, 12, 260, 23, '210,180,130', .8);
  if (t >= c.split) {
    // the predicate breaks up and crumbles; each chunk goes its own way and fades to dust
    const kk = api.span(t, c.split, c.split + .6), r = api.rand(31);
    A.pieces.plaque.chunks.forEach((ch, i) => { const dx = (ch.centroid[0] - 2470) * 1.3 + (r() - .5) * 80, hop = 90 * (.5 + r());
      const x = bx + dx * api.ease.out(kk), y = py + (-hop * Math.sin(Math.PI * Math.min(1, kk * 1.4))) + 30 * kk, rr = rot + (r() - .5) * 1.4 * kk;
      piece(ctx, P.chunks[i], x, y, rr, 1 - .3 * kk, lyS * (1 - .3 * kk), pv[0], pv[1], 1 - api.ease.in(kk)); });
    for (let i = 0; i < 4; i++) dust(ctx, api, 2300 + i * 110, GROUND - 20, t, c.split + i * .05, 5, 130, 40 + i, '215,185,140', .9);
    // the noun half: lying, then tipping up onto its edge, then lifted by the handle
    const lieP = [bx + (JOINT[0] - pv[0]), py + (JOINT[1] - pv[1]) * lyS];                 // where its joint lies at the split
    const up = api.span(t, c.stand - .1, c.stand + .25, api.ease.back), standP = [2300, GROUND - 95];
    let jx = api.lerp(lieP[0], standP[0], up), jy = api.lerp(lieP[1], standP[1], up), sy = api.lerp(lyS, 1, up), hl = 0, hin = 0, rt = rot * (1 - up);
    // merge: the handle arrives from the Foreman's side, the head rides up onto it
    const hm = api.span(t, c.merge - .3, c.merge, api.ease.inOut), lift = api.span(t, c.merge - .06, c.merge + .12, api.ease.back);
    if (t >= c.merge - .3) { hl = 300; hin = hm; jy -= 205 * lift; }
    // launch: it answers the Foreman's call
    const fly = api.span(t, c.launch, c.cut11, api.ease.in);
    if (t >= c.launch) { jx = api.lerp(standP[0], 700, fly); jy = api.lerp(standP[1] - 205, -380, fly) - 200 * Math.sin(fly * Math.PI); rt = -.7 * fly; }
    if (t >= c.merge - .3 && t < c.merge) {       // the handle flying in, before it joins
      ctx.save(); const hx = api.lerp(1700, jx, hm), hy = api.lerp(GROUND - 120, GROUND - 300, hm); ctx.translate(hx, hy); ctx.rotate(-1.3 * (1 - hm)); handle(ctx, 300, 46); ctx.restore();
      ctx.save(); ctx.translate(jx, jy); ctx.rotate(rt); ctx.scale(1, sy); ctx.translate(-JOINT[0], -JOINT[1]); ctx.drawImage(P.head_x, 0, 0); bang(ctx, api, t); ctx.restore();
    } else if (t >= c.merge) { tool(ctx, api, t, jx, jy, rt, 1, 300); if (t < c.merge + .25) glow(ctx, jx, jy, 160, .6 * (1 - api.span(t, c.merge, c.merge + .25)));
    } else { ctx.save(); ctx.translate(jx, jy); ctx.rotate(rt); ctx.scale(1, sy); ctx.translate(-JOINT[0], -JOINT[1]); ctx.drawImage(t >= c.retype - .04 ? P.head_x : P.head, 0, 0); bang(ctx, api, t);
      if (t >= c.split && t < c.split + .28) { ctx.strokeStyle = `rgba(255,170,60,${1 - api.span(t, c.split, c.split + .28)})`; ctx.lineWidth = 10; ctx.beginPath();     // the crack, lit
        A.pieces.plaque.split.forEach(([x, y], i) => i ? ctx.lineTo(x - PB[0], y - PB[1]) : ctx.moveTo(x - PB[0], y - PB[1])); ctx.stroke(); }
      ctx.restore(); }
    // chisel chips off the colon
    if (t >= c.retype - .16 && t < c.retype + .3) { const r2 = api.rand(55), kc = api.span(t, c.retype - .16, c.retype + .3);
      const ox = jx + (326 - JOINT[0]), oy = jy + (160 - JOINT[1]);
      for (let i = 0; i < 10; i++) { const a = -Math.PI * r2(), v = 120 + 160 * r2(); ctx.fillStyle = `rgba(225,205,165,${1 - kc})`; ctx.fillRect(ox + Math.cos(a) * v * kc, oy + Math.sin(a) * v * kc + 300 * kc * kc, 10, 8); } }
  }
  // the Foreman's own 'SLAB' balloon lights: the call the new tool answers
  const callA = api.pulse(t, c.call - .05, c.cut11 + .05, .1);
  if (callA > 0) { glow(ctx, 640, 380, 260, .55 * callA, '255,140,60'); ctx.save(); ctx.strokeStyle = `rgba(255,107,53,${callA})`; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(640, 378, 170 + 14 * Math.sin(t * 30), 100, -.12, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}

// ---------- shot 3: page 11, the tool drops into the Foreman's toolbox ----------
function shot11(ctx, t, api) {
  const k = api.key, cam = k(t, [[c.cut11, [1300, 875, 1.3]], [c.enter, [1340, 890, 1.34]], [9, [1420, 940, 1.6]]]);
  camera(ctx, api, cam[0], cam[1], cam[2], shake(api, t, c.enter, 10, .3, 29));
  ctx.drawImage(P.plate11, 0, 0, PW, PH);
  glow(ctx, 1000, 1000, 700, .12 + .05 * Math.sin(t * 4.2));                      // the box's own glow, breathing
  const KS = .85, d = api.span(t, c.cut11, c.enter, api.ease.in), y = t < c.enter ? api.lerp(-260, 1080, d) : 1080 + 14 * bump(t, c.enter, .35);
  const rot = t < c.enter ? .4 * (1 - d) : .07 * bump(t, c.enter, .6);
  tool(ctx, api, t, 1600, y, rot, KS, 300);
  ctx.drawImage(P.front11, A.pieces.front11.box[0], A.pieces.front11.box[1]);       // the front plank, in front of the handle
  if (t >= c.enter) { const e = api.span(t, c.enter, c.enter + .7);
    glow(ctx, 1600, 1060, 560, .42 * (1 - e)); dust(ctx, api, 1585, 1150, t, c.enter, 8, 170, 61, '235,200,140', .7);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,220,140,${.8 * (1 - e)})`; ctx.lineWidth = 6;
    for (let i = 0; i < 12; i++) { const a = -Math.PI * (i + .5) / 12, r0 = 150 + 200 * api.ease.out(e), r1 = r0 + 120; ctx.beginPath(); ctx.moveTo(1585 + Math.cos(a) * r0, 1020 + Math.sin(a) * r0 * .8); ctx.lineTo(1585 + Math.cos(a) * r1, 1020 + Math.sin(a) * r1 * .8); ctx.stroke(); }
    ctx.restore(); }
}

export function draw(ctx, t, api) {
  if (t < c.cut12) shot9(ctx, t, api); else if (t < c.cut11) shot12(ctx, t, api); else shot11(ctx, t, api);
  ctx.setTransform(1, 0, 0, 1, 0, 0); api.vignette(ctx, .35); caption(ctx, api, t);
}
export const graph = (t, api) => graphAt(t, cues(api.lineAt(-2)));
