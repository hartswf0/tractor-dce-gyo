// films/onyx/M-12/R0/scene.js — M-12 R0 "Bell: the site at the edge of the city" · SCION 44 Multiplane Parallax (with SCION 39 turn-by-substitution)
// The page (media/ch12_…/1.png) is held whole, its lettering dissolves, and the camera moves through it: every cut-out sits on its own
// plane at the depth where it touches the ground on the page (graph.js), so near things slide more than far ones and feet stay planted.
// Native primitives, by name: plane depths -> graph.js LAYERS / zg(); parallax ratios -> graph.js parallax(), proj();
// focus curves -> graph.js coc() with camera().zF; occlusion edges -> drawOrder() + contactShadow(); per-plane projection -> groundStrips(),
// slabStrips(); fog -> hazeBand(), motes(), dustBurst(); depth audio -> sound.py reads camera.json (written by check.mjs) for the bed.
import { LAYERS, PLATE, ZBACK, S0, D0, W, H, zg, proj, unproj, coc, cameraKeys, camera, cueTime } from './graph.js';

let IM = {}, BOX = {}, KEYS, T = {}, MOTES = [], bg, bgx, gd, gdx, CARDS = {};
const M = 48;                                                   // overscan of the blurred background canvas
const TAGS = [                                                  // the Bishop's nouns, stuck on things at those things' depths
  { word: 'SLAB', cue: 'tag1', X: 1580, Y: 1172, z: zg(1282) },
  { word: 'BEAM', cue: 'tag2', X: 1745, Y: 600, z: zg(1040) },
  { word: 'CITY', cue: 'tag3', X: 1535, Y: 470, z: ZBACK },
];
const FINGER6 = [1005, 810];                                    // the Bishop's fingertip on page 6

export async function setup(api) {
  const A = await api.json('assets/assets.json'); for (const r of A) if (r.figure_box) BOX[r.file] = r.figure_box;
  const names = ['plate.jpg', ...Object.values(LAYERS).filter(L => L.src !== 'plate').map(L => L.src)];
  await Promise.all(names.map(async n => { IM[n] = await api.img('assets/' + n); }));
  IM.page = await api.img('/media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png');
  KEYS = cameraKeys(api.seg); for (const n of ['hold_end', 'bishop', 'bishop_named', 'gesture', 'finger', 'baptize', 'tag1', 'tag2', 'tag3', 'other', 'foreman_named',
    'restless', 'boots', 'pockets', 'slide_rules', 'glue_pots', 'diagrams', 'faceoff', 'windup', 'strike', 'end']) T[n] = cueTime(api.seg, n);
  const r = api.rand(44); MOTES = Array.from({ length: 70 }, () => ({ X: 200 + r() * 2500, Y: 500 + r() * 1100, z: -150 + r() * 2200, s: 2 + r() * 5, ph: r() * 6.28, v: .3 + r() }));
  bg = document.createElement('canvas'); bg.width = W + 2 * M; bg.height = H + 2 * M; bgx = bg.getContext('2d'); gd = document.createElement('canvas'); gd.width = W + 2 * M; gd.height = H + 2 * M; gdx = gd.getContext('2d');
  // the name cards: placed in the world so that at the cut they hide the fighter's face, then left behind by the glide
  for (const [card, cue, cx, cy, wpx] of [['card_bishop', 'bishop', 836, 200, 640], ['card_foreman', 'other', 905, 175, 660]]) {
    const L = LAYERS[card], c = camera(KEYS, T[cue] + 1e-4), im = IM[L.src], [X, Y] = unproj(cx, cy, L.z, c), s = proj(X, Y, L.z, c).s;
    const g = wpx / (im.width * s); CARDS[card] = { x0: X - im.width * g / 2, y0: Y - im.height * g / 2, g, t0: T[cue], t1: T[cue] + 3 };
  }
}

// a cut-out drawn at its page box on plane z: optional rotation about a page point, squash, blur from the focus curve
function sprite(ctx, im, box, z, c, o = {}) {
  const g = o.g || 1, p = proj(box[0], box[1], z, c); if (p.d < 30) return;
  const s = p.s, w = (box[2] - box[0]) * s, h = (box[3] - box[1]) * s; if (p.x > W + 50 || p.y > H + 50 || p.x + w * g < -50 || p.y + h * g < -50) return;
  const near = Math.min(1, (p.d - 30) / 140), b = o.blur ?? coc(z, c, c.zF);
  ctx.save(); ctx.globalAlpha = (o.alpha ?? 1) * near; if (b > .35) ctx.filter = `blur(${b.toFixed(2)}px)`;
  if (o.rot || o.sy) { const q = proj(o.pivot[0], o.pivot[1], z, c); ctx.translate(q.x, q.y); ctx.rotate(o.rot || 0); ctx.scale(1, o.sy || 1); ctx.translate(-q.x, -q.y); }
  ctx.drawImage(im, p.x, p.y, w * g, h * g); ctx.restore();
}
const box6 = (L, fb) => { const [[ax, ay], [bx, by]] = L.anchor, g = L.g; return [bx + (fb[0] - ax) * g, by + (fb[1] - ay) * g, bx + (fb[2] - ax) * g, by + (fb[3] - ay) * g]; };
const at6 = (L, x, y) => { const [[ax, ay], [bx, by]] = L.anchor; return [bx + (x - ax) * L.g, by + (y - ay) * L.g]; };

// per-plane projection of the tilted ground: the plate above row 1028 is one far plane; below it, one strip per 12 rows at zg(row)
function farPlane(x, c, ox, oy) {
  const im = IM['plate.jpg'], X0 = PLATE.x0, Y0 = PLATE.y0, X1 = X0 + PLATE.w, Lb = LAYERS.backdrop, p = proj(X0, Lb.rows[0], ZBACK, c), q = proj(X0, Lb.rows[1] + 4, ZBACK, c);
  x.drawImage(im, 0, Lb.rows[0] - Y0, X1 - X0, Lb.rows[1] + 4 - Lb.rows[0], p.x + ox, p.y + oy, (X1 - X0) * p.s, q.y - p.y);
}
function groundStrips(x, c, ox, oy) {
  const im = IM['plate.jpg'], X0 = PLATE.x0, Y0 = PLATE.y0, X1 = X0 + PLATE.w, Lg = LAYERS.ground;
  for (let y = Lg.rows[0]; y < Lg.rows[1]; y += Lg.step) {
    const y2 = Math.min(Lg.rows[1], y + Lg.step), a = proj(X0, y, zg(y), c), b = proj(X0, y2, zg(y2), c);
    if (b.y + oy < -5 || a.y + oy > H + 2 * M + 5 || b.d < 30) continue;
    const n = Math.max(1, Math.min(24, Math.ceil((b.y - a.y) / 4)));          // near rows: finer strips, so the shear stays smooth
    for (let k = 0; k < n; k++) { const ya = y + (y2 - y) * k / n, yb = y + (y2 - y) * (k + 1) / n, p = proj(X0, ya, zg(ya), c), q = proj(X0, yb, zg(yb), c), m = proj(X0, (ya + yb) / 2, zg((ya + yb) / 2), c);
      if (m.d < 30) continue; x.drawImage(im, 0, ya - Y0, X1 - X0, yb - ya, m.x + ox, p.y + oy, (X1 - X0) * m.s, q.y - p.y + .9); }
  }
}
// the slab lies on the ground: its rows take the depth of the ground under them (top surface lifted, front face at its front edge)
function slabStrips(ctx, c, dy = 0) {
  const L = LAYERS.slab, im = IM[L.src], fb = BOX[L.src], b = coc(zg(1400), c, c.zF);
  ctx.save(); if (b > .35) ctx.filter = `blur(${b.toFixed(2)}px)`;
  for (let r = 0; r < im.height; r += L.step) {
    const y = fb[1] + r, h = Math.min(L.step, im.height - r), zr = zg(Math.min(y + L.rowsDepth.lift, L.rowsDepth.front)), p = proj(fb[0], y, zr, c), q = proj(fb[0], y + h, zr, c);
    if (p.d < 30) continue; ctx.drawImage(im, 0, r, im.width, h, p.x, p.y + dy, im.width * p.s, q.y - p.y + .7);
  }
  ctx.restore();
}
// a contact shadow where a foot meets the ground (SCION 45): an ink-brown ellipse on the ground plane under the contact point
function contactShadow(ctx, c, X, Y, rx, a = .42) {
  const p = proj(X, Y, zg(Y), c); if (p.d < 40) return; const r = rx * p.s;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .2); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(40,22,10,${a})`); g.addColorStop(.6, `rgba(40,22,10,${a * .5})`); g.addColorStop(1, 'rgba(40,22,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore();
}
// fog: a warm dust band lying at the horizon between the far city and the site, drifting
function hazeBand(ctx, c, t, api) {
  const z = 2600, a = proj(0, 860, z, c), b = proj(0, 1080, z, c); if (a.d < 30) return;
  const g = ctx.createLinearGradient(0, a.y, 0, b.y); g.addColorStop(0, 'rgba(236,206,160,0)'); g.addColorStop(.55, 'rgba(236,206,160,.16)'); g.addColorStop(1, 'rgba(236,206,160,0)');
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, a.y, W, b.y - a.y);
  for (let k = 0; k < 9; k++) { const X = 150 + k * 330 + 40 * Math.sin(t * .23 + k), q = proj(X, 990 + 30 * api.noise(k * 1.7 + t * .2), z, c), r = 170 * q.s;
    const rg = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); rg.addColorStop(0, 'rgba(240,214,170,.12)'); rg.addColorStop(1, 'rgba(240,214,170,0)'); ctx.fillStyle = rg; ctx.fillRect(q.x - r, q.y - r, 2 * r, 2 * r); }
  ctx.restore();
}
// fog: dust motes hanging at many depths (a mote's drift and size are its depth cue)
function motes(ctx, c, t, nearOnly) {
  ctx.save();
  for (const m of MOTES) { if ((m.z < 300) !== nearOnly) continue; const p = proj(m.X + 30 * Math.sin(t * .4 * m.v + m.ph), m.Y - 12 * t * m.v, m.z, c); if (p.d < 40) continue;
    const r = m.s * p.s * 2.2; if (p.x < -r || p.x > W + r || p.y < -r || p.y > H + r) continue;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(250,228,186,.32)'); g.addColorStop(1, 'rgba(250,228,186,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); }
  ctx.restore();
}
// a plaque of the Bishop's (page 3's museum labels): a noun stuck on a thing, at that thing's depth
function tag(ctx, c, t, api, k) {
  const tg = TAGS[k], t0 = T[tg.cue]; if (t < t0) return; let X = tg.X, Y = tg.Y, rot = 0, alpha = 1;
  if (k === 0 && t > T.strike) { const u = t - T.strike; X += 160 * u; Y += -260 * u + 1400 * u * u; rot = 5 * u; alpha = Math.max(0, 1 - u * 1.4); }   // the strike knocks it off
  const p = proj(X, Y, tg.z, c); if (p.d < 40) return; const pop = api.ease.back(api.clamp((t - t0) / .32)), sz = Math.min(46, 44 * p.s / S0 * .62) * pop;
  if (sz < 2 || p.x < -200 || p.x > W + 200) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y); ctx.rotate(rot - .04); ctx.font = `700 ${sz}px "Merriweather"`; const w = ctx.measureText(tg.word).width + sz * 1.1, h = sz * 1.55;
  const b = coc(tg.z, c, c.zF); if (b > .35) ctx.filter = `blur(${b.toFixed(2)}px)`;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
  ctx.fillStyle = '#f2e3bd'; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = Math.max(1, sz / 12); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, sz * .18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2010'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tg.word, 0, sz * .06); ctx.restore();
}
// the baptism: a gold thread from the fingertip to the thing being named, as it is named
function thread(ctx, c, t, k) {
  const tg = TAGS[k], u = (t - T[tg.cue]) / .7; if (u < -.25 || u > 1) return; const L = LAYERS.bishop_profile, [fx, fy] = at6(L, ...FINGER6);
  const a = proj(fx, fy, L.z, c), b = proj(tg.X, tg.Y, tg.z, c), head = Math.min(1, (u + .25) / .3), tail = Math.max(0, u);
  const P = s => [a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s - Math.sin(Math.PI * s) * 40];
  ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,200,90,.9)'; ctx.shadowBlur = 14; ctx.strokeStyle = `rgba(255,220,130,${(1 - tail)})`; ctx.lineWidth = 5;
  ctx.beginPath(); for (let s = tail; s <= head + 1e-6; s += .04) { const [x, y] = P(Math.min(s, head)); s === tail ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  if (head < 1) { const [x, y] = P(head); ctx.fillStyle = 'rgba(255,236,170,.95)'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); } ctx.restore();
}
// dust thrown up where the hammer meets the slab
function dustBurst(ctx, c, t, api) {
  const u = t - T.strike; if (u < 0 || u > 1.6) return; const X = 1650, Y = 1200, z = zg(1310), p = proj(X, Y, z, c), r = api.rand(7);
  ctx.save();
  for (let i = 0; i < 26; i++) { const ang = -Math.PI * (.08 + .84 * r()), sp = (160 + 380 * r()) * p.s, x = p.x + Math.cos(ang) * sp * u * (1 - u * .3), y = p.y + Math.sin(ang) * sp * u * .7 + 260 * p.s * u * u * .5;
    const rad = (14 + 30 * r()) * p.s * (1 + u * 1.6), a = .55 * Math.max(0, 1 - u / 1.6); const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(238,210,165,${a})`); g.addColorStop(1, 'rgba(238,210,165,0)'); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  if (u < .12) { ctx.fillStyle = `rgba(255,246,220,${.35 * (1 - u / .12)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}

export function draw(ctx, t, api) {
  const c = { ...camera(KEYS, t) };
  const su = t - T.strike; if (su > 0 && su < .35) { const k = (1 - su / .35) * 7; c.px += k * Math.sin(su * 90) / (S0 * D0 / c.D); c.py += k * Math.cos(su * 70) / (S0 * D0 / c.D); }
  // 1 · the far plane and the tilted ground, one focus value for the group
  bgx.fillStyle = '#d9b98a'; bgx.fillRect(0, 0, bg.width, bg.height); farPlane(bgx, c, M, M); gdx.clearRect(0, 0, gd.width, gd.height); groundStrips(gdx, c, M, M);
  const bf = coc(ZBACK, c, c.zF), bn = coc(zg(1380), c, c.zF);
  ctx.save(); if (bf > .35) ctx.filter = `blur(${bf.toFixed(2)}px)`; ctx.drawImage(bg, -M, -M); ctx.restore();
  ctx.save(); if (bn > .35) ctx.filter = `blur(${bn.toFixed(2)}px)`; ctx.drawImage(gd, -M, -M); ctx.restore();
  hazeBand(ctx, c, t, api); motes(ctx, c, t, false);
  // 2 · standing planes, far to near (occlusion = depth order; contact shadows where feet meet ground)
  const Lf = LAYERS, showFrontB = t < T.gesture, showFrontF = t < T.faceoff, showProfB = t >= T.gesture, showProfF = t >= T.faceoff;
  sprite(ctx, IM['ibeam.webp'], BOX['ibeam.webp'], Lf.ibeam.z, c);
  sprite(ctx, IM['stub_column.webp'], BOX['stub_column.webp'], Lf.stub_column.z, c);
  slabStrips(ctx, c);
  sprite(ctx, IM['stairs.webp'], BOX['stairs.webp'], Lf.stairs.z, c);
  for (let k = 0; k < TAGS.length; k++) if (TAGS[k].z > 0) tag(ctx, c, t, api, k);
  const breath = 1 + .005 * Math.sin(t * 1.7);
  if (showFrontB) { contactShadow(ctx, c, 860, 1505, 330); sprite(ctx, IM['bishop_front.webp'], BOX['bishop_front.webp'], Lf.bishop_front.z, c, { pivot: [870, 1510], sy: breath, rot: .006 * Math.sin(t * .9) }); }
  // the Foreman never stands still: weight shifts, and a jolt as each pocketful is named
  const jolt = ['slide_rules', 'glue_pots', 'diagrams'].reduce((s, n) => s + Math.max(0, 1 - Math.abs(t - T[n] - .12) / .18) * .018, 0);
  if (showFrontF) { contactShadow(ctx, c, 2090, 1532, 300); sprite(ctx, IM['foreman_front.webp'], BOX['foreman_front.webp'], Lf.foreman_front.z, c, { pivot: [2090, 1540], rot: .012 * Math.sin(t * 2.3) + .006 * Math.sin(t * 5.1) - jolt }); }
  if (showProfF) {       // the turn to profile (SCION 39: a substitution on a cut, no in-between 3D); the swing lands just after the last word
    const L = Lf.foreman_profile, fb = BOX[L.src], wind = api.span(t, T.windup, T.strike - .12, api.ease.inOut), hit = api.span(t, T.strike - .12, T.strike, api.ease.in);
    const rot = -.17 * wind * (1 - hit) + .01 * hit - .01 * api.span(t, T.strike, T.strike + .5, api.ease.out) + .006 * Math.sin(t * 2.1);
    contactShadow(ctx, c, 2120, 1535, 330); sprite(ctx, IM[L.src], box6(L, fb), L.z, c, { g: 1, pivot: at6(L, 2330, 1520), rot });
  }
  dustBurst(ctx, c, t, api);
  sprite(ctx, IM['column.webp'], BOX['column.webp'], Lf.column.z, c);
  if (showProfB) { const L = Lf.bishop_profile, fb = BOX[L.src], thrust = api.span(t, T.finger - .35, T.finger + .1, api.ease.out) - api.span(t, T.finger + .1, T.finger + .9, api.ease.inOut) * .6;
    sprite(ctx, IM[L.src], box6(L, fb), L.z, c, { pivot: at6(L, 420, 1700), rot: .035 * thrust + .004 * Math.sin(t * 1.3) }); }
  for (let k = 0; k < TAGS.length; k++) if (TAGS[k].z <= 0) tag(ctx, c, t, api, k);
  if (showProfB && t < T.other) for (let k = 0; k < TAGS.length; k++) thread(ctx, c, t, k);
  motes(ctx, c, t, true);
  for (const [card, cd] of Object.entries(CARDS)) if (t >= cd.t0 && t < cd.t1) { const im = IM[LAYERS[card].src];
    sprite(ctx, im, [cd.x0, cd.y0, cd.x0 + im.width, cd.y0 + im.height], LAYERS[card].z, c, { g: cd.g, blur: 0, alpha: 1 }); }
  // 3 · the page itself, held whole at the start: its lettering dissolves into the scene
  const pa = 1 - api.span(t, .8, T.hold_end + .1, api.ease.inOut);
  if (pa > 0) { const p = proj(0, 0, 0, c); ctx.save(); ctx.globalAlpha = pa; ctx.drawImage(IM.page, p.x, p.y, 2881 * p.s, 1621 * p.s); ctx.restore(); }
  api.vignette(ctx, .38);
  const fl = api.clamp(t / .05) * api.clamp((.32 - t) / .26); if (fl > 0) { ctx.fillStyle = `rgba(255,250,235,${.35 * fl})`; ctx.fillRect(0, 0, W, H); }   // the bell: one flash with its strike
}
