// clay.js — the soft material. A small CPU port of the Fovea Morph superform SDF (section 3),
// its scene fold (smooth add, smooth cut) and its text DSL (section 5). No DOM, no WebGL.
// Clay frame: Fovea units, Y up, floor at y = FLOOR_Y. Brick frame: LDU, Y down, floor at y = 0.

export const FLOOR_Y = -0.82;
export const SCALE = 300; // LDU per clay unit

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DEG = Math.PI / 180;
const TONES = { charcoal: [0.16, 0.16, 0.18], slate: [0.46, 0.42, 0.39], cream: [0.93, 0.90, 0.84], terracotta: [0.86, 0.43, 0.30], sage: [0.30, 0.75, 0.54], cobalt: [0.28, 0.58, 0.98] };

const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qAxis = (ax, ang) => { const s = Math.sin(ang / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(ang / 2)]; };
const eulerDegToQuat = (rx, ry, rz) => qMul(qAxis([0, 0, 1], (rz || 0) * DEG), qMul(qAxis([0, 1, 0], (ry || 0) * DEG), qAxis([1, 0, 0], (rx || 0) * DEG)));
function quatToEulerDeg(q) {
  const [x, y, z, w] = q;
  return [Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) / DEG, Math.asin(clamp(2 * (w * y - z * x), -1, 1)) / DEG, Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) / DEG];
}
function invRot(q, x, y, z) { // rotate (x,y,z) by the inverse of q
  const qx = -q[0], qy = -q[1], qz = -q[2], w = q[3];
  const tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x);
  return [x + w * tx + (qy * tz - qz * ty), y + w * ty + (qz * tx - qx * tz), z + w * tz + (qx * ty - qy * tx)];
}

function sdSuperForm(x, y, z, pos, quat, size, roundVal, taperVal) {
  const q = invRot(quat, x - pos[0], y - pos[1], z - pos[2]);
  const hy = Math.max(size[1], 0.012);
  const ty = clamp(q[1] / hy, -1, 1);
  const tap = clamp(1 - (taperVal || 0) * ty, 0.22, 1.78);
  const sx = Math.max(size[0] * tap, 0.01), sz = Math.max(size[2] * tap, 0.01);
  const r = clamp(roundVal, 0.05, 1) * Math.min(sx, hy, sz);
  const dx = Math.abs(q[0]) - (sx - r), dy = Math.abs(q[1]) - (hy - r), dz = Math.abs(q[2]) - (sz - r);
  const raw = Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0) - r;
  return Math.abs(taperVal || 0) > 0.02 ? raw * 0.88 : raw;
}
function evalPiece(x, y, z, s) {
  let d = sdSuperForm(x, y, z, s.pos, s.quat, s.size, s.round, s.taper);
  if (s.mirror) d = Math.min(d, sdSuperForm(x, y, z, [-s.pos[0], s.pos[1], s.pos[2]], [s.quat[0], -s.quat[1], -s.quat[2], s.quat[3]], s.size, s.round, s.taper));
  return d;
}
// The scene fold of Fovea Morph: the first piece is the base, later pieces add or cut with blend k.
// Returns the distance in clay units; `out.idx` gets the index of the piece that owns the point.
export function sdfClay(pieces, x, y, z, out) {
  let acc = null, owner = -1, first = true;
  for (let i = 0; i < pieces.length; i++) {
    const s = pieces[i], dB = evalPiece(x, y, z, s);
    const isCut = !first && s.subtract, k = first ? 0 : Math.max(0, s.blend);
    first = false;
    if (acc === null) { if (!isCut && !s.subtract) { acc = dB; owner = i; } continue; }
    if (!isCut) {
      if (k <= 1e-5) { if (dB < acc) { acc = dB; owner = i; } }
      else { const h = clamp(0.5 + 0.5 * (acc - dB) / k, 0, 1); acc = acc * (1 - h) + dB * h - k * h * (1 - h); if (h > 0.5) owner = i; }
    } else if (k <= 1e-5) { if (-dB > acc) acc = -dB; }
    else { const h = clamp(0.5 - 0.5 * (acc + dB) / k, 0, 1); acc = acc * (1 - h) - dB * h + k * h * (1 - h); }
  }
  if (out) out.idx = owner;
  return acc === null ? 1e6 : acc;
}
export function nearestPiece(pieces, x, y, z) { // the piece whose own surface is nearest: used by the hand
  let best = -1, bd = Infinity;
  for (let i = 0; i < pieces.length; i++) { const d = Math.abs(evalPiece(x, y, z, pieces[i])); if (d < bd) { bd = d; best = i; } }
  return best;
}

export function compileDSL(text) {
  const out = [];
  for (const raw of String(text || "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) continue;
    const w = line.split(/\s+/);
    if (w.length < 2 || out.length >= 24) continue;
    const subtract = /^(cut|hole|void|sub|carve)/i.test(w[0]);
    const isBox = /^(box|block|brick)/i.test(w[1]);
    const nums = (tag, def) => {
      const m = line.match(new RegExp(tag + "\\(([^)]+)\\)", "i"));
      if (!m) return def;
      const v = m[1].split(",").map((x) => parseFloat(x.trim())).filter((n) => !Number.isNaN(n));
      return v.length ? v : def;
    };
    const pos = nums("pos", [0, 0, 0]), sz = nums("size", [0.16, 0.16, 0.16]), rot = nums("rot", [0, 0, 0]);
    const nameM = line.match(/name\(([^)]+)\)/i), colM = line.match(/color\(([^)]+)\)/i);
    const colorKey = colM ? colM[1].trim().toLowerCase() : "terracotta";
    out.push({
      title: nameM ? nameM[1].trim() : "Part" + (out.length + 1),
      pos: [pos[0] || 0, pos[1] || 0, pos[2] || 0],
      quat: eulerDegToQuat(rot[0] || 0, rot[1] || 0, rot[2] || 0),
      size: [sz[0] || 0.16, sz[1] || sz[0] || 0.16, sz[2] || sz[0] || 0.16].map((v) => Math.max(0.016, v)),
      round: clamp(nums("round", [isBox ? 0.18 : 1.0])[0], 0.08, 1), isBox,
      taper: clamp(nums("taper", [0])[0] || 0, -0.7, 0.7),
      subtract, mirror: /\bmirror\b/i.test(line),
      blend: clamp(nums("k", [0.06])[0], 0, 0.25),
      colorKey, tone: (TONES[colorKey] || TONES.terracotta).slice(),
    });
  }
  return out;
}
export function serializeDSL(pieces) {
  const f = (v, n) => Number(v.toFixed(n)).toString();
  return pieces.map((s) => {
    let row = `${s.subtract ? "cut" : "add"} ${s.isBox ? "box" : "round"} name(${s.title}) pos(${s.pos.map((v) => f(v, 4)).join(",")}) size(${s.size.map((v) => f(v, 4)).join(",")})`;
    if (Math.abs(s.round - (s.isBox ? 0.18 : 1)) > 1e-6) row += ` round(${f(s.round, 3)})`;
    const e = quatToEulerDeg(s.quat);
    if (Math.hypot(e[0], e[1], e[2]) > 0.5) row += ` rot(${e.map((v) => f(v, 1)).join(",")})`;
    if (Math.abs(s.taper) > 0.02) row += ` taper(${f(s.taper, 2)})`;
    row += ` k(${f(s.blend, 3)})`;
    if (s.mirror) row += " mirror";
    return row + ` color(${s.colorKey})`;
  }).join("\n");
}

// Frame change. LDU (X, Y down, Z) <-> clay (x, y up, z). A half turn about X, so no mirror.
export const lduToClay = (X, Y, Z) => [X / SCALE, FLOOR_Y - Y / SCALE, -Z / SCALE];
export const clayToLdu = (x, y, z) => [x * SCALE, (FLOOR_Y - y) * SCALE, -z * SCALE];
export const sdfLdu = (pieces, X, Y, Z, out) => sdfClay(pieces, X / SCALE, FLOOR_Y - Y / SCALE, -Z / SCALE, out) * SCALE;

// LDU box around the clay that adds material (extent of each rotated, tapered, blended piece).
export function boundsLdu(pieces) {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const s of pieces) {
    if (s.subtract) continue;
    const [x, y, z, w] = s.quat, tp = 1 + Math.abs(s.taper || 0);
    const R = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
    const sz = [s.size[0] * tp, s.size[1], s.size[2] * tp];
    const ext = [0, 1, 2].map((k) => (Math.abs(R[3 * k]) * sz[0] + Math.abs(R[3 * k + 1]) * sz[1] + Math.abs(R[3 * k + 2]) * sz[2] + s.blend * 0.5 + 0.01) * SCALE);
    for (const sx of s.mirror ? [1, -1] : [1]) {
      const c = clayToLdu(s.pos[0] * sx, s.pos[1], s.pos[2]);
      for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], c[k] - ext[k]); b[k + 3] = Math.max(b[k + 3], c[k] + ext[k]); }
    }
  }
  return b;
}

// Naive surface nets over an LDU grid: one vertex per sign-changing cell, placed at the mean of the
// edge crossings. Enough to show the clay; the legalizer never reads this mesh.
export function surfaceNets(pieces, step, yMax = 0) {
  const B = boundsLdu(pieces);
  if (!Number.isFinite(B[0])) return { positions: new Float32Array(0), normals: new Float32Array(0), colors: new Float32Array(0), indices: new Uint32Array(0) };
  B[4] = Math.min(B[4], yMax + step);
  const nx = Math.min(140, Math.ceil((B[3] - B[0]) / step) + 2), ny = Math.min(140, Math.ceil((B[4] - B[1]) / step) + 2), nz = Math.min(140, Math.ceil((B[5] - B[2]) / step) + 2);
  const sx = (B[3] - B[0]) / (nx - 1), sy = (B[4] - B[1]) / (ny - 1), sz = (B[5] - B[2]) / (nz - 1);
  const F = new Float32Array(nx * ny * nz);
  const at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const Y = B[1] + j * sy;
    F[at(i, j, k)] = Math.max(sdfLdu(pieces, B[0] + i * sx, Y, B[2] + k * sz), Y - yMax); // clay stops at the floor
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [], nor = [], col = [], idx = [], own = { idx: -1 };
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = []; let mask = 0;
    for (let q = 0; q < 8; q++) { const v = F[at(i + (q & 1), j + ((q >> 1) & 1), k + ((q >> 2) & 1))]; c.push(v); if (v < 0) mask |= 1 << q; }
    if (mask === 0 || mask === 255) continue;
    let px = 0, py = 0, pz = 0, n = 0;
    for (const [a, b] of E) {
      if ((c[a] < 0) === (c[b] < 0)) continue;
      const t = c[a] / (c[a] - c[b]);
      px += (a & 1) + t * ((b & 1) - (a & 1)); py += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); pz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1)); n++;
    }
    const X = B[0] + (i + px / n) * sx, Y = B[1] + (j + py / n) * sy, Z = B[2] + (k + pz / n) * sz;
    const e = 1.5, g = (x, y, z) => Math.max(sdfLdu(pieces, x, y, z), y - yMax);
    let gx = g(X + e, Y, Z) - g(X - e, Y, Z), gy = g(X, Y + e, Z) - g(X, Y - e, Z), gz = g(X, Y, Z + e) - g(X, Y, Z - e);
    const gl = Math.hypot(gx, gy, gz) || 1;
    sdfLdu(pieces, X, Y, Z, own);
    const tone = own.idx >= 0 ? pieces[own.idx].tone : [0.8, 0.5, 0.4];
    vid[at(i, j, k)] = pos.length / 3;
    pos.push(X, Y, Z); nor.push(gx / gl, gy / gl, gz / gl); col.push(tone[0], tone[1], tone[2]);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const f0 = F[at(i, j, k)] < 0;
    if (f0 !== (F[at(i + 1, j, k)] < 0)) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j - 1, k)], vid[at(i, j, k)], !f0);
    if (f0 !== (F[at(i, j + 1, k)] < 0)) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k - 1)], vid[at(i, j, k)], !f0);
    if (f0 !== (F[at(i, j, k + 1)] < 0)) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i - 1, j, k)], vid[at(i, j, k)], !f0);
  }
  return { positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), indices: new Uint32Array(idx) };
}
