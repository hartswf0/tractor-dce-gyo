// M-30 R1 "Click" — SCION 1 (Terry Gilliam, comic cutout metamorphosis), supported by SCION 57 (microevents).
// One operator, repeated: FLATTEN. Each click hard-swaps one living cut-out for a print of itself (same place, white
// border, no shadow, no breath), holds it, then the print flies to the wall of prints and slaps on. The subjects get
// bigger each time: a family, a tourist walking out to the light, the light itself (the cave mouth), and last the
// photographer, whom the film's own shutter takes on "here".
//
// Native primitives, as typed things in this file:
//   engraved figures + source crops ...... FIG (cut-outs with page provenance in assets/assets.json)
//   pivot / card joints .................. pose*() return {x,y,rot,sc} about a pivot; the last print swings on its pin
//   matte layers ......................... draw order in draw(): plate | shadow | hole (backing card) | wall prints | dark | hole edge | figures | fliers | flash | shutter
//   substitution objects ................. PRINTS: canvases built in setup() from the same pose functions (makePrint)
//   semantic transformation graph ........ GRAPH: subject -[click]-> print -[fly]-> wall slot ; the light -> hole ;
//                                           walker -> the shadow (and the thought balloon, left on the plate) he leaves behind
//   held frames + impact sound ........... HOLD frames after each click; build/sound.py puts shutter, slap, pop, rip and clunk on the same cues
// Time base: seconds t, 24 fps; every cue comes from cues.json as (script line, offset) so it follows seg.json.

let A = {}, CUE = {}, PRINTS = {}, SH = null;
const B = 10;                                     // print border, px
const LIGHT = { x: 284, y: 128, w: 266, h: 440 }; // the cave mouth on the plate (screen px) — becomes print 3, leaves a hole

// ---------- the graph: who becomes what, when, and where it ends up -------------------------------------------------
const GRAPH = [
  { id: 'family', click: 'click1', land: 'have', slot: { x: 1096, y: 136, w: 205, rot: 0.11 } },
  { id: 'walker', click: 'real',   land: null,   slot: { x: 768,  y: 112, w: 150, rot: -0.09 } },
  { id: 'light',  click: 'pro',    land: 'ex',   slot: { x: 108,  y: 428, w: 150, rot: -0.07 } },
  { id: 'self',   click: 'here',   land: null,   slot: null },
];
const HOLD = 4 / 24;                              // a print is held where it was taken for 4 frames before it moves

export async function setup(api) {
  const cj = await api.json('cues.json');
  for (const [k, v] of Object.entries(cj)) if (Array.isArray(v)) CUE[k] = api.lineAt(v[0]).t0 + v[1];
  CUE.land2 = CUE.real + 0.45;                    // the walker's print lands just after 'real' ends
  for (const f of ['plate11.jpg', 'tourist.png', 'family.png', 'walker.png', 'click.png']) A[f.split('.')[0]] = await api.img('assets/' + f);
  SH = silhouette(A.walker, 'rgba(14,11,9,0.86)');                       // before the rim: the shadow has no paper edge
  for (const [k, r] of [['tourist', 7], ['walker', 6], ['family', 6]]) A[k] = rim(A[k], r);   // a thin white paper edge: cut, not keyed
  CUT = makeCut(api); BOARD = makeBoard(api);   // the cut through the page and the card behind it (used from click 3 on)
  // substitution objects: each print is what the camera saw at its click, built from the same pose functions draw() uses
  PRINTS.family = makePrint(api, rectOf(poseFamily(api, CUE.click1), A.family, 0.249, 26), (c, t) => { plate(c, api, t); drawFamily(c, api, t); }, CUE.click1);
  PRINTS.walker = makePrint(api, rectOf(poseWalker(api, CUE.real), A.walker, 0, 20), (c, t) => { plate(c, api, t); drawShadow(c, api); drawWalker(c, api, t); }, CUE.real);
  PRINTS.light  = makePrint(api, LIGHT, (c, t) => { plate(c, api, t); drawShadow(c, api); }, CUE.pro);
  PRINTS.self   = makePrint(api, { x: 800, y: 168, w: 380, h: 430 }, (c, t) => { plate(c, api, t); drawShadow(c, api); hole(c, api, t); dark(c, api, t); holeEdge(c, api, t); drawShooter(c, api, t); }, CUE.here - 0.01);
}

// ---------- poses (pure functions of t) -----------------------------------------------------------------------------
function poseShooter(api, t) {                    // the photographer, page 10, flipped to face the light; pivot between his feet
  const { key, ease, env } = { key: api.key, ease: api.ease, env: api.env };
  let rot = key(t, [[0, 0.0], [0.7, -0.035], [CUE.click1, -0.035], [CUE.have, -0.01], [CUE.real - 0.5, -0.03], [CUE.real, -0.03],
    [CUE.pro - 0.45, 0.0], [CUE.pro - 0.05, 0.05], [CUE.pro, 0.05], [CUE.ex, 0.02], [CUE.I, 0.03], [CUE.I + 0.36, 0.03], [CUE.proven, 0.13], [CUE.here, 0.12]]);
  let x = 1012, y = 592;
  for (const c of [CUE.click1, CUE.real, CUE.pro]) {                // recoil: a kick back on the click frame, settling in 6 frames
    const d = t - c; if (d >= 0 && d < 0.3) { const k = Math.exp(-d * 14); rot += 0.07 * k; x += 14 * k; }
  }
  const hop = api.span(t, CUE.I, CUE.I + 0.36); y -= 44 * Math.sin(Math.PI * hop);   // 'I have proven': a proud hop, then chest out on 'proven'
  const land = t - (CUE.I + 0.36), squash = land > 0 && land < 0.15 ? 0.05 * Math.sin(Math.PI * land / 0.15) : 0;
  const breath = 0.012 * env('THE TOURIST', t);
  return { x, y, rot, sc: 0.42, sy: 1 + breath - squash, sx: 1 + squash * 0.6 };
}
function poseFamily(api, t) {                     // the advert family, page 5, alive and posing in the light
  const b = Math.abs(Math.sin(Math.PI * 2.4 * t));
  return { x: 506 + 4 * Math.sin(t * 5), y: 560 - 7 * b, rot: 0.025 * Math.sin(t * 4.2), sc: 0.44 };
}
function poseWalker(api, t) {                     // the walker, page 11: steps out of the picture wall toward the light
  const u = api.span(t, 1.05, CUE.real, x => x);
  const step = Math.sin(Math.PI * 2 * 1.9 * Math.max(0, t - 1.05));
  const walking = t > 1.05 && t < CUE.real;
  return { x: api.lerp(300, 476, api.ease.out(u)), y: api.lerp(648, 598, u) - (walking ? 7 * Math.abs(step) : 0),
           rot: walking ? 0.03 * step : 0, sc: api.lerp(0.4443, 0.40, u) };
}

// ---------- layers ---------------------------------------------------------------------------------------------------
function plate(ctx, api, t) {                    // page 11, painted out; its caption box at the foot sinks into the cave floor
  ctx.drawImage(A.plate11, 0, 0, 1280, 720);
  const g = ctx.createLinearGradient(0, 586, 0, 650); g.addColorStop(0, 'rgba(10,9,8,0)'); g.addColorStop(1, 'rgba(10,9,8,1)');
  ctx.fillStyle = g; ctx.fillRect(0, 586, 1280, 134);
}
// Where the light was. Repair after critique: the hole used to be a fill of #060607 drawn under dark(), so it had no
// material (nothing behind the page) and its 0.35-alpha edge was multiplied away by the dark: a render hole, luma 1-4.
// Now the page is cut through: behind it is the card the page is mounted on (BOARD, built once in setup), the page casts
// a shadow onto that card along its top and left cut, and the cut edge itself (CUT, a slightly uneven scissor path) is
// drawn ABOVE dark() as a white paper edge, the same off-white rim the cut-out figures carry.
let BOARD = null, CUT = null;
function makeCut(api) {                           // the scissor path: straight runs with small deterministic wobble, one nicked corner
  const r = api.rand(30), L = LIGHT, pts = [], j = () => (r() - 0.5) * 3.2;
  const edge = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const u = i / n; pts.push([api.lerp(x0, x1, u) + j(), api.lerp(y0, y1, u) + j()]); } };
  edge(L.x + 2, L.y, L.x + L.w - 14, L.y + 1, 9); pts.push([L.x + L.w - 1, L.y + 11]);        // top, then a nicked top-right corner
  edge(L.x + L.w, L.y + 14, L.x + L.w - 1, L.y + L.h, 12);                                    // right
  edge(L.x + L.w - 2, L.y + L.h + 1, L.x, L.y + L.h, 9);                                      // bottom
  edge(L.x + 1, L.y + L.h - 2, L.x, L.y, 12);                                                 // left
  return pts;
}
function makeBoard(api) {                         // grey-brown backing card: fibre grain, faint ribs, a pencil register mark
  const L = LIGHT, c = document.createElement('canvas'); c.width = L.w; c.height = L.h; const x = c.getContext('2d'), r = api.rand(77);
  x.fillStyle = '#6f6150'; x.fillRect(0, 0, L.w, L.h);
  const im = x.getImageData(0, 0, L.w, L.h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const p = (i / 4), px = p % L.w, py = (p / L.w) | 0;
    const g = (r() - 0.5) * 22 + 7 * api.noise(px * 0.05, 3) + 5 * Math.sin(px * 0.42) + 9 * api.noise(py * 0.012 + px * 0.002, 5);
    d[i] += g; d[i + 1] += g * 0.95; d[i + 2] += g * 0.85; }
  x.putImageData(im, 0, 0);
  x.lineCap = 'round';
  for (let k = 0; k < 70; k++) { const fx = r() * L.w, fy = r() * L.h, a = r() * Math.PI, len = 6 + r() * 18;   // loose fibres
    x.strokeStyle = r() < 0.5 ? 'rgba(40,30,20,0.35)' : 'rgba(170,150,120,0.30)'; x.lineWidth = 0.8;
    x.beginPath(); x.moveTo(fx, fy); x.quadraticCurveTo(fx + Math.cos(a) * len * 0.5 + (r() - 0.5) * 6, fy + Math.sin(a) * len * 0.5, fx + Math.cos(a) * len, fy + Math.sin(a) * len); x.stroke(); }
  x.strokeStyle = 'rgba(30,24,18,0.45)'; x.lineWidth = 1.2;                                        // pencil crop marks: the board is a pasteup
  for (const [cx, cy] of [[22, 22], [L.w - 22, L.h - 22]]) { x.beginPath(); x.moveTo(cx - 9, cy); x.lineTo(cx + 9, cy); x.moveTo(cx, cy - 9); x.lineTo(cx, cy + 9); x.stroke(); }
  return c;
}
function cutPath(ctx) { ctx.beginPath(); ctx.moveTo(CUT[0][0], CUT[0][1]); for (const p of CUT) ctx.lineTo(p[0], p[1]); ctx.closePath(); }
function hole(ctx, api, t) {                      // under dark(): the backing card seen through the cut, and the page's shadow on it
  if (t < CUE.pro) return; const L = LIGHT;
  ctx.save(); cutPath(ctx); ctx.clip();
  ctx.drawImage(BOARD, L.x, L.y);
  const s = 22;                                   // the page sits a card's thickness above the board: shadow along top and left
  let g = ctx.createLinearGradient(0, L.y, 0, L.y + s); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(L.x, L.y, L.w, s);
  g = ctx.createLinearGradient(L.x, 0, L.x + s, 0); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(L.x, L.y, s, L.h);
  const v = ctx.createRadialGradient(L.x + L.w * 0.55, L.y + L.h * 0.5, 40, L.x + L.w * 0.55, L.y + L.h * 0.5, L.h * 0.62);   // the board is lit only by the room
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = v; ctx.fillRect(L.x, L.y, L.w, L.h);
  ctx.restore();
}
function holeEdge(ctx, api, t) {                  // above dark(): the white cut edge of the page, so the boundary reads as scissors
  if (t < CUE.pro) return;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.translate(1.5, 1.5); cutPath(ctx); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3; ctx.stroke(); ctx.translate(-1.5, -1.5);
  cutPath(ctx); ctx.strokeStyle = 'rgba(236,228,210,0.82)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore();
}
function dark(ctx, api, t) {                      // with the light gone the cave goes dark
  const k = api.span(t, CUE.pro, CUE.pro + 0.12); if (k <= 0) return;
  ctx.save(); ctx.fillStyle = `rgba(4,4,6,${0.58 * k})`; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
}
function drawShadow(ctx, api) {                   // the walker's shadow stays where he stood ("Beyond the shadows!")
  ctx.drawImage(SH, 187.5, 300.8, 477 * 0.4443, 788 * 0.4443);
}
function drawFamily(ctx, api, t) { const p = poseFamily(api, t); api.sprite(ctx, A.family, { ...p, scale: p.sc, pivot: [0.5, 458 / 610], shadow: 14 }); }
function drawWalker(ctx, api, t) { const p = poseWalker(api, t); api.sprite(ctx, A.walker, { ...p, scale: p.sc, pivot: [0.5, 0.978], shadow: 10 }); }
function drawShooter(ctx, api, t, dim) {
  const p = poseShooter(api, t); const darkK = api.span(t, CUE.pro, CUE.pro + 0.12);
  ctx.save(); if (darkK > 0) ctx.filter = `brightness(${1 - 0.42 * darkK})`;
  api.sprite(ctx, A.tourist, { ...p, scale: p.sc, pivot: [0.402, 0.978], flip: true, shadow: 16 }); ctx.restore();
}
function lensAt(api, t) { const p = poseShooter(api, t); const lx = -(742 - 301) * p.sc, ly = -(955.5 - 277) * p.sc;   // lens tip, rotated with the body
  return { x: p.x + lx * Math.cos(p.rot) - ly * Math.sin(p.rot), y: p.y + lx * Math.sin(p.rot) + ly * Math.cos(p.rot) }; }

// ---------- substitution: prints ---------------------------------------------------------------------------------------
function rim(im, r) {                            // the cutout surgeon's scissors: an off-white margin r px round the figure
  const c = document.createElement('canvas'); c.width = im.width + 2 * r; c.height = im.height + 2 * r; const x = c.getContext('2d');
  const s = silhouette(im, '#eee6d4', 0); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; x.drawImage(s, r + r * Math.cos(a), r + r * Math.sin(a)); }
  x.drawImage(im, r, r); return c;
}
function silhouette(im, col, blur = 3) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  if (blur) x.filter = `blur(${blur}px)`; x.drawImage(im, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
function rectOf(p, im, cut, m) {                  // screen box of a posed cut-out (pivot bottom-centre), plus margin m
  const w = im.width * p.sc, h = im.height * p.sc * (1 - cut); return { x: Math.round(p.x - w / 2 - m), y: Math.round(p.y - h - m), w: Math.round(w + 2 * m), h: Math.round(h + 2 * m) }; }
function makePrint(api, r, paint, t) {
  const c = document.createElement('canvas'); c.width = r.w + 2 * B; c.height = r.h + 2 * B; const x = c.getContext('2d');
  x.fillStyle = '#f3eee3'; x.fillRect(0, 0, c.width, c.height);
  x.save(); x.beginPath(); x.rect(B, B, r.w, r.h); x.clip(); x.translate(B - r.x, B - r.y); paint(x, t); x.restore();
  x.fillStyle = 'rgba(255,250,235,0.10)'; x.fillRect(B, B, r.w, r.h);                       // a little flash-flat sheen
  x.strokeStyle = 'rgba(60,50,40,0.35)'; x.lineWidth = 1; x.strokeRect(B - 0.5, B - 0.5, r.w + 1, r.h + 1);
  x.strokeStyle = 'rgba(40,32,24,0.55)'; x.strokeRect(0.5, 0.5, c.width - 1, c.height - 1);
  return { c, r };
}
function printState(api, g, t) {                  // where print g is at time t: null before its click
  const tc = CUE[g.click]; if (t < tc) return null; const P = PRINTS[g.id], r = P.r;
  const from = { x: r.x + r.w / 2, y: r.y + r.h / 2, w: P.c.width, rot: 0 };
  if (!g.slot) return { ...from, flying: false };
  const tl = g.land ? CUE[g.land] : CUE.land2, t0 = tc + HOLD;
  if (t < t0) return { ...from, flying: true };
  const u = api.clamp((t - t0) / (tl - t0)), e = api.ease.inOut(u), s = g.slot;
  if (u >= 1) { const d = t - tl, slap = d < 0.09 ? 1.07 - 0.07 * d / 0.09 : 1; return { x: s.x, y: s.y, w: s.w * slap, rot: s.rot, flying: d < 0.09 }; }
  return { x: api.lerp(from.x, s.x, e), y: api.lerp(from.y, s.y, e) - 150 * Math.sin(Math.PI * u), w: api.lerp(from.w, s.w, e),
           rot: api.lerp(0, s.rot, e) + 0.55 * Math.sin(Math.PI * u) * (s.x > from.x ? 1 : -1), flying: true };
}
function drawPrint(ctx, P, st, shadow = 10) {
  const sc = st.w / P.c.width; ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(st.rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = shadow / sc; ctx.shadowOffsetY = shadow / 2 / sc;
  ctx.drawImage(P.c, -P.c.width / 2, -P.c.height / 2); ctx.restore();
}

// ---------- the shutter (the film's own camera) and the flash -------------------------------------------------------
function iris(ctx, api, t) {                      // 7 blades on pivots round the frame; aperture radius a
  const close = CUE.irisgo, shut = CUE.here, open0 = shut + 0.1, open1 = shut + 0.34;
  if (t < close || t > open1) return;
  const R = 1250, a = t < shut ? R * (1 - api.ease.in(api.span(t, close, shut))) : t < open0 ? 0 : R * api.ease.out(api.span(t, open0, open1));
  const cx = 990, cy = 380, N = 7, tw = (1 - a / R) * 1.1;
  if (a < 2) { ctx.fillStyle = '#060607'; ctx.fillRect(0, 0, 1280, 720); return; }
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < N; i++) {
    const th = i * 2 * Math.PI / N + tw, th2 = th + 2 * Math.PI / N;
    const p1 = [a * Math.cos(th), a * Math.sin(th)], p2 = [a * Math.cos(th2), a * Math.sin(th2)];
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    ctx.beginPath(); ctx.moveTo(p1[0] - ux * 3000, p1[1] - uy * 3000); ctx.lineTo(p2[0] + ux * 40, p2[1] + uy * 40);
    ctx.lineTo(p2[0] + ux * 40 + uy * 3000, p2[1] + uy * 40 - ux * 3000); ctx.lineTo(p1[0] - ux * 3000 + uy * 3000, p1[1] - uy * 3000 - ux * 3000); ctx.closePath();
    const g = ctx.createLinearGradient(p1[0], p1[1], p1[0] + uy * 500, p1[1] - ux * 500); g.addColorStop(0, '#3a3c40'); g.addColorStop(1, '#101113');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0] + ux * 40, p2[1] + uy * 40); ctx.strokeStyle = 'rgba(210,214,220,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}
function flash(ctx, api, t) {
  for (const k of ['click1', 'real', 'pro']) { const d = t - CUE[k]; if (d < 0 || d > 0.2) continue;
    const L = lensAt(api, CUE[k]), a = Math.max(0, 1 - d / 0.17);
    const g = ctx.createRadialGradient(L.x, L.y, 10, L.x, L.y, 900); g.addColorStop(0, `rgba(255,255,250,${0.95 * a})`); g.addColorStop(0.35, `rgba(255,250,235,${0.6 * a})`); g.addColorStop(1, `rgba(255,248,230,${0.25 * a})`);
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); }
}
function clickWord(ctx, api, t, only) {                 // page 10's own CLICK lettering, slammed on each click
  const spots = { click1: [470, 250, -0.12, 0.42], real: [520, 170, 0.08, 0.36], pro: [420, 120, -0.06, 0.40], here: [640, 300, -0.1, 0.62] };
  for (const [k, [x, y, r, s]] of Object.entries(spots)) { if ((k === 'here') !== (only === 'here')) continue; const d = t - CUE[k]; if (d < 0 || d > 0.38) continue;
    const pop = d < 0.085 ? 1.3 - 0.3 * d / 0.085 : 1; api.sprite(ctx, A.click, { x, y, rot: r, scale: s * pop, shadow: 12 }); }
}

// ---------- the frame ----------------------------------------------------------------------------------------------
export function draw(ctx, t, api) {
  plate(ctx, api, t);
  const g = ctx.createLinearGradient(560, 0, 1280, 0); g.addColorStop(0, 'rgba(8,7,6,0)'); g.addColorStop(1, 'rgba(8,7,6,0.38)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);           // the picture wall steps back so the photographer reads in front of it
  drawShadow(ctx, api);
  hole(ctx, api, t);
  const shut = t >= CUE.here;                     // after the shutter, the photographer is a print
  // prints already on the wall sit under the dark and under the figures
  const fly = [];
  for (const g of GRAPH) { if (g.id === 'self') continue; const st = printState(api, g, t); if (!st) continue; if (st.flying) fly.push([g, st]); else drawPrint(ctx, PRINTS[g.id], st, 8); }
  dark(ctx, api, t);
  holeEdge(ctx, api, t);
  if (t < CUE.click1) drawFamily(ctx, api, t);
  if (t < CUE.real) drawWalker(ctx, api, t);
  if (!shut) drawShooter(ctx, api, t);
  if (shut) {                                     // the last print hangs where he stood, swinging on its pin (card joint)
    const P = PRINTS.self, d = t - CUE.here, sw = 0.09 * Math.exp(-d * 3.2) * Math.sin(d * 13);
    const px = P.r.x + P.r.w / 2, py = P.r.y - 2;
    ctx.save(); ctx.translate(px, py); ctx.rotate(0.035 + sw); drawPrint(ctx, P, { x: 0, y: P.c.height / 2, w: P.c.width, rot: 0 }, 14);
    ctx.fillStyle = '#b8262a'; ctx.beginPath(); ctx.arc(0, 6, 7, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-2, 4, 2.2, 0, 7); ctx.fill(); ctx.restore();
  }
  for (const [g, st] of fly) drawPrint(ctx, PRINTS[g.id], st, 18);
  flash(ctx, api, t);
  clickWord(ctx, api, t);
  iris(ctx, api, t);
  clickWord(ctx, api, t, 'here');
  api.vignette(ctx, 0.45);
}
