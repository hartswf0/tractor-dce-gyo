// Sand: one more material in the field, under the same three contact rules as the parts.
// The bed is a field of columns on the kernel's lattice (0.5 LDU). Each column has a height and one material number,
// its packing (0 loose .. 1 packed). That number is the only thing that changes how sand behaves:
//   loose sand   holds no slope steeper than its angle of repose (40 degrees); a print in it slumps when the part leaves
//   packed sand  (hit with the hammer, or wetted) holds a wall; a print in it keeps its shape
//   fired sand   is rigid; it is then a part like any other, and the contact rules alone decide what it holds
// Sand is never made or lost by a press or a dig: what a part pushes out goes up around it. Packing closes pore space,
// so a packed column is lower; that loss is counted apart.
// No three.js here: only numbers, so the same file runs in Node for checks.
import { solidOf } from '../voxel.mjs';

const REPOSE = Math.tan(40 * Math.PI / 180); // slope that loose sand holds
export const HOLDS = 0.6;                    // packing at which sand holds a wall

export function makeSand({ cells, bed, height, H = 0.5 }) { // cells: columns per side; bed: side of the filled square, LDU
  const W = cells, s = { W, H, h: new Float32Array(W * W), k: new Float32Array(W * W), ceil: new Float32Array(W * W).fill(1e9), fired: false, active: false, pores: 0 };
  const half = bed / H / 2, c = W / 2;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) if (Math.abs(x + 0.5 - c) <= half && Math.abs(z + 0.5 - c) <= half) { s.h[x + W * z] = height; s.k[x + W * z] = 0.1; }
  return s;
}
export const volume = (s) => { let v = 0; for (let p = 0; p < s.h.length; p++) v += s.h[p]; return v * s.H * s.H; }; // LDU cubed

// Slump. A column that stands higher over its neighbour than its packing lets it gives sand to that neighbour.
// A neighbour under a part takes sand only up to the part. Returns how much moved (LDU of height, summed).
export function relax(s, sweeps = 1) {
  const { W, h, k, ceil, H } = s, lim = REPOSE * H;
  let moved = 0;
  const pass = (a, b) => {
    const d = h[a] - h[b];
    if (d > lim && k[a] < HOLDS) { const q = Math.min((d - lim) * 0.25, ceil[b] - h[b]); if (q > 1e-5) { h[a] -= q; h[b] += q; k[b] = Math.min(k[b], k[a]) * 0.5 + k[b] * 0.5; moved += q; } }
    else if (-d > lim && k[b] < HOLDS) { const q = Math.min((-d - lim) * 0.25, ceil[a] - h[a]); if (q > 1e-5) { h[b] -= q; h[a] += q; k[a] = Math.min(k[a], k[b]) * 0.5 + k[a] * 0.5; moved += q; } }
  };
  for (let n = 0; n < sweeps; n++) {
    for (let z = 0; z < W; z++) for (let x = 0; x < W - 1; x++) pass(x + W * z, x + 1 + W * z);
    for (let z = 0; z < W - 1; z++) for (let x = 0; x < W; x++) pass(x + W * z, x + W * (z + 1));
  }
  return moved;
}
export function settleSand(s, max = 4000) { let n = 0; while (n < max && relax(s, 8) > 1e-3) n += 8; return n; }

// A part pushes down into the bed. `limit` gives, for each column under the part, the height the sand may keep.
// What is cut away goes up in a band around the print. Sand under the part is packed a little by the push.
export function press(s, limit) { // limit: Float32Array(W*W), 1e9 where no part is
  const { W, h, k } = s; let out = 0; const cut = new Uint8Array(W * W);
  for (let p = 0; p < h.length; p++) if (h[p] > limit[p]) { out += h[p] - limit[p]; h[p] = limit[p]; k[p] = Math.min(1, k[p] + 0.3); cut[p] = 1; }
  if (out <= 0) return 0;
  // the band: columns within 10 cells of the print that are not under a part
  let front = []; for (let p = 0; p < cut.length; p++) if (cut[p]) front.push(p);
  const seen = cut.slice(), band = [];
  for (let ring = 0; ring < 10 && front.length; ring++) {
    const next = [];
    for (const p of front) { const x = p % W, z = (p / W) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= W || Z >= W) continue; const q = X + W * Z; if (seen[q]) continue; seen[q] = 1; if (limit[q] > 1e8) { band.push(q); next.push(q); } } }
    front = next;
  }
  let left = out;
  for (let tries = 0; tries < 4 && left > 1e-6 && band.length; tries++) { const each = left / band.length; left = 0; for (const q of band) { const room = s.ceil[q] - h[q], put = Math.min(each, room); h[q] += put; left += each - put; } }
  return out * s.H * s.H; // LDU cubed moved
}

// The hammer on bare sand: the sand within reach packs, and loses pore space.
export function pack(s, cx, cz, r, gain = 0.5) { // cx, cz, r in cells
  const { W, h, k } = s; let lost = 0;
  for (let z = Math.max(0, Math.floor(cz - r)); z <= Math.min(W - 1, cz + r); z++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, z - cz); if (d > r) continue;
    const p = x + W * z, nk = Math.min(1, k[p] + gain * (1 - 0.5 * d / r)), dh = h[p] * 0.12 * (nk - k[p]);
    k[p] = nk; h[p] -= dh; lost += dh;
  }
  s.pores += lost * s.H * s.H; return lost * s.H * s.H;
}
// The shovel: a scoop comes out here and goes down as a loose heap there. The same amount.
export function dig(s, cx, cz, tx, tz, r, depth) { // cells; depth in LDU
  const { W, h, k, ceil } = s; let got = 0;
  for (let z = Math.max(0, Math.floor(cz - r)); z <= Math.min(W - 1, cz + r); z++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, z - cz); if (d > r) continue;
    const p = x + W * z; if (ceil[p] < 1e8) continue;
    const take = Math.min(h[p], depth * (1 - (d / r) ** 2)); h[p] -= take; got += take;
  }
  const spots = []; let weight = 0;
  for (let z = Math.max(0, Math.floor(tz - r)); z <= Math.min(W - 1, tz + r); z++) for (let x = Math.max(0, Math.floor(tx - r)); x <= Math.min(W - 1, tx + r); x++) {
    const d = Math.hypot(x - tx, z - tz); if (d > r) continue;
    const p = x + W * z; if (ceil[p] < 1e8) continue;
    const w = 1 - (d / r) ** 2; spots.push(p, w); weight += w;
  }
  if (!weight) { // nowhere to put it: it goes back
    for (let z = Math.max(0, Math.floor(cz - r)); z <= Math.min(W - 1, cz + r); z++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) { const d = Math.hypot(x - cx, z - cz); if (d <= r && ceil[x + W * z] > 1e8) h[x + W * z] += got / Math.max(1, Math.PI * r * r); }
    return 0;
  }
  for (let q = 0; q < spots.length; q += 2) { const p = spots[q]; h[p] += got * spots[q + 1] / weight; k[p] = Math.min(k[p], 0.1); }
  return got * s.H * s.H;
}
export function wet(s) { for (let p = 0; p < s.k.length; p++) if (s.h[p] > 0) s.k[p] = Math.max(s.k[p], 0.75); }

// The solid that the contact rules see: every column filled from the table up to its height, on the kernel's lattice.
// Kernel y goes down, and the table is y = 0, so sand fills cells j = -(height in cells) + 1 .. 0.
export function toSolid(s) {
  const { W, h, H } = s; let top = 1;
  const hc = new Int16Array(W * W);
  for (let p = 0; p < h.length; p++) { hc[p] = Math.round(h[p] / H); if (hc[p] > top) top = hc[p]; }
  const n = [W + 4, top + 5, W + 4], o = [-W / 2 - 2, -(top + 2), -W / 2 - 2], out = new Uint8Array(n[0] * n[1] * n[2]).fill(1);
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const c = hc[x + W * z]; if (c <= 0) continue;
    const base = (x + 2) + n[0] * n[1] * (z + 2);
    for (let J = -c + 1; J <= 0; J++) out[base + n[0] * (J - o[1])] = 0;
  }
  return solidOf(out, n, o, H);
}

// What is drawn: one vertex per column, at the sand's height. Colour follows packing; fired sand is one colour.
export function meshOf(s, old) {
  const { W, h, k, H } = s, N = W * W;
  const pos = old?.pos ?? new Float32Array(N * 3), col = old?.col ?? new Float32Array(N * 3);
  const loose = [0.76, 0.6, 0.36], packed = [0.52, 0.4, 0.24], fired = [0.72, 0.4, 0.24];
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    const p = x + W * z, q = 3 * p, t = s.fired ? 1 : Math.min(1, k[p] / 0.9), a = s.fired ? fired : loose, b = s.fired ? fired : packed;
    pos[q] = (x - W / 2 + 0.5) * H; pos[q + 1] = -h[p]; pos[q + 2] = (z - W / 2 + 0.5) * H;
    col[q] = a[0] + (b[0] - a[0]) * t; col[q + 1] = a[1] + (b[1] - a[1]) * t; col[q + 2] = a[2] + (b[2] - a[2]) * t;
  }
  const idx = [];
  for (let z = 0; z < W - 1; z++) for (let x = 0; x < W - 1; x++) {
    const a = x + W * z, b = a + 1, c = a + W, d = c + 1;
    if (h[a] < 0.05 && h[b] < 0.05 && h[c] < 0.05 && h[d] < 0.05) continue;
    idx.push(a, c, b, b, c, d);
  }
  return { pos, col, idx: new Uint32Array(idx) };
}

// How high the sand may stand under a part: for each column, up to the part's lowest filled cell there.
// g: the part's solid; rel: the part's place relative to the bed, in cells. Writes the lower of the old and new limit.
export function limitUnder(s, g, rel, into) {
  const { W, H } = s, [nx, ny, nz] = g.n;
  if (!g.under) { // lowest filled cell of each column of the part (kernel y goes down, so the largest j)
    g.under = new Int16Array(nx * nz).fill(-1);
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) for (let j = ny - 1; j >= 0; j--) if (g.depth[i + nx * (j + ny * k)]) { g.under[i + nx * k] = j; break; }
  }
  let any = false;
  for (let k = 0; k < nz; k++) { const z = k + g.o[2] + rel[2] + W / 2; if (z < 0 || z >= W) continue;
    for (let i = 0; i < nx; i++) { const x = i + g.o[0] + rel[0] + W / 2; if (x < 0 || x >= W) continue;
      const j = g.under[i + nx * k]; if (j < 0) continue;
      const lim = Math.max(0, -(j + g.o[1] + rel[1])) * H, p = x + W * z;
      if (lim < into[p]) { into[p] = lim; any = true; }
    } }
  return any;
}
