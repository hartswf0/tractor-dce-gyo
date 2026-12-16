// rig.js — the Golem's reach, as data. Pure functions of t; no canvas, no clock. Imported by scene.js and by test_rig.mjs (node).
// World space = page-3 pixels (2881 x 1621, y down). Time base = seconds of the segment, cues taken from the voice track (seg.lines).
//
// Native primitives of SCION 33 (Inverse Kinematics — Contact and Reach), as they exist here:
//   world-space targets ... TARGETS + targetAt(t): where the claw's grip point is asked to be, in page pixels
//   joint-angle limits .... LIMITS + solveArm(): elbow interior angle and torso lean are clamped; reach is capped at REACH_MAX
//   pole vectors .......... poleFor(): a point above and slightly forward of the shoulder; the elbow is always solved onto its side
//   contact states ........ contactsAt(t): claw/green/red/table/feet relations (free, touch, grip, bear, release, planted)
//   planted-foot locks .... FEET: the feet are never moved (they stay in the plate); test_rig.mjs checks it
//   residual metrics ...... pose().residual = |claw grip point - asked target| in page px; pose().blockedBy names the obstacle
export const L1 = 420, L2 = 370;                     // upper arm, forearm (elbow -> grip point between the claw fingers)
export const LIMITS = { elbowMin: 28 * Math.PI / 180, elbowMax: 176 * Math.PI / 180, leanMin: -13 * Math.PI / 180, leanMax: 4 * Math.PI / 180 };
export const REACH_MAX = 0.965;                      // the solver never fully straightens the arm: it leans first
export const FEET = [[2075, 1225], [2470, 1240]];   // planted feet, page px (they are in the plate and are never drawn moved)
const PIVOT = [2362, 750], SHOULDER0 = [2045, 405];  // torso lean pivot (right end of the waist ring) and shoulder at rest
const GREEN_GRIP_OFF = [0, -181];                    // green: grip point relative to its base (bottom front vertex)
const RED_GRIP_OFF = [0, -265];                      // red: grip point relative to its base
export const SPOTS = { redBase: [1450, 1281], greenOnRed: [1450, 1003], greenPlace: [1815, 1268] };
const lerp = (a, b, x) => a + (b - a) * x, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, outE = x => 1 - Math.pow(1 - x, 3);
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = a => Math.hypot(a[0], a[1]);
const rot = (p, c, th) => { const dx = p[0] - c[0], dy = p[1] - c[1], C = Math.cos(th), S = Math.sin(th); return [c[0] + dx * C - dy * S, c[1] + dx * S + dy * C]; };

// ---------- cues from the voice track ----------
export function cues(seg) {
  const L = i => seg.lines.find(l => l.i === i), at = (i, f) => { const l = L(i); return l.t0 + f * (l.t1 - l.t0); };
  return {
    wake: at(8, 0.05), wakeEnd: at(8, 0.95),
    insult: at(9, 0.0), paperman: at(9, 0.17), tree: at(9, 0.36), nothing: at(9, 0.55), diagram: at(9, 0.72), procedure: at(9, 0.9), insultEnd: at(9, 1),
    scan: at(10, 0.0), scanEnd: at(10, 0.22), red: at(10, 0.267), path: at(10, 0.474), pathEnd: at(10, 0.6), notice: at(10, 0.659), greenWord: at(10, 0.765), onTop: at(10, 0.885),
    problem: at(11, 0.0),
    goal: at(12, 0.02), obstacle: at(12, 0.29), subgoal: at(12, 0.602), clearTop: at(12, 0.73), recapEnd: at(12, 1),
    moves: at(13, 0.0), grasps: at(13, 0.176), movesIt: at(13, 0.374), table: at(13, 0.465), returns: at(13, 0.525), graspRed: at(13, 0.66), rest: at(13, 0.837), restEnd: at(13, 1),
    understood: at(14, 0.0), changed: at(16, 0.0), world: at(16, 0.55), end: seg.duration,
  };
}

// ---------- world-space targets (the claw's grip point is asked to be here) ----------
export function targets(c) {
  const REST = [1905, 905], READY = [1790, 600];
  const gG = add(SPOTS.greenOnRed, GREEN_GRIP_OFF), gR = add(SPOTS.redBase, RED_GRIP_OFF), gP = add(SPOTS.greenPlace, GREEN_GRIP_OFF);
  // grasp and release times: the action leads the word that names it by ~0.1-0.2 s ("action reads before sound")
  const tGripG = c.grasps - 0.12, tPlace = c.table - 0.18, tRelease = tPlace + 0.22, tGripR = c.graspRed - 0.15, tLiftR = tGripR + 0.28;
  const K = [
    [0, REST], [c.wake + 0.45, REST], [c.wakeEnd + 0.35, READY],
    [c.paperman - 0.15, [1585, 470]], [c.tree - 0.25, [1600, 470]], [c.tree + 0.35, [1660, 360]],          // points at the paper-man; lifts at "tree"
    [c.nothing - 0.1, [1540, 600]], [c.nothing + 0.5, [1540, 610]],                                        // hovers over the untouched stack: "moved nothing"
    [c.diagram + 0.1, [1760, 560]], [c.procedure, [1720, 520]], [c.insultEnd + 0.3, READY],
    [c.path + 0.45, READY], [c.notice - 0.15, [1453, 700]], [c.notice + 0.75, gR],                       // the planned reach: straight down onto the red grip
    [c.notice + 0.85, gR], [c.notice + 1.1, [1453, 735]], [c.notice + 1.45, gR], [c.notice + 1.7, gR],   // struck, bounces off, tries again
    [c.onTop + 0.15, [1453, 760]], [c.problem + 0.05, [1453, 760]], [c.problem + 0.85, READY],
    [c.obstacle + 0.15, READY], [c.obstacle + 0.75, [1455, 650]], [c.subgoal - 0.05, [1455, 650]], [c.clearTop + 0.5, READY],
    [c.moves + 0.05, READY], [c.moves + 0.75, [1452, 690]], [tGripG, gG],                                  // reach the green cube from above
    [tGripG + 0.25, gG], [tGripG + 0.95, [1520, 640]], [c.movesIt + 0.35, [1815, 900]], [tPlace, gP],       // lift, carry, set down
    [tRelease, gP], [tRelease + 0.45, [1790, 880]],
    [c.returns + 0.55, [1453, 860]], [tGripR, gR],                                                         // return, grasp the red block
    [tGripR + 0.22, gR], [tLiftR + 0.85, [1495, 865]], [c.rest + 0.6, [1505, 880]], [c.understood + 0.1, [1505, 884]],   // lift it, then rest holding it
    [c.understood + 1.3, [1430, 770]], [c.changed + 0.4, [1425, 772]], [c.world + 0.2, [1440, 745]], [c.end, [1442, 748]],              // presents it to the paper-man
  ];
  return { K, tGripG, tPlace, tRelease, tGripR, tLiftR, gG, gR, gP, READY, REST };
}
export function targetAt(T, t) {
  const K = T.K; if (t <= K[0][0]) return K[0][1].slice(); if (t >= K[K.length - 1][0]) return K[K.length - 1][1].slice();
  let i = 1; while (K[i][0] < t) i++; const [t0, a] = K[i - 1], [t1, b] = K[i]; const x = io(clamp((t - t0) / Math.max(1e-6, t1 - t0)));
  return [lerp(a[0], b[0], x), lerp(a[1], b[1], x)];
}

// ---------- two-bone IK with a pole vector (analytic) ----------
export function poleFor(S, lean) { return rot(add(S, [-203, -435]), S, lean); }   // up and a little forward: never collinear with any reach in this round
export function ik2(S, T, l1, l2, pole) {
  const v = sub(T, S), d0 = len(v), dmax = (l1 + l2) * REACH_MAX;
  // elbow interior angle limits -> minimum and maximum reach
  const dmin = Math.sqrt(l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(LIMITS.elbowMin)), dlim = Math.min(dmax, Math.sqrt(l1 * l1 + l2 * l2 - 2 * l1 * l2 * Math.cos(LIMITS.elbowMax)));
  const d = clamp(d0, dmin, dlim), a = Math.atan2(v[1], v[0]), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const side = Math.sign(v[0] * (pole[1] - S[1]) - v[1] * (pole[0] - S[0])) || 1;   // which side of S->T the pole is on
  const E = [S[0] + Math.cos(a + side * b) * l1, S[1] + Math.sin(a + side * b) * l1], u = d0 > 1e-6 ? [v[0] / d0, v[1] / d0] : [1, 0];
  const H = [S[0] + u[0] * d, S[1] + u[1] * d];
  const interior = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  return { E, H, reach: d / (l1 + l2), interior, residual: len(sub(T, H)) };
}
// numerical comparison (FABRIK, pole-seeded) — used only by the test to check the analytic solution
export function fabrik(S, T, l1, l2, pole, iters = 60) {
  let E = add(S, [(pole[0] - S[0]) * 0.2 + (T[0] - S[0]) * 0.5, (pole[1] - S[1]) * 0.2 + (T[1] - S[1]) * 0.5]), H = T.slice();
  for (let k = 0; k < iters; k++) {
    H = T.slice(); let d = sub(E, H), n = len(d); E = add(H, [d[0] / n * l2, d[1] / n * l2]);
    d = sub(E, S); n = len(d); E = add(S, [d[0] / n * l1, d[1] / n * l1]); d = sub(H, E); n = len(d); H = add(E, [d[0] / n * l2, d[1] / n * l2]);
  }
  return { E, H };
}

// ---------- the whole pose at time t ----------
export function makeRig(seg) {
  const c = cues(seg), T = targets(c), L = l => l;
  const greenSpan = [1307 + 8, 1603 - 8], greenTopGrip = SPOTS.greenOnRed[1] + GREEN_GRIP_OFF[1];
  const shoulderAt = lean => rot(SHOULDER0, PIVOT, lean);
  // counterbalance: the torso leans forward only as far as the reach needs, and back when it carries the heavy red block
  const leanFor = (tgt, load) => {
    let need = 0; const ok = lean => len(sub(tgt, shoulderAt(lean))) <= (L1 + L2) * REACH_MAX * 0.985;
    if (!ok(0)) { let lo = LIMITS.leanMin, hi = 0; if (!ok(lo)) need = lo; else { for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; } need = lo; } }
    return clamp(need + load, LIMITS.leanMin, LIMITS.leanMax);
  };
  // obstacle: while the green cube sits on the red block, the claw cannot pass below the green top inside its span
  const greenOnRed = t => t < T.tGripG;
  const constrain = (t, p) => (greenOnRed(t) && p[0] > greenSpan[0] - 60 && p[0] < greenSpan[1] + 60 && p[1] > greenTopGrip) ? [p[0], greenTopGrip] : p;
  // the moment the planned reach first meets the green cube (found by sampling the target path, once)
  const strikes = []; let was = false;
  for (let t = c.notice - 0.2; t < c.onTop + 0.5; t += 1 / 480) { const p = targetAt(T, t), on = p[1] >= greenTopGrip && p[0] > greenSpan[0] && p[0] < greenSpan[1]; if (on && !was) strikes.push(t); was = on; }
  const tBlock = strikes.length ? strikes[0] : null, tUnblock = c.onTop + 0.15;
  const smoothLean = t => {                      // lean follows the need with a short lag (a body has mass): average over 0.25 s
    let s = 0, n = 0; for (let k = -6; k <= 0; k++) { const tt = Math.max(0, t + k * 0.04); const tg = constrain(tt, targetAt(T, tt)); s += leanFor(tg, loadAt(tt)); n++; } return s / n;
  };
  const loadAt = t => {                          // lean back while bearing the red block (counterweight), slight for the green
    const g = (t > T.tGripG + 0.25 && t < T.tPlace) ? 0.012 : 0;
    const r = t > T.tLiftR - 0.2 ? 0.05 * clamp((t - T.tLiftR + 0.2) / 0.6) : 0;
    const slump = t < c.wake + 0.3 ? 0.03 : t < c.wakeEnd ? 0.03 * (1 - outE((t - c.wake - 0.3) / (c.wakeEnd - c.wake - 0.3))) : 0;   // dormant: slumped back
    return g + r + slump;
  };
  function pose(t) {
    const asked = targetAt(T, t), tgt = constrain(t, asked), lean = smoothLean(t), S = shoulderAt(lean), pole = poleFor(S, lean);
    const s = ik2(S, tgt, L1, L2, pole), residual = len(sub(asked, s.H));
    const blockedBy = (tBlock !== null && t >= tBlock && t < tUnblock && residual > 4) ? 'green' : null;
    // blocks
    const fa = Math.atan2(s.H[1] - s.E[1], s.H[0] - s.E[0]);
    const green = { base: SPOTS.greenOnRed.slice(), rot: 0, held: false, lift: 0 }, red = { base: SPOTS.redBase.slice(), rot: 0, held: false, lift: 0 };
    for (const ts of strikes) if (t >= ts && t < ts + 1.6 && t < T.tGripG) {   // struck from above: the cube rocks on the red block and settles
      const u = t - ts; green.rot += 0.07 * Math.exp(-u * 4.5) * Math.sin(u * 26); green.shift = (green.shift || 0) + 5 * Math.exp(-u * 8);
    }
    if (t >= T.tGripG && t < T.tPlace) { green.held = true; green.base = sub(s.H, GREEN_GRIP_OFF); green.rot = 0; }
    else if (t >= T.tPlace) { green.base = SPOTS.greenPlace.slice(); const u = t - T.tPlace; green.rot = 0; green.settle = Math.exp(-u * 10) * Math.sin(u * 30) * 4; }
    if (t >= T.tGripR) { red.held = true; red.base = sub(s.H, RED_GRIP_OFF); }
    green.lift = SPOTS.greenOnRed[1] - green.base[1]; red.lift = Math.max(0, SPOTS.redBase[1] - red.base[1]);
    if (t >= T.tPlace) green.lift = 0;
    return { t, asked, target: tgt, lean, S, E: s.E, H: s.H, pole, reach: s.reach, interior: s.interior, residual, blockedBy, forearmAngle: fa, green, red };
  }
  function contactsAt(t) {                       // contact states, the native vocabulary: touch, grip, bear, release, planted
    const k = [];
    if (tBlock !== null && t >= tBlock && t < tUnblock) { const q = pose(t); if (Math.abs(q.H[1] - greenTopGrip) < 1 && q.asked[1] > greenTopGrip + 1) k.push(['claw', 'green', 'touch (blocked)']); }
    if (t >= T.tGripG && t < T.tRelease) k.push(['claw', 'green', t < T.tGripG + 0.25 ? 'grip' : 'grip + bear']);
    if (t >= T.tRelease && t < T.tRelease + 0.3) k.push(['claw', 'green', 'release']);
    if (t >= T.tGripR) k.push(['claw', 'red', t < T.tLiftR ? 'grip' : 'grip + bear']);
    k.push(t < T.tGripG ? ['green', 'red', 'bear (on top)'] : t >= T.tPlace ? ['green', 'table', 'bear'] : ['green', 'air', 'carried']);
    k.push(t < T.tLiftR ? ['red', 'table', 'bear'] : ['red', 'air', 'lifted']);
    k.push(['feet', 'table', 'planted']);
    return k;
  }
  // the goal stack (SCION 48: states the Golem holds, not buttons it obeys)
  function goalsAt(t) {
    const g = [];
    if (t >= c.red + 0.35) g.push({ id: 'goal', label: 'GOAL', text: 'grasp(RED BLOCK)', status: t >= T.tLiftR - 0.1 ? 'done' : t >= T.tRelease + 0.3 ? 'active' : t >= c.subgoal ? 'waiting' : t >= (tBlock ?? 1e9) ? 'blocked' : t >= c.path ? 'active' : 'planned', t0: c.red + 0.35 });
    if (t >= (tBlock ?? 1e9) + 0.1) g.push({ id: 'obstacle', label: 'OBSTACLE', text: 'on(GREEN, RED)', status: t >= T.tGripG + 0.25 ? 'cleared' : 'present', t0: tBlock + 0.1, t1: T.tRelease + 0.3 });
    if (t >= c.subgoal) g.push({ id: 'sub', label: 'SUB-GOAL', text: 'clear-top(RED BLOCK)', status: t >= T.tRelease ? 'done' : t >= c.moves ? 'active' : 'pushed', t0: c.subgoal, t1: T.tRelease + 0.55 });
    return g;
  }
  return { c, T, tBlock, tUnblock, strikes, pose, contactsAt, goalsAt, shoulderAt, constants: { L1, L2, PIVOT, SHOULDER0, REACH_MAX, LIMITS, FEET, SPOTS, GREEN_GRIP_OFF, RED_GRIP_OFF } };
}
