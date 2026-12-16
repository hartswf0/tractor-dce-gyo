// M-24 R0 "Bell: the temple courtyard" — SCION 76 Sacred (distributed witness, local ritual logic), board treatment,
// with SCION 44 (multiplane) used where a layer can be lifted cleanly: the bells, the CLANG!, the three balloons, the drawn grid.
// Three pages of the chapter, each held whole or moved through, cut on the narration's phrase breaks:
//   p.4  the courtyard under torches (the place)            0.00 – end of "under the glare of torches"
//   p.2  bells and gamelan, then the whole panel: two observers at its two edges, the performance in its centre
//   p.5  one of the two: the Functionalist, his clipboard, his stopwatch, his grid laid over the crowd, his three words
// Everything is pure in t. Cue times come from seg.json lines via CUES (fractions of a line, measured on the voice envelope).

const P4 = '/media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST/4.png';
const P2 = '/media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST/2.png';
const P5 = '/media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST/5.png';
const PW = 2881, PH = 1621;
// Film-wide speaker colours: the kit's api.colour() numbers speakers per segment, so R0 (narrator only) cannot ask it.
// These are the values R4 and R5 (both speakers present) get from api.colour(): Functionalist PAIR[0], Symbolist PAIR[1].
const FILM_COL = { 'THE FUNCTIONALIST': '#ffb347', 'THE SYMBOLIST': '#6fc3ff' };
const ORANGE = '#ff6b35', INK = '#0b0b0d';

// ---- continuous action-and-sound units: every cue is a word of the voice track, as a fraction of its line -----------
// measured on seg.json's NARRATOR envelope (pauses at 2.30, 3.97, 5.75, 9.60, 13.08, 15.75, 18.25 s)
const CUE_FRAC = {
  bali: [0, .161], glare: [0, .328], torches: [0, .388], phrase2: [0, .495], clang: [0, .529], gamelan: [0, .590], bells: [0, .663],
  observers: [0, .790], watch: [0, .864], performance: [0, .911],
  functionalist: [1, .049], durkheim: [1, .180], malinowski: [1, .242], radcliffe: [1, .323], carries: [1, .440],
  clipboard: [1, .495], stopwatch: [1, .557], sees: [1, .659], glue: [1, .745], mechanism: [1, .847], maintaining: [1, .913], order: [1, .958],
};
let C = {};          // cue name -> seconds, built in setup from the real line times

// ---- contributor-and-location briefs: who looks from where, on which page, with what limit ---------------------------
const BRIEFS = [
  { id: 'court', page: 4, place: 'BALI · TEMPLE COURTYARD · NIGHT', witness: 'the page (no observer drawn)', access: 'whole page; captions left on the plate as page art' },
  { id: 'bells', page: 2, place: 'the same court, bells and gamelan', witness: 'OBSERVER 1 at the left edge, OBSERVER 2 at the right edge', access: 'bottom panel only; balloons left as page art' },
  { id: 'funct', page: 5, place: 'the court, his side of it', witness: 'OBSERVER 1 — THE FUNCTIONALIST', access: 'his half; the Symbolist panel kept at the right edge, dimmed, not introduced' },
];
// ---- the locally described order of the rite as this round shows it; the edit may not reorder it ---------------------
const RITE = [
  { phase: 'gathering', what: 'courtyard, torches lit, crowd assembled', cue: 'bali' },
  { phase: 'call', what: 'bells struck, gamelan sounds', cue: 'clang' },
  { phase: 'performance', what: 'the trance dancer with the kris, between the two observers', cue: 'performance' },
];

let p4, p2, p5, bells = [], clang, plate2, bal = {}, grid, gridCan, gctx;

export async function setup(api) {
  [p4, p2, p5] = await Promise.all([api.img(P4), api.img(P2), api.img(P5)]);
  const L = api.seg.lines;
  for (const [k, [li, f]] of Object.entries(CUE_FRAC)) { const l = L[li]; C[k] = l.t0 + f * (l.t1 - l.t0); }
  C.cut1 = (L[0].t0 + .465 * (L[0].t1 - L[0].t0) + C.phrase2) / 2;    // in the pause after "torches"
  C.cut2 = (L[0].t1 + L[1].t0) / 2;                                    // in the pause between the two lines
  C.end = api.dur;
  // structural invariant: the rite keeps its order on screen
  for (let i = 1; i < RITE.length; i++) if (C[RITE[i].cue] <= C[RITE[i - 1].cue]) throw new Error('rite order broken at ' + RITE[i].phase);
  const meta = await api.json('assets/assets.json'); const by = Object.fromEntries(meta.map(r => [r.file, r]));
  const der = await api.json('assets/derived.json'); const dy = Object.fromEntries(der.map(r => [r.file, r]));
  const load = async (f, extra = {}) => ({ im: await api.img('assets/' + f), box: by[f].figure_box, ...extra });
  bells = await Promise.all([                       // pivots: the crown of each bell, in page pixels
    load('bell1.png', { pv: [2482, 940], ph: 0.0, amp: .16 }),
    load('bell2.png', { pv: [2598, 898], ph: .9, amp: .13 }),
    load('bell3.png', { pv: [2700, 872], ph: 1.7, amp: .11 }),
  ]);
  clang = await load('clang.png');
  for (const k of ['cohesion', 'order', 'hierarchy']) bal[k] = await load(`bal_${k}.png`);
  plate2 = { im: await api.img('assets/plate2_bells.jpg'), box: dy['plate2_bells.jpg'].page_box };
  grid = { im: await api.img('assets/grid5.png'), box: dy['grid5.png'].page_box };
  gridCan = document.createElement('canvas'); gridCan.width = grid.im.width; gridCan.height = grid.im.height; gctx = gridCan.getContext('2d');
}

// ---- camera: a window [cx, cy, w] on a page (page pixels, 16:9) mapped onto the 1280x720 frame ------------------------
function cam(win, api, clampTo = [0, 0, PW, PH]) {
  let [cx, cy, w] = win; const h = w * 9 / 16;
  const [bx0, by0, bx1, by1] = clampTo;
  if (w <= bx1 - bx0) cx = api.clamp(cx, bx0 + w / 2, bx1 - w / 2);
  if (h <= by1 - by0) cy = api.clamp(cy, by0 + h / 2, by1 - h / 2);
  const s = api.W / w; return { s, x0: cx - w / 2, y0: cy - h / 2, X: px => (px - (cx - w / 2)) * s, Y: py => (py - (cy - h / 2)) * s };
}
function drawPage(ctx, im, k, clip) {
  ctx.save();
  if (clip) { ctx.beginPath(); ctx.rect(k.X(clip[0]), k.Y(clip[1]), (clip[2] - clip[0]) * k.s, (clip[3] - clip[1]) * k.s); ctx.clip(); }
  ctx.setTransform(k.s, 0, 0, k.s, -k.x0 * k.s, -k.y0 * k.s); ctx.drawImage(im, 0, 0); ctx.restore();
}
function patchAt(ctx, k, p) { const [x0, y0, x1, y1] = p.box; ctx.drawImage(p.im, k.X(x0), k.Y(y0), (x1 - x0) * k.s, (y1 - y0) * k.s); }
// a cut-out placed back at its own page position, turned/scaled about a page-pixel pivot
function cutAt(ctx, k, c, o = {}) {
  const [x0, y0, x1, y1] = c.box, pv = o.pv || [(x0 + x1) / 2, (y0 + y1) / 2], sc = o.scale ?? 1;
  ctx.save(); ctx.translate(k.X(pv[0]), k.Y(pv[1])); ctx.rotate(o.rot || 0); ctx.scale(sc, sc);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = o.shadow * .4; }
  ctx.drawImage(c.im, (x0 - pv[0]) * k.s, (y0 - pv[1]) * k.s, (x1 - x0) * k.s, (y1 - y0) * k.s); ctx.restore();
}
function glow(ctx, x, y, r, col, a) {
  if (a <= 0.003) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col.replace('A', a.toFixed(3))); g.addColorStop(1, col.replace('A', '0'));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
// small board labels: provenance (page number) and situated-witness tags
function tag(ctx, api, str, x, y, o = {}) {
  ctx.save(); ctx.font = `700 ${o.size || 13}px "JetBrains Mono"`; const w = ctx.measureText(str).width, a = o.alpha ?? 1;
  ctx.globalAlpha = a; const ax = o.align === 'right' ? x - w - 18 : o.align === 'center' ? x - w / 2 - 9 : x;
  ctx.fillStyle = 'rgba(8,8,10,.78)'; ctx.fillRect(ax, y - (o.size || 13) - 8, w + 18, (o.size || 13) + 14);
  ctx.fillStyle = o.col || ORANGE; ctx.fillRect(ax, y - (o.size || 13) - 8, 3, (o.size || 13) + 14);
  ctx.fillStyle = o.text || '#f4f1ea'; ctx.textBaseline = 'alphabetic'; ctx.fillText(str, ax + 10, y); ctx.restore(); return w + 18;
}
function source(ctx, api, str, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.font = '400 12px "JetBrains Mono"'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(244,241,234,.75)';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 4; ctx.fillText(str, api.W - 18, 26); ctx.restore(); }

// ================================== shot 1 · p.4 · the courtyard under torches ======================================
const TORCHES = [[72, 232, 1.2], [690, 282, 1], [1130, 268, .9], [1732, 288, .9], [2700, 92, .8]];
function court(ctx, t, api) {
  const k = cam(api.key(t, [[0, [PW / 2, PH / 2, PW]], [C.cut1, [1000, 470, 1900], api.ease.inOut]]), api);
  drawPage(ctx, p4, k);
  // torchlight: each flame breathes on its own noise; on "glare of torches" all of them flare
  const flare = api.key(t, [[C.glare - .25, 0], [C.glare + .15, 1, api.ease.out], [C.torches + .5, .75], [C.cut1, .55]]);
  TORCHES.forEach(([x, y, w], i) => {
    const n = .5 + .5 * api.noise(t * 7 + i * 3.1, i) * .6 + .2 * api.noise(t * 19 + i, i + 9);
    glow(ctx, k.X(x), k.Y(y), (120 + 110 * flare) * w * k.s / .5, 'rgba(255,160,60,A)', (.28 + .2 * n) * (.6 + 1.1 * flare));
    glow(ctx, k.X(x), k.Y(y + 6), (40 + 16 * flare) * w * k.s / .5, 'rgba(255,240,200,A)', (.35 + .25 * n) * (.5 + 1.2 * flare));
  });
  // the torchlight reaches the crowd: a warm wash that flickers on the faces in the lower left
  const wash = (.07 + .05 * api.noise(t * 6, 4)) * (.5 + flare);
  glow(ctx, k.X(450), k.Y(1150), 900 * k.s / .5, 'rgba(255,150,60,A)', wash);
  api.vignette(ctx, .45);
  const a = api.span(t, C.bali - .3, C.bali + .2);
  tag(ctx, api, BRIEFS[0].place, 26, 48, { alpha: a, col: ORANGE });
  source(ctx, api, 'M-24 · page 4', a);
}

// ======================== shot 2 · p.2 bottom panel · bells, gamelan, two observers, the performance =================
const PANEL2 = [58, 868, 2824, 1576];
function bellsShot(ctx, t, api) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, api.W, api.H);
  const whole = [(PANEL2[0] + PANEL2[2]) / 2, (PANEL2[1] + PANEL2[3]) / 2, (PANEL2[2] - PANEL2[0]) * 1.0];
  const win = api.key(t, [[C.cut1, [2420, 1115, 820]], [C.bells + .2, [2410, 1150, 820], api.ease.inOut], [C.observers - .45, [2330, 1180, 1000]], [C.watch + .2, whole, api.ease.inOut]]);
  const k = cam(win, api, [-4000, -4000, 9000, 9000]);
  drawPage(ctx, p2, k, PANEL2);
  ctx.save(); ctx.beginPath(); ctx.rect(k.X(PANEL2[0]), k.Y(PANEL2[1]), (PANEL2[2] - PANEL2[0]) * k.s, (PANEL2[3] - PANEL2[1]) * k.s); ctx.clip();
  patchAt(ctx, k, plate2);
  // bells: struck on "clang", struck again on "bells"; a damped swing about each crown
  const hit = (tc, amp) => t < tc ? 0 : amp * Math.exp(-(t - tc) * 1.6);
  bells.forEach((b, i) => {
    const e = hit(C.clang + i * .06, 1) + hit(C.bells + i * .05, .55), w = 7.5 - i * .6;
    const rot = b.amp * e * Math.sin(w * (t - C.clang) + b.ph);
    cutAt(ctx, k, b, { pv: b.pv, rot, shadow: 6 });
  });
  // CLANG! arrives on the word, punches, settles where the page drew it
  if (t >= C.clang - .04) {
    const sc = api.key(t, [[C.clang - .04, .55], [C.clang + .1, 1.28, api.ease.out], [C.clang + .55, 1, api.ease.back]]);
    const shake = t < C.clang + .5 ? 5 * Math.sin(t * 60) * (1 - api.span(t, C.clang, C.clang + .5)) : 0;
    cutAt(ctx, k, clang, { scale: sc, rot: -.04 * (sc - 1) + shake * .004, shadow: 8 });
  }
  // gamelan: the drawn hanging gong and kettle gongs shimmer on "gamelan" and ring on with the bells
  const ring = api.pulse(t, C.gamelan - .05, C.cut2, .12) * (1 - .5 * api.span(t, C.bells, C.cut2)) * (.7 + .3 * Math.sin(t * 38));
  [[2672, 1362, 1.3], [2600, 1440, .8], [2712, 1440, .8], [2660, 1510, .8], [2790, 1500, .7]].forEach(([x, y, w]) =>
    glow(ctx, k.X(x), k.Y(y), 95 * w * k.s, 'rgba(255,205,120,A)', .32 * ring));
  // the performance: the spark at the kris flares on "performance"
  const perf = api.key(t, [[C.performance - .2, 0], [C.performance + .1, 1, api.ease.out], [C.cut2, .55]]);
  glow(ctx, k.X(1462), k.Y(1272), 260 * k.s, 'rgba(255,230,170,A)', .55 * perf);
  glow(ctx, k.X(1462), k.Y(1272), 70 * k.s, 'rgba(255,255,240,A)', .7 * perf);
  ctx.restore();
  // the two witnesses, situated at the two edges of the panel
  const a1 = api.span(t, C.observers - .1, C.observers + .25), a2 = api.span(t, C.observers + .25, C.observers + .6);
  const pt = k.Y(PANEL2[1]) - 12, pb = k.Y(PANEL2[3]) + 30;
  if (a1 > 0) { tag(ctx, api, 'OBSERVER 1 · left edge', k.X(130), pt, { alpha: a1, col: FILM_COL['THE FUNCTIONALIST'] }); }
  if (a2 > 0) { tag(ctx, api, 'OBSERVER 2 · right edge', k.X(2790), pt, { alpha: a2, col: FILM_COL['THE SYMBOLIST'], align: 'right' }); }
  const a3 = api.span(t, C.performance - .1, C.performance + .3);
  if (a3 > 0) tag(ctx, api, 'THE PERFORMANCE', k.X(1462), pb, { alpha: a3, col: '#e8d9b5', align: 'center' });
  source(ctx, api, 'M-24 · page 2, bottom panel', api.span(t, C.cut1, C.cut1 + .3));
}

// ========================== shot 3 · p.5 · one of the two: the Functionalist and his instruments =====================
const CLIP = [[627, 897], [916, 918], [776, 1298], [506, 1300]];   // the drawn clipboard's four corners, page 5 pixels
const WATCH = [1140, 958];
function functionalist(ctx, t, api) {
  const A = [900, 600, 1600], A2 = [960, 640, 1540], Bw = [1050, 985, 1600], Cw = [1200, 675, 2400];
  const win = api.key(t, [[C.cut2, A], [C.carries - .1, A2, api.ease.lin], [C.clipboard - .05, Bw, api.ease.inOut], [C.stopwatch + .9, Bw],
    [C.sees + .35, Cw, api.ease.inOut], [C.end, [1210, 690, 2360], api.ease.lin]]);
  const k = cam(win, api);
  drawPage(ctx, p5, k);
  // his three balloons wait for their words unlit: the cut of each is laid over itself darkened (painting them out was tried
  // and rejected: the inpainted sky read as a grey smear for eight seconds)
  for (const [b, tc] of [[bal.cohesion, C.glue], [bal.order, C.maintaining], [bal.hierarchy, api.seg.lines[1].t1 + .12]])
    if (t < tc + .3) { ctx.save(); ctx.filter = 'brightness(0.22) saturate(0.6)'; cutAt(ctx, k, b); ctx.restore(); }
  // the other observer stays at the right edge, held back: not his line
  const gx = k.X(1840); if (gx < api.W) { const g = ctx.createLinearGradient(gx - 40, 0, gx + 260 * k.s / .53, 0); g.addColorStop(0, 'rgba(6,6,10,0)'); g.addColorStop(1, 'rgba(6,6,10,.42)'); ctx.fillStyle = g; ctx.fillRect(gx - 40, 0, api.W, api.H); }

  // clipboard: on the word it lights and a reading line runs down it
  const cb = api.key(t, [[C.clipboard - .15, 0], [C.clipboard + .1, 1, api.ease.out], [C.stopwatch, .5], [C.sees, .25]]);
  if (cb > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(140,230,255,${.75 * cb})`; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(120,220,255,.9)'; ctx.shadowBlur = 26;
    ctx.beginPath(); CLIP.forEach(([x, y], i) => i ? ctx.lineTo(k.X(x), k.Y(y)) : ctx.moveTo(k.X(x), k.Y(y))); ctx.closePath(); ctx.stroke();
    const r = api.span(t, C.clipboard, C.stopwatch + .2, api.ease.inOut); if (r > 0 && r < 1) {
      const yL = api.lerp(905, 1290, r), xa = api.lerp(627, 506, r) + 16, xb = api.lerp(916, 776, r) - 16;
      ctx.strokeStyle = `rgba(200,245,255,${.8 * cb})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k.X(xa), k.Y(yL)); ctx.lineTo(k.X(xb), k.Y(yL)); ctx.stroke(); }
    ctx.restore();
  }
  // stopwatch: from the word on, it runs — the drawn hand is painted over and a hand ticks round, four ticks a second
  const run = t >= C.stopwatch;
  {
    const [wx, wy] = [k.X(WATCH[0]), k.Y(WATCH[1])], R = 30 * k.s; const ticks = run ? Math.floor((t - C.stopwatch) * 4) : 0;
    const ang = -Math.PI / 2 + .33 + ticks * (Math.PI / 30);
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#e6eeec'; ctx.lineWidth = 7 * k.s; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(k.X(1153), k.Y(921)); ctx.stroke();   // paint out the drawn hand
    ctx.strokeStyle = '#1a2224'; ctx.lineWidth = 5 * k.s; ctx.beginPath(); ctx.moveTo(wx - Math.cos(ang) * 6 * k.s, wy - Math.sin(ang) * 6 * k.s); ctx.lineTo(wx + Math.cos(ang) * R, wy + Math.sin(ang) * R); ctx.stroke();
    ctx.fillStyle = '#1a2224'; ctx.beginPath(); ctx.arc(wx, wy, 4 * k.s, 0, 7); ctx.fill(); ctx.restore();
    const fl = api.key(t, [[C.stopwatch - .1, 0], [C.stopwatch + .1, 1, api.ease.out], [C.stopwatch + .8, .15]]);
    if (fl > .01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(150,235,255,${.8 * fl})`; ctx.lineWidth = 4; ctx.shadowColor = '#8ef'; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(wx, wy, 52 * k.s, 0, 7); ctx.stroke(); ctx.restore(); }
  }
  // his grid, drawn on the page over the crowd, is lit by a sweep from his side outward: on "sees" and on "mechanism"
  const sweep = (tc, d) => api.span(t, tc, tc + d, api.ease.inOut);
  const s1 = sweep(C.sees - .05, 1.1), s2 = sweep(C.mechanism - .05, .9), hold = api.span(t, C.order, C.order + .6);
  const bands = [[s1, t > C.sees - .05 && t < C.sees + 1.4], [s2, t > C.mechanism - .05 && t < C.mechanism + 1.2]];
  {
    gctx.setTransform(1, 0, 0, 1, 0, 0); gctx.globalCompositeOperation = 'source-over'; gctx.clearRect(0, 0, gridCan.width, gridCan.height);
    gctx.drawImage(grid.im, 0, 0); gctx.globalCompositeOperation = 'source-in';
    const W2 = gridCan.width; let any = false;
    gctx.fillStyle = `rgba(255,255,255,${.18 * hold})`; gctx.fillRect(0, 0, W2, gridCan.height); any = hold > 0;
    // (source-in keeps only the last fill, so the bands are drawn into a gradient together)
    const g = gctx.createLinearGradient(0, 0, W2, 0); const stops = [];
    for (const [p, on] of bands) if (on) { const c = -.25 + 1.5 * p; stops.push(c); }
    if (stops.length || hold > 0) {
      const base = .22 * hold; const pts = [];
      for (let i = 0; i <= 40; i++) { const x = i / 40; let v = base; for (const c of stops) v = Math.max(v, Math.exp(-Math.pow((x - c) / .09, 2))); pts.push([x, v]); }
      pts.forEach(([x, v]) => g.addColorStop(x, `rgba(255,255,255,${v.toFixed(3)})`)); gctx.fillStyle = g; gctx.fillRect(0, 0, W2, gridCan.height); any = true;
    }
    if (any) { const [x0, y0, x1, y1] = grid.box; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .95; ctx.drawImage(gridCan, k.X(x0), k.Y(y0), (x1 - x0) * k.s, (y1 - y0) * k.s); ctx.restore(); }
  }
  // his three balloons arrive on their words: "social glue" → SOCIAL COHESION, "maintaining order" → MAINTAIN ORDER,
  // and in the silence after the line, HIERARCHY REINFORCEMENT (the page's third balloon; the round ends on the whole page)
  const pop = (b, tc, pv) => { if (t < tc - .02) return; const sc = api.key(t, [[tc - .02, .82], [tc + .28, 1, api.ease.back]]); cutAt(ctx, k, b, { pv, scale: sc, alpha: api.span(t, tc - .02, tc + .12), shadow: 10 }); };
  pop(bal.cohesion, C.glue, [900, 240]);
  pop(bal.order, C.maintaining, [930, 330]);
  pop(bal.hierarchy, (api.seg.lines[1].t1 + .12), [880, 520]);

  // on his name, light runs across his glasses (the drawn lenses, page 5 x 494..741, y 412..494)
  const gl = api.span(t, C.functionalist - .1, C.functionalist + .55, api.ease.inOut);
  if (gl > 0 && gl < 1) { const gxp = api.lerp(470, 770, gl); glow(ctx, k.X(gxp), k.Y(452), 60 * k.s, 'rgba(225,250,255,A)', .75 * Math.sin(Math.PI * gl)); }
  api.vignette(ctx, .35);
  // the witness chain: OBSERVER 1 from the panel is named here, then the three he stands for
  const col = FILM_COL['THE FUNCTIONALIST'], fade = 1 - api.span(t, C.sees - .2, C.sees + .3);
  const a0 = api.span(t, C.functionalist - .1, C.functionalist + .25) * fade;
  if (a0 > 0) {
    const X = 884, Y = 336;          // over his grid, clear of his face, his instruments and both sets of balloons
    tag(ctx, api, 'OBSERVER 1 · THE FUNCTIONALIST', X, Y, { alpha: a0, col, size: 15 });
    const names = [['Durkheim', C.durkheim], ['Malinowski', C.malinowski], ['Radcliffe-Brown', C.radcliffe]];
    const ar = api.span(t, C.durkheim - .6, C.durkheim - .3) * fade;
    if (ar > 0) api.text(ctx, 'representing', X + 12, Y + 32, { font: 'JetBrains Mono', size: 13, color: '#bdb6aa', alpha: ar, stroke: 'rgba(0,0,0,.7)', strokeW: 4 });
    names.forEach(([n, tc], i) => { const a = api.span(t, tc - .08, tc + .2) * fade; if (a <= 0) return; const dy = (1 - api.ease.out(api.span(t, tc - .08, tc + .3))) * 10;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,8,10,.74)'; ctx.fillRect(X, Y + 44 + i * 40 + dy, 300, 34); ctx.fillStyle = col; ctx.fillRect(X, Y + 44 + i * 40 + dy, 3, 34); ctx.restore();
      api.text(ctx, n, X + 14, Y + 70 + i * 40 + dy, { font: 'Merriweather', size: 21, weight: 700, color: '#f4f1ea', alpha: a }); });
  }
  const a4 = api.span(t, C.sees + .2, C.sees + .6);
  if (a4 > 0) tag(ctx, api, 'OBSERVER 1', k.X(80), k.Y(215), { alpha: a4, col });   // under the page's own name caption
  source(ctx, api, 'M-24 · page 5', api.span(t, C.cut2, C.cut2 + .3));
}

export function draw(ctx, t, api) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, api.W, api.H);
  if (t < C.cut1) court(ctx, t, api);
  else if (t < C.cut2) bellsShot(ctx, t, api);
  else functionalist(ctx, t, api);
}
// house subtitles stay on (drawn by the stage after draw())
