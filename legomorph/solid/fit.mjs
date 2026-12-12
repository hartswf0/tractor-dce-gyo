// The whole material law, for any two solids:
//   1. Two parts never share volume.                      (penetration)
//   2. Where their skins touch, they rub.                 (contact)
//   3. A part is held when touching skins block its way.  (blocked directions)
// Nothing here knows what a stud is.
//
// Depth is chamfer distance to empty space: 3 per cell. A cell with depth >= DEEP has no empty cell among its
// 26 neighbours. Surfaces are rasterised conservatively, so two solids that truly touch share one layer of
// skin cells (depth < DEEP in both). A cell that is DEEP in both solids is real shared volume.
export const DEEP = 6;
export const PEN_MIN = 3; // cells of shared deep volume that count as penetration

export function prep(g) {
  const [nx, ny, nz] = g.n;
  const shell = [[], [], []]; // cells with DEEP <= depth < DEEP+3 : one layer under the skin
  const skin = [[], [], []];  // cells with 0 < depth < DEEP
  const order = []; // bucket by j
  const sb = Array.from({ length: ny }, () => []);
  const kb = Array.from({ length: ny }, () => []);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = g.depth[i + nx * (j + ny * k)];
    if (!d) continue;
    if (d < DEEP) kb[j].push(i, k); else if (d < DEEP + 3) sb[j].push(i, k);
  }
  const pack = (buckets) => {
    const start = new Int32Array(ny + 1);
    let total = 0;
    for (let j = 0; j < ny; j++) { start[j] = total; total += buckets[j].length / 2; }
    start[ny] = total;
    const I = new Int16Array(total), K = new Int16Array(total);
    let p = 0;
    for (let j = 0; j < ny; j++) for (let q = 0; q < buckets[j].length; q += 2) { I[p] = buckets[j][q]; K[p] = buckets[j][q + 1]; p++; }
    return { start, I, K, total };
  };
  g.shell = pack(sb);
  g.skin = pack(kb);
  return g;
}

// count cells of `list` (from grid B placed at offset t in A's lattice) that land in A with depth test `deep`
function countInto(A, B, list, t, deepOnly, limit) {
  const [ax, ay, az] = A.n, [aox, aoy, aoz] = A.o;
  const [box, boy, boz] = B.o;
  const di = box + t[0] - aox, dj = boy + t[1] - aoy, dk = boz + t[2] - aoz;
  const j0 = Math.max(0, -dj), j1 = Math.min(B.n[1] - 1, ay - 1 - dj);
  let c = 0;
  const { start, I, K } = list, D = A.depth;
  for (let j = j0; j <= j1; j++) {
    const rowBase = ax * (j + dj);
    for (let p = start[j], e = start[j + 1]; p < e; p++) {
      const i = I[p] + di, k = K[p] + dk;
      if (i < 0 || i >= ax || k < 0 || k >= az) continue;
      const d = D[i + rowBase + ax * ay * k];
      if (deepOnly ? d >= DEEP : (d > 0 && d < DEEP)) { if (++c >= limit) return c; }
    }
  }
  return c;
}

// Shared volume, in cells. t = offset of B in cells. Symmetric in A and B.
export function penetration(A, B, t, limit = PEN_MIN) {
  let c = countInto(A, B, B.shell, t, true, limit);
  if (c >= limit) return c;
  c += countInto(B, A, A.shell, [-t[0], -t[1], -t[2]], true, limit - c);
  return c;
}
export const collides = (A, B, t) => penetration(A, B, t, PEN_MIN) >= PEN_MIN;

// Touching skin, in cells (each about h*h of surface).
export function contact(A, B, t) {
  return countInto(A, B, B.skin, t, false, Infinity);
}

const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export const DIR_NAMES = ['+x', '-x', '+y', '-y', '+z', '-z'];

// Which of the six directions are blocked for B at offset t. step = cells to try (4 cells = 2 LDU at h = 0.5):
// play under 2 LDU counts as held. A 1 LDU step misses diagonal contacts shallower than the 1 LDU depth resolution.
export function blocked(A, B, t, step = 4) {
  let mask = 0;
  for (let d = 0; d < 6; d++) {
    const u = DIRS[d];
    if (collides(A, B, [t[0] + u[0] * step, t[1] + u[1] * step, t[2] + u[2] * step])) mask |= 1 << d;
  }
  return mask;
}

// Lower B onto A along +y (LDraw down) at lateral offset (ti, tk). Returns the resting tj, or null when B passes A.
// dropScan asks at every height from above. drop gives the same answer faster: shared volume needs an inside cell
// (depth >= DEEP) of B in the same place as an inside cell of A, and as B comes down from above, the first such pair
// in a column is B's lowest inside cell and A's highest. So the heights above that meeting are not asked.
export function dropScan(A, B, ti, tk) {
  let tj = A.o[1] - (B.o[1] + B.n[1]) - 1; // B entirely above A
  const end = A.o[1] + A.n[1] - B.o[1] + 1;  // B entirely below A
  if (collides(A, B, [ti, tj, tk])) return null;
  while (tj < end) {
    if (collides(A, B, [ti, tj + 1, tk])) return tj;
    tj++;
  }
  return null;
}
const NONE = 32767;
function columns(g) { // for each column of the grid: its highest and its lowest inside cell (y is down: highest = least j)
  if (g.top) return g;
  const [nx, ny, nz] = g.n, top = new Int16Array(nx * nz).fill(NONE), bot = new Int16Array(nx * nz).fill(-1), D = g.depth;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
    const row = nx * (j + ny * k), col = nx * k;
    for (let i = 0; i < nx; i++) if (D[row + i] >= DEEP) { if (top[col + i] === NONE) top[col + i] = j; bot[col + i] = j; }
  }
  g.top = top; g.bot = bot;
  return g;
}
export function drop(A, B, ti, tk) {
  columns(A); columns(B);
  const ax = A.n[0], az = A.n[2], bx = B.n[0], bz = B.n[2];
  const di = B.o[0] + ti - A.o[0], dk = B.o[2] + tk - A.o[2];
  const i0 = Math.max(0, -di), i1 = Math.min(bx - 1, ax - 1 - di), k0 = Math.max(0, -dk), k1 = Math.min(bz - 1, az - 1 - dk);
  let gap = Infinity;
  for (let k = k0; k <= k1; k++) {
    const rb = bx * k, ra = ax * (k + dk) + di;
    for (let i = i0; i <= i1; i++) { const b = B.bot[rb + i]; if (b < 0) continue; const a = A.top[ra + i]; if (a !== NONE && a - b < gap) gap = a - b; }
  }
  if (gap === Infinity) return null; // no inside cell of B is over an inside cell of A: B passes A
  let tj = Math.max(A.o[1] - (B.o[1] + B.n[1]) - 1, gap + A.o[1] - B.o[1] - 1); // at this height and above, no inside cells meet
  const end = A.o[1] + A.n[1] - B.o[1] + 1;
  while (tj < end) {
    if (collides(A, B, [ti, tj + 1, tk])) return tj;
    tj++;
  }
  return null;
}

// Full description of how B sits on A at an offset: free of shared volume, what is blocked, how much skin rubs.
export function seat(A, B, t) {
  if (collides(A, B, t)) return { fits: false };
  const mask = blocked(A, B, t);
  const free = [];
  for (let d = 0; d < 6; d++) if (!(mask & (1 << d))) free.push(DIR_NAMES[d]);
  return { fits: true, mask, free, contact: contact(A, B, t) };
}

// Positions of touching skin cells, in A's lattice (cells). For showing where two parts rub.
export function contactCells(A, B, t, max = 3000) {
  const [ax, ay, az] = A.n, [aox, aoy, aoz] = A.o;
  const di = B.o[0] + t[0] - aox, dj = B.o[1] + t[1] - aoy, dk = B.o[2] + t[2] - aoz;
  const j0 = Math.max(0, -dj), j1 = Math.min(B.n[1] - 1, ay - 1 - dj);
  const { start, I, K } = B.skin, D = A.depth, out = [];
  for (let j = j0; j <= j1; j++) for (let p = start[j], e = start[j + 1]; p < e; p++) {
    const i = I[p] + di, k = K[p] + dk;
    if (i < 0 || i >= ax || k < 0 || k >= az) continue;
    const d = D[i + ax * (j + dj) + ax * ay * k];
    if (d > 0 && d < DEEP) { out.push(i + aox, j + dj + aoy, k + aoz); if (out.length >= max * 3) return out; }
  }
  return out;
}
