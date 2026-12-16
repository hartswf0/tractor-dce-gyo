// rig.js — M-38 R0 shadow-theatre rigs: pinned joints, joint-angle limits, contact plane, gait and the exposure sheet.
// Pure: no canvas, no clock. scene.js draws what this file solves; test_rig.mjs checks it in node.
// Units: screen pixels (1280x720), seconds, radians (0 = +x, positive = clockwise because y points down).

export const PUPPET_FPS = 12;                                   // puppets are exposed on twos (12 drawings a second)
export const onTwos = t => Math.floor(t * PUPPET_FPS + 1e-6) / PUPPET_FPS;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const span = (t, a, b, e = x => x) => e(clamp((t - a) / (b - a)));
export const ease = {
  lin: x => x, in: x => x * x * x, out: x => 1 - Math.pow(1 - x, 3), inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  quadOut: x => 1 - (1 - x) * (1 - x), quadIn: x => x * x, step: x => x < 1 ? 0 : 1,
};
export function key(t, ks, e = ease.inOut) {                    // ks: [[t, v, easeIntoThisKey?], ...]
  if (t <= ks[0][0]) return ks[0][1]; const L = ks[ks.length - 1]; if (t >= L[0]) return L[1];
  let i = 1; while (ks[i][0] < t) i++; const [t0, v0] = ks[i - 1], [t1, v1, e1] = ks[i]; const x = (e1 || e)((t - t0) / (t1 - t0));
  return Array.isArray(v0) ? v0.map((v, k) => lerp(v, v1[k], x)) : lerp(v0, v1, x);
}
const stepKey = (t, ks) => { let v = ks[0][1]; for (const [tt, vv] of ks) if (t >= tt) v = vv; return v; };   // replacement profiles: no in-betweens
export function noise(x, seed = 0) { const i = Math.floor(x), f = x - i, h = n => { const v = Math.sin((n + seed * 57.3) * 127.1) * 43758.5453; return v - Math.floor(v); }; const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; }
export const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- contact plane: the dusty road ----------
export const GY = 548;
export const ground = x => GY + 2.5 * Math.sin(x * 0.013 + 0.4) + 1.5 * Math.sin(x * 0.031);

// ---------- two-bone IK (same law as api.ik) ----------
export function ik(ax, ay, tx, ty, l1, l2, bend = 1) {
  const dx = tx - ax, dy = ty - ay, D = Math.hypot(dx, dy) || 1e-6, d = clamp(D, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend;
  return { a1: a + b, ex: ax + Math.cos(a + b) * l1, ey: ay + Math.sin(a + b) * l1 };
}

// ---------- joint-angle limits (relative to the parent piece) ----------
export const LIMITS = {
  giant: { neck: [-1.25, 1.15], shoulder: [-2.6, 2.95], elbow: [-2.7, 0.05], wrist: [-1.7, 1.25], hip: [0.2, 2.7], knee: [-0.05, 2.75], ankle: [-1.6, 1.4], jaw: [0, 0.55] },
  para: { neck: [-1.0, 1.0], shoulder: [-3.1, 3.1], elbow: [-2.6, 0.05], wrist: [-1.3, 1.3], hip: [-2.9, 0.6], knee: [-0.05, 2.6], ankle: [-0.9, 1.2], finger: [-0.15, 1.7], thumb: [-0.3, 1.4] },
};
// A chain link: desired world angle → clamped world angle; records any clamp so the test can count them.
function link(parentA, wantA, lim, log, name) {
  const rel = wrapA(wantA - parentA), r = clamp(rel, lim[0], lim[1]); if (Math.abs(r - rel) > 1e-6) log.push([name, rel - r]); return { a: parentA + r, rel: r };
}
const fk = (x, y, a, L) => [x + Math.cos(a) * L, y + Math.sin(a) * L];

// ---------- gait: stance feet stay pinned to the contact plane while the body moves ----------
// s(t): body x; o: neutral offset of the foot from the body; P: cycle; phi: phase; D: duty (stance fraction); t0: origin.
export function gait(t, s, o, P, phi, D, t0 = 0) {
  const u = (t - t0) / P + phi, k = Math.floor(u), f = u - k;
  const X = kk => s(t0 + (kk + D / 2 - phi) * P) + o;
  if (f < D) return { x: X(k), h: 0, stance: true, k };
  const w = (f - D) / (1 - D), a = X(k), b = X(k + 1), step = Math.abs(b - a);
  if (step < 0.5) return { x: a, h: 0, stance: true, k };
  return { x: lerp(a, b, ease.inOut(w)), h: Math.sin(Math.PI * w) * Math.min(1, step / 30), stance: false, k };
}

// ---------- the exposure sheet ----------
// Cue times were measured on this voicing (envelope pauses in seg.json) and are re-mapped to the line times of whatever voicing
// is loaded, so a re-voiced script moves the action with the words.
const MEASURED = [[0.5, 14.678], [14.958, 26.108]];
export function xsheet(lines) {
  const L = i => lines.find(l => l.i === i) || { t0: MEASURED[i][0], t1: MEASURED[i][1] };
  const T = s => { const i = s < 14.82 ? 0 : 1, [a, b] = MEASURED[i], l = L(i); return l.t0 + (s - a) * (l.t1 - l.t0) / (b - a); };
  const K = ks => ks.map(([s, ...r]) => [T(s), ...r]);
  const io = ease.inOut, o = ease.out, i_ = ease.in, q = ease.quadOut;
  const cue = {                                                     // the words the action lands on (seconds on this voicing)
    crawl: T(0.55), stop: T(3.9), producer: T(4.3), matter: T(6.1), energy: T(6.55), infra: T(7.15), pound1: T(5.42), pound2: T(7.8), strength: T(9.3), slam: T(9.66), walk: T(10.3), collapse: T(10.55),
    tantalus: T(11.0), hunger: T(12.2), banquet: T(13.35), reach: T(14.15), sees: T(15.05), stumble: T(15.5), trip: T(16.8), parasite: T(17.96),
    information: T(20.1), voice1: T(20.85), superstructure: T(21.4), eyes: T(23.0), nostrength: T(23.5), buckle: T(24.2), voice: T(24.95), food: T(25.65),
  };
  const G = {
    // hip x: a heavy crawl that is already under way at the first frame, stopping in front of the boulder
    x: K([[-3, -120], [0, 40, ease.lin], [3.1, 215, ease.lin], [3.9, 250, q], [9.72, 250], [9.95, 222, io], [10.5, 222], [10.62, 238, o], [26.9, 238]]),
    rise: K([[9.72, 0], [10.25, 1, ease.out], [10.42, 0.92, io], [10.56, -0.12, ease.quadIn], [10.7, 0.03, o], [10.85, 0, io]]),
    shUp: K([[0, 0], [4.7, 0], [5.1, 16], [5.42, -6], [5.7, 0], [7.3, 0], [7.55, 14], [7.8, -6], [8.1, 0], [8.5, 0], [8.8, 24], [9.4, 34], [9.6, 4], [12.9, 0], [13.6, 26], [14.1, 36], [14.5, 30], [15.0, 0], [26.9, 0]]),
    sag: K([[0, 0], [12.1, 0], [12.8, 1], [13.1, 0.3], [14.4, 0.2], [14.9, 1], [15.5, 0.35], [26.9, 0.35]]),
    head: K([[0, 0.5], [3.9, 0.55], [4.3, 0.02], [4.9, -0.25], [5.42, 0.3, o], [5.8, 0.05], [6.1, -0.15], [6.55, -0.3], [7.15, -0.35], [7.45, -0.3], [7.8, 0.3, o], [8.2, 0.08], [8.6, 0.15], [9.0, -0.5], [9.3, -1.1], [9.52, -1.2], [9.64, -0.75], [9.76, 0.35, o], [10.3, 0.1], [10.6, 0.85, i_], [11.0, 0.8], [11.6, -0.4], [12.2, -0.25],
      [12.8, 0.55], [13.1, 0.3], [13.4, -0.5], [13.9, -0.75], [14.12, -0.8], [14.4, -0.98], [14.6, -0.72], [14.95, 0.85, i_], [15.1, 0.85], [15.6, 0.05], [16.8, 0.12], [17.3, 0.1], [20.1, 0.15], [22.2, 0.12], [23.0, 0.02],
      [24.0, 0.2], [24.5, 0.32], [25.3, 0.34], [25.65, 0.0], [26.1, 0.05], [26.9, 0.08]]),
    jaw: K([[0, 0], [4.8, 0], [5.1, 0.3], [5.45, 0.05], [7.4, 0], [7.6, 0.3], [7.85, 0.05], [12.15, 0], [12.35, 0.5], [12.55, 0.1], [12.7, 0.55], [12.95, 0.05], [14.2, 0.0], [14.4, 0.45], [14.9, 0.15], [15.2, 0], [25.55, 0], [25.75, 0.35], [26.3, 0.25], [26.9, 0.2]]),
    // near (camera-side) hand: weight of the keyed target against the gait plant, the wrist target, the hand's world angle
    nearW: K([[0, 0], [4.68, 0], [4.85, 1], [5.42, 1], [5.46, 0], [7.28, 0], [7.42, 1], [7.8, 1], [7.84, 0], [8.42, 0], [8.72, 1], [9.66, 1], [9.95, 0], [12.85, 0], [13.25, 1], [14.82, 1], [14.88, 0], [26.9, 0]]),
    // repair: on 'He is The Producer' and after 'Infrastructure' the near fist heaves up in front of the chest and pounds the dust
    // on its own plant (500, 541), so the hold under the three emblems is acted, not only breathed
    nearT: K([[0, [500, 541, 0.02]], [4.7, [500, 541, 0.02]], [4.95, [548, 452, -0.5], o], [5.18, [592, 418, -0.7]], [5.42, [500, 541, 0.02], ease.quadIn],
      [7.3, [500, 541, 0.02]], [7.52, [562, 440, -0.6], o], [7.6, [580, 426, -0.7]], [7.8, [500, 541, 0.02], ease.quadIn], [8.42, [596, 446, 0.35]], [8.72, [596, 446, 0.35]], [9.0, [660, 372, -0.4], io], [9.35, [646, 214, -1.5], o], [9.52, [638, 206, -1.5]], [9.66, [629, 445, 0.35], ease.quadIn],
      [9.95, [600, 470, 0.2]], [12.85, [600, 470, 0.05]], [13.4, [640, 300, -0.75]], [13.95, [668, 266, -0.62]], [14.15, [700, 246, -0.6]], [14.42, [694, 252, -0.45]],
      // recoil (repair): the empty fist is pulled down in front of the chest and lands on its own plant before the head drops
      [14.62, [640, 372, -0.1], ease.quadIn], [14.82, [488, 541, 0.02], ease.quadIn]]),
    nearShape: K([[0, 'flat'], [4.7, 'fist'], [5.5, 'flat'], [7.25, 'fist'], [7.86, 'flat'], [8.6, 'grip'], [9.7, 'open'], [9.95, 'flat'], [13.1, 'reach'], [14.3, 'claw'], [14.4, 'fist'], [14.84, 'flat']]),
  };
  const P = {
    // body position along his own forward axis (he walks right-to-left; world x = PX0 - u)
    u: K([[14.6, -60], [15.0, -20, ease.lin], [15.6, 45, ease.lin], [16.1, 100, io], [16.8, 172, ease.lin], [17.0, 208, o], [17.45, 240, io], [26.9, 240]]),
    lean: K([[0, 0.28], [16.7, 0.3], [16.86, 0.72, o], [17.1, 0.45], [17.6, 0.12], [18.1, 0.0], [19.3, 0.05], [22.3, 0.08], [23.0, -0.08], [23.4, 0.05], [23.75, 1.05], [24.1, 0.95], [24.35, 0.5],
      [24.85, 0.08], [25.3, -0.02], [25.7, 0.22], [26.2, 0.2], [26.9, 0.24]]),
    squat: K([[0, 0], [23.4, 0], [23.75, 30], [24.15, 34], [24.3, 0]]),
    kneel: K([[0, 0], [24.18, 0], [24.42, 1.06, ease.quadIn], [24.55, 0.98], [24.7, 1]]),
    head: K([[0, -0.15], [17.4, -0.25], [18.1, -0.35], [19.3, -0.2], [20.05, -0.55], [20.5, -0.3], [20.85, -0.7], [21.2, -0.4], [21.45, -0.65], [22.2, -0.15], [22.9, -0.12], [23.1, -0.28],
      [23.45, 0.0], [23.75, 0.55], [24.15, 0.5], [24.45, 0.2], [24.85, -0.15], [25.35, -0.2], [25.75, -0.55], [26.2, -0.5], [26.55, 0.1], [26.9, 0.18]]),
    eye: K([[0, 0], [22.95, 0], [23.08, 1, ease.out]]),
    mouth: K([[0, 0], [24.92, 0], [25.0, 1], [25.42, 1], [25.5, 0.15], [26.9, 0]]),
    // arm targets in the puppet's own frame relative to its shoulder: [forward, down]; 'feel' = groping fingers
    nearT: K([[0, [62, 8]], [16.75, [66, 4]], [16.85, [36, -78], o], [17.15, [50, -40]], [17.6, [24, 70]], [19.9, [24, 72]], [20.12, [58, -92]], [20.55, [40, -60]], [20.85, [18, -104]],
      [21.2, [10, -70]], [21.42, [-28, -98]], [22.2, [-6, 60]], [22.95, [22, 64]], [23.1, [44, 10], o], [23.4, [40, 30]], [23.7, [0, 0]], [24.15, [0, 0]], [24.35, [40, -30], o],
      [24.6, [32, 46]], [24.85, [30, 40]], [25.0, [30, -38]], [25.45, [32, -36]], [25.75, [78, -46]], [26.15, [80, -40]], [26.5, [66, -6]], [26.9, [64, 0]]]),
    farT: K([[0, [56, 22]], [16.75, [60, 20]], [16.85, [-10, -66], o], [17.15, [30, -10]], [17.6, [10, 78]], [22.95, [12, 76]], [23.1, [34, 30], o], [23.4, [30, 40]], [23.7, [0, 0]],
      [24.15, [0, 0]], [24.35, [20, -10], o], [24.6, [20, 50]], [25.5, [20, 50]], [25.75, [16, 44]], [26.4, [10, 50]], [26.9, [8, 52]]]),
    toStone: K([[0, 0], [23.45, 0], [23.7, 1], [24.15, 1], [24.3, 0]]),
    feel: K([[0, 1], [17.5, 1], [17.9, 0.2], [19.9, 0.25], [20.1, 1], [21.9, 1], [22.3, 0.2], [26.9, 0.2]]),
    grip: K([[0, 0.15], [23.6, 0.15], [23.72, 0.95], [24.15, 0.95], [24.25, 0.05], [25.0, 0.8], [25.45, 0.8], [25.65, 0.1], [26.3, 0.15], [26.55, 0.75], [26.9, 0.8]]),
    strain: K([[0, 0], [23.72, 0], [23.8, 1], [24.12, 1], [24.18, 0]]),
  };
  const FRUIT = K([[0, -340], [11.3, -340], [12.4, -14, ease.out], [12.9, 0], [14.12, 0], [14.55, -330, ease.quadIn], [26.9, -330]]);   // vine hoist (y offset)
  return { T, cue, G, P, FRUIT, tracks: { G, P } };
}
export const val = (t, ks) => typeof ks[0][1] === 'string' ? stepKey(t, ks) : key(t, ks);

// ---------- THE PRODUCER: a giant on hands and knees, facing right ----------
export const GD = { LT: 240, LUA: 118, LFA: 108, LH: 46, LTH: 124, LSH: 116, LF: 42, NECK: 28 };
const G_GAIT = { P: 1.9, D: 0.74, hand: 250, knee: 8 };
export const ROCK = { r: 46, x0: 607, x1: 640 };
export const G_PIN = { neck: [18, -20], near: [-24, 30], far: [-36, 20] };   // hinge sites on the torso, relative to its front end (LT, 0)
export function giantPose(t, X) {
  const g = X.G, d = GD, lim = LIMITS.giant, log = [];
  const r = key(t, g.rise), sx = tt => key(tt, g.x);
  const hx = sx(t) - 28 * Math.max(0, r);
  const gt = (o, phi) => gait(t, sx, o, G_GAIT.P, phi, G_GAIT.D, 0);
  const nh = gt(G_GAIT.hand, 0.0), fh = gt(G_GAIT.hand - 16, 0.5), nk = gt(G_GAIT.knee, 0.75), fk_ = gt(G_GAIT.knee - 14, 0.25);
  const kneeY = x => ground(x) - 7;
  const hipFrom = k => kneeY(k.x) - Math.sqrt(Math.max(0, d.LTH * d.LTH - (hx - k.x) ** 2));
  const sag = key(t, g.sag), shUp = key(t, g.shUp), breath = Math.sin(t * Math.PI * 2 / 2.7);
  const effort = clamp((r - 0.75) / 0.25) * (t < X.cue.collapse ? 1 : 0);              // legs shake at the top of the failed stand
  const hy = (hipFrom(nk) + hipFrom(fk_)) / 2 - 92 * r + 8 * sag + 4 * effort * Math.sin(t * 77);
  const sy = ground(hx + 228) - 196 + 7 * (nh.h + fh.h) - 22 * Math.max(0, r) - shUp + 14 * sag + 2.5 * breath;
  const th = Math.asin(clamp((sy - hy) / d.LT, -0.95, 0.95));
  const [sxx, syy] = fk(hx, hy, th, d.LT);
  const J = { hip: [hx, hy], shoulder: [sxx, syy], torsoA: th, r, sag, breath };
  // hinge sites on the torso card, in its own frame (u along the spine, v toward the belly). Repair after critique: the neck and
  // the shoulders used to be pinned at almost the same point (22 px apart on one line), so a raised arm crossed the jaw and a
  // dropped head buried the arm's root. The neck now sits at the top of the chest, the shoulders at its bottom.
  const onTorso = (u, v) => [hx + Math.cos(th) * u - Math.sin(th) * v, hy + Math.sin(th) * u + Math.cos(th) * v];
  // head and hinged jaw
  const neck = onTorso(d.LT + G_PIN.neck[0], G_PIN.neck[1]);
  const head = link(th, th + key(t, g.head) + 0.04 * breath, lim.neck, log, 'g.neck');
  const jaw = link(head.a, head.a + key(t, g.jaw), lim.jaw, log, 'g.jaw');
  J.neck = neck; J.headA = head.a; J.jawA = jaw.a; J.jawRel = jaw.rel;
  // arms: gait target or keyed target, solved by two-bone IK, clamped by limits, then laid out by FK
  const arm = (side, gp, sh, wantT, w, handA, shape) => {
    const ty0 = kneeY(gp.x) - 2 - 26 * gp.h, tx0 = gp.x + 8 * gp.h;
    const tx = lerp(tx0, wantT[0], w), ty = lerp(ty0, wantT[1], w);
    const s = ik(sh[0], sh[1], tx, ty, d.LUA, d.LFA, 1);
    const ua = link(th, s.a1, lim.shoulder, log, `g.${side}.shoulder`); const e = fk(sh[0], sh[1], ua.a, d.LUA);
    const fa = link(ua.a, Math.atan2(ty - e[1], tx - e[0]), lim.elbow, log, `g.${side}.elbow`); const wr = fk(e[0], e[1], fa.a, d.LFA);
    const ha = link(fa.a, lerp(0.02 - 0.5 * gp.h, wantT[2], w), lim.wrist, log, `g.${side}.wrist`); const tip = fk(wr[0], wr[1], ha.a, d.LH);
    return { sh, e, wr, tip, ua: ua.a, fa: fa.a, ha: ha.a, target: [tx, ty], miss: Math.hypot(wr[0] - tx, wr[1] - ty), stance: gp.stance && w < 1e-3, shape: w > 0.5 ? shape : (gp.h > 0.15 ? 'open' : 'flat'), lift: gp.h };
  };
  const nT = key(t, g.nearT), nW = key(t, g.nearW), nS = val(t, g.nearShape);
  J.near = arm('near', nh, onTorso(d.LT + G_PIN.near[0], G_PIN.near[1]), nT, nW, nT[2], nS);
  J.far = arm('far', fh, onTorso(d.LT + G_PIN.far[0], G_PIN.far[1]), [0, 0, 0], 0, 0, 'flat');
  // legs: knees on the road, shins trailing, feet lying on the road; when he tries to stand the feet stay and the knees lift
  const leg = (side, kp, hipP) => {
    const kx = kp.x, ky = kneeY(kx) - 22 * kp.h, ax = kx - Math.sqrt(d.LSH * d.LSH - 14 * 14), ay = ground(ax) - 9 - 10 * kp.h;
    const s = ik(hipP[0], hipP[1], ax, ay, d.LTH, d.LSH, -1);
    const ta = link(th, s.a1, lim.hip, log, `g.${side}.hip`); const kn = fk(hipP[0], hipP[1], ta.a, d.LTH);
    const sa = link(ta.a, Math.atan2(ay - kn[1], ax - kn[0]), lim.knee, log, `g.${side}.knee`); const an = fk(kn[0], kn[1], sa.a, d.LSH);
    const fa = link(sa.a, Math.PI + 0.06, lim.ankle, log, `g.${side}.ankle`); const toe = fk(an[0], an[1], fa.a, d.LF);
    return { hip: hipP, kn, an, toe, ta: ta.a, sa: sa.a, fa: fa.a, knee: [kx, ky], ankleT: [ax, ay], miss: Math.hypot(an[0] - ax, an[1] - ay), stance: kp.stance && r <= 0.001, lift: kp.h };
  };
  J.nearLeg = leg('near', nk, [hx + 6, hy + 8]); J.farLeg = leg('far', fk_, [hx - 8, hy - 2]);
  // the boulder: on the road, in the fist while held, back on the road after the slam
  const held = t >= X.T(8.72) && t < X.cue.slam, after = t >= X.cue.slam;
  if (held) { const a = J.near.ha, w = J.near.wr; J.rock = { x: w[0] + Math.cos(a) * 30 - Math.sin(a) * 50, y: w[1] + Math.sin(a) * 30 + Math.cos(a) * 50, a: a * 0.6, held: true }; }
  else { const x = after ? ROCK.x1 : ROCK.x0; J.rock = { x, y: ground(x) - ROCK.r + 3, a: after ? 0.21 : 0, held: false }; }
  J.log = log; return J;
}

// ---------- THE PARASITE: thin, upright, groping; faces left ----------
export const PD = { S: 0.92, LS: 92, LUA: 60, LFA: 56, LP: 16, F1: 15, F2: 13, T1: 12, T2: 10, LTH: 76, LSH: 72, LF: 28, NECK: 10 };
export const PX0 = 1340, STONE = { u: 294, r: 21 };
const P_GAIT = { P: 0.78, D: 0.6 };
export function paraPose(t, X) {
  const p = X.P, d = PD, lim = LIMITS.para, log = [];
  const su = tt => key(tt, p.u), u = su(t);
  const gp = (o, phi) => gait(t, su, o, P_GAIT.P, phi, P_GAIT.D, 15.0);
  const nf = gp(10, 0.0), ff = gp(-6, 0.5);
  const kneel = key(t, p.kneel), squat = key(t, p.squat), lean = key(t, p.lean) + 0.05 * noise(t * 2.3, 4) * (t < 17.6 ? 1 : 0.3);
  const legLen = (d.LTH + d.LSH) * d.S;
  const bob = (Math.min(nf.h, 1) + Math.min(ff.h, 1)) * 6;
  const gy = ground(PX0 - u);
  const hyStand = gy - legLen * 0.965 - 4 + bob - 2 + squat, hyKneel = gy - d.LTH * d.S * 0.92 - 10;
  const hu = u - 10 * Math.sin(lean) * (1 - kneel) - squat * 0.6, hy = lerp(hyStand, hyKneel, clamp(kneel, 0, 1.2));
  // spine: 0 lean = upright (angle -PI/2 in his own forward frame)
  const sa = -Math.PI / 2 + lean;
  const [cu, cy] = fk(hu, hy, sa, d.LS * d.S);
  const J = { hip: [hu, hy], chest: [cu, cy], spineA: sa, u, kneel };
  const head = link(sa, sa + key(t, p.head) + 0.12 * noise(t * 1.7, 9) * (t < 17.6 ? 1 : 0.25), lim.neck, log, 'p.neck');
  J.headA = head.a; J.neck = fk(cu, cy, sa, d.NECK * d.S); J.eye = key(t, p.eye); J.mouth = key(t, p.mouth);
  // arms (forward = +u). Shoulder sits at the chest.
  const feel = key(t, p.feel), grip = key(t, p.grip), strain = key(t, p.strain), toStone = key(t, p.toStone);
  const stoneT = (side) => [STONE.u - 4 + (side === 'near' ? 6 : -6) + strain * 2.5 * Math.sin(t * 60), ground(PX0 - STONE.u) - STONE.r * 2 + 4 + strain * 3 * Math.sin(t * 47 + side.length)];
  const arm = (side, rel, sh) => {
    const grope = feel * (t < 22.4 ? 1 : 0);
    let tx = sh[0] + rel[0] + 10 * grope * noise(t * 1.9, side === 'near' ? 1 : 2), ty = sh[1] + rel[1] + 12 * grope * noise(t * 2.2, side === 'near' ? 3 : 5);
    if (toStone > 0) { const s = stoneT(side); tx = lerp(tx, s[0], toStone); ty = lerp(ty, s[1], toStone); }
    const s = ik(sh[0], sh[1], tx, ty, d.LUA * d.S, d.LFA * d.S, 1);
    const ua = link(sa, s.a1, lim.shoulder, log, `p.${side}.shoulder`); const e = fk(sh[0], sh[1], ua.a, d.LUA * d.S);
    const fa = link(ua.a, Math.atan2(ty - e[1], tx - e[0]), lim.elbow, log, `p.${side}.elbow`); const wr = fk(e[0], e[1], fa.a, d.LFA * d.S);
    const wantH = toStone > 0.5 ? Math.PI / 2 - 0.2 : fa.a + 0.15 * grope * noise(t * 3.1, 7) - (side === 'near' && t > 25.6 ? 0.35 : 0);
    const ha = link(fa.a, wantH, lim.wrist, log, `p.${side}.wrist`); const palm = fk(wr[0], wr[1], ha.a, d.LP * d.S);
    // fingers: two hinged fingers and an opposed thumb, each of two pinned segments, curl limited per joint
    const fingers = [0, 1].map(fi => {
      const c = clamp(grip + grope * (0.25 + 0.35 * noise(t * 4.1 + fi * 3, fi + (side === 'near' ? 11 : 21))), 0, 1);
      const spread = (fi === 0 ? -0.22 : 0.12) * (1 - grip) * (1 + grope);
      const a1 = link(ha.a, ha.a + spread + c * 1.2, [-0.6, lim.finger[1]], log, `p.${side}.f${fi}a`).a, j1 = fk(palm[0], palm[1], a1, d.F1 * d.S);
      const a2 = link(a1, a1 + c * 1.1, lim.finger, log, `p.${side}.f${fi}b`).a, j2 = fk(j1[0], j1[1], a2, d.F2 * d.S);
      return [palm, j1, j2];
    });
    const tb = fk(wr[0], wr[1], ha.a, d.LP * d.S * 0.35);
    const ta1 = link(ha.a, ha.a - 0.9 + grip * 0.7, [-1.2, lim.thumb[1]], log, `p.${side}.thumbA`).a, t1 = fk(tb[0], tb[1], ta1, d.T1 * d.S);
    const ta2 = link(ta1, ta1 + 0.2 + grip * 0.7, lim.thumb, log, `p.${side}.thumbB`).a, t2 = fk(t1[0], t1[1], ta2, d.T2 * d.S);
    return { sh, e, wr, palm, ua: ua.a, fa: fa.a, ha: ha.a, fingers, thumb: [tb, t1, t2], target: [tx, ty], miss: Math.hypot(wr[0] - tx, wr[1] - ty) };
  };
  J.near = arm('near', key(t, p.nearT), [cu + 2, cy + 4]); J.far = arm('far', key(t, p.farT), [cu - 4, cy]);
  // legs: feet pinned to the road by the gait; kneeling folds the shins back along the road
  const leg = (side, fp, hipP) => {
    const ax0 = fp.x, ay0 = ground(PX0 - fp.x) - 7 - 16 * fp.h;
    const kax = hipP[0] - 58 + (side === 'near' ? 8 : -4), kay = ground(PX0 - kax) - 8;
    const k = clamp(kneel, 0, 1), ax = lerp(ax0, kax, k), ay = lerp(ay0, kay, k);
    const s = ik(hipP[0], hipP[1], ax, ay, d.LTH * d.S, d.LSH * d.S, -1);
    const ta = link(sa + Math.PI, s.a1, lim.hip, log, `p.${side}.hip`); const kn = fk(hipP[0], hipP[1], ta.a, d.LTH * d.S);
    const sh = link(ta.a, Math.atan2(ay - kn[1], ax - kn[0]), lim.knee, log, `p.${side}.knee`); const an = fk(kn[0], kn[1], sh.a, d.LSH * d.S);
    const footA = k > 0.5 ? Math.PI + 0.05 : 0.02 + 0.3 * fp.h;
    const fA = link(sh.a, footA, [-2.6, 2.6], log, `p.${side}.foot`).a; const toe = fk(an[0], an[1], fA, d.LF * d.S);
    return { hip: hipP, kn, an, toe, ta: ta.a, sa: sh.a, fa: fA, target: [ax, ay], miss: Math.hypot(an[0] - ax, an[1] - ay), stance: fp.stance && kneel < 1e-3, lift: fp.h };
  };
  J.nearLeg = leg('near', nf, [hu + 3, hy + 3]); J.farLeg = leg('far', ff, [hu - 3, hy]);
  J.log = log; return J;
}
// world x of a point in the Parasite's own frame
export const pw = ([u, y]) => [PX0 - u, y];

// ---------- the Tantalus vine: a pinned prop hoisted on a line ----------
export const VINE = { x: 712, y: 236, len: 300 };
export function vinePose(t, X) {
  const lift = key(t, X.FRUIT), dl = (key(t + 1 / 12, X.FRUIT) - key(t - 1 / 12, X.FRUIT)) * 6;   // swing lags the hoist's speed
  const sway = 0.05 * Math.sin(t * 1.9) + clamp(-dl / 900, -0.25, 0.25);
  return { x: VINE.x, y: VINE.y + lift, sway, lift };
}

// ---------- contact events (where dust rises and a sound lands) ----------
export function contactEvents(X, fps = 24, frames = 644) {
  const ev = []; let prev = null;
  for (let i = 0; i < frames + 24; i += 2) {
    const t = onTwos(i / fps); const g = giantPose(t, X), p = t > 14.9 ? paraPose(t, X) : null;
    const cur = { gnh: g.near.stance, gfh: g.far.stance, gnk: g.nearLeg.stance, gfk: g.farLeg.stance, pn: p ? p.nearLeg.stance : true, pf: p ? p.farLeg.stance : true };
    if (prev) {
      if (cur.gnh && !prev.gnh) ev.push({ t, kind: 'hand', x: g.near.wr[0] + 20, y: ground(g.near.wr[0]), size: 1 });
      if (cur.gfh && !prev.gfh) ev.push({ t, kind: 'hand', x: g.far.wr[0] + 20, y: ground(g.far.wr[0]), size: 0.8 });
      if (cur.gnk && !prev.gnk) ev.push({ t, kind: 'knee', x: g.nearLeg.knee[0], y: ground(g.nearLeg.knee[0]), size: 0.9 });
      if (cur.gfk && !prev.gfk) ev.push({ t, kind: 'knee', x: g.farLeg.knee[0], y: ground(g.farLeg.knee[0]), size: 0.7 });
      if (p && t < 17.6 && cur.pn && !prev.pn) ev.push({ t, kind: 'step', x: PX0 - p.nearLeg.an[0], y: ground(PX0 - p.nearLeg.an[0]), size: 0.45 });
      if (p && t < 17.6 && cur.pf && !prev.pf) ev.push({ t, kind: 'step', x: PX0 - p.farLeg.an[0], y: ground(PX0 - p.farLeg.an[0]), size: 0.4 });
    }
    prev = cur;
  }
  const c = X.cue;
  for (const k of ['pound1', 'pound2']) ev.push({ t: c[k], kind: 'pound', x: 530, y: ground(530), size: 1.4 });
  ev.push({ t: c.slam, kind: 'slam', x: ROCK.x1, y: ground(ROCK.x1), size: 2.6 });
  ev.push({ t: c.collapse, kind: 'collapse', x: 250, y: ground(250), size: 2.0 });
  ev.push({ t: c.trip, kind: 'trip', x: PX0 - 180, y: ground(PX0 - 180), size: 0.8 });
  ev.push({ t: X.T(24.42), kind: 'kneel', x: PX0 - 215, y: ground(PX0 - 215), size: 0.9 });
  return ev.filter(e => e.t < frames / fps).sort((a, b) => a.t - b.t);
}
