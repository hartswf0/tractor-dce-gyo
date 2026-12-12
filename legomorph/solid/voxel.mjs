// Turns raw triangles into a solid: which cells of space the part fills, and how deep each filled cell is.
// Cell n along an axis is centred at n*h (LDU), so the lattice is symmetric under the 24 axis rotations.
// No orientation, winding, or part knowledge is used: the surface is rasterised conservatively,
// the outside is flood-filled from a corner, and everything the outside cannot reach is solid.

const EPS = 1e-4;

function triBoxOverlap(cx, cy, cz, e, t, o) {
  const ax = t[o] - cx, ay = t[o + 1] - cy, az = t[o + 2] - cz;
  const bx = t[o + 3] - cx, by = t[o + 4] - cy, bz = t[o + 5] - cz;
  const dx = t[o + 6] - cx, dy = t[o + 7] - cy, dz = t[o + 8] - cz;
  if (Math.min(ax, bx, dx) > e || Math.max(ax, bx, dx) < -e) return false;
  if (Math.min(ay, by, dy) > e || Math.max(ay, by, dy) < -e) return false;
  if (Math.min(az, bz, dz) > e || Math.max(az, bz, dz) < -e) return false;
  const f0x = bx - ax, f0y = by - ay, f0z = bz - az;
  const f1x = dx - bx, f1y = dy - by, f1z = dz - bz;
  const f2x = ax - dx, f2y = ay - dy, f2z = az - dz;
  let p0, p1, p2, r;
  // axes: unit x edge
  // X x f = (0, -fz, fy)
  p0 = -ay * f0z + az * f0y; p1 = -by * f0z + bz * f0y; p2 = -dy * f0z + dz * f0y; r = e * (Math.abs(f0z) + Math.abs(f0y));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  p0 = -ay * f1z + az * f1y; p1 = -by * f1z + bz * f1y; p2 = -dy * f1z + dz * f1y; r = e * (Math.abs(f1z) + Math.abs(f1y));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  p0 = -ay * f2z + az * f2y; p1 = -by * f2z + bz * f2y; p2 = -dy * f2z + dz * f2y; r = e * (Math.abs(f2z) + Math.abs(f2y));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  // Y x f = (fz, 0, -fx)
  p0 = ax * f0z - az * f0x; p1 = bx * f0z - bz * f0x; p2 = dx * f0z - dz * f0x; r = e * (Math.abs(f0z) + Math.abs(f0x));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  p0 = ax * f1z - az * f1x; p1 = bx * f1z - bz * f1x; p2 = dx * f1z - dz * f1x; r = e * (Math.abs(f1z) + Math.abs(f1x));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  p0 = ax * f2z - az * f2x; p1 = bx * f2z - bz * f2x; p2 = dx * f2z - dz * f2x; r = e * (Math.abs(f2z) + Math.abs(f2x));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  // Z x f = (-fy, fx, 0)
  p0 = -ax * f0y + ay * f0x; p1 = -bx * f0y + by * f0x; p2 = -dx * f0y + dy * f0x; r = e * (Math.abs(f0y) + Math.abs(f0x));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  p0 = -ax * f1y + ay * f1x; p1 = -bx * f1y + by * f1x; p2 = -dx * f1y + dy * f1x; r = e * (Math.abs(f1y) + Math.abs(f1x));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  p0 = -ax * f2y + ay * f2x; p1 = -bx * f2y + by * f2x; p2 = -dx * f2y + dy * f2x; r = e * (Math.abs(f2y) + Math.abs(f2x));
  if (Math.min(p0, p1, p2) > r || Math.max(p0, p1, p2) < -r) return false;
  // triangle plane
  const nx = f0y * f1z - f0z * f1y, ny = f0z * f1x - f0x * f1z, nz = f0x * f1y - f0y * f1x;
  const d = nx * ax + ny * ay + nz * az;
  r = e * (Math.abs(nx) + Math.abs(ny) + Math.abs(nz));
  return Math.abs(d) <= r;
}

// Returns {h, o:[i0,j0,k0], n:[nx,ny,nz], depth:Uint8Array}.
// depth 0 = empty. depth d>0 = solid, chamfer distance (3 per cell step, 4 edge, 5 corner) to the nearest empty cell, capped at 255.
export function voxelize(tris, h = 0.5) {
  const PAD = 2;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < tris.length; k += 3) for (let a = 0; a < 3; a++) { const v = tris[k + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  const o = lo.map((v) => Math.floor(v / h) - PAD);
  const n = hi.map((v, a) => Math.ceil(v / h) + PAD - o[a] + 1);
  const [nx, ny, nz] = n;
  const N = nx * ny * nz;
  const surf = new Uint8Array(N);
  const e = h / 2 + EPS;
  for (let t = 0; t < tris.length; t += 9) {
    const x0 = Math.min(tris[t], tris[t + 3], tris[t + 6]), x1 = Math.max(tris[t], tris[t + 3], tris[t + 6]);
    const y0 = Math.min(tris[t + 1], tris[t + 4], tris[t + 7]), y1 = Math.max(tris[t + 1], tris[t + 4], tris[t + 7]);
    const z0 = Math.min(tris[t + 2], tris[t + 5], tris[t + 8]), z1 = Math.max(tris[t + 2], tris[t + 5], tris[t + 8]);
    const i0 = Math.round(x0 / h) - 1, i1 = Math.round(x1 / h) + 1;
    const j0 = Math.round(y0 / h) - 1, j1 = Math.round(y1 / h) + 1;
    const k0 = Math.round(z0 / h) - 1, k1 = Math.round(z1 / h) + 1;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) {
      const row = (i0 - o[0]) + nx * ((j - o[1]) + ny * (k - o[2]));
      for (let i = i0; i <= i1; i++) {
        const idx = row + (i - i0);
        if (surf[idx]) continue;
        if (triBoxOverlap(i * h, j * h, k * h, e, tris, t)) surf[idx] = 1;
      }
    }
  }
  // flood the outside from a corner (6-connected)
  const out = new Uint8Array(N);
  const q = new Int32Array(N);
  let qh = 0, qt = 0;
  q[qt++] = 0; out[0] = 1;
  const sx = 1, sy = nx, sz = nx * ny;
  while (qh < qt) {
    const p = q[qh++];
    const i = p % nx, j = ((p / nx) | 0) % ny, k = (p / sz) | 0;
    if (i > 0 && !out[p - sx] && !surf[p - sx]) { out[p - sx] = 1; q[qt++] = p - sx; }
    if (i < nx - 1 && !out[p + sx] && !surf[p + sx]) { out[p + sx] = 1; q[qt++] = p + sx; }
    if (j > 0 && !out[p - sy] && !surf[p - sy]) { out[p - sy] = 1; q[qt++] = p - sy; }
    if (j < ny - 1 && !out[p + sy] && !surf[p + sy]) { out[p + sy] = 1; q[qt++] = p + sy; }
    if (k > 0 && !out[p - sz] && !surf[p - sz]) { out[p - sz] = 1; q[qt++] = p - sz; }
    if (k < nz - 1 && !out[p + sz] && !surf[p + sz]) { out[p + sz] = 1; q[qt++] = p + sz; }
  }
  return solidOf(out, n, o, h);
}

// A solid from its outside: `out` marks every cell that is not in the solid. Depth is a chamfer distance in from the
// skin (3 per cell). A solid that is not read from triangles (sand, clay) is made here, and is then like any part.
export function solidOf(out, n, o, h = 0.5) {
  const [nx, ny, nz] = n, N = nx * ny * nz;
  // chamfer distance inside the solid
  const BIG = 60000;
  const d = new Uint16Array(N);
  let filled = 0;
  for (let p = 0; p < N; p++) if (!out[p]) { d[p] = BIG; filled++; }
  const nb = [];
  for (let dk = -1; dk <= 1; dk++) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const m = Math.abs(di) + Math.abs(dj) + Math.abs(dk);
    if (m === 0) continue;
    nb.push([di, dj, dk, m === 1 ? 3 : m === 2 ? 4 : 5, di + nx * (dj + ny * dk)]);
  }
  const fwd = nb.filter((v) => v[4] < 0), bwd = nb.filter((v) => v[4] > 0);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const p = i + nx * (j + ny * k);
    if (!d[p]) continue;
    let m = d[p];
    for (let a = 0; a < fwd.length; a++) { const v = d[p + fwd[a][4]] + fwd[a][3]; if (v < m) m = v; }
    d[p] = m;
  }
  for (let k = nz - 2; k >= 1; k--) for (let j = ny - 2; j >= 1; j--) for (let i = nx - 2; i >= 1; i--) {
    const p = i + nx * (j + ny * k);
    if (!d[p]) continue;
    let m = d[p];
    for (let a = 0; a < bwd.length; a++) { const v = d[p + bwd[a][4]] + bwd[a][3]; if (v < m) m = v; }
    d[p] = m;
  }
  const depth = new Uint8Array(N);
  for (let p = 0; p < N; p++) depth[p] = d[p] > 255 ? 255 : d[p];
  return { h, o, n, depth, filled };
}

// The 24 rotations as signed axis permutations: new[a] = sign[a] * old[perm[a]].
export const ROTATIONS = (() => {
  const out = [];
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (const p of perms) for (let s = 0; s < 8; s++) {
    const sg = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1];
    const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let a = 0; a < 3; a++) m[a][p[a]] = sg[a];
    const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    if (det === 1) out.push({ perm: p, sign: sg, m });
  }
  return out;
})();

export function rotate(g, R) {
  const { perm, sign } = R;
  const oldN = g.n, oldO = g.o;
  const n = [0, 0, 0], o = [0, 0, 0];
  for (let a = 0; a < 3; a++) {
    n[a] = oldN[perm[a]];
    const lo = oldO[perm[a]], hi = lo + oldN[perm[a]] - 1;
    o[a] = sign[a] > 0 ? lo : -hi;
  }
  const depth = new Uint8Array(g.depth.length);
  const c = [0, 0, 0], old = [0, 0, 0];
  for (c[2] = 0; c[2] < n[2]; c[2]++) for (c[1] = 0; c[1] < n[1]; c[1]++) for (c[0] = 0; c[0] < n[0]; c[0]++) {
    for (let a = 0; a < 3; a++) old[perm[a]] = sign[a] * (c[a] + o[a]) - oldO[perm[a]];
    depth[c[0] + n[0] * (c[1] + n[1] * c[2])] = g.depth[old[0] + oldN[0] * (old[1] + oldN[1] * old[2])];
  }
  return { h: g.h, o, n, depth, filled: g.filled };
}
