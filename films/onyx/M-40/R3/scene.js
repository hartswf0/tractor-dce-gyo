// films/onyx/M-40/R3/scene.js — M-40 R3 "The accidental agreement" · SCION 58 Laughs! — Audible Contagion (support: SCION 96 BLA BLA)
// Thesis: two loops, each born alone on its own page, fall into phase by chance at one drawn meeting point; when one stops, the other
// turns toward the silence. The editor's montage (separate pages cut together) is labelled MONTAGE; what a page itself draws together is SOURCE.
// Everything is placed in page pixels (2881×1621) through cam(); timing comes from loops.js (voice runs → cues), never typed seconds.
import { timing, loops, overlapAt, TAU, laughPulse, noise as N1 } from './loops.js';

const PW = 2881, PH = 1621, BASE = Math.max(1280 / PW, 720 / PH);
let A = {}, R = {}, T, L;

export async function setup(api) {
  const m = '/media/ch40_THE-MONAD-vs-THE-CACOPHONY/';
  const names = ['jovial', 'doctrine', 'ha_balloon', 'q_balloon', 'power_balloon', 'virtue_balloon', 'therefore_balloon', 'miracle_balloon', 'gold_bird', 'paper_bird', 'wave7'];
  const recs = await api.json('assets/assets.json'); for (const r of recs) R[r.file.replace(/\.(png|jpg)$/, '')] = r;
  const ims = await Promise.all([...names.map(n => api.img('assets/' + n + '.png')), api.img('assets/plate7.jpg'), api.img('assets/plate1.jpg'), api.img('assets/plate8.jpg'),
    api.img(m + '2.png'), api.img(m + '3.png'), api.img(m + '4.png')]);
  names.forEach((n, i) => A[n] = ims[i]); [A.plate7, A.plate1, A.plate8, A.p2, A.p3, A.p4] = ims.slice(names.length);
  T = timing(api.seg); L = loops(T);
  // the thought balloon with only its first line: the second line is covered in the balloon's own white, so it can appear when it is said
  const mb = A.miracle_balloon, r = R.miracle_balloon, c = document.createElement('canvas'); c.width = mb.width; c.height = mb.height;
  const g = c.getContext('2d'), k = mb.width / (r.figure_box[2] - r.figure_box[0]); g.drawImage(mb, 0, 0);
  g.fillStyle = '#f9f9f9'; g.beginPath(); g.roundRect((1688 - r.figure_box[0]) * k, (733 - r.figure_box[1]) * k, 264 * k, 48 * k, 14 * k); g.fill();
  A.miracle_one = c; R.miracle_one = r;
}

// ---------- camera and placement (page pixels) ----------
function cam(ctx, cx, cy, zoom) {               // the page point (cx,cy) at the centre of the frame, page shown at BASE*zoom; clamped inside the page
  const k = BASE * zoom, hw = 640 / k, hh = 360 / k;
  cx = Math.min(PW - hw, Math.max(hw, cx)); cy = Math.min(PH - hh, Math.max(hh, cy));
  ctx.setTransform(k, 0, 0, k, 640 - cx * k, 360 - cy * k); return k;
}
const page = (ctx, im) => ctx.drawImage(im, 0, 0, PW, PH);              // a page or a 1600-px plate, stretched back to page pixels
function cut(ctx, name, o = {}) {                // a cut-out at its own place on the page, moved about a pivot (page px)
  const r = R[name], [x0, y0, x1, y1] = r.figure_box, p = o.pivot || [(x0 + x1) / 2, (y0 + y1) / 2];
  ctx.save(); ctx.translate(p[0] + (o.dx || 0), p[1] + (o.dy || 0)); ctx.rotate(o.rot || 0); ctx.scale(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha; if (o.filter) ctx.filter = o.filter;
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = o.shadow * .4; }
  ctx.drawImage(A[name], x0 - p[0], y0 - p[1], x1 - x0, y1 - y0);
  if (o.after) { ctx.shadowColor = 'transparent'; ctx.translate(-p[0], -p[1]); o.after(ctx); } ctx.restore();
}
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const win = (t, a, b) => t >= a && t < b;

// ---------- the loops made visible ----------
const E_J = [600, 560], E_D = [2040, 792], M = [1482, 700];        // the Jovial Man's mouth, the Doctrine Man's hands, the drawn meeting point (page 7)
function trace(ctx, lp, E, kind, t, reach = 1) {                     // a pulse train travelling from E toward M: the loop's sound drawn as a line
  const dx = M[0] - E[0], dy = M[1] - E[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, n = 160;
  const pts = []; let any = 0;
  for (let i = 0; i <= n * reach; i++) {
    const u = i / n, p = lp.pulse(t - u * TAU).v, taper = Math.sin(Math.PI * Math.min(1, u * 1.1 + .05)) ** .5;
    const car = kind === 'laugh' ? Math.sin(u * 2 * Math.PI * 15) * .75 + Math.sin(u * 2 * Math.PI * 37 + 1) * .25 : (Math.abs(((u * 6) % 1) - .5) * 4 - 1);
    const d = (kind === 'laugh' ? 70 : 58) * p * taper * car; any = Math.max(any, p);
    pts.push([E[0] + dx * u + nx * d, E[1] + dy * u + ny * d]);
  }
  if (any < .02) return;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [w, c] of [[13, 'rgba(10,8,12,.85)'], [6, lp.colour]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  ctx.restore();
}
function flash(ctx, t, base = 0) {                                    // the overlap window at the meeting point: bright only when both pulses arrive together
  const o = overlapAt(L, t), v = Math.max(base, o); if (v < .02) return;
  const g = ctx.createRadialGradient(M[0], M[1], 0, M[0], M[1], 60 + 260 * v);
  g.addColorStop(0, `rgba(255,250,220,${.95 * v})`); g.addColorStop(.35, `rgba(255,190,90,${.55 * v})`); g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(M[0] - 340, M[1] - 340, 680, 680); ctx.restore();
}

// ---------- puppets on page 7 (SCION 96: the turn is caused by the other's pause) ----------
function jovial(ctx, t) {
  const p = L.HA.pulse(t).v, hold = sm((t - T.breath[0]) / (T.breath[1] - T.breath[0] - .05)) * (t < T.breath[1] ? 1 : 0);
  const turn = sm((t - T.turnJ[0]) / (T.turnJ[1] - T.turnJ[0])), breathe = .004 * Math.sin(t * 2.4);
  cut(ctx, 'jovial', { pivot: [560, 1480], rot: -.035 * p + .075 * turn + (t < T.breath[1] ? -.012 * hold : 0), dy: -16 * p, dx: 42 * turn,
    sy: 1 + .015 * hold + (t > T.stopJ ? breathe : 0) - .01 * p, sx: 1 - .006 * hold });
}
function doctrine(ctx, t) {
  const p = L.DOC.pulse(t).v, turn = sm((t - T.turnD[0]) / (T.turnD[1] - T.turnD[0])), breathe = .003 * Math.sin(t * 2.1 + 1);
  cut(ctx, 'doctrine', { pivot: [2250, 1480], rot: .014 * p - .065 * turn, dy: 9 * p, dx: -38 * turn, sy: 1 + (t > T.stopD ? breathe : 0) });
}
function haBalloon(ctx, t) {
  const p = L.HA.pulse(t).v, on = sm((t - T.breath[1]) / .12), off = 1 - sm((t - T.stopJ - .05) / .35);
  if (on * off <= 0) return; cut(ctx, 'ha_balloon', { pivot: [800, 430], s: (.86 + .14 * on) * (1 + .07 * p) * (.6 + .4 * off), alpha: off * on });
}

// ---------- the loop score (top right): one ring per loop, a dot at its phase, a flash at each onset ----------
function ringHUD(ctx, t, api) {
  const show = [];
  if (t < T.cut[3] + .6) { show.push(L.POWER); if (t >= T.cut[1]) show.push(L.VIRTUE); if (t >= T.cut[2]) show.push(L.THEREFORE); }
  if (t >= T.cut[3]) show.push(L.HA, L.DOC);
  const fade = 1 - sm((t - T.cut[6] + .5) / .5); if (fade <= 0) return;
  const W = 1280, y = 52, gap = 92; let x = W - 50 - (show.length - 1) * gap;
  ctx.save(); ctx.globalAlpha = fade;
  const pos = {};
  for (const lp of show) {
    const old = ['POWER', 'VIRTUE', 'THEREFORE'].includes(lp.id), a = old && t > T.cut[3] ? 1 - sm((t - T.cut[3]) / .6) : 1;
    const appear = lp.id === 'DOCTRINE' ? sm((t - T.cut[3] - .1) / .3) : 1;
    if (a * appear <= 0) { continue; }
    const ph = lp.phase(t), pl = lp.pulse(t).v, ang = -Math.PI / 2 + 2 * Math.PI * (ph - Math.floor(ph)), r = 20;
    ctx.globalAlpha = fade * a * appear;
    ctx.fillStyle = 'rgba(8,8,10,.6)'; ctx.beginPath(); ctx.arc(x, y, r + 12, 0, 7); ctx.fill();
    ctx.strokeStyle = lp.colour; ctx.lineWidth = 2 + 4 * pl; ctx.globalAlpha = fade * a * appear * (.45 + .55 * pl); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.globalAlpha = fade * a * appear; ctx.fillStyle = lp.colour; ctx.beginPath(); ctx.arc(x + r * Math.cos(ang), y + r * Math.sin(ang), 5, 0, 7); ctx.fill();
    api.text(ctx, lp.id, x, y + r + 26, { font: 'JetBrains Mono', size: 11, weight: 700, color: lp.colour, align: 'center' });
    pos[lp.id] = [x + r * Math.cos(ang), y + r * Math.sin(ang)]; x += gap;
  }
  if (pos.HA && pos.DOCTRINE && t > T.drift) {                    // the phase error between the two rings, closing to nothing at the lock
    let d = L.HA.phase(t) - L.DOC.phase(t); d -= Math.round(d); const lk = 1 - Math.min(1, Math.abs(d) * 6);
    ctx.globalAlpha = fade * lk; ctx.strokeStyle = '#fff4d8'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(...pos.HA); ctx.lineTo(...pos.DOCTRINE); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = fade; api.text(ctx, t < T.stopD ? (lk > .9 ? 'IN PHASE' : 'phase drift ' + (d * 360).toFixed(0) + '°') : 'STOPPED', 1280 - 50 - gap / 2, y - 38, { font: 'JetBrains Mono', size: 11, color: '#d8d2c6', align: 'center' });
  }
  ctx.restore();
}

// ---------- source tags (top left): SOURCE = drawn together on one page; MONTAGE = separate pages put side by side by the edit ----------
const TAGS = [
  ['p.2 · THE IRRITABLE MAN, alone at his table', 'MONTAGE · separate pages, cut one after another'],
  ['p.3 · THE VAIN MAN, alone on his chair', 'MONTAGE · separate pages, cut one after another'],
  ['p.4 · THE LEARNED MAN, alone at his lectern', 'MONTAGE · separate pages, cut one after another'],
  ['p.7 left · THE JOVIAL MAN', 'framed alone by the edit'],
  ['p.7 right · THE DOCTRINE MAN', 'framed alone by the edit'],
  ['p.7 · ONE PANEL · the page draws their waves meeting', 'SOURCE · drawn facing each other'],
  ['p.1 · ONE PANEL · laughing together at the table', 'SOURCE · drawn together'],
  ['p.2 · the old loop, repeated in every mirror', 'MONTAGE · a page from before'],
  ['p.8 · Naivete', 'SOURCE · the page draws the bird on the table'],
];
function tag(ctx, t, i, api) {
  const Y = i === 5 ? 512 : 18;
  const a = sm((t - T.cut[i] - .1) / .3) * (1 - sm((t - T.cut[i + 1] + .25) / .2)); if (a <= 0) return;
  const [l1, l2] = TAGS[i], src = l2.startsWith('SOURCE');
  ctx.save(); ctx.globalAlpha = a; ctx.font = '700 13px "JetBrains Mono"'; const w = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width * 11 / 13) + 30;
  ctx.fillStyle = 'rgba(8,8,10,.72)'; ctx.beginPath(); ctx.roundRect(20, Y, w, 52, 6); ctx.fill();
  ctx.fillStyle = src ? '#ff6b35' : '#8b8b93'; ctx.fillRect(20, Y, 4, 52);
  api.text(ctx, l1, 34, Y + 22, { font: 'JetBrains Mono', size: 13, weight: 700, color: '#f4f1ea' });
  api.text(ctx, l2, 34, Y + 42, { font: 'JetBrains Mono', size: 11, color: src ? '#ffb08a' : '#b8b8c0' }); ctx.restore();
}

// ---------- shots ----------
function shotMonad(ctx, t, i, api) {              // S1–S3: three monads, three pages, three loops of their own
  const [im, bal, lp, c] = [[A.p2, 'power_balloon', L.POWER, [1650, 560, 1.32]], [A.p3, 'virtue_balloon', L.VIRTUE, [1560, 860, 1.3]], [A.p4, 'therefore_balloon', L.THEREFORE, [1820, 520, 1.42]]][i];
  const u = (t - T.cut[i]) / (T.cut[i + 1] - T.cut[i]), p = lp.pulse(t).v;
  cam(ctx, c[0] + 30 * u, c[1] - 10 * u, c[2] + .05 * u + .012 * p); page(ctx, im);
  const pv = { power_balloon: [1600, 760], virtue_balloon: [1250, 650], therefore_balloon: [1680, 330] }[bal];
  cut(ctx, bal, { pivot: pv, s: 1 + .09 * p, shadow: 10 * p });
}
function shotPanel7(ctx, t, api) {                // S4–S6: page 7, first each half alone, then the whole panel
  let cx, cy, z;
  if (t < T.cut[4]) { const u = (t - T.cut[3]) / (T.cut[4] - T.cut[3]); cx = 700 + 40 * u; cy = 560; z = 2.0 + .06 * u; }
  else if (t < T.cut[5]) { const u = (t - T.cut[4]) / (T.cut[5] - T.cut[4]); cx = 2180 - 40 * u; cy = 660; z = 2.0 + .06 * u; }
  else { const u = sm((t - T.cut[5]) / 1.6), v = sm((t - T.listen) / 1.0); cx = 1440; cy = 790 - 30 * u; z = 1.3 - .12 * u + .02 * v; }
  cam(ctx, cx, cy, z); page(ctx, A.plate7);
  const whole = t >= T.cut[5];
  // the page's own drawn wave appears only once the loops agree; before that each man has only his own line
  const wv = whole ? sm((t - T.lock + .5) / 1.0) : 0;
  if (wv > 0) { const r = R.wave7, [x0, y0, x1, y1] = r.figure_box; ctx.save(); ctx.globalAlpha = wv * (.85 + .15 * overlapAt(L, t)); ctx.drawImage(A.wave7, x0, y0, x1 - x0, y1 - y0); ctx.restore(); }
  doctrine(ctx, t); jovial(ctx, t);
  if (t < T.cut[4] || whole) trace(ctx, L.HA, E_J, 'laugh', t);
  if (t >= T.cut[4]) trace(ctx, L.DOC, E_D, 'phrase', t);
  if (whole) flash(ctx, t, t > T.stopJ ? .18 + .08 * Math.sin(t * 2.2) * (t < T.cut[6] ? 1 : 0) : 0);
  haBalloon(ctx, t);
  const q = sm((t - T.listen) / .35); if (q > 0) cut(ctx, 'q_balloon', { pivot: [1600, 1250], dy: -120, s: .7 + .3 * api.ease.back(Math.min(1, (t - T.listen) / .45)), alpha: q });
}
function shotTable1(ctx, t, api) {                // S7: page 1, the whisper and the birth
  const u = (t - T.cut[6]) / (T.cut[7] - T.cut[6]), down = sm((t - T.N[5][0] + .3) / 1.8);
  cam(ctx, 2160, 860 + 150 * down, 2.0 + .04 * u); page(ctx, A.plate1);
  // the thought balloon: whole at "A miracle.", its second line only when "An agreement." is said
  const g = api.env('THE SILENT GUEST', t), pop = sm((t - T.G[0][0] + .05) / .3);
  if (pop > 0) {
    const hide = 1 - sm((t - T.agree + .05) / .25), sc = (.75 + .25 * api.ease.back(Math.min(1, (t - T.G[0][0] + .05) / .45))) * (1 + .03 * g);
    cut(ctx, 'miracle_one', { pivot: [1820, 733], s: sc, alpha: pop });
    if (hide < 1) cut(ctx, 'miracle_balloon', { pivot: [1820, 733], s: sc, alpha: pop * (1 - hide) });
  }
  // the vortex on the table pulses with the collision; the bird is a glimmer until it is born
  const coll = sm((t - T.N[5][0]) / .6) * (.5 + .5 * Math.max(0, Math.sin((t - T.N[5][0]) * 6.3)));
  if (coll > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gx = 2140, gy = 1290, gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 260);
    gr.addColorStop(0, `rgba(255,240,200,${.55 * coll})`); gr.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = gr; ctx.fillRect(gx - 300, gy - 300, 600, 600); ctx.restore(); }
  const b = sm((t - T.born[0]) / (T.born[1] - T.born[0])), flap = Math.sin((t - T.born[0]) * 2 * Math.PI * 2.4) * b;
  cut(ctx, 'gold_bird', { pivot: [2330, 1240], dy: -70 * b, s: .9 + .12 * b, sy: (.9 + .12 * b) * (1 - .14 * Math.abs(flap)), alpha: .55 + .45 * b, filter: b < .98 ? `blur(${(1 - b) * 9}px)` : 'none' });
}
function shotRepeat(ctx, t, api) {                // S8: "not a repetition of the old": the mirrors repeat one loop, the bird crosses off the beat
  const u = (t - T.cut[7]) / (T.cut[8] - T.cut[7]), beat = laughPulse(t * 2).v;
  cam(ctx, 1440, 760, 1.04 + .03 * u); page(ctx, A.p2);
  ctx.save(); ctx.globalAlpha = .18 * beat; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, PW, PH); ctx.restore();
  cut(ctx, 'power_balloon', { pivot: [1600, 760], s: 1 + .08 * beat });
  const x = -350 + 3500 * sm(u * 1.05), y = 470 - 200 * u + 110 * N1(t * 1.3, 5) + 70 * Math.sin(u * 7.3), fl = Math.sin(t * 2 * Math.PI * 2.7);
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.25 + .2 * N1(t * 2, 8)); ctx.scale(.95, .95 * (1 - .2 * Math.abs(fl)));
  ctx.shadowColor = 'rgba(255,200,120,.9)'; ctx.shadowBlur = 40; const r = R.gold_bird.figure_box; ctx.drawImage(A.gold_bird, -(r[2] - r[0]) / 2, -(r[3] - r[1]) / 2, r[2] - r[0], r[3] - r[1]); ctx.restore();
}
function shotLand(ctx, t, api) {                  // S9: page 8, Naivete flies an unpredicted path and lands on the table
  const u = (t - T.cut[8]) / (T.cut[9] - T.cut[8]);
  const out = sm((t - T.N[9][1] + .2) / .8); cam(ctx, 1400, 690 + 120 * out, 1.3 - .3 * out); page(ctx, A.plate8);
  const [f0, f1] = T.flight, home = [1385, 690];                       // the bird's own place on the page (centre of its cut)
  const fly = Math.min(1, Math.max(0, (t - f0) / (f1 - f0))), land = t >= f1;
  let x, y, s, rot, sy = 1;
  if (!land) {
    const w = sm((t - T.swerve + .4) / .8) * (1 - sm((t - T.swerve - .6) / .8));     // the swerve nobody could predict
    const px = [[0, 200], [.3, 560], [.55, 900], [.75, 1650], [.9, 1520], [1, home[0]]], py = [[0, 180], [.3, 420], [.55, 260], [.75, 380], [.9, 520], [1, home[1]]];
    x = api.key(fly, px) + 160 * N1(t * .9, 2) * (1 - fly) - 380 * w; y = api.key(fly, py) + 110 * N1(t * 1.1, 3) * (1 - fly) - 160 * w;
    s = .62 + .38 * sm(fly); const fl = Math.sin((t - f0) * 2 * Math.PI * (3.2 - 1.2 * fly)); sy = 1 - .22 * Math.abs(fl) * (1 - sm((fly - .85) / .15));
    rot = -.18 + .3 * N1(t * 1.6, 4) * (1 - fly) + .25 * w;
  } else {
    const k = t - f1; x = home[0]; y = home[1]; s = 1; rot = .04 * Math.exp(-k * 5) * Math.sin(k * 18);
    sy = 1 - .1 * Math.exp(-k * 6) * Math.cos(k * 16);                // touch-down squash, then still
  }
  const near = sm((fly - .7) / .3); if (near > 0) { ctx.save(); ctx.globalAlpha = .35 * near; ctx.fillStyle = '#2a1a10'; ctx.filter = 'blur(14px)'; ctx.beginPath(); ctx.ellipse(home[0] + 10, 1020, 170 * near, 26, 0, 0, 7); ctx.fill(); ctx.restore(); }
  cut(ctx, 'paper_bird', { pivot: [1385, 1035], dx: x - home[0], dy: y - home[1], s, sy: s * sy, rot });
}

export function draw(ctx, t, api) {
  ctx.save();
  if (t < T.cut[3]) shotMonad(ctx, t, t < T.cut[1] ? 0 : t < T.cut[2] ? 1 : 2, api);
  else if (t < T.cut[6]) shotPanel7(ctx, t, api);
  else if (t < T.cut[7]) shotTable1(ctx, t, api);
  else if (t < T.cut[8]) shotRepeat(ctx, t, api);
  else shotLand(ctx, t, api);
  ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  api.vignette(ctx, .35);
  ringHUD(ctx, t, api);
  for (let i = 0; i < 9; i++) if (t >= T.cut[i] - .01 && t < T.cut[i + 1]) tag(ctx, t, i, api);
}
