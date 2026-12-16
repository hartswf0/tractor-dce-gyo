// films/onyx/M-12/R5/scene.js — M-12 R5 "Language is this city" · SCION 83 Berlin: Symphony of a Great City (civic rhythm, unequal pulses)
// Support: SCION 68 Powers of Ten (one located subject carried across scales). Lead swarm of the film: SCION 55 (one word, 'slab', in its uses).
//
// The voice is the clock: cues.json (cues.py) holds every sentence's start/end from the pauses in the voice and the word cues.
// motion.json (motion.py) holds MEASURED motion for every archive clip (energy, flow direction, moving-area density, energy peaks).
//
// Passages (all times come from cues.json):
//   site()      page 1, tight on the slab, pulling out (the opening frame; the closing frame returns to it)
//   sweep()     page 7: the Foreman's arm (cut, split at the sleeve) sweeps up from the ground and the camera follows it across the city
//   calculus()  "a calculus of logic": one grid, one beat for every place; it falls apart on "Bishop"
//   dive()      Powers of Ten: page 7 -> the old town -> a real city from the air (San Francisco 1932)
//   board()     the symphony board: four places enter on their words, each at its own measured pulse, each located on page 7
//   pause()     the beat stops: a woman waits at a crossing while a freight train and a man pass (Valley Town 1940, 1x)
//   use()       resumes through a practical encounter: a cart pulled past doorsteps (A Place to Live 1948)
//   relay()     "use in the language-game": the slab outline matches a flat thing in three shots, then each widens to show its use
//   shutdown()  "explanations come to an end": the three shots stop one by one
//   dusk()      evening, lights on (Another Suburban Sky 2007, a time-lapse); the 'essence' slab appears in the sky and is not there
//   bedrock()   page 8: down to the bedrock of hands
//   ret()       the opening frame again, in evening light, the slab now marked with the uses we saw
// Native SCION 83 objects: PLACES (place/time blocks with declared dates), motion.json + lanes() (motion direction/cycle/density),
//   EVENTS (opening / shift-change / pause / closure), MATCHES (graphic correspondences), dayStrip() (the constructed day, disclosed),
//   locators on page 7 (recurring-site anchor and contextual wide shot). Sound: sound.py (original score + synthetic stand-ins, labelled).
const PAGE = '/media/ch12_THE-BISHOP-vs-THE-FOREMAN/';
const ORANGE = '#ff6b35', INK = '#f4f1ea', PW = 2881, PH = 1621, BASE = Math.max(1280 / PW, 720 / PH);
let P1, P7, P8, PLATE7, ARM, BODY, CU, MO, AS, X = {};

// ---------- place/time blocks: every foraged shot, with its declared source, date and what it is (never more than that) ----------
const PLACES = {
  aerial: { dir: 'assets/x_aerial', title: 'San Francisco by the Golden Gate', year: '1932', what: 'a city from the air' },
  alley:  { dir: 'assets/x_alley',  title: 'Valley Town', year: '1940', what: 'two men walk up an alley, lunch pails in hand', loc: [1000, 1010], word: 'OLD STREETS' },
  suburb: { dir: 'assets/x_suburb', title: 'According to Plan', year: '1952', what: 'a new tract: one road, one house after another', loc: [2235, 990], word: 'NEW SUBURBS' },
  board:  { dir: 'assets/x_board',  title: 'Junior High Schools in New York City', year: '1961', what: 'a blackboard in use (notation, not chemistry)', loc: [2405, 645], word: 'NOTATIONS' },
  crew:   { dir: 'assets/x_crew',   title: 'Golden Gate City', year: 'n.d.', what: 'a crew hauling a net onto a cart (silent: no cry is heard)', loc: [995, 1290], word: 'CRIES' },
  wait:   { dir: 'assets/x_wait',   title: 'Valley Town', year: '1940', what: 'she waits at the crossing; a freight train and a man pass' },
  cart:   { dir: 'assets/x_cart',   title: 'A Place to Live', year: '1948', what: 'a boy pulls a cart past the doorsteps' },
  rebar:  { dir: 'assets/x_rebar',  title: 'Builders of the Broad Highway', year: 'n.d.', what: 'a man works on the steel of a slab before the pour' },
  dusk:   { dir: 'assets/x_dusk',   title: 'Another Suburban Sky', year: '2007', what: 'evening over towers and a crane: windows light up (a time-lapse)' },
};
// graphic correspondences: the slab's flat shape found in three shots, then the context that says what each one is for
const MATCHES = [
  { clip: 'rebar',  cue: 'meaning', at: 0.6, crop: { zoom: 2.6, cx: .55, cy: .82 }, use: 'steel laid, to be poured' },
  { clip: 'suburb', cue: 'use',     at: 1.2, crop: { zoom: 2.8, cx: .30, cy: .78 }, use: 'paved, to be driven on' },
  { clip: 'board',  cue: 'game',    at: 0.4, crop: { zoom: 2.4, cx: .55, cy: .28 }, use: 'slate, to be written on' },
];
let C = {}, S = [];             // word cues, sentence pieces (from cues.json)
const E = {};                   // EVENTS: passage boundaries (opening, flows, pause, use, closure), built in setup from C and S

export async function setup(api) {
  [P1, P7, P8] = await Promise.all([1, 7, 8].map(n => api.img(PAGE + n + '.png')));
  [PLATE7, ARM, BODY] = await Promise.all(['assets/p7_armplate.jpg', 'assets/f7_arm.png', 'assets/f7_body.png'].map(p => api.img(p)));
  CU = await api.json('cues.json'); MO = await api.json('motion.json'); AS = await api.json('assets/assets.json');
  for (const k in PLACES) { X[k] = await api.clip(PLACES[k].dir); PLACES[k].meta = X[k]; }
  C = CU.words; S = [...CU.pieces['16'], ...CU.pieces['17']];
  Object.assign(E, CU.events);   // passage boundaries, computed from the voice by cues.py (sound.py reads the same)

  const fr = AS.find(r => r.arm_box); ARM.box = fr.arm_box; BODY.box = fr.body_box; ARM.piv = fr.shoulder_pivot;
  for (const m of MATCHES) if (!PLACES[m.clip]) throw new Error('match refers to a missing place ' + m.clip);
  for (const k in PLACES) if (!MO['x_' + k]) throw new Error('no motion record for ' + k);
}

// ---------- camera on a page: centre (page px) and zoom (1 = whole page fills the frame) ----------
function view(X0, Y0, z) {
  const s = BASE * z, hw = 640 / s, hh = 360 / s;
  const cx = Math.min(PW - hw, Math.max(hw, X0)), cy = Math.min(PH - hh, Math.max(hh, Y0));
  return { s, cx, cy, x: px => (px - cx) * s + 640, y: py => (py - cy) * s + 360 };
}
function drawPage(ctx, img, v, o = {}) {
  ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha; const k = img.width / PW;
  ctx.drawImage(img, (v.cx - 640 / v.s) * k, (v.cy - 360 / v.s) * k, 1280 / v.s * k, 720 / v.s * k, 0, 0, 1280, 720); ctx.restore();
}
const lerp = (a, b, x) => a + (b - a) * x;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sp = (t, a, b, e) => { const x = cl((t - a) / (b - a)); return e ? e(x) : x; };

// ---------- small type ----------
function tag(ctx, str, x, y, o = {}) {
  const size = o.size || 13; ctx.save(); ctx.font = `${o.weight || 700} ${size}px "JetBrains Mono"`; const w = ctx.measureText(str).width;
  if (o.alpha != null) ctx.globalAlpha = o.alpha; const ax = o.align === 'right' ? x - w - 16 : o.align === 'center' ? x - w / 2 - 8 : x;
  ctx.fillStyle = o.bg || 'rgba(8,8,10,.8)'; ctx.fillRect(ax, y - size - 5, w + 16, size + 11);
  if (o.bar) { ctx.fillStyle = o.bar; ctx.fillRect(ax, y - size - 5, 3, size + 11); }
  ctx.fillStyle = o.color || INK; ctx.fillText(str, ax + 8, y); ctx.restore(); return w + 16;
}
function srcTag(k) {               // source id, title, date and the source timecode of what is on screen
  const m = PLACES[k].meta, a = (m.interval[0] || 0) + (m.cut[0] || 0), mm = Math.floor(a / 60), ss = (a - mm * 60).toFixed(1).padStart(4, '0');
  return `${m.title.length > 34 ? m.title.slice(0, 33) + '…' : m.title} (${PLACES[k].year}) · MIA ${m.id.slice(0, 8)} · src ${mm}:${ss}`;
}

// ---------- clips ----------
function frameOf(k, lt, o = {}) {      // lt: seconds since this shot began on screen; o.speed (marked on screen when != 1), o.loop, o.from
  const c = X[k], f = Math.floor(((o.from || 0) + lt * (o.speed || 1)) * c.fps);
  const i = o.loop ? ((f % c.count) + c.count) % c.count : cl(f, 0, c.count - 1); return { img: c.images[i], i };
}
function drawShot(ctx, k, lt, x, y, w, h, o = {}) {
  const { img, i } = frameOf(k, lt, o); const z = o.zoom || 1, s = Math.max(w / img.width, h / img.height) * z, sw = w / s, sh = h / s;
  const sx = cl((o.cx ?? .5) * img.width - sw / 2, 0, img.width - sw), sy = cl((o.cy ?? .5) * img.height - sh / 2, 0, img.height - sh);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.filter) ctx.filter = o.filter; ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); ctx.restore(); return i;
}
function energyAt(k, i) { const m = MO['x_' + k]; return m.energy[cl(i, 0, m.count - 1)] || 0; }
function isPeak(k, i, win = 1) { const p = MO['x_' + k].peaks; return p.some(q => Math.abs(q - i) <= win); }
function flowArrow(ctx, k, i, x, y) {   // measured mean optical flow over the last 6 frames, drawn as a direction arrow
  const m = MO['x_' + k]; let dx = 0, dy = 0; for (let j = Math.max(1, i - 5); j <= i; j++) { dx += m.dx[j] || 0; dy += m.dy[j] || 0; }
  const n = Math.hypot(dx, dy); if (n < .8) { ctx.save(); ctx.fillStyle = '#9aa'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); ctx.restore(); return; }
  const L = Math.min(22, 6 + n * 1.6), ux = dx / n, uy = dy / n; ctx.save(); ctx.strokeStyle = ORANGE; ctx.fillStyle = ORANGE; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x - ux * L / 2, y - uy * L / 2); ctx.lineTo(x + ux * L / 2, y + uy * L / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + ux * (L / 2 + 5), y + uy * (L / 2 + 5)); ctx.lineTo(x + ux * L / 2 - uy * 5, y + uy * L / 2 + ux * 5); ctx.lineTo(x + ux * L / 2 + uy * 5, y + uy * L / 2 - ux * 5); ctx.fill(); ctx.restore();
}

// ---------- 1. the site: page 1, tight on the slab, pulling out ----------
const SLAB_C = [1440, 1215], SLAB_Z = 3.6;
function site(ctx, t, api, grade = 0) {
  const k = sp(t, 0, E.whip, api.ease.inOut), z = lerp(SLAB_Z, 1.45, k), v = view(lerp(SLAB_C[0], 1560, k), lerp(SLAB_C[1], 820, k), z);
  drawPage(ctx, P1, v); dust(ctx, t, v, 1 - grade * .7); return v;
}
function dust(ctx, t, v, a = 1) {      // site dust drifting right to left over the slab (drawn, not archival)
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 26; i++) {
    const r = api_rand(i), px = 900 + ((r[0] * 1500 - t * (40 + r[1] * 60)) % 1500 + 1500) % 1500, py = 1050 + r[2] * 420 + Math.sin(t * .7 + i) * 12;
    const g = ctx.createRadialGradient(v.x(px), v.y(py), 0, v.x(px), v.y(py), (30 + r[1] * 60) * v.s);
    const R = (30 + r[1] * 60) * v.s; g.addColorStop(0, `rgba(230,200,150,${.10 * a})`); g.addColorStop(1, 'rgba(230,200,150,0)'); ctx.fillStyle = g; ctx.fillRect(v.x(px) - R, v.y(py) - R, 2 * R, 2 * R);
  }
  ctx.restore();
}
function api_rand(i) { const f = n => { const v = Math.sin((i * 3 + n) * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; return [f(1), f(2), f(3)]; }

// ---------- 2. the sweep: page 7, the arm rises from the ground across the city ----------
function armAngle(t) {   // radians added to the drawn pose: +1.2 = lowered toward the ground, 0 = the page's own pointing arm
  const a = sp(t, E.armUp0, E.armUp1); return 1.2 * (1 - (a <= 0 ? 0 : a >= 1 ? 1 : 1 + 2.2 * Math.pow(a - 1, 3) + 1.2 * Math.pow(a - 1, 2)));
}
function page7(ctx, t, v, swept = true) {
  const th = swept ? armAngle(t) : 0;
  if (Math.abs(th) < 1e-3) { drawPage(ctx, P7, v); return; }
  drawPage(ctx, PLATE7, v);
  const [ax0, ay0] = ARM.box, [px, py] = ARM.piv; ctx.save(); ctx.translate(v.x(px), v.y(py)); ctx.rotate(th); ctx.scale(v.s, v.s);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.drawImage(ARM, ax0 - px, ay0 - py); ctx.restore();
  ctx.save(); ctx.translate(v.x(BODY.box[0]), v.y(BODY.box[1])); ctx.scale(v.s, v.s); ctx.drawImage(BODY, 0, 0); ctx.restore();
}
function sweep(ctx, t, api) {
  const k = sp(t, E.armUp0 + .15, E.travel1 + .1, api.ease.inOut);
  const v = view(lerp(520, 1440, k), lerp(880, 810, k), lerp(2.15, 1.0, k)); page7(ctx, t, v);
  if (t < E.p7 + .14) { const a = 1 - sp(t, E.p7, E.p7 + .14); ctx.save(); ctx.globalAlpha = a * .8; ctx.fillStyle = '#e9d9b8'; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); }
  // the fingertip's path: a short orange trail while the arm moves
  const tip = [728, 690], [px, py] = ARM.piv; ctx.save(); ctx.strokeStyle = 'rgba(255,107,53,.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
  let on = false; for (let tt = Math.max(E.armUp0, t - .35); tt <= t; tt += .02) { const th = armAngle(tt), dx = tip[0] - px, dy = tip[1] - py, x = px + dx * Math.cos(th) - dy * Math.sin(th), y = py + dx * Math.sin(th) + dy * Math.cos(th); on ? ctx.lineTo(v.x(x), v.y(y)) : ctx.moveTo(v.x(x), v.y(y)); on = true; }
  if (t > E.armUp0 && t < E.armUp1 + .3) ctx.stroke(); ctx.restore();
  return v;
}
function whip(ctx, t, api) {           // page 1 -> page 7: a fast pan to the right, drawn as smeared copies
  const a = sp(t, E.whip, E.p7); const v1 = site(ctx, E.whip, api);
  ctx.save(); for (let i = 0; i < 6; i++) { ctx.globalAlpha = .22; ctx.drawImage(ctx.canvas, -a * 260 * (i + 1) / 6, 0); } ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e9d9b8'; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
}

// ---------- 3. the calculus: one grid, one beat ----------
const SYM = ['∧', '→', '¬', '∀', '∨', '⊢', '=', '∃'];
function calculus(ctx, t, api) {
  const v = view(1440, 810, 1 + .05 * sp(t, E.calc0, E.dive0)); page7(ctx, t, v, false);
  const grow = sp(t, E.calc0 + .1, C.calculus + .1, api.ease.out), cols = 8, rows = 4, x0 = 40, y0 = 52, cw = 150, ch = 128;
  const beat = .5, ph = ((t - C.calculus) % beat + beat) % beat, flash = t > C.calculus ? Math.exp(-ph * 9) : 0;
  ctx.save(); ctx.fillStyle = `rgba(10,14,20,${.45 * grow})`; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const fall = t > E.crack ? Math.max(0, t - E.crack - .05 * ((c * 5 + r * 3) % 7)) : 0, dy = 900 * fall * fall, rot = fall * ((c + r) % 2 ? .6 : -.5);
    const x = x0 + c * cw, y = y0 + r * ch; if (dy > 760) continue;
    ctx.save(); ctx.translate(x + cw / 2, y + ch / 2 + dy); ctx.rotate(rot);
    ctx.strokeStyle = `rgba(200,225,255,${.85 * grow})`; ctx.lineWidth = 2; ctx.strokeRect(-cw / 2, -ch / 2, cw * Math.min(1, grow * 1.3), ch);
    if (t > C.calculus - .1) { const s = 42 * (1 + .35 * flash); ctx.font = `700 ${s}px "JetBrains Mono"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(220,235,255,${.7 + .3 * flash})`; ctx.fillText(SYM[(r * cols + c) % SYM.length], 0, 0); }
    ctx.restore();
  }
  const a = sp(t, E.calc0, E.calc0 + .3) * (1 - sp(t, E.crack + .3, E.crack + .6));
  tag(ctx, 'A CALCULUS · one beat for every place · every 0.50 s', 40, 38, { alpha: a, bar: '#c8e1ff' });
  if (t > E.crack + .2) tag(ctx, 'THIS CITY · old town left, new blocks right (page 7)', 40, 38, { alpha: sp(t, E.crack + .3, E.crack + .6), bar: ORANGE });
}

// ---------- 4. the dive: Powers of Ten, page -> old town -> a city from the air ----------
function dive(ctx, t, api) {
  const k = sp(t, E.dive0, E.city + .12, api.ease.in), v = view(lerp(1440, 1010, k), lerp(810, 640, k), lerp(1.05, 5.2, k));
  const xf = sp(t, E.city - .06, E.city + .16);
  if (xf < 1) page7(ctx, t, v, false);
  if (xf > 0) drawShot(ctx, 'aerial', t - (E.city - .06), 0, 0, 1280, 720, { zoom: lerp(1.35, 1.04, sp(t, E.city - .06, E.board0 + .3, api.ease.out)), alpha: xf, filter: 'contrast(1.1)' });
  const sc = xf < .5 ? `SCALE · drawn page ×${lerp(1, 5.2, k).toFixed(1)}` : 'SCALE · the air over a real city';
  tag(ctx, sc, 40, 38, { bar: ORANGE, alpha: sp(t, E.dive0, E.dive0 + .2) });
  if (xf > .5) tag(ctx, srcTag('aerial'), 40, 62, { size: 12, weight: 400, alpha: xf });
}

// ---------- 5. the board: four places, four measured pulses, each located on page 7 ----------
const PANELS = [
  { k: 'alley', cue: 'maze', r: [40, 44, 336, 252], loop: true },
  { k: 'suburb', cue: 'suburbs', r: [392, 44, 336, 252] },
  { k: 'board', cue: 'notations', r: [40, 308, 336, 252] },
  { k: 'crew', cue: 'cries', r: [392, 308, 336, 252] },
];
const MAP = [760, 44, 480, 270], LANES = { x: 760, y: 336, w: 480, h: 42 };
function mapPt(p) { return [MAP[0] + p[0] / PW * MAP[2], MAP[1] + p[1] / PH * MAP[3]]; }
function board(ctx, t, api) {
  const lt = t - (E.city - .06); drawShot(ctx, 'aerial', lt, 0, 0, 1280, 720, { zoom: 1.04, filter: 'contrast(1.1)' });
  const dim = sp(t, E.board0, E.board0 + .5); ctx.save(); ctx.fillStyle = `rgba(9,10,12,${.93 * dim})`; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
  // page 7 as the contextual wide shot: where each place belongs in the drawn city
  const mapA = sp(t, E.board0, E.board0 + .5); ctx.save(); ctx.globalAlpha = mapA; ctx.drawImage(P7, MAP[0], MAP[1], MAP[2], MAP[3]); ctx.strokeStyle = '#555'; ctx.strokeRect(...MAP); ctx.restore();
  tag(ctx, 'PAGE 7 · where each place sits in the drawn city', MAP[0], MAP[1] + MAP[3] + 2, { size: 11, weight: 400, alpha: mapA * .9 });
  PANELS.forEach((p, n) => {
    const t0 = C[p.cue] - .08; if (t < t0) return; const pl = PLACES[p.k], [x, y, w, h] = p.r, a = sp(t, t0, t0 + .28, api.ease.out);
    const [mx, my] = mapPt(pl.loc); const cxp = lerp(mx, x + w / 2, a), cyp = lerp(my, y + h / 2, a), sw = lerp(24, w, a), sh = lerp(18, h, a);
    const i = drawShot(ctx, p.k, t - t0, cxp - sw / 2, cyp - sh / 2, sw, sh, { loop: p.loop });
    const pk = isPeak(p.k, i), e = energyAt(p.k, i);
    ctx.save(); ctx.strokeStyle = pk ? ORANGE : 'rgba(244,241,234,.55)'; ctx.lineWidth = pk ? 4 : 1.5; ctx.strokeRect(cxp - sw / 2, cyp - sh / 2, sw, sh); ctx.restore();
    // locator: the dot on page 7 and a line to the shot while it arrives
    ctx.save(); ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(mx, my, 6 + 4 * Math.exp(-(t - t0) * 4), 0, 7); ctx.fill();
    ctx.font = '700 12px "JetBrains Mono"'; ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n + 1), mx, my + .5);
    const la = 1 - sp(t, t0 + .5, t0 + 1.1); if (la > 0) { ctx.globalAlpha = la; ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(cxp + (mx > cxp ? sw / 2 : -sw / 2), cyp - sh / 2); ctx.stroke(); }
    ctx.restore();
    if (a > .95) {
      tag(ctx, `${n + 1} ${pl.word}`, x, y + 20, { bar: ORANGE, size: 13 });
      tag(ctx, `${pl.title.slice(0, 26)}${pl.title.length > 26 ? '…' : ''} (${pl.year})${p.loop ? ' · 1× looped' : ' · 1×'}`, x, y + h - 6, { size: 11, weight: 400 });
      flowArrow(ctx, p.k, i, x + w - 18, y + 18);
    }
  });
  lanes(ctx, t, api);
}
function lanes(ctx, t, api) {          // pulse lanes: the calculus's one beat against each place's measured motion energy (last 3 s)
  const a = sp(t, E.board0 + .2, E.board0 + .6); if (a <= 0) return; const { x, y, w, h } = LANES, lx = x + 104, lw = w - 104, span = 3;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,8,10,.85)'; ctx.fillRect(x, y - 6, w, h * 5 + 12);
  const rows = [{ name: 'calculus', col: '#c8e1ff' }, ...PANELS.map((p, n) => ({ name: `${n + 1} ${PLACES[p.k].word.toLowerCase()}`, p, col: ORANGE }))];
  rows.forEach((r, j) => {
    const yy = y + j * h + h / 2; ctx.font = '400 12px "JetBrains Mono"'; ctx.fillStyle = r.p && t < C[r.p.cue] - .08 ? '#666' : INK; ctx.textBaseline = 'middle'; ctx.fillText(r.name, x + 8, yy);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx, yy + h * .32); ctx.lineTo(lx + lw, yy + h * .32); ctx.stroke();
    if (!r.p) {   // the calculus: one fixed beat, still ticking, greyed: the board does not follow it
      for (let b = Math.ceil((t - span - C.calculus) / .5); ; b++) { const tb = C.calculus + b * .5; if (tb > t) break; const xx = lx + lw - (t - tb) / span * lw; if (xx < lx) continue;
        ctx.fillStyle = 'rgba(200,225,255,.6)'; ctx.fillRect(xx - 1, yy - h * .3, 2, h * .6); }
      return;
    }
    const t0 = C[r.p.cue] - .08; if (t < t0) return; const m = MO['x_' + r.p.k], c = X[r.p.k];
    ctx.strokeStyle = r.col; ctx.lineWidth = 1.6; ctx.beginPath(); let on = false;
    for (let px = 0; px <= lw; px += 3) { const tt = t - span + px / lw * span; if (tt < t0) continue; const { i } = frameOf(r.p.k, tt - t0, { loop: r.p.loop }); const e = m.energy[i] || 0;
      const X0 = lx + px, Y0 = yy + h * .32 - e * h * .62; on ? ctx.lineTo(X0, Y0) : ctx.moveTo(X0, Y0); on = true; }
    ctx.stroke();
    for (const pk of m.peaks) {          // the clip's own beats (energy peaks), possibly repeating if the shot loops
      for (let rep = 0; rep < 4; rep++) { const tp = t0 + (pk + rep * c.count) / c.fps; if (!r.p.loop && rep) break; if (tp > t || tp < t - span || tp < t0) continue;
        const xx = lx + lw - (t - tp) / span * lw; ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(xx, yy - h * .36, 3.2, 0, 7); ctx.fill(); }
    }
  });
  ctx.fillStyle = '#999'; ctx.font = '400 11px "JetBrains Mono"'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('measured motion per shot (motion.py) · dots = its own beats · now →', x + 8, y + h * 5 + 2);
  ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx + lw - 1, y - 4); ctx.lineTo(lx + lw - 1, y + h * 5 - 12); ctx.stroke(); ctx.restore();
}

// ---------- 6. the pause: the beat stops; one person waits while others pass ----------
const BOX = [268, 30, 744, 558];
function pause(ctx, t, api) {
  ctx.fillStyle = '#0b0b0c'; ctx.fillRect(0, 0, 1280, 720); const lt = t - E.pause0;
  const i = drawShot(ctx, 'wait', lt, ...BOX, { from: .3 });
  ctx.save(); ctx.strokeStyle = '#444'; ctx.strokeRect(...BOX); ctx.restore();
  tag(ctx, 'PAUSE · the beat stops', 40, 60, { bar: '#c8e1ff' });
  tag(ctx, 'Valley Town again (as in 1):', 40, 230, { size: 11, weight: 400 }); tag(ctx, 'another corner of the town', 40, 252, { size: 11, weight: 400 });
  ctx.save(); ctx.font = '700 44px "JetBrains Mono"'; ctx.fillStyle = INK; ctx.textAlign = 'right'; ctx.fillText(lt.toFixed(1) + ' s', 250, 140); ctx.restore();
  tag(ctx, 'she waits', 250, 172, { align: 'right', size: 12, weight: 400 });
  // where she stands (read off rendered stills: x .76-.87, y .45-.95 of the picture; she does not move in this interval)
  const bx = BOX[0] + .755 * BOX[2], by = BOX[1] + .45 * BOX[3], bw = .115 * BOX[2], bh = .5 * BOX[3];
  ctx.save(); ctx.strokeStyle = 'rgba(200,225,255,.8)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(bx, by, bw, bh); ctx.restore();
  tag(ctx, 'the freight train and', 1026, 120, { size: 12, weight: 400 }); tag(ctx, 'a passer-by keep moving', 1026, 144, { size: 12, weight: 400 });
  tag(ctx, `shot motion now ${(energyAt('wait', i) * 100).toFixed(0).padStart(3)}%`, 1026, 176, { size: 12, weight: 400, bar: ORANGE });
  tag(ctx, srcTag('wait') + ' · 1×', BOX[0], BOX[1] + BOX[3] - 6, { size: 11, weight: 400 });
  tag(ctx, 'sound: score stops;', 1026, 230, { size: 11, weight: 400 }); tag(ctx, 'synthetic street stand-in,', 1026, 252, { size: 11, weight: 400 }); tag(ctx, 'not location audio', 1026, 274, { size: 11, weight: 400 });
}
// ---------- 7. use: a practical encounter resumes the pulse ----------
function use(ctx, t, api) {
  ctx.fillStyle = '#0b0b0c'; ctx.fillRect(0, 0, 1280, 720); const lt = t - E.use0;
  const i = drawShot(ctx, 'cart', lt, ...BOX, { from: 3.5 }); const pk = isPeak('cart', i);
  ctx.save(); ctx.strokeStyle = pk ? ORANGE : '#444'; ctx.lineWidth = pk ? 4 : 1; ctx.strokeRect(...BOX); ctx.restore();
  tag(ctx, 'USE · the pulse comes back with the work', 40, 60, { bar: ORANGE });
  tag(ctx, 'a boy pulls a cart', 250, 100, { align: 'right', size: 12, weight: 400 });
  tag(ctx, 'past the doorsteps', 250, 126, { align: 'right', size: 12, weight: 400 });
  tag(ctx, 'direction of motion', 1026, 100, { size: 11, weight: 400 }); flowArrow(ctx, 'cart', i, 1200, 94);
  const u = sp(t, C.used - .05, C.used + .25); if (u > 0) tag(ctx, 'how it is used', 1026, 140, { alpha: u, bar: ORANGE });
  tag(ctx, srcTag('cart') + ' · 1×', BOX[0], BOX[1] + BOX[3] - 6, { size: 11, weight: 400 });
}

// ---------- 8. relay: one word, three uses (graphic match, then context) ----------
const SLOT = [[27, 175, 400, 300], [440, 175, 400, 300], [853, 175, 400, 300]];
function slabOutline(ctx, cx, cy, w, alpha) {    // the page-1 slab as a flat parallelogram
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = ORANGE; ctx.lineWidth = 3.5; ctx.beginPath();
  ctx.moveTo(cx - w * .5, cy + w * .14); ctx.lineTo(cx - w * .36, cy - w * .14); ctx.lineTo(cx + w * .5, cy - w * .14); ctx.lineTo(cx + w * .4, cy + w * .14); ctx.closePath(); ctx.stroke(); ctx.restore();
}
function relayShot(ctx, t, n, api, frozen = null) {
  const m = MATCHES[n], t0 = C[m.cue] - .1, [x, y, w, h] = SLOT[n]; if (t < t0) return;
  const open = sp(t, t0 + .45, t0 + 1.05, api.ease.inOut), tt = frozen != null ? Math.min(t, frozen) : t;
  const grey = frozen != null ? sp(t, frozen, frozen + .35) : 0;
  drawShot(ctx, m.clip, tt - t0, x, y, w, h, { from: m.at, zoom: lerp(m.crop.zoom, 1, open), cx: lerp(m.crop.cx, .5, open), cy: lerp(m.crop.cy, .5, open),
    filter: `saturate(${lerp(.15, 1, open) * (1 - grey)}) brightness(${1 - .45 * grey})`, alpha: sp(t, t0, t0 + .15) });
  ctx.save(); ctx.strokeStyle = 'rgba(244,241,234,.6)'; ctx.strokeRect(x, y, w, h); ctx.restore();
  slabOutline(ctx, x + w / 2, y + h / 2, w * lerp(.62, .2, open), 1 - open);
  tag(ctx, open < .5 ? 'SLAB ?' : 'SLAB · ' + m.use, x, y - 10, { bar: ORANGE, size: 13 });
  if (open > .6) tag(ctx, `${PLACES[m.clip].title.slice(0, 30)}${PLACES[m.clip].title.length > 30 ? '…' : ''} (${PLACES[m.clip].year}) · 1×`, x, y + h - 6, { size: 11, weight: 400 });
  if (frozen != null && t > frozen) tag(ctx, 'ENDS', x + w - 8, y + 28, { align: 'right', alpha: sp(t, frozen, frozen + .2), bar: '#c8e1ff' });
}
function relay(ctx, t, api) {
  ctx.fillStyle = '#0d0d0f'; ctx.fillRect(0, 0, 1280, 720);
  tag(ctx, 'ONE WORD IN USE · the shape is the same, the job is not', 27, 118, { bar: ORANGE, alpha: sp(t, E.relay0, E.relay0 + .3) });
  for (let n = 0; n < 3; n++) relayShot(ctx, t, n, api, E.shut0 + n * .5);      // each shot stops ('ENDS') in turn from 'explanations'
  // the outline travels from one match to the next (the word relayed)
  for (let n = 0; n < 2; n++) { const a = C[MATCHES[n].cue] + .5, b = C[MATCHES[n + 1].cue] - .1; if (t > a && t < b) {
    const k = sp(t, a, b, api.ease.inOut), [x1, y1, w1, h1] = SLOT[n], [x2, y2, w2, h2] = SLOT[n + 1];
    slabOutline(ctx, lerp(x1 + w1 / 2, x2 + w2 / 2, k), lerp(y1 + h1 / 2, y2 + h2 / 2, k) - Math.sin(k * Math.PI) * 60, lerp(.2, .62, k) * w1, .9); } }
}

// ---------- 9. dusk: the evening, lights on; the 'essence' is not found ----------
function dusk(ctx, t, api) {
  const lt = t - E.dusk0, speed = 12;    // a time-lapse in the source, shown 12x faster again: marked on screen
  drawShot(ctx, 'dusk', lt, 0, 0, 1280, 720, { speed, cy: .45 });
  tag(ctx, 'EVENING · shift ends, windows light up', 40, 60, { bar: ORANGE });
  tag(ctx, srcTag('dusk') + ' · a time-lapse, shown 12×', 40, 86, { size: 11, weight: 400 });
  const ea = sp(t, E.essence - .15, E.essence + .2) * (1 - sp(t, E.essence + .55, E.essence + 1.0));
  if (ea > 0) { ctx.save(); ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 30; slabOutline(ctx, 820, 210, 260, ea); ctx.restore();
    ctx.save(); ctx.globalAlpha = ea; ctx.font = 'italic 400 26px "Merriweather"'; ctx.fillStyle = '#ffe2a8'; ctx.textAlign = 'center'; ctx.fillText('"essence"?', 820, 150); ctx.restore();
    const c = sp(t, E.essence + .35, E.essence + .9); if (c > 0) { ctx.save(); ctx.globalAlpha = ea; ctx.strokeStyle = '#0b0b0c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(780, 172); ctx.lineTo(805, 205); ctx.lineTo(790, 225); ctx.lineTo(840, 250); ctx.stroke(); ctx.restore(); } }
}
// ---------- 10. bedrock: page 8 ----------
function bedrock(ctx, t, api) {
  const k = sp(t, E.bed0, E.bedrock, api.ease.inOut), shake = t > E.bedrock ? 7 * Math.exp(-(t - E.bedrock) * 12) * Math.sin((t - E.bedrock) * 90) : 0;
  const v = view(lerp(1440, 1300, k), lerp(560, 1010, k), lerp(1.15, 1.42, k));
  ctx.save(); ctx.translate(0, shake); drawPage(ctx, P8, v); ctx.restore();
  if (t < E.bed0 + .45) { const a = sp(t, E.bed0, E.bed0 + .45, api.ease.inOut); ctx.save(); ctx.translate(0, -a * 720); dusk(ctx, E.bed0, api); ctx.restore(); ctx.save(); ctx.translate(0, 720 - a * 720); drawPage(ctx, P8, v); ctx.restore(); }
  if (t > E.bedrock - .1) tag(ctx, 'BEDROCK · the hands that act', 40, 60, { bar: ORANGE, alpha: sp(t, E.bedrock - .1, E.bedrock + .2) });
}
// ---------- 11. the return: the opening frame, evening, the slab marked with its uses ----------
function ret(ctx, t, api) {
  const v = view(SLAB_C[0], SLAB_C[1], SLAB_Z); drawPage(ctx, P1, v);
  const g = sp(t, E.ret0, E.ret0 + .4); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(${lerp(255, 72, g)},${lerp(255, 84, g)},${lerp(255, 150, g)},1)`; ctx.fillRect(0, 0, 1280, 720);
  ctx.globalCompositeOperation = 'screen'; const lg = ctx.createRadialGradient(980, 300, 20, 980, 300, 700); lg.addColorStop(0, `rgba(255,170,90,${.28 * g})`); lg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
  api.vignette(ctx, .5 * g);
  // chalk on the slab: the uses the round showed, written in perspective on its top face
  const words = ['poured', 'driven on', 'written on', 'carted'];
  ctx.save(); ctx.translate(v.x(1440), v.y(1265)); ctx.transform(1, -.08, -.55, .5, 0, 0);
  words.forEach((w, n) => { const a = sp(t, E.ret0 + .15 + n * .12, E.ret0 + .35 + n * .12); ctx.globalAlpha = a; ctx.font = 'italic 700 74px "Merriweather"'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(30,25,40,.55)'; ctx.fillStyle = '#fbf7ee'; ctx.textAlign = 'center'; const X0 = (n % 2 ? 300 : -260), Y0 = -110 + Math.floor(n / 2) * 190 + (n % 2) * 30; ctx.strokeText(w, X0, Y0); ctx.fillText(w, X0, Y0); });
  ctx.restore();
}

// ---------- the constructed day: disclosed, phase by phase, with the sources' own dates ----------
function dayStrip(ctx, t) {
  if (t < E.board0 || t > E.ret0) return; const ph = [['OPENING', 0], ['FLOWS', E.board0], ['PAUSE', E.pause0], ['USE', E.use0], ['CLOSING', E.shut0], ['BEDROCK', E.bed0]];
  const cur = ph.filter(p => t >= p[1]).length - 1; ctx.save(); ctx.fillStyle = 'rgba(8,8,10,.86)'; ctx.fillRect(0, 0, 1280, 24);
  ctx.font = '700 12px "JetBrains Mono"'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c8e1ff'; ctx.fillText('A CONSTRUCTED DAY · edited from 8 films, 1932–2007, not one recorded day', 12, 12);
  let x = 640; ph.slice(1).forEach((p, n) => { const on = n + 1 === cur; ctx.fillStyle = on ? ORANGE : '#777'; ctx.fillText((n ? '› ' : '') + p[0], x, 12); x += ctx.measureText((n ? '› ' : '') + p[0]).width + 10; });
  ctx.restore();
}

// ---------- subtitles from the voice's own pauses ----------
export const subtitles = false;
function subs(ctx, t, api) {
  const k = S.findIndex((p, n) => t >= p.t0 - .04 && t < (S[n + 1] && S[n + 1].t0 - p.t1 < .7 ? S[n + 1].t0 - .04 : p.t1 + .3)); if (k < 0) return;
  const p = S[k], spk = k === 0 ? 'NARRATOR' : 'THE FOREMAN', nar = k === 0, size = 27, W = 1280, y0 = 720 - 54;
  ctx.save(); const font = `${nar ? 'italic ' : ''}400 ${size}px "${nar ? 'Merriweather' : 'Inter'}"`; ctx.font = font;
  const lines = api.wrap(ctx, p.text, 960), lh = size * 1.32, top = y0 - (lines.length - 1) * lh, w = Math.max(...lines.map(s => ctx.measureText(s).width));
  ctx.fillStyle = 'rgba(8,8,10,.78)'; const bx = W / 2 - w / 2 - 20, by = top - size - 30, bw = w + 40, bh = lines.length * lh + 44; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill();
  ctx.fillStyle = api.colour(spk); ctx.fillRect(bx, by, 4, bh); ctx.font = '700 13px "JetBrains Mono"'; ctx.textAlign = 'left'; ctx.fillText(spk, bx + 16, by + 19);
  ctx.font = font; ctx.textAlign = 'center'; ctx.fillStyle = INK; lines.forEach((s, i) => ctx.fillText(s, W / 2, top + i * lh)); ctx.restore();
}

export function draw(ctx, t, api) {
  if (t < E.whip) site(ctx, t, api);
  else if (t < E.p7) whip(ctx, t, api);
  else if (t < E.calc0) sweep(ctx, t, api);
  else if (t < E.dive0) calculus(ctx, t, api);
  else if (t < E.board0) dive(ctx, t, api);
  else if (t < E.pause0) board(ctx, t, api);
  else if (t < E.use0) pause(ctx, t, api);
  else if (t < E.relay0) use(ctx, t, api);
  else if (t < E.dusk0) relay(ctx, t, api);
  else if (t < E.bed0) dusk(ctx, t, api);
  else if (t < E.ret0) bedrock(ctx, t, api);
  else ret(ctx, t, api);
  dayStrip(ctx, t);
  subs(ctx, t, api);
}
