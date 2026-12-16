// films/onyx/M-29/R3/scene.js — M-29 R3 "Angelus Novus" · SCION 69 A Movie — Borrowed Continuity, Exposed Construction
// The Chronicler's "chain of events" is built as montage from four separate recordings (cue -> action -> action -> reaction),
// cut on motion and driven by a rising machine pulse; the Ragpicker's "No!" stops it with an empty interval before the
// anticipated arrival. The chain is then laid out as a strip with every edge marked editorial, snaps, and falls as wreckage
// in front of the angel's feet; it runs in reverse ("make whole") while the sound keeps breaking forward; the storm throws it
// back and the pile grows sky-high; the top of the pile, the chain's "wheel", is shown wide: a 1927 intertitle,
// "The wheel of progress ever turning." The round ends on shot 1 at rest beside the source register.
// All working state (cues, sources, shots, edges, intervals, pile, score) is data in timeline.json (build_timeline.py).
let TL, C, P2, KLEE, P4, ANGEL, GRAIN, MASK, MASKX; const CL = {};
const PW = 2881, PH = 1621, S0 = 1280 / 2881;               // page 4 / page 2 in full-page pixels; S0 = page -> screen at zoom 1
const ANGEL_BOX = [1013, 249, 1837, 1208];                  // assets.json figure_box of angel.png on page 4
const EYES = [1759, 545], FEET = [1150, 1150];              // page-4 points read off the page (eyes; lowest foot)

export async function setup(api) {
  TL = await api.json('timeline.json'); C = TL.cues;
  [P2, KLEE, P4, ANGEL] = await Promise.all(['assets/p2.jpg', 'assets/klee_p2.jpg', 'assets/p4_plate.jpg', 'assets/angel.png'].map(p => api.img(p)));
  for (const k of ['cart', 'wheelcard', 'sf_walk', 'sf_rubble', 'mse_rubble', 'tor_house', 'tor_funnel', 'tacoma']) CL[k] = await api.clip('assets/' + k);
  GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256; const g = GRAIN.getContext('2d'), id = g.createImageData(256, 256), r = api.rand(29);
  for (let i = 0; i < id.data.length; i += 4) { const v = r() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0);
  MASK = document.createElement('canvas'); MASK.width = 1280; MASK.height = 720; MASKX = MASK.getContext('2d');
}

// ---------- sources and shots ------------------------------------------------------------------------------------------
function frameOf(src, lt, mode = 'loop') {                   // a source image at local time lt (clips at their own 10 fps)
  if (src === 'klee_p2') return KLEE; const c = CL[src]; if (!c) return KLEE; const n = c.count, i = Math.floor(lt * c.fps);
  if (mode === 'pingpong') { const m = ((i % (2 * n - 2)) + (2 * n - 2)) % (2 * n - 2); return c.images[m < n ? m : 2 * n - 2 - m]; }
  if (mode === 'hold') return c.images[Math.max(0, Math.min(n - 1, i))];
  return c.images[((i % n) + n) % n];
}
function shortPlace(p) { return p === 'San Francisco' ? 'S.F.' : p.split(' ')[0]; }
function srcLabel(k) { const s = TL.sources[k]; return s.kind === 'drawing' ? `drawing · this film · page ${k === 'klee_p2' ? 2 : 4}` : `${s.title} · ${s.year} · ${s.place}`; }
function chip(ctx, api, x, y, txt, col = '#c9c2b8', o = {}) {   // a source/status chip: mono type on a dark slab
  ctx.save(); ctx.font = `${o.weight || 700} ${o.size || 13}px "JetBrains Mono"`; const w = ctx.measureText(txt).width + 14, h = (o.size || 13) + 9;
  if (o.alpha != null) ctx.globalAlpha *= o.alpha; const bx = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.fillStyle = 'rgba(10,10,12,.82)'; ctx.fillRect(bx, y, w, h); ctx.fillStyle = col; ctx.fillRect(bx, y, 3, h);
  ctx.fillStyle = col; ctx.textBaseline = 'middle'; ctx.fillText(txt, bx + 8, y + h / 2 + 1); ctx.restore(); return w;
}
// drawShot: one shot full screen with its crop (the montage view)
function drawShot(ctx, api, sh, t) {
  const lt = (sh.from || 0) + (t - sh.t0), im = frameOf(sh.src, lt, 'hold'), push = 1 + 0.06 * api.clamp((t - sh.t0) / (sh.t1 - sh.t0));
  api.cover(ctx, im, 0, 0, api.W, api.H, { zoom: sh.crop.zoom * push, cx: sh.crop.cx, cy: sh.crop.cy });
}
// drawTile: a shot as a print on the table / in the pile: border, picture, its source line
function drawTile(ctx, api, src, cx, cy, w, rot, lt, o = {}) {
  const h = w * .75; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6; ctx.fillStyle = '#e9e1cf'; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12 + (o.caption ? 16 : 0)); ctx.shadowColor = 'transparent';
  const im = frameOf(src, lt, o.mode || 'pingpong'), cr = o.crop || { zoom: 1, cx: .5, cy: .5 };
  api.cover(ctx, im, -w / 2, -h / 2, w, h, { zoom: cr.zoom, cx: cr.cx, cy: cr.cy });
  if (o.caption) { ctx.fillStyle = '#1b1712'; ctx.font = `700 ${Math.max(9, Math.min(12, w / 22))}px "JetBrains Mono"`; ctx.textBaseline = 'middle'; ctx.fillText(o.caption, -w / 2, h / 2 + 13, w); }
  if (o.tag) { const ts = o.tagSize || 12; ctx.font = `700 ${ts}px "JetBrains Mono"`; const tw = ctx.measureText(o.tag).width + 12; ctx.fillStyle = o.tagCol || '#6fc3ff'; ctx.fillRect(-w / 2, -h / 2, tw, ts + 6); ctx.fillStyle = '#0a0a0c'; ctx.textBaseline = 'middle'; ctx.fillText(o.tag, -w / 2 + 6, -h / 2 + (ts + 6) / 2 + .5); }
  ctx.restore();
}

// ---------- the apparent-causality graph (top band during the chain) --------------------------------------------------
function chainGraph(ctx, api, t, broken) {
  const amber = api.colour('THE CHRONICLER'), shots = TL.shots, x0 = 22, y = 16, bw = 176, gap = 64;
  const head = api.span(t, C.n_end - .1, C.n_end + .3);
  chip(ctx, api, x0, y, 'A CHAIN MADE FROM SEPARATE RECORDINGS · every link is a cut', amber, { alpha: head, size: 12 });
  const yy = y + 30;
  shots.forEach((sh, i) => {
    const a = api.span(t, sh.t0 - .05, sh.t0 + .2); if (a <= 0) return; const x = x0 + i * (bw + gap), s = TL.sources[sh.src];
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,10,12,.82)'; ctx.fillRect(x, yy, bw, 36); ctx.strokeStyle = amber; ctx.lineWidth = t >= sh.t0 && t < sh.t1 ? 2.5 : 1; ctx.strokeRect(x, yy, bw, 36);
    ctx.fillStyle = amber; ctx.font = '700 11px "JetBrains Mono"'; ctx.fillText(`${sh.n} ${sh.fn.toUpperCase()}`, x + 7, yy + 14);
    ctx.fillStyle = '#ddd5c8'; ctx.font = '400 12px "JetBrains Mono"'; ctx.fillText(`${s.kind === 'drawing' ? 'drawing, 2026' : s.year + ' · ' + shortPlace(s.place)}`, x + 7, yy + 29);
    if (i > 0) { const ax = x - gap + 4, e = TL.edges[i - 1]; ctx.strokeStyle = amber; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, yy + 18); ctx.lineTo(x - 6, yy + 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 6, yy + 18); ctx.lineTo(x - 13, yy + 13); ctx.lineTo(x - 13, yy + 23); ctx.fill(); ctx.font = '400 9px "JetBrains Mono"'; ctx.fillStyle = '#bfb6a6'; ctx.fillText(e.status, ax, yy + 34); }
    ctx.restore();
  });
  // the anticipated fifth node: the arrival the cut promises
  const last = shots[shots.length - 1], a5 = api.span(t, last.t0 + .3, last.t0 + .6); if (a5 > 0) {
    const x = x0 + 4 * (bw + gap); ctx.save(); ctx.globalAlpha = a5 * (broken ? .9 : .55 + .45 * Math.abs(Math.sin(t * 6))); ctx.setLineDash([5, 4]); ctx.strokeStyle = amber; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - gap + 4, yy + 18); ctx.lineTo(x - 6, yy + 18); ctx.stroke(); ctx.strokeRect(x, yy, 120, 36); ctx.setLineDash([]);
    ctx.fillStyle = amber; ctx.font = '700 11px "JetBrains Mono"'; ctx.fillText('5 ARRIVAL ?', x + 8, yy + 22);
    if (broken) { ctx.strokeStyle = api.colour('THE RAGPICKER'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 4, yy - 4); ctx.lineTo(x + 124, yy + 40); ctx.moveTo(x + 124, yy - 4); ctx.lineTo(x - 4, yy + 40); ctx.stroke(); }
    ctx.restore(); }
}

// ---------- the angel and the camera on page 4 --------------------------------------------------------------------------
function cam4(t, api) {                                     // {z, fx, fy}: zoom and page focus
  const k = api.key(t, [[C.r_no, [3.3, EYES[0] - 60, EYES[1] + 30]], [C.r_staring - .15, [3.0, EYES[0] - 40, EYES[1] + 30]], [C.r_backward + .5, [1.55, 1700, 760]],
    [C.r_where + .1, [1.55, 1700, 760]], [C.r_where + .7, [1.0, PW / 2, PH / 2]], [C.r_pile, [1.0, PW / 2, PH / 2]], [C.r_sky, [1.04, PW / 2 + 60, PH / 2 - 20]]]);
  const z = k[0], hw = 640 / (S0 * z), hh = 360 / (S0 * z); return { z, fx: api.clamp(k[1], hw, PW - hw), fy: api.clamp(k[2], hh, PH - hh) };
}
function toScreen(cm, px, py) { const s = S0 * cm.z; return [(px - cm.fx) * s + 640, (py - cm.fy) * s + 360]; }
function angelPose(t, api) {                                 // offsets in page px; sx < 1 = wings pulled in toward the body
  const bob = 7 * Math.sin(t * 2.1); let dx = 0, dy = bob, rot = 0, sc = 1, sx = 1;
  const stay = api.span(t, C.r_wants, C.r_wants + .8, api.ease.inOut) * (1 - api.span(t, C.r_storm, C.r_storm + .5));
  dx += 45 * stay; rot += .05 * stay;                                                     // leans toward the pile: wants to stay
  const st = api.span(t, C.r_storm, C.r_storm + 1.2), shake = st * (1 - api.span(t, C.r_this - .3, C.r_this));
  dx += -90 * st + shake * 22 * api.noise(t * 9, 3); dy += shake * 16 * api.noise(t * 11, 5); rot += -.06 * st + shake * .05 * api.noise(t * 7, 9);
  for (const tc of [C.r_violence + .1, C.r_close]) { const p = api.span(t, tc, tc + .35, api.ease.out), back = api.span(t, tc + .35, tc + .75, api.ease.elastic); sx *= 1 - .2 * p * (1 - back); }   // tries to close the wings; the storm forces them open
  const pr = api.span(t, C.r_propels, C.r_g4_end, api.ease.inOut);                        // propelled backward into the future
  dx += -980 * pr; dy += -260 * pr; sc *= 1 - .5 * pr; rot += -.1 * pr;
  return { dx, dy, rot, sc, sx };
}
function drawAngel(ctx, api, t, cm) {
  const p = angelPose(t, api), pv = [1600, 700], s = S0 * cm.z; const [x, y] = toScreen(cm, pv[0] + p.dx, pv[1] + p.dy);
  ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.scale(s * p.sc * p.sx, s * p.sc); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 14;
  ctx.drawImage(ANGEL, ANGEL_BOX[0] - pv[0], ANGEL_BOX[1] - pv[1], ANGEL_BOX[2] - ANGEL_BOX[0], ANGEL_BOX[3] - ANGEL_BOX[1]); ctx.restore();
  return p;
}
function drawPage4(ctx, api, cm, alpha = 1) {
  const s = S0 * cm.z; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(640, 360); ctx.scale(s, s); ctx.translate(-cm.fx, -cm.fy); ctx.drawImage(P4, 0, 0, PW, PH); ctx.restore();
}
// the storm: archive funnel cloud behind, page 4 kept only over the pile (gradient mask), wind streaks right -> left
function stormLayer(ctx, api, t, cm) {
  const a = api.span(t, C.r_storm - .2, C.r_storm + .6);
  ctx.save(); ctx.globalAlpha = a; api.cover(ctx, frameOf('tor_funnel', (t - C.r_storm) * .55, 'pingpong'), 0, 0, api.W, api.H, { zoom: 1.15 + .04 * Math.sin(t * .7), cx: .45, cy: .4 });
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#b8402e'; ctx.fillRect(0, 0, api.W, api.H); ctx.restore();
  MASKX.globalCompositeOperation = 'source-over'; MASKX.clearRect(0, 0, 1280, 720); const s = S0 * cm.z;
  MASKX.save(); MASKX.translate(640, 360); MASKX.scale(s, s); MASKX.translate(-cm.fx, -cm.fy); MASKX.drawImage(P4, 0, 0, PW, PH); MASKX.restore();
  const g = MASKX.createLinearGradient(380, 0, 900, 0); g.addColorStop(0, `rgba(0,0,0,${1 - a})`); g.addColorStop(1, 'rgba(0,0,0,1)');
  MASKX.globalCompositeOperation = 'destination-in'; MASKX.fillStyle = g; MASKX.fillRect(0, 0, 1280, 720); ctx.drawImage(MASK, 0, 0);
  ctx.save(); ctx.globalAlpha = a * (1 - api.span(t, C.r_this - .3, C.r_this)); ctx.strokeStyle = 'rgba(245,225,200,.5)'; ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const h = Math.sin(i * 91.7) * 43758.5, f = h - Math.floor(h), sp = 900 + 900 * f, len = 40 + 140 * f;
    const x = 1400 - (((t * sp + i * 377) % 1700)), y = (i * 53.3) % 600 + 20 * Math.sin(t * 2 + i); ctx.lineWidth = 1 + 2 * f; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y - len * .12); ctx.stroke(); }
  ctx.restore();
}

// ---------- the chain as a strip, the pile, the reversal ----------------------------------------------------------------
// every tile: source, crop, home (strip slot or off-screen), pile slot, the time it falls; chain tiles come from TL.shots
function tiles() {
  if (tiles.v) return tiles.v; const sh = n => TL.shots[n - 1];
  const strip = i => ({ x: 215 + i * 275, y: 230, w: 230, r: 0 });
  const sky = { x: 1460, y: -260, w: 240, r: .5 };
  const T = [
    { k: 'klee', src: 'klee_p2', crop: { zoom: 1, cx: .5, cy: .38 }, home: strip(0), slot: { x: 990, y: 300, w: 210, r: .08 }, tIn: C.r_upon, chain: 1 },
    { k: 'cart', src: 'cart', crop: sh(2).crop, home: strip(1), slot: { x: 1095, y: 420, w: 230, r: .12 }, tIn: C.r_catastrophe + .45, chain: 2, lt0: 0 },
    { k: 'wheel', src: 'wheelcard', crop: sh(3).crop, home: strip(2), slot: { x: 1185, y: 270, w: 200, r: -.18 }, tIn: C.r_piling, chain: 3, lt0: .3 },
    { k: 'walk', src: 'sf_walk', crop: sh(4).crop, home: strip(3), slot: { x: 880, y: 455, w: 250, r: -.1 }, tIn: C.r_catastrophe, chain: 4, lt0: 7.6, widen: true },
    { k: 'rub', src: 'sf_rubble', crop: { zoom: 1.1, cx: .5, cy: .6 }, home: sky, slot: { x: 690, y: 415, w: 380, r: .04 }, tIn: C.r_hurls, big: true },
    { k: 'mse', src: 'mse_rubble', crop: { zoom: 1.05, cx: .5, cy: .5 }, home: sky, slot: { x: 1150, y: 455, w: 250, r: -.06 }, tIn: C.r_hurls + .45 },
    { k: 'house', src: 'tor_house', crop: { zoom: 1.1, cx: .5, cy: .5 }, home: sky, slot: { x: 860, y: 330, w: 230, r: .15 }, tIn: C.r_feet },
  ];
  const SKY = [['sf_rubble', 1000, 205, 230, -.1], ['mse_rubble', 1160, 165, 220, .14], ['tor_house', 880, 140, 210, .05], ['sf_walk', 1070, 95, 220, -.2], ['cart', 1215, 70, 190, .1], ['wheelcard', 1090, 52, 220, -.05]];
  SKY.forEach(([src, x, y, w, r], i) => T.push({ k: 'sky' + i, src, crop: src === 'wheelcard' ? sh(3).crop : { zoom: 1.1, cx: .5, cy: .55 }, home: { x: 1350 + i * 30, y: -240, w, r: .6 }, slot: { x, y, w, r },
    tIn: api_lerp(C.r_pile, C.r_sky, i / (SKY.length - 1)), skyTile: true, lt0: src === 'wheelcard' ? .3 : i * .7 }));
  T.push({ k: 'front', src: 'tor_house', crop: { zoom: 1.05, cx: .5, cy: .5 }, home: { x: 1500, y: 300, w: 300, r: .3 }, slot: { x: 640, y: 400, w: 430, r: -.03 }, tIn: C.r_grows - .2, skyTile: true });
  // the one print whose footage holds an irreversible event (a bridge deck falling into water): it lands on "feet", is lifted to
  // the front on "He wants to stay" and is run backward there, frame by frame, while the sound plays its collapse forward
  T.push({ k: 'bridge', src: 'tacoma', crop: { zoom: 1, cx: .5, cy: .5 }, home: { x: 1460, y: -260, w: 240, r: .5 }, slot: { x: 1010, y: 385, w: 250, r: .07 },
    front: { x: 1052, y: 318, w: 440, r: 0 }, tIn: C.r_feet - .3, rev: true });
  return (tiles.v = T);
}
const api_lerp = (a, b, x) => a + (b - a) * x;
// the reversal print: forward while it falls and lands (the deck drops, the water splashes up, peaking as it is lifted at tR0),
// then frame by frame backward at the source's own 24 fps from tR0 until frame 1 (the deck back up), held there short of whole;
// on the storm it plays forward again as it is thrown back on the pile. revWindow() is shared with build_sound.py's events.
function revWindow() { const D = CL.tacoma.count / CL.tacoma.fps, tR0 = C.r_wants + .45; return { D, tR0, tR1: tR0 + D }; }
function revState(api, T, t, hStart) {
  const { D, tR0 } = revWindow(), eps = 1e-4;
  let lt; if (t < tR0) lt = D - (tR0 - t); else if (t < C.r_storm) lt = D - (t - tR0); else lt = (t - C.r_storm) * 1.6;
  lt = api.clamp(lt, 0, D - eps);
  const p = api.span(t, T.tIn, T.tIn + .42, api.ease.in), f = api.span(t, C.r_wants, tR0, api.ease.inOut) * (1 - api.span(t, hStart, hStart + .5, api.ease.in));
  const a = T.home, b = T.slot, F = T.front, arc = Math.sin(Math.PI * p);
  const x = api.lerp(api.lerp(a.x, b.x, p), F.x, f), y = api.lerp(api.lerp(a.y, b.y, p) - 90 * arc, F.y, f), w = api.lerp(api.lerp(a.w, b.w, p), F.w, f), r = api.lerp(api.lerp(a.r, b.r, p) + .5 * arc, F.r, f);
  return { p, x, y, w, r, lt, front: f, reversing: t >= tR0 && t < C.r_storm, frame: Math.floor(lt * CL.tacoma.fps) + 1 };
}
function tileState(api, T, i, t) {                          // p: 0 = home, 1 = on the pile; returns position + clip time
  const gStart = C.r_wants + .15, gEnd = C.r_smashed + .3, hStart = C.r_storm + .25, n = 7;
  if (T.rev) return revState(api, T, t, hStart);
  let p = api.span(t, T.tIn, T.tIn + .42, api.ease.in);
  if (!T.skyTile) {
    const gi = gStart + (n - 1 - i) / (n - 1) * (gEnd - gStart - .7);                    // reversal runs in the reverse order of the fall
    p = api.lerp(p, .05, api.span(t, gi, gi + .7, api.ease.inOut));                       // ... and stops just short of whole
    const hi = hStart + i * .11; p = api.lerp(p, 1, api.span(t, hi, hi + .45, api.ease.in));   // the storm throws it back
  }
  // clip time: forward, then backward through the reversal, then forward again
  const base = (T.lt0 || 0) + .2; let lt;
  if (T.skyTile || t < gStart) lt = base + Math.max(0, t - (T.tIn - 2));
  else if (t < hStart) lt = base + (gStart - (T.tIn - 2)) - (t - gStart) * 1.4;
  else lt = base + (gStart - (T.tIn - 2)) - (hStart - gStart) * 1.4 + (t - hStart);
  const a = T.home, b = T.slot, arc = Math.sin(Math.PI * p);
  return { p, x: api.lerp(a.x, b.x, p), y: api.lerp(a.y, b.y, p) - 90 * arc, w: api.lerp(a.w, b.w, p), r: api.lerp(a.r, b.r, p) + .5 * arc * (i % 2 ? 1 : -1), lt,
    reversing: !T.skyTile && t >= gStart && t < hStart };
}
function shake(api, t) {                                     // camera shake from every landing on the pile
  let s = 0; for (const T of tiles()) { const d = t - (T.tIn + .42); if (d > 0 && d < .5 && !(t > C.r_wants && t < C.r_storm)) s += (T.big ? 14 : 5) * Math.exp(-d * 9); }
  return [s * api.noise(t * 40, 1), s * api.noise(t * 40, 2)];
}

// ---------- the exposure and the register -------------------------------------------------------------------------------
function register(ctx, api, t, t0) {
  const blue = api.colour('THE RAGPICKER'), rows = [
    ['1', 'drawing, page 2 of this film', '2026', 'the "cue"'], ['2', 'Wheels of Progress', '1927 USA', 'the cart'], ['3', 'Wheels of Progress: intertitle', '1927 USA', 'the "wheel"'],
    ['4', 'SF Earthquake Aftermath 6', '1906 S.F.', 'the "arrival"'], ['5', 'SF Earthquake Aftermath 1', '1906 S.F.', 'rubble'], ['6', 'Men, Steel and Earthquakes', '1960 n.s.', 'rubble'],
    ['7', 'Tacoma Narrows Bridge Collapse', '1940 Wash.', 'run backward'], ['8', 'Tornado (education film)', 'n.d. USA', 'house, storm']];
  const x = 800, y = 46; ctx.save(); ctx.globalAlpha = api.span(t, t0, t0 + .3); ctx.fillStyle = 'rgba(10,10,12,.88)'; ctx.fillRect(x - 14, y - 30, 470, 520);
  ctx.fillStyle = blue; ctx.fillRect(x - 14, y - 30, 4, 520); ctx.font = '700 14px "JetBrains Mono"'; ctx.fillText('SOURCE REGISTER · 8 separate recordings', x, y - 6); ctx.restore();
  rows.forEach((r, i) => { const a = api.span(t, t0 + .12 + i * .1, t0 + .35 + i * .1); if (a <= 0) return; const yy = y + 30 + i * 52; ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = blue; ctx.font = '700 15px "JetBrains Mono"'; ctx.fillText(r[0], x, yy); ctx.fillStyle = '#f0ebe2'; ctx.font = '700 16px Inter'; ctx.fillText(r[1], x + 24, yy);
    ctx.fillStyle = '#bdb4a6'; ctx.font = '400 14px "JetBrains Mono"'; ctx.fillText(`${r[2]} · ${r[3]}`, x + 24, yy + 20); ctx.restore(); });
  const a = api.span(t, t0 + .9, t0 + 1.2); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = blue; ctx.font = '700 15px "JetBrains Mono"';
    ctx.fillText('every link between them: editorial', x, y + 30 + 8 * 52 + 4); ctx.fillStyle = '#bdb4a6'; ctx.font = '400 13px "JetBrains Mono"'; ctx.fillText('no one event · no common cause', x, y + 30 + 8 * 52 + 24); ctx.restore(); }
}

// ---------- draw --------------------------------------------------------------------------------------------------------
export function draw(ctx, t, api) {
  const amber = api.colour('THE CHRONICLER'), blue = api.colour('THE RAGPICKER');
  // A · the Chronicler points to the painting (page 2)
  if (t < C.n_end) {
    const k = api.key(t, [[0, [1.22, 2080, 860]], [C.n_klee - .1, [1.3, 2020, 760]], [C.n_end - .05, [2.55, 1830, 420]]]), z = k[0], s = S0 * z;
    const hw = 640 / s, hh = 360 / s, fx = api.clamp(k[1], hw, PW - hw), fy = api.clamp(k[2], hh, PH - hh);
    ctx.save(); ctx.translate(640, 360); ctx.scale(s, s); ctx.translate(-fx, -fy); ctx.drawImage(P2, 0, 0, PW, PH);
    const g = api.span(t, C.n_points - .05, C.n_painting + .3, api.ease.out), hx = 1985, hy = 1095, tx = 1840, ty = 470;   // pointer from his hand to the painting
    if (g > 0) { ctx.strokeStyle = amber; ctx.lineWidth = 9; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(api.lerp(hx, tx, g), api.lerp(hy, ty, g)); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(hx, hy, 16, 0, 7); ctx.fillStyle = amber; ctx.fill(); if (g > .98) { ctx.lineWidth = 8; ctx.strokeRect(1500, 40, 640, 760); } }
    ctx.restore();
    chip(ctx, api, 22, 18, 'THE CHRONICLER points', amber, { alpha: api.span(t, C.n_points - .1, C.n_points + .2) * (1 - api.span(t, C.n_klee, C.n_klee + .3)) });
    chip(ctx, api, 22, 18, "page 2: a drawing of Klee's Angelus Novus (1920)", '#c9c2b8', { alpha: api.span(t, C.n_klee, C.n_klee + .3) });
    grain(ctx, api, t, .05); api.vignette(ctx, .4); return;
  }
  // B · the chain: four separate recordings cut on motion
  if (t < C.r_no) {
    const sh = TL.shots.find(s => t >= s.t0 && t < s.t1) || TL.shots[TL.shots.length - 1];
    if (sh.src === 'klee_p2') { ctx.fillStyle = '#0d0c0b'; ctx.fillRect(0, 0, 1280, 720); const z = 1 + .05 * api.span(t, sh.t0, sh.t1);
      ctx.save(); ctx.translate(640, 372); ctx.scale(z, z); const kh = 640, kw = kh * KLEE.width / KLEE.height; ctx.drawImage(KLEE, -kw / 2, -kh / 2 + 6, kw, kh); ctx.restore(); }
    else drawShot(ctx, api, sh, t);
    grain(ctx, api, t, .07); api.vignette(ctx, .5);
    chainGraph(ctx, api, t, false);
    chip(ctx, api, 22, 548, `SHOT ${sh.n} · ${sh.fn.toUpperCase()} · ${srcLabel(sh.src)}`, amber, { size: 13 });
    // the Chronicler's reading: an arrow toward the future
    const fa = api.span(t, C.c_flying - .1, C.c_flying + .4) ; if (fa > 0) { ctx.save(); ctx.globalAlpha = fa; ctx.strokeStyle = amber; ctx.fillStyle = amber; ctx.lineWidth = 5;
      const x1 = 860 + 80 * api.span(t, C.c_flying, C.r_no); ctx.beginPath(); ctx.moveTo(640, 150); ctx.lineTo(x1 + 300, 150); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1 + 318, 150); ctx.lineTo(x1 + 296, 138); ctx.lineTo(x1 + 296, 162); ctx.fill();
      ctx.font = '700 22px Inter'; ctx.fillText('FUTURE', x1 + 170, 138); ctx.restore(); }
    return;
  }
  // C · the empty interval: "No!" stops the chain before the arrival
  const iv = TL.intervals[0];
  if (t < iv.t1) { ctx.fillStyle = '#121214'; ctx.fillRect(0, 0, 1280, 720); grain(ctx, api, t, .05); chainGraph(ctx, api, t, true); return; }
  // J/K · the wider view of the "wheel", the register, shot 1 at rest
  if (t >= C.r_this) { exposure(ctx, api, t); return; }

  // D-I · the angel on page 4
  const cm = cam4(t, api), [sx, sy] = shake(api, t); ctx.save(); ctx.translate(sx, sy);
  if (t >= C.r_storm - .2) stormLayer(ctx, api, t, cm); else drawPage4(ctx, api, cm);
  const pose = drawAngel(ctx, api, t, cm);
  // D · his eyes: he looks back at the pile; his back is to the future
  const dA = api.span(t, C.r_staring - .1, C.r_staring + .35) * (1 - api.span(t, C.r_where + .2, C.r_where + .6));
  if (dA > 0) { const [ex, ey] = toScreen(cm, EYES[0] + 15, EYES[1]); ctx.save(); ctx.globalAlpha = dA; ctx.strokeStyle = blue; ctx.fillStyle = blue; ctx.lineWidth = 6;
    const L = 330 * api.span(t, C.r_staring, C.r_backward + .3, api.ease.out); ctx.beginPath(); ctx.moveTo(ex + 20, ey); ctx.lineTo(ex + 20 + L, ey + L * .35); ctx.stroke();
    ctx.font = '700 24px Inter'; ctx.fillText('HE LOOKS AT THE PAST', Math.min(ex + 40, 900), ey + L * .35 + 44);
    const [bx, by] = toScreen(cm, 1150, 620); ctx.strokeStyle = amber; ctx.fillStyle = amber; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 260, by + 10); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(bx - 278, by + 11); ctx.lineTo(bx - 254, by - 2); ctx.lineTo(bx - 254, by + 22); ctx.fill(); ctx.font = '700 20px Inter'; ctx.fillText('FUTURE: behind his back', Math.max(20, bx - 300), by - 18); ctx.restore(); }
  if (t >= C.r_no && t < C.r_where) chip(ctx, api, 22, 18, 'page 4 of this film · drawing', '#c9c2b8', { alpha: api.span(t, iv.t1, iv.t1 + .3) });
  // E-I · the strip, the pile
  if (t >= C.r_where - .1) {
    const dim = api.span(t, C.r_where, C.r_where + .4) * (1 - api.span(t, C.r_catastrophe - .1, C.r_catastrophe + .6)); if (dim > 0) { ctx.fillStyle = `rgba(8,8,10,${.6 * dim})`; ctx.fillRect(-20, -20, 1320, 760); }
    const T = tiles(), st = T.map((x, i) => tileState(api, x, i, t)), snap = api.span(t, C.r_sees, C.r_sees + .25);
    // links of the strip (only while the chain tiles are home)
    T.forEach((x, i) => { if (!x.chain || x.chain === 1) return; const a = st[i - 1], b = st[i], vis = api.span(t, C.r_where + .2 + i * .15, C.r_where + .5 + i * .15) * (1 - Math.max(a.p, b.p) * 3);
      if (vis <= 0.01) return; const e = TL.edges[x.chain - 2], x0 = a.x + a.w / 2 + 6, x1 = b.x - b.w / 2 - 6, y = (a.y + b.y) / 2, gap = 9 * snap;
      ctx.save(); ctx.globalAlpha = api.clamp(vis); ctx.strokeStyle = amber; ctx.lineWidth = 4; const mid = (x0 + x1) / 2;
      for (const [u, v] of [[x0, mid - gap], [mid + gap, x1]]) { ctx.beginPath(); ctx.moveTo(u, y); ctx.lineTo(v, y); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(mid - 6 - gap, y, 9, 6, 0, 0, 7); ctx.ellipse(mid + 6 + gap, y, 9, 6, 0, 0, 7); ctx.stroke(); ctx.restore();
      chip(ctx, api, mid, y + 108, e.status.toUpperCase(), amber, { align: 'center', size: 12, alpha: api.clamp(vis) });
      ctx.save(); ctx.globalAlpha = api.clamp(vis) * api.span(t, C.r_chain, C.r_chain + .3); ctx.fillStyle = '#e8e0d0'; ctx.font = '400 12px "JetBrains Mono"'; ctx.textAlign = 'center';
      api.wrap(ctx, e.short, 150).forEach((s, j) => ctx.fillText(s, mid, y + 150 + j * 15)); ctx.restore(); });
    // tiles: draw by depth (smaller slot first so the big ones land in front)
    const depth = i => st[i].front > 0 ? 1e4 : st[i].p > .5 ? T[i].slot.w : 0, order = T.map((x, i) => i).sort((i, j) => depth(i) - depth(j));
    for (const i of order) { const x = T[i], s = st[i]; const vis = x.chain ? api.span(t, C.r_where + (x.chain - 1) * .15, C.r_where + .3 + (x.chain - 1) * .15) : (s.p > 0.001 ? 1 : 0);
      if (vis <= 0 || (x.skyTile && s.p <= 0.001)) continue; let crop = x.crop;
      if (x.widen) { const w = api.span(t, C.r_catastrophe + .3, C.r_catastrophe + 1.6, api.ease.inOut); crop = { zoom: api.lerp(crop.zoom, 1, w), cx: api.lerp(crop.cx, .5, w), cy: api.lerp(crop.cy, .5, w) }; }
      const src = TL.sources[x.src], cap = `${src.kind === 'drawing' ? 'drawing 2026' : src.year + ' · ' + src.title}`;
      if (x.rev) { drawTile(ctx, api, x.src, s.x, s.y, s.w, s.r, s.lt, { crop, alpha: vis, caption: s.w > 400 ? `${cap} · ${src.place.split(' ').pop()}` : s.w > 150 ? cap : null, mode: 'hold', tagSize: 16,
          tag: s.reversing ? `◀ RUN IN REVERSE · frame ${String(s.frame).padStart(2, '0')} of ${CL.tacoma.count}` : null }); continue; }
      drawTile(ctx, api, x.src, s.x, s.y, s.w, s.r, s.lt, { crop, alpha: vis, caption: s.w > 150 ? cap : null, tag: s.reversing && s.p > .2 ? '◀ PATH REVERSED' : (x.widen && t > C.r_catastrophe + .9 && t < C.r_wants ? 'WIDER: 1906 RUINS' : null), mode: 'pingpong' }); }
    if (t >= C.r_where && t < C.r_catastrophe + .4) chip(ctx, api, 22, 18, 'THE CHAIN, LAID OUT: 4 recordings, 3 cuts', amber, { alpha: api.span(t, C.r_where, C.r_where + .3) });
    if (t >= C.r_catastrophe + .4 && t < C.r_wants) chip(ctx, api, 22, 18, 'ONE PILE: the chain plus 1906, 1940, 1960, n.d. wreckage · no common cause', blue, { alpha: api.span(t, C.r_catastrophe + .4, C.r_catastrophe + .7) });
    if (t >= C.r_wants && t < C.r_storm) chip(ctx, api, 22, 18, 'RUN IN REVERSE · editorial · the sound does not reverse', blue, { alpha: api.span(t, C.r_wants + .2, C.r_wants + .5) });
    if (t >= C.r_storm && t < C.r_propels) chip(ctx, api, 22, 18, 'STORM: Tornado, education film, n.d. · behind page 4', '#c9c2b8', { alpha: api.span(t, C.r_storm + .3, C.r_storm + .6) });
    if (t >= C.r_propels && t < C.r_this) chip(ctx, api, 22, 18, pose && t > C.r_pile ? 'THE PILE GROWS: the same recordings, again' : 'HE IS BLOWN BACKWARD: his back to the future', t > C.r_pile ? blue : amber, { alpha: 1 });
  }
  ctx.restore(); grain(ctx, api, t, .05); api.vignette(ctx, .45);
}
function exposure(ctx, api, t) {
  const blue = api.colour('THE RAGPICKER'), T = tiles(), i = T.findIndex(x => x.k === 'sky5'), s = tileState(api, T[i], i, C.r_this - .05);
  ctx.fillStyle = '#0c0c0e'; ctx.fillRect(0, 0, 1280, 720);
  const e = api.span(t, C.r_this, C.r_this + .55, api.ease.inOut), w = api.lerp(s.w, 720, e), cx = api.lerp(s.x, 395, e), cy = api.lerp(s.y, 300, e), r = api.lerp(s.r, 0, e);
  const wide = api.span(t, C.r_this + .45, C.r_this + 1.35, api.ease.inOut), cr = TL.shots[2].crop, crop = { zoom: api.lerp(cr.zoom, 1, wide), cx: api.lerp(cr.cx, .5, wide), cy: api.lerp(cr.cy, .5, wide) };
  const rest = api.span(t, C.r_end, C.r_end + .3);
  drawTile(ctx, api, 'wheelcard', cx, cy, w, r, .3 + (t - C.r_this), { crop, mode: 'pingpong', caption: 'Wheels of Progress · 1927 · USA · intertitle', alpha: 1 - rest * .999 });
  if (rest > 0) drawTile(ctx, api, 'klee_p2', 395, 300, 720, 0, 0, { crop: { zoom: 1, cx: .5, cy: .4 }, caption: 'shot 1, at rest · drawing, page 2 of this film', alpha: rest, tag: 'SHOT 1 · CUE', tagCol: api.colour('THE CHRONICLER') });
  const lab = api.span(t, C.r_this + 1.2, C.r_this + 1.5) * (1 - rest);
  if (lab > 0) chip(ctx, api, 40, 20, "the chain's \"wheel\": an intertitle from a 1927 road film", blue, { alpha: lab });
  register(ctx, api, t, C.r_this + .5);
  grain(ctx, api, t, .04);
}
function grain(ctx, api, t, a) { const f = Math.floor(t * 24); ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; const ox = (f * 73) % 256, oy = (f * 151) % 256;
  ctx.translate(-ox, -oy); for (let x = 0; x < 1280 + 256; x += 256) for (let y = 0; y < 720 + 256; y += 256) ctx.drawImage(GRAIN, x, y); ctx.restore(); }
