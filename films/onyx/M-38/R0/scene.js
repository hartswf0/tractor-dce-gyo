// M-38 R0 "Bell: the dusty road" — SCION 2 Lotte Reiniger, Articulated Shadow Theater (support: SCION 5 Norstein multiplane haze).
// A backlit glass-table stage: black cut-paper puppets with pinned joints (rig.js), stacked glass planes of haze, the voice as clock.
import * as R from './rig.js';

let X, EV, sky, farPlane, midPlane, LG, LP, LX, motes;
const W = 1280, H = 720;
const INK = '#0a0705', FAR_INK = '#2c1b11', MID = '#4a2b19', MID_DARK = '#2b170d';
const COL_PRODUCER = '#ffb347', COL_PARASITE = '#6fc3ff', HOUSE = '#ff6b35';

const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const poly = (c, pts) => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
function smooth(c, pts) {                     // closed outline through midpoints: cut-paper curves without a vector editor
  const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(i); c.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } c.closePath();
}
function limb(c, L, r0, r1, b0 = 0, b1 = 0) {  // a tapered limb piece from its pin (0,0) to the next pin (L,0)
  c.moveTo(0, -r0); c.quadraticCurveTo(L * 0.45, -(r0 + r1) / 2 - b0, L, -r1); c.arc(L, 0, r1, -Math.PI / 2, Math.PI / 2);
  c.quadraticCurveTo(L * 0.5, (r0 + r1) / 2 + b1, 0, r0); c.arc(0, 0, r0, Math.PI / 2, Math.PI * 1.5); c.closePath();
}
function at(c, x, y, a, fn) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); fn(c); c.fill(); c.restore(); }
function gapAt(c, x, y, a, fn, w = 5) {      // a thin negative-space cut around a piece, so a hand over a rock or a body stays readable
  c.save(); c.translate(x, y); c.rotate(a); c.globalCompositeOperation = 'destination-out'; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); fn(c); c.stroke(); c.restore();
}

// ---------- replacement profiles: the giant's hands (wrist at 0,0, fingers along +x, palm side +y) ----------
const GHAND = {
  flat: { palm: [[-4, -14], [14, -16], [34, -14], [52, -9], [66, -3], [70, 3], [64, 8], [44, 9], [24, 9], [4, 10], [-8, 4]], thumb: [[6, -12], [20, -24], [32, -33], [39, -30], [31, -19], [20, -12]] },
  open: { palm: [[-4, -14], [18, -16], [40, -12], [56, -4], [62, 8], [58, 18], [50, 14], [48, 6], [36, 8], [20, 10], [2, 10], [-8, 4]], thumb: [[6, -12], [22, -22], [34, -25], [37, -18], [24, -10]] },
  reach: { palm: [[-4, -12], [20, -14], [36, -9], [40, 6], [20, 12], [-4, 10]],
    fingers: [[[30, -10], [54, -30], [62, -31], [60, -24], [38, -2]], [[34, -5], [70, -8], [73, -1], [38, 3]], [[32, 3], [62, 16], [60, 23], [30, 10]]], thumb: [[8, -11], [18, -34], [25, -38], [27, -30], [18, -8]] },
  claw: { palm: [[-4, -12], [24, -14], [44, -8], [56, 2], [56, 16], [48, 22], [44, 18], [46, 8], [36, 6], [20, 10], [-4, 10]], thumb: [[8, -11], [26, -24], [38, -20], [42, -10], [35, -10], [26, -13]] },
  fist: { palm: [[-4, -13], [22, -16], [40, -12], [49, -2], [47, 12], [34, 19], [14, 16], [-4, 10]], thumb: [[14, -15], [33, -14], [44, -4], [38, 2], [28, -6], [16, -6]] },
  grip: { palm: [[-6, -10], [20, -14], [44, -12], [64, -2], [78, 14], [86, 34], [86, 52], [80, 60], [74, 54], [76, 38], [68, 22], [52, 10], [30, 6], [8, 8], [-6, 6]], thumb: [[4, 2], [-6, 14], [-14, 30], [-14, 44], [-6, 41], [-4, 28], [6, 14]] },
};
function giantHand(c, x, y, a, shape, gap) {
  const h = GHAND[shape] || GHAND.flat, parts = [h.palm, ...(h.fingers || [])];
  if (gap) { gapAt(c, x, y, a, cc => smooth(cc, h.thumb), 5); parts.forEach(p => gapAt(c, x, y, a, cc => smooth(cc, p), 4)); }
  at(c, x, y, a, cc => { parts.forEach(p => smooth(cc, p)); smooth(cc, h.thumb); });
}

// ---------- THE PRODUCER (giant) ----------
const TORSO = [[-38, 10], [-42, -18], [-24, -46], [6, -62], [22, -70], [30, -64], [44, -80], [54, -74], [70, -90], [80, -84], [100, -98], [112, -92], [134, -104], [148, -98], [170, -104],
  [182, -96], [204, -94], [214, -86], [236, -78], [262, -52], [276, -26], [276, 6], [266, 32], [244, 48], [200, 58], [150, 66], [104, 62], [64, 56], [24, 50],
  [14, 56], [6, 74], [-4, 56], [-14, 76], [-22, 54], [-32, 68], [-38, 46], [-44, 30]];
const GHEAD = [[-14, 14], [-24, -14], [-16, -44], [6, -60], [36, -64], [62, -54], [80, -38], [92, -28], [90, -20], [96, -10], [114, 6], [110, 14], [98, 16], [96, 22], [84, 24], [44, 24], [24, 34], [-6, 30]];
const GJAW = [[-6, -4], [40, 0], [52, 2], [56, 12], [50, 22], [46, 34], [40, 26], [34, 42], [28, 30], [20, 40], [14, 28], [4, 30], [-6, 14]];
function drawGiant(c, g, t) {
  const d = R.GD;
  const legPieces = (L, ink) => { c.fillStyle = ink;
    at(c, L.kn[0], L.kn[1], L.sa, cc => limb(cc, d.LSH, 21, 12, 6, -2));
    at(c, L.an[0], L.an[1], L.fa, cc => smooth(cc, [[-10, -12], [10, -15], [34, -10], [46, -3], [44, 6], [22, 12], [0, 14], [-12, 6]]));
    at(c, L.hip[0], L.hip[1], L.ta, cc => limb(cc, d.LTH, 30, 21, 4, 4)); };
  const armPieces = (A, ink, gap) => { c.fillStyle = ink;
    at(c, A.sh[0], A.sh[1], A.ua, cc => limb(cc, d.LUA, 26, 19, 8, 3));
    at(c, A.e[0], A.e[1], A.fa, cc => limb(cc, d.LFA, 19, 13, 5, 2));
    giantHand(c, A.wr[0], A.wr[1], A.ha, A.shape, gap); };
  legPieces(g.farLeg, FAR_INK); armPieces(g.far, FAR_INK, false);
  // the boulder (a shadow object: separated from hands by a cut gap)
  c.fillStyle = INK; at(c, g.rock.x, g.rock.y, g.rock.a, cc => smooth(cc, [[-46, 6], [-40, -24], [-16, -44], [14, -46], [38, -30], [47, -2], [42, 26], [20, 44], [-14, 45], [-38, 30]]));
  c.fillStyle = INK; legPieces(g.nearLeg, INK);
  at(c, g.hip[0], g.hip[1], g.torsoA, cc => smooth(cc, TORSO));
  // head on its neck pin, jaw on its own pin
  const [nx, ny] = g.neck;
  at(c, nx, ny, g.headA, cc => smooth(cc, GHEAD));
  c.save(); c.translate(nx, ny); c.rotate(g.headA); c.translate(40, 18); c.rotate(g.jawRel); c.beginPath(); smooth(c, GJAW); c.fill(); c.restore();
  armPieces(g.near, INK, true);
  // eye: a cut hole the backlight comes through
  c.save(); c.translate(nx, ny); c.rotate(g.headA); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.ellipse(76, -14, 7, 3.2, 0.15, 0, Math.PI * 2); c.fill(); c.restore();
}

// ---------- THE PARASITE (drawn in his own frame: forward = +x, then mirrored to face left) ----------
const PTORSO = [[-8, -10], [10, -13], [40, -12], [60, -19], [78, -17], [88, -7], [88, 4], [80, 10], [64, 14], [50, 9], [36, 3], [22, 6], [8, 12], [-6, 9]];
const PHEAD_C = [[2, -8], [14, -18], [30, -24], [46, -20], [56, -10], [58, 2], [54, 12], [46, 17], [41, 16], [38, 22], [24, 41], [22, 37], [22, 27], [19, 25], [16, 22], [13, 24], [9, 20], [4, 14], [2, 6]];
const PHEAD_O = [[2, -8], [14, -18], [30, -24], [46, -20], [56, -10], [58, 2], [54, 12], [46, 17], [41, 16], [38, 22], [24, 41], [22, 37], [22, 27], [19, 25], [13, 13], [9, 24], [3, 20], [1, 14], [2, 6]];
function drawParasite(c, p, t) {
  const d = R.PD, S = d.S;
  const leg = (L, ink) => { c.fillStyle = ink;
    at(c, L.hip[0], L.hip[1], L.ta, cc => limb(cc, d.LTH * S, 7, 5, 1, 2));
    at(c, L.kn[0], L.kn[1], L.sa, cc => limb(cc, d.LSH * S, 5, 3.5, 0, 2.5));
    at(c, L.an[0], L.an[1], L.fa, cc => smooth(cc, [[-6, -4], [8, -5], [24, -1], [30, -6], [29, 1], [20, 4], [-4, 4]])); };
  const arm = (A, ink, gap) => { c.fillStyle = ink; c.strokeStyle = ink;
    at(c, A.sh[0], A.sh[1], A.ua, cc => limb(cc, d.LUA * S, 5.5, 4, 1, 1));
    at(c, A.e[0], A.e[1], A.fa, cc => limb(cc, d.LFA * S, 4, 3, 0.5, 0.5));
    at(c, A.wr[0], A.wr[1], A.ha, cc => smooth(cc, [[-2, -4], [d.LP * S + 2, -4], [d.LP * S + 3, 3], [-2, 4]]));
    const chains = [...A.fingers, A.thumb];
    if (gap) { c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
      chains.forEach(ch => { c.beginPath(); c.moveTo(ch[0][0], ch[0][1]); ch.slice(1).forEach(q => c.lineTo(q[0], q[1])); c.stroke(); }); c.restore(); }
    c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
    chains.forEach((ch, i) => { c.lineWidth = i === 2 ? 3.4 : 2.8; c.beginPath(); c.moveTo(ch[0][0], ch[0][1]); ch.slice(1).forEach(q => c.lineTo(q[0], q[1])); c.stroke(); }); };
  leg(p.farLeg, FAR_INK); arm(p.far, FAR_INK, false);
  c.fillStyle = INK; leg(p.nearLeg, INK);
  // ragged cloak hanging from the shoulders, hem stirred by the walk
  const sw = k => 4 * R.noise(t * 2.2 + k, 13) + (t < 17.6 ? 3 : 1) * Math.sin(t * 6 + k);
  at(c, p.hip[0], p.hip[1], p.spineA, cc => smooth(cc, [[86, -8], [70, -24], [44, -30], [16, -32], [-14, -30 + sw(1)], [-34, -26 + sw(2)], [-26, -20], [-40, -16 + sw(3)], [-24, -12], [-34, -6 + sw(4)], [-12, -6], [0, -10], [40, -14], [80, -6]]));
  at(c, p.hip[0], p.hip[1], p.spineA, cc => smooth(cc, PTORSO));
  // head: replacement profiles (mouth shut / open) on the neck pin
  const [hx, hy] = p.neck; c.save(); c.translate(hx, hy); c.rotate(p.headA); c.rotate(Math.PI / 2); c.scale(1, 1);
  // head frame: x = forward, y = down (so PHEAD's [along, forward] become [forward, -along])
  c.beginPath(); smooth(c, (p.mouth > 0.5 ? PHEAD_O : PHEAD_C).map(([a, f]) => [f, -a])); c.fill();
  // hair: wisps of cut paper at the back of the skull
  c.lineCap = 'round'; c.strokeStyle = INK;
  for (let k = 0; k < 4; k++) { const ph = R.noise(t * 1.3 + k * 1.7, 31) * 4; c.lineWidth = 2.6 - k * 0.4; c.beginPath(); c.moveTo(-14 + k * 3, -44 + k * 6); c.quadraticCurveTo(-30 - k * 4, -52 + k * 7 + ph, -42 - k * 5, -40 + k * 9 + ph * 1.6); c.stroke(); }
  // ear
  c.beginPath(); c.ellipse(-8, -26, 6, 9, -0.2, 0, Math.PI * 2); c.fill();
  // eye: shut = a lashed slit; open = a ring with a pupil (negative space)
  c.globalCompositeOperation = 'destination-out';
  if (p.eye < 0.5) { c.lineWidth = 1.8; c.beginPath(); c.arc(9, -42, 5, 0.25, Math.PI - 0.25); c.stroke(); }
  else { const r = 4 + 2.6 * p.eye; c.beginPath(); c.arc(9, -40, r, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = INK; c.beginPath(); c.arc(10.5, -40, 2.1, 0, Math.PI * 2); c.fill(); }
  c.restore();
  c.fillStyle = INK; arm(p.near, INK, true);
}

// ---------- props: emblems on threads, the Tantalus vine, the banquet ----------
const EMB = {
  matter: (c, holes) => { if (!holes) poly(c, [[0, -34], [30, -17], [30, 17], [0, 34], [-30, 17], [-30, -17]]); else { c.moveTo(0, 1); c.lineTo(-29, -16); c.moveTo(0, 1); c.lineTo(29, -16); c.moveTo(0, 1); c.lineTo(0, 33); } },
  energy: (c, holes) => { if (!holes) smooth(c, [[0, -40], [8, -22], [20, -30], [18, -10], [28, 2], [24, 20], [12, 32], [-12, 32], [-24, 20], [-26, 0], [-16, -14], [-14, 2], [-4, -18]]); else smooth(c, [[2, -8], [10, 8], [8, 22], [-6, 24], [-12, 12], [-6, 2]]); },
  infra: (c, holes) => { if (!holes) { poly(c, [[-46, -22], [46, -22], [46, -14], [40, -14], [40, 26], [-40, 26], [-40, -14], [-46, -14]]); }
    else { for (const x of [-24, 0, 24]) { c.moveTo(x - 9, 27); c.lineTo(x - 9, 6); c.arc(x, 6, 9, Math.PI, 0); c.lineTo(x + 9, 27); c.closePath(); } c.rect(-36, -12, 72, 3); } },
  information: (c, holes) => { if (!holes) { c.rect(-30, -26, 60, 52); c.ellipse(-30, 0, 7, 30, 0, 0, Math.PI * 2); c.ellipse(30, 0, 7, 30, 0, 0, Math.PI * 2); }
    else for (let i = 0; i < 5; i++) c.rect(-20, -18 + i * 8.5, i % 2 ? 30 : 40, 3); },
  voice: (c, holes) => { if (!holes) { poly(c, [[-34, -6], [6, -24], [10, -24], [10, 24], [6, 24], [-34, 6]]); c.rect(-42, -4, 10, 8);
      for (const r of [22, 34]) { c.moveTo(10 + r * Math.cos(-0.7), r * Math.sin(-0.7)); c.arc(10, 0, r, -0.7, 0.7); c.arc(10, 0, r - 5, 0.7, -0.7, true); c.closePath(); } } },
  superstructure: (c, holes) => { if (!holes) { c.moveTo(-34, 30); c.lineTo(-34, -6); c.lineTo(-28, -30); c.lineTo(-22, -6); c.lineTo(-16, -6); c.arc(0, -6, 16, Math.PI, 0); c.lineTo(22, -6); c.lineTo(28, -30); c.lineTo(34, -6); c.lineTo(34, 30); c.closePath(); c.moveTo(0, -22); c.lineTo(2, -34); c.lineTo(-2, -34); c.closePath(); }
    else { c.moveTo(-7, 30); c.lineTo(-7, 14); c.arc(0, 14, 7, Math.PI, 0); c.lineTo(7, 30); c.closePath(); c.rect(-30, 4, 5, 9); c.rect(25, 4, 5, 9); } },
};
function emblemState(t, tLand, tOut) {      // dropped on a thread, swinging to rest, later hoisted away
  if (t < tLand - 0.4 || t > tOut + 0.5) return null;
  const drop = R.clamp((t - (tLand - 0.4)) / 0.4), y = -170 * (1 - (drop < 1 ? R.ease.in(drop) : 1));
  const s = Math.max(0, t - tLand), swing = drop < 1 ? 0.05 : 0.22 * Math.exp(-2.6 * s) * Math.sin(s * 8.5);
  const up = R.clamp((t - tOut) / 0.5), y2 = -230 * R.ease.in(up);
  return { dy: y + y2, rot: swing + 0.02 * Math.sin(t * 1.3 + tLand), alpha: 1 };
}

// ---------- the stage: backlit glass planes ----------
function buildSky() {
  const c = mk(), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a140a'); g.addColorStop(0.45, '#8a4a22'); g.addColorStop(0.72, '#d68f4c'); g.addColorStop(0.78, '#c77a3e'); g.addColorStop(1, '#3a1d0e');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = x.createRadialGradient(700, 470, 20, 700, 470, 640); r.addColorStop(0, 'rgba(255,214,150,0.85)'); r.addColorStop(0.35, 'rgba(240,160,90,0.35)'); r.addColorStop(1, 'rgba(60,25,10,0)');
  x.fillStyle = r; x.fillRect(0, 0, W, H);
  return c;
}
function hills(x, base, amp, seed, col, w = W + 200) {
  x.fillStyle = col; x.beginPath(); x.moveTo(-100, H);
  for (let i = -100; i <= w; i += 8) x.lineTo(i, base - amp * (0.6 + 0.4 * R.noise(i * 0.004, seed)) - amp * 0.35 * R.noise(i * 0.013, seed + 3));
  x.lineTo(w, H); x.closePath(); x.fill();
}
function buildFar() {
  const c = mk(); c.width = W + 200; const x = c.getContext('2d');
  hills(x, 468, 70, 2, 'rgba(120,62,32,0.55)');
  // a palace far off on the right ridge (the superstructure the road leads to)
  x.fillStyle = 'rgba(110,56,30,0.7)'; x.beginPath(); const px = 1345, py = 420;
  x.rect(px - 40, py - 20, 80, 30); x.moveTo(px - 16, py - 20); x.arc(px, py - 20, 16, Math.PI, 0); x.rect(px - 52, py - 46, 8, 50); x.rect(px + 44, py - 46, 8, 50);
  x.moveTo(px - 52, py - 46); x.lineTo(px - 48, py - 60); x.lineTo(px - 44, py - 46); x.moveTo(px + 44, py - 46); x.lineTo(px + 48, py - 60); x.lineTo(px + 52, py - 46); x.fill();
  return c;
}
function buildMid() {
  const c = mk(); c.width = W + 200; const x = c.getContext('2d');
  hills(x, 520, 46, 7, 'rgba(88,44,22,0.85)');
  // two dead trees on the middle glass
  const tree = (tx, ty, s) => { x.strokeStyle = 'rgba(70,34,16,0.95)'; x.lineCap = 'round';
    const br = (bx, by, a, L, w, n) => { const ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L; x.lineWidth = w; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke();
      if (n > 0) { br(ex, ey, a - 0.45, L * 0.7, w * 0.65, n - 1); br(ex, ey, a + 0.38, L * 0.62, w * 0.6, n - 1); } };
    br(tx, ty, -Math.PI / 2, 60 * s, 9 * s, 4); };
  tree(90, 505, 1.0); tree(1440, 500, 0.8);
  return c;
}
function banquet(c, glow) {
  // the plinth (a raised rock shelf beside the road) and the feast on it
  c.fillStyle = MID; c.beginPath(); poly(c, [[716, 556], [724, 500], [718, 470], [732, 432], [728, 404], [746, 388], [778, 380], [806, 384], [842, 376], [880, 382], [920, 377], [958, 386], [976, 402], [972, 428], [986, 452], [982, 494], [994, 556]]); c.fill();
  c.fillStyle = 'rgba(30,16,8,0.35)'; c.beginPath(); poly(c, [[760, 556], [770, 470], [800, 430], [790, 400], [812, 396], [826, 440], [812, 500], [820, 556]]); poly(c, [[900, 556], [912, 480], [940, 440], [960, 448], [948, 500], [952, 556]]); c.fill();
  c.fillStyle = MID_DARK; c.beginPath();
  c.rect(752, 336, 222, 9);                                                               // tabletop
  poly(c, [[762, 345], [770, 345], [776, 376], [766, 376]]); poly(c, [[956, 345], [964, 345], [960, 376], [950, 376]]);   // legs
  c.moveTo(752, 345); c.quadraticCurveTo(800, 360, 860, 346); c.quadraticCurveTo(920, 360, 974, 345); c.closePath();     // cloth swag
  smooth(c, [[790, 336], [786, 318], [800, 306], [824, 304], [836, 312], [846, 306], [852, 312], [840, 322], [838, 336]]);   // roast fowl
  c.rect(800, 296, 3, 12); c.rect(826, 296, 3, 10);                                        // drumstick tips
  poly(c, [[868, 336], [864, 326], [872, 322], [870, 296], [862, 284], [882, 284], [874, 296], [876, 322], [884, 326], [880, 336]]);   // goblet
  for (const [gx, gy] of [[906, 326], [916, 326], [926, 326], [911, 316], [921, 316], [916, 306]]) { c.moveTo(gx + 6, gy); c.arc(gx, gy, 6, 0, Math.PI * 2); }   // grapes in a bowl
  smooth(c, [[896, 336], [900, 328], [934, 328], [938, 336]]);
  smooth(c, [[944, 336], [946, 322], [958, 316], [968, 322], [970, 336]]);                 // bread loaf
  poly(c, [[764, 336], [766, 300], [770, 300], [772, 336]]); poly(c, [[954, 316], [955, 292], [958, 292], [959, 316]]);   // candles
  c.fill();
  // candle flames: small bright cut-outs
  c.fillStyle = `rgba(255,226,160,${0.55 + 0.4 * glow})`; for (const [fx, fy] of [[768, 294], [956.5, 286]]) { c.beginPath(); c.ellipse(fx, fy, 2.4, 5, 0, 0, Math.PI * 2); c.fill(); }
}
function vine(c, v, t) {
  if (v.y < -60) return;
  c.save(); c.translate(v.x, v.y); c.rotate(v.sway);
  c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -4); c.bezierCurveTo(8, -90, -14, -200, 6, -330); c.stroke();
  c.fillStyle = INK; c.beginPath();
  const leaf = (lx, ly, a, s) => { c.save(); c.translate(lx, ly); c.rotate(a); c.scale(s, s); smooth(c, [[0, 0], [10, -9], [26, -10], [40, 0], [26, 10], [10, 9]]); c.restore(); };
  // grapes: a hanging triangle of berries
  for (let row = 0; row < 5; row++) for (let k = 0; k <= 4 - row; k++) { const gx = (k - (4 - row) / 2) * 11, gy = 34 - row * 9 + (4 - row) * 0; c.moveTo(gx + 6, gy - (4 - row) * 0); c.arc(gx, 4 + row * 9 + 0, 6, 0, Math.PI * 2); }
  c.fill(); c.beginPath(); leaf(2, -8, -0.4, 1.1); leaf(-2, -40, Math.PI + 0.5, 0.9); leaf(4, -90, -0.6, 0.8); leaf(-3, -150, Math.PI + 0.3, 0.8); c.fill();
  // a pear on its own stem, swinging a beat behind
  const ps = 0.15 * Math.sin(t * 2.3 + 1);
  c.save(); c.translate(-6, -20); c.rotate(ps); c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, 26); c.stroke(); c.beginPath(); c.translate(-18, 26); smooth(c, [[0, -2], [5, 4], [9, 18], [4, 28], [-6, 28], [-10, 18], [-5, 4]]); c.fill(); c.restore();
  c.restore();
}
function road(c) {
  c.beginPath(); c.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 6) c.lineTo(x, R.ground(x)); c.lineTo(W + 10, H); c.closePath();
  const g = c.createLinearGradient(0, R.GY - 6, 0, H); g.addColorStop(0, '#7a4c2a'); g.addColorStop(0.06, '#5a3820'); g.addColorStop(0.28, '#241409'); g.addColorStop(1, '#0b0705');
  c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(214,160,100,0.55)'; c.lineWidth = 2; c.beginPath(); for (let x = -10; x <= W + 10; x += 6) (x === -10 ? c.moveTo(x, R.ground(x) + 1) : c.lineTo(x, R.ground(x) + 1)); c.stroke();
}
function foreground(c) {
  c.fillStyle = INK;
  const tuft = (x, y, s, n) => { c.beginPath(); c.moveTo(x - 30 * s, y); for (let i = 0; i <= n; i++) { const a = -Math.PI + (i + 0.5) / (n + 1) * Math.PI; c.lineTo(x + Math.cos(a) * 18 * s, y + Math.sin(a) * (30 + 26 * ((i * 7) % 3)) * s); c.lineTo(x + Math.cos(a) * 6 * s + (i - n / 2) * 4 * s, y); } c.lineTo(x + 30 * s, y); c.closePath(); c.fill(); };
  tuft(30, 720, 1.6, 7); tuft(1240, 720, 1.4, 6); tuft(120, 724, 0.9, 5);
  c.beginPath(); smooth(c, [[1120, 724], [1128, 700], [1160, 690], [1196, 704], [1204, 724]]); c.fill();
  // the Parasite's stone, too heavy for him
  const sx = R.PX0 - R.STONE.u, sy = R.ground(sx); c.beginPath(); smooth(c, [[sx - 22, sy + 2], [sx - 20, sy - 22], [sx - 4, sy - 40], [sx + 16, sy - 34], [sx + 23, sy - 12], [sx + 20, sy + 2]]); c.fill();
}
function haze(c, x, y, rx, ry, a, col = '232,170,110') {
  if (a <= 0.005) return; const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = g; c.fillRect(x - rx, y - rx, rx * 2, rx * 2); c.restore();
}
function shake(t) {
  let dx = 0, dy = 0; for (const [ts, A] of [[X.cue.slam, 9], [X.cue.collapse, 6]]) { const s = t - ts; if (s >= 0 && s < 0.7) { const e = A * Math.exp(-6 * s); dx += e * Math.sin(s * 70); dy += e * Math.cos(s * 53); } } return [dx, dy];
}

export async function setup(api) {
  X = R.xsheet(api.seg.lines); EV = R.contactEvents(X, api.fps, api.frames);
  sky = buildSky(); farPlane = buildFar(); midPlane = buildMid(); LG = mk(); LP = mk(); LX = mk();
  const rnd = api.rand(38); motes = Array.from({ length: 70 }, () => ({ x: rnd() * (W + 80), y: 180 + rnd() * 400, v: 6 + rnd() * 18, r: 0.8 + rnd() * 2.2, ph: rnd() * 10, a: 0.12 + rnd() * 0.25 }));
}

export function draw(ctx, t, api) {
  const tp = R.onTwos(t);                                   // puppets on twos; light and dust on ones
  const g = R.giantPose(tp, X), p = R.paraPose(tp, X), v = R.vinePose(tp, X);
  const cue = X.cue;
  // camera: a slow push toward whoever the words are about, plus the shock of the boulder and the fall
  const focus = R.key(t, [[0, 520], [12, 560], [15.2, 640], [26.9, 700]]), zoom = R.key(t, [[0, 1.0], [26.9, 1.045]]);
  const [sx, sy] = shake(t);
  const cam = (c, par) => { c.translate(W / 2 + sx * par, H / 2 + sy * par); c.scale(1 + (zoom - 1) * par, 1 + (zoom - 1) * par); c.translate(-W / 2 - (focus - 640) * 0.18 * par, -H / 2); };

  // glass 0: backlight
  ctx.drawImage(sky, 0, 0);
  const tant = R.span(t, cue.tantalus, cue.tantalus + 0.8, R.ease.inOut) * (1 - 0.35 * R.span(t, cue.reach, cue.reach + 0.8));
  haze(ctx, 860, 330, 260, 200, 0.18 + 0.32 * tant, '255,214,150');
  // glass 1: far hills and the palace
  ctx.save(); cam(ctx, 0.35); ctx.drawImage(farPlane, -100 - t * 1.2, 0); ctx.restore();
  for (let i = 0; i < 3; i++) haze(ctx, ((i * 520 + t * (10 + i * 5)) % (W + 600)) - 300, 440 + i * 30, 380, 70, 0.16);
  // glass 2: middle ground
  ctx.save(); cam(ctx, 0.6); ctx.drawImage(midPlane, -100 - t * 2, 0); ctx.restore();
  // glass 3: the banquet beside the road
  ctx.save(); cam(ctx, 0.85);
  haze(ctx, 860, 320, 200, 120, 0.12 + 0.45 * tant, '255,222,160');
  banquet(ctx, tant);
  haze(ctx, 860, 360, 240, 120, 0.62 * (1 - R.span(t, cue.tantalus - 0.1, cue.tantalus + 0.9)), '214,150,96');
  ctx.restore();

  // glass 4: the road and the puppets
  ctx.save(); cam(ctx, 1);
  road(ctx);
  // emblems on threads (props layer, with cut holes)
  const E = [
    ['matter', 140, cue.matter, cue.strength - 1.0, 'MATTER', COL_PRODUCER], ['energy', 290, cue.energy, cue.strength - 0.95, 'ENERGY', COL_PRODUCER], ['infra', 440, cue.infra, cue.strength - 0.9, 'INFRASTRUCTURE', COL_PRODUCER],
    ['information', 900, cue.information, cue.eyes - 0.75, 'INFORMATION', COL_PARASITE], ['voice', 1040, cue.voice1, cue.eyes - 0.7, 'VOICE', COL_PARASITE], ['superstructure', 1180, cue.superstructure, cue.eyes - 0.65, 'SUPERSTRUCTURE', COL_PARASITE]];
  const lx = LX.getContext('2d'); lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); const labels = [];
  for (const [name, ex, tl, to, label, col] of E) {
    const s = emblemState(t, tl, to); if (!s) continue; const ey = 168 + s.dy;
    lx.strokeStyle = 'rgba(20,12,8,0.8)'; lx.lineWidth = 1.2; lx.beginPath(); lx.moveTo(ex, -10); lx.lineTo(ex, ey - 44); lx.stroke();
    lx.save(); lx.translate(ex, ey - 40); lx.rotate(s.rot); lx.translate(0, 40); lx.scale(1.3, 1.3); lx.fillStyle = INK; lx.beginPath(); EMB[name](lx, false); lx.fill();
    lx.globalCompositeOperation = 'destination-out'; lx.beginPath(); EMB[name](lx, true); if (name === 'matter') { lx.lineWidth = 3; lx.stroke(); } else lx.fill(); lx.restore();
    labels.push([label, ex, ey - 70, col, R.clamp((t - tl + 0.1) / 0.25) * (1 - R.clamp((t - to) / 0.3))]);
  }
  ctx.drawImage(LX, 0, 0);
  for (const [s, x, y, col, a] of labels) api.text(ctx, s, x, y, { font: 'JetBrains Mono', size: 17, weight: 700, color: col, align: 'center', alpha: a, stroke: 'rgba(10,6,4,0.8)', strokeW: 4 });
  // the vine
  vine(ctx, v, t);
  // THE PARASITE: drawn on his own glass so he can come out of the haze
  const pc = LP.getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, W, H);
  if (t > cue.sees - 0.5) { pc.save(); pc.translate(R.PX0, 0); pc.scale(-1, 1); drawParasite(pc, p, t); pc.restore(); }
  const emerge = R.span(t, cue.sees, cue.stumble + 0.9, R.ease.inOut);
  ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * emerge; if (emerge < 0.98) ctx.filter = `blur(${(1 - emerge) * 4}px)`; ctx.drawImage(LP, 0, 0); ctx.restore();
  // THE PRODUCER
  const gc = LG.getContext('2d'); gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, W, H); drawGiant(gc, g, t); ctx.drawImage(LG, 0, 0);
  // dust from every contact the rigs make
  for (const e of EV) { const a = t - e.t; if (a < 0 || a > 1.6) continue; const k = a / 1.6, n = e.kind === 'slam' || e.kind === 'collapse' ? 7 : 3;
    for (let i = 0; i < n; i++) { const dir = (i / (n - 1 || 1) - 0.5) * 2; haze(ctx, e.x + dir * (14 + 90 * R.ease.out(k)) * e.size * 0.6, e.y - 6 - 30 * R.ease.out(k) * e.size * 0.5 - i % 2 * 8, (12 + 46 * R.ease.out(k)) * e.size * 0.8, (8 + 26 * R.ease.out(k)) * e.size * 0.7, 0.34 * (1 - k) * Math.min(1, e.size), '236,188,130'); } }
  // the Parasite's voice: cut-paper sound crescents that travel to the giant
  const mouth = (() => { const [hx, hy] = p.neck, a = p.headA; const fx = Math.cos(a + Math.PI / 2), fy = Math.sin(a + Math.PI / 2); return [R.PX0 - (hx + Math.cos(a) * 20 + fx * 26), hy + Math.sin(a) * 20 + fy * 26]; })();
  const head = [g.neck[0] + Math.cos(g.headA) * 70, g.neck[1] + Math.sin(g.headA) * 70 - 10];
  ctx.fillStyle = INK;
  for (let i = 0; i < 3; i++) { const t0 = cue.voice + 0.08 + i * 0.16, a = (t - t0) / 1.0; if (a < 0 || a > 1) continue; const e = R.ease.out(a);
    const x = R.lerp(mouth[0] - 14, head[0] + 40, e), y = R.lerp(mouth[1], head[1], e) - 150 * Math.sin(Math.PI * e), r = 16 + 26 * e;
    ctx.save(); ctx.globalAlpha = Math.min(1, (1 - a) * 2.2); ctx.beginPath(); ctx.arc(x, y, r, Math.PI - 0.8, Math.PI + 0.8); ctx.arc(x + 10, y, r - 2, Math.PI + 0.72, Math.PI - 0.72, true); ctx.closePath(); ctx.fill(); ctx.restore(); }
  foreground(ctx);
  ctx.restore();

  // glass 5: drifting dust in front of everything, and the haze the Parasite walks out of
  for (const m of motes) { const x = ((m.x + t * m.v) % (W + 80)) - 40, y = m.y + 10 * R.noise(t * 0.4 + m.ph, 5); ctx.fillStyle = `rgba(240,200,150,${m.a})`; ctx.beginPath(); ctx.arc(x, y, m.r, 0, Math.PI * 2); ctx.fill(); }
  haze(ctx, 1220, 420, 300, 220, 0.55 * (1 - R.span(t, cue.sees - 0.4, cue.stumble + 1.1)) * R.span(t, cue.reach - 1, cue.sees - 0.3), '226,166,106');
  api.vignette(ctx, 0.62);

  // type: the card, the names
  const rd = 1 - R.span(t, 3.0, 3.6);
  if (rd > 0) api.text(ctx, 'ROUND 0 · BELL · THE DUSTY ROAD', W / 2, 40, { font: 'JetBrains Mono', size: 14, weight: 700, color: HOUSE, align: 'center', alpha: rd });
  const card = (s, x, align, col, a, sub) => { if (a <= 0) return; ctx.save(); ctx.letterSpacing = '4px'; api.text(ctx, s, x, 64, { font: 'Inter', size: 34, weight: 700, color: col, align, alpha: a, stroke: 'rgba(10,6,4,0.7)', strokeW: 5 }); ctx.restore(); };
  const aP = R.span(t, cue.producer - 0.05, cue.producer + 0.3) * (1 - R.span(t, cue.tantalus - 0.2, cue.tantalus + 0.2)) + R.span(t, cue.food + 0.3, cue.food + 0.8) * 0.9;
  const aQ = R.span(t, cue.parasite - 0.05, cue.parasite + 0.3) * (1 - R.span(t, cue.eyes - 0.4, cue.eyes)) + R.span(t, cue.food + 0.3, cue.food + 0.8) * 0.9;
  card('THE PRODUCER', 56, 'left', COL_PRODUCER, Math.min(1, aP)); card('THE PARASITE', W - 56, 'right', COL_PARASITE, Math.min(1, aQ));
}
