// films/onyx/M-12/R2/rig.js — the contact-and-reach rig for Builder B, the slab and the wall. Pure math: no canvas, no clock.
// Used by scene.js (to draw) and by probe.mjs (to measure). Everything is a function of t (seconds) and of two data files:
//   assets/rig.json — joint positions of every cut piece in page-5 pixels (the rest pose is the page's own drawing)
//   seg.json        — the voice timing; every cue below is an offset from a spoken line's start, never a typed second
//
// Coordinates: WORLD = page-5 pixels (the plate is page 5). x right, y down. The ground Builder B walks on is y = G.
// Typed primitives (SCION 33's native language):
//   target   {x, y}                       a world-space target a limb end must reach
//   limit    {lo, hi} (radians)            joint-angle limit (torso lean, elbow, knee)
//   pole     +1 | -1                       which side the middle joint bends to (knee forward, elbow up)
//   contact  {name, kind, t0, t1, x, y}     contact states: plant, grip, bear, resist, release, place, slip, touch
//   lock     a planted foot: its ankle is a world-space constant between land and lift
//   residual |solved end - target|, world px; reported per frame by probe.mjs

export const K = 0.72;          // Builder B is drawn at 0.72 of his page size: he stands deeper in the yard than the Foreman
export const G = 1320;          // ground line under Builder B, the stack and the wall (page-5 px)
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const span = (t, a, b) => sm((t - a) / (b - a));
const ang = (x, y) => Math.atan2(y, x);
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

// ---------- solvers ----------
// analytic two-bone: root a, target t, bone lengths l1 l2, pole = sign of cross(mid - a, t - a). Returns mid, end, residual.
export function ik2(ax, ay, tx, ty, l1, l2, pole) {
  const dx = tx - ax, dy = ty - ay, d0 = Math.hypot(dx, dy), d = clamp(d0, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = ang(dx, dy), b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  // cross(mid-a, t-a) = l1*d*sin(a - (a+s*b)) = -s*l1*d*sin(b) -> s = -pole
  const s = -pole, mx = ax + Math.cos(a + s * b) * l1, my = ay + Math.sin(a + s * b) * l1;
  const ex = ax + Math.cos(a) * d, ey = ay + Math.sin(a) * d;
  return { mx, my, ex, ey, res: Math.hypot(tx - ex, ty - ey), reach: d0 / (l1 + l2) };
}
// pole vector: the middle joint goes to the side of the root->target line that a world-space pole point is on
export function poleSide(ax, ay, tx, ty, px, py) { return -Math.sign((tx - ax) * (py - ay) - (ty - ay) * (px - ax)) || 1; }
// numerical two-bone (cyclic coordinate descent), the comparison solver probe.mjs runs against ik2
export function ccd2(ax, ay, tx, ty, l1, l2, pole, a1 = -1.2, a2 = 0.6, iters = 40) {
  for (let k = 0; k < iters; k++) {
    let mx = ax + Math.cos(a1) * l1, my = ay + Math.sin(a1) * l1;
    let ex = mx + Math.cos(a1 + a2) * l2, ey = my + Math.sin(a1 + a2) * l2;
    a2 += wrap(ang(tx - mx, ty - my) - ang(ex - mx, ey - my));
    if (Math.sign(Math.sin(a2)) !== Math.sign(-pole) && Math.abs(Math.sin(a2)) > 1e-4) a2 = -a2;   // keep the pole side
    mx = ax + Math.cos(a1) * l1; my = ay + Math.sin(a1) * l1; ex = mx + Math.cos(a1 + a2) * l2; ey = my + Math.sin(a1 + a2) * l2;
    a1 += wrap(ang(tx - ax, ty - ay) - ang(ex - ax, ey - ay));
  }
  const mx = ax + Math.cos(a1) * l1, my = ay + Math.sin(a1) * l1, ex = mx + Math.cos(a1 + a2) * l2, ey = my + Math.sin(a1 + a2) * l2;
  return { mx, my, ex, ey, res: Math.hypot(tx - ex, ty - ey) };
}

export function makeRig(seg, R) {
  const L = i => seg.lines.find(l => l.i === i);
  const T4 = L(4).t0, T5 = L(5).t0, T6 = L(6).t0, T7 = L(7).t0, T8 = L(8).t0, T9 = L(9).t0;
  const J = R.joints, P = p => ({ x: p[0], y: p[1] });
  const pel = P(J.pelvis), hipR = P(J.hip), kneeR = P(J.knee), ankR = P(J.ankle), heelR = P(J.heel), toeR = P(J.toe), elbR = P(J.elbow), handR = P(J.hand);
  const sole = (heelR.y + toeR.y) / 2;
  // bone lengths in world px
  const LT = K * Math.hypot(kneeR.x - hipR.x, kneeR.y - hipR.y), LS = K * Math.hypot(ankR.x - kneeR.x, ankR.y - kneeR.y);
  const L1 = K * Math.hypot(elbR.x - pel.x, elbR.y - pel.y), L2 = K * Math.hypot(handR.x - elbR.x, handR.y - elbR.y);
  const ANK_H = K * (sole - ankR.y);                       // ankle height above the sole
  const PEL_H = K * (sole - pel.y);                        // pelvis height standing as drawn
  const HIP_DX = K * (hipR.x - pel.x);                     // near hip sits this far forward of the pelvis pivot
  // rest directions (facing right, page drawing)
  const A1 = ang(elbR.x - pel.x, elbR.y - pel.y), A2 = ang(handR.x - elbR.x, handR.y - elbR.y);
  const ARM_POLE = Math.sign((elbR.x - pel.x) * (handR.y - pel.y) - (elbR.y - pel.y) * (handR.x - pel.x));      // -1 as drawn: elbow out
  const LEG_POLE = Math.sign((kneeR.x - hipR.x) * (ankR.y - hipR.y) - (kneeR.y - hipR.y) * (ankR.x - hipR.x));  // +1 as drawn: knee forward
  const mirrorAng = (a, f) => f > 0 ? a : Math.PI - a;     // a rest direction seen in a mirrored (facing-left) puppet
  const LIM = { lean: { lo: -14 * D2R, hi: 100 * D2R }, elbow: { lo: -10 * D2R, hi: 175 * D2R }, knee: { lo: 0, hi: 150 * D2R } };

  // ---------- the slab and the wall (world objects with state) ----------
  const hull = R.slab.hull.map(p => ({ x: p[0], y: p[1] })); const GRIP = { x: 2045, y: 560 };
  const FLAT = 20.5 * D2R, CARRY = 9 * D2R;               // slab lying flat (its top face level) / carried overhead
  const hullY = rot => { let lo = 1e9, hi = -1e9; for (const p of hull) { const dx = K * (p.x - GRIP.x), dy = K * (p.y - GRIP.y), y = dx * Math.sin(rot) + dy * Math.cos(rot); lo = Math.min(lo, y); hi = Math.max(hi, y); } return { top: lo, bot: hi }; };
  const HF = hullY(FLAT), COURSE = 0.62 * (HF.bot - HF.top);   // one slab course: each stone hides the top face of the one below
  const gripOnCourse = (cx, n) => ({ x: cx, y: G - HF.bot - n * COURSE });      // grip point of a flat slab whose bottom sits n courses up
  const STACK_X = 1330, WALL_X = 2330, PLINTH = 110;     // the museum plinth the stack is displayed on
  const wall0 = 3;                                         // courses the wall has before the round starts

  // ---------- cue times (offsets from spoken lines; see seg.json) ----------
  const C = {
    glass: T4 + 7.25, label1: T4 + 10.25, label2: T4 + 10.95, label3: T4 + 11.55, overThere: T4 + 13.7,
    gesture: T5 + 0.15, inhale: T5 + 3.2, shout: T6 + 0.06, shatter: T6 + 0.3,
    step1: T7 + 0.1, bend1: T7 + 1.3, grip1: T7 + 2.1, lift1: T7 + 2.5, shoulder1: T7 + 3.85, turn1: T7 + 3.95, march1: T7 + 4.5, place1: T8 - 0.06,
    release1: T8 + 0.3, turnBack: T9 + 0.05, walkBack: T9 + 0.3, cloudIn: T9 + 4.75, cloudPop: T9 + 6.1, lever: T9 + 6.6,
    label: T9 + 9.4, mallet: T9 + 11.2, malletHit: T9 + 12.6, shout2: T9 + 14.15, bend2: T9 + 14.3, grip2: T9 + 14.85, lift2: T9 + 15.05,
    turn2: T9 + 16.0, march2: T9 + 16.3, place2: T9 + 17.75, release2: T9 + 18.0, stepBack: T9 + 18.6, faceBoss: T9 + 20.3,
  };

  // ---------- contact timeline: foot plants (ankle x when planted; t = landing time; swing before it) ----------
  // facing: -1 = looking left (toward the Foreman and the stack), +1 = right (toward the wall)
  const SW = 0.34;                                          // swing duration of one step
  const W1 = [C.march1, C.march1 + 0.33, C.march1 + 0.66, C.march1 + 0.99];
  const steps = {
    near: [[0, 1742], [C.step1 + 0.62, 1560], [W1[0] + SW, 1690], [W1[2] + SW, 2070], [C.walkBack + 0.36 + SW, 1920], [C.walkBack + 1.0 + SW, 1572],
      [C.march2 + SW, 1700], [C.march2 + 0.62 + SW, 2070], [C.stepBack + SW, 1955], [C.faceBoss + 0.1 + SW, 1940]],
    far: [[0, 1836], [C.step1 + 0.30, 1652], [W1[1] + SW, 1860], [W1[3] + SW, 2185], [C.walkBack + 0.04 + SW, 2050], [C.walkBack + 0.68 + SW, 1760], [C.walkBack + 1.3 + SW, 1662],
      [C.march2 + 0.31 + SW, 1870], [C.march2 + 0.93 + SW, 2185], [C.stepBack + 0.32 + SW, 2050]],
  };
  const turns = [[-1, -1e9], [1, C.turn1], [-1, C.turnBack], [1, C.turn2], [-1, C.faceBoss]];   // [facing, start]; a turn takes 0.3 s
  const TURN = 0.3;
  function facing(t) {
    let f = -1, fd = -1;
    for (const [nf, t0] of turns) if (t >= t0) { const u = (t - t0) / TURN; if (u >= 1) { f = nf; fd = nf; } else { f = u < .5 ? -nf : nf; fd = -nf * Math.cos(Math.PI * sm(u)); } }
    return { f, fd: Math.sign(fd || 1) * Math.max(0.06, Math.abs(fd)) };
  }
  function foot(name, t) {                                  // ankle x, lift height, pitch, planted?
    const S = steps[name]; let i = 0; while (i + 1 < S.length && S[i + 1][0] - SW <= t) i++;
    const [tl, x] = S[i];
    if (i + 1 < S.length) { const [tn, xn] = S[i + 1]; if (t > tn - SW && t < tn) { const u = (t - (tn - SW)) / SW; return { x: lerp(x, xn, sm(u)), h: Math.sin(Math.PI * u) * 38 * K / .72, pitch: Math.sin(Math.PI * u) * 0.35 * (u < .5 ? 1 : -0.6), planted: false, land: tn }; } }
    return { x, h: 0, pitch: 0, planted: true, land: tl };
  }

  // ---------- slab states ----------
  // slab A: the top of the stack -> wall course wall0;  slab B: the bottom of the stack -> wall course wall0+1
  const A0 = { x: STACK_X, y: gripOnCourse(0, 1).y - PLINTH }, B0 = { x: STACK_X, y: gripOnCourse(0, 0).y - PLINTH };
  const A1w = gripOnCourse(WALL_X, wall0), B1w = gripOnCourse(WALL_X, wall0 + 1);
  function carryGrip(pose) { return { x: pose.pel.x + pose.f * K * (handR.x - pel.x), y: pose.pel.y + K * (handR.y - pel.y) }; }  // hands overhead, as drawn

  // keyed body intentions (not solved): crouch depth, torso lean when not reaching, forearm angle when idle, reach weight
  function intent(t, f) {
    // crouch: extra pelvis drop (world px)
    let crouch = 0;
    crouch += 40 * span(t, C.inhale, C.shout) * (1 - span(t, C.shout, C.shout + .25));                       // ready
    crouch += 70 * span(t, C.bend1, C.grip1 - .1) * (1 - span(t, C.lift1, C.shoulder1 - .3));             // squat to the top slab
    crouch += 10 * Math.sin(Math.PI * span(t, C.grip1, C.lift1));                                         // the strain: he sinks as it resists
    crouch += 45 * Math.sin(Math.PI * span(t, C.place1 - .35, C.release1 + .2));                            // lower onto the wall
    crouch += 150 * span(t, C.bend2, C.grip2 - .05) * (1 - span(t, C.lift2, C.turn2 - .15));               // deeper: the bottom slab
    crouch += 12 * Math.sin(Math.PI * span(t, C.grip2, C.lift2 + .1));
    crouch += 60 * Math.sin(Math.PI * span(t, C.place2 - .4, C.release2 + .3));
    crouch += 14 * Math.sin(Math.PI * span(t, C.malletHit - .05, C.malletHit + .45));                       // flinch at the mallet
    // reach weight: 1 when the hands are bound to a slab grip (approach, grip, lift, place)
    const reachW = Math.max(span(t, C.bend1, C.grip1 - .25) * (1 - span(t, C.release1, C.release1 + .45)),
                            span(t, C.bend2, C.grip2 - .2) * (1 - span(t, C.release2, C.release2 + .45)));
    // forearm when free: rest (holding up) = 0; idle = hanging (+155 deg relative)
    const idle = 155 * D2R, wipe = Math.sin(t * 9) * .25;
    let fore = idle;
    fore -= 35 * D2R * Math.sin(Math.PI * span(t, C.overThere, C.overThere + 1.2));                          // he notices: hands up a little
    if (t > C.stepBack && t < C.faceBoss) fore += wipe * span(t, C.stepBack, C.stepBack + .3) * (1 - span(t, C.faceBoss - .5, C.faceBoss));
    const lean = (4 * Math.sin(Math.PI * span(t, C.inhale, C.shout + .4)) - 3 * Math.sin(Math.PI * span(t, C.shout, C.shout + .5))) * D2R;
    return { crouch, reachW, fore, lean };
  }

  // the slab A/B world state and the grip target the hands are bound to
  function slabs(t, poseNoSlab) {
    const out = [];
    const st = (gripStart, liftT, shoulderT, placeT, releaseT, from, to, turnT) => {
      if (t < liftT) return { x: from.x, y: from.y, rot: FLAT, state: t < gripStart ? 'rest' : 'resist', bound: t >= gripStart };
      if (t < shoulderT) {                                  // heave: ground -> chest -> overhead; the path is the plan, hands follow it
        const u = (t - liftT) / (shoulderT - liftT), c = carryGrip(poseNoSlab);
        const chest = { x: lerp(from.x, c.x, .75), y: lerp(from.y, c.y, .45) };
        const v = sm(u), p = v < .5 ? { x: lerp(from.x, chest.x, v * 2), y: lerp(from.y, chest.y, sm(v * 2)) } : { x: lerp(chest.x, c.x, (v - .5) * 2), y: lerp(chest.y, c.y, sm((v - .5) * 2)) };
        return { ...p, rot: lerp(FLAT, CARRY, v), state: 'bear', bound: true, plan: true };
      }
      if (t < placeT - .45) { const c = carryGrip(poseNoSlab); return { x: c.x, y: c.y, rot: CARRY, state: 'carry', bound: true, rel: true }; }
      if (t < placeT) {                                     // lower onto the wall: overhead -> course top
        const u = sm((t - (placeT - .45)) / .45), c = carryGrip(poseNoSlab);
        return { x: lerp(c.x, to.x, u), y: lerp(c.y, to.y, u) - 30 * Math.sin(Math.PI * u), rot: lerp(CARRY, FLAT, u), state: 'place', bound: true, plan: true };
      }
      return { x: to.x, y: to.y, rot: FLAT, state: t < releaseT ? 'set' : 'placed', bound: t < releaseT + .35 };
    };
    out.push({ id: 'A', liftT: C.lift1, ...st(C.grip1, C.lift1, C.shoulder1, C.place1, C.release1, A0, A1w, C.turn1) });
    out.push({ id: 'B', liftT: C.lift2, ...st(C.grip2, C.lift2, C.turn2 - .1, C.place2, C.release2, B0, B1w, C.turn2) });
    return out;
  }

  // ---------- the whole pose at t ----------
  function solveBody(t, pelX, f, it, handTarget) {
    // feet (planted ankles are locks)
    const fn = foot('near', t), ff = foot('far', t);
    const ank = { near: { x: fn.x, y: G - ANK_H - fn.h }, far: { x: ff.x, y: G - ANK_H - ff.h } };
    const hipN = x => x + f * HIP_DX, hipF = x => x - f * HIP_DX * .8;
    // pelvis height: standing height minus crouch, then lowered until both legs reach their ankles (no stretched leg, no lifted lock)
    let py = G - PEL_H + it.crouch;
    const reach = (hx, a) => a.y - Math.sqrt(Math.max(0, (LT + LS - 2) ** 2 - (a.x - hx) ** 2));
    py = Math.max(py, reach(hipN(pelX), ank.near), reach(hipF(pelX), ank.far));
    const pelv = { x: pelX, y: py };
    // arm chain (pelvis -> elbow -> hand): reach the target if bound, else forward kinematics from intent
    const a1r = mirrorAng(A1, f), a2r = mirrorAng(A2, f);
    let torso = f * it.lean, foreAbs, elbow, hand, res = 0, reachRatio = 0;
    const fkFore = a2r + f * it.fore;
    if (handTarget && handTarget.rel) handTarget = { x: pelv.x + f * K * (handR.x - pel.x), y: pelv.y + K * (handR.y - pel.y) };
    if (handTarget && it.reachW > 0) {
      const s = ik2(pelv.x, pelv.y, handTarget.x, handTarget.y, L1, L2, poleSide(pelv.x, pelv.y, handTarget.x, handTarget.y, pelv.x + f * 400, pelv.y - 500));   // elbow pole: up and forward
      let tIK = wrap(ang(s.mx - pelv.x, s.my - pelv.y) - a1r);
      const leanIK = clamp(f * tIK, LIM.lean.lo, LIM.lean.hi); tIK = f * leanIK;
      torso = lerp(torso, tIK, it.reachW);
      elbow = { x: pelv.x + Math.cos(a1r + torso) * L1, y: pelv.y + Math.sin(a1r + torso) * L1 };
      const fIK = ang(handTarget.x - elbow.x, handTarget.y - elbow.y);
      foreAbs = fkFore + wrap(fIK - fkFore) * it.reachW;
      hand = { x: elbow.x + Math.cos(foreAbs) * L2, y: elbow.y + Math.sin(foreAbs) * L2 };
      res = Math.hypot(hand.x - handTarget.x, hand.y - handTarget.y); reachRatio = s.reach;
    } else {
      elbow = { x: pelv.x + Math.cos(a1r + torso) * L1, y: pelv.y + Math.sin(a1r + torso) * L1 };
      foreAbs = fkFore; hand = { x: elbow.x + Math.cos(foreAbs) * L2, y: elbow.y + Math.sin(foreAbs) * L2 };
    }
    // legs
    const legs = {};
    for (const [nm, hx, a, fo] of [['near', hipN(pelv.x), ank.near, fn], ['far', hipF(pelv.x), ank.far, ff]]) {
      const hip = { x: hx, y: pelv.y }, s = ik2(hip.x, hip.y, a.x, a.y, LT, LS, poleSide(hip.x, hip.y, a.x, a.y, hip.x + f * 400, hip.y + 150));   // knee pole: forward
      legs[nm] = { hip, knee: { x: s.mx, y: s.my }, ankle: { x: s.ex, y: s.ey }, target: a, res: s.res, planted: fo.planted, pitch: fo.pitch * f, h: fo.h, land: fo.land };
    }
    return { pel: pelv, torso, elbow, hand, foreAbs, legs, res, reachRatio, f, a1r, a2r };
  }

  function pose(t) {
    const { f, fd } = facing(t), it = intent(t, f);
    // pelvis x follows the feet (between them, a little ahead when walking)
    const fn = foot('near', t), ff = foot('far', t); let pelX = (fn.x + ff.x) / 2 + f * 8;
    // first pass without the slab, to know where "overhead" is
    let body = solveBody(t, pelX, f, { ...it, reachW: 0 }, null);
    const S = slabs(t, body); const held = S.find(s => s.bound && s.state !== 'rest');
    let target = null;
    if (held) target = held.rel ? { rel: true } : { x: held.x, y: held.y };
    else if (it.reachW > 0) { const s = t < C.release1 + 1 ? S[0] : S[1]; target = { x: s.x, y: s.y }; }
    // counterbalance: shift the pelvis back so the body+slab centre of mass stays over the feet
    // the weight is his only once the slab leaves the ground: before that the stack is a support, after placing the wall is
    const borne = !!held && ['bear', 'carry', 'place'].includes(held.state);
    const cbW = borne ? span(t, held.liftT, held.liftT + .25) : 0;
    let shift = 0, com = 0;
    for (let k = 0; k < 3; k++) {
      body = solveBody(t, pelX + shift, f, it, target);
      const torsoC = { x: body.pel.x + Math.sin(body.torso) * 160 * K * 1, y: body.pel.y - 220 * K };
      const carried = held && held.state !== 'placed' && held.state !== 'set' && held.state !== 'rest';
      const mT = 1, mL = .6, mS = carried ? .9 : 0;
      com = (torsoC.x * mT + body.pel.x * mL + (carried ? (body.hand.x) : 0) * mS) / (mT + mL + mS);
      const mid = (Math.min(fn.x, ff.x) + Math.max(fn.x, ff.x)) / 2 + f * 20;
      if (!fn.planted || !ff.planted) break;               // in a step the body is meant to fall forward onto the next foot
      shift += clamp(-(com - mid) * .5, -40, 40) * cbW;
    }
    const lo = Math.min(fn.x, ff.x) - 40 * K, hi = Math.max(fn.x, ff.x) + 40 * K;
    // the slabs drawn where they are: a held slab sits at the hand (contact is drawn, never the plan)
    const slabsOut = S.map(s => (s.bound && s.state !== 'rest' && s.state !== 'placed' && s.state !== 'resist') ? { ...s, x: body.hand.x, y: body.hand.y, planX: s.x, planY: s.y } : s);
    return { t, f, fd, ...body, slabs: slabsOut, com, support: { lo, hi }, comMargin: Math.min(com - lo, hi - com), borne, target, held: held ? held.id : null };
  }

  // wall: courses before the round + placed slabs (as they land, they are part of the wall)
  function wallTop(t) { let n = wall0; if (t >= C.place1) n++; if (t >= C.place2) n++; return G - n * COURSE; }

  return { pose, facing, foot, steps, C, K, G, PLINTH, A0, B0, LT, LS, L1, L2, ANK_H, LIM, GRIP, FLAT, COURSE, HF, STACK_X, WALL_X, wall0, wallTop, gripOnCourse, LEG_POLE, ARM_POLE, A1, A2, hullY };
}
