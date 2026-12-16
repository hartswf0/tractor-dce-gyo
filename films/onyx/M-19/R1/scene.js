// M-19 R1 "I have read every book" — SCION 4 Frank Mouris, Autobiographical Image Torrent (cut treatment), supported by SCION 13 (secondary motion).
// The Weaver (cut from page 2) stands left. Top right, the archive: all twelve pages of the film. While he speaks, fragments are torn from
// their own places on those pages and pour through his open hand into the cloak, timed to the onsets of his voice. Most pass too fast to read;
// the ones that carry a recurring phrase slow down at the reading point a little longer each time they return. Threads of glyphs run from his
// palm through the cloak at the torrent's speed: they hesitate when it slows and settle with an overshoot when it stops (the two holds).
// All logic of the montage is in plan.js (pure); this file draws it. draw() depends on t only.
import { transcript, tables, schedule, progress, index, PATH, STAGED } from './plan.js';

const PG = '/media/ch19_THE-WEAVER-vs-THE-CONSTRUCTOR/';
let SPECKS = [], A, tr, T, plan, corpus, byId, pages = [], body, hand, globe, mosaic, ground, frag = {}, lanes = {}, POOL = '';
const TEAL = 'rgba(120,225,240,', ORANGE = '#ff6b35';
// the Weaver puppet: body PNG = page 2 from (0,316) at 0.9962; on screen at X0,Y0 scaled K
const K = .62, X0 = -80, Y0 = 60, BODY_PIVOT = [661, 1064], WRIST = [1209.4, 541], HAND_PIVOT = [30, 190], FACE = [877, 168];
const PALM = [742, 318], SINK = [604, 372];
const MOS = { x: 812, y: 14, w: 110, h: 62, gx: 114, gy: 66 };
const screenOf = (bx, by) => [X0 + bx * K, Y0 + by * K];

function cell(p) { const i = p - 1; return { x: MOS.x + (i % 4) * MOS.gx, y: MOS.y + Math.floor(i / 4) * MOS.gy, w: MOS.w, h: MOS.h }; }
function srcPoint(f) { const c = cell(f.page); return [c.x + (f.box[0] + f.box[2]) / 2 / 2881 * c.w, c.y + (f.box[1] + f.box[3]) / 2 / 1621 * c.h]; }
function srcRect(f) { const c = cell(f.page); return [c.x + f.box[0] / 2881 * c.w, c.y + f.box[1] / 1621 * c.h, (f.box[2] - f.box[0]) / 2881 * c.w, (f.box[3] - f.box[1]) / 1621 * c.h]; }

// a torn-paper cut of one fragment, pre-rendered at its largest display width (Mouris-style collage piece; print texture kept)
function makeFrag(api, f, wMax, hMax, seed) {
  const bw = f.box[2] - f.box[0], bh = f.box[3] - f.box[1]; let s = wMax / bw; if (bh * s > hMax) s = hMax / bh;
  const w = Math.round(bw * s), h = Math.round(bh * s), pad = 16, c = document.createElement('canvas'); c.width = w + 2 * pad; c.height = h + 2 * pad;
  const g = c.getContext('2d'), r = api.rand(seed), poly = [];
  const edge = (x0, y0, x1, y1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11)); for (let i = 0; i < n; i++) { const q = i / n; poly.push([x0 + (x1 - x0) * q + (r() - .5) * 4, y0 + (y1 - y0) * q + (r() - .5) * 4]); } };
  edge(0, 0, w, 0); edge(w, 0, w, h); edge(w, h, 0, h); edge(0, h, 0, 0);
  const path = (inset) => { g.beginPath(); poly.forEach(([x, y], i) => { const cx = x + pad + (x < w / 2 ? inset : -inset), cy = y + pad + (y < h / 2 ? inset : -inset); i ? g.lineTo(cx, cy) : g.moveTo(cx, cy); }); g.closePath(); };
  g.save(); g.filter = 'blur(5px)'; g.translate(3, 5); path(0); g.fillStyle = 'rgba(0,0,0,.6)'; g.fill(); g.restore();
  path(-2); g.fillStyle = '#efe3c6'; g.fill();                                   // the paper edge of the cut
  g.save(); path(1.5); g.clip(); g.drawImage(pages[f.page], f.box[0], f.box[1], bw, bh, pad, pad, w, h); g.restore();
  return { c, w, h, pad, poly };
}
function drawFrag(ctx, F, x, y, sc, rot, alpha = 1, hi = 0) {
  if (sc <= .002 || alpha <= .003) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= alpha;
  ctx.drawImage(F.c, -F.w / 2 - F.pad, -F.h / 2 - F.pad);
  if (hi > 0) { ctx.globalAlpha = alpha * hi; ctx.strokeStyle = ORANGE; ctx.lineWidth = 3.5 / Math.max(sc, .3); ctx.beginPath(); F.poly.forEach(([px, py], i) => i ? ctx.lineTo(px - F.w / 2, py - F.h / 2) : ctx.moveTo(px - F.w / 2, py - F.h / 2)); ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}
const qb = (p0, p1, p2, q) => [(1 - q) * (1 - q) * p0[0] + 2 * (1 - q) * q * p1[0] + q * q * p2[0], (1 - q) * (1 - q) * p0[1] + 2 * (1 - q) * q * p1[1] + q * q * p2[1]];

export async function setup(api) {
  A = api; corpus = await api.json('corpus.json'); ({ byId } = index(corpus));
  for (let p = 1; p <= 12; p++) pages[p] = await api.img(PG + p + '.png');
  body = await api.img('assets/weaver_body.png'); hand = await api.img('assets/weaver_hand.png'); globe = await api.img('assets/globe.png');
  tr = transcript(api.seg); T = tables(api.seg, tr); plan = schedule(api.seg, corpus, tr, T);
  // the archive wall: every page of the film, small
  mosaic = document.createElement('canvas'); mosaic.width = 1280; mosaic.height = 230; const m = mosaic.getContext('2d');
  for (let p = 1; p <= 12; p++) { const c = cell(p); m.drawImage(pages[p], c.x, c.y, c.w, c.h); m.strokeStyle = 'rgba(239,227,198,.5)'; m.lineWidth = 1; m.strokeRect(c.x + .5, c.y + .5, c.w - 1, c.h - 1); }
  // the ground: near-black with a ghost of page 10's paper, warm light behind the torrent
  ground = document.createElement('canvas'); ground.width = 1280; ground.height = 720; const g = ground.getContext('2d');
  const rg = g.createRadialGradient(930, 300, 40, 820, 360, 900); rg.addColorStop(0, '#2b2219'); rg.addColorStop(.55, '#15120f'); rg.addColorStop(1, '#0a0908'); g.fillStyle = rg; g.fillRect(0, 0, 1280, 720);
  g.save(); g.globalAlpha = .035; g.filter = 'blur(5px) sepia(1)'; g.drawImage(pages[10], 0, 0, 2881, 1621, 0, 0, 1280, 720); g.restore();
  // pre-cut every fragment the round uses
  const want = new Map();
  for (const L of plan.launches) {
    const f = byId[L.id], big = L.motif ? (L.occ === 1 ? 165 : Math.min(390, 205 + 45 * L.occ)) : (175 + 120 * L.sal) * (.85 + .3 * api.rand(L.lane)());
    const key = L.id + '@' + Math.round(big); if (!want.has(key)) want.set(key, [f, big, L.motif ? 190 : 150]); L.fk = key;
    const r = api.rand(L.lane + 11); L.R = [1000 + 85 * (r() * 2 - 1), 372 + 62 * (r() * 2 - 1)]; L.r0 = (r() - .5) * .9; L.rR = (r() - .5) * (L.motif ? .08 : .2);
    if (L.id === 'w_world' || (L.id === 'm_nextword' && L.motif)) L.R = [1010, 468];   // WORLD, then WORD, at the same place
    if (L.id === 'm_cloak2' && L.motif) L.R = [935, 440];                                // clear of the blueprint
  }
  for (const [k, [f, w, h]] of want) frag[k] = makeFrag(api, f, w, h, k.length * 97 + f.box[0]);
  const st = { g_predict: 150, g_gravity: 150, g_mass: 130, g_regret: 130, g_world: 130, a_falls: 220, mp_blue: 240, t_itself: 340 };
  for (const [id, w] of Object.entries(st)) frag[id] = makeFrag(api, byId[id], w, id === 't_itself' ? 230 : 200, w * 13 + 7);
  for (const [id, w] of [['m_hood', 150], ['m_cloak', 210], ['m_cloak2', 190]]) frag['echo_' + id] = makeFrag(api, byId[id], w, 150, w * 7 + 1);
  // page dust: small illegible scraps of the same pages carried by the same stream, launched in proportion to the torrent's speed
  const rs = api.rand(4242), kinds = [];
  for (let j = 0; j < 40; j++) { const p = 1 + Math.floor(rs() * 12), w = 90 + rs() * 170, h = w * (.35 + rs() * .5), x = rs() * (2881 - w), y = rs() * (1621 - h);
    kinds.push(makeFrag(api, { page: p, box: [x, y, x + w, y + h].map(Math.round) }, 28 + rs() * 42, 46, j * 13 + 5)); kinds[j].page = p; kinds[j].box = [x, y, x + w, y + h]; }
  const k = tr.key, S0 = T.S(tr.phrases[0].t0), S1 = T.S(tr.holds[1][0] - .2), N = 260;
  for (let j = 0; j < N; j++) { const target = S0 + (j + rs()) / N * (S1 - S0); let lo = 0, hi = T.Sarr.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T.Sarr[m] < target) lo = m; else hi = m; } const tau = hi / T.hz;
    if (tau > k.predict.t0 - .5 && tau < k.falls.t1) continue;
    SPECKS.push({ F: kinds[j % 40], tau, R: [1000 + 170 * (rs() * 2 - 1), 370 + 130 * (rs() * 2 - 1)], r0: (rs() - .5) * 2, src: [MOS.x + rs() * (MOS.gx * 3 + MOS.w), MOS.y + rs() * (MOS.gy * 2 + MOS.h)], len: 1.2 + .5 * rs() }); }
  POOL = corpus.fragments.map(f => f.words).join(' ').replace(/\s+/g, '').toUpperCase();
}

// ---- the puppet --------------------------------------------------------------------------------------------------------------
function handRot(t) {
  const k = tr.key, o = tr.observe, P = tr.phrases;
  const ks = [[0, .42], [o.t0, .42], [o.t0 + .45, -.16], [o.t1 + .3, -.05],
    [k.model.t0, -.05], [k.model.t0 + .12, .42], [k.model.t0 + .55, -.04],
    [k.predict.t0 - .05, -.05], [k.predict.t0 + .2, -.2], [k.gravity.t1, -.16], [k.apple.t0, -.1], [k.falls.t0 - .04, -.12], [k.falls.t0 + .14, .5], [P[6].t0, .1], [P[6].t0 + .4, -.05],
    [k.thought2.t0 - .1, -.05], [k.thought2.t0 + .3, -.17], [tr.dur, -.17]];
  return A.key(t, ks) + .05 * A.noise(t * 2.6, 3) * Math.min(1, T.speed(t));
}
function bodyRot(t) { const o = tr.observe; return .008 * Math.sin(t * .9) + .022 * Math.max(-.5, Math.min(1.2, T.A(t) / 1.6)) + A.key(t, [[0, -.02], [o.t0, -.02], [o.t0 + .5, .006]], A.ease.back) + .006 * A.env('THE WEAVER', t); }
function drawWeaver(ctx, t) {
  const r = bodyRot(t), br = 1 + .006 * Math.sin(t * 1.7);
  ctx.save(); ctx.translate(X0 + BODY_PIVOT[0] * K, Y0 + BODY_PIVOT[1] * K); ctx.rotate(r); ctx.scale(K, K * br); ctx.translate(-BODY_PIVOT[0], -BODY_PIVOT[1]);
  ctx.drawImage(body, 0, 0);
  const e = A.env('THE WEAVER', t), g = ctx.createRadialGradient(FACE[0], FACE[1], 4, FACE[0], FACE[1], 95);   // the face lights with the voice
  g.addColorStop(0, TEAL + (.12 + .38 * e) + ')'); g.addColorStop(1, TEAL + '0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(FACE[0] - 100, FACE[1] - 100, 200, 200); ctx.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.translate(WRIST[0], WRIST[1]); ctx.rotate(handRot(t)); ctx.scale(.9962, .9962); ctx.drawImage(hand, -HAND_PIVOT[0], -HAND_PIVOT[1]); ctx.restore();
  ctx.restore();
}
// SCION 13: threads from the palm through the cloak; speed = torrent speed, sag/overshoot = spring A(t)
function drawThreads(ctx, t) {
  const v = T.speed(t), S = T.S(t), Am = T.A(t), e = A.env('THE WEAVER', t);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 9; i++) {
    const p0 = [PALM[0] - 18 + i * 3, PALM[1] + 18 + i * 2], c1 = [585, 250 + i * 7], c2 = [300, 215 + i * 27], p3 = [-70, 150 + i * 38];
    const at = q => { const u = 1 - q; return [u * u * u * p0[0] + 3 * u * u * q * c1[0] + 3 * u * q * q * c2[0] + q * q * q * p3[0], u * u * u * p0[1] + 3 * u * u * q * c1[1] + 3 * u * q * q * c2[1] + q * q * q * p3[1]]; };
    const amp = (3 + 11 * Am) * (1 + .25 * Math.sin(i * 1.7)), ph = S * 1.25 + i * .37, pts = [];
    for (let j = 0; j <= 44; j++) { const q = j / 44, [x, y] = at(q), [x2, y2] = at(Math.min(1, q + .01)), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1; const o = amp * Math.sin(2 * Math.PI * (2.2 * q - ph)) * Math.sin(Math.PI * Math.min(1, q * 1.4)); pts.push([x - dy / l * o, y + dx / l * o]); }
    const a = .07 + .3 * Math.min(1, v / 1.4) + .1 * e;
    ctx.strokeStyle = TEAL + a.toFixed(3) + ')'; ctx.lineWidth = 1.3 + (i % 3) * .5; ctx.beginPath(); pts.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    for (let j = 0; j < 5; j++) {                                                   // glyphs carried along the thread
      const raw = j / 5 + S * .42 + i * .13, q = raw - Math.floor(raw), n = Math.floor(raw), [x, y] = pts[Math.min(44, Math.round(q * 44))];
      const ch = POOL[(i * 131 + j * 17 + n * 7) % POOL.length]; ctx.fillStyle = TEAL + ((.25 + .6 * Math.min(1, v / 1.2) + .15) * Math.sin(Math.PI * q)).toFixed(3) + ')'; ctx.fillText(ch, x, y);
    }
  }
  ctx.restore();
}

// ---- the torrent --------------------------------------------------------------------------------------------------------------
function pose(L, s) {
  const f = byId[L.id], F = frag[L.fk], a = PATH.a, d = L.dwell, src = srcPoint(f), ms = (MOS.w / 2881) * (f.box[2] - f.box[0]) / F.w;
  if (s < a) { const q = s / a, qe = 1 - Math.pow(1 - q, 2.2), ctrl = [Math.max(src[0], L.R[0]) + 110, src[1] + 90]; const [x, y] = qb(src, ctrl, L.R, qe); return { x, y, sc: ms + (1 - ms) * Math.pow(qe, .8), rot: L.r0 * (1 - qe) + L.rR * qe, al: Math.min(1, q * 6) }; }
  if (s < a + d) { const q = (s - a) / d; return { x: L.R[0] - 36 * q, y: L.R[1] + 10 * q, sc: 1, rot: L.rR, al: 1 }; }
  const q = (s - a - d) / PATH.b, qe = q * q, R2 = [L.R[0] - 36 * (d > 0 ? 1 : 0), L.R[1] + 10 * (d > 0 ? 1 : 0)]; const [x, y] = qb(R2, [PALM[0] + 40, PALM[1] - 30], SINK, qe);
  return { x, y, sc: Math.max(.04, 1 - .96 * Math.pow(q, .75)), rot: L.rR - .7 * qe, al: q > .78 ? (1 - q) / .22 : 1 };
}
function drawTorrent(ctx, t, fin) {
  const v = T.speed(t);
  for (const L of [...plan.launches.filter(L => !L.motif), ...plan.launches.filter(L => L.motif)]) {   // the recurring ones on top
    const p = progress(L, t, T); if (!p) continue; const F = frag[L.fk], P = pose(L, p.s);
    const seen = L.motif && L.motif.startsWith('language');
    const hi = L.motif ? (L.occ >= 2 ? Math.min(1, (p.s - PATH.a + .05) * 8) * (p.s < PATH.a + L.dwell + .1 ? 1 : .4) : 0) : 0;
    const dim = fin > 0 ? 1 - fin * (seen ? 0 : .5) : 1;
    if (!L.motif && v > .8) for (const [ds, ga] of [[.11, .1], [.055, .2]]) { if (p.s - ds > 0) { const G = pose(L, p.s - ds); drawFrag(ctx, F, G.x, G.y, G.sc, G.rot, G.al * ga * dim); } }
    drawFrag(ctx, F, P.x, P.y, P.sc, P.rot, P.al * dim, Math.max(L.motif ? Math.max(0, hi) : 0, seen ? fin : 0));
  }
}
function drawSpecks(ctx, t, fin) {
  const S = T.S(t);
  for (const d of SPECKS) { if (t < d.tau) continue; const s = S - T.S(d.tau), u = s / d.len; if (u >= 1) continue;
    let x, y, sc; if (u < .5) { const q = u / .5, qe = 1 - (1 - q) * (1 - q); [x, y] = qb(d.src, [d.R[0] + 120, d.src[1] + 80], d.R, qe); sc = .25 + .75 * qe; }
    else { const q = (u - .5) / .5, qe = q * q; [x, y] = qb(d.R, [PALM[0] + 40, PALM[1] - 30], SINK, qe); sc = 1 - .9 * q; }
    drawFrag(ctx, d.F, x, y, sc, d.r0 * (1 - u) + 3 * u * d.r0, (u > .85 ? (1 - u) / .15 : 1) * .85 * (1 - .5 * fin)); }
}
function drawMosaic(ctx, t) {
  const o = tr.observe; ctx.save(); ctx.globalAlpha = .34 + .42 * A.pulse(t, o.t0, o.t1 + .35, .25); ctx.drawImage(mosaic, 0, 0); ctx.restore();   // "Observe.": the archive lights up
  const torn = (f, tau) => { if (t < tau) return; const [x, y, w, h] = srcRect(f), k = t - tau; ctx.fillStyle = 'rgba(8,7,6,.72)'; ctx.fillRect(x, y, w, h);
    if (k < .3) { ctx.strokeStyle = `rgba(255,236,200,${(1 - k / .3).toFixed(3)})`; ctx.lineWidth = 2; ctx.strokeRect(x - 1, y - 1, w + 2, h + 2); } };
  for (const L of plan.launches) torn(byId[L.id], L.tau);
  for (const [id, tau] of stagedLaunches()) torn(byId[id], tau);
}

// ---- the staged moments --------------------------------------------------------------------------------------------------------
function stagedLaunches() { const k = tr.key; return [['g_predict', k.predict.t0 - .3], ['g_gravity', k.token.t0 - .25], ['g_mass', k.token.t0 - .2], ['g_regret', k.token.t0 - .15], ['g_world', k.token.t0 - .1], ['a_falls', k.apple.t0 - .25], ['mp_blue', k.map.t0 - .55], ['t_itself', tr.phrases[7].t0 - .55]]; }
function fly(id, t, t0, t1, to, ease = A.ease.out) { const f = byId[id], F = frag[id], src = srcPoint(f), q = A.clamp((t - t0) / (t1 - t0)), qe = ease(q), ms = (MOS.w / 2881) * (f.box[2] - f.box[0]) / F.w; const [x, y] = qb(src, [Math.max(src[0], to[0]) + 90, src[1] + 80], to, qe); return { x, y, sc: ms + (1 - ms) * qe, q }; }
function drawGlobe(ctx, t) {   // "I do not need a world model": the Constructor's globe rises from the palm, is weighed, and is flicked away
  const k = tr.key, t0 = k.need.t0 - .1, toss = k.model.t0 + .16, end = tr.phrases[3].t0 + .2; if (t < t0 || t > end) return;
  const up = A.span(t, t0, k.world.t0 + .1, A.ease.back); let x = A.lerp(PALM[0] + 10, 880, up), y = A.lerp(PALM[1] - 10, 205, up) + 4 * Math.sin(t * 3), sc = .36 * Math.max(.04, up), rot = -.08 * up;
  if (t > toss) { const u = t - toss; x += 380 * u; y += -260 * u + 1300 * u * u; rot += 2.2 * u; }
  A.sprite(ctx, globe, { x, y, pivot: [.5, .5], scale: sc, rot, shadow: 14 });
}
function drawTokens(ctx, t) {   // "If I predict the token 'gravity'": candidate tokens, cut from the pages, ranked; gravity wins; the apple falls
  const k = tr.key, P = tr.phrases, out = P[6].t0 + .45; if (t < k.predict.t0 - .3 || t > out + .5) return;
  const fade = 1 - A.span(t, out, out + .4);
  const hd = fly('g_predict', t, k.predict.t0 - .3, k.predict.t0 + .12, [815, 150]); drawFrag(ctx, frag.g_predict, hd.x, hd.y, hd.sc * .9, -.05, fade * (1 - A.span(t, k.gravity.t1, k.gravity.t1 + .3)));
  const C = [['g_gravity', .91], ['g_mass', .05], ['g_regret', .03], ['g_world', .01]], grow = A.span(t, k.token.t0, k.gravity.t0 + .1, A.ease.inOut), win = A.span(t, k.gravity.t0, k.gravity.t0 + .2, A.ease.back);
  C.forEach(([id, pr], i) => {
    const y0 = 200 + i * 76, st = stagedLaunches().find(s => s[0] === id)[1], fl = fly(id, t, st, st + .3, [925, y0]);
    let x = fl.x, y = fl.y, rot = 0, al = fade; const drop = Math.max(0, t - k.gravity.t1);
    if (i > 0 && drop > 0) { y += 900 * drop * drop; rot = .9 * drop * (i % 2 ? 1 : -1); al *= 1 - A.clamp(drop / .5); }
    if (i === 0) { y = A.lerp(y, 200, win); }
    drawFrag(ctx, frag[id], x, y, fl.sc * (i === 0 ? 1 + .12 * win : 1), rot, al, i === 0 ? win : 0);
    if (fl.q >= 1 && (i === 0 || drop < .2)) { const p = pr * grow, bx = 1012, bw = 150; ctx.save(); ctx.globalAlpha = al * (i ? 1 - win * .5 : 1);
      ctx.fillStyle = 'rgba(239,227,198,.13)'; ctx.fillRect(bx, y - 7, bw, 14); ctx.fillStyle = i === 0 && win > .5 ? ORANGE : 'rgba(120,225,240,.85)'; ctx.fillRect(bx, y - 7, bw * p, 14);
      A.text(ctx, p.toFixed(2), bx + bw + 10, y + 6, { font: 'JetBrains Mono', size: 17, weight: 700, color: i === 0 && win > .5 ? ORANGE : '#cfe9ee' }); ctx.restore(); }
  });
  // the apple: the fragment "IF (APPLE FALLS) THEN (GRAVITY EXISTS)" appears in the palm and drops on "falls"
  const a0 = k.apple.t0 - .25; if (t >= a0) {
    const app = A.span(t, a0, a0 + .3, A.ease.back), drop = t - (k.falls.t0 - .02); let x = PALM[0] + 70, y = PALM[1] - 42, rot = -.06;
    if (drop > 0) { const g = 2600, floor = 532, fall = floor - y, tHit = Math.sqrt(2 * fall / g); if (drop < tHit) y += .5 * g * drop * drop; else { const u = drop - tHit, v0 = g * tHit * .28; y = floor - Math.max(0, v0 * u - .5 * g * u * u); } x += 60 * Math.min(drop, .5); rot += .5 * Math.min(drop, tHit) + (drop > tHit ? .1 : 0); }
    drawFrag(ctx, frag.a_falls, x, y, .2 + .8 * app, rot, fade, A.pulse(t, k.falls.t0, k.falls.t1 + .2, .1) * .8);
  }
}
function drawMap(ctx, t) {   // "Language is not a map of thought": a blueprint arrives and tears on "thought"
  const k = tr.key, t0 = k.map.t0 - .55, tear = k.thought1.t0, end = tr.phrases[7].t0 + .3; if (t < t0 || t > end) return;
  const fl = fly('mp_blue', t, t0, k.map.t0 + .05, [1110, 268]), F = frag.mp_blue;
  if (t < tear) { drawFrag(ctx, F, fl.x, fl.y, fl.sc, .04, 1); return; }
  const u = t - tear, al = 1 - A.clamp((t - (end - .45)) / .45);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.translate(fl.x + side * (110 * u + 260 * u * u), fl.y - 40 * u + 900 * u * u); ctx.rotate(.04 + side * 1.5 * u); ctx.globalAlpha = al;
    ctx.beginPath(); const hw = F.w / 2 + F.pad, hh = F.h / 2 + F.pad; ctx.moveTo(0, -hh); for (let j = 0; j <= 12; j++) ctx.lineTo((j % 2 ? 7 : -7) + 0, -hh + j * 2 * hh / 12); ctx.lineTo(side * hw, hh); ctx.lineTo(side * hw, -hh); ctx.closePath(); ctx.clip();
    ctx.drawImage(F.c, -F.w / 2 - F.pad, -F.h / 2 - F.pad); ctx.restore();
  }
}
function drawFinal(ctx, t) {   // "language is thought.": the recurring balloon arrives and holds
  const P = tr.phrases[7], k = tr.key, t0 = P.t0 - .55; if (t < t0) return;
  const fl = fly('t_itself', t, t0, k.thought2.t0, [1010, 292], A.ease.out), pop = A.pulse(t, k.thought2.t0, k.thought2.t0 + .25, .12);
  // the earlier carriers of the phrase come back out of the cloak and gather round it: the recurrence made visible
  [['m_hood', [842, 150], .0], ['m_cloak', [1135, 470], .08], ['m_cloak2', [870, 478], .16]].forEach(([id, to, dl]) => {
    const a = k.thought2.t0 - .3 + dl, q = A.span(t, a, a + .55, A.ease.out); if (q <= 0) return; const [x, y] = qb(SINK, [PALM[0] + 60, PALM[1] - 40], to, q);
    drawFrag(ctx, frag['echo_' + id], x, y, .15 + .85 * q, (1 - q) * .6 - .04, Math.min(1, q * 3), A.span(t, a + .35, a + .7)); });
  drawFrag(ctx, frag.t_itself, fl.x, fl.y, fl.sc * (1 + .05 * pop), -.03 * (1 - fl.q), 1, A.span(t, k.thought2.t0 - .05, k.thought2.t0 + .2));
}

export function draw(ctx, t, api) {
  ctx.drawImage(ground, 0, 0);
  drawMosaic(ctx, t);
  drawWeaver(ctx, t);
  drawThreads(ctx, t);
  const fin = A.span(t, tr.key.thought2.t0 - .1, tr.key.thought2.t0 + .4);
  const k = tr.key, stage = Math.max(A.clamp((t - (k.predict.t0 - .35)) / .3) * A.clamp(((k.falls.t1 + .2) - t) / .3), .6 * A.clamp((t - (k.map.t0 - .5)) / .3) * A.clamp(((k.thought1.t1 + .1) - t) / .3));   // the token stage pushes the torrent back
  ctx.save(); ctx.globalAlpha = 1 - .72 * stage; drawSpecks(ctx, t, fin); drawTorrent(ctx, t, fin); ctx.restore();
  drawGlobe(ctx, t); drawTokens(ctx, t); drawMap(ctx, t); drawFinal(ctx, t);
  api.vignette(ctx, .45);
}
