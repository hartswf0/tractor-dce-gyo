// M-24 R0 "Bell: the temple courtyard" — SCION 76 Sacred (distributed witness, local ritual logic), board treatment,
// with SCION 44 (multiplane) used where a layer can be lifted cleanly: the bells, the CLANG!, the three balloons.
// Three pages of the chapter, each held whole or moved through, cut on the narration's phrase breaks:
//   p.4  the courtyard under torches (the place)            0.00 – end of "under the glare of torches"
//   p.2  bells and gamelan, then the whole panel: two observers at its two edges, the performance in its centre
//   p.2  (repair) the same panel held for line 2: the Functionalist at its left edge with clipboard and stopwatch, the
//        performance between, his three words (page 5's own balloons, cut) above. Page 5 is no longer shown whole.
// Everything is pure in t. Cue times come from seg.json lines via CUES (fractions of a line, measured on the voice envelope).

const P4 = '/media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST/4.png';
const P2 = '/media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST/2.png';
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
  { id: 'funct', page: 2, place: 'the same court, held: the panel as the spine of line 2', witness: 'OBSERVER 1 — THE FUNCTIONALIST at the left edge, OBSERVER 2 at the right edge', access: 'bottom panel; one detail (his stopwatch) from the top-left panel; his three balloons cut from page 5, nothing else of page 5' },
];
// ---- the locally described order of the rite as this round shows it; the edit may not reorder it ---------------------
const RITE = [
  { phase: 'gathering', what: 'courtyard, torches lit, crowd assembled', cue: 'bali' },
  { phase: 'call', what: 'bells struck, gamelan sounds', cue: 'clang' },
  { phase: 'performance', what: 'the trance dancer with the kris, between the two observers', cue: 'performance' },
];

let p4, p2, bells = [], clang, plate2, bal = {};

export async function setup(api) {
  [p4, p2] = await Promise.all([api.img(P4), api.img(P2)]);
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
  for (const k of ['cohesion', 'order', 'hierarchy']) bal[k] = { im: await api.img(`assets/balc_${k}.png`), box: dy[`balc_${k}.png`].page_box };
  plate2 = { im: await api.img('assets/plate2_bells.jpg'), box: dy['plate2_bells.jpg'].page_box };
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
  const whole = spineWin(PANEL2[2] - PANEL2[0]);     // (repair) the whole panel sits where shot 3 holds it, bottom above the subtitles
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
  const pt = k.Y(PANEL2[1]) - 12;
  if (a1 > 0) { tag(ctx, api, 'OBSERVER 1 · left edge', k.X(130), pt, { alpha: a1, col: FILM_COL['THE FUNCTIONALIST'] }); }
  if (a2 > 0) { tag(ctx, api, 'OBSERVER 2 · right edge', k.X(2790), pt, { alpha: a2, col: FILM_COL['THE SYMBOLIST'], align: 'right' }); }
  const a3 = api.span(t, C.performance - .1, C.performance + .3);
  if (a3 > 0) tag(ctx, api, 'THE PERFORMANCE', k.X(1440), pt, { alpha: a3, col: '#e8d9b5', align: 'center' });
  source(ctx, api, 'M-24 · page 2, bottom panel', api.span(t, C.cut1, C.cut1 + .3));
}

// ================= shot 3 · p.2 bottom panel, held as the spine of line 2 · the Functionalist at his edge ===============
// (repair) Line 2 used to cut to page 5, whose own composition puts the Functionalist at centre-left, shrinks the court
// to a strip behind his grid and brings in a pointed-hat witch and cracked balloons. Line 2 now stays on the page-2 panel
// where the court is staged as the round needs it: OBSERVER 1 at the left edge, the kris dancer between, OBSERVER 2 at the
// right edge. The camera keeps the panel's left edge on the frame's left edge (x0 = 58) and its bottom above the subtitle
// band; its width never goes under SPINE_MIN, so his outstretched clipboard stays left of the centre line and the dancer
// stays in the central third. Above the panel, on near-black, is the witness ledger: his name, the three he stands for,
// a detail of his stopwatch from the panel above (page 2, top left) and his three words (page 5's own balloons, cut).
const SPINE_MIN = 2240, SPINE_BOTTOM = 578;
const spineWin = w => { const s = 1280 / w, h = w * 9 / 16; return [58 + w / 2, PANEL2[3] - SPINE_BOTTOM / s + h / 2, w]; };
const CLIP2 = [[1047, 1197], [1153, 1238], [1010, 1390], [920, 1333]];   // his clipboard on the p.2 panel, page pixels
const WATCH2 = { c: [305, 627], tip: [360, 552], r: 150 };              // his stopwatch, p.2 top-left panel, page pixels
const MECH = [[140, 935, 467, 998], [743, 1463, 1064, 1523]];           // the page's own two "SOCIAL MECHANISM" labels
const FLAMES = [[1180, 1420, 1], [1300, 1180, .8], [1560, 1250, .9], [1650, 1480, 1], [1360, 1530, .8], [1720, 1120, .7]];
function spine(ctx, t, api) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, api.W, api.H);
  const w = api.key(t, [[C.cut2, PANEL2[2] - PANEL2[0]], [C.cut2 + .75, 2320, api.ease.out], [C.carries - .1, 2290, api.ease.lin],
    [C.clipboard + .15, SPINE_MIN, api.ease.inOut], [C.sees - .1, SPINE_MIN], [C.order + .5, 2420, api.ease.inOut], [C.end, 2440, api.ease.lin]]);
  const k = cam(spineWin(w), api, [-4000, -4000, 9000, 9000]);
  drawPage(ctx, p2, k, PANEL2);
  ctx.save(); ctx.beginPath(); ctx.rect(k.X(PANEL2[0]), k.Y(PANEL2[1]), (PANEL2[2] - PANEL2[0]) * k.s, (PANEL2[3] - PANEL2[1]) * k.s); ctx.clip();
  // the performance goes on between the two witnesses: the drawn fire breathes, the spark at the kris keeps pulsing
  FLAMES.forEach(([x, y, m], i) => { const n = .5 + .5 * api.noise(t * 6 + i * 2.3, i + 30);
    glow(ctx, k.X(x), k.Y(y), 120 * m * k.s / .55, 'rgba(255,150,50,A)', (.10 + .16 * n) * m); });
  const sp = .45 + .2 * api.noise(t * 9, 41) + .25 * api.pulse(t, C.sees - .1, C.sees + 1.2, .3);
  glow(ctx, k.X(1462), k.Y(1315), 230 * k.s, 'rgba(255,230,170,A)', .5 * sp);
  glow(ctx, k.X(1462), k.Y(1315), 60 * k.s, 'rgba(255,255,240,A)', .65 * sp);
  // on his name, light runs across his glasses (p.2 panel, the lenses at x 590..700, y 985..1010)
  const gl = api.span(t, C.functionalist - .1, C.functionalist + .55, api.ease.inOut);
  if (gl > 0 && gl < 1) glow(ctx, k.X(api.lerp(575, 715, gl)), k.Y(998), 40 * k.s / .55, 'rgba(225,250,255,A)', .8 * Math.sin(Math.PI * gl));
  // clipboard: on the word it lights and a reading line runs down it
  const cb = api.key(t, [[C.clipboard - .15, 0], [C.clipboard + .1, 1, api.ease.out], [C.stopwatch, .55], [C.sees, .2], [C.sees + .8, 0]]);
  if (cb > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(140,230,255,${.8 * cb})`; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(120,220,255,.9)'; ctx.shadowBlur = 22;
    ctx.beginPath(); CLIP2.forEach(([x, y], i) => i ? ctx.lineTo(k.X(x), k.Y(y)) : ctx.moveTo(k.X(x), k.Y(y))); ctx.closePath(); ctx.stroke();
    const r = api.span(t, C.clipboard, C.stopwatch + .3, api.ease.inOut);
    if (r > 0 && r < 1) { const L = (a, b) => [api.lerp(a[0], b[0], r), api.lerp(a[1], b[1], r)];
      const [xa, ya] = L(CLIP2[0], CLIP2[3]), [xb, yb] = L(CLIP2[1], CLIP2[2]);
      ctx.strokeStyle = `rgba(200,245,255,${.85 * cb})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(k.X(api.lerp(xa, xb, .1)), k.Y(api.lerp(ya, yb, .1))); ctx.lineTo(k.X(api.lerp(xa, xb, .9)), k.Y(api.lerp(ya, yb, .9))); ctx.stroke(); }
    ctx.restore();
  }
  // "He sees the ritual as a social glue": his look crosses the court, a cold band of light from his eyes over the dancer;
  // again on "mechanism", when the page's own two SOCIAL MECHANISM labels light
  const band = (tc, d) => { const p = api.span(t, tc, tc + d, api.ease.inOut); if (p <= 0 || p >= 1) return;
    const x = k.X(api.lerp(700, 1900, p)), bw = 150 * k.s / .55, a = .30 * Math.sin(Math.PI * p);
    const g = ctx.createLinearGradient(x - bw, 0, x + bw, 0); g.addColorStop(0, 'rgba(140,220,255,0)'); g.addColorStop(.5, `rgba(140,220,255,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(140,220,255,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - bw, k.Y(PANEL2[1]), 2 * bw, (PANEL2[3] - PANEL2[1]) * k.s); ctx.restore(); };
  band(C.sees - .05, 1.3); band(C.mechanism - .05, 1.1);
  const mech = api.key(t, [[C.mechanism - .1, 0], [C.mechanism + .15, 1, api.ease.out], [C.mechanism + 1.2, .45], [C.end, .35]]);
  if (mech > .01) MECH.forEach(([x0, y0, x1, y1]) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(150,235,255,${.85 * mech})`;
    ctx.lineWidth = 3; ctx.shadowColor = '#8ef'; ctx.shadowBlur = 16; ctx.strokeRect(k.X(x0), k.Y(y0), (x1 - x0) * k.s, (y1 - y0) * k.s); ctx.restore(); });
  ctx.restore();
  api.vignette(ctx, .25);

  // ---- the witness row just above the panel: the same three tags as the pull-out, held -------------------------------
  const col = FILM_COL['THE FUNCTIONALIST'], pt = k.Y(PANEL2[1]) - 12;
  const named = api.span(t, C.functionalist - .1, C.functionalist + .3);
  tag(ctx, api, 'OBSERVER 1 · left edge', k.X(130), pt, { alpha: 1 - named, col });
  if (named > 0) tag(ctx, api, 'OBSERVER 1 · THE FUNCTIONALIST', k.X(130), pt, { alpha: named, col });
  tag(ctx, api, 'THE PERFORMANCE', k.X(1440), pt, { col: '#e8d9b5', align: 'center' });
  tag(ctx, api, 'OBSERVER 2 · right edge', Math.min(k.X(2790), api.W - 14), pt, { col: FILM_COL['THE SYMBOLIST'], align: 'right' });
  source(ctx, api, 'M-24 · page 2, bottom panel');

  // ---- the ledger above: the three he stands for, each on its name; they give way to his own words on "sees" ----------
  const fade = 1 - api.span(t, C.sees - .3, C.sees + .1);
  const ar = api.span(t, C.durkheim - .6, C.durkheim - .3) * fade;
  if (ar > 0) api.text(ctx, 'representing', 30, 40, { font: 'JetBrains Mono', size: 13, color: '#bdb6aa', alpha: ar });
  let nx = 26;
  for (const [n, tc] of [['Durkheim', C.durkheim], ['Malinowski', C.malinowski], ['Radcliffe-Brown', C.radcliffe]]) {
    ctx.save(); ctx.font = '700 21px Merriweather'; const bw = ctx.measureText(n).width + 28; ctx.restore();
    const a = api.span(t, tc - .08, tc + .2) * fade;
    if (a > 0) { const dy = (1 - api.ease.out(api.span(t, tc - .08, tc + .3))) * 10;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(28,26,24,.9)'; ctx.fillRect(nx, 54 + dy, bw, 36); ctx.fillStyle = col; ctx.fillRect(nx, 54 + dy, 3, 36); ctx.restore();
      api.text(ctx, n, nx + 14, 80 + dy, { font: 'Merriweather', size: 21, weight: 700, color: '#f4f1ea', alpha: a }); }
    nx += bw + 12;
  }
  // his stopwatch, from the panel above his (page 2, top left), shown as a detail on "stopwatch": the drawn hand is painted
  // over with the dial's paper and a hand ticks round, four ticks a second
  const wa = api.span(t, C.stopwatch - .12, C.stopwatch + .12) * (1 - api.span(t, C.sees - .2, C.sees + .3));
  if (wa > 0) {
    const R = 58, cx = 700, cy = 82 - 8 * (1 - api.ease.out(api.span(t, C.stopwatch - .12, C.stopwatch + .3))), ss = R / WATCH2.r;
    const X = px => cx + (px - WATCH2.c[0]) * ss, Y = py => cy + (py - WATCH2.c[1]) * ss;
    ctx.save(); ctx.globalAlpha = wa; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.save(); ctx.clip();
    ctx.drawImage(p2, WATCH2.c[0] - WATCH2.r, WATCH2.c[1] - WATCH2.r, 2 * WATCH2.r, 2 * WATCH2.r, cx - R, cy - R, 2 * R, 2 * R);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#e7e6d6'; ctx.lineWidth = 9 * ss; ctx.beginPath(); ctx.moveTo(X(WATCH2.c[0] + 4), Y(WATCH2.c[1] - 6)); ctx.lineTo(X(WATCH2.tip[0] + 3), Y(WATCH2.tip[1] - 3)); ctx.stroke();
    const ticks = Math.max(0, Math.floor((t - C.stopwatch) * 4)), ang = -Math.PI / 2 + .9 + ticks * (Math.PI / 30), L = 88 * ss;
    ctx.strokeStyle = '#1b1d1c'; ctx.lineWidth = 5 * ss; ctx.beginPath(); ctx.moveTo(X(WATCH2.c[0]), Y(WATCH2.c[1])); ctx.lineTo(X(WATCH2.c[0]) + Math.cos(ang) * L, Y(WATCH2.c[1]) + Math.sin(ang) * L); ctx.stroke();
    ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    const fl = api.key(t, [[C.stopwatch - .1, 0], [C.stopwatch + .1, 1, api.ease.out], [C.stopwatch + .8, .2]]);
    if (fl > .01) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(150,235,255,${.8 * fl})`; ctx.lineWidth = 4; ctx.shadowColor = '#8ef'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(cx, cy, R + 5, 0, 7); ctx.stroke(); }
    ctx.restore();
    api.text(ctx, 'detail · page 2, top panel', cx + R + 12, cy + 5, { font: 'JetBrains Mono', size: 11, color: '#bdb6aa', alpha: wa * .9 });
  }
  // his three words, on their words: "social glue" → SOCIAL COHESION, "maintaining order" → MAINTAIN ORDER, and in the
  // silence after the line, HIERARCHY REINFORCEMENT. They arrive from nothing (no unlit copy waits for them).
  const BS = .5, y0 = 30;
  const pop = (b, tc, x, y) => { if (t < tc - .02) return; const sc = api.key(t, [[tc - .02, .8], [tc + .28, 1, api.ease.back]]), [bx0, by0, bx1, by1] = b.box;
    const bw = (bx1 - bx0) * BS, bh = (by1 - by0) * BS;
    ctx.save(); ctx.globalAlpha = api.span(t, tc - .02, tc + .12); ctx.translate(x + bw / 2, y + bh / 2); ctx.scale(sc, sc); ctx.drawImage(b.im, -bw / 2, -bh / 2, bw, bh); ctx.restore(); };
  pop(bal.cohesion, C.glue, 24, y0 + 4);
  pop(bal.order, C.maintaining, 24 + 164 + 14, y0 + 14);
  pop(bal.hierarchy, api.seg.lines[1].t1 + .12, 24 + 164 + 14 + 232 + 14, y0 - 4);
}

export function draw(ctx, t, api) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, api.W, api.H);
  if (t < C.cut1) court(ctx, t, api);
  else if (t < C.cut2) bellsShot(ctx, t, api);
  else spine(ctx, t, api);
}
// house subtitles stay on (drawn by the stage after draw())
