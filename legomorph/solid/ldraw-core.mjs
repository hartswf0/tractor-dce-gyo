// Shared by Node and the browser: parse LDraw text and flatten a part to triangles and edge lines.
// `read(name)` returns the text of a library file (name lower-case, forward slashes) or null.
export function parseText(text) {
  const out = { refs: [], tris: [], lines: [] };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const c = line.charCodeAt(0);
    if (c === 49) {
      const t = line.split(/\s+/);
      if (t.length < 15) continue;
      out.refs.push({ m: t.slice(2, 14).map(Number), file: t.slice(14).join(' ').replace(/\\/g, '/').toLowerCase() });
    } else if (c === 50) {
      const n = line.split(/\s+/).slice(2, 8).map(Number);
      if (n.length === 6 && n.every(Number.isFinite)) out.lines.push(n);
    } else if (c === 51) {
      const n = line.split(/\s+/).slice(2, 11).map(Number);
      if (n.length === 9 && n.every(Number.isFinite)) out.tris.push(n);
    } else if (c === 52) {
      const n = line.split(/\s+/).slice(2, 14).map(Number);
      if (n.length === 12 && n.every(Number.isFinite)) {
        out.tris.push([n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7], n[8]]);
        out.tris.push([n[0], n[1], n[2], n[6], n[7], n[8], n[9], n[10], n[11]]);
      }
    }
  }
  return out;
}

export function compose(P, C) {
  const [px, py, pz, a, b, c, d, e, f, g, h, i] = P;
  const [cx, cy, cz, A, B, Cc, D, E, F, G, H, I] = C;
  return [
    a * cx + b * cy + c * cz + px, d * cx + e * cy + f * cz + py, g * cx + h * cy + i * cz + pz,
    a * A + b * D + c * G, a * B + b * E + c * H, a * Cc + b * F + c * I,
    d * A + e * D + f * G, d * B + e * E + f * H, d * Cc + e * F + f * I,
    g * A + h * D + i * G, g * B + h * E + i * H, g * Cc + h * F + i * I,
  ];
}
export const IDENT = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1];

// files: Map(name -> parsed). Returns Float32Arrays in part space.
export function flatten(rootName, files) {
  const tris = [], lines = [];
  (function walk(name, M, depth) {
    const f = files.get(name);
    if (!f || depth > 24) return;
    const [x, y, z, a, b, c, d, e, ff, g, h, i] = M;
    const put = (arr, src, n) => { for (let k = 0; k < n; k += 3) { const u = src[k], v = src[k + 1], w = src[k + 2]; arr.push(a * u + b * v + c * w + x, d * u + e * v + ff * w + y, g * u + h * v + i * w + z); } };
    for (const t of f.tris) put(tris, t, 9);
    for (const l of f.lines) put(lines, l, 6);
    for (const r of f.refs) walk(r.file, compose(M, r.m), depth + 1);
  })(rootName, IDENT, 0);
  return { tris: new Float32Array(tris), lines: new Float32Array(lines) };
}
