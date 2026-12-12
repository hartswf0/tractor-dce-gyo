// socket-probe.mjs — THE SOCKET RULE, as geometry.
//
// A socket is a stud-shaped void in the underside of a part:
//   a cylinder of radius 6 and depth 4 (one stud), axis along Y, opening downward (+Y), such that
//   (1) OPENING  its mouth lies on the lowest material within a stud radius of its axis (plane y0);
//   (2) FREE     no surface of the part enters the cylinder (nothing closer than 5.4 to the axis
//                between y0-4 and y0);
//   (3) TOUCHED  at least one surface touches the cylinder (5.4 <= distance <= 6.6);
//       HELD     the touching directions do not all lie in one open half-plane (largest angular
//                gap <= 180 degrees): this void alone grips a stud.
// Candidate axes lie on the half-pitch lattice (10 LDU) whose phase is the part's own vertical
// ports (or the origin when it has none). A void that is FREE and HELD is a socket.
// A void that is FREE and only TOUCHED is reported apart, as a candidate: thin-walled and tubeless
// parts clutch only collectively, and one void cannot prove it.
// SETTLE: a candidate blocked by less than 1.5 LDU is pushed off the nearest surface (a part drawn
// a hair off the lattice); the settled position counts only when HELD.
// The rule reads triangles only. It knows no part.

const R_FREE = 5.4, R_GRIP = 6.6, DEPTH = 4, EPS = 0.3, STEP = 10, CELL = 12, SETTLE = 1.5;
const MAX_CELLS = 4e6, MAX_INSERT = 2.5e7, MAX_COLS = 60000;

// clip a polygon (flat xyz array in P, count n) against s*(coord[axis]-v) >= 0, into Q; returns count
function clip(P, n, axis, v, s, Q) {
  let m = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ai = P[i * 3 + axis], aj = P[j * 3 + axis];
    const di = s * (ai - v), dj = s * (aj - v);
    if (di >= 0) { Q[m * 3] = P[i * 3]; Q[m * 3 + 1] = P[i * 3 + 1]; Q[m * 3 + 2] = P[i * 3 + 2]; m++; }
    if ((di > 0 && dj < 0) || (di < 0 && dj > 0)) {
      const t = di / (di - dj);
      Q[m * 3] = P[i * 3] + t * (P[j * 3] - P[i * 3]);
      Q[m * 3 + 1] = P[i * 3 + 1] + t * (P[j * 3 + 1] - P[i * 3 + 1]);
      Q[m * 3 + 2] = P[i * 3 + 2] + t * (P[j * 3 + 2] - P[i * 3 + 2]);
      m++;
    }
  }
  return m;
}
const A = new Float64Array(64), B = new Float64Array(64);
const hit = { d: 0, x: 0, z: 0 };
// horizontal distance from (cx,cz) to polygon P (count n), ignoring y
function distXZ(P, n, cx, cz) {
  let best = Infinity, bx = 0, bz = 0, area = 0, pos = 0, neg = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const x1 = P[i * 3], z1 = P[i * 3 + 2], x2 = P[j * 3], z2 = P[j * 3 + 2];
    area += x1 * z2 - x2 * z1;
    const ex = x2 - x1, ez = z2 - z1, px = cx - x1, pz = cz - z1;
    const cr = ex * pz - ez * px;
    if (cr > 1e-9) pos++; else if (cr < -1e-9) neg++;
    const l2 = ex * ex + ez * ez;
    let t = l2 > 0 ? (px * ex + pz * ez) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = x1 + t * ex, qz = z1 + t * ez;
    const d = Math.hypot(cx - qx, cz - qz);
    if (d < best) { best = d; bx = qx; bz = qz; }
  }
  if (Math.abs(area) > 1e-6 && (pos === 0 || neg === 0)) { hit.d = 0; hit.x = cx; hit.z = cz; return hit; }
  hit.d = best; hit.x = bx; hit.z = bz; return hit;
}

/** tris: Float32Array of xyz triples, n floats used. phase: [px,pz]. Returns {sites:[[x,y,z,grip]], diag}; grip 2 held, 1 touched. */
export function probeSockets(tris, n, phase) {
  const nt = (n / 9) | 0;
  const diag = { cols: 0, skipped: null };
  if (!nt) return { sites: [], diag };
  let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
  const bx0 = new Float32Array(nt), bx1 = new Float32Array(nt), bz0 = new Float32Array(nt), bz1 = new Float32Array(nt);
  const by0 = new Float32Array(nt), by1 = new Float32Array(nt);
  for (let t = 0; t < nt; t++) {
    const o = t * 9;
    const x0 = Math.min(tris[o], tris[o + 3], tris[o + 6]), x1 = Math.max(tris[o], tris[o + 3], tris[o + 6]);
    const y0 = Math.min(tris[o + 1], tris[o + 4], tris[o + 7]), y1 = Math.max(tris[o + 1], tris[o + 4], tris[o + 7]);
    const z0 = Math.min(tris[o + 2], tris[o + 5], tris[o + 8]), z1 = Math.max(tris[o + 2], tris[o + 5], tris[o + 8]);
    bx0[t] = x0; bx1[t] = x1; by0[t] = y0; by1[t] = y1; bz0[t] = z0; bz1[t] = z1;
    if (x0 < minx) minx = x0; if (x1 > maxx) maxx = x1; if (z0 < minz) minz = z0; if (z1 > maxz) maxz = z1;
  }
  if (!(maxx - minx < 1e5) || !(maxz - minz < 1e5)) { diag.skipped = 'extent'; return { sites: [], diag }; }
  const gx0 = Math.floor(minx / CELL), gz0 = Math.floor(minz / CELL);
  const nx = Math.floor(maxx / CELL) - gx0 + 1, nz = Math.floor(maxz / CELL) - gz0 + 1;
  if (nx * nz > MAX_CELLS) { diag.skipped = 'cells'; return { sites: [], diag }; }
  const cnt = new Int32Array(nx * nz + 1);
  let ins = 0;
  for (let t = 0; t < nt; t++) {
    const i0 = Math.floor(bx0[t] / CELL) - gx0, i1 = Math.floor(bx1[t] / CELL) - gx0;
    const k0 = Math.floor(bz0[t] / CELL) - gz0, k1 = Math.floor(bz1[t] / CELL) - gz0;
    ins += (i1 - i0 + 1) * (k1 - k0 + 1);
    if (ins > MAX_INSERT) { diag.skipped = 'inserts'; return { sites: [], diag }; }
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) cnt[i * nz + k + 1]++;
  }
  for (let c = 0; c < nx * nz; c++) cnt[c + 1] += cnt[c];
  const fill = cnt.slice(0, nx * nz);
  const items = new Int32Array(ins);
  for (let t = 0; t < nt; t++) {
    const i0 = Math.floor(bx0[t] / CELL) - gx0, i1 = Math.floor(bx1[t] / CELL) - gx0;
    const k0 = Math.floor(bz0[t] / CELL) - gz0, k1 = Math.floor(bz1[t] / CELL) - gz0;
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) items[fill[i * nz + k]++] = t;
  }
  const stamp = new Int32Array(nt).fill(-1);
  const near = [];
  const sites = [], settled = [];
  const xs = [], zs = [];
  for (let x = Math.ceil((minx + 4 - phase[0]) / STEP) * STEP + phase[0]; x <= maxx - 4; x += STEP) xs.push(x);
  for (let z = Math.ceil((minz + 4 - phase[1]) / STEP) * STEP + phase[1]; z <= maxz - 4; z += STEP) zs.push(z);
  if (xs.length * zs.length > MAX_COLS) { diag.skipped = 'columns'; return { sites: [], diag }; }
  let col = 0, stampId = 0;
  const angles = [];
  const ev = { state: 0, y0: 0, d: 0, bx: 0, bz: 0 };
  // state: 0 nothing / blocked, 1 touched (free, some surface at grip distance), 2 held (touched from opposed sides)
  function evalAt(cx, cz) {
    stampId++;
    const qx0 = cx - R_GRIP, qx1 = cx + R_GRIP, qz0 = cz - R_GRIP, qz1 = cz + R_GRIP;
    const i0 = Math.max(0, Math.floor(qx0 / CELL) - gx0), i1 = Math.min(nx - 1, Math.floor(qx1 / CELL) - gx0);
    const k0 = Math.max(0, Math.floor(qz0 / CELL) - gz0), k1 = Math.min(nz - 1, Math.floor(qz1 / CELL) - gz0);
    near.length = 0;
    let y0 = -Infinity;
    for (let i = i0; i <= i1; i++) for (let k = k0; k <= k1; k++) {
      const c = i * nz + k;
      for (let q = cnt[c]; q < cnt[c + 1]; q++) {
        const t = items[q];
        if (stamp[t] === stampId) continue;
        stamp[t] = stampId;
        if (bx1[t] < qx0 || bx0[t] > qx1 || bz1[t] < qz0 || bz0[t] > qz1) continue;
        const o = t * 9;
        for (let v = 0; v < 9; v++) A[v] = tris[o + v];
        let m = clip(A, 3, 0, qx0, 1, B); if (!m) continue;
        m = clip(B, m, 0, qx1, -1, A); if (!m) continue;
        m = clip(A, m, 2, qz0, 1, B); if (!m) continue;
        m = clip(B, m, 2, qz1, -1, A); if (!m) continue;
        for (let v = 0; v < m; v++) if (A[v * 3 + 1] > y0) y0 = A[v * 3 + 1];
        near.push(t);
      }
    }
    ev.state = 0; ev.y0 = y0; ev.d = Infinity;
    if (!near.length) return ev;
    const ya = y0 - DEPTH + EPS, yb = y0 - EPS;
    angles.length = 0;
    for (const t of near) {
      if (by0[t] > yb || by1[t] < ya) continue;
      const o = t * 9;
      for (let v = 0; v < 9; v++) A[v] = tris[o + v];
      let m = clip(A, 3, 1, ya, 1, B); if (!m) continue;
      m = clip(B, m, 1, yb, -1, A); if (!m) continue;
      const h = distXZ(A, m, cx, cz);
      if (h.d < ev.d) { ev.d = h.d; ev.bx = h.x; ev.bz = h.z; }
      if (h.d >= R_FREE && h.d <= R_GRIP) angles.push(Math.atan2(h.z - cz, h.x - cx));
    }
    if (ev.d < R_FREE || !angles.length) return ev;
    ev.state = 1;
    if (angles.length < 2) return ev;
    angles.sort((a, b) => a - b);
    let gap = angles[0] + 2 * Math.PI - angles[angles.length - 1];
    for (let i = 1; i < angles.length; i++) gap = Math.max(gap, angles[i] - angles[i - 1]);
    if (gap <= Math.PI + 0.06) ev.state = 2;
    return ev;
  }
  for (const cx of xs) for (const cz of zs) {
    col++;
    let e = evalAt(cx, cz);
    if (e.state > 0) { sites.push([cx, e.y0, cz, e.state]); continue; }
    // SETTLE: a stud pressed near a seat slides into it. Push away from the nearest surface, up to 1.5 LDU in all.
    let x = cx, z = cz;
    for (let it = 0; it < 2 && e.state === 0 && e.d >= 3.9 && e.d < R_FREE; it++) {
      const push = 6 - e.d;
      x += ((x - e.bx) / e.d) * push; z += ((z - e.bz) / e.d) * push;
      if (Math.hypot(x - cx, z - cz) > SETTLE) break;
      e = evalAt(x, z);
      if (e.state === 2) { settled.push([Math.round(x * 10) / 10, e.y0, Math.round(z * 10) / 10, 3]); break; }
    }
  }
  for (const s of settled) if (!sites.some((q) => Math.hypot(q[0] - s[0], q[2] - s[2]) < 6) ) sites.push(s);
  diag.cols = col;
  return { sites, diag };
}
