// films/onyx/M-39/R1/solver.js — the constraint sketchpad for M-39 R1 "The stick". Pure module: no DOM, no clock, no Math.random.
// SCION 8 (Sutherland): the animator does not pose the stick or the tortoise. The animator keys only the two ducks' flight
// intentions and switches RELATIONS on and off (held-by, supported-on); a relaxation solver (Sketchpad's own method: repeated
// local satisfaction of each constraint) finds where the stick and the tortoise must be. SCION 33 (contact and reach):
// the tortoise reaches the stick by rotating about planted back feet; its weight then loads the ducks, who dip and recover.
//
// Typed state. Coordinates: canvas pixels of the 1280x720 frame at camera 0 (x right, y down). Time base: seconds from the
// start of the round, the voice track's clock; the solver steps at SUB*fps Hz and records one state per video frame.
// Provenance of every body: assets/assets.json (page 3 of media/ch39_THE-TORTOISE-vs-THE-DUCK, SAM 2 cuts).
export const VERSION = 'r1-solver-4';   // r4: duck B faces left (toward the beam it holds); stick depth from a 'behind' relation
export const SUB = 10;                                   // substeps per frame (240 Hz at 24 fps)
export const ITER = 40;                                  // relaxation passes per substep
export const TOL = { contact: 1.5, length: 0.5, rigid: 0.5 };   // declared tolerances (px) once a relation is fully engaged

// ---- the bodies, in their own image pixels (measured on gridded enlargements of the cuts) ----
export const BODY = {
  tortoise: { img: 'assets/tortoise.png', w: 543, h: 344, s: 0.56, Fb: [95, 334], Ff: [318, 314], C: [260, 170], J: [528, 106],
              jaw: { x0: 466, y0: 111, x1: 534, y1: 140 } },
  duck_a: { img: 'assets/duck_a.png', w: 342, h: 279, s: 0.58, P: [207, 160], b: [332, 47], feet: [173, 267], shoulder: [195, 140],
            wing: [[0, 168], [195, 140], [206, 104], [200, 0], [0, 0]], back: [[205, 176, 190, 42], [198, 132, 26, 30]], jaw: { x0: 276, y0: 51, x1: 334, y1: 62 } },
  duck_b: { img: 'assets/duck_b.png', w: 372, h: 264, s: 0.54, P: [230, 160], b: [362, 52], feet: [170, 253], shoulder: [222, 135],
            wing: [[0, 205], [222, 135], [229, 102], [214, 0], [0, 0]], back: [[118, 186, 122, 30, -.31], [224, 128, 28, 32]], jaw: { x0: 300, y0: 55, x1: 364, y1: 66 } },
};
export const L = 560;                                    // stick length (px): the one dimension the swarm declares rigid
export const G = { tortoise: 570, duck_a: 556, duck_b: 566, stick: 582 };   // supported-on planes (depth lanes of one meadow)
const GRAV = 900, K_DUCK = 220, D_DUCK = 15, K_HEAD = 1250, D_HEAD = 35;

const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, k) => [a[0] * k, a[1] * k],
  len: a => Math.hypot(a[0], a[1]), rot: (a, r) => [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)] };
export { V };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const EASE = { io, in: x => x * x * x, out: x => 1 - Math.pow(1 - x, 3), lin: x => x, sine: x => (1 - Math.cos(Math.PI * x)) / 2 };
export function key(t, ks) {                             // ks: [[t, v | [v...], ease?], ...]; the ease names the segment ending at that key
  if (t <= ks[0][0]) return ks[0][1]; const Z = ks[ks.length - 1]; if (t >= Z[0]) return Z[1];
  let i = 1; while (ks[i][0] < t) i++; const [t0, v0] = ks[i - 1], [t1, v1, e] = ks[i];
  if (e === 'cr') {                                      // Catmull-Rom through the neighbouring keys: a flight path that does not stop at each key
    const u = (t - t0) / (t1 - t0), a = (ks[i - 2] || ks[i - 1])[1], b = (ks[i + 1] || ks[i])[1], cr = (p0, p1, p2, p3) => .5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
    return Array.isArray(v0) ? v0.map((v, k) => cr(a[k], v, v1[k], b[k])) : cr(a, v0, v1, b); }
  const x = EASE[e || 'io']((t - t0) / (t1 - t0));
  return Array.isArray(v0) ? v0.map((v, k) => v + (v1[k] - v) * x) : v0 + (v1 - v0) * x;
}
const deg = d => d * Math.PI / 180;

// ---- tortoise geometry ----
const T = BODY.tortoise, Ts = T.s;
const tLocal = p => V.mul(V.sub(p, T.Fb), Ts);          // image px -> body frame anchored at the back feet
export const T_PTS = { Fb: tLocal(T.Fb), Ff: tLocal(T.Ff), C: tLocal(T.C), J: tLocal(T.J) };
export const T_REST = -Math.atan2(T.Ff[1] - T.Fb[1], T.Ff[0] - T.Fb[0]);   // rotation that puts both feet on the ground
const T_REACH = V.len(T_PTS.J), T_JANG = Math.atan2(T_PTS.J[1], T_PTS.J[0]);
export function tortoisePose(fb, rot) { const o = {}; for (const k in T_PTS) o[k] = V.add(fb, V.rot(T_PTS[k], rot)); return o; }
// two-point IK for the bite: back feet planted on the ground, choose the rotation that points the jaw at the target;
// if the target is out of reach the feet may shuffle along the ground (returned as fbx), never leave it.
export function tortoiseReach(target, fbx0, maxShuffle = 30) {
  const dy = G.tortoise - target[1]; let fbx = fbx0, reachable = Math.abs(dy) <= T_REACH;
  if (reachable) { const want = target[0] - Math.sqrt(T_REACH * T_REACH - dy * dy); fbx = fbx0 + clamp(want - fbx0, -maxShuffle, maxShuffle); }
  const fb = [fbx, G.tortoise], rot = Math.atan2(target[1] - fb[1], target[0] - fb[0]) - T_JANG;
  const J = tortoisePose(fb, rot).J; return { fb, rot, residual: V.len(V.sub(J, target)), reachable: reachable && Math.abs(fbx - fbx0) < maxShuffle };
}

// ---- duck geometry: body point P and beak tip b, orientation th (sprite rotation), facing f (+1 right, -1 left) ----
export function duckOff(name) { const d = BODY[name]; return V.mul(V.sub(d.b, d.P), d.s); }
export function beakFrom(name, P, th, f = 1) { const o = duckOff(name); return V.add(P, V.rot([o[0] * f, o[1]], th)); }
export function bodyFrom(name, b, th, f = 1) { const o = duckOff(name); return V.sub(b, V.rot([o[0] * f, o[1]], th)); }
export function feetY(name, P, th = 0, f = 1) { const d = BODY[name]; const o = V.mul(V.sub(d.feet, d.P), d.s); return V.add(P, V.rot([o[0] * f, o[1]], th))[1]; }
const standP = (name, x) => { const d = BODY[name]; return [x, G[name] - (d.feet[1] - d.P[1]) * d.s]; };

// ---- the cue sheet: every time comes from the voice (seg.lines), offsets measured on the narrator's loudness envelope ----
export function cues(seg) {
  const at = i => seg.lines.find(l => l.i === i);
  const t1 = at(2), t2 = at(4), d1 = at(5), d2 = at(7), n = at(8);
  // narration words (measured on seg.env.NARRATOR, see RUN.md): "They find a stick." n.t0+.04..+.87 · "The Ducks" +1.16 ·
  // "the ends" ~+1.66 · "beaks" ~+2.50..+2.92 · "The Tortoise" +3.29 · "bites" +3.87 · "the middle" +4.21 · "They lift off." +4.71..+5.37
  return { walk0: 0, walkEnd: t2.t0 + .2, look: t2.t0 + .25, lookEnd: t2.t1 + .3, help: d1.t0, helpEnd: d1.t1, hold: d2.t0, holdWord: d2.t0 + .3,
    find: n.t0 + .1, findEnd: n.t0 + .8, tapA: n.t0 + .9, flyA: n.t0 + .9, tapB: n.t0 + 1.26, flyB: n.t0 + 1.34,
    grabA: n.t0 + 1.78, grabB: n.t0 + 1.9, lift0: n.t0 + 2.0, lift1: n.t0 + 2.85, tapM: n.t0 + 3.42, reach0: n.t0 + 3.52, bite: n.t0 + 3.9,
    middle: n.t0 + 4.21, up0: n.t0 + 4.68, end: seg.duration, t1, t2, d1, d2, n };
}

// ---- the animator's keys: only the ducks' flight intentions, the tortoise's walk, and the relation switches ----
export function rig(seg) {
  const c = cues(seg);
  const fbHome = 330;                                     // where the tortoise stops walking (back feet x)
  const MH = tortoisePose([fbHome, G.tortoise], T_REST - deg(17)).J;     // the stick's middle is held where the jaw can reach it
  const A0 = [fbHome - 100, G.stick], B0 = [A0[0] + L, G.stick];          // the stick lies in the grass, in front of the road
  const AH = [MH[0] - L / 2, MH[1]], BH = [MH[0] + L / 2, MH[1]];
  const grabTh = deg(75), holdTh = deg(24), climbTh = deg(8), UP = -235, DRIFT = 46;
  const Pa = { stand: standP('duck_a', 1140), grab: bodyFrom('duck_a', A0, grabTh), hold: bodyFrom('duck_a', AH, holdTh) };
  // duck B holds the RIGHT end, so it faces LEFT (f = -1): its beak points back along the beam and its body sits outboard of
  // the end. The holding pose is duck A's mirrored (angles negated), so the beam leaves each beak away from its own body.
  const Pb = { stand: standP('duck_b', 1000), grab: bodyFrom('duck_b', B0, -grabTh, -1), hold: bodyFrom('duck_b', BH, -holdTh, -1) };
  const up = (p, k = 1) => [p[0] + DRIFT * k, p[1] + UP * k];
  // per duck: [t, [Px, Py, th, f, wingAmp, flapHz]] ; th in radians, f = facing
  const duck_a = [
    [0, [...Pa.stand, 0, -1, 0, 0]], [c.help, [...Pa.stand, 0, -1, 0, 0]], [c.help + .3, [Pa.stand[0], Pa.stand[1], deg(6), -1, 0, 0]], [c.hold, [...Pa.stand, 0, -1, 0, 0]],
    [c.holdWord + .1, [Pa.stand[0] - 4, Pa.stand[1], -deg(12), -1, 0, 0]], [c.d2.t1, [...Pa.stand, 0, -1, 0, 0]], [c.find - .1, [...Pa.stand, 0, -1, 0, 0]], [c.find + .15, [Pa.stand[0] - 6, Pa.stand[1], -deg(14), -1, 0, 0]],
    [c.find + .3, [Pa.stand[0] - 20, Pa.stand[1] - 30, -deg(10), -1, .9, 5]],
    [c.find + .64, [900, 330, -deg(6), -1, 1, 5], 'cr'],
    [c.find + 1.0, [620, 300, -deg(4), -1, 1, 5], 'cr'],
    [c.find + 1.38, [330, 380, deg(20), 1, 1, 5], 'cr'],
    [c.grabA, [...Pa.grab, grabTh, 1, .7, 5], 'cr'],
    [c.lift0, [...Pa.grab, grabTh, 1, .8, 5]],
    [c.lift1, [...Pa.hold, holdTh, 1, .7, 4.5]],
    [c.up0, [Pa.hold[0], Pa.hold[1] + 4, holdTh, 1, .7, 4.5]],
    [c.up0 + .5, [...up(Pa.hold, .35), (holdTh + climbTh) / 2, 1, 1, 5.5], 'in'],
    [c.end, [...up(Pa.hold), climbTh, 1, 1, 5.5], 'out'] ];
  const duck_b = [
    [0, [...Pb.stand, 0, -1, 0, 0]], [c.look, [...Pb.stand, 0, -1, 0, 0]], [c.lookEnd, [Pb.stand[0] - 4, Pb.stand[1], -deg(4), -1, 0, 0]],
    [c.help, [Pb.stand[0] - 8, Pb.stand[1], -deg(2), -1, 0, 0]], [c.help + .35, [Pb.stand[0] - 34, Pb.stand[1] - 22, deg(4), -1, .9, 4]],
    [c.helpEnd + .1, [Pb.stand[0] - 40, Pb.stand[1], 0, -1, 0, 0]],
    [c.hold, [Pb.stand[0] - 40, Pb.stand[1], -deg(4), -1, 0, 0]], [c.holdWord, [Pb.stand[0] - 52, Pb.stand[1] + 2, -deg(16), -1, 0, 0]],
    [c.d2.t1 + .1, [Pb.stand[0] - 44, Pb.stand[1], -deg(5), -1, 0, 0]],
    [c.find, [Pb.stand[0] - 44, Pb.stand[1], -deg(5), -1, 0, 0]], [c.findEnd, [Pb.stand[0] - 48, Pb.stand[1] + 2, -deg(18), -1, 0, 0]],
    [c.flyB - .1, [Pb.stand[0] - 50, Pb.stand[1] - 4, -deg(10), -1, .8, 5]],
    [c.flyB + .25, [918, 452, -deg(30), -1, 1, 5], 'cr'],
    [c.grabB, [...Pb.grab, -grabTh, -1, .7, 5], 'cr'],
    [c.lift0, [...Pb.grab, -grabTh, -1, .8, 5]],
    [c.lift1, [...Pb.hold, -holdTh, -1, .7, 4.5]],
    [c.up0, [Pb.hold[0], Pb.hold[1] + 4, -holdTh, -1, .7, 4.5]],
    [c.up0 + .5, [...up(Pb.hold, .35), -(holdTh + climbTh) / 2, -1, 1, 5.5], 'in'],
    [c.end, [...up(Pb.hold), -climbTh, -1, 1, 5.5], 'out'] ];
  // the tortoise: walk (back-feet x), then a nose-up look, a nod at "hold on", a look down at the stick
  const twalk = [[0, 150], [c.walkEnd, fbHome]];
  const trot = [[0, T_REST], [c.t1.t0 + .3, T_REST + deg(3)], [c.walkEnd, T_REST + deg(2)], [c.look + .35, T_REST - deg(14)], [c.lookEnd, T_REST - deg(13)],
    [c.lookEnd + .4, T_REST], [c.holdWord - .1, T_REST], [c.holdWord + .15, T_REST + deg(4)], [c.holdWord + .45, T_REST - deg(1)], [c.d2.t1 + .2, T_REST],
    [c.find, T_REST], [c.findEnd, T_REST + deg(5)], [c.lift0, T_REST + deg(3)], [c.lift1, T_REST - deg(6)], [c.reach0, T_REST - deg(6)]];
  const relations = [                                     // the constraint graph, as data: who is related to whom, and from when
    { id: 'A', rel: 'held-by', a: 'stick.A', b: 'duck_a.beak', on: c.grabA, engage: .12 },
    { id: 'B', rel: 'held-by', a: 'stick.B', b: 'duck_b.beak', on: c.grabB, engage: .12 },
    { id: 'M', rel: 'held-by', a: 'stick.M', b: 'tortoise.jaw', on: c.bite, engage: .08 },
    { id: 'L', rel: 'rigid', a: 'stick.A', b: 'stick.B', len: L },
    { id: 'Tg', rel: 'supported-on', a: 'tortoise.feet', b: 'ground', plane: G.tortoise },
    { id: 'Sg', rel: 'supported-on', a: 'stick', b: 'grass', plane: G.stick },
    // depth: the beam is lifted into the ducks' lanes (G.duck_a 556, G.duck_b 566, behind the tortoise's 570), so it passes
    // BEHIND every body that holds it; only the beaks and the jaw, which close on it, are drawn over it. scene.js draws from this.
    { id: 'Sb', rel: 'behind', a: 'stick', b: ['duck_a', 'tortoise', 'duck_b'] },
    { id: 'Al', rel: 'aligned-with', a: 'stick.M', b: 'tortoise.jaw reach', note: 'hold height = where the jaw can reach (MH)' },
  ];
  return { c, fbHome, MH, A0, B0, AH, BH, duck_a, duck_b, twalk, trot, relations };
}

// kinematic duck pose from keys: P, th, f, wing amplitude, flap rate
export function duckKey(R, name, t) {                  // keyed pose + a standing duck's idle (breath and head bob), which fades out as the wings start
  const v = key(t, R[name]), idle = 1 - clamp(v[4] * 10), ph = name === 'duck_a' ? 1.9 : 0;
  return { P: [v[0], v[1] - idle * 1.6 * (1 + Math.sin(2 * Math.PI * .8 * t + ph)) / 2], th: v[2] + idle * .035 * Math.sin(2 * Math.PI * .45 * t + ph * 1.3), f: clamp(v[3], -1, 1), amp: clamp(v[4], 0, 1.1), hz: v[5] }; }
export function wingAngle(R, name, t) {                // radians; 0 = the page's raised wing, negative = downstroke
  const k = duckKey(R, name, t); if (k.amp < .02) return -deg(30) * clamp(1 - k.amp * 4);   // standing: folded down over the back
  const ph = t * (k.hz || 4) + (name === 'duck_a' ? .37 : 0); return -deg(55) * k.amp * (1 - Math.cos(2 * Math.PI * ph)) / 2 - deg(4);
}

// ---- the relaxation solver ----
// particles: stick A M B; tortoise Fb Ff C J; duck_a P b; duck_b P b. Each substep: kinematic particles follow keys,
// dynamic ones integrate (Verlet, gravity, the ducks' lift springs), then ITER passes satisfy every active relation in order.
export function simulate(seg, opts = {}) {
  const R = rig(seg), c = R.c, fps = seg.fps, N = seg.frames, dt = 1 / (fps * SUB), sub = opts.sub || SUB, iters = opts.iter || ITER;
  const jitter = opts.jitter || (() => [0, 0]);          // tests: a small pointer change applied to a duck's keyed target
  const P = {}, Q = {}, W = {};                            // position, previous position, inverse mass (0 = kinematic)
  const set = (k, p, w) => { P[k] = [...p]; Q[k] = [...p]; W[k] = w; };
  set('A', R.A0, 0); set('B', R.B0, 0); set('M', [(R.A0[0] + R.B0[0]) / 2, G.stick], 0);
  const tp0 = tortoisePose([key(0, R.twalk), G.tortoise], key(0, R.trot)); for (const k in tp0) set('T' + k, tp0[k], 0);
  for (const d of ['duck_a', 'duck_b']) { const k = duckKey(R, d, 0); set(d + 'P', k.P, 0); set(d + 'b', beakFrom(d, k.P, k.th, k.f), 0); }
  const TM = { TFb: .6, TFf: .6, TC: 3, TJ: .4 }, rigidT = [];
  const tk = Object.keys(TM); for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) rigidT.push([tk[i], tk[j], V.len(V.sub(tp0[tk[i].slice(1)], tp0[tk[j].slice(1)]))]);
  const dist = (a, b, len, k = 1) => { const d = V.sub(P[b], P[a]), l = V.len(d) || 1e-9, w = W[a] + W[b]; if (!w) return; const e = (l - len) / l * k / w;
    P[a] = V.add(P[a], V.mul(d, e * W[a])); P[b] = V.sub(P[b], V.mul(d, e * W[b])); };
  const pin = (a, b, k) => dist(a, b, 0, k);
  const anchor = {};                                       // supported-on with static friction: a foot that touches stays where it touched
  const ground = (k, y) => { if (P[k][1] >= y) { P[k][1] = y; if (anchor[k] == null) anchor[k] = P[k][0]; }
    if (anchor[k] != null) { if (P[k][1] < y - .5) anchor[k] = null; else { P[k][0] = anchor[k]; Q[k][0] = anchor[k]; } } return anchor[k] != null; };
  const states = [], events = [], frameT = i => i / fps; let tState = { dynT: false, dynS: false, dynA: false, dynB: false, liftT: null, stickUp: null };
  const engage = (r, t) => clamp((t - r.on) / r.engage); const rel = id => R.relations.find(r => r.id === id);
  let t = 0;
  for (let i = 0; i < N; i++) {
    const tf = frameT(i);
    while (t < tf - 1e-9) {
      t = Math.min(tf, t + dt); const h = dt;
      // switches: a relation turns a kinematic body dynamic at the moment it takes hold (state is copied, never jumped)
      for (const [d, id, flag] of [['duck_a', 'A', 'dynA'], ['duck_b', 'B', 'dynB']]) if (!tState[flag] && t >= rel(id).on) { tState[flag] = true; W[d + 'P'] = 1; W[d + 'b'] = 5; events.push({ t, type: 'grab', who: d }); }
      if (!tState.dynS && (tState.dynA || tState.dynB)) { tState.dynS = true; W.A = W.B = W.M = 1 / .3; }
      if (!tState.dynT && t >= rel('M').on) { tState.dynT = true; for (const k in TM) W[k] = 1 / TM[k]; events.push({ t, type: 'bite' }); }
      // kinematic particles follow the keys
      for (const d of ['duck_a', 'duck_b']) if (!W[d + 'P']) { const k = duckKey(R, d, t), k0 = duckKey(R, d, t - h);
        P[d + 'P'] = k.P; Q[d + 'P'] = k0.P; P[d + 'b'] = beakFrom(d, k.P, k.th, k.f); Q[d + 'b'] = beakFrom(d, k0.P, k0.th, k0.f); }
      if (!tState.dynT) { const pose = tortoiseKin(R, t, tState.dynS ? P.M : null), pose0 = tortoiseKin(R, t - h, tState.dynS ? P.M : null);
        for (const k in pose.pts) { P['T' + k] = pose.pts[k]; Q['T' + k] = pose0.pts[k]; } }
      // forces + Verlet for dynamic particles
      for (const k in P) { if (!W[k]) continue; let a = [0, 0]; const v = V.mul(V.sub(P[k], Q[k]), 1 / h);
        if (k[0] === 'T' || k === 'A' || k === 'B' || k === 'M') a = [0, GRAV];
        if (k.endsWith('P') && k.startsWith('duck')) { const d = k.slice(0, -1), kk = duckKey(R, d, t), j = jitter(d, t);
          const target = V.add(kk.P, j); a = V.sub(V.mul(V.sub(target, P[k]), K_DUCK), V.mul(v, D_DUCK)); }
        if (k.endsWith('b') && k.startsWith('duck')) { const d = k.slice(0, -1), kk = duckKey(R, d, t); const bt = beakFrom(d, P[d + 'P'], kk.th, kk.f < 0 ? -1 : 1);
          a = V.sub(V.mul(V.sub(bt, P[k]), K_HEAD), V.mul(v, D_HEAD)); }
        const damp = k[0] === 'T' ? .009 : .01; const nx = V.add(P[k], V.add(V.mul(V.sub(P[k], Q[k]), 1 - damp), V.mul(a, h * h))); Q[k] = P[k]; P[k] = nx; }
      // relaxation: satisfy each active relation in turn, ITER times
      let onGround = 0;
      for (let it = 0; it < iters; it++) {
        if (tState.dynS) { dist('A', 'B', L); dist('A', 'M', L / 2); dist('M', 'B', L / 2); }
        for (const [d, id] of [['duck_a', 'A'], ['duck_b', 'B']]) if (tState[id === 'A' ? 'dynA' : 'dynB']) { dist(d + 'P', d + 'b', V.len(duckOff(d))); pin(d + 'b', id, engage(rel(id), t)); }
        if (tState.dynT) { for (const [a, b, l] of rigidT) dist(a, b, l); pin('TJ', 'M', engage(rel('M'), t)); }
        if (tState.dynS) for (const k of ['A', 'M', 'B']) if (W[k]) ground(k, G.stick);
        if (tState.dynT) { onGround = 0; for (const k of ['TFb', 'TFf', 'TC']) if (ground(k, G.tortoise)) onGround++; }
      }
      if (tState.dynT && tState.liftT == null && P.TFb[1] < G.tortoise - 2 && P.TFf[1] < G.tortoise - 2) { tState.liftT = t; events.push({ t, type: 'liftoff' }); }
      if (tState.dynS && tState.stickUp == null && P.A[1] < G.stick - 3 && P.B[1] < G.stick - 3) { tState.stickUp = t; events.push({ t, type: 'stick-up' }); }
    }
    // record the frame: positions, derived sprite transforms, residuals of every active relation
    const res = {}, eA = tState.dynA ? engage(rel('A'), tf) : 0, eB = tState.dynB ? engage(rel('B'), tf) : 0, eM = tState.dynT ? engage(rel('M'), tf) : 0;
    res.A = tState.dynA ? V.len(V.sub(P.duck_ab, P.A)) : null; res.B = tState.dynB ? V.len(V.sub(P.duck_bb, P.B)) : null;
    res.M = tState.dynT ? V.len(V.sub(P.TJ, P.M)) : null; res.L = Math.abs(V.len(V.sub(P.A, P.B)) - L);
    res.Trigid = tState.dynT ? Math.max(...rigidT.map(([a, b, l]) => Math.abs(V.len(V.sub(P[a], P[b])) - l))) : 0;
    const reach = !tState.dynT ? tortoiseKin(R, tf, tState.dynS ? P.M : null) : null;
    const solved = (res.A == null || eA < 1 || res.A < TOL.contact) && (res.B == null || eB < 1 || res.B < TOL.contact) && (res.M == null || eM < 1 || res.M < TOL.contact) && res.L < TOL.length && res.Trigid < TOL.rigid;
    const snap = {}; for (const k in P) snap[k] = [P[k][0], P[k][1]];
    states.push({ i, t: tf, P: snap, res, engaged: { A: eA, B: eB, M: eM }, dyn: { ...tState }, solved, reach: reach && reach.reach,
      feet: { Fb: G.tortoise - snap.TFb[1] < 1.5, Ff: G.tortoise - snap.TFf[1] < 1.5 } });
  }
  return { R, states, events, cues: c };
}
// the tortoise before the bite: walk, look, then the reach IK onto the solved middle of the stick
function tortoiseKin(R, t, M) {
  const c = R.c; let fbx = key(t, R.twalk), rot = key(t, R.trot), reach = null;
  const steps = Math.max(0, Math.min(t, c.walkEnd) - .2) * 1.45; const lift = t < c.walkEnd ? Math.abs(Math.sin(Math.PI * steps)) : 0;
  let fb = [fbx, G.tortoise - 3 * lift]; rot += t < c.walkEnd ? deg(1.4) * Math.sin(2 * Math.PI * steps) : 0;
  if (M && t >= c.reach0) { const r = tortoiseReach(M, R.fbHome), x = io(clamp((t - c.reach0) / (c.bite - c.reach0)));
    fb = [fbx + (r.fb[0] - fbx) * x, G.tortoise]; rot = rot + (r.rot - rot) * x; reach = r; }
  return { pts: tortoisePose(fb, rot), fb, rot, reach };
}
export { tortoiseKin };
