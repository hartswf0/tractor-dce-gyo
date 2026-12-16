// films/onyx/M-21/R2/morph.js — the Foldès primitives as plain functions (no browser): scene.js draws with them and
// probe.mjs tests them in node. Coordinates are screen pixels (1280×720) unless a function says otherwise; time is seconds
// of the segment (voice clock, 24 fps).
//
//   key contour drawing   : a closed polygon [[x,y],...] (assets/contours.json, or steepleKey() drawn here)
//   point correspondence  : correspond(A, B, la, lb, n) -> {A:[...], B:[...]} paired points, landmarks matched arc by arc
//   in-between field      : inbetween(C, uOf, swirl) -> polygon; every point has its own u (pacing) and a bounded sideways field
//   transformation pacing : paceRegion(t, plan, region) -> u in 0..1, plans are keyed to spoken words (wordTimes)
//   discontinuity markers : DISCONTINUITIES in scene.js (frames where a substitution replaces interpolation)
//   intervention frames   : INTERVENTIONS in scene.js, applied by intervene(poly, frame, list)

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, x) => a + (b - a) * x;
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

// ---- word clock: chars of a line spread over the frames where that speaker is voiced (pauses are skipped)
export function wordTimes(seg, lineIndex) {
  const l = seg.lines.find(q => q.i === lineIndex); const e = seg.env[l.speaker]; const f0 = Math.floor(l.t0 * 24), f1 = Math.floor(l.t1 * 24) + 1;
  const v = []; for (let i = f0; i < f1; i++) v.push(Math.max(e[Math.max(0, i - 1)] || 0, e[i] || 0, e[i + 1] || 0) > 0.08 ? 1 : 0);
  const cum = [0]; for (const x of v) cum.push(cum[cum.length - 1] + x); const T = cum[cum.length - 1], n = l.text.length;
  const tOf = ci => { const g = ci / n * T; for (let k = 0; k < v.length; k++) if (cum[k + 1] >= g && v[k]) return (f0 + k + (g - cum[k])) / 24; return l.t1; };
  const out = []; const re = /\S+/g; let m; while ((m = re.exec(l.text))) out.push({ w: m[0].replace(/[^\w']/g, '').toLowerCase(), t0: tOf(m.index), t1: tOf(m.index + m[0].length) });
  return out;
}
export function makeW(seg) {                                 // W(line, word, nth) -> start time of that word
  const cache = {}; return (i, w, nth = 0) => { const L = cache[i] || (cache[i] = wordTimes(seg, i)); const hits = L.filter(q => q.w === w); if (!hits[nth]) throw new Error(`word ${w} #${nth} not in line ${i}`); return hits[nth].t0; };
}

// ---- polygons
export function signedArea(P) { let s = 0; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; s += x0 * y1 - x1 * y0; } return s / 2; }
export function arcLen(P, closed = true) { let s = 0; const n = closed ? P.length : P.length - 1; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += Math.hypot(b[0] - a[0], b[1] - a[1]); } return s; }
export function resampleOpen(P, n) {                         // n points evenly by arc length along an open polyline (both ends kept)
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = L[L.length - 1] || 1, out = []; let j = 1;
  for (let k = 0; k < n; k++) { const s = tot * k / (n - 1); while (j < L.length - 1 && L[j] < s) j++; const a = P[j - 1], b = P[j], u = (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1); out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u)]); }
  return out;
}
export function densify(P, step = 4) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]); } return out; }
export function nearest(P, q) { let bi = 0, bd = Infinity; P.forEach((p, i) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; }
export function segsCross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
export function selfIntersections(P) {                       // count of crossing edge pairs (0 = a simple polygon: no topological flip)
  let n = 0; const N = P.length;
  for (let i = 0; i < N; i++) for (let j = i + 2; j < N; j++) { if (i === 0 && j === N - 1) continue; if (segsCross(P[i], P[(i + 1) % N], P[j], P[(j + 1) % N])) n++; }
  return n;
}

// ---- point correspondences: landmarks la (indices into A) and lb (indices into B), same cyclic order; arcs between them
// are resampled to the same counts, so landmark k of A always travels to landmark k of B.
export function correspond(A, B, la, lb, n = 220) {
  const arc = (P, i, j) => { const out = [P[i]]; let k = i; while (k !== j) { k = (k + 1) % P.length; out.push(P[k]); } return out; };
  const arcsA = la.map((i, k) => arc(A, i, la[(k + 1) % la.length])), arcsB = lb.map((i, k) => arc(B, i, lb[(k + 1) % lb.length]));
  const lens = arcsA.map((a, k) => Math.max(arcLen(a, false), arcLen(arcsB[k], false))), tot = lens.reduce((s, x) => s + x, 0);
  const PA = [], PB = [], land = [];
  arcsA.forEach((a, k) => { const m = Math.max(3, Math.round(n * lens[k] / tot)); land.push(PA.length); const ra = resampleOpen(a, m + 1), rb = resampleOpen(arcsB[k], m + 1); for (let q = 0; q < m; q++) { PA.push(ra[q]); PB.push(rb[q]); } });
  return { A: PA, B: PB, land };
}
// orient P so that the given landmark points occur in increasing cyclic order; returns {P, idx}
export function orient(P, marks) {
  const test = Q => { const id = marks.map(m => nearest(Q, m)); let wraps = 0; for (let k = 0; k < id.length; k++) if (id[(k + 1) % id.length] < id[k]) wraps++; return { ok: wraps <= 1, id }; };
  let r = test(P); if (r.ok) return { P, idx: r.id }; const Q = P.slice().reverse(); r = test(Q); return { P: Q, idx: r.id };
}

// ---- in-between field: point i moves by its own pace u_i; a sideways swirl (bounded, zero at both keys) bends the path
export function inbetween(C, uOf, swirl = 0) {
  const n = C.A.length, out = new Array(n);
  for (let i = 0; i < n; i++) {
    const u = uOf(i), a = C.A[i], b = C.B[i]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const s = swirl * Math.sin(Math.PI * u) * Math.min(1, d / 200);
    out[i] = [lerp(a[0], b[0], u) - dy / d * s, lerp(a[1], b[1], u) + dx / d * s];
  }
  return out;
}

// ---- transformation pacing: plan = {region: [t_start, t_end]}, eased; a region that has not started is 0
export function paceRegion(t, plan, region) { const [a, b] = plan[region]; return easeInOut((t - a) / (b - a)); }

// ---- intervention frames: hand-authored overrides that replace the interpolated shape at listed frames
export function intervene(P, frame, list) { for (const iv of list) if (frame >= iv.f0 && frame <= iv.f1) P = iv.fix(P, frame); return P; }

// ---- the steeple key drawing (two green cubes and a pyramid), in screen px; base centre (cx, base), cube side s, depth (dx, dy)
export function steepleKey(cx = 880, base = 535, s = 140, dx = 36, dy = -26, ph = 150) {
  const x0 = cx - s / 2, x1 = cx + s / 2, yA = base, yB = base - s, yC = base - 2 * s;
  const apex = [cx + dx / 2, yC + dy / 2 - ph];
  const faces = {
    lowFront: [[x0, yB], [x1, yB], [x1, yA], [x0, yA]], lowSide: [[x1, yB], [x1 + dx, yB + dy], [x1 + dx, yA + dy], [x1, yA]],
    upFront: [[x0, yC], [x1, yC], [x1, yB], [x0, yB]], upSide: [[x1, yC], [x1 + dx, yC + dy], [x1 + dx, yB + dy], [x1, yB]],
    pyrFront: [[x0, yC], [x1, yC], apex], pyrSide: [[x1, yC], [x1 + dx, yC + dy], apex],
  };
  const outline = [[x0, yA], [x1, yA], [x1 + dx, yA + dy], [x1 + dx, yC + dy], apex, [x0, yC]];
  const marks = { BL: [x0, yA], BR: [x1, yA], R: [x1 + dx, (yB + yC) / 2 + dy], T: apex, L: [x0, (yA + yB) / 2 - 20] };
  const region = y => (y > yB - 4 ? 'low' : y > yC - 4 ? 'up' : 'pyr');
  return { faces, outline, marks, region, apex, yA, yB, yC, x0, x1, dx, dy, s };
}
export function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
