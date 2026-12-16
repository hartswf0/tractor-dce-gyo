// films/onyx/M-12/R2/scene.js — M-12 R2 "Slab!" · SCION 33 Inverse Kinematics — Contact and Reach Swarm (support: SCION 84)
// Page 5 is the yard. The Foreman stays where the page drew him; Builder B is cut into nine pieces and solved every frame by
// rig.js (planted-foot locks, two-bone legs, a pelvis->elbow->hand reach chain, counterbalance). The word moves the stone:
// on "Slab!" the glass museum case shatters, the labels fall, and the stone goes from the stack to his hands to the wall.
import { makeRig, G, K } from './rig.js';

let I = {}, R, rig, rnd;
export async function setup(api) {
  R = await api.json('assets/rig.json'); rig = makeRig(api.seg, R);
  for (const n of ['plate.jpg', 'b_torso.png', 'b_fore.png', 'b_thigh.png', 'b_shin.png', 'b_foot.png', 'b_thigh_far.png', 'b_shin_far.png', 'b_foot_far.png',
    'slab.png', 'f_body.png', 'f_mouth.png', 'f_arm.png', 'f_upper.png', 'f_fore5.png', 'f_point.png', 'fx_balloon.png', 'fx_slab.png', 'fx_clank.png', 'fx_streak.png', 'inset_lever.png', 'cloud.png', 'mallet.png'])
    I[n.split('.')[0]] = await api.img('assets/' + n);
  rnd = api.rand(33);
  shards = Array.from({ length: 30 }, () => ({ u: rnd(), v: rnd(), vx: (rnd() - .5) * 900, vy: -300 - rnd() * 700, w: 14 + rnd() * 26, r: rnd() * 6, vr: (rnd() - .5) * 18, z: rnd() * 40, side: rnd() < .5 ? -1 : 1 }));
  puffs = Array.from({ length: 9 }, () => ({ a: rnd() * Math.PI * 2, d: .4 + rnd() * .6, s: .6 + rnd() * .6 }));
}
let shards, puffs;
const D2R = Math.PI / 180;

// ---------- camera: world (page-5 px) -> screen ----------
const PANEL = { x0: 75, x1: 2805, y0: 395, y1: 1555 };
function camera(t, api) {
  const C = rig.C, k = (a, b) => api.span(t, a, b, api.ease.inOut);
  // [scale, centre x, centre y]: wide = s .6128 (the whole yard, Foreman's face to the wall)
  let s = .655 + .02 * k(0.5, 13), cx = 1395 - 60 * k(0.5, 13), cy = 1010;
  const toward = (s2, cx2, cy2, a, b) => { const u = k(a, b); s = api.lerp(s, s2, u); cx = api.lerp(cx, cx2, u); cy = api.lerp(cy, cy2, u); };
  toward(.72, 1760, 1040, C.overThere - .5, C.overThere + .6);           // "my assistant over there"
  toward(.6128, 1590, 968, C.gesture - .05, C.gesture + 1.0);             // the yard: Foreman pointing, stack, Builder B, wall
  toward(.63, 1450, 975, C.inhale + .1, C.shout - .16);                   // he fills his chest: the frame leans in with him
  toward(.6128, 1590, 968, C.shout - .14, C.shout + .1);                  // and snaps back on the shout
  toward(.80, 1380, 1105, C.turnBack, C.turnBack + 1.1);                  // "Where ... was the naming?": the label on the ground
  toward(.655, 1240, 1010, C.turnBack + 2.6, C.turnBack + 3.6);          // the Foreman and the man he commands
  toward(.86, 1270, 1130, C.label - .6, C.label + .3);                    // "not a label stuck to the rock"
  toward(.66, 1180, 1010, C.mallet - .5, C.mallet + .2);                  // "just like this mallet"
  toward(.6128, 1590, 968, C.shout2 - .7, C.shout2 + .1);                 // second command, whole yard
  toward(.63, 1580, 980, C.faceBoss - .4, 52.3);
  const vw = 1280 / s, vh = 720 / s;
  cx = api.clamp(cx, PANEL.x0 + vw / 2, PANEL.x1 - vw / 2); cy = api.clamp(cy, PANEL.y0 + vh / 2, PANEL.y1 - vh / 2);
  // impact shake (world px), decays: shout, placements, mallet
  let sh = 0; for (const [tt, a] of [[C.shout, 7], [C.place1, 5], [C.place2, 5], [C.malletHit, 3], [C.shout2, 4]]) if (t > tt) sh += a * Math.exp(-(t - tt) * 9) * Math.sin((t - tt) * 70);
  return { s, x0: cx - vw / 2 + sh, y0: cy - vh / 2 + sh * .4 };
}

// ---------- drawing helpers ----------
const bx = name => R.builder[name].box;
function bone(ctx, img, box, Ar, Br, Aw, Bw, f) {                      // a cut piece hung from joint A to joint B (rest lengths kept)
  const rest = Math.atan2(Br[1] - Ar[1], f * (Br[0] - Ar[0])), w = Math.atan2(Bw.y - Aw.y, Bw.x - Aw.x);
  ctx.save(); ctx.translate(Aw.x, Aw.y); ctx.rotate(w - rest); ctx.scale(f * K, K); ctx.drawImage(img, box[0] - Ar[0], box[1] - Ar[1]); ctx.restore();
}
function slabAt(ctx, s, tint = 0) {                                     // slab: grip point at (x,y), rotated
  const b = R.slab.box; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.scale(K, K);
  ctx.drawImage(I.slab, b[0] - rig.GRIP.x, b[1] - rig.GRIP.y);
  if (tint) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(30,20,10,${tint})`; ctx.fillRect(b[0] - rig.GRIP.x, b[1] - rig.GRIP.y, b[2] - b[0], b[3] - b[1]); }
  ctx.restore();
}
function shadow(ctx, x, y, w, a) { ctx.save(); ctx.fillStyle = `rgba(25,15,5,${a})`; ctx.beginPath(); ctx.ellipse(x, y, w, w * .16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
function plaque(ctx, x, y, rot, text, sc = 1, alpha = 1) {              // a brass museum label, inked like the page
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= alpha;
  ctx.font = '700 30px "JetBrains Mono"'; const w = ctx.measureText(text).width + 34, h = 46;
  ctx.fillStyle = '#c8973c'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2d58a'; ctx.fillRect(-w / 2 + 5, -h / 2 + 5, w - 10, 5);
  ctx.fillStyle = '#3a2410'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  for (const sx of [-w / 2 + 9, w / 2 - 9]) { ctx.beginPath(); ctx.arc(sx, 0, 3, 0, Math.PI * 2); ctx.fillStyle = '#5a3a18'; ctx.fill(); }
  ctx.restore();
}
// a falling object: released at t0 from (x,y) with velocity, gravity, lands on floor y, bounces once, then lies
function fall(t, t0, x, y, vx, vy, floor, rot0, vr) {
  const g = 3000; let dt = Math.max(0, t - t0);
  const tl = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, floor - y))) / g;
  if (dt < tl) return { x: x + vx * dt, y: y + vy * dt + .5 * g * dt * dt, rot: rot0 + vr * dt, landed: false };
  const x1 = x + vx * tl, vb = -.25 * (vy + g * tl), d2 = dt - tl, tb = -2 * vb / g;
  if (d2 < tb) return { x: x1 + vx * .3 * d2, y: floor + vb * d2 + .5 * g * d2 * d2, rot: rot0 + vr * tl + vr * .3 * d2, landed: false, bounce: true };
  const rr = rot0 + vr * tl + vr * .3 * tb; return { x: x1 + vx * .3 * tb, y: floor, rot: Math.round(rr / Math.PI) * Math.PI + (rr % .3) * .2, landed: true, tl: t0 + tl };
}
function dust(ctx, t, t0, x, y, size, a = .5) {                        // a puff where something touched the ground: soft, low, spreading
  const u = (t - t0) / .8; if (u < 0 || u > 1) return;
  ctx.save(); for (const p of puffs) { const r = size * (.4 + 1.1 * Math.sqrt(u)) * p.s, dx = size * p.d * (.4 + 1.6 * u) * Math.cos(p.a) * 1.8, dy = -Math.abs(Math.sin(p.a)) * size * p.d * (.2 + .8 * u) - r * .25;
    const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(226,196,150,${a * .55 * (1 - u)})`); g.addColorStop(1, 'rgba(226,196,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function pop(t, a, b, over = .18) { if (t < a || t > b) return 0; const u = (t - a) / over; const sIn = u < 1 ? 1.18 * Math.sin(u * Math.PI / 2) + (u > .7 ? -.18 * (u - .7) / .3 : 0) : 1; return Math.max(0, sIn) * Math.min(1, (b - t) / .25); }
function piece(ctx, img, box, ax, ay, sc, alpha = 1, rot = 0) {         // a page piece scaled about its anchor (page coords)
  if (sc <= 0 || alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(ax, ay); ctx.rotate(rot); ctx.scale(sc, sc); ctx.drawImage(img, box[0] - ax, box[1] - ay); ctx.restore();
}

// ---------- Builder B ----------
function drawBuilder(ctx, p, t) {
  const f = p.f, B = R.builder, Jn = R.joints;
  // contact shadows: dark when a foot is down, fading as it lifts
  for (const L of [p.legs.far, p.legs.near]) shadow(ctx, L.ankle.x + f * 50 * K, G + 4, 70 * K * (1 - L.h / 90), .42 * (1 - L.h / 50));
  ctx.save(); ctx.translate(p.pel.x, 0); ctx.scale(Math.abs(p.fd), 1); ctx.translate(-p.pel.x, 0);   // the paper turn
  const leg = (L, sfx) => {
    bone(ctx, I['b_thigh' + sfx], B.b_thigh.box, Jn.hip, Jn.knee, L.hip, L.knee, f);
    bone(ctx, I['b_shin' + sfx], B.b_shin.box, Jn.knee, Jn.ankle, L.knee, L.ankle, f);
    const tx = L.ankle.x + Math.cos(L.pitch) * f * K * (Jn.toe[0] - Jn.ankle[0]) - Math.sin(L.pitch) * K * (Jn.toe[1] - Jn.ankle[1]);
    const ty = L.ankle.y + Math.sin(L.pitch) * f * K * (Jn.toe[0] - Jn.ankle[0]) + Math.cos(L.pitch) * K * (Jn.toe[1] - Jn.ankle[1]);
    bone(ctx, I['b_foot' + sfx], B.b_foot.box, Jn.ankle, Jn.toe, L.ankle, { x: tx, y: ty }, f);
  };
  leg(p.legs.far, '_far');
  bone(ctx, I.b_thigh, B.b_thigh.box, Jn.hip, Jn.knee, p.legs.near.hip, p.legs.near.knee, f);
  ctx.save(); ctx.translate(p.pel.x, p.pel.y); ctx.rotate(p.torso); ctx.scale(f * K, K); ctx.drawImage(I.b_torso, bx('b_torso')[0] - Jn.pelvis[0], bx('b_torso')[1] - Jn.pelvis[1]); ctx.restore();
  bone(ctx, I.b_shin, B.b_shin.box, Jn.knee, Jn.ankle, p.legs.near.knee, p.legs.near.ankle, f);
  { const L = p.legs.near, tx = L.ankle.x + Math.cos(L.pitch) * f * K * (Jn.toe[0] - Jn.ankle[0]) - Math.sin(L.pitch) * K * (Jn.toe[1] - Jn.ankle[1]);
    const ty = L.ankle.y + Math.sin(L.pitch) * f * K * (Jn.toe[0] - Jn.ankle[0]) + Math.cos(L.pitch) * K * (Jn.toe[1] - Jn.ankle[1]);
    bone(ctx, I.b_foot, B.b_foot.box, Jn.ankle, Jn.toe, L.ankle, { x: tx, y: ty }, f); }
  ctx.restore();
}
function drawFore(ctx, p) {                                             // forearm and hands: always in front of the stone they hold
  ctx.save(); ctx.translate(p.pel.x, 0); ctx.scale(Math.abs(p.fd), 1); ctx.translate(-p.pel.x, 0);
  bone(ctx, I.b_fore, R.builder.b_fore.box, R.joints.elbow, R.joints.hand, p.elbow, p.hand, p.f); ctx.restore();
}

// ---------- the Foreman: the page's own figure, mouth on the voice, an arm that commands ----------
// Repair (after independent critique): the page-5 arm was one rigid fist card, so "The Foreman gestures to a subordinate"
// had no hand to gesture with and the 15.5-21.5 s window held still. The arm is now a two-card chain (f_upper: shoulder->elbow,
// f_fore5: elbow->fist, both the page-5 arm split at the elbow) and, for the point, page 7's own pointing forearm (f_point),
// aimed every frame at a world-space target: Builder B's chest from rig.pose(t). gestureTrack() keys the chain; outside its
// window the old rigid arm is drawn exactly as before.
const AU0 = Math.atan2(885 - 795, 868 - 805), AF0 = Math.atan2(790 - 885, 985 - 868), LU = Math.hypot(868 - 805, 885 - 795), LF = Math.hypot(985 - 868, 790 - 885);
function gestureTrack(t, api) {                                           // -> {w, au, af (null = aim), mix, ext, lean, chest}
  const C = rig.C, T5 = api.lineAt(5).t0, sp = (a, b, e = api.ease.inOut) => api.span(t, a, b, e), bump = (a, d) => Math.sin(Math.PI * api.clamp((t - a) / d));
  const w = sp(T5 - .02, T5 + .4) * (1 - sp(C.shout + .6, C.shout + 1.4));
  // the point: raise and open (15.5-16.1, "The Foreman gestures"), hold on B, jab on "Builder B" (17.5, 17.7), withdraw (18.1-18.55)
  const pt = sp(T5 + .05, T5 + .6, api.ease.out) * (1 - sp(T5 + 2.62, T5 + 3.07));
  const mix = api.clamp((t - (T5 + .27)) / .12) * (1 - api.clamp((t - (T5 + 2.74)) / .1));
  const jab = bump(T5 + 1.98, .22) + .6 * bump(T5 + 2.2, .2);
  // the wind-up: fist cocked by the shoulder (18.3-18.7), then drawn further back while the chest fills (18.7-21.3)
  const ck = sp(T5 + 2.77, T5 + 3.22), deep = sp(T5 + 3.22, C.shout - .18, api.ease.inOut), punch = sp(C.shout - .14, C.shout + .02, api.ease.out);
  let au = 8 * D2R - jab * 6 * D2R, af = 'aim';
  if (pt < 1 || ck > 0) {                                                    // blend from the drawn fist to the point and on to the cocked fist
    const a0 = AU0 - 20 * D2R, f0 = AF0 - 20 * D2R;                         // where the rigid arm is when the gesture starts (pointing at him)
    au = api.lerp(a0, au, pt); af = { from: f0, to: 'aim', u: pt };
    if (ck > 0) { const auC = api.lerp(70, 86, deep) * D2R, afC = api.lerp(-96, -118, deep) * D2R; au = api.lerp(au, auC, ck); af = { from: af, to: afC, u: ck }; }
  }
  if (punch > 0) { au = api.lerp(au, -4 * D2R, punch); af = { from: af, to: -24 * D2R, u: punch }; }
  const lean = (2.6 * pt + 1.1 * jab) * D2R * (1 - ck) - 7 * D2R * deep * (1 - punch);
  const chest = deep * (1 - punch) + .35 * bump(T5 + 3.62, .9);                // a breath on "shouts
  return { w, au, af, mix, ext: 16 * jab, lean, chest, pt };
}
function foreman(ctx, t, api, p) {
  const C = rig.C, FJ = R.foreman_joints, FR = R.foreman, e = api.env('THE FOREMAN', t), k = (a, b, ea = api.ease.inOut) => api.span(t, a, b, ea);
  const bump = (a, d = .35) => Math.sin(Math.PI * api.clamp((t - a) / d));
  const g = gestureTrack(t, api);
  // body sway about the feet: breathe, point into it, rear back to fill the chest, throw the shout
  let lean = .35 * Math.sin(t * 1.7) * D2R + 1.2 * D2R * e * Math.sin(t * 5.3) + g.lean;
  lean += 2.4 * D2R * bump(C.shout - .05, .6) + 1.6 * D2R * bump(C.shout2 - .05, .5);
  lean += 1.4 * D2R * bump(C.malletHit - .1, .5);
  // arm (radians about the shoulder; + = down/back, - = up/forward)
  let arm = -6 * D2R * e;                                                   // stress beats on the voice
  arm += 12 * D2R * bump(0.55, .8);                                         // "My dear Bishop,"
  arm += -20 * D2R * k(C.overThere - .3, C.overThere + .25) * (1 - k(C.gesture + 1.6, C.gesture + 2.2));  // point at him (the chain takes over at 15.5)
  arm += -34 * D2R * k(C.shout - .12, C.shout) * (1 - k(C.shout + .5, C.shout + 1.4));                // the shout: punch
  arm += 18 * D2R * k(C.place1 + .05, C.place1 + .4) * (1 - k(C.turnBack + .8, C.turnBack + 1.6));     // "Now." presents the wall
  arm += 14 * D2R * Math.sin(Math.PI * k(C.cloudIn - 2.1, C.cloudIn - .45)) * Math.sin((t - 32) * 15);   // "I did not offer him a definition": wag
  arm += -24 * D2R * k(C.lever - .25, C.lever) * (1 - k(C.lever + .45, C.lever + .55)) + 62 * D2R * k(C.lever + .45, C.lever + .58, api.ease.in) * (1 - k(C.lever + 1.6, C.lever + 2.4));  // throw a lever
  arm += -32 * D2R * k(C.mallet - .2, C.mallet + .3) * (1 - k(C.malletHit - .2, C.malletHit)) + 40 * D2R * k(C.malletHit - .12, C.malletHit, api.ease.in) * (1 - k(C.malletHit + .5, C.malletHit + 1.3));
  arm += -34 * D2R * k(C.shout2 - .12, C.shout2) * (1 - k(C.shout2 + .4, C.shout2 + 1.2));
  arm += -14 * D2R * k(48.2, 48.6) * (1 - k(49.9, 50.4)) + 10 * D2R * bump(50.9, .35);
  const [fx, fy] = FJ.feet, sy = 1 + .028 * g.chest, sx = 1 + .012 * g.chest;   // the chest fills: the card swells a little about the feet
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(lean); ctx.scale(sx, sy); ctx.translate(-fx, -fy);
  ctx.drawImage(I.f_body, FR.f_body.box[0], FR.f_body.box[1]);
  const open = api.clamp((e - .06) * 3.2); if (open > 0) { ctx.save(); ctx.globalAlpha = open; ctx.drawImage(I.f_mouth, FR.f_mouth.box[0], FR.f_mouth.box[1]); ctx.restore(); }
  const [sx0, sy0] = FJ.shoulder;
  let fist;
  if (g.w <= 0) {                                                           // the drawn arm, one card, as before
    ctx.save(); ctx.translate(sx0, sy0); ctx.rotate(arm); ctx.translate(-sx0, -sy0);
    if (t > C.mallet - .15) {                                               // the mallet in his fist, head down: a tool held up
      const M = R.mallet, [gx, gy] = M.grip, a = api.clamp((t - (C.mallet - .15)) / .15);
      ctx.save(); ctx.translate(FJ.fist[0] - 8, FJ.fist[1] + 10); ctx.rotate(-1.25); ctx.scale(.9 * a, .9 * a); ctx.drawImage(I.mallet, M.box[0] - gx, M.box[1] - gy); ctx.restore();
    }
    ctx.drawImage(I.f_arm, FR.f_arm.box[0], FR.f_arm.box[1]);
    ctx.restore();
    fist = { x: sx0 + Math.cos(arm) * (FJ.fist[0] - sx0) - Math.sin(arm) * (FJ.fist[1] - sy0), y: sy0 + Math.sin(arm) * (FJ.fist[0] - sx0) + Math.cos(arm) * (FJ.fist[1] - sy0) };
  } else {                                                                  // the chain: upper arm about the shoulder, forearm about the elbow
    const au = api.lerp(AU0 + arm, g.au, g.w);
    const E = { x: sx0 + Math.cos(au) * LU, y: sy0 + Math.sin(au) * LU };
    // world-space target -> this card's frame (undo the lean and the swell about the feet)
    const Tw = { x: p.pel.x + 20, y: p.pel.y - 230 }, dx = Tw.x - fx, dy = Tw.y - fy, c = Math.cos(-lean), s = Math.sin(-lean);
    const Tl = { x: fx + (dx * c - dy * s) / sx, y: fy + (dx * s + dy * c) / sy };
    const aim = Math.atan2(Tl.y - E.y, Tl.x - E.x);
    const res = v => v === 'aim' ? aim : typeof v === 'number' ? v : api.lerp(res(v.from), res(v.to), v.u);
    const afg = res(g.af), af = api.lerp(AF0 + arm, afg, g.w);
    const fore = (img, box, pv, axis, scl, alpha, ext) => { if (alpha <= 0) return; ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(E.x + Math.cos(af) * ext, E.y + Math.sin(af) * ext); ctx.rotate(af - axis); ctx.scale(scl, scl); ctx.drawImage(img, box[0] - pv[0], box[1] - pv[1]); ctx.restore(); };
    const P = FR.f_point, axP = Math.atan2(P.tip[1] - P.elbow[1], P.tip[0] - P.elbow[0]);
    fore(I.f_fore5, FR.f_fore5.box, FR.f_fore5.elbow, AF0, 1, 1 - g.mix, g.ext);
    fore(I.f_point, P.box, P.elbow, axP, 1.12, g.mix, g.ext);
    ctx.save(); ctx.translate(sx0, sy0); ctx.rotate(au - AU0); ctx.drawImage(I.f_upper, FR.f_upper.box[0] - sx0, FR.f_upper.box[1] - sy0); ctx.restore();
    fist = { x: E.x + Math.cos(af) * LF, y: E.y + Math.sin(af) * LF };
  }
  ctx.restore();
  return { fist, lean };
}

// ---------- the round ----------
export function draw(ctx, t, api) {
  const C = rig.C, W = api.W, H = api.H, cam = camera(t, api), p = rig.pose(t);
  ctx.fillStyle = '#120d09'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.setTransform(cam.s, 0, 0, cam.s, -cam.x0 * cam.s, -cam.y0 * cam.s);
  ctx.drawImage(I.plate, 0, 0);

  // the wall: courses laid before the round (shadowed), each a slab from the same page
  shadow(ctx, rig.WALL_X, G + 6, 250, .45);
  for (let n = 0; n < rig.wall0; n++) slabAt(ctx, { ...rig.gripOnCourse(rig.WALL_X + (n % 2 ? 10 : -8), n), rot: rig.FLAT + (n % 2 ? .02 : -.015) }, .28 - n * .08);
  // the stack and the stones in motion
  const [A, Bs] = p.slabs;
  shadow(ctx, rig.STACK_X, G + 6, 220, .4 * (t < C.lift2 ? 1 : 0));
  const drawStone = s => { if (s.state === 'rest' || s.state === 'resist' || s.state === 'placed') slabAt(ctx, s, s.id === 'B' && s.state !== 'placed' ? .12 : 0); };
  drawStone(Bs); drawStone(A);

  // museum case: lowered over the stack on "frozen in glass", shattered by the shout
  const caseW = 520, caseH = 360, cx0 = rig.STACK_X - caseW / 2;
  if (t > C.glass - .5 && t < C.shatter) {
    const u = api.clamp((t - (C.glass - .5)) / .5), drop = u < 1 ? -700 * (1 - api.ease.in(u)) : -10 * Math.exp(-(t - C.glass) * 12) * Math.sin((t - C.glass) * 50);
    const y0 = G - caseH + drop; ctx.save();
    ctx.fillStyle = 'rgba(190,225,240,.20)'; ctx.fillRect(cx0, y0, caseW, caseH);
    ctx.strokeStyle = '#1e1a16'; ctx.lineWidth = 6; ctx.strokeRect(cx0, y0, caseW, caseH);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 5;
    for (const [a, b] of [[.08, .3], [.16, .38], [.62, .9]]) { ctx.beginPath(); ctx.moveTo(cx0 + caseW * a, y0 + caseH); ctx.lineTo(cx0 + caseW * b, y0); ctx.stroke(); }
    ctx.fillStyle = '#6a4a28'; ctx.fillRect(cx0 - 14, y0 - 16, caseW + 28, 18); ctx.strokeStyle = '#1e1a16'; ctx.lineWidth = 4; ctx.strokeRect(cx0 - 14, y0 - 16, caseW + 28, 18);
    ctx.restore();
  }
  // labels: museum plaques on things, knocked off by the shout; the SLAB label rides the stone until the stone moves
  const labelOn = (text, t0, x, y, rot, floor, vx) => {
    if (t < t0) return; const sc = pop(t, t0, 1e9, .2);
    if (t < C.shatter + .05) return plaque(ctx, x, y, rot, text, sc);
    const q = fall(t, C.shatter + .05, x, y, vx, -420, floor, rot, vx / 160); plaque(ctx, q.x, q.y, q.rot, text, 1);
  };
  labelOn('WALL', C.label1, rig.WALL_X - 10, rig.wallTop(0) + 60, -.03, G + 30, 260);
  labelOn('FOREMAN', C.label2, 700, 1080, .04, 1505, -160);
  labelOn('BUILDER B', rig.C.gesture + 2.0, 1905, 1150, -.05, G + 34, 330);
  // the SLAB label: stuck to stone A's face until the lift, then it drops onto stone B; when B goes, it drops into the dust
  // (SCION 84: the label is the object left behind; its two falls are the transfers that show what the word was not)
  if (t > C.label3) {
    const ax0 = rig.STACK_X - 40, ay0 = rig.A0.y + 8, onB = rig.B0.y + rig.HF.top + 14;
    let q;
    if (t < C.lift1 + .12) { q = { x: ax0, y: ay0, rot: -.02 }; plaque(ctx, q.x, q.y, q.rot, 'SLAB', pop(t, C.label3, 1e9, .2)); }
    else {
      const q1 = fall(Math.min(t, C.lift2 + .1), C.lift1 + .12, ax0, ay0, -60, -160, onB, -.02, -1.1);
      q = t < C.lift2 + .1 ? q1 : fall(t, C.lift2 + .1, q1.x, q1.y, -240, -260, G + 12, q1.rot, -3);
      plaque(ctx, q.x, q.y, q.rot, 'SLAB', 1);
      if (q.landed && t - q.tl < .7) dust(ctx, t, q.tl, q.x, q.y + 20, 30, .5);
    }
    const hl = api.pulse(t, C.label - .3, C.label + 2.2, .3);              // "not a label stuck to the rock": a ring around it
    if (hl > 0) { ctx.save(); ctx.globalAlpha = hl; ctx.strokeStyle = '#ff6b35'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(q.x, q.y, 110 + 8 * Math.sin(t * 8), 48, q.rot, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  }

  // Builder B, the stones he is holding, his hands
  const heldS = p.slabs.find(s => s.id === p.held && s.state !== 'rest' && s.state !== 'resist' && s.state !== 'placed');
  if (heldS) {                                                                // a held stone turns with him (paper turn) and casts a shadow below
    shadow(ctx, heldS.x, G + 6, 150 * Math.max(.3, 1 - (G - heldS.y) / 900), .25);
    ctx.save(); ctx.translate(p.pel.x, 0); ctx.scale(Math.abs(p.fd), 1); ctx.translate(-p.pel.x, 0); slabAt(ctx, heldS); ctx.restore();
  }
  drawBuilder(ctx, p, t);
  drawFore(ctx, p);

  // contact dust: every foot landing, the stone leaving the stack, the stone landing on the wall
  for (const nm of ['near', 'far']) for (const [tl, x] of rig.steps[nm]) if (tl > 0) dust(ctx, t, tl, x + p.f * 40 * K, G + 2, 26, .45);
  dust(ctx, t, C.lift1, rig.STACK_X, rig.A0.y + 60, 50, .5);
  dust(ctx, t, C.lift2, rig.STACK_X, G, 60, .55);
  dust(ctx, t, C.place1, rig.WALL_X, rig.gripOnCourse(0, rig.wall0).y + 70, 80, .7);
  dust(ctx, t, C.place2, rig.WALL_X, rig.gripOnCourse(0, rig.wall0 + 1).y + 70, 80, .7);

  // glass shards from the case, thrown by the word, landing in the dust in front of the stack
  if (t >= C.shatter) for (const s of shards) {
    const x0 = cx0 + s.u * caseW, y0 = G - caseH + s.v * caseH, q = fall(t, C.shatter, x0, y0, s.vx, s.vy, G + s.z, s.r, s.vr);
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = 'rgba(205,235,245,.55)'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s.w / 2, s.w * .3); ctx.lineTo(s.w * .5, s.w * .4 * s.side); ctx.lineTo(0, -s.w * .6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  // the Foreman (foreground, page scale) and his effects
  const fm = foreman(ctx, t, api, p);
  // "Slab!": the page's own balloon, the streak of the word crossing the yard, the impact letters landing on the man it moves
  const bl = pop(t, C.shout - .04, C.shout + 1.7, .14) + .8 * pop(t, C.shout2 - .04, C.shout2 + 1.0, .12);
  piece(ctx, I.fx_balloon, R.fx_balloon.box, 905, 625, bl, 1, -.04 * Math.sin(t * 40) * Math.exp(-(t - C.shout) * 6));
  for (const [t0, dur] of [[C.shout + .02, 1.1], [C.shout2 + .02, .8]]) {
    const u = (t - t0) / .22; if (u > 0 && t < t0 + dur + .4) {
      const b = R.fx_streak.box, a = Math.min(1, (t0 + dur + .4 - t) / .4); ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(b[0], b[1] - 40, (b[2] - b[0]) * Math.min(1, u), b[3] - b[1] + 80); ctx.clip();
      ctx.drawImage(I.fx_streak, b[0], b[1]); ctx.restore();
      const sl = pop(t, t0 + .2, t0 + dur + .2, .12); piece(ctx, I.fx_slab, R.fx_slab.box, 1560, 760, sl * (t0 > 30 ? .8 : 1), 1, .05 * Math.sin((t - t0) * 30) * Math.exp(-(t - t0) * 4));
    }
  }
  // "I threw a lever": CLANK at the fist, the page's own inset of the valve swinging into the corner, its handle shaken
  const clankAt = (x, y, sc) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(-.12); ctx.drawImage(I.fx_clank, R.fx_clank.box[0] - 1300, R.fx_clank.box[1] - 690); ctx.restore(); };
  clankAt(fm.fist.x + 70, fm.fist.y + 120, 1.3 * pop(t, C.lever + .52, C.lever + 1.5, .1));
  const ins = pop(t, C.lever - .15, C.lever + 2.9, .22);
  if (ins > 0) { const b = R.inset_lever.box, ax = cam.x0 + 1150 / cam.s, ay = cam.y0 + 140 / cam.s, sc = ins * .32 / cam.s;
    ctx.save(); ctx.translate(ax, ay); ctx.scale(sc, sc); ctx.rotate(.05 * Math.sin((t - C.lever) * 12) * Math.exp(-(t - C.lever) * 1.5));
    ctx.drawImage(I.inset_lever, -(b[2] - b[0]) / 2, -(b[3] - b[1]) / 2); ctx.restore(); }
  clankAt(fm.fist.x + 40, fm.fist.y + 170, 1.1 * pop(t, C.malletHit, C.malletHit + .9, .08));
  // "I did not paint a mental image": the thought he never needed rises over Builder B and bursts
  if (t > C.cloudIn && t < C.cloudPop + .5) {
    const b = R.cloud.box, ax = p.pel.x + 30, ay = p.pel.y - 400;
    if (t < C.cloudPop) { const sc = pop(t, C.cloudIn, C.cloudPop + 1, .25) * .62; ctx.save(); ctx.translate(ax, ay); ctx.scale(sc, sc); ctx.drawImage(I.cloud, -(b[2] - b[0]) / 2, -(b[3] - b[1]) / 2); ctx.restore();
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.fillStyle = '#f3ead6'; ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ax - 60 + i * 18, ay + 150 + i * 40, (12 - i * 3) * sc / .62, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    else { const u = (t - C.cloudPop) / .5; ctx.save(); ctx.strokeStyle = `rgba(40,30,20,${1 - u})`; ctx.lineWidth = 5;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = 80 + 160 * u, r1 = r0 + 50; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * r0, ay + Math.sin(a) * r0 * .7); ctx.lineTo(ax + Math.cos(a) * r1, ay + Math.sin(a) * r1 * .7); ctx.stroke(); }
      ctx.restore(); }
  }
  ctx.restore();

  // grade: warm the yard, darken the corners
  api.vignette(ctx, .42);
  // the round's mark, top left, quiet
  api.text(ctx, 'R2 · SLAB!', 26, 40, { size: 15, font: 'JetBrains Mono', weight: 700, color: 'rgba(255,107,53,.85)' });
}
