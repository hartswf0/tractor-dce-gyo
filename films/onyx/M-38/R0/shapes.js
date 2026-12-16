// shapes.js — the giant's cut pieces as data, and their outlines in world coordinates.
// scene.js draws these pieces; test_rig.mjs measures the same outlines, so the silhouette test checks what is on screen.
// Pure: no canvas. Units as rig.js (pixels, radians, y down).

// replacement profiles: the giant's hands (wrist at 0,0, fingers along +x, palm side +y)
export const GHAND = {
  flat: { palm: [[-4, -14], [14, -16], [34, -14], [52, -9], [66, -3], [70, 3], [64, 8], [44, 9], [24, 9], [4, 10], [-8, 4]], thumb: [[6, -12], [20, -24], [32, -33], [39, -30], [31, -19], [20, -12]] },
  open: { palm: [[-4, -14], [18, -16], [40, -12], [56, -4], [62, 8], [58, 18], [50, 14], [48, 6], [36, 8], [20, 10], [2, 10], [-8, 4]], thumb: [[6, -12], [22, -22], [34, -25], [37, -18], [24, -10]] },
  reach: { palm: [[-4, -12], [20, -14], [36, -9], [40, 6], [20, 12], [-4, 10]],
    fingers: [[[30, -10], [54, -30], [62, -31], [60, -24], [38, -2]], [[34, -5], [70, -8], [73, -1], [38, 3]], [[32, 3], [62, 16], [60, 23], [30, 10]]], thumb: [[8, -11], [18, -34], [25, -38], [27, -30], [18, -8]] },
  claw: { palm: [[-4, -12], [24, -14], [44, -8], [56, 2], [56, 16], [48, 22], [44, 18], [46, 8], [36, 6], [20, 10], [-4, 10]], thumb: [[8, -11], [26, -24], [38, -20], [42, -10], [35, -10], [26, -13]] },
  // fist (repair): the old fist tucked the thumb inside the palm, and its cut gap drew a light ring, a thumbless mitten. Now the
  // thumb lies forward over the curled fingers as its own ridge, its tip past the knuckles, with a cut slit along its underside
  // (cut), and the fingers show as knuckle notches. A thumb raised as a spur was tried first and rejected: it read as 'thumbs up'.
  fist: { palm: [[-4, -13], [20, -15], [38, -13], [48, -6], [52, 2], [48, 6], [52, 11], [47, 15], [50, 20], [42, 24], [28, 22], [12, 16], [-4, 10]],
    thumb: [[6, -12], [20, -22], [36, -25], [50, -20], [57, -12], [52, -8], [36, -12], [18, -8]], cut: [[16, -9], [34, -14], [50, -10]] },
  grip: { palm: [[-6, -10], [20, -14], [44, -12], [64, -2], [78, 14], [86, 34], [86, 52], [80, 60], [74, 54], [76, 38], [68, 22], [52, 10], [30, 6], [8, 8], [-6, 6]], thumb: [[4, 2], [-6, 14], [-14, 30], [-14, 44], [-6, 41], [-4, 28], [6, 14]] },
};
export const TORSO = [[-38, 10], [-42, -18], [-24, -46], [6, -62], [22, -70], [30, -64], [44, -80], [54, -74], [70, -90], [80, -84], [100, -98], [112, -92], [134, -104], [148, -98], [170, -104],
  [182, -96], [204, -94], [214, -86], [236, -78], [262, -52], [276, -26], [276, 6], [266, 32], [244, 48], [200, 58], [150, 66], [104, 62], [64, 56], [24, 50],
  [14, 56], [6, 74], [-4, 56], [-14, 76], [-22, 54], [-32, 68], [-38, 46], [-44, 30]];
export const GHEAD = [[-14, 14], [-24, -14], [-16, -44], [6, -60], [36, -64], [62, -54], [80, -38], [92, -28], [90, -20], [96, -10], [114, 6], [110, 14], [98, 16], [96, 22], [84, 24], [44, 24], [24, 34], [-6, 30]];
export const GJAW = [[-6, -4], [40, 0], [52, 2], [56, 12], [50, 22], [46, 34], [40, 26], [34, 42], [28, 30], [20, 40], [14, 28], [4, 30], [-6, 14]];
export const JAW_PIN = [40, 18];                                          // the jaw's pin in the head's frame
export const LIMB = { gUA: [26, 19, 8, 3], gFA: [19, 13, 5, 2] };         // giant arm pieces: r0, r1, bulge top, bulge bottom

// ---------- outlines as sampled world polygons ----------
const xf = (x, y, a) => ([px, py]) => [x + Math.cos(a) * px - Math.sin(a) * py, y + Math.sin(a) * px + Math.cos(a) * py];
const quad = (p0, p1, p2, out, n = 6) => { for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u; out.push([v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]]); } };
// the same closed curve smooth() draws in scene.js: quadratic arcs through the midpoints, the cut points as controls
export function smoothPts(pts) {
  const n = pts.length, m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const out = []; let s = m(n - 1); for (let i = 0; i < n; i++) { const e = m(i); quad(s, pts[i], e, out); s = e; } return out;
}
// the same tapered piece limb() draws, from its pin (0,0) to the next pin (L,0)
export function limbPts(L, r0, r1, b0 = 0, b1 = 0) {
  const out = [[0, -r0]]; quad([0, -r0], [L * 0.45, -(r0 + r1) / 2 - b0], [L, -r1], out);
  for (let k = 1; k <= 8; k++) { const a = -Math.PI / 2 + Math.PI * k / 8; out.push([L + Math.cos(a) * r1, Math.sin(a) * r1]); }
  quad([L, r1], [L * 0.5, (r0 + r1) / 2 + b1], [0, r0], out);
  for (let k = 1; k < 8; k++) { const a = Math.PI / 2 + Math.PI * k / 8; out.push([Math.cos(a) * r0, Math.sin(a) * r0]); }
  return out;
}
// world outlines of the giant's pieces for one pose from rig.giantPose()
export function giantOutlines(g, GD) {
  const A = g.near, [nx, ny] = g.neck;
  const head = smoothPts(GHEAD).map(xf(nx, ny, g.headA));
  const jp = xf(nx, ny, g.headA)(JAW_PIN), jaw = smoothPts(GJAW).map(xf(jp[0], jp[1], g.headA + g.jawRel));
  const torso = smoothPts(TORSO).map(xf(g.hip[0], g.hip[1], g.torsoA));
  const ua = limbPts(GD.LUA, ...LIMB.gUA).map(xf(A.sh[0], A.sh[1], A.ua));
  const fa = limbPts(GD.LFA, ...LIMB.gFA).map(xf(A.e[0], A.e[1], A.fa));
  const h = GHAND[A.shape] || GHAND.flat, hand = [h.palm, ...(h.fingers || []), h.thumb].map(p => smoothPts(p).map(xf(A.wr[0], A.wr[1], A.ha)));
  return { head, jaw, torso, arm: [ua, fa, ...hand] };
}

// ---------- plane geometry ----------
export function inside(p, poly) {
  let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c;
}
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1e-9, u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy); }
export function distToOutline(p, poly) { let d = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) d = Math.min(d, segDist(p, poly[j], poly[i])); return d; }
// The open strip between the lifted near arm and the head: the arm's outline points that lie outside the torso (where the arm
// is its own shape and not yet joined to the body), measured to the head and jaw. Negative = the arm overlaps the head.
// whole = false measures only the forearm and hand (the parts that read as a horn or a mitten when they merge with the head).
export function armHeadGap(g, GD, whole = true) {
  const o = giantOutlines(g, GD); let gap = 1e9, at = null;
  for (const piece of (whole ? o.arm : o.arm.slice(1))) for (const p of piece) {
    if (inside(p, o.torso)) continue;
    for (const H of [o.head, o.jaw]) { const d = inside(p, H) ? -distToOutline(p, H) : distToOutline(p, H); if (d < gap) { gap = d; at = p; } }
  }
  return { gap, at };
}
// Is the shoulder pin (where the arm joins the body) hidden under the head? Measured from the pin to the head outline.
export function shoulderClear(g, GD) {
  const o = giantOutlines(g, GD), s = g.near.sh; let d = 1e9;
  for (const H of [o.head, o.jaw]) d = Math.min(d, inside(s, H) ? -distToOutline(s, H) : distToOutline(s, H)); return d;
}
