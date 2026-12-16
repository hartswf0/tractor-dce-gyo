// M-37 THE HOST vs THE PARASITE · R2 "Hot and cold" · lead swarm SCION 63 Breath — Invisible Force, Visible Consequence
// (support: SCION 31 alpha matting for the steam and breath vapour).
// The breath itself is never drawn as a thing of its own: it is known only by what it does — the soup's steam bends away and
// thins (it is cooled), the frost on the hand melts and the fingers flex (they are warmed). Every effect has a logged cause.
// Pages: 11 (the Parasite at the table — brown hair, beard, olive jacket — cut out and seated) and 2 (mouth, bowl, steam,
// hand; steam and vapour matted by build_steam.py, thumb and fingers cut with SAM 2 by tools/onyx/cut.py). draw() is pure in t.
// Repair after independent critique: the establishing shot was page 5, whose clean-shaven man is not the bearded, olive-hooded
// man of page 2 who does all the breathing. Page 11 draws the same man as page 2 (beard, brown hair, olive cloth), and the
// THE PARASITE tag now crosses the cut onto him. The hand pieces now bend at a joint (bendPiece) instead of turning rigidly.

const PW = 2881, PH = 1621;                       // page pixels: every position below is in page-2 (or page-11) pixels
let P2, P11, PAR, STEAM, PLUME, THUMB, FING, A;   // images and assets.json records
let PH5 = [];                                     // phrases of the narration with their times
let BREATHS = [];                                 // the ledger of breath events (built in setup from the voice)
let cv = {};                                      // offscreen canvases (pure scratch: fully redrawn each frame)
let RIME = [];                                    // frost speckles on the hand (seeded)
let TORN = [];                                    // steam wisps torn off by the strongest breath (seeded)

// ───────────────────────── timing: the voice is the clock ─────────────────────────
// phrases(): the voiced stretches of the narration envelope, merged across dips shorter than 0.12 s. Five sentences →
// five phrases. If a re-voice changes that, fall back to splitting the line by sentence length.
function phrases(api) {
  const L = api.seg.lines[0], sents = L.text.match(/[^.!?]+[.!?]+/g).map(s => s.trim());
  const e = api.seg.env[L.speaker], fps = api.fps, out = []; let on = -1;
  for (let i = 0; i <= e.length; i++) { const v = i < e.length ? e[i] : 0;
    if (v > .05 && on < 0) on = i; if (v <= .05 && on >= 0) { out.push([on / fps, i / fps]); on = -1; } }
  const m = []; for (const p of out) { if (m.length && p[0] - m[m.length - 1][1] < .12) m[m.length - 1][1] = p[1]; else m.push([...p]); }
  if (m.length === sents.length) return sents.map((s, k) => ({ text: s, t0: m[k][0], t1: m[k][1] }));
  const tot = sents.reduce((a, s) => a + s.length, 0); let t = L.t0;
  return sents.map(s => { const d = (L.t1 - L.t0) * s.length / tot, o = { text: s, t0: t, t1: t + d }; t += d; return o; });
}
// wordAt(k, word): when a word of phrase k starts, by its place in the sentence (character proportion of the phrase)
function wordAt(k, w) { const p = PH5[k], i = p.text.indexOf(w); return p.t0 + (p.t1 - p.t0) * Math.max(0, i) / p.text.length; }

// ───────────────────────── native objects of SCION 63 ─────────────────────────
// A breath event: cause label, target, and onset → expansion → hold → release markers (seconds); `recover` is when the
// effect it caused has settled (effects recover more slowly than breath stops: unequal expansions and recoveries).
function breathEvent(id, target, onset, expand, hold, release, recover, amp, note) {
  return { id, cause: 'human breath (the Parasite, page 2)', target, onset, expand, hold, release, recover, amp, note };
}
// breathAmount: 0..1 shape of one event at time t, as the air leaves the mouth (with `lag` for travel to the surface)
function breathAmount(b, t, lag = 0) {
  const x = t - lag; if (x <= b.onset || x >= b.recover) return 0;
  if (x < b.expand) return easeOut((x - b.onset) / (b.expand - b.onset));
  if (x < b.hold) return 1;
  return 1 - easeInOut((x - b.hold) / (b.recover - b.hold));
}
const easeOut = x => 1 - Math.pow(1 - x, 3), easeInOut = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// effect(target, t): the summed response of one surface (soup steam or hands) to all breath events aimed at it
function effect(target, t, lag) { let s = 0; for (const b of BREATHS) if (b.target === target || (target === 'soup' && b.passes === 'soup')) s += b.amp * (b.target === target ? 1 : b.passAmp) * breathAmount(b, t, lag); return Math.min(1.1, s); }

// surface response regions (page-2 px): where each cause shows itself
const REGIONS = {
  lips: [1262, 440],                                   // origin of every breath
  soup: { box: [1280, 440, 2000, 1140], rim: 1135 },   // steam layer (steam_soup.png)
  plume: { box: [1240, 230, 2460, 900], scale: .6 },   // visible breath vapour (breath_plume.png), only where it is cold
  thumb: [2087, 950, 2655, 1209], fingers: [2463, 1210, 2875, 1621],
};

export async function setup(api) {
  [P2, P11, PAR, STEAM, PLUME, THUMB, FING] = await Promise.all(['assets/plate2.jpg', 'assets/page11.jpg', 'assets/parasite11_halo.png',
    'assets/steam_soup.png', 'assets/breath_plume.png', 'assets/thumb.png', 'assets/fingers.png'].map(p => api.img(p)));
  A = Object.fromEntries((await api.json('assets/assets.json')).map(r => [r.file, r]));
  PH5 = phrases(api);
  const blow1 = wordAt(1, 'blows'), cool = wordAt(1, 'cool'), blow2 = wordAt(2, 'blows'), hands = wordAt(2, 'hands'), warm = wordAt(2, 'warm');
  const hot = wordAt(3, 'hot'), cold = wordAt(3, 'cold'), yes = wordAt(4, 'Yes'), no = wordAt(4, 'No');
  BREATHS = [
    breathEvent('b1', 'soup', blow1 + .04, blow1 + .40, blow1 + .95, blow1 + 1.25, blow1 + 2.05, 1.0, 'long blow on the hot soup: steam bends away, thins'),
    breathEvent('b2', 'soup', cool - .02, cool + .14, cool + .26, cool + .40, cool + .95, .55, 'second, shorter blow on "cool"'),
    { ...breathEvent('b3', 'hands', blow2 + .05, hands + .05, warm + .10, warm + .55, warm + 1.05, 1.0, 'long blow on the cold hands: vapour shows, frost melts, fingers flex'), passes: 'soup', passAmp: .3 },
    breathEvent('b4', 'soup', hot - .06, hot + .14, hot + .26, hot + .45, hot + .95, .7, '"hot": the soup again'),
    breathEvent('b5', 'hands', cold - .08, cold + .16, cold + .30, cold + .55, cold + 1.0, .65, '"cold": the hands again'),
    breathEvent('b6', 'soup', yes - .04, yes + .12, yes + .18, yes + .30, yes + .75, .45, '"Yes": a small blow, soup'),
    breathEvent('b7', 'hands', no - .04, no + .12, no + .20, no + .35, no + .80, .45, '"No": a small blow, hands'),
  ];
  const r = api.rand(37);
  RIME = Array.from({ length: 140 }, () => [r(), r(), .8 + 2.2 * r(), .35 + .65 * r()]);
  TORN = Array.from({ length: 7 }, (_, i) => ({ sx: 40 + r() * 260, sy: 30 + r() * 170, w: 50 + r() * 50, h: 40 + r() * 40, d: r() * .35, v: 160 + r() * 200, up: -20 - r() * 60 }));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  cv = { steam: mk(STEAM.width + 260, STEAM.height), plume: mk(PLUME.width, PLUME.height), th: mk(THUMB.width, THUMB.height), thF: mk(THUMB.width, THUMB.height),
         fi: mk(FING.width, FING.height), fiF: mk(FING.width, FING.height) };
  api.seg.breathLedger = BREATHS;                     // inspectable from the page (window.__seg) for the RUN record
}

// ───────────────────────── camera ─────────────────────────
// shots: A page 11 (sits; pushes in on his face) | B page 2, mouth + soup | C page 2, mouth + hand | D/E page 2 whole
// (hot and cold, yes and no). Page 11 has a printed frame and a caption box: shot A stays inside ART11.
const ART11 = [60, 35, 2815, 1340];
function camera(t) {
  const cutAB = Math.round(((PH5[0].t1 + PH5[1].t0) / 2) * 24) / 24;
  const bc0 = PH5[2].t0 - .30, bc1 = PH5[2].t0 + .35, cd0 = PH5[3].t0 - .30, cd1 = PH5[3].t0 + .35;
  if (t < cutAB) { const x = easeInOut(Math.max(0, (t - .25) / (cutAB - .25)));
    const a = { page: 11, z: 1.26 + .54 * x, cx: 1500 + 560 * x, cy: 690 - 50 * x }, hw = PW / 2 / a.z, hh = PH / 2 / a.z;
    a.cx = Math.min(ART11[2] - hw, Math.max(ART11[0] + hw, a.cx)); a.cy = Math.min(ART11[3] - hh, Math.max(ART11[1] + hh, a.cy)); return a; }
  const B = { z: 1.5 + .05 * (t - cutAB) / (bc0 - cutAB), cx: 1560, cy: 880 }, C = { z: 1.2, cx: 1681, cy: 880 }, D = { z: 1.0, cx: PW / 2, cy: PH / 2 };
  const mix = (p, q, x) => ({ z: p.z + (q.z - p.z) * x, cx: p.cx + (q.cx - p.cx) * x, cy: p.cy + (q.cy - p.cy) * x });
  let c;
  if (t < bc0) c = B;
  else if (t < bc1) c = mix({ ...B, z: 1.55 }, C, easeInOut((t - bc0) / (bc1 - bc0)));
  else if (t < cd0) c = { ...C, z: 1.2 + .03 * (t - bc1) / (cd0 - bc1) };
  else if (t < cd1) c = mix({ ...C, z: 1.23 }, D, easeInOut((t - cd0) / (cd1 - cd0)));
  else c = { ...D, z: 1.0 + .025 * (t - cd1) / (10.6 - cd1) };
  const hw = PW / 2 / c.z, hh = PH / 2 / c.z;          // keep the view inside the page
  c.cx = Math.min(PW - hw, Math.max(hw, c.cx)); c.cy = Math.min(PH - hh, Math.max(hh, c.cy));
  return { page: 2, ...c };
}
function pageTransform(ctx, c) { const s = 1280 / PW * c.z; ctx.setTransform(s, 0, 0, s, 640 - c.cx * s, 360 - c.cy * s); return s; }

// ───────────────────────── shot A: the Parasite sits (page 11) ─────────────────────────
// The base is the page itself. The moving layer is the SAM 2 cut-out plus a soft halo of the page around it
// (make_sit_layer.py): stretched upward from its own bottom edge, the halo always covers where the figure was, so neither a
// ghost of his face nor an inpaint smudge is ever uncovered; only background meets background inside the feather.
function shotA(ctx, t, api, c) {
  pageTransform(ctx, c);
  ctx.drawImage(P11, 0, 0, PW, PH);
  // the bowl's steam on page 11 rises on its own (heat, an environmental cause): a slow strip shimmer of the page, kept
  // clear of the Satyr's horn (left) and the candle (right)
  const sx = P11.width / PW, [x0, y0, x1, y1] = [1335, 240, 1610, 985];
  for (let y = y0; y < y1; y += 6) { const h = (y1 - y) / (y1 - y0), dx = 7 * h * api.noise(y / 60 - t * 1.6, 5);
    ctx.drawImage(P11, x0 * sx, y * sx, (x1 - x0) * sx, 6 * sx, x0 + dx, y, x1 - x0, 6.6); }
  // the cut-out lowers into his seat on "sits": stretched tall (still rising from the bench) → settles with a small give
  const sits = wordAt(0, 'sits'), r = A['parasite11_halo.png'], fb = r.figure_box, k = (fb[2] - fb[0]) / PAR.width;
  const x = api.span(t, sits - .45, sits + .35, api.ease.back);
  const sy = 1.05 - .05 * x, lean = .004 * (1 - x) - .003 * Math.sin(Math.PI * api.clamp((t - sits - .35) / .9));
  const px = fb[0] + PAR.width * k * .5, py = fb[3];
  ctx.save(); ctx.translate(px, py); ctx.rotate(lean); ctx.scale(k, k * sy);
  ctx.drawImage(PAR, -PAR.width / 2, -PAR.height); ctx.restore();
  // name tag in the Parasite's colour (THE HOST is #ffb347, THE PARASITE #6fc3ff across the film), on his hair
  drawTag(ctx, c, api.span(t, wordAt(0, 'Parasite') - .05, wordAt(0, 'Parasite') + .35, api.ease.out), [1765, 430], [1950, 360], api);
}
// drawTag: THE PARASITE, text at page point `at` (right end), a line to page point `to` on the man; drawn in screen pixels
function drawTag(ctx, c, a, at, to, api, align = 'right') {
  if (a <= 0) return; const s = 1280 / PW * c.z, sp = (x, y) => [640 + (x - c.cx) * s, 360 + (y - c.cy) * s];
  const [tx, ty] = sp(...at), [ex, ey] = sp(...to), lx = tx + (align === 'right' ? 6 : 40), ly = ty + 4;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#6fc3ff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + (ex - lx) * a, ly + (ey - ly) * a); ctx.stroke();
  api.text(ctx, 'THE PARASITE', tx, ty, { font: 'JetBrains Mono', weight: 700, size: 17, color: '#6fc3ff', align, stroke: 'rgba(0,0,0,.7)', strokeW: 4 }); ctx.restore();
}

// ───────────────────────── page 2: the steam (the performance) ─────────────────────────
// drawSteam: the matted soup steam, redrawn as thin strips. Each strip is displaced by
//   sway   — the steam's own buoyant rise (an environmental cause: heat), a travelling wave going up
//   bend   — the breath response: pushed right/away from the mouth and flattened toward the soup, more the higher it is
// strength — how much the soup still steams: it drops after each blow (the soup is being cooled)
function drawSteam(ctx, t, api, bend, strength) {
  // warped row by row into a scratch canvas in the layer's own pixels; each destination row is cleared before it is
  // written, so rows squeezed together by the flattening never double their alpha (no striping)
  const [bx0, by0, bx1, by1] = REGIONS.soup.box, rim = REGIONS.soup.rim, sc = STEAM.width / (bx1 - bx0);
  const g = cv.steam.getContext('2d'), PAD = cv.steam.width - STEAM.width; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.steam.width, cv.steam.height);
  g.imageSmoothingEnabled = true;
  for (let sy = 0; sy < STEAM.height; sy++) {
    const y = by0 + sy / sc, h = Math.max(0, Math.min(1, (rim - y) / (rim - by0)));
    const sway = (11 * h + 2) * api.noise(y / 75 - t * 1.25, 3) + 5 * h * api.noise(y / 31 - t * 2.1, 9);
    const push = bend * 380 * Math.pow(h, 1.3), flat = 1 - .4 * bend * h, stretch = 1 + .55 * bend * h;
    const row = q => { const yq = by0 + q / sc, hq = Math.max(0, Math.min(1, (rim - yq) / (rim - by0))); return Math.round((rim - (rim - yq) * (1 - .4 * bend * hq) - by0) * sc); };
    const yy = row(sy), y2 = row(sy + 1);
    const hh = Math.max(1, y2 - yy), w = STEAM.width * stretch, x = (sway + push) * sc - (stretch - 1) * STEAM.width * .15;
    g.clearRect(0, yy, cv.steam.width, hh); g.globalAlpha = Math.max(0, 1 - .45 * bend * h);
    g.drawImage(STEAM, 0, sy, STEAM.width, 1, x + 20, yy, w, hh);
  }
  g.globalAlpha = 1;
  ctx.globalAlpha = Math.min(1, strength); ctx.drawImage(cv.steam, bx0 - 20 / sc, by0, cv.steam.width / sc, cv.steam.height / sc);
  if (strength > 1) { ctx.globalAlpha = strength - 1; ctx.drawImage(cv.steam, bx0 - 20 / sc, by0, cv.steam.width / sc, cv.steam.height / sc); }
  ctx.globalAlpha = 1;
}
// drawTorn: during the long blow a few wisps tear off the top of the steam and drift away from the mouth, fading
function drawTorn(ctx, t, b, api) {
  if (!b) return; const [bx0, by0] = REGIONS.soup.box, sc = STEAM.width / 720;
  for (const w of TORN) { const t0 = b.expand + w.d, u = t - t0; if (u < 0 || u > 1.6) continue;
    const a = Math.sin(Math.PI * Math.min(1, u / 1.6)) * .55, gx = bx0 + w.sx / sc + 200 + w.v * u, gy = by0 + w.sy / sc + w.up * u, s = 1 + .5 * u;
    ctx.globalAlpha = a; ctx.drawImage(STEAM, w.sx, w.sy, w.w, w.h, gx, gy, w.w / sc * s, w.h / sc * s * .8); }
  ctx.globalAlpha = 1;
}
// drawRipple: the soup's surface dimples where the air lands (only visible on the long blows)
function drawRipple(ctx, t, bend) {
  if (bend < .05) return; ctx.save(); ctx.strokeStyle = `rgba(235,200,160,${.28 * bend})`; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { const r = 40 + 70 * ((t * 1.4 + i / 3) % 1); ctx.globalAlpha = 1 - ((t * 1.4 + i / 3) % 1);
    ctx.beginPath(); ctx.ellipse(1600, 1168, r * 1.6, r * .22, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
// drawPlume: the breath made visible only where it meets cold air near the hands. The page's own drawn vapour (matted),
// turned 17° toward the hand about the lips, revealed from the lips outward (expansion), held, then drifting off (release).
function drawPlume(ctx, t, api) {
  const [lx, ly] = REGIONS.lips, [bx0, by0] = REGIONS.plume.box, sc = REGIONS.plume.scale;
  for (const b of BREATHS) { if (b.target !== 'hands' || t <= b.onset || t >= b.recover) continue;
    const ex = easeOut(api.clamp((t - b.onset) / (b.expand - b.onset))), rel = api.clamp((t - b.hold) / (b.recover - b.hold));
    const g = cv.plume.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.plume.width, cv.plume.height);
    g.drawImage(PLUME, 0, 0); g.globalCompositeOperation = 'destination-in';
    const front = (lx - bx0) * sc + ex * cv.plume.width * (b.amp > .8 ? 1.05 : .7), gr = g.createLinearGradient(front - 90, 0, front + 60, 0);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, cv.plume.width, cv.plume.height);
    g.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(.36 + .04 * rel); const s = (b.amp > .8 ? 1.1 : .85) * (1 + .18 * rel);
    ctx.translate(60 * rel, -25 * rel); ctx.scale(s / sc, s / sc); ctx.globalAlpha = .9 * (1 - easeInOut(rel)) * Math.min(1, b.amp + .2);
    ctx.drawImage(cv.plume, -(lx - bx0) * sc, -(ly - by0) * sc); ctx.restore(); }
}
// warmth(t): how far the hands have been warmed (0 cold … 1 warm); rises while the vapour is on them, never falls back
function warmth(t, api) { let w = 0; for (const b of BREATHS) if (b.target === 'hands') w += (b.amp > .8 ? .85 : .08) * api.span(t, b.expand - .1, b.hold + .35, api.ease.inOut); return Math.min(1, w); }
// drawHandPiece: a cut piece (thumb or fingers) with its frost layer (blue tint + rime) melting from the side the breath
// reaches first, a brief warm flush, then the piece itself drawn with a flex rotation about its knuckle pivot
function drawHandPiece(ctx, im, c, cf, box, pivot, rot, curl, cold, flush) {
  const g = c.getContext('2d'), f = cf.getContext('2d'), W = im.width, H = im.height;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.drawImage(im, 0, 0);
  if (flush > .01) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(255,125,75,${.13 * flush})`; g.fillRect(0, 0, W, H); }
  f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, W, H);
  if (cold > .01) { f.drawImage(im, 0, 0); f.globalCompositeOperation = 'source-atop'; f.fillStyle = 'rgba(175,210,255,.15)'; f.fillRect(0, 0, W, H);
    f.fillStyle = 'rgba(240,248,255,.9)'; for (const [u, v, r, a] of RIME) { f.globalAlpha = a; f.beginPath(); f.arc(u * W, v * H, r, 0, 7); f.fill(); } f.globalAlpha = 1;
    f.globalCompositeOperation = 'destination-in'; const m = f.createLinearGradient(0, 0, W, 0), e = 1 - cold;  // melt sweeps tip → base
    m.addColorStop(0, `rgba(0,0,0,${Math.max(0, 1 - e * 1.8)})`); m.addColorStop(1, `rgba(0,0,0,${Math.max(0, 1 - e * 1.1)})`); f.fillStyle = m; f.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over'; g.drawImage(cf, 0, 0); }
  bendPiece(ctx, c, box, pivot, rot, curl);
}
// bendPiece: draws a cut piece as a bent finger, not a rigid card. `pivot` = {at:[u,v] base of the digit in the piece's own
// fractions, dir: +1 tip to the right / −1 to the left, joint:[d0,d1] fractions of the width measured from the base}. The base
// side turns rigidly by `rot`; beyond it the piece is drawn as 2-px columns laid along a spine whose angle grows smoothly by
// `curl` across the joint (positive = clockwise in the page). So the digit changes shape: the segment past the joint folds.
function bendPiece(ctx, c, box, rig, rot, curl) {
  const W = c.width, H = c.height, k = (box[2] - box[0]) / W, px = rig.at[0] * W, py = rig.at[1] * H, dir = rig.dir;
  const j0 = rig.joint[0] * W, j1 = rig.joint[1] * W, sm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), STEP = 2;
  ctx.save(); ctx.translate(box[0] + px * k, box[1] + py * k); ctx.scale(k, k);
  ctx.save(); ctx.rotate(rot);                                      // base side (behind the pivot): rigid
  if (dir > 0) ctx.drawImage(c, 0, 0, px + 1, H, -px, -py, px + 1, H); else ctx.drawImage(c, px - 1, 0, W - px + 1, H, -1, -py, W - px + 1, H);
  ctx.restore();
  let sx = 0, sy = 0; const n = dir > 0 ? W - px : px;
  for (let d = 0; d < n; d += STEP) {
    const w = Math.min(STEP, n - d), a = rot + curl * sm((d + w / 2 - j0) / (j1 - j0));
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(a);
    if (dir > 0) ctx.drawImage(c, px + d, 0, w, H, 0, -py, w + 2, H); else ctx.drawImage(c, px - d - w, 0, w, H, -w - 2, -py, w + 2, H);
    ctx.restore(); sx += dir * w * Math.cos(a); sy += dir * w * Math.sin(a);
  }
  ctx.restore();
}
// flex(t): the thumb's fold at its joint, in radians (+ = the tip curls down over the rim). Frozen stiff until the visible
// breath reaches the hand; as the frost melts it curls ("hands" → "warm"), then opens past rest and settles (so the shape
// changes both ways inside 5.0–6.5 s); a small curl again on "cold" and on "No". The fingers follow at a smaller angle.
function flex(t, api) {
  const h = wordAt(2, 'hands'), w = wordAt(2, 'warm'), cold = wordAt(3, 'cold'), no = wordAt(4, 'No');
  return api.key(t, [[0, 0], [h + .02, 0], [w + .05, .34], [w + .22, .34], [w + .55, -.10], [w + .85, 0],
    [cold + .18, 0], [cold + .36, .16], [cold + .7, 0], [no + .06, 0], [no + .2, .13], [no + .5, 0]]);
}

// ───────────────────────── page 2 overlays: same mouth, two effects ─────────────────────────
function drawPaths(ctx, t, api) {
  const same = wordAt(3, 'same'), hot = wordAt(3, 'hot'), cold = wordAt(3, 'cold'), end = PH5[4].t1;
  const grow = api.span(t, same - .05, same + .55, api.ease.inOut), fade = 1 - api.span(t, end + .05, end + .6);
  if (grow <= 0) return; const [lx, ly] = REGIONS.lips;
  const path = (q, p, col, lit) => { ctx.save(); ctx.globalAlpha = fade * (.45 + .5 * lit); ctx.strokeStyle = col; ctx.lineWidth = 4 + 3 * lit; ctx.setLineDash([22, 16]);
    ctx.lineDashOffset = -t * 60; ctx.beginPath(); const N = 40; for (let i = 0; i <= N * grow; i++) { const u = i / N, x = (1 - u) * (1 - u) * (lx + 25) + 2 * u * (1 - u) * q[0] + u * u * p[0], y = (1 - u) * (1 - u) * (ly + 10) + 2 * u * (1 - u) * q[1] + u * u * p[1]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); };
  path([1380, 760], [1560, 1040], '#9fd3ff', api.pulse(t, hot - .05, hot + .7, .15));      // to the soup: it cools
  path([1820, 560], [2215, 985], '#ff6b35', api.pulse(t, cold - .05, cold + .7, .15));      // to the hand: it warms
}
function drawLabels(ctx, t, api) {
  const hot = wordAt(3, 'hot'), cold = wordAt(3, 'cold'), yes = wordAt(4, 'Yes'), no = wordAt(4, 'No'), end = PH5[4].t1;
  const lab = (x, y, a, b, sw, col, t0) => { const v = api.span(t, t0, t0 + .3, api.ease.out); if (v <= 0) return; const k = api.span(t, sw, sw + .14);
    const dim = 1 - .35 * api.span(t, end + .2, end + .7);
    if (k < 1) api.text(ctx, a, x, y - 8 * k, { font: 'JetBrains Mono', weight: 700, size: 22, color: col, align: 'center', alpha: v * Math.pow(1 - k, 3) * dim, stroke: 'rgba(0,0,0,.75)', strokeW: 5 });
    if (k > 0) api.text(ctx, b, x, y + 8 * (1 - k), { font: 'JetBrains Mono', weight: 700, size: 30, color: col, align: 'center', alpha: k * k * dim, stroke: 'rgba(0,0,0,.75)', strokeW: 6 }); };
  const c = camera(t), s = 1280 / PW * c.z, sp = (x, y) => [640 + (x - c.cx) * s, 360 + (y - c.cy) * s];
  const [ax, ay] = sp(1590, 1045), [bx, by] = sp(2330, 925);
  lab(ax, ay, 'COOLS', 'YES', yes, '#9fd3ff', hot + .1);
  lab(bx, by, 'WARMS', 'NO', no, '#ff6b35', cold + .1);
}

export function draw(ctx, t, api) {
  const c = camera(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0b0a09'; ctx.fillRect(0, 0, 1280, 720);
  if (c.page === 11) { shotA(ctx, t, api, c); ctx.setTransform(1, 0, 0, 1, 0, 0); api.vignette(ctx, .5); return; }
  pageTransform(ctx, c);
  ctx.drawImage(P2, 0, 0, PW, PH);
  // soup steam: breath response with a short travel lag; strength drops after each blow on the soup (it is cooling)
  const bend = effect('soup', t, .07);
  let strength = 1.4; for (const b of BREATHS) if (b.target === 'soup') strength -= .16 * b.amp * api.span(t, b.hold, b.recover + .4, api.ease.inOut);
  drawSteam(ctx, t, api, bend, Math.max(.7, strength));
  drawTorn(ctx, t, BREATHS[0], api);
  drawRipple(ctx, t, effect('soup', t, .12));
  // the hand: cold (frost) until the visible breath reaches it, then warm; fingers flex
  const w = warmth(t, api), flush = api.pulse(t, wordAt(2, 'warm') - .1, wordAt(2, 'warm') + .9, .35) * .9 + .4 * api.pulse(t, wordAt(3, 'cold') + .1, wordAt(3, 'cold') + .6, .2);
  const fx = flex(t, api);
  drawHandPiece(ctx, FING, cv.fi, cv.fiF, REGIONS.fingers, { at: [.97, .45], dir: -1, joint: [.3, .55] }, -.04 * fx, -.4 * fx, 1 - w, flush);
  drawHandPiece(ctx, THUMB, cv.th, cv.thF, REGIONS.thumb, { at: [.1, .55], dir: 1, joint: [.33, .47] }, .05 * fx, fx, 1 - w, flush);
  drawPlume(ctx, t, api);
  drawPaths(ctx, t, api);
  // the same tag crosses the cut onto the man who blows, and leaves before the first blow lands on the steam
  const b1 = BREATHS[0]; drawTag(ctx, c, 1 - api.span(t, b1.onset - .05, b1.onset + .35), [705, 1050], [960, 720], api, 'left');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawLabels(ctx, t, api);
  api.vignette(ctx, .45);
}
