// films/onyx/M-15/R1/scene.js — M-15 THE ANATOMIST vs THE ARCHITECT · R1 "The stratigraphic method"
// SCION 15 (learned layered puppet) with SCION 45 (who is in front).
// The dancer is a layered puppet built by build_layers.py from three drawings of the same panel (pages 1, 2, 5) registered
// into one template frame (page-1 pixels). The working state is the layer stack, bottom to top:
//   L0 BIOLOGICAL = L0_biological (p2 body + chair, toned to her skin; under the veil inferred) + L0_skin (her own drawn skin and head, p1/p5)
//   L1 PSYCHOLOGICAL (p2 veil, lower) · L2 SOCIAL (p2 veil, upper) · L3 CULTURAL (p1/p5: her cloth and gold only) · L3h headdress
// The Anatomist lifts them off in that order, on the words that name them; each lands on the heap of costumes and stays there.
// Her head, face and skin belong to the bedrock: they never leave the chair (repair after independent critique, see RUN.md).
// Everything is drawn in page space through a camera; draw() is a pure function of t.

const PW = 2881, PH = 1621;
const ORANGE = '#ff6b35';
const STACK = ['L0_biological', 'L1_psychological', 'L2_social', 'L3_cultural', 'L3h_headdress'];      // template order (invariant)
// draw order: her drawn skin (part of L0, never removed) lies over the veils and under the cloth, as p1 draws her
const DRAW = ['L0_biological', 'L1_psychological', 'L2_social', 'L0_skin', 'L3_cultural', 'L3h_headdress'];
const NAMES = { L0_biological: 'BIOLOGICAL', L1_psychological: 'PSYCHOLOGICAL', L2_social: 'SOCIAL', L3_cultural: 'CULTURAL', L3h_headdress: 'HEADDRESS' };
const SRC = { L0_biological: 'her skin p1 · body under veil inferred', L1_psychological: 'p2 · veil, lower', L2_social: 'p2 · veil, upper', L3_cultural: 'p1 + p5 registered' };
const IM = {}, REC = {}; let CONT = null, MAN = null, HATCH = {}, P3 = null, P5 = null, PN = null, EV = null, api0 = null;

// ---------------------------------------------------------------- cues from the voice (pauses in the envelope)
function phrases(api, i, texts) {
  const l = api.lineAt(i), e = api.seg.env[l.speaker], fps = api.seg.fps, runs = []; let st = null;
  for (let k = 0; k <= e.length; k++) { const v = k < e.length ? e[k] : 1; if (v < 0.06) { if (st === null) st = k; } else { if (st !== null && k - st >= 3) runs.push([st / fps, k / fps]); st = null; } }
  const ins = runs.filter(r => r[0] > l.t0 + 0.05 && r[1] < l.t1 - 0.05);
  let starts, ends;
  if (ins.length === texts.length - 1) { starts = [l.t0, ...ins.map(r => r[1])]; ends = [...ins.map(r => r[0]), l.t1]; }
  else { const tot = texts.reduce((a, s) => a + s.length, 0); let t = l.t0; starts = []; ends = []; for (const s of texts) { starts.push(t); t += (l.t1 - l.t0) * s.length / tot; ends.push(t); } }
  return texts.map((s, k) => ({ text: s, t0: starts[k], t1: ends[k], at(word, frac = 0) { const j = s.indexOf(word); return starts[k] + (ends[k] - starts[k]) * Math.max(0, j + frac * word.length) / s.length; } }));
}
const T3 = ['And while he sleeps,', 'he is trapped in that costume.', 'To understand him—to understand Man—we must strip him.', 'We must peel away the silk,', 'the batik,', 'the golden fingernails.',
  'These are mere accretions.', 'They are the "garb and appearance" of local custom.', 'Beneath them lies the Universal Man—', 'the naked reasoner,', 'unchanged by time or place,', 'moved by the same passions that moved the Greeks.'];
const T5 = ['My method is Stratigraphic.', 'I shall remove the Cultural layer,', 'then the Social layer,', 'then the Psychological layer.', 'Finally,', 'I shall reveal the Biological bedrock.',
  'Only when he is naked', 'will we see the Consensus Gentium—', 'the common denominator of humanity.'];
const TN = ['The Anatomist reaches out', "to remove the dancer's headdress."];

export function phrasesFor(seg) {   // the same cues without the renderer's api (used by test_layers.mjs)
  const a = { seg, lineAt: i => seg.lines.find(l => l.i === i) };
  return { P3: phrases(a, 3, T3), P5: phrases(a, 5, T5), PN: phrases(a, 4, TN) };
}

// ---------------------------------------------------------------- removal events (the working state over time)
// each: grab point G on the layer (page px), tReach, tGrab, tPull (end of pull), tToss (release), tLand, pull target, heap pose
export function events(P3, P5, PN) {
  const ev = {};
  const hd0 = PN[1].at('remove'); ev.L3h_headdress = { G: [1712, 690], tGrab: hd0 + 0.1, tPull: hd0 + 0.85, tToss: PN[1].at('headdress') + 0.15, tLand: PN[1].t1 + 0.35, pull: [1560, 560], heap: [360, 1235], hr: -0.6, hs: 0.85 };
  const c = P5[1]; ev.L3_cultural = { G: [1500, 890], tGrab: c.at('Cultural'), tPull: c.at('layer') + 0.05, tToss: c.at('layer', 1) + 0.1, tLand: c.t1 + 0.25, pull: [1330, 610], heap: [430, 1190], hr: 0.32, hs: 0.42 };
  const s = P5[2]; ev.L2_social = { G: [1415, 712], tGrab: s.at('Social') - 0.08, tPull: s.at('layer') + 0.05, tToss: s.at('layer', 1), tLand: s.t1 + 0.3, pull: [1250, 520], heap: [240, 1300], hr: -0.25, hs: 0.55 };
  const p = P5[3]; ev.L1_psychological = { G: [1330, 1035], tGrab: p.at('Psychological'), tPull: p.at('layer') + 0.05, tToss: p.at('layer', 1), tLand: p.t1 + 0.32, pull: [1150, 760], heap: [585, 1330], hr: 0.4, hs: 0.45 };
  return ev;
}

// ---------------------------------------------------------------- setup
export async function setup(api) {
  api0 = api;
  const recs = await api.json('assets/assets.json'); for (const r of recs) REC[r.file.replace(/\.(png|jpg)$/, '')] = r;
  const names = ['plate', 'L0_biological', 'L0_biological_worn', 'L1_psychological', 'L1_psychological_worn', 'L2_social', 'L2_social_worn', 'L3_cultural', 'L3h_headdress',
    'anatomist_body', 'anatomist_arm_grasp', 'anatomist_arm_calipers', 'architect', 'L0_biological_conf', 'L0_skin', 'L0_skin_conf'];
  await Promise.all(names.map(async n => { IM[n] = await api.img('assets/' + n + (n === 'plate' ? '.jpg' : '.png')); }));
  CONT = await api.json('assets/contours.json'); MAN = await api.json('assets/manifest.json');
  P3 = phrases(api, 3, T3); P5 = phrases(api, 5, T5); PN = phrases(api, 4, TN); EV = events(P3, P5, PN);
  // uncertainty estimate -> a hatch overlay: orange diagonal lines where confidence < 0.5
  for (const n of ['L0_biological', 'L0_skin']) {
    const c = IM[n + '_conf'], w = c.width, h = c.height, cv = new OffscreenCanvas(w, h), g = cv.getContext('2d'); g.drawImage(c, 0, 0);
    const d = g.getImageData(0, 0, w, h), al = IM[n], av = new OffscreenCanvas(w, h), ga = av.getContext('2d'); ga.drawImage(al, 0, 0, w, h); const ad = ga.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4, low = d.data[k] < 128 && ad[k + 3] > 100, line = ((x + y) % 7) < 2;
      d.data[k] = 255; d.data[k + 1] = 107; d.data[k + 2] = 53; d.data[k + 3] = low ? (line ? 235 : 60) : 0; }
    g.putImageData(d, 0, 0); HATCH[n] = cv;
  }
}

// ---------------------------------------------------------------- page-space helpers
const box = n => { const b = REC[n].figure_box; return { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] }; };
function drawL(ctx, n, alpha = 1, im = IM[n]) { if (alpha <= 0.002) return; const b = box(n); ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(im, b.x, b.y, b.w, b.h); ctx.restore(); }
// 2.5D layered mesh: draw a layer through a deformation f(x,y)->[x',y'] on an nx*ny grid of triangles (affine per triangle)
function meshL(ctx, n, f, alpha = 1, nx = 14, ny = 14) {
  const b = box(n), im = IM[n], sx = im.width / b.w, sy = im.height / b.h; const V = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = b.x + b.w * i / nx, y = b.y + b.h * j / ny; V.push([x, y, ...f(x, y)]); }
  ctx.save(); ctx.globalAlpha *= alpha;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = V[j * (nx + 1) + i], bb = V[j * (nx + 1) + i + 1], c = V[(j + 1) * (nx + 1) + i], d = V[(j + 1) * (nx + 1) + i + 1];
    tri(ctx, im, a, bb, d, b, sx, sy); tri(ctx, im, a, d, c, b, sx, sy);
  }
  ctx.restore();
}
function tri(ctx, im, p0, p1, p2, b, sx, sy) {
  const u0 = (p0[0] - b.x) * sx, v0 = (p0[1] - b.y) * sy, u1 = (p1[0] - b.x) * sx, v1 = (p1[1] - b.y) * sy, u2 = (p2[0] - b.x) * sx, v2 = (p2[1] - b.y) * sy;
  const [x0, y0, x1, y1, x2, y2] = [p0[2], p0[3], p1[2], p1[3], p2[2], p2[3]]; const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3;
  const ex = (x, y) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1; return [x + dx / l * 1.2, y + dy / l * 1.2]; };
  ctx.save(); ctx.beginPath(); ctx.moveTo(...ex(x0, y0)); ctx.lineTo(...ex(x1, y1)); ctx.lineTo(...ex(x2, y2)); ctx.closePath(); ctx.clip();
  const D = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1); if (Math.abs(D) < 1e-6) { ctx.restore(); return; }
  const A = (x0 * (v1 - v2) + x1 * (v2 - v0) + x2 * (v0 - v1)) / D, B = (y0 * (v1 - v2) + y1 * (v2 - v0) + y2 * (v0 - v1)) / D;
  const C = (x0 * (u2 - u1) + x1 * (u0 - u2) + x2 * (u1 - u0)) / D, Dd = (y0 * (u2 - u1) + y1 * (u0 - u2) + y2 * (u1 - u0)) / D;
  const E = (x0 * (u1 * v2 - u2 * v1) + x1 * (u2 * v0 - u0 * v2) + x2 * (u0 * v1 - u1 * v0)) / D, F = (y0 * (u1 * v2 - u2 * v1) + y1 * (u2 * v0 - u0 * v2) + y2 * (u0 * v1 - u1 * v0)) / D;
  ctx.transform(A, B, C, Dd, E, F);
  const mu = Math.max(0, Math.floor(Math.min(u0, u1, u2)) - 2), mv = Math.max(0, Math.floor(Math.min(v0, v1, v2)) - 2), Mu = Math.min(im.width, Math.ceil(Math.max(u0, u1, u2)) + 2), Mv = Math.min(im.height, Math.ceil(Math.max(v0, v1, v2)) + 2);
  if (Mu > mu && Mv > mv) ctx.drawImage(im, mu, mv, Mu - mu, Mv - mv, mu, mv, Mu - mu, Mv - mv);
  ctx.restore();
}

// ---------------------------------------------------------------- the Anatomist rig: body affine (lean = shear above the feet, crouch), arm = rigid sprite about the shoulder
const FEET = 1460, HEADTOP = 334, SH = [1115, 600];
const ARM = { calipers: { n: 'anatomist_arm_calipers', R: [1500, 700] }, grasp: { n: 'anatomist_arm_grasp', R: [1425, 715] } };
function bodyM(lean, crouch) { const a = lean / (FEET - HEADTOP), c = 1 - crouch; return [1, 0, -a, c, a * FEET, FEET * (1 - c)]; }
const apply = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
function inv(M, p) { const [a, b, c, d, e, f] = M, det = a * d - b * c, x = p[0] - e, y = p[1] - f; return [(d * x - c * y) / det, (-b * x + a * y) / det]; }
function armSolve(kind, M, T) {
  const R = ARM[kind].R, a0 = Math.atan2(R[1] - SH[1], R[0] - SH[0]), L0 = Math.hypot(R[0] - SH[0], R[1] - SH[1]);
  const tl = inv(M, T), v = [tl[0] - SH[0], tl[1] - SH[1]]; const rot = Math.atan2(v[1], v[0]) - a0, k = Math.min(1.32, Math.max(0.82, Math.hypot(...v) / L0));
  const hl = [SH[0] + Math.cos(a0 + rot) * L0 * k, SH[1] + Math.sin(a0 + rot) * L0 * k];
  return { rot, k, a0, hand: apply(M, hl) };
}
function pose(t) {
  const P = [P3, P5, PN]; const e = EV;
  const R0 = [0, 0, 1500, 700], G = [0, 0, 1425, 715];
  const k = [
    [0, R0], [P3[2].t0, R0], [P3[2].t0 + 0.7, [60, 0, 1490, 900]], [P3[2].at('strip') - 0.2, [60, 0, 1488, 905]], [P3[2].at('strip') + 0.25, [40, 0, 1450, 820]],
    [P3[3].at('silk') - 0.1, [40, 0, 1555, 1150]], [P3[4].at('batik') - 0.05, [40, 0, 1300, 1180]], [P3[5].at('golden') + 0.1, [40, 0, 1500, 1220]], [P3[6].t0 + 0.4, [-10, 0, 1500, 700]],
    [P3[7].at('garb'), [-10, 0, 1470, 640]], [P3[7].at('appearance'), [-10, 0, 1440, 590]], [P3[7].t1, [0, 0, 1500, 700]],
    [P3[8].t0 + 0.3, [30, 0, 1600, 980]], [P3[9].t0 + 0.3, [40, 0, 1745, 800]], [P3[10].at('time'), [40, 0, 1280, 1250]], [P3[10].t1, [40, 0, 1600, 1000]],
    [P3[11].t0 + 0.8, [0, 0, 1500, 700]], [P3[11].at('Greeks') - 0.1, [-15, 0, 1480, 560]], [P3[11].t1 + 0.4, [0, 0, 1500, 700]],
    [PN[0].t0 + 0.3, [20, 0, 1520, 700]], [PN[0].at('out', 1), [120, 0, ...e.L3h_headdress.G]], [e.L3h_headdress.tGrab, [120, 0, ...e.L3h_headdress.G]],
    [e.L3h_headdress.tPull, [90, 0, ...e.L3h_headdress.pull]], [e.L3h_headdress.tToss, [30, 0, 1300, 640]], [PN[1].t1 + 0.3, [20, 0, 1350, 700]],
    [P5[0].t0 + 0.6, [10, 0, 1380, 690]], [P5[0].t1, G],
    [e.L3_cultural.tGrab - 0.35, [70, 0, 1440, 800]], [e.L3_cultural.tGrab, [80, 0, ...e.L3_cultural.G]], [e.L3_cultural.tPull, [20, 0, ...e.L3_cultural.pull]], [e.L3_cultural.tToss, [0, 0, 1220, 700]],
    [e.L2_social.tGrab, G], [e.L2_social.tPull, [-10, 0, ...e.L2_social.pull]], [e.L2_social.tToss, [0, 0, 1200, 690]],
    [e.L1_psychological.tGrab - 0.35, [110, 0.03, 1360, 900]], [e.L1_psychological.tGrab, [140, 0.04, ...e.L1_psychological.G]], [e.L1_psychological.tPull, [40, 0.01, ...e.L1_psychological.pull]], [e.L1_psychological.tToss, [0, 0, 1210, 720]],
    [P5[4].t1, G], [P5[5].at('reveal'), [-15, 0, 1530, 650]], [P5[5].t1, [-10, 0, 1520, 660]], [P5[6].t0 + 0.5, [25, 0, 1500, 700]],
    [P5[7].at('Consensus'), [10, 0, 1420, 520]], [P5[7].t1, [10, 0, 1430, 540]], [P5[8].at('denominator'), [10, 0, 1460, 690]], [P5[8].t1, [5, 0, 1440, 700]],
  ];
  const v = api0.key(t, k);
  const kind = t < P5[0].at('method') ? 'calipers' : 'grasp';
  const M = bodyM(v[0], v[1]); const a = armSolve(kind, M, [v[2], v[3]]);
  return { M, kind, ...a };
}

// ---------------------------------------------------------------- peeling: grab -> pull (mesh) -> toss (rigid arc) -> heap
function peel(n, t, hand) {
  const e = EV[n]; if (!e || t < e.tGrab) return { mode: 'on' };
  if (t < e.tToss) {
    const q = api0.clamp((t - e.tGrab) / (e.tPull - e.tGrab)), D = [hand[0] - e.G[0], hand[1] - e.G[1]];
    const R = 90 + 900 * api0.ease.in(q), rigid = api0.clamp((t - e.tPull) / Math.max(0.05, e.tToss - e.tPull));
    const grip = api0.clamp((t - e.tGrab) / 0.12);
    return { mode: 'mesh', f: (x, y) => { const d = Math.hypot(x - e.G[0], y - e.G[1]); let w = api0.clamp(1 - d / R); w = w * w * (3 - 2 * w); w = api0.lerp(w, 1, rigid) * grip; return [x + D[0] * w, y + D[1] * w]; }, lift: grip };
  }
  const Q = e.Q || hand; const u = api0.clamp((t - e.tToss) / (e.tLand - e.tToss)), ue = api0.ease.inOut(u);
  return { mode: 'fly', u, ue, e };
}

// ---------------------------------------------------------------- camera (page point at screen centre, scale page->screen)
function camera(t) {
  const W1 = [0.52, 1420, 930], W2 = [0.6, 1460, 960];
  const k = [
    [0, W1], [P3[0].t0, W2], [P3[1].t1, [0.64, 1450, 960]], [P3[2].t1, [0.7, 1440, 960]],
    [P3[3].t0 + 0.3, [0.8, 1440, 990]], [P3[5].t1, [0.82, 1430, 1000]], [P3[6].t0 + 0.6, [0.6, 1360, 930]], [P3[7].t1, [0.62, 1370, 930]],
    [P3[8].t0 + 0.6, [0.82, 1520, 990]], [P3[9].t0 + 0.4, [0.9, 1580, 960]], [P3[10].t1, [0.86, 1500, 1000]], [P3[11].t1, [0.62, 1420, 940]],
    [PN[0].t0 + 0.5, [0.7, 1480, 900]], [PN[1].t1, [0.66, 1360, 930]],
    [P5[0].t1, [0.6, 1380, 950]], [P5[3].t1, [0.62, 1390, 960]], [P5[5].at('Biological'), [0.84, 1520, 1020]], [P5[6].t0 + 0.4, [0.9, 1560, 980]],
    [P5[7].t0 + 0.4, [1.02, 1690, 900]], [P5[7].t1, [1.0, 1680, 900]], [P5[8].t1 - 0.4, [0.53, 1420, 930]], [999, [0.53, 1420, 930]],
  ];
  const v = api0.key(t, k); return { s: v[0], cx: v[1], cy: v[2] };
}

// ---------------------------------------------------------------- draw
export function draw(ctx, t, api) {
  const { W, H, clamp, span, pulse, ease, lerp } = api;
  const C = camera(t), po = pose(t); const pg = () => ctx.setTransform(C.s, 0, 0, C.s, W / 2 - C.cx * C.s, H / 2 - C.cy * C.s);
  ctx.fillStyle = '#0b0b0d'; ctx.fillRect(0, 0, W, H); pg();
  ctx.drawImage(IM.plate, 0, 0, PW, PH);
  const floor = ctx.createLinearGradient(0, PH - 40, 0, PH + 200); floor.addColorStop(0, 'rgba(11,11,13,0)'); floor.addColorStop(0.3, '#0b0b0d'); ctx.fillStyle = floor; ctx.fillRect(-500, PH - 40, PW + 1000, 400);
  const shadow = (x, y, rx, ry, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); };
  shadow(1560, 1545, 460, 60, 0.55); shadow(2250, 1495, 300, 40, 0.5); shadow(820, 1468, 360, 40, 0.5);

  // removed layers on the heap (they stay where they fell)
  const order = ['L3h_headdress', 'L3_cultural', 'L2_social', 'L1_psychological'];
  const flying = [];
  for (const n of order) { const s = peel(n, t, po.hand); if (s.mode === 'fly') flying.push([n, s]); }
  const heapItem = (n, x, y, r, sc, a = 1) => { const e = EV[n]; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(sc, sc); ctx.translate(-e.G[0], -e.G[1]);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; drawL(ctx, n, a); ctx.restore(); };
  for (const [n, s] of flying) if (s.u >= 1) heapItem(n, s.e.heap[0], s.e.heap[1], s.e.hr, s.e.hs);

  // the stack, bottom to top, with visibility rules: a lower layer shows its 'worn' drawing while the costume is on
  const breathe = 1 + 0.007 * Math.sin(t * 2 * Math.PI / 4.3) * (1 - span(t, PN[0].t0, PN[0].t0 + 1));
  const ec = EV.L3_cultural, wornOff = span(t, ec.tGrab + 0.1, ec.tToss + 0.15);
  const explode = span(t, P3[6].t0 - 0.1, P3[6].t0 + 0.8, ease.inOut) * (1 - span(t, P3[7].t1 - 0.1, P3[8].t0 + 0.25, ease.inOut));
  const EX = { L0_biological: [0, 0], L0_skin: [0, 0], L1_psychological: [-80, -55], L2_social: [-170, -115], L3_cultural: [-270, -180], L3h_headdress: [-270, -180] };
  ctx.save(); ctx.translate(1550, 1540); ctx.scale(1, breathe); ctx.translate(-1550, -1540);
  const pending = [];
  for (const n of DRAW) {
    const s = peel(n, t, po.hand); if (s.mode === 'fly') continue;
    if (s.mode === 'mesh') { pending.push([n, s]); continue; }
    const ex = EX[n], dx = ex[0] * explode, dy = ex[1] * explode;
    ctx.save(); ctx.translate(dx, dy);
    if (explode > 0.02 && n !== 'L0_biological' && n !== 'L0_skin') { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30 * explode; ctx.shadowOffsetX = 14 * explode; ctx.shadowOffsetY = 18 * explode; }
    if (n === 'L3_cultural') {      // "we must strip him": the costume lifts off its body for a moment, then settles
      const b = pulse(t, P3[2].at('strip'), P3[2].t1 + 0.1, 0.25); if (b > 0) { ctx.translate(-4 * b, -12 * b); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 22 * b; ctx.shadowOffsetY = 10 * b; }
    }
    if (n === 'L0_biological' || n === 'L1_psychological' || n === 'L2_social') {
      const worn = Math.max(1 - wornOff, 0) * (1 - explode); drawL(ctx, n + '_worn', worn); drawL(ctx, n, 1 - worn);
    } else drawL(ctx, n);
    ctx.restore();
  }
  ctx.restore();

  // x-ray lens: beneath the accretions lies the bedrock (drawn from the layer model, so the occlusion is the model's)
  const lensA = span(t, P3[8].t0, P3[8].t0 + 0.6, ease.out) * (1 - span(t, P3[11].t0 + 0.9, P3[11].t0 + 1.6, ease.in));
  let lens = null;
  if (lensA > 0.01) {
    const c = api.key(t, [[P3[8].t0, [1600, 990]], [P3[9].t0 + 0.2, [1600, 980]], [P3[9].t1, [1745, 800]], [P3[10].at('time'), [1290, 1240]], [P3[10].t1 + 0.2, [1590, 1000]], [99, [1590, 1000]]]);
    const r = 155 * lensA * (1 + 0.04 * Math.sin(t * 3)); lens = [c[0], c[1], r];
    ctx.save(); ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, 7); ctx.clip(); ctx.drawImage(IM.plate, 0, 0, PW, PH); drawL(ctx, 'L0_biological'); drawL(ctx, 'L0_skin');
    ctx.fillStyle = 'rgba(255,107,53,.06)'; ctx.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); ctx.restore();
  }

  // the Anatomist (body affine; jaw on his own voice), the layer in his hand, then his arm over it
  ctx.save(); ctx.transform(...po.M);
  ctx.drawImage(IM.anatomist_body, ...(b => [b.x, b.y, b.w, b.h])(box('anatomist_body')));
  const jaw = 4.5 * api.env('THE ANATOMIST', t); if (jaw > 0.4) { const ab = box('anatomist_body'), im = IM.anatomist_body, sc = im.width / ab.w, x0 = 1098, y0 = 503, x1 = 1150, y1 = 530;
    ctx.fillStyle = '#2a1210'; ctx.fillRect(x0 + 8, y0 - 1, x1 - x0 - 16, jaw + 2); ctx.drawImage(im, (x0 - ab.x) * sc, (y0 - ab.y) * sc, (x1 - x0) * sc, (y1 - y0) * sc, x0, y0 + jaw, x1 - x0, y1 - y0); }
  ctx.restore();
  for (const [n, s] of pending) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; meshL(ctx, n, s.f); ctx.restore(); }
  for (const [n, s] of flying) if (s.u < 1) {
    const e = s.e, Q = (() => { const pp = pose(e.tToss); return pp.hand; })(), Hh = e.heap, mid = [(Q[0] + Hh[0]) / 2, Math.min(Q[1], Hh[1]) - 260];
    const u = s.ue, x = (1 - u) * (1 - u) * Q[0] + 2 * u * (1 - u) * mid[0] + u * u * Hh[0], y = (1 - u) * (1 - u) * Q[1] + 2 * u * (1 - u) * mid[1] + u * u * Hh[1];
    heapItem(n, x, y, e.hr * u + 0.25 * Math.sin(u * Math.PI), lerp(1, e.hs, u));
  }
  { const A = ARM[po.kind], b = box(A.n); ctx.save(); ctx.transform(...po.M); ctx.translate(...SH); ctx.rotate(po.rot); ctx.rotate(po.a0); ctx.scale(po.k, 1); ctx.rotate(-po.a0); ctx.translate(-SH[0], -SH[1]);
    ctx.drawImage(IM[A.n], b.x, b.y, b.w, b.h); ctx.restore(); }

  // the Architect: silent this round, his finger stays on the sleeper's temple
  { const b = box('architect'); ctx.save(); ctx.translate(2250, 1490); ctx.scale(1, 1 + 0.003 * Math.sin(t * 1.4)); ctx.translate(-2250, -1490); ctx.drawImage(IM.architect, b.x, b.y, b.w, b.h); ctx.restore(); }

  // ---------------- page-space annotations
  const lw = px => px / C.s;
  // "trapped in that costume": the costume's outline is traced
  const tr = span(t, P3[1].at('trapped') - 0.1, P3[1].t1 + 0.2, ease.inOut), trA = pulse(t, P3[1].at('trapped') - 0.1, P3[2].at('strip') + 0.6, 0.3);
  if (trA > 0) polyTrace(ctx, CONT.L3_cultural, tr, ORANGE, lw(3), trA);
  // silk, batik, golden fingernails: three pieces of the costume pinned on their words
  const pins = [['SILK', [1555, 1140], P3[3].at('silk'), 52], ['BATIK', [1290, 1170], P3[4].at('batik'), 70], ['GOLDEN FINGERNAILS', [1505, 1218], P3[5].at('golden'), 46]];
  for (const [label, p, t0, r] of pins) {
    const a = span(t, t0 - 0.1, t0 + 0.25, ease.out) * (1 - span(t, P3[6].t0 + 0.2, P3[6].t0 + 0.7));
    if (a <= 0) continue; const lift = span(t, t0, t0 + 0.4, ease.back) * (1 - span(t, P3[6].t0, P3[6].t0 + 0.5));
    if (!(EV.L3_cultural && t > EV.L3_cultural.tGrab)) { ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.clip(); ctx.translate(-5 * lift, -14 * lift); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 10; drawL(ctx, 'L3_cultural'); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = ORANGE; ctx.lineWidth = lw(2.5); ctx.beginPath(); ctx.arc(p[0], p[1], r + lw(3), 0, 7); ctx.stroke();
    const lx = p[0] - r - lw(30), ly = p[1] - r * 0.6; ctx.beginPath(); ctx.moveTo(p[0] - r * 0.75, p[1] - r * 0.6); ctx.lineTo(lx, ly); ctx.stroke(); ctx.restore();
    tag(ctx, label, lx, ly, a, lw, 'right');
  }
  // exploded stack: every accretion is a real, separable layer
  if (explode > 0.05) {
    const anchors = { L3_cultural: [1180, 760], L2_social: [1360, 780], L1_psychological: [1110, 1080], L0_biological: [1900, 760] };
    for (const n of ['L3_cultural', 'L2_social', 'L1_psychological', 'L0_biological']) {
      const ex = EX[n], a = anchors[n], x = a[0] + ex[0] * explode, y = a[1] + ex[1] * explode;
      tag(ctx, (n === 'L0_biological' ? 'L0 ' : n.slice(0, 2) + ' ') + NAMES[n], x, y, explode, lw, n === 'L0_biological' ? 'left' : 'right');
    }
  }
  // lens ring
  if (lens) { ctx.save(); ctx.strokeStyle = ORANGE; ctx.globalAlpha = lensA; ctx.lineWidth = lw(3); ctx.beginPath(); ctx.arc(lens[0], lens[1], lens[2], 0, 7); ctx.stroke();
    for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + t * 0.4; ctx.beginPath(); ctx.moveTo(lens[0] + Math.cos(an) * lens[2], lens[1] + Math.sin(an) * lens[2]); ctx.lineTo(lens[0] + Math.cos(an) * (lens[2] + lw(10)), lens[1] + Math.sin(an) * (lens[2] + lw(10))); ctx.stroke(); }
    ctx.restore(); tag(ctx, 'BENEATH: L0 BIOLOGICAL', lens[0] + lens[2] * 0.72, lens[1] - lens[2] * 0.72, lensA, lw, 'left'); }
  // the hair under the crown was never drawn: flagged when the crown comes off
  const hA = pulse(t, EV.L3h_headdress.tPull, PN[1].t1 + 1.6, 0.3) * (1 - wornOff);
  if (hA > 0) { ctx.save(); ctx.globalAlpha = hA; ctx.setLineDash([lw(6), lw(5)]); ctx.strokeStyle = ORANGE; ctx.lineWidth = lw(2); ctx.beginPath(); ctx.ellipse(1765, 750, 66, 48, 20 * Math.PI / 180, 0, 7); ctx.stroke(); ctx.restore();
    tag(ctx, 'INFERRED · NOT DRAWN ON ANY PAGE', 1840, 690, hA, lw, 'left'); }
  // bedrock revealed: its uncertainty map shows where the body was guessed, and asks for a human
  const bA = span(t, P5[5].at('bedrock') - 0.2, P5[5].at('bedrock') + 0.4) * (1 - span(t, P5[6].t1 + 0.6, P5[7].t0 + 0.6));
  if (bA > 0) { drawL(ctx, 'L0_biological', bA * (0.55 + 0.25 * Math.sin(t * 5)), HATCH.L0_biological); drawL(ctx, 'L0_skin', bA * (0.55 + 0.25 * Math.sin(t * 5)), HATCH.L0_skin);
    tag(ctx, `BEDROCK · ${Math.round(MAN.low_confidence['L0_biological.png'] * 100)}% NEVER DRAWN · INFERRED`, 1110, 1040, bA, lw, 'left');
    tag(ctx, 'LOW CONFIDENCE → FLAG FOR HUMAN CORRECTION', 1110, 1040 + lw(30), bA * span(t, P5[5].at('bedrock') + 0.3, P5[5].at('bedrock') + 0.7), lw, 'left'); }

  // ---------------- screen space
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  api.vignette(ctx, 0.5);
  hud(ctx, t, api);
  // Consensus Gentium
  const cg = P5[7], cA = span(t, cg.at('Consensus') - 0.1, cg.at('Gentium', 1)), cOut = 1;
  if (cA > 0) { const s = 'Consensus Gentium', n = Math.ceil(s.length * cA); ctx.save(); ctx.globalAlpha = cOut;
    api.text(ctx, s.slice(0, n), W / 2 + 120, 92, { font: 'Merriweather', style: 'italic', weight: 700, size: 46, align: 'center', color: '#f4f1ea', stroke: 'rgba(0,0,0,.75)', strokeW: 6 });
    const d = span(t, P5[8].at('common'), P5[8].at('humanity', 1), ease.inOut); if (d > 0) { ctx.fillStyle = ORANGE; ctx.fillRect(W / 2 + 120 - 230 * d, 112, 460 * d, 3);
      api.text(ctx, 'the common denominator', W / 2 + 120, 142, { font: 'JetBrains Mono', size: 15, align: 'center', color: ORANGE, alpha: d }); }
    ctx.restore(); }
}

function polyTrace(ctx, pts, f, col, w, a) {
  if (f <= 0) return; let L = 0; const seg = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]); seg.push(d); L += d; }
  let rem = L * f; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 0; i < pts.length && rem > 0; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], u = Math.min(1, rem / seg[i]); ctx.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); rem -= seg[i]; }
  ctx.stroke(); ctx.restore();
}
function tag(ctx, s, x, y, a, lw, align = 'left', wrap = false) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const sz = lw(14); ctx.font = `700 ${sz}px "JetBrains Mono"`; const w = ctx.measureText(s).width, pad = lw(7), h = sz + 2 * pad;
  const bx = align === 'right' ? x - w - 2 * pad : x; ctx.fillStyle = 'rgba(10,10,12,.86)'; ctx.fillRect(bx, y - h / 2, w + 2 * pad, h); ctx.fillStyle = ORANGE; ctx.fillRect(align === 'right' ? bx + w + 2 * pad - lw(3) : bx, y - h / 2, lw(3), h);
  ctx.fillStyle = '#f4f1ea'; ctx.textBaseline = 'middle'; ctx.fillText(s, bx + pad, y + lw(1)); ctx.restore();
}

// the stratigraphic column: the working state of the puppet (which layers are on, which one is being lifted, which are gone)
function hud(ctx, t, api) {
  const { span, ease, lerp } = api; const show = span(t, P3[1].at('trapped'), P3[1].at('trapped') + 0.5); if (show <= 0) return;
  const big = span(t, P5[0].t0, P5[0].t0 + 0.6, ease.inOut);
  const x = 26, y0 = 26, sw = lerp(214, 250, big), sh = lerp(34, 44, big), gap = 6;
  ctx.save(); ctx.globalAlpha = show;
  ctx.fillStyle = 'rgba(10,10,12,.78)'; ctx.fillRect(x - 10, y0 - 10, sw + 20, 28 + 4 * (sh + gap) + 10);
  api.text(ctx, 'STRATIGRAPHIC METHOD', x, y0 + 10, { font: 'JetBrains Mono', size: 12, weight: 700, color: '#ff6b35' });
  const rows = ['L3_cultural', 'L2_social', 'L1_psychological', 'L0_biological'];
  rows.forEach((n, i) => {
    const y = y0 + 24 + i * (sh + gap), e = EV[n]; const lifting = e ? span(t, e.tGrab, e.tToss) : 0, gone = e ? span(t, e.tToss, e.tLand) : 0, named = n === 'L0_biological' ? span(t, P5[5].at('Biological'), P5[5].at('Biological') + 0.4) : 0;
    const hd = n === 'L3_cultural' && EV.L3h_headdress ? span(t, EV.L3h_headdress.tGrab, EV.L3h_headdress.tLand) : 0;
    ctx.save(); ctx.translate(18 * gone + 6 * lifting, -6 * lifting); ctx.globalAlpha *= 1 - 0.75 * gone;
    ctx.fillStyle = lifting > 0 && gone < 1 ? 'rgba(255,107,53,.28)' : named > 0 ? `rgba(255,107,53,${0.15 + 0.25 * named})` : 'rgba(40,38,44,.95)'; ctx.fillRect(x, y, sw, sh);
    ctx.fillStyle = '#ff6b35'; ctx.fillRect(x, y, 4, sh);
    const im = IM[n], th = sh - 6, tw = Math.min(56, im.width / im.height * th); ctx.drawImage(im, x + sw - tw - 4, y + 3, tw, th);
    if (n === 'L0_biological') { const bb = box('L0_biological'), bs = box('L0_skin'), k = th / bb.h; ctx.drawImage(IM.L0_skin, x + sw - tw - 4 + (bs.x - bb.x) * k, y + 3 + (bs.y - bb.y) * k, bs.w * k, bs.h * k); }
    api.text(ctx, NAMES[n], x + 12, y + sh / 2 + (big ? 0 : 4), { size: big ? 15 : 13, weight: 700, color: '#f4f1ea' });
    if (big > 0) api.text(ctx, SRC[n] + (n === 'L3_cultural' && hd > 0 ? ' · crown off' : ''), x + 12, y + sh / 2 + 15, { font: 'JetBrains Mono', size: 10, color: '#c9c2b8', alpha: big });
    if (gone > 0) { ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 10, y + sh / 2); ctx.lineTo(x + 10 + (sw - 80) * gone, y + sh / 2); ctx.stroke(); }
    ctx.restore();
  });
  ctx.restore();
}
