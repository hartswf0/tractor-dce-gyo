// M-14 R0 "Bell: the edge of the forest" — SCION 73 A Walk Through H (narrated passage between maps), with SCION 5 (multiplane obscurity).
// The round is a route through four invented maps (pages of this film). Every map is shown whole-page as a board; the camera
// moves in each map's own page-pixel coordinates; every cut is an EDGE of the route graph that keeps one anchor at the same
// place on screen. The Cartographer's overlays are drawn sharp; the forest they chart is fogged (half hidden) — the casting note.
// Pure in t. Shared helpers come from the kit's lib.js so the same data can be checked in node (check_route.mjs).
import { key, ease, clamp, lerp, span, pulse, noise } from '../../../../tools/onyx/lib.js';

export const W = 1280, H = 720;
const MEDIA = '/media/ch14_THE-NAVIGATOR-vs-THE-CARTOGRAPHER/';

// ── map IDs, purpose, provenance status (fictional maps; the source is this project's own figure pages) ─────────────────
export const MAPS = {
  M1: { n: '01', page: 1, title: "THE CARTOGRAPHER'S CHART", purpose: 'a chart of rules: what the forest must be', reliability: 'sure of itself',
        bounds: [0, 395, 1322, 1172], anchors: { compass: [428, 803, 130], rose: [428, 803, 108], ds: [1037, 798, 92] }, forest: [] },
  M2: { n: '02', page: 7, title: 'THE THICKET OF WORDS', purpose: 'a sentence surveyed as a vine', reliability: 'half seen',
        bounds: [0, 395, 1322, 1172], anchors: { root: [680, 825, 36], vine: [900, 660, 120], could: [190, 550, 90] },
        forest: [[[0, 400], [1322, 400], [1322, 800], [0, 800]]] },
  M3: { n: '03', page: 2, title: 'THE EDGE OF THE THICKET', purpose: 'ground level: two explorers and the vines', reliability: 'half seen',
        bounds: [240, 140, 2642, 1500], anchors: { vine: [1000, 1060, 130], head: [465, 500, 62], tree: [1254, 626, 250], crown: [1262, 287, 140], roots: [1254, 900, 120] },
        forest: [[[250, 960], [520, 925], [820, 905], [1100, 885], [1400, 905], [1650, 890], [1650, 1452], [250, 1452]], [[1640, 1085], [2632, 1085], [2632, 1452], [1640, 1452]]] },
  M4: { n: '04', page: 3, title: 'THE RULE WINDOWS', purpose: 'the same man, as his own rules see him', reliability: 'sure of itself',
        bounds: [0, 330, 1900, 1500], anchors: { head: [775, 672, 55], compass: [476, 1154, 68], S: [419, 814, 174], NP: [1239, 814, 174], VP: [1687, 814, 174], stack: [480, 1240, 130] },
        forest: [[[1880, 330], [2881, 330], [2881, 1621], [1880, 1621]]] },
};
// ── who is drawn where (repair): identity is a working object, not a line of card text. The same person is drawn by two
// hands (p.2 young, p.3 old); each drawing carries one name tag pinned to it in page px, so the tag travels with the figure
// and, at E3, stays on the same screen point while the drawing under it changes. head = [x, y] page px; spine runs head→feet
// (the tag climbs down it when the head is out of frame); side = +1 tag right of the pin, -1 left; gap = pin→tag in page px.
// The p.3 gap is chosen so the tag lands on the same screen point at E3: 92 · 55 / (62 · 1.15) = 71.
export const FIGURES = [
  { who: 'THE CARTOGRAPHER', map: 'M3', drawn: 'young, robed, holding an overlay and a pocket compass', head: [465, 500], spine: [[465, 500], [470, 700], [460, 900], [450, 1150]], side: 1, gap: 92, lost: 760 },   // below y 760 he is lost in the vines
  { who: 'THE NAVIGATOR', map: 'M3', drawn: 'cutting vines through a glass grid', head: [2336, 545], spine: [[2336, 545], [2340, 760], [2330, 1000], [2330, 1300]], side: -1, gap: 90, lost: 1000 },
  { who: 'THE CARTOGRAPHER', map: 'M4', drawn: 'older, bearded, frock coat, book; his stack and compass beside him', head: [775, 672], spine: [[775, 672], [782, 864], [735, 1150], [730, 1358]], side: 1, gap: 71, lost: 1358 },
];
export const TAG_COLOUR = { 'THE CARTOGRAPHER': '#ffb347', 'THE NAVIGATOR': '#6fc3ff' };   // as lib's PAIR gives them in R3, where both speak
export const TAG = { h: 36, pad: 14, font: 18, charW: 10.84, top: 112, safe: [12, 12, W - 12, 575] };   // safe: tags stay inside the frame and above the subtitle band
export function tagRect(f, cam) {                            // screen rect of a figure's tag, or null when the figure is not in frame
  const s = W / cam[2], ox = cam[0] - cam[2] / 2, oy = cam[1] - cam[2] * H / W / 2, camB = oy + cam[2] * H / W;
  const yMin = oy + TAG.top / s; let px, py;                     // pin: the head, or the highest spine point still in frame
  if (f.head[1] >= yMin) [px, py] = f.head; else { const sp = f.spine; let i = 1; while (i < sp.length - 1 && sp[i][1] < yMin) i++;
    const [a, b] = [sp[i - 1], sp[i]], u = clamp((yMin - a[1]) / (b[1] - a[1])); px = lerp(a[0], b[0], u); py = lerp(a[1], b[1], u); if (yMin > sp[sp.length - 1][1]) return null; }
  if (f.head[1] > camB) return null;
  const sx = (px - ox) * s, sy = (py - oy) * s, w = f.who.length * TAG.charW + 2 * TAG.pad + 4;
  if (sx < -60 || sx > W + 60) return null;
  let x = f.side > 0 ? sx + f.gap * s : sx - f.gap * s - w, y = sy - TAG.h / 2;
  const [l, tp, r, b] = TAG.safe; x = clamp(x, l, r - w); y = clamp(y, tp, b - TAG.h);
  const vis = clamp(Math.min(sx + 60, W + 60 - sx) / 60) * clamp((f.lost - py) * s / 40);   // fades as the pin nears where the drawing is lost
  return { x, y, w, h: TAG.h, pin: [sx, sy], vis };
}
export const SOURCE_STATUS ='invented maps drawn for this film (project figure pages); not surveys of any real place';

// ── route graph: edges = cuts. Each states the relation between departing and arriving map and the anchor it keeps. ──
// zoom = declared scale change at the cut (1 = the anchor keeps its screen size).
export const EDGES = [
  { id: 'E1', t: 2.42, from: 'M1', a: 'ds', to: 'M2', b: 'root', zoom: 0.5, cost: 1, relation: "the chart's central box becomes the root of a tree of rules; above it the sentence grows as a vine" },
  { id: 'E2', t: 4.68, from: 'M2', a: 'vine', to: 'M3', b: 'vine', zoom: 1.0, cost: 1, relation: 'the same vine, now at the scale of the ground' },
  { id: 'E3', t: 11.45, from: 'M3', a: 'head', to: 'M4', b: 'head', zoom: 1.15, cost: 1, relation: 'the same man, drawn by another hand: older, surer' },
  { id: 'E4', t: 20.42, from: 'M4', a: 'compass', to: 'M1', b: 'compass', zoom: 1.3, cost: 1, relation: 'the compass from his stack, at the scale of his chart' },
  { id: 'E5', t: 22.75, from: 'M1', a: 'ds', to: 'M3', b: 'tree', zoom: 1.9, cost: 1, relation: 'where the bearing points: deep structure, drawn as a tree inside the thicket' },
];
// the one unresolved link: the path he charts ends at the Navigator's glass wall (M3), which his maps do not cover
export const UNRESOLVED = [{ id: 'U1', map: 'M3', at: [1640, 1050], note: 'the charted path stops at the wall; past it, unmapped' }];
// declared route constraint: once the compass card is fixed on DEEP STRUCTURE, the next camera move must follow that bearing
export const CONSTRAINTS = [{ id: 'C1', t: 21.55, map: 'M1', from: 'compass', toward: 'ds', rule: 'bearing fixed on DEEP STRUCTURE: the next move follows it', move: [21.6, 22.6] }];
// narrator claims and their confidence (the last is a belief the narrator reports, not something the maps show)
export const CLAIMS = [
  { t: [0.54, 2.21], who: 'NARRATOR', claim: 'the forest of Language is dense', kind: 'observation', conf: 'firm' },
  { t: [2.62, 7.25], who: 'NARRATOR', claim: 'words, recursive vines, deep roots of meaning', kind: 'observation', conf: 'firm' },
  { t: [7.79, 11.29], who: 'NARRATOR', claim: 'two explorers stand at the edge', kind: 'observation', conf: 'firm' },
  { t: [17.58, 22.25], who: 'NARRATOR', claim: 'overlays; compass fixed on Deep Structure', kind: 'observation', conf: 'firm' },
  { t: [22.92, 27.58], who: 'THE CARTOGRAPHER (reported)', claim: 'the forest is an illusion over a perfect grid', kind: 'belief', conf: 'unverified: no map surveys it' },
];

// ── camera path in map coordinates: [cx, cy, w] (page px; h = w·9/16). 'entry' keys are computed from the edge. ──
export const SHOTS = [
  { id: 'S1', map: 'M1', t0: 0, t1: 2.42, keys: [[0, [672, 790, 1300]], [0.5, [672, 790, 1300]], [2.42, [820, 800, 1000]]] },
  { id: 'S2', map: 'M2', t0: 2.42, t1: 4.68, edge: 'E1', keys: [[2.42, 'entry'], [2.75, 'entry'], [3.45, [470, 650, 900]], [4.68, [820, 656, 920]]] },
  { id: 'S3', map: 'M3', t0: 4.68, t1: 11.45, edge: 'E2', keys: [[4.68, 'entry'], [6.0, [1254, 860, 1150]], [7.3, [1254, 905, 1050]], [8.75, [1440, 822, 2400]], [10.95, [1440, 822, 2400]], [11.45, [700, 560, 900]]] },
  { id: 'S4', map: 'M4', t0: 11.45, t1: 20.42, edge: 'E3', keys: [[11.45, 'entry'], [12.7, [790, 960, 1300]], [13.9, [500, 830, 960]], [15.35, [490, 830, 930]], [15.95, [1239, 830, 950]], [16.25, [1239, 830, 950]], [16.75, [1530, 830, 740]], [17.05, [1530, 830, 740]],
      [17.6, [540, 1190, 880]], [19.95, [520, 1170, 820]], [20.42, [530, 1175, 620]]] },
  { id: 'S5', map: 'M1', t0: 20.42, t1: 22.75, edge: 'E4', keys: [[20.42, 'entry'], [21.6, 'entry'], [22.6, [880, 800, 860]], [22.75, [880, 800, 860]]] },
  { id: 'S6', map: 'M3', t0: 22.75, t1: 28.375, edge: 'E5', keys: [[22.75, 'entry'], [23.6, 'entry'], [25.0, [1440, 822, 2400]], [26.1, [1440, 822, 2400]], [27.6, [1438, 826, 2378]], [28.375, [1437, 827, 2370]]] },
];

const edgeById = id => EDGES.find(e => e.id === id);
const anchor = (m, a) => MAPS[m].anchors[a];
export function toScreen(cam, p) { const s = W / cam[2], ox = cam[0] - cam[2] / 2, oy = cam[1] - cam[2] * H / W / 2; return [(p[0] - ox) * s, (p[1] - oy) * s, s]; }
export function entryCam(edge, camA) {                     // keep the anchor at the same screen point; declared scale change only
  const pa = anchor(edge.from, edge.a), pb = anchor(edge.to, edge.b), [sx, sy, sA] = toScreen(camA, pa);
  const sB = sA * pa[2] / pb[2] * edge.zoom, wB = W / sB; return [pb[0] - sx / sB + wB / 2, pb[1] - sy / sB + wB * H / W / 2, wB];
}
let built = false;
export function buildRoute() {                              // resolve 'entry' keys in order (deterministic, run once)
  if (built) return SHOTS; built = true;
  for (let i = 0; i < SHOTS.length; i++) { const sh = SHOTS[i]; if (!sh.edge) continue; const prev = SHOTS[i - 1], camA = camIn(prev, sh.t0), e = edgeById(sh.edge), c = entryCam(e, camA);
    sh.keys = sh.keys.map(k => k[1] === 'entry' ? [k[0], c] : k); }
  return SHOTS;
}
function camIn(sh, t) { return key(t, sh.keys); }
export function shotAt(t) { return SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1]; }
export function camAt(t) { const sh = shotAt(t); return { shot: sh, map: sh.map, cam: camIn(sh, t) }; }

// ── events (for sound cues and checks) ──
export const EVENTS = [
  ...EDGES.map(e => ({ t: e.t, kind: 'cut', id: e.id })),
  { t: 1.9, kind: 'dense', id: 'forest thickens' },
  { t: 6.05, kind: 'roots', id: 'light runs into the roots' },
  { t: 10.2, kind: 'path', id: 'path charted on the overlay', t1: 11.0 },
  { t: 13.9, kind: 'rule', id: 'S → NP VP' }, { t: 15.95, kind: 'rule', id: 'NP → Det N' }, { t: 16.7, kind: 'rule', id: 'VP → V NP' },
  { t: 18.85, kind: 'sheets', id: 'overlays lift from the stack', t1: 20.3 },
  { t: 20.45, kind: 'swing', id: 'compass card swings', t1: 21.55 }, { t: 21.55, kind: 'fix', id: 'bearing fixed on DEEP STRUCTURE' },
  { t: 25.2, kind: 'ghost', id: 'forest turns to haze', t1: 26.0 }, { t: 26.3, kind: 'grid', id: 'grid drawn below', t1: 27.45 },
];

// ═════════════════════════════════════════ browser side ═════════════════════════════════════════
export const PAINT_OUT = {                                   // page px: printed boxes painted over with what lies next to them
  M3: [{ dst: [1210, 1336, 990, 110], src: [1210, 1222, 990, 110] }, { dst: [2200, 1336, 425, 110], src: [1250, 1222, 425, 110] },   // caption box ← vines just above
       { dst: [252, 1153, 456, 100], src: [252, 1253, 456, 100] },     // printed 'THE CARTOGRAPHER' box ← vines just below (FIGURES tags replace it)
       { dst: [2229, 1195, 374, 102], src: [2229, 1093, 374, 102] }],  // printed 'THE NAVIGATOR' box ← her legs just above
  M4: [{ dst: [596, 1420, 345, 48], src: [990, 1420, 345, 48] }],      // printed 'THE CARTOGRAPHER' ← bare paper to the right
};
function paintOut(img, list) { const c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  for (const { dst, src } of list) { g.save(); g.filter = 'blur(1.5px)'; g.drawImage(img, src[0], src[1], src[2], src[3], dst[0], dst[1], dst[2], dst[3]); g.restore(); } return c; }
let P = {}, FOG = {}, GHOST = {}, WISP, SCR, SCX, BACK1, BACK2;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export async function setup(api) {
  buildRoute();
  for (const id of Object.keys(MAPS)) P[id] = await api.img(MEDIA + MAPS[id].page + '.png');
  for (const id of Object.keys(PAINT_OUT)) P[id] = paintOut(P[id], PAINT_OUT[id]);   // p.2's caption sits in the subtitle band; the printed name boxes are replaced by FIGURES tags
  for (const id of Object.keys(MAPS)) if (MAPS[id].forest.length) { FOG[id] = veil(P[id], MAPS[id].forest, 'blur(3px) saturate(.4) brightness(.42)'); if (id === 'M3') GHOST[id] = veil(P[id], MAPS[id].forest, 'blur(5px) saturate(.15) brightness(1.55) contrast(.45)'); }
  // fog wisps: a soft noise texture (alpha only), drawn enlarged
  WISP = mk(320, 180); { const g = WISP.getContext('2d'), d = g.createImageData(320, 180);
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { let v = 0, a = 1, f = 1 / 40; for (let o = 0; o < 4; o++) { v += a * noise(x * f + 7.3 * o, 3 + o) * noise(y * f * 1.3 + 2.1 * o, 11 + o); a *= .5; f *= 2; }
      v = clamp(.5 + 1.6 * v); const i = (y * 320 + x) * 4; d.data[i] = 210; d.data[i + 1] = 214; d.data[i + 2] = 205; d.data[i + 3] = 255 * v * v; } g.putImageData(d, 0, 0); }
  // the forest behind the chart (M1): vines from page 2, blurred, as two depth planes for the multiply backdrop
  BACK1 = backdrop(P.M3, [720, 960, 1215, 1335], 4); BACK2 = backdrop(P.M3, [760, 900, 1600, 1320], 2);
  SCR = mk(W, H); SCX = SCR.getContext('2d');
}
function veil(img, polys, filter) {                          // page-space (½ res) copy of the forest only, filtered, feathered edge
  const k = .5, w = Math.round(img.width * k), h = Math.round(img.height * k), m = mk(w, h), mg = m.getContext('2d');
  mg.fillStyle = '#fff'; for (const poly of polys) { mg.beginPath(); poly.forEach(([x, y], i) => i ? mg.lineTo(x * k, y * k) : mg.moveTo(x * k, y * k)); mg.closePath(); mg.fill(); }
  const mb = mk(w, h), mbg = mb.getContext('2d'); mbg.filter = 'blur(14px)'; mbg.drawImage(m, 0, 0);
  const c = mk(w, h), g = c.getContext('2d'); g.filter = filter; g.drawImage(img, 0, 0, w, h); g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; g.drawImage(mb, 0, 0); return c;
}
function backdrop(img, [x0, y0, x1, y1], blur) {
  const c = mk(W + 200, H + 120), g = c.getContext('2d'); g.filter = `blur(${blur}px)`; const sw = x1 - x0, sh = y1 - y0, s = (W + 200) / sw;
  g.drawImage(img, x0, y0, sw, sh, 0, c.height - sh * s, c.width, sh * s);                        // lower band
  g.save(); g.translate(0, c.height - sh * s); g.scale(1, -1); g.drawImage(img, x0, y0, sw, sh, 0, 0, c.width, sh * s); g.restore();   // mirrored above: a canopy
  return c;
}
function pageXf(ctx, cam) { const s = W / cam[2], ox = cam[0] - cam[2] / 2, oy = cam[1] - cam[2] * H / W / 2; ctx.setTransform(s, 0, 0, s, -ox * s, -oy * s); }
function drawPage(ctx, id, cam) { ctx.save(); pageXf(ctx, cam); ctx.drawImage(P[id], 0, 0); ctx.restore(); }
// the forest veil: fogged copy + drifting wisps, optionally cleared where attention is, crossfaded to a pale haze ('illusion')
function drawVeil(ctx, id, cam, t, o) {
  if (!FOG[id] || o.fog <= 0) return; SCX.setTransform(1, 0, 0, 1, 0, 0); SCX.clearRect(0, 0, W, H); SCX.globalCompositeOperation = 'source-over'; SCX.globalAlpha = 1;
  SCX.save(); pageXf(SCX, cam); SCX.scale(2, 2); SCX.globalAlpha = 1 - (o.ghost || 0); SCX.drawImage(FOG[id], 0, 0); if (o.ghost) { SCX.globalAlpha = o.ghost; SCX.drawImage(GHOST[id], 0, 0); } SCX.restore();
  SCX.globalAlpha = 1; SCX.globalCompositeOperation = 'source-atop';                               // wisps live only inside the forest
  const dx = (t * 22) % (W * 1.6), s2 = W * 1.6 / 320;
  for (const [ox, a] of [[-dx, .55], [-(t * 9 + 300) % (W * 1.6), .35]]) { SCX.globalAlpha = a * (o.wisp ?? 1); SCX.drawImage(WISP, ox, -30, W * 1.6, 180 * s2); SCX.drawImage(WISP, ox + W * 1.6, -30, W * 1.6, 180 * s2); }
  if (o.clear) { SCX.globalAlpha = 1; SCX.globalCompositeOperation = 'destination-out'; const [cx, cy, r] = o.clearAt || [W / 2, H / 2, 330];
    const g = SCX.createRadialGradient(cx, cy, r * .25, cx, cy, r); g.addColorStop(0, `rgba(0,0,0,${o.clear})`); g.addColorStop(1, 'rgba(0,0,0,0)'); SCX.fillStyle = g; SCX.fillRect(0, 0, W, H); }
  SCX.globalCompositeOperation = 'source-over'; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = o.fog; ctx.drawImage(SCR, 0, 0); ctx.restore();
}

// compass card (M1): the printed rose cut as a disc and turned about its pivot; a real compass card turns with its letters
function roseAngle(t) {
  if (t < 20.45) return 0; const u = t - 20.45, target = Math.atan2(798 - 803, 1037 - 428) + Math.PI / 2;   // N toward DEEP STRUCTURE
  return target * (1 - Math.exp(-4.2 * u) * Math.cos(8.6 * u));
}
function drawRose(ctx, cam, t) {
  const [x, y, r] = MAPS.M1.anchors.rose, a = roseAngle(t); if (Math.abs(a) < 1e-4) return;
  ctx.save(); pageXf(ctx, cam); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#eef0ee'; ctx.fill();
  ctx.translate(x, y); ctx.rotate(a); ctx.translate(-x, -y); ctx.drawImage(P.M1, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8, x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8); ctx.restore();
}
function glow(ctx, cam, p, r, a, col = '255,244,214', mode = 'lighter') {
  if (a <= 0.003) return; ctx.save(); pageXf(ctx, cam); ctx.globalCompositeOperation = mode; const g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(${col},${.55 * a})`); g.addColorStop(.5, `rgba(${col},${.22 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); ctx.restore();
}
function poly(ctx, pts, upto) {                              // polyline partially drawn: upto in 0..1 of its length
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let left = tot * upto; ctx.beginPath(); ctx.moveTo(...pts[0]); let end = pts[0];
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / L[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; ctx.lineTo(...end); left -= L[i - 1]; }
  return end;
}

// M1 forest backdrop multiplied under the chart: the forest seen through the overlay, soft, while the chart's lines stay sharp
function chartOverForest(ctx, cam, t, dense) {
  const s = W / cam[2], par = (cam[0] - 672) * s * .25, pz = 1 + (s - 1) * .2;
  ctx.save(); ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = .26 + .14 * dense; ctx.drawImage(BACK1, -100 - par * .6 + 8 * noise(t * .3, 2), -60 - 20 * pz, BACK1.width * pz, BACK1.height * pz);
  if (dense > 0) { ctx.globalAlpha = .34 * dense; ctx.drawImage(BACK2, Math.min(-30, -100 - par + 260 * (1 - dense)), -40, BACK2.width * 1.05, BACK2.height * 1.05); }
  ctx.restore();
  // light-table edge: the chart is a sheet; its edge catches light
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(160,200,255,.08)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// rising overlays (M4, "a stack of transparent overlays"): rhombus sheets that carry the maps already crossed
const SHEETS = [{ map: 'M1', src: [0, 395, 1322, 1172], lift: 160, dx: -40, d: 0 }, { map: 'M2', src: [0, 395, 1322, 1172], lift: 105, dx: 30, d: .22 }, { map: 'M3', src: [250, 230, 2632, 1452], lift: 50, dx: -15, d: .44 }];
function drawSheets(ctx, cam, t) {
  const a0 = 18.85, top = [[350, 1179], [479, 1133], [611, 1179], [479, 1224]];   // left, top, right, bottom of the stack's top sheet
  for (const sh of SHEETS) {
    const u = span(t, a0 + sh.d, a0 + sh.d + .9, ease.out), away = span(t, 20.0 + sh.d * .25, 20.38, ease.in); if (u <= 0) continue;
    const lift = sh.lift * u + 520 * away, dx = sh.dx * u - 700 * away;
    const L = [top[0][0] + dx, top[0][1] - lift], T = [top[1][0] + dx, top[1][1] - lift], R = [top[2][0] + dx, top[2][1] - lift];
    ctx.save(); pageXf(ctx, cam); ctx.globalAlpha = .82 * u * (1 - away * .6);
    ctx.beginPath(); ctx.moveTo(...L); ctx.lineTo(...T); ctx.lineTo(...R); ctx.lineTo(R[0] - (T[0] - L[0]), R[1] + (L[1] - T[1])); ctx.closePath();
    ctx.save(); ctx.clip(); const [x0, y0, x1, y1] = sh.src;                                   // map the source rect onto the rhombus (affine)
    ctx.globalAlpha *= .8; ctx.transform((R[0] - T[0]) / (x1 - x0), (R[1] - T[1]) / (x1 - x0), (L[0] - T[0]) / (y1 - y0), (L[1] - T[1]) / (y1 - y0), T[0], T[1]); ctx.drawImage(P[sh.map], x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0); ctx.restore();
    ctx.fillStyle = 'rgba(190,225,255,.18)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(110,160,205,.95)'; ctx.stroke(); ctx.restore();
  }
}

// M3 effects: light into the roots; the charted path; the grid below
const PATH = [[560, 1010], [760, 1090], [980, 1030], [1210, 1105], [1440, 1040], [1640, 1050]];
function drawPath(ctx, cam, t) {
  const u = span(t, 10.2, 10.95, ease.inOut); if (u <= 0 || t > 11.45) return;
  ctx.save(); pageXf(ctx, cam); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(140,220,255,.9)'; ctx.shadowBlur = 10;
  ctx.setLineDash([22, 16]); ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(225,248,255,.95)'; const end = poly(ctx, PATH, u); ctx.stroke(); ctx.setLineDash([]);
  PATH.forEach((p, i) => { if (i / (PATH.length - 1) <= u + 1e-3) { ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.fillStyle = '#e6f8ff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#2b4a63'; ctx.stroke(); } });
  if (u >= 1) { ctx.shadowBlur = 0; ctx.font = '700 64px "JetBrains Mono"'; ctx.fillStyle = '#ff6b35'; ctx.globalAlpha = span(t, 10.95, 11.1); ctx.fillText('?', 1668, 1072); }
  ctx.restore(); return end;
}
function drawGrid(ctx, cam, t) {                              // "a perfect, logical grid below": a floor grid in perspective under the haze
  const a = span(t, 26.2, 26.45); if (a <= 0) return; const vp = [1254, 760], y0 = 960, y1 = 1452;
  ctx.save(); pageXf(ctx, cam); ctx.beginPath(); ctx.rect(250, y0 - 10, 1395, y1 - y0 + 10); ctx.clip();   // his grid stops at the Navigator's glass wall (U1) ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(120,220,255,.9)'; ctx.shadowBlur = 8; ctx.strokeStyle = 'rgba(205,242,255,.9)'; ctx.globalAlpha = a;
  const rad = span(t, 26.3, 27.0, ease.inOut);                 // radial lines grow from the vanishing point toward the viewer
  for (let k = -14; k <= 14; k++) { const xb = vp[0] + k * 170, f = clamp(rad * 1.25 - Math.abs(k) / 14 * .25); if (f <= 0) continue;
    const ys = y0, xs = lerp(vp[0], xb, (ys - vp[1]) / (y1 - vp[1])), ye = lerp(ys, y1, f), xe = lerp(vp[0], xb, (ye - vp[1]) / (y1 - vp[1]));
    ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(xs, ys); ctx.lineTo(xe, ye); ctx.stroke(); }
  const hor = span(t, 26.75, 27.45, ease.inOut);              // cross lines, far to near
  for (let j = 0; j < 9; j++) { if (j / 9 > hor) break; const yy = y0 + (y1 - y0) * Math.pow(j / 8, 1.6);
    ctx.lineWidth = 2.4 + 1.4 * j / 8; ctx.globalAlpha = a * clamp((hor - j / 9) * 6); ctx.beginPath(); ctx.moveTo(250, yy); ctx.lineTo(2632, yy); ctx.stroke(); }
  ctx.restore();
}

// ── on-screen apparatus: map card (ID, purpose, status, the relation of the last edge) and the route strip ──
// Repair: the card's rows are laid out one under another and never share a row (the relation rows are gone before the
// BELIEF row comes in), and the card sits in a SLOT chosen per stretch of the route so that it does not cover the page's
// speech balloons or diagrams (KEEP_CLEAR, checked at every frame by check_route.mjs). Layout is pure data + text widths,
// so the same function runs in the browser (measured widths) and in node (estimated widths) for the check.
export const CARD_HOLD = { S4: 4.2, S6: 2.05 };               // seconds the relation rows stay after a cut (default 3.4)
export const CARD_DELAY = { S4: .8 };                        // S4 opens close on his face: the card waits until the camera has drawn back
export const BELIEF = [25.6, 26.0];                          // the BELIEF row arrives on "illusion", after the relation rows have gone
// slots: where the card and the route strip sit. card: TL top-left · TR just left of a top-right strip · TRR top-right corner ·
// BL bottom-left above the subtitle band (over fogged vines) · none. strip: TR top-right · UNDER under the card (TL or TRR). fade: a switch inside a shot
// crossfades (0.25 s out, 0.3 s in); at a cut it is immediate.
export const SLOTS = [
  { t: 0, card: 'TL', strip: 'TR' },
  { t: 4.68, card: 'TL', strip: 'UNDER' },                   // S3 close on the vines and the tree: the rule labels sit top right
  { t: 7.6, card: 'none', strip: 'TR', fade: true },         // S3 pull-back to the whole board: the diagram crosses the top
  { t: 8.7, card: 'TR', strip: 'TR', fade: true },           // S3 wide board: the balloon is top left
  { t: 10.95, card: 'none', strip: 'none', fade: true },     // the push in on his face: the balloon and the diagram fill the top
  { t: 11.45, card: 'TL', strip: 'none' },                   // S4 opens close on the older face (the card waits: CARD_DELAY)
  { t: 12.25, card: 'TL', strip: 'UNDER', fade: true },      // S4 drawn back: the balloon is top right
  { t: 15.4, card: 'none', strip: 'none', fade: true },      // the pan along the rule windows: face and balloon cross the top
  { t: 15.95, card: 'TRR', strip: 'UNDER', fade: true },     // the NP and VP windows: face and balloon are now top left
  { t: 17.3, card: 'TL', strip: 'TR', fade: true },          // the stack (whip down)
  { t: 20.42, card: 'TL', strip: 'TR' },                     // S5 (map 01)
  { t: 22.75, card: 'BL', strip: 'TR' },                     // S6 close on the tree, pulling back: balloon top left, rule labels top middle
  { t: 25.4, card: 'TR', strip: 'TR', fade: true },          // S6 wide: the grid floor will rise bottom left
];
export const KEEP_CLEAR = {                                  // page px: what the apparatus may not cover
  M3: [{ id: 'balloon "PEEL THE CHAOS, FIND THE CRYSTAL"', r: [262, 190, 795, 455] }, { id: 'S → NP VP tree diagram', r: [1155, 265, 1350, 310] },
       { id: 'rule labels: NP', r: [1065, 375, 1130, 420] }, { id: 'rule labels: NP → Det N (right)', r: [1315, 375, 1545, 420] },
       { id: 'rule labels: NP → Det N (left)', r: [955, 480, 1185, 525] }, { id: 'rule labels: VP', r: [1450, 475, 1515, 515] },
       { id: 'rule labels: NP → Det N (low)', r: [1380, 560, 1605, 605] }, { id: 'young Cartographer face', r: [400, 420, 535, 590] }, { id: 'Navigator face', r: [2270, 440, 2410, 620] }],
  M4: [{ id: 'balloon "Define the forest by generation."', r: [870, 450, 1335, 645] }, { id: 'old Cartographer face', r: [712, 615, 840, 760] }],
};
function slotAt(t) {
  let i = 0; while (i + 1 < SLOTS.length && t >= SLOTS[i + 1].t) i++;
  const cur = SLOTS[i], nxt = SLOTS[i + 1], inA = cur.fade ? clamp((t - cur.t) / .3) : 1, outA = nxt && nxt.fade ? clamp((nxt.t - .05 - t) / .25) : 1;
  const prev = SLOTS[i - 1];                                 // only what changes place fades
  const cardA = (cur.card === 'none' ? 0 : 1) * (prev && cur.fade && prev.card !== cur.card ? inA : 1) * (nxt && nxt.fade && nxt.card !== cur.card ? outA : 1);
  const stripA = (cur.strip === 'none' ? 0 : 1) * (prev && cur.fade && prev.strip !== cur.strip ? inA : 1) * (nxt && nxt.fade && nxt.strip !== cur.strip ? outA : 1);
  return { card: cur.card, strip: cur.strip, cardA, stripA };
}
function wrapW(str, maxW, meas) { const out = []; let cur = ''; for (const w of str.split(' ')) { const n = cur ? cur + ' ' + w : w; if (cur && meas(n) > maxW) { out.push(cur); cur = w; } else cur = n; } if (cur) out.push(cur); return out; }
export const FONTS = { l1: '700 15px "JetBrains Mono"', l2: '400 14px "Inter"', l3: 'italic 400 14px "Merriweather"', bel: '700 13px "JetBrains Mono"' };
export function cardLayout(t, meas) {                        // meas(str, fontKey) → px
  const sh = shotAt(t), m = MAPS[sh.map], since = t - sh.t0, e = sh.edge ? edgeById(sh.edge) : null;
  const hold = CARD_HOLD[sh.id] ?? 3.4, full = since < hold ? 1 : clamp(1 - (since - hold) / .5);
  const belief = sh.id === 'S6' ? span(t, BELIEF[0], BELIEF[1]) : 0;
  const fS = clamp(2 * full), fA = clamp(2 * full - 1), bS = clamp(2 * belief), bA = clamp(2 * belief - 1);   // box grows/shrinks while its text is invisible
  const l1 = `MAP ${m.n} · p.${m.page} · ${m.title}`, l2 = `${m.purpose} · ${m.reliability} · invented map`;
  const l3 = e ? `from map ${MAPS[e.from].n}: ${e.relation}` : '', bel = 'BELIEF, reported · no map here surveys it';
  const lines2 = fS > 0 ? wrapW(l2, 440, s => meas(s, 'l2')) : [], lines3 = e && fS > 0 ? wrapW(l3, 440, s => meas(s, 'l3')) : [];
  const w = Math.max(meas(l1, 'l1'), fS * Math.max(...lines2.map(s => meas(s, 'l2')), ...lines3.map(s => meas(s, 'l3')), 0), bS * meas(bel, 'bel')) + 30;
  const h = 34 + fS * (2 + lines2.length * 20 + lines3.length * 20) + bS * 24;
  const S = slotAt(t), a = clamp((since - (CARD_DELAY[sh.id] ?? .05)) / .3) * S.cardA;
  const x = S.card === 'TR' ? 990 - w : S.card === 'TRR' ? 1258 - w : 22, y = S.card === 'BL' ? 568 - h : 20;
  const strip = S.strip === 'UNDER' ? [S.card === 'TRR' ? 1022 : 22, y + h + 8, 236, 70] : [1002, 20, 236, 70];
  return { sh, m, x, y, w, h, a, slot: S.card, l1, lines2, lines3, bel, fA, bA, strip, stripA: S.stripA };
}
function card(ctx, api, L) {
  if (L.a <= 0) return; const { x, y, w, h } = L;
  ctx.save(); ctx.globalAlpha = L.a; ctx.fillStyle = 'rgba(10,10,12,.72)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 7); ctx.fill(); ctx.fillStyle = '#ff6b35'; ctx.fillRect(x, y, 3, h);
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();          // nothing prints outside its own box
  api.text(ctx, L.l1, x + 16, y + 23, { size: 15, font: 'JetBrains Mono', weight: 700, color: '#ff6b35' });
  if (L.fA > 0) { L.lines2.forEach((s, i) => api.text(ctx, s, x + 16, y + 44 + i * 20, { size: 14, color: '#e8e4dc', alpha: L.fA }));
    L.lines3.forEach((s, i) => api.text(ctx, s, x + 16, y + 46 + (L.lines2.length + i) * 20, { size: 14, font: 'Merriweather', style: 'italic', color: '#c9c2b8', alpha: L.fA })); }
  if (L.bA > 0) api.text(ctx, L.bel, x + 16, y + 46, { size: 13, font: 'JetBrains Mono', weight: 700, color: '#ffb347', alpha: L.bA });
  ctx.restore();
}
// name tags (repair): each drawing of a person carries its name, pinned to the figure in page px (FIGURES, tagRect)
function nameTags(ctx, api, map, cam) {
  for (const f of FIGURES) { if (f.map !== map) continue; const r = tagRect(f, cam); if (!r || r.vis <= 0) continue; const col = TAG_COLOUR[f.who];
    ctx.save(); ctx.globalAlpha = r.vis;
    const ex = f.side > 0 ? r.x : r.x + r.w, tx = lerp(ex, r.pin[0], .3), ty = lerp(r.y + r.h / 2, r.pin[1], .3);   // a short leader toward the figure
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex, r.y + r.h / 2); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 10; ctx.fillStyle = 'rgba(14,12,11,.9)'; ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 5); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(243,230,196,.8)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(r.x + 1, r.y + 1, 5, r.h - 2);
    api.text(ctx, f.who, r.x + TAG.pad + 4, r.y + 24.5, { size: TAG.font, font: 'JetBrains Mono', weight: 700, color: col });
    ctx.restore(); }
}
const NODE_XY = { M1: [0, 0], M2: [1, -1], M3: [2, 0], M4: [3, -1] };
function routeStrip(ctx, api, t, L) {
  const x0 = L.strip[0] + 28, y0 = L.strip[1] + 30, dx = 60, dy = 24, P2 = id => [x0 + NODE_XY[id][0] * dx, y0 + 12 + NODE_XY[id][1] * dy];
  if (L.stripA <= 0) return; ctx.save(); ctx.globalAlpha = L.stripA; ctx.fillStyle = 'rgba(10,10,12,.62)'; ctx.beginPath(); ctx.roundRect(x0 - 28, y0 - 30, 3 * dx + 56, 70, 7); ctx.fill();
  api.text(ctx, 'ROUTE', x0 - 16, y0 - 14, { size: 10, font: 'JetBrains Mono', weight: 700, color: '#8d877e' });
  for (const e of EDGES) { const [ax, ay] = P2(e.from), [bx, by] = P2(e.to), done = t >= e.t; const u = clamp((t - e.t) / .35);
    ctx.strokeStyle = done ? '#ff6b35' : 'rgba(200,194,184,.25)'; ctx.lineWidth = done ? 2 : 1; ctx.setLineDash(done ? [] : [3, 3]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(done ? lerp(ax, bx, u) : bx, done ? lerp(ay, by, u) : by); ctx.stroke(); }
  ctx.setLineDash([]); const cur = shotAt(t).map;
  for (const id of Object.keys(MAPS)) { const [x, y] = P2(id); ctx.beginPath(); ctx.arc(x, y, id === cur ? 8 : 6, 0, 7); ctx.fillStyle = id === cur ? '#ff6b35' : '#2a2a30'; ctx.fill(); ctx.strokeStyle = '#c9c2b8'; ctx.lineWidth = 1; ctx.stroke();
    api.text(ctx, MAPS[id].n, x, y + 4, { size: 9, font: 'JetBrains Mono', weight: 700, align: 'center', color: id === cur ? '#111' : '#c9c2b8' }); }
  ctx.restore();
}

export function draw(ctx, t, api) {
  const { shot: sh, map, cam } = camAt(t);
  ctx.fillStyle = '#0d0d10'; ctx.fillRect(0, 0, W, H);
  drawPage(ctx, map, cam);
  if (map === 'M1') {
    const dense = sh.id === 'S1' ? span(t, 1.55, 2.3, ease.out) : .8;
    chartOverForest(ctx, cam, t, dense); drawRose(ctx, cam, t);
    if (sh.id === 'S1') glow(ctx, cam, MAPS.M1.anchors.ds, 160, pulse(t, 1.7, 2.6, .35) * .5, '255,255,255');
    if (sh.id === 'S5') {                                     // the bearing: dashed from compass to DEEP STRUCTURE once the card is fixed
      const u = span(t, 21.45, 21.9, ease.out); if (u > 0) { ctx.save(); pageXf(ctx, cam); ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = '#ff6b35'; ctx.shadowColor = 'rgba(255,107,53,.7)'; ctx.shadowBlur = 8;
        const c = MAPS.M1.anchors.compass, d = MAPS.M1.anchors.ds; ctx.beginPath(); ctx.moveTo(c[0] + 120, c[1]); ctx.lineTo(lerp(c[0] + 120, d[0] - 95, u), lerp(c[1], d[1], u)); ctx.stroke(); ctx.restore(); }
      glow(ctx, cam, MAPS.M1.anchors.ds, 170, pulse(t, 21.75, 22.9, .3) * .6, '255,190,150', 'screen');
    }
  } else if (map === 'M2') {
    const att = toScreen(cam, [cam[0], cam[1] - 40]);
    drawVeil(ctx, 'M2', cam, t, { fog: .9, clear: .62 * span(t, 2.6, 3.3), clearAt: [att[0], att[1], 360] });
  } else if (map === 'M3') {
    if (sh.id === 'S3') {
      const clr = .55 * (1 - span(t, 7.4, 8.6));
      drawVeil(ctx, 'M3', cam, t, { fog: .82, clear: clr, clearAt: [W / 2, H / 2 + 40, 380] });
      // light running down the trunk into the roots ("deep roots of meaning")
      const u = span(t, 5.95, 7.0, ease.inOut); const tr = MAPS.M3.anchors; if (t < 7.6) glow(ctx, cam, [lerp(1254, 1250, u), lerp(560, 990, u)], 170 + 110 * u, pulse(t, 5.9, 7.5, .3) * .62);
      drawPath(ctx, cam, t); void tr;
    } else {
      const gh = span(t, 25.2, 26.0, ease.inOut);
      drawVeil(ctx, 'M3', cam, t, { fog: .82 + .1 * gh, ghost: gh * .85, wisp: 1 - .5 * gh });
      glow(ctx, cam, MAPS.M3.anchors.tree, 300, pulse(t, 22.7, 24.0, .5) * .45);
      drawGrid(ctx, cam, t);
      const q = span(t, 27.35, 27.6); if (q > 0) { ctx.save(); pageXf(ctx, cam); ctx.globalAlpha = q; ctx.font = '700 84px "JetBrains Mono"'; ctx.fillStyle = '#ff6b35'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 10; ctx.fillText('?', 1668, 1250); ctx.restore(); }
    }
  } else if (map === 'M4') {
    drawVeil(ctx, 'M4', cam, t, { fog: .9, wisp: .6 });
    const A = MAPS.M4.anchors;
    glow(ctx, cam, A.S, 260, pulse(t, 13.85, 15.3, .3));
    glow(ctx, cam, A.NP, 260, pulse(t, 15.85, 16.6, .2));
    glow(ctx, cam, A.VP, 260, pulse(t, 16.6, 17.25, .2));
    for (const [a0, from, to] of [[15.45, A.S, A.NP], [16.25, A.NP, A.VP]]) { const u = span(t, a0, a0 + .42, ease.inOut); if (u > 0 && u < 1) { const p = [lerp(from[0] + 180, to[0] - 180, u), 820];
      ctx.save(); pageXf(ctx, cam); ctx.fillStyle = '#ff6b35'; ctx.shadowColor = '#ff6b35'; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, 7); ctx.fill(); ctx.restore(); } }
    drawSheets(ctx, cam, t);
  }
  api.vignette(ctx, .38);
  // clean cut frames: a 2-frame white flash would be decoration; cuts are hard, as the board treatment asks
  nameTags(ctx, api, map, cam);
  const L = cardLayout(t, (str, k) => { ctx.font = FONTS[k]; return ctx.measureText(str).width; });
  card(ctx, api, L); routeStrip(ctx, api, t, L);
}
// house subtitles stay on (stage.html draws them after draw())
