// films/onyx/M-25/R5/scene.js — M-25 THE PLANNER vs THE DRIFTER · R5 "Wander interestingly"
// Lead swarm SCION 91, Watchtower of Turkey: momentum carried across honest discontinuities.
// Support: SCION 112, Prison Valley: a journey with a return hub where the finds are kept and counted.
//
//   A  map      0.00–4.55  The Planner's ruled line to SUCCESS; "aimlessly" draws a tangled scribble; "Not aimlessly"
//                          rewinds it and draws three loops that leave a HUB and come back to it. "Wander" dives into the hub.
//   B  journey  4.55–~10   Side view, drawn places. The Drifter walks right and keeps walking right across four jumps:
//                          HUB → radio shed → recording studio → radar lab → HUB. Each place is its own palette and label,
//                          the inset map draws every jump as a dotted leap (not walked). She picks one find at each stone,
//                          on the word, and the FINDS counter counts it. Cadence rises place by place (the acceleration).
//   C  rest     ~10–12.1   Back at the hub the walk stops. She sets the three finds on the shelf (tags 1 2 3) and picks up a paper.
//   D  insert   12.1–16.9  The newspaper: her finger counts photographs; the half-page message she has been missing lights up
//                          on "message"; on "Stop counting" the count is dropped and the camera settles on the message.
//   E  field    16.9–18.75 The same map, tilted into the open search space: hub, three kept loops, and on "open" the map's
//                          frame dissolves and unvisited stones appear to the horizon. Still from 18.0 to the last frame.
//
// Native working objects of SCION 91 live in plain data built in cues(): SHOTS (entry/exit vectors and scale), TRANSITIONS
// (typed, with overlap), CADENCE (speed ramp tied to the stride), IMPACTS (footfalls, grabs, counter ticks), PLACES (geography
// map with provenance and rest markers). All times come from seg.json (lines and the voice envelope).

const ORANGE = '#ff6b35', INK = '#14110f', PAPER = '#f4f1ea', DIM = '#8a8680';
const GROUND = 560, XF = 500, FS = 1.1, STRIDE = 40;     // ground line, her screen x while walking, her scale, half-stride (px at scale 1)
let C, CAD, PH, DOTS, SCRIB, FIELD, PLACES, SHOTS, TRANSITIONS, IMPACTS, GRABS, PETAL, COLD, COLP, HALF;

// ---------------------------------------------------------------- map geometry (unit map, hub at 0,0)
const MAP = { hub: [0, 0], stones: [[0.35, -0.85], [0.9, 0.55], [-0.85, -0.45]], start: [-1.4, 1.0], success: [1.5, -0.5] };
const FINDS = ['tube', 'record', 'choc'];

// ---------------------------------------------------------------- setup: cues and precomputed tables (pure in t afterwards)
export async function setup(api) {
  COLD = api.colour('THE DRIFTER'); COLP = api.colour('THE PLANNER');
  cues(api);
  // aimless scribble: a noise-steered random walk from START, bounded to the map
  const r = api.rand(25); SCRIB = []; let x = MAP.start[0] + 0.25, y = MAP.start[1] - 0.2, a = -0.6;
  for (let i = 0; i < 260; i++) { a += (r() - 0.5) * 1.5 + 0.35 * api.noise(i * 0.13, 4); x += Math.cos(a) * 0.045; y += Math.sin(a) * 0.045;
    if (x < -1.3 || x > 1.25) a = Math.PI - a; if (y < -1.05 || y > 1.05) a = -a; x = api.clamp(x, -1.3, 1.25); y = api.clamp(y, -1.05, 1.05); SCRIB.push([x, y]); }
  PETAL = MAP.stones.map(p => petal(p));
  // unvisited stones of the open field (perspective ground plane), sorted near-to-far from the hub so they open outward
  const r2 = api.rand(91); FIELD = [];
  for (let i = 0; i < 90; i++) { const u = (r2() - 0.5) * 7.5, v = -4.2 + r2() * 5.6; if (Math.hypot(u, v) < 0.45) continue; FIELD.push({ u, v, d: Math.hypot(u, v), k: r2() }); }
  FIELD.sort((p, q) => p.d - q.d);
  // halftone pattern for the comic look
  const pc = document.createElement('canvas'); pc.width = pc.height = 8; const g = pc.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(2, 2, 1.3, 0, 7); g.arc(6, 6, 1.3, 0, 7); g.fill();
  HALF = pc;
}

function petal(p) {                                      // hub → stone → hub as one loop: out on one side, back on the other
  const L = Math.hypot(p[0], p[1]), n = [-p[1] / L, p[0] / L], pts = [];
  const q = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
  const c1 = [p[0] * .5 + n[0] * L * .38, p[1] * .5 + n[1] * L * .38], c2 = [p[0] * .5 - n[0] * L * .38, p[1] * .5 - n[1] * L * .38];
  for (let i = 0; i <= 24; i++) pts.push(q([0, 0], c1, p, i / 24));
  for (let i = 1; i <= 24; i++) pts.push(q(p, c2, [0, 0], i / 24));
  return pts;
}

function cues(api) {
  const fps = api.fps, P = api.lineAt(15), N = api.lineAt(16), L = api.lineAt(18), e = api.seg.env['THE DRIFTER'];
  const runs = []; let s = null;                         // pauses inside the long line: ≥ 4 frames under .03
  for (let i = Math.round(L.t0 * fps); i <= Math.round(L.t1 * fps); i++) { if ((e[i] || 0) < .03) { if (s === null) s = i; } else { if (s !== null && i - s >= 4) runs.push([s / fps, i / fps]); s = null; } }
  const R = runs.length >= 4 ? runs : [[5.54, 6.0], [9.92, 10.5], [15.46, 15.83], [16.75, 17.17]];
  const sent = [[L.t0, R[0][0]], [R[0][1], R[1][0]], [R[1][1], R[2][0]], [R[2][1], R[3][0]], [R[3][1], L.t1]];
  const at = (k, f) => sent[k][0] + f * (sent[k][1] - sent[k][0]);    // a word's place inside a sentence, as a fraction of it
  C = { P, N, L, sent,
    aimless: [P.t0 + 0.42 * (P.t1 - P.t0), P.t1 + 0.1],                // the scribble draws itself through "wander aimlessly"
    enter: P.t1 - 0.75, notT: N.t0 + 0.08,
    zoom0: L.t0, cut0: L.t0 + 0.34, go: at(0, 0.22),                    // dive into the hub; she sets off on "wander"
    wipe1: R[0][0] + 0.06, wipeDur: 0.32,
    grab: [at(1, 0.27), at(1, 0.56), at(1, 0.88)],                      // "stepping stones" · "novel" · "somewhere"
    wipe4: R[1][0] + 0.02,
    hunter: at(2, 0.18), count0: at(2, 0.37), count1: at(2, 0.74), message: at(2, 0.93), seeMsg: at(2, 0.78),
    stop: sent[3][0], stopEnd: sent[3][1], open: sent[4][0], openEnd: L.t1, cutField: R[3][0] + 0.16, still: L.t1 - 0.05 };
  C.rest = C.wipe4 + 0.95;                               // the walk has stopped at the shelf
  C.keep = [C.rest + 0.06, C.rest + 0.26, C.rest + 0.46];  // three finds onto the shelf
  C.paper0 = C.rest + 0.72; C.paper1 = C.paper0 + 0.4; C.insert = Math.max(C.paper1 + 0.05, C.hunter + 0.55);

  // ---- speed ramp: cadence (cycles/s) as keys; ground speed = 4·STRIDE·FS·cadence so the planted foot never slides
  CAD = [[0, 0], [C.go, 0], [C.go + 0.55, 1.0], [C.wipe1, 1.12], [C.grab[0], 1.3], [C.grab[1], 1.55], [C.grab[2], 1.75], [C.wipe4, 1.7], [C.rest - 0.1, 0], [99, 0]];
  const dt = 1 / 480; PH = [0]; for (let i = 1; i <= api.dur / dt + 2; i++) PH.push(PH[i - 1] + cadence(i * dt) * dt);
  // hard cuts land on footfalls (a foot plants) just after each find has started into the satchel: the next place arrives
  // while the last action is still resolving (the find is carried with her across the jump)
  const foot = t0 => { let best = t0, bd = 9; for (let t = t0 - 0.14; t <= t0 + 0.14; t += 1 / 480) { const f = phase(t) * 2, d = Math.abs(f - Math.round(f)); if (d < bd) { bd = d; best = t; } } return best; };
  C.cut2 = foot(C.grab[0] + 0.24); C.cut3 = foot(C.grab[1] + 0.22);
  C.tc = [C.cut0, C.wipe1, C.cut2, C.cut3, C.wipe4];   // place start times: hub, stone 1, 2, 3, hub again

  PLACES = [
    { id: 'hub', label: 'HUB', sub: 'the camp she sets out from', map: MAP.hub, palette: 'night blue', rest: false },
    { id: 's1', label: 'STONE 1', sub: 'a radio shed · another place', map: MAP.stones[0], palette: 'brown planks', find: 'vacuum tube' },
    { id: 's2', label: 'STONE 2', sub: 'a recording studio · another place', map: MAP.stones[1], palette: 'violet foam', find: 'a record' },
    { id: 's3', label: 'STONE 3', sub: 'a radar lab · another place', map: MAP.stones[2], palette: 'green scope', find: 'a melted chocolate bar' },
    { id: 'hub2', label: 'HUB', sub: 'back again · the finds are kept here', map: MAP.hub, palette: 'night blue', rest: true },
  ].map(p => ({ ...p, provenance: 'drawn in code for this round; no recording, no archive source' }));
  TRANSITIONS = [
    { id: 'T0', type: 'dive-into-map', t0: C.zoom0, t1: C.cut0, from: 'map', to: 'hub', carries: 'attention: the hub dot becomes the hub' },
    { id: 'T1', type: 'gutter-wipe', t0: C.wipe1, t1: C.wipe1 + C.wipeDur, from: 'hub', to: 's1', carries: 'her stride →; the gutter runs ← like the ground' },
    { id: 'T2', type: 'cut-on-footfall', t0: C.cut2, t1: C.cut2, from: 's1', to: 's2', carries: 'stride → and the tube still flying into the satchel' },
    { id: 'T3', type: 'cut-on-footfall', t0: C.cut3, t1: C.cut3, from: 's2', to: 's3', carries: 'stride → and the record still flying into the satchel' },
    { id: 'T4', type: 'gutter-wipe', t0: C.wipe4, t1: C.wipe4 + C.wipeDur, from: 's3', to: 'hub2', carries: 'stride →, decelerating into the rest' },
    { id: 'T5', type: 'insert-cut', t0: C.insert, t1: C.insert, from: 'hub2', to: 'paper', carries: 'attention: the paper in her hands' },
    { id: 'T6', type: 'cut-to-wide', t0: C.cutField, t1: C.cutField, from: 'paper', to: 'field', carries: 'the hub seen from outside, then opened' },
  ];
  SHOTS = [
    { id: 'map', t0: 0, t1: C.cut0, entry: 'still; scribble wanders, no direction', exit: 'push in on the hub', scale: 'plan' },
    { id: 'hub', t0: C.cut0, t1: C.wipe1, entry: 'standing, facing →', exit: '→ walking, cadence ≈1.1/s', scale: 'full figure, 1.1' },
    { id: 's1', t0: C.wipe1, t1: C.cut2, entry: '→', exit: '→ (cadence ≈1.35)', scale: 'full figure, 1.1' },
    { id: 's2', t0: C.cut2, t1: C.cut3, entry: '→', exit: '→ (cadence ≈1.6)', scale: 'full figure, 1.1' },
    { id: 's3', t0: C.cut3, t1: C.wipe4, entry: '→', exit: '→ (cadence ≈1.75)', scale: 'full figure, 1.1' },
    { id: 'hub2', t0: C.wipe4, t1: C.insert, entry: '→ decelerating', exit: 'still: hands at the shelf, the paper', scale: 'full figure, 1.1' },
    { id: 'paper', t0: C.insert, t1: C.cutField, entry: 'finger moves → across photos', exit: 'still on the message', scale: 'insert' },
    { id: 'field', t0: C.cutField, t1: api.dur, entry: 'still wide', exit: 'still wide (release)', scale: 'wide' },
  ];
  GRABS = C.grab.map((tg, i) => ({ i, tg, tIn: tg + 0.34, place: i + 1 }));
  IMPACTS = [];
  for (let k = Math.ceil(phase(C.go) * 2 + 1e-6); k / 2 < phase(C.rest); k++) IMPACTS.push({ type: 'footfall', t: timeOfPhase(k / 2) });
  GRABS.forEach(g => IMPACTS.push({ type: 'grab', t: g.tg }, { type: 'counter', t: g.tIn }));
  C.keep.forEach(t => IMPACTS.push({ type: 'shelf', t: t + 0.2 }));
  // subtitles: one card per spoken sentence, timed by the pauses in her voice (house subtitles stay on)
  const parts = L.text.match(/[^.!?:]+[.!?:]+/g);
  if (parts && parts.length === 5) { L._c = parts.map((x, k) => ({ text: x.trim(), t0: k ? sent[k][0] - (k === 4 ? 0.3 : 0.12) : L.t0, t1: k < 4 ? sent[k + 1][0] - 0.12 : L.t1 })); L._m = 84; }
}

function cadence(t) { return CAD ? keyLin(t, CAD) : 0; }
function keyLin(t, ks) { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; const x = (t - a) / (b - a); return va + (vb - va) * (x * x * (3 - 2 * x)); } return ks[ks.length - 1][1]; }
function phase(t) { const x = Math.max(0, t) * 480, i = Math.floor(x); if (i >= PH.length - 1) return PH[PH.length - 1]; return PH[i] + (PH[i + 1] - PH[i]) * (x - i); }
function timeOfPhase(p) { let lo = 0, hi = PH.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (PH[m] < p) lo = m; else hi = m; } return hi / 480; }
const groundX = t => 4 * STRIDE * FS * phase(t);       // distance the world has slid past her

// ---------------------------------------------------------------- drawing helpers (ink and flat colour)
function poly(ctx, pts, w, col) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.lineWidth = w + 6; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
function shape(ctx, pts, fill, lw = 3.5) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); }
function rrect(ctx, x, y, w, h, r, fill, lw = 3.5) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); } }
function disc(ctx, x, y, r, fill, lw = 3.5) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke(); } }
function halftone(ctx, x, y, w, h, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = ctx.createPattern(HALF, 'repeat'); ctx.fillRect(x, y, w, h); ctx.restore(); }

// ---------------------------------------------------------------- the two figures, drawn from the script
// o: kind ('drifter' | 'planner'), x, y (feet), s, face (1 → / -1 ←), phase, walk (0..1), talk (0..1),
//    armF / armB: {x, y, w} hand target in screen px with weight, hold: (ctx, hx, hy) draws what the front hand holds, gps
function person(ctx, o, api) {
  const D = o.kind === 'drifter', s = o.s, f = o.face || 1, ph = o.phase || 0, w = o.walk || 0;
  const col = D ? { coat: COLD, coatB: '#c98a35', leg: '#4b5a3a', legB: '#37432b', shoe: '#efe2c6', skin: '#e3a77f', hair: '#6e2f1a' }
                : { coat: '#2f4566', coatB: '#24364f', leg: '#2a3b55', legB: '#1f2c40', shoe: '#1b1b1b', skin: '#f0c39c', hair: '#262626' };
  ctx.save(); ctx.translate(o.x, o.y);
  // contact shadow (SCION 45): an ellipse under whatever touches the ground
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, 2, 62 * s, 9 * s, 0, 0, 7); ctx.fill();
  ctx.scale(s * f, s);
  const bob = w * 3.5 * Math.cos(4 * Math.PI * ph), lean = 7 * w;
  const hip = [0, -150 + bob], sh = [6 + lean, -252 + bob], head = [sh[0] + 9 + lean * .3, sh[1] - 40];
  const footAt = k => { const fz = ((ph + k * .5) % 1 + 1) % 1; let fx, fy; if (fz < .5) { fx = STRIDE - 4 * STRIDE * fz; fy = 0; } else { const u = (fz - .5) / .5; fx = -STRIDE + 2 * STRIDE * api.ease.inOut(u); fy = -24 * Math.sin(Math.PI * u); }
    return [api.lerp(k ? -9 : 11, fx, w), api.lerp(0, fy, w)]; };
  const loc = (q) => [(q.x - o.x) / (s * f), (q.y - o.y) / s];
  const handAt = (k, ov) => { const sw = w * 0.52 * -Math.cos(2 * Math.PI * (ph + k * .5)); let h = [sh[0] + 92 * Math.sin(sw) + (k ? -4 : 6), sh[1] + 92 * Math.cos(sw)];
    if (ov && ov.w > 0) { const l = loc(ov); h = [api.lerp(h[0], l[0], ov.w), api.lerp(h[1], l[1], ov.w)]; } return h; };
  const leg = (k, c) => { const ft = footAt(k), an = [ft[0], ft[1] - 10], kn = api.ik(hip[0] + (k ? -4 : 4), hip[1], an[0], an[1], 80, 76, -1);
    poly(ctx, [[hip[0] + (k ? -4 : 4), hip[1]], [kn.ex, kn.ey], [kn.hx, kn.hy]], D ? 21 : 22, c);
    // shoe: comfortable round toe for her, a polished point for him
    const toe = [kn.hx + 30, kn.hy + 9]; ctx.save(); ctx.translate(kn.hx, kn.hy); ctx.rotate(ft[1] < -2 ? -0.18 * Math.sin(Math.PI * ((((ph + k * .5) % 1) - .5) / .5)) : 0);
    if (D) { rrect(ctx, -12, -6, 46, 18, 9, col.shoe, 3); ctx.fillStyle = '#8a6d4a'; ctx.fillRect(-10, 8, 42, 3); } else shape(ctx, [[-10, -6], [26, 0], [36, 9], [-10, 11]], col.shoe, 3);
    ctx.restore(); return toe; };
  const arm = (k, c, ov) => { const h = handAt(k, ov), sx = sh[0] + (k ? -6 : 4), sy = sh[1] + 6, el = api.ik(sx, sy, h[0], h[1], 56, 54, ov && ov.bend ? ov.bend : 1);
    poly(ctx, [[sx, sy], [el.ex, el.ey], [el.hx, el.hy]], D ? 18 : 19, c); disc(ctx, el.hx, el.hy, 9, col.skin, 3); return [el.hx, el.hy]; };
  arm(1, col.coatB, o.armB);
  leg(1, col.legB); leg(0, col.leg);
  // torso
  if (D) { const sway = w * 5 * Math.sin(4 * Math.PI * ph);
    shape(ctx, [[sh[0] - 22, sh[1] + 2], [sh[0] + 20, sh[1] + 2], [hip[0] + 24 + sway, hip[1] + 66], [hip[0] - 30 + sway * .6, hip[1] + 70]], col.coat);
    halftone(ctx, sh[0] - 22, sh[1] + 30, 18, 150, .8);
    poly(ctx, [[sh[0] + 6, sh[1] + 4], [hip[0] - 10, hip[1] + 6]], 5, '#7a5a3a');            // satchel strap
    if (o.satchel !== false) { rrect(ctx, hip[0] - 40, hip[1] - 6, 38, 34, 7, '#b99a6b', 3); ctx.fillStyle = '#8a6d4a'; ctx.fillRect(hip[0] - 40, hip[1] - 6, 38, 10); }
  } else {
    shape(ctx, [[sh[0] - 20, sh[1]], [sh[0] + 20, sh[1]], [hip[0] + 22, hip[1] + 34], [hip[0] - 22, hip[1] + 34]], col.coat);
    shape(ctx, [[sh[0] + 4, sh[1] + 1], [sh[0] + 20, sh[1] + 1], [sh[0] + 14, sh[1] + 44]], '#f2efe8', 2.5);   // shirt
    shape(ctx, [[sh[0] + 13, sh[1] + 4], [sh[0] + 18, sh[1] + 4], [sh[0] + 19, sh[1] + 58], [sh[0] + 14, sh[1] + 66], [sh[0] + 11, sh[1] + 58]], COLP, 2);  // tie
  }
  // head
  rrect(ctx, sh[0] - 1, sh[1] - 16, 16, 22, 4, col.skin, 3);
  disc(ctx, head[0], head[1], 27, col.skin);
  ctx.fillStyle = col.hair; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (D) { ctx.beginPath(); ctx.arc(head[0] - 2, head[1] - 3, 29, Math.PI * 0.62, Math.PI * 1.88); ctx.quadraticCurveTo(head[0] + 4, head[1] - 16, head[0] - 10, head[1] + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    disc(ctx, head[0] - 30, head[1] - 16, 12, col.hair, 3); }
  else { ctx.beginPath(); ctx.arc(head[0] - 1, head[1] - 2, 28.5, Math.PI * 0.85, Math.PI * 1.85); ctx.quadraticCurveTo(head[0] + 8, head[1] - 20, head[0] - 18, head[1] - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  shape(ctx, [[head[0] + 24, head[1] - 4], [head[0] + 33, head[1] + 6], [head[0] + 24, head[1] + 8]], col.skin, 2.5);   // nose
  disc(ctx, head[0] + 14, head[1] - 4, 3, INK, 0);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(head[0] + 8, head[1] - 12 - (D ? 1 : 0)); ctx.lineTo(head[0] + 20, head[1] - (D ? 13 : 11)); ctx.stroke();   // brow
  const tk = o.talk || 0;
  if (tk > 0.06) { ctx.fillStyle = '#4a1a14'; ctx.beginPath(); ctx.ellipse(head[0] + 18, head[1] + 15, 6, 1.5 + 6 * tk, 0, 0, 7); ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(head[0] + 12, head[1] + 15); ctx.lineTo(head[0] + 22, head[1] + 14); ctx.lineWidth = 2.5; ctx.stroke(); }
  // front arm and what it holds
  const hF = arm(0, col.coat, o.armF);
  if (o.hold) o.hold(ctx, hF[0], hF[1]);
  if (o.gps) { ctx.save(); ctx.translate(hF[0] + 4, hF[1] - 14); ctx.rotate(-0.15); rrect(ctx, -12, -20, 26, 40, 4, '#202833', 3); ctx.fillStyle = COLP; ctx.fillRect(-8, -15, 18, 22);
    ctx.fillStyle = '#0b1a26'; ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(-4, -10); ctx.lineTo(-4, 2); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore();
  // hand position back in screen px (for things that must follow it)
  return [o.x + hF[0] * s * f, o.y + hF[1] * s];
}

// ---------------------------------------------------------------- the finds (vacuum tube, record, melted chocolate)
function find(ctx, kind, x, y, sc = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (kind === 'tube') { const g = ctx.createRadialGradient(0, -14, 2, 0, -14, 30); g.addColorStop(0, 'rgba(255,170,80,.9)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-32, -46, 64, 64);
    rrect(ctx, -11, -40, 22, 34, 10, 'rgba(220,235,240,.55)', 3); ctx.strokeStyle = '#ffb25c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(-4, -26); ctx.lineTo(4, -26); ctx.lineTo(4, -10); ctx.stroke();
    rrect(ctx, -12, -8, 24, 10, 2, '#3a3a3a', 3); ctx.fillStyle = '#c9c2b8'; for (const dx of [-7, -2, 3, 8]) ctx.fillRect(dx - 1, 2, 2, 6); }
  else if (kind === 'record') { disc(ctx, 0, -20, 22, '#16161a', 3); ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 1; for (const r of [9, 13, 17]) { ctx.beginPath(); ctx.arc(0, -20, r, 0, 7); ctx.stroke(); } disc(ctx, 0, -20, 7, ORANGE, 2); disc(ctx, 0, -20, 1.6, INK, 0); }
  else if (kind === 'choc') { shape(ctx, [[-22, -16], [20, -18], [22, -4], [-20, -2]], '#6b3a1f', 3); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.5; for (const dx of [-10, 1, 12]) { ctx.beginPath(); ctx.moveTo(dx, -17); ctx.lineTo(dx + 1, -3); ctx.stroke(); }
    shape(ctx, [[2, -3], [12, -4], [10, 6], [7, 11], [5, 5]], '#5a2f17', 2.5); shape(ctx, [[-24, -18], [-10, -19], [-8, -1], [-22, 0]], '#c0392b', 3); }
  ctx.restore();
}

// ---------------------------------------------------------------- places (side view). lx = how far this place has slid by
function place(ctx, id, lx, t, api) {
  const W = api.W;
  if (id === 'hub' || id === 'hub2') {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, '#0c1120'); g.addColorStop(1, '#1d2740'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 40; i++) { const sx = ((i * 197.3 - lx * 0.08) % W + W) % W, sy = (i * 71.7) % 300 + 10; ctx.fillRect(sx, sy, 2, 2); }
    // far hills (parallax .3)
    ctx.fillStyle = '#141a2c'; ctx.beginPath(); ctx.moveTo(0, GROUND); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, GROUND - 110 - 50 * api.noise((x + lx * .3) * .006, 3) - 30 * api.noise((x + lx * .3) * .02, 5)); ctx.lineTo(W, GROUND); ctx.fill();
    ground(ctx, lx, '#221d18', '#2e2720', api);
    const X = p => p - lx;                                 // hub props in hub-world px
    // shelf with three slots
    const sx = X(HUBP.shelf); rrect(ctx, sx - 6, GROUND - 175, 10, 175, 2, '#6b4a2e', 3); rrect(ctx, sx + 176, GROUND - 175, 10, 175, 2, '#6b4a2e', 3); rrect(ctx, sx - 16, GROUND - 182, 212, 16, 3, '#8a6240', 3);
    for (let k = 0; k < 3; k++) { ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(244,241,234,.35)'; ctx.lineWidth = 2; ctx.strokeRect(sx + 10 + k * 62, GROUND - 240, 44, 56); ctx.setLineDash([]); }
    // crate with the folded newspaper on it
    const cx = X(HUBP.crate); rrect(ctx, cx, GROUND - 70, 92, 70, 3, '#7a5534', 3); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, GROUND - 35); ctx.lineTo(cx + 92, GROUND - 35); ctx.stroke(); halftone(ctx, cx + 2, GROUND - 68, 88, 66, .7);
    // lantern on a post
    const lxp = X(HUBP.lantern), flick = 0.9 + 0.1 * api.noise(t * 6, 2);
    const lg = ctx.createRadialGradient(lxp, GROUND - 250, 6, lxp, GROUND - 250, 240); lg.addColorStop(0, `rgba(255,190,110,${.5 * flick})`); lg.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = lg; ctx.fillRect(lxp - 260, GROUND - 500, 520, 520);
    rrect(ctx, lxp - 5, GROUND - 230, 10, 230, 2, '#4a3524', 3); rrect(ctx, lxp - 16, GROUND - 285, 32, 44, 5, `rgba(255,205,120,${flick})`, 3); rrect(ctx, lxp - 20, GROUND - 292, 40, 9, 3, '#3a2a1c', 3);
    // the hub's signpost: arms pointing many ways, none says SUCCESS
    const px = X(HUBP.post); rrect(ctx, px - 4, GROUND - 200, 8, 200, 2, '#5a4030', 3);
    [[-0.25, 1], [0.3, -1], [0.05, 1], [-0.4, -1]].forEach(([a, d], i) => { ctx.save(); ctx.translate(px, GROUND - 190 + i * 22); ctx.rotate(a); shape(ctx, [[0, -8], [d * 58, -8], [d * 70, 0], [d * 58, 8], [0, 8]], '#9a7a52', 2.5); ctx.restore(); });
    return;
  }
  if (id === 's1') {                                       // radio shed: brown planks, a bench, a cathedral radio
    ctx.fillStyle = '#4e3220'; ctx.fillRect(0, 0, W, GROUND); const pl = 52, o = lx * .8;
    for (let x = -(o % pl) - pl; x < W + pl; x += pl) { const i = Math.floor((x + o) / pl); ctx.fillStyle = i % 2 ? '#5d3d27' : '#563824'; ctx.fillRect(x, 0, pl - 3, GROUND); ctx.fillStyle = '#2a1a10'; ctx.fillRect(x + pl - 3, 0, 3, GROUND); disc(ctx, x + 10, 40 + (i * 37) % 300, 2, '#2a1a10', 0); }
    halftone(ctx, 0, 0, W, GROUND, .5);
    const wx = 300 - lx * .8; rrect(ctx, ((wx % 1400) + 1400) % 1400 - 100, 70, 170, 130, 4, '#1b2a3a', 4);   // a window on the dark
    ground(ctx, lx, '#3a2a1c', '#4a3626', api);
    bench(ctx, PLX.s1.bench - lx, 520, '#7a5534');
    const rx = PLX.s1.radio - lx; ctx.save(); ctx.translate(rx, GROUND - 150);       // cathedral radio
    shape(ctx, [[-60, 0], [-60, -110], [-40, -150], [40, -150], [60, -110], [60, 0]], '#8a5a30'); rrect(ctx, -40, -120, 80, 70, 30, '#3b2818', 3);
    ctx.strokeStyle = '#c9a070'; ctx.lineWidth = 2; for (let k = -30; k <= 30; k += 10) { ctx.beginPath(); ctx.moveTo(k, -115); ctx.lineTo(k, -55); ctx.stroke(); }
    disc(ctx, 0, -28, 14, '#ffd8a0', 3); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(8 * Math.cos(t * 2), -28 + 8 * Math.sin(t * 2)); ctx.stroke(); ctx.restore();
    return;
  }
  if (id === 's2') {                                       // recording studio: violet foam, ON AIR, a microphone
    ctx.fillStyle = '#2d1d42'; ctx.fillRect(0, 0, W, GROUND); const q = 64, o = lx * .8;
    for (let x = -(o % q) - q; x < W + q; x += q) for (let y = 30; y < GROUND - 40; y += q) { const i = Math.floor((x + o) / q) + y / q; ctx.fillStyle = i % 2 ? '#3d2858' : '#35224d'; ctx.fillRect(x + 3, y + 3, q - 6, q - 6);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + q - 3, y + q - 3); ctx.moveTo(x + q - 3, y + 3); ctx.lineTo(x + 3, y + q - 3); ctx.stroke(); }
    const ax = PLX.s2.air - lx * .8; rrect(ctx, ax, 60, 150, 54, 6, '#5a0d0d', 4); api.text(ctx, 'ON AIR', ax + 75, 98, { size: 28, weight: 700, font: 'Inter', color: '#ff5a4a', align: 'center' });
    ground(ctx, lx, '#1c1424', '#2a1e36', api);
    const mx = PLX.s2.mic - lx; poly(ctx, [[mx, GROUND], [mx, GROUND - 250]], 6, '#9a9aa6'); poly(ctx, [[mx - 40, GROUND], [mx + 40, GROUND]], 6, '#9a9aa6');
    rrect(ctx, mx - 20, GROUND - 318, 40, 70, 18, '#c8c8d0', 3.5); ctx.strokeStyle = '#6a6a78'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(mx - 16, GROUND - 304 + k * 10); ctx.lineTo(mx + 16, GROUND - 304 + k * 10); ctx.stroke(); }
    bench(ctx, PLX.s2.bench - lx, 470, '#4a3a5e');
    return;
  }
  if (id === 's3') {                                       // radar lab: green wall, a sweeping scope, a dish chart
    ctx.fillStyle = '#123232'; ctx.fillRect(0, 0, W, GROUND); const o = lx * .8, pw = 220;
    for (let x = -(o % pw) - pw; x < W + pw; x += pw) { ctx.fillStyle = '#0d2626'; ctx.fillRect(x, 0, 6, GROUND); ctx.fillRect(x, 300, pw, 5); }
    halftone(ctx, 0, 0, W, GROUND, .45);
    const dx = PLX.s3.chart - lx * .8; rrect(ctx, dx, 70, 190, 150, 4, '#d8e4d8', 4); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dx + 95, 190, 70, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(dx + 95, 190); ctx.lineTo(dx + 95, 120); ctx.stroke(); disc(ctx, dx + 95, 120, 6, ORANGE, 2);
    ground(ctx, lx, '#0f1c1c', '#1a2a2a', api);
    const sx = PLX.s3.scope - lx; rrect(ctx, sx - 80, GROUND - 330, 160, 170, 10, '#3a4a48', 4); disc(ctx, sx, GROUND - 245, 62, '#06210f', 3.5);
    ctx.save(); ctx.beginPath(); ctx.arc(sx, GROUND - 245, 60, 0, 7); ctx.clip(); const a = t * 3.2;
    for (let k = 0; k < 14; k++) { ctx.strokeStyle = `rgba(80,255,140,${.6 * (1 - k / 14)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, GROUND - 245); ctx.lineTo(sx + 62 * Math.cos(a - k * .06), GROUND - 245 + 62 * Math.sin(a - k * .06)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(80,255,140,.35)'; ctx.lineWidth = 1.5; for (const r of [20, 40]) { ctx.beginPath(); ctx.arc(sx, GROUND - 245, r, 0, 7); ctx.stroke(); } ctx.restore();
    rrect(ctx, sx - 70, GROUND - 160, 140, 160, 4, '#2d3a38', 4);
    bench(ctx, PLX.s3.bench - lx, 470, '#3a4a40');
  }
}
function bench(ctx, x, w, colr) { rrect(ctx, x, GROUND - 160, w, 16, 3, colr, 3.5); for (const dx of [16, w - 28]) rrect(ctx, x + dx, GROUND - 146, 12, 146, 2, colr, 3); halftone(ctx, x, GROUND - 144, w, 144, .25); }
function ground(ctx, lx, a, b, api) { ctx.fillStyle = a; ctx.fillRect(0, GROUND, api.W, api.H - GROUND); ctx.fillStyle = b; ctx.fillRect(0, GROUND, api.W, 6);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let x = -((lx * 1.15) % 90) - 90; x < api.W + 90; x += 90) ctx.fillRect(x, GROUND + 22, 46, 5); ctx.fillStyle = INK; ctx.fillRect(0, GROUND, api.W, 3); }

// hub props in hub-world px; place props in place px (x where they sit when the place has slid by 0)
let HUBP, PLX;
function layout(api) {
  if (HUBP) return;
  const stopX = groundX(C.rest) - groundX(C.wipe4);      // how far hub 2 slides while she decelerates
  // hub 2 world == hub 1 world shifted by `off`; the shelf ends in front of her when she stops
  const shelf2 = XF + 70 + stopX, off = shelf2 - 150;
  HUBP = { shelf: 150, crate: 380, lantern: 330, post: 40, off };
  PLX = {};
  ['s1', 's2', 's3'].forEach((id, i) => {
    const tc = C.tc[i + 1], g = GRABS[i], slid = groundX(g.tg) - groundX(tc), objX = XF + 62 * FS + slid;   // the find reaches her hand at tg
    PLX[id] = { obj: objX, bench: objX - 170 };
  });
  PLX.s1.radio = PLX.s1.obj + 200; PLX.s2.mic = PLX.s2.obj - 280; PLX.s2.air = PLX.s2.obj - 40; PLX.s3.scope = PLX.s3.obj + 250; PLX.s3.chart = PLX.s3.obj - 420;
}

// ---------------------------------------------------------------- maps
function mapPt(p, cx, cy, k) { return [cx + p[0] * k, cy + p[1] * k]; }
function drawMap(ctx, t, api, o) {           // o: cx, cy, k, frame [x,y,w,h], scrib (0..1), petals [0..1]x3, stonesLit [bool], small
  const { cx, cy, k } = o, small = o.small;
  if (o.frame) { const [x, y, w, h] = o.frame; rrect(ctx, x, y, w, h, small ? 6 : 10, 'rgba(18,18,24,.94)', small ? 2.5 : 4);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip(); ctx.strokeStyle = 'rgba(244,241,234,.06)'; ctx.lineWidth = 1; const gs = small ? 20 : 40;
    for (let gx = x; gx < x + w; gx += gs) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); } for (let gy = y; gy < y + h; gy += gs) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); } ctx.restore(); }
  // the Planner's ruled line to SUCCESS
  const S = mapPt(MAP.start, cx, cy, k), G = mapPt(MAP.success, cx, cy, k);
  ctx.save(); ctx.globalAlpha *= o.plannerA ?? 1; ctx.setLineDash(small ? [4, 4] : [12, 9]); ctx.strokeStyle = COLP; ctx.lineWidth = small ? 1.5 : 4; ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(G[0], G[1]); ctx.stroke(); ctx.setLineDash([]);
  poly(ctx, [[G[0], G[1]], [G[0], G[1] - (small ? 18 : 48)]], small ? 1.5 : 4, '#ddd'); shape(ctx, [[G[0], G[1] - (small ? 18 : 48)], [G[0] + (small ? 14 : 38), G[1] - (small ? 13 : 36)], [G[0], G[1] - (small ? 8 : 24)]], COLP, small ? 1.5 : 3);
  if (!small) { api.text(ctx, 'SUCCESS', G[0], G[1] + 30, { size: 18, font: 'JetBrains Mono', weight: 700, color: COLP, align: 'center' }); disc(ctx, S[0], S[1], 8, COLP, 3); api.text(ctx, 'START', S[0], S[1] + 30, { size: 16, font: 'JetBrains Mono', color: COLP, align: 'center' }); }
  ctx.restore();
  // aimless scribble
  if (o.scrib > 0) { const n = Math.floor(o.scrib * SCRIB.length); ctx.save(); ctx.strokeStyle = 'rgba(214,210,200,.85)'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i < n; i++) { const p = mapPt(SCRIB[i], cx, cy, k); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
    if (n > 1) { const p = mapPt(SCRIB[n - 1], cx, cy, k); disc(ctx, p[0], p[1], 5, '#ddd', 2); } ctx.restore(); }
  // her loops: hub → stone → hub. o.petals[i] = how much of loop i is drawn; o.dotted = drawn as a jump (not walked)
  for (let i = 0; i < 3; i++) { const pr = o.petals ? o.petals[i] : 0; if (pr <= 0) continue; const pts = PETAL[i], n = Math.max(2, Math.floor(pr * (pts.length - 1)) + 1);
    ctx.save(); if (o.dotted) ctx.setLineDash(small ? [2, 4] : [3, 8]); ctx.strokeStyle = COLD; ctx.lineWidth = small ? 2 : 4.5; ctx.lineCap = 'round'; ctx.beginPath();
    for (let j = 0; j < n; j++) { const p = mapPt(pts[j], cx, cy, k); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore(); }
  // stones and the hub
  MAP.stones.forEach((p, i) => { const q = mapPt(p, cx, cy, k), lit = o.lit ? o.lit[i] : 0, show = o.stonesA ?? 1; if (show <= 0) return;
    ctx.save(); ctx.globalAlpha *= show; disc(ctx, q[0], q[1], small ? 5 : 13, lit ? COLD : 'rgba(30,30,36,1)', small ? 2 : 3.5);
    if (!lit) { ctx.strokeStyle = COLD; ctx.lineWidth = small ? 1.5 : 3; ctx.beginPath(); ctx.arc(q[0], q[1], small ? 5 : 13, 0, 7); ctx.stroke(); }
    if (!small && o.labels) api.text(ctx, String(i + 1), q[0], q[1] + 6, { size: 15, font: 'JetBrains Mono', weight: 700, color: lit ? INK : COLD, align: 'center' }); ctx.restore(); });
  const H = mapPt(MAP.hub, cx, cy, k), hubA = o.hubA ?? 1;
  if (hubA > 0) { ctx.save(); ctx.globalAlpha *= hubA; const gl = ctx.createRadialGradient(H[0], H[1], 2, H[0], H[1], small ? 18 : 50); gl.addColorStop(0, 'rgba(255,190,110,.7)'); gl.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = gl; ctx.fillRect(H[0] - 60, H[1] - 60, 120, 120);
    rrect(ctx, H[0] - (small ? 5 : 13), H[1] - (small ? 5 : 13), small ? 10 : 26, small ? 10 : 26, 3, ORANGE, small ? 2 : 3.5); if (!small) api.text(ctx, 'HUB', H[0], H[1] - 24, { size: 17, font: 'JetBrains Mono', weight: 700, color: ORANGE, align: 'center' }); ctx.restore(); }
}

// ---------------------------------------------------------------- HUD: place label, finds counter, inset map
function hud(ctx, t, api, placeIdx, tPlace) {
  const P = PLACES[placeIdx], a = api.span(t, tPlace, tPlace + 0.18, api.ease.out);
  ctx.save(); ctx.translate(-30 * (1 - a), 0); ctx.globalAlpha = a;
  rrect(ctx, 22, 22, 26 + 12 * P.label.length, 34, 4, ORANGE, 0); api.text(ctx, P.label, 35, 46, { size: 18, font: 'JetBrains Mono', weight: 700, color: '#111' });
  api.text(ctx, P.sub, 22, 80, { size: 16, font: 'JetBrains Mono', color: PAPER, stroke: 'rgba(0,0,0,.7)', strokeW: 4 }); ctx.restore();
  // finds counter: kept and counted
  const got = GRABS.filter(g => t >= g.tIn).length;
  ctx.save(); rrect(ctx, 22, 96, 210, 58, 6, 'rgba(10,10,12,.78)', 0); api.text(ctx, 'FINDS', 36, 131, { size: 15, font: 'JetBrains Mono', weight: 700, color: DIM });
  const last = got ? GRABS[got - 1].tIn : -9, pop = 1 + 0.35 * Math.exp(-(t - last) * 9) * (t >= last ? 1 : 0);
  ctx.save(); ctx.translate(108, 126); ctx.scale(pop, pop); api.text(ctx, String(got), 0, 12, { size: 34, font: 'JetBrains Mono', weight: 700, color: COLD, align: 'center' }); ctx.restore();
  for (let i = 0; i < got; i++) find(ctx, FINDS[i], 150 + i * 28, 146, 0.48);
  ctx.restore();
  // inset map: hub, stones, every jump drawn dotted (a leap, not a walk)
  const fx = 1020, fy = 20, fw = 238, fh = 150, k = 52, cx = fx + fw / 2 - 6, cy = fy + fh / 2 + 6;
  const pet = [0, 1, 2].map(i => { const tin = C.tc[i + 1], out = api.span(t, tin, tin + 0.35) * 0.5; const back = i === 2 ? api.span(t, C.wipe4, C.wipe4 + 0.35) * 0.5 : (t >= C.tc[i + 2] ? 0.5 : 0); return out + back; });
  // between stones she jumps stone→stone; we draw the loop's return half only for the last one (the real return), the others stay open
  drawMap(ctx, t, api, { cx, cy, k, frame: [fx, fy, fw, fh], small: true, petals: pet, dotted: true, lit: [0, 1, 2].map(i => t >= GRABS[i].tIn ? 1 : 0), plannerA: .6 });
  const where = placeIdx === 0 || placeIdx === 4 ? MAP.hub : MAP.stones[placeIdx - 1], wq = mapPt(where, cx, cy, k), pr = 7 + 3 * Math.sin(t * 9);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(wq[0], wq[1], pr, 0, 7); ctx.stroke();
  api.text(ctx, '··· jump, not walked', fx + 8, fy + fh + 18, { size: 12, font: 'JetBrains Mono', color: DIM });
}

// ---------------------------------------------------------------- the journey (B, C)
function journey(ctx, t, api) {
  layout(api);
  const tc = C.tc, idx = t < tc[1] ? 0 : t < tc[2] ? 1 : t < tc[3] ? 2 : t < tc[4] ? 3 : 4;
  const lxOf = i => i === 0 ? groundX(t) - groundX(tc[0]) : i === 4 ? groundX(t) - groundX(tc[4]) + HUBP.off - (XF + 70 - 150) - (HUBP.off - (XF + 70 - 150)) + (HUBP.shelf2Fix || 0) : groundX(t) - groundX(tc[i]);
  const ids = ['hub', 's1', 's2', 's3', 'hub2'];
  const lx2 = i => i === 4 ? groundX(t) - groundX(tc[4]) - (HUBP.off) : lxOf(i);   // hub 2 is hub 1's world, entered from its left
  // gutter wipe: during T1 and T4, the next place is revealed right of a moving gutter
  const wipeAt = (tw) => t >= tw && t < tw + C.wipeDur ? api.W * (1 - api.ease.inOut((t - tw) / C.wipeDur)) : null;
  let gx = null, prev = null;
  if ((gx = wipeAt(C.wipe1)) !== null) prev = 0; else if ((gx = wipeAt(C.wipe4)) !== null) prev = 3;
  if (prev !== null) { place(ctx, ids[prev], lx2(prev), t, api); ctx.save(); ctx.beginPath(); ctx.rect(gx, 0, api.W, api.H); ctx.clip(); place(ctx, ids[idx], lx2(idx), t, api); ctx.restore(); }
  else place(ctx, ids[idx], lx2(idx), t, api);
  // the finds waiting on their benches (before the grab)
  GRABS.forEach((g, i) => { if (idx !== i + 1 && !(prev === i + 1)) return; if (t >= g.tg) return; find(ctx, FINDS[i], PLX[ids[i + 1]].obj - lx2(i + 1), GROUND - 160, 1.25, t); });
  // footfall dust (impact cues)
  for (const im of IMPACTS) if (im.type === 'footfall' && t >= im.t && t < im.t + 0.35) { const u = (t - im.t) / 0.35, fx = XF + STRIDE * FS * 1.0; ctx.fillStyle = `rgba(200,190,170,${.35 * (1 - u)})`; for (let k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.arc(fx + k * (10 + 26 * u), GROUND - 4 - 8 * u, 5 + 6 * u, 0, 7); ctx.fill(); } }
  // her
  const walk = api.clamp(cadence(t) / 0.5), ph = phase(t);
  let armF = null, hold = null, armB = null;
  GRABS.forEach((g, i) => {
    const reach = api.pulse(t, g.tg - 0.34, g.tg + 0.06, 0.28);
    if (reach > 0) { const ox = PLX[ids[i + 1]].obj - lx2(i + 1); armF = { x: Math.min(ox, XF + 140), y: GROUND - 180, w: reach }; }
  });
  // at the hub: three finds onto the shelf, then the paper
  const shelfX = HUBP.shelf - lx2(4);
  if (idx === 4) {
    C.keep.forEach((tk, i) => { const r = api.pulse(t, tk - 0.05, tk + 0.25, 0.12); if (r > 0) armF = { x: shelfX + 32 + i * 62, y: GROUND - 200, w: r }; });
    const cr = HUBP.crate - lx2(4) + 40, pu = api.pulse(t, C.paper0 - 0.2, C.paper0 + 0.12, 0.18);
    if (pu > 0) armF = { x: cr, y: GROUND - 80, w: pu };
    if (t >= C.paper0) { const up = api.span(t, C.paper0, C.paper1, api.ease.inOut); armF = { x: api.lerp(cr, XF + 120, up), y: api.lerp(GROUND - 80, GROUND - 260, up), w: 1, bend: 1 };
      armB = { x: XF + 110, y: GROUND - 250, w: up };
      hold = (c, hx, hy) => { c.save(); c.translate(hx, hy); c.rotate(-0.1 + 0.1 * up); rrect(c, -8, -70 * (0.4 + 0.6 * up), 16 + 30 * up, 120 * (0.4 + 0.6 * up), 2, '#e9e3d4', 3); c.restore(); }; }
  }
  // the find travels hand → satchel, carried across the cut
  const hand = person(ctx, { kind: 'drifter', x: XF, y: GROUND, s: FS, face: 1, phase: ph, walk, talk: api.env('THE DRIFTER', t), armF, armB, hold }, api);
  GRABS.forEach((g, i) => { if (t < g.tg || t >= g.tIn) return; const u = api.ease.inOut((t - g.tg) / (g.tIn - g.tg)), sx = XF - 22 * FS, sy = GROUND - 150 * FS;
    find(ctx, FINDS[i], api.lerp(hand[0], sx, u), api.lerp(hand[1], sy, u) - 60 * Math.sin(Math.PI * u), 1.25 - 0.6 * u); });
  // kept on the shelf, with a counted tag
  if (idx === 4) C.keep.forEach((tk, i) => { if (t < tk) return; const u = api.span(t, tk, tk + 0.2, api.ease.out), x = api.lerp(XF - 20, shelfX + 32 + i * 62, u), y = api.lerp(GROUND - 165, GROUND - 186, u) - 50 * Math.sin(Math.PI * u);
    find(ctx, FINDS[i], x, y, api.lerp(0.7, 1.1, u)); if (u >= 1) { rrect(ctx, shelfX + 20 + i * 62, GROUND - 160, 24, 22, 3, PAPER, 2); api.text(ctx, String(i + 1), shelfX + 32 + i * 62, GROUND - 143, { size: 15, font: 'JetBrains Mono', weight: 700, color: INK, align: 'center' }); } });
  // gutter (the honest seam) drawn over everything but her? no: she crosses in front of it — draw the gutter first, then redraw her
  if (prev !== null) { ctx.fillStyle = INK; ctx.fillRect(gx - 9, 0, 18, api.H); ctx.fillStyle = PAPER; ctx.fillRect(gx - 9, 0, 3, api.H); ctx.fillRect(gx + 6, 0, 3, api.H);
    person(ctx, { kind: 'drifter', x: XF, y: GROUND, s: FS, face: 1, phase: ph, walk, talk: api.env('THE DRIFTER', t), armF, armB, hold }, api); }
  api.vignette(ctx, .45);
  hud(ctx, t, api, idx, idx === 0 ? tc[0] : tc[idx]);
}

// ---------------------------------------------------------------- the newspaper insert (D)
const PHOTOS = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) PHOTOS.push([95 + c * 118, 150 + r * 112]);
function paper(ctx, t, api) {
  const t0 = C.insert, push = api.span(t, C.seeMsg + 0.3, C.stopEnd, api.ease.inOut);
  const g = ctx.createLinearGradient(0, 0, 0, api.H); g.addColorStop(0, '#1d2740'); g.addColorStop(1, '#0c1120'); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, api.H);
  // camera: settles on the message box after "the message"
  const z = api.lerp(1, 1.32, push), fx = api.lerp(640, 812, push), fy = api.lerp(300, 300, push);
  ctx.save(); ctx.translate(640, 300); ctx.scale(z, z); ctx.translate(-fx, -fy);
  ctx.save(); ctx.translate(220, 22 + 8 * (1 - api.span(t, t0, t0 + .3, api.ease.out))); ctx.rotate(-0.018);
  const PW = 840, PHh = 540; rrect(ctx, 0, 0, PW, PHh, 3, '#ece6d6', 4); halftone(ctx, 0, 0, PW, PHh, .25);
  api.text(ctx, 'THE DAILY SEARCH SPACE', PW / 2, 62, { size: 40, font: 'Merriweather', weight: 700, color: '#1a1a1a', align: 'center' });
  ctx.fillStyle = '#1a1a1a'; ctx.fillRect(24, 78, PW - 48, 3); ctx.fillRect(24, 86, PW - 48, 1.5);
  // photographs
  PHOTOS.forEach(([x, y], i) => { rrect(ctx, x - 50, y - 40, 100, 80, 0, '#bdb6a6', 2.5); ctx.fillStyle = '#7d776b'; ctx.beginPath();
    if (i % 3 === 0) { ctx.moveTo(x - 46, y + 36); ctx.lineTo(x - 10, y - 10); ctx.lineTo(x + 10, y + 10); ctx.lineTo(x + 26, y - 4); ctx.lineTo(x + 46, y + 36); }
    else if (i % 3 === 1) { ctx.arc(x, y - 8, 16, 0, 7); ctx.moveTo(x - 30, y + 36); ctx.quadraticCurveTo(x, y + 4, x + 30, y + 36); }
    else { ctx.rect(x - 30, y - 18, 22, 50); ctx.rect(x - 2, y - 30, 26, 62); }
    ctx.fill(); halftone(ctx, x - 50, y - 40, 100, 80, .6);
    for (let l = 0; l < 2; l++) { ctx.fillStyle = 'rgba(40,40,40,.35)'; ctx.fillRect(x - 50, y + 46 + l * 7, 100 - l * 30, 3); } });
  // the message, printed half a page high, in plain sight
  const lit = api.span(t, C.seeMsg, C.message, api.ease.out), stop = api.span(t, C.stop, C.stop + 0.3, api.ease.out);
  const mx = 445, my = 108, mw = 370, mh = 400;
  rrect(ctx, mx, my, mw, mh, 2, lit > 0 ? `rgba(255,${235 - 40 * lit},${200 - 120 * lit},${0.15 + 0.5 * lit})` : 'rgba(0,0,0,0)', 2.5);
  const ink = `rgba(${Math.round(110 - 90 * lit)},${Math.round(106 - 90 * lit)},${Math.round(98 - 85 * lit)},1)`;
  api.text(ctx, 'STOP', mx + mw / 2, my + 112, { size: 92, font: 'Inter', weight: 700, color: stop > 0 ? ORANGE : ink, align: 'center' });
  api.text(ctx, 'COUNTING.', mx + mw / 2, my + 196, { size: 64, font: 'Inter', weight: 700, color: stop > 0 ? ORANGE : ink, align: 'center' });
  api.text(ctx, 'There are 43 photographs in this newspaper.', mx + mw / 2, my + 262, { size: 26, font: 'Merriweather', color: ink, align: 'center', maxW: mw - 40, lh: 1.35 });
  for (let l = 0; l < 3; l++) { ctx.fillStyle = 'rgba(40,40,40,.25)'; ctx.fillRect(mx + 30, my + 345 + l * 12, mw - 60 - l * 40, 4); }
  // her counting: a number at each photo as her finger reaches it
  const n = PHOTOS.length, tc0 = C.count0, tc1 = C.count1, step = (tc1 - tc0) / n;
  const reached = t < tc0 ? 0 : Math.min(n, Math.floor((t - tc0) / step) + 1);
  const fade = 1 - api.span(t, C.stop, C.stop + 0.35);
  for (let i = 0; i < reached; i++) { const [x, y] = PHOTOS[i]; ctx.save(); ctx.globalAlpha = fade; ctx.translate(x + 30, y - 22); ctx.rotate(-0.15); api.text(ctx, String(i + 1), 0, 0, { size: 34, font: 'Inter', weight: 700, color: '#d0322a', align: 'center', stroke: '#ece6d6', strokeW: 4 }); ctx.restore(); }
  // finger path: from photo to photo, then a stall, then onto the message, then lifted off on "Stop counting"
  let tip;
  if (t < tc0) tip = [PHOTOS[0][0] - 60, PHOTOS[0][1] + 80 - 40 * api.span(t, t0, tc0, api.ease.out)];
  else if (t < tc1) { const j = Math.min(n - 1, Math.floor((t - tc0) / step)), u = api.ease.inOut(api.clamp(((t - tc0) - j * step) / (step * 0.6))); const a = PHOTOS[Math.max(0, j - 1)], b = PHOTOS[j]; tip = j === 0 ? [api.lerp(PHOTOS[0][0] - 60, b[0], u), api.lerp(PHOTOS[0][1] + 40, b[1], u)] : [api.lerp(a[0], b[0], u), api.lerp(a[1], b[1], u)]; }
  else { const last = PHOTOS[n - 1], target = [mx + 70, my + 180], u = api.span(t, C.seeMsg + 0.15, C.message, api.ease.inOut); tip = [api.lerp(last[0] + 8 * api.noise(t * 3, 9), target[0], u), api.lerp(last[1], target[1], u)]; }
  const lift = api.span(t, C.stop + 0.05, C.stop + 0.6, api.ease.inOut); tip = [tip[0] + 140 * lift, tip[1] + 520 * lift];
  ctx.restore();
  // hand (paper coordinates → same transform), sleeve in her colour, coming from below right
  ctx.save(); ctx.translate(220, 22); ctx.rotate(-0.018);
  const [hx, hy] = tip; ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.5);
  rrect(ctx, -10, 40, 70, 200, 14, COLD, 4); rrect(ctx, -22, 8, 56, 52, 18, '#e3a77f', 3.5); rrect(ctx, -8, -34, 16, 52, 8, '#e3a77f', 3.5); ctx.restore();
  ctx.restore();
  ctx.restore();
  // counter: the count she is keeping
  const cnt = reached;
  if (cnt > 0) { const a = 1 - api.span(t, C.stop, C.stop + 0.4); ctx.save(); ctx.globalAlpha = a; ctx.translate(0, 30 * (1 - a)); rrect(ctx, 22, 22, 230, 58, 6, 'rgba(10,10,12,.82)', 0);
    api.text(ctx, 'COUNTING', 36, 58, { size: 15, font: 'JetBrains Mono', weight: 700, color: DIM }); api.text(ctx, String(cnt).padStart(2, '0'), 200, 64, { size: 34, font: 'JetBrains Mono', weight: 700, color: '#ff5a4a', align: 'center' }); ctx.restore(); }
  rrect(ctx, 1060, 22, 196, 34, 4, ORANGE, 0); api.text(ctx, 'HUB · the paper', 1076, 46, { size: 16, font: 'JetBrains Mono', weight: 700, color: '#111' });
  api.vignette(ctx, .4);
}

// ---------------------------------------------------------------- the open field (E)
const HOR = 300, F = 700;
function proj(u, v) { const X = u * 2.2, Z = 5.5 - v * 3.5; return Z <= 0.6 ? null : [640 + F * X / Z, HOR + F * 1 / Z, Z]; }
function field(ctx, t, api) {
  const open = api.span(t, C.open, C.open + 0.85, api.ease.inOut), dawn = api.span(t, C.open, C.still, api.ease.out);
  const g = ctx.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, '#0b0f1c'); g.addColorStop(1, `rgb(${Math.round(40 + 60 * dawn)},${Math.round(44 + 36 * dawn)},${Math.round(70 + 10 * dawn)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, HOR);
  const gg = ctx.createLinearGradient(0, HOR, 0, api.H); gg.addColorStop(0, '#1a1c24'); gg.addColorStop(1, '#0d0d10'); ctx.fillStyle = gg; ctx.fillRect(0, HOR, api.W, api.H - HOR);
  ctx.fillStyle = `rgba(255,170,110,${.25 + .35 * dawn})`; ctx.fillRect(0, HOR - 2, api.W, 3);
  // ground grid (the map, laid down)
  ctx.strokeStyle = 'rgba(244,241,234,.07)'; ctx.lineWidth = 1;
  for (let u = -6; u <= 6; u += 0.5) { const a = proj(u, -6), b = proj(u, 1.4); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  for (let v = -6; v <= 1.4; v += 0.5) { const a = proj(-6, v), b = proj(6, v); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  // the Planner's line, far off and faint
  ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = COLP; ctx.globalAlpha = .45; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const u = api.lerp(MAP.start[0], MAP.success[0], i / 20), v = api.lerp(MAP.start[1], MAP.success[1], i / 20), p = proj(u, v); if (p) i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); ctx.restore();
  const G = proj(...MAP.success); ctx.save(); ctx.globalAlpha = .6; poly(ctx, [[G[0], G[1]], [G[0], G[1] - 30]], 2, '#ddd'); shape(ctx, [[G[0], G[1] - 30], [G[0] + 22, G[1] - 23], [G[0], G[1] - 16]], COLP, 2); ctx.restore();
  // the map's frame: present at the cut, dissolves outward on "open"
  if (open < 1) { const sc = 1 + 1.6 * open; ctx.save(); ctx.globalAlpha = 1 - open; ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.setLineDash([16, 8]); ctx.beginPath();
    [[-1.35, -1.15], [1.45, -1.15], [1.45, 1.1], [-1.35, 1.1], [-1.35, -1.15]].forEach(([u, v], i) => { const p = proj(u * sc, v * sc - (sc - 1) * 0.6); if (p) i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.restore(); }
  // unvisited stones fade in near-to-far: the field opens
  FIELD.forEach((s, i) => { const a = api.clamp(open * 1.4 - (i / FIELD.length) * 0.9); if (a <= 0) return; const p = proj(s.u, s.v); if (!p || p[1] > 575) return;
    const r = Math.max(1.5, 26 / p[2]); ctx.save(); ctx.globalAlpha = a * (0.45 + 0.3 * s.k); disc(ctx, p[0], p[1], r, '#2a2a30', 0); ctx.strokeStyle = COLD; ctx.lineWidth = Math.max(1, r / 4); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.stroke(); ctx.restore(); });
  // her three loops, kept, and the hub
  PETAL.forEach((pts, i) => { ctx.save(); ctx.strokeStyle = COLD; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach((q, j) => { const p = proj(q[0], q[1]); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.restore(); });
  MAP.stones.forEach((q, i) => { const p = proj(q[0], q[1]); disc(ctx, p[0], p[1], 12, COLD, 3); find(ctx, FINDS[i], p[0], p[1] - 16, 0.8); });
  const H = proj(0, 0), lg = ctx.createRadialGradient(H[0], H[1] - 60, 4, H[0], H[1] - 60, 160); lg.addColorStop(0, 'rgba(255,190,110,.55)'); lg.addColorStop(1, 'rgba(255,160,80,0)'); ctx.fillStyle = lg; ctx.fillRect(H[0] - 180, H[1] - 230, 360, 360);
  rrect(ctx, H[0] + 40, H[1] - 90, 5, 90, 1, '#4a3524', 2); rrect(ctx, H[0] + 34, H[1] - 112, 17, 22, 3, 'rgba(255,205,120,1)', 2.5);
  person(ctx, { kind: 'drifter', x: H[0] - 6, y: H[1], s: 0.36, face: 1, phase: 0, walk: 0, talk: 0, satchel: true }, api);
  api.text(ctx, 'HUB', H[0], H[1] + 30, { size: 15, font: 'JetBrains Mono', weight: 700, color: ORANGE, align: 'center' });
  // the finds counter (the mechanical count) falls away as the field opens
  const fall = api.span(t, C.cutField + 0.1, C.open + 0.5, api.ease.in);
  if (fall < 1) { ctx.save(); ctx.globalAlpha = 1 - fall; ctx.translate(0, 160 * fall); rrect(ctx, 22, 96, 210, 58, 6, 'rgba(10,10,12,.78)', 0); api.text(ctx, 'FINDS', 36, 131, { size: 15, font: 'JetBrains Mono', weight: 700, color: DIM });
    api.text(ctx, '3', 108, 138, { size: 34, font: 'JetBrains Mono', weight: 700, color: COLD, align: 'center' }); for (let i = 0; i < 3; i++) find(ctx, FINDS[i], 150 + i * 28, 146, 0.48); ctx.restore(); }
  api.vignette(ctx, .5);
}

// ---------------------------------------------------------------- the opening map (A)
function opening(ctx, t, api) {
  const g = ctx.createLinearGradient(0, 0, 0, api.H); g.addColorStop(0, '#101018'); g.addColorStop(1, '#08080b'); ctx.fillStyle = g; ctx.fillRect(0, 0, api.W, api.H);
  ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 90; i++) ctx.fillRect((i * 151.7) % api.W, (i * 89.3) % 560, 2, 2);
  const z = api.span(t, C.zoom0, C.cut0, api.ease.in), cx = 650, cy = 300, k = 180;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1 + 7 * z, 1 + 7 * z); ctx.translate(-cx, -cy);
  ctx.fillStyle = '#1a1712'; ctx.fillRect(0, 575, api.W, 145); ctx.fillStyle = INK; ctx.fillRect(0, 575, api.W, 3);
  const scrIn = api.span(t, C.aimless[0], C.aimless[1], api.ease.inOut), scrOut = api.span(t, C.notT, C.notT + 0.5, api.ease.inOut);
  const pet = [0, 1, 2].map(i => api.span(t, C.notT + 0.35 + i * 0.22, C.notT + 0.75 + i * 0.22, api.ease.inOut));
  drawMap(ctx, t, api, { cx, cy, k, frame: [350, 60, 610, 490], scrib: scrIn * (1 - scrOut), petals: pet, lit: [0, 0, 0], labels: true, stonesA: api.span(t, C.notT + 0.3, C.notT + 0.6), hubA: api.span(t, C.notT + 0.2, C.notT + 0.5) });
  // a big ✕ on the scribble as she says "Not"
  const xa = api.pulse(t, C.notT, C.notT + 0.55, 0.12); if (xa > 0) { ctx.save(); ctx.globalAlpha = xa; ctx.strokeStyle = ORANGE; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(470, 170); ctx.lineTo(760, 440); ctx.moveTo(760, 170); ctx.lineTo(470, 440); ctx.stroke(); ctx.restore(); }
  // the label under the scribble / loops
  if (scrIn > 0.2 && scrOut < 0.5) api.text(ctx, 'aimless', 400, 528, { size: 18, font: 'JetBrains Mono', color: '#cfcac0', alpha: (1 - scrOut * 2) * api.clamp(scrIn * 2 - .4) });
  if (pet[2] > 0.5) api.text(ctx, 'out, find, back', 400, 528, { size: 18, font: 'JetBrains Mono', color: COLD, alpha: api.clamp(pet[2] * 2 - 1) });
  // The Planner: GPS in hand; on "aimlessly" his free hand opens toward the scribble
  const pt = api.env('THE PLANNER', t), gest = api.pulse(t, C.aimless[0] - 0.1, C.P.t1 + 0.2, 0.25);
  person(ctx, { kind: 'planner', x: 175, y: 575, s: 1.22, face: 1, phase: 0, walk: 0, talk: pt, gps: true, armB: { x: 330, y: 300, w: gest } }, api);
  // The Drifter walks in from the right, stops, and raises a finger on "Not"
  const ent = api.clamp((t - C.enter) / 1.05), cadE = 1.25, walked = Math.min(t - C.enter, 1.05) * cadE;
  const dx = 1360 - 4 * STRIDE * 1.22 * Math.max(0, walked);
  if (t >= C.enter - 0.01) { const stopW = 1 - api.span(t, C.enter + 0.9, C.enter + 1.1); const fin = api.pulse(t, C.notT - 0.15, C.N.t1 + 0.1, 0.2);
    person(ctx, { kind: 'drifter', x: dx, y: 575, s: 1.22, face: -1, phase: Math.max(0, walked), walk: ent < 1 ? stopW : 0, talk: api.env('THE DRIFTER', t), armF: { x: dx - 90, y: 575 - 330, w: fin } }, api); }
  ctx.restore();
  api.vignette(ctx, .5 + .4 * z);
  if (z > 0) { ctx.fillStyle = `rgba(0,0,0,${z * z})`; ctx.fillRect(0, 0, api.W, api.H); }
}

// ---------------------------------------------------------------- draw
export function draw(ctx, t, api) {
  if (t < C.cut0) opening(ctx, t, api);
  else if (t < C.insert) journey(ctx, t, api);
  else if (t < C.cutField) paper(ctx, t, api);
  else field(ctx, t, api);
}

// exported for inspection (RUN.md and run.json name these)
export const records = () => ({ C, CAD, SHOTS, TRANSITIONS, IMPACTS, PLACES, GRABS, HUBP, PLX });
