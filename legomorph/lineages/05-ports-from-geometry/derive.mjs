// derive.mjs — one part file in, its ports out. No branch on a part id, name, or family.
import { walk, TriBuf, xfPoint, xfDir } from './ldraw-walk.mjs';
import { PRIMITIVE_PORTS, TYPES, CYLINDER_RE, SECTION_RULES, CROSS_PERIMETER } from './primitive-ports.mjs';
import { probeSockets } from './socket-probe.mjs';

export const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const TI = Object.fromEntries(TYPES.map((t, i) => [t, i]));
const buf = new TriBuf();
const r2 = (v) => Math.round(v * 100) / 100;
const norm = (d) => { const l = Math.hypot(d[0], d[1], d[2]) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function axisOf(u) { // cardinal index, or the unit vector when oblique
  for (let i = 0; i < 6; i++) if (dot(u, AXES[i]) > 0.985) return i;
  return [Math.round(u[0] * 1000) / 1000, Math.round(u[1] * 1000) / 1000, Math.round(u[2] * 1000) / 1000];
}
function canon(u) { // one of the two directions of a line: largest component positive
  const ax = Math.abs(u[0]), ay = Math.abs(u[1]), az = Math.abs(u[2]);
  const s = (ax >= ay && ax >= az ? u[0] : ay >= az ? u[1] : u[2]) < 0 ? -1 : 1;
  return [u[0] * s, u[1] * s, u[2] * s];
}

export function derivePart(key, file) {
  buf.reset();
  const pts = [], opens = [], segs = [], other = {}, cyls = [];
  let inferred = 0;
  walk(key, file, buf, (base, W, inside) => {
    const specs = PRIMITIVE_PORTS[base];
    if (!specs) {
      if (CROSS_PERIMETER.has(base)) { segs.push({ t: inside ? 'axlehole' : 'axle', a: xfPoint(W, 0, 0, 0), b: xfPoint(W, 0, 1, 0) }); return true; }
      const m = CYLINDER_RE.exec(base);
      if (!m) return false;
      const sx = Math.hypot(W[3], W[6], W[9]), sz = Math.hypot(W[5], W[8], W[11]);
      const skew = Math.abs(W[3] * W[5] + W[6] * W[8] + W[9] * W[11]);
      if (Math.abs(sx - SECTION_RULES.r) <= SECTION_RULES.rTol && Math.abs(sz - SECTION_RULES.r) <= SECTION_RULES.rTol && skew < 0.05)
        cyls.push({ inside, frac: (+m[1]) / (+m[2]), a: xfPoint(W, 0, 0, 0), b: xfPoint(W, 0, 1, 0) });
      return true;
    }
    for (const s of specs) {
      if (s.k === 'other') other[s.t] = (other[s.t] || 0) + 1;
      else if (s.k === 'pt') pts.push({ t: s.t, p: xfPoint(W, ...s.p), n: norm(xfDir(W, ...s.n)), len: s.len ? s.len * Math.hypot(...xfDir(W, ...s.n)) : 0 });
      else if (s.k === 'open') opens.push({ t: s.t, p: xfPoint(W, ...s.p), n: norm(xfDir(W, ...s.n)) });
      else if (s.k === 'seg') segs.push({ t: s.t, a: xfPoint(W, ...s.a), b: xfPoint(W, ...s.b) });
    }
    return true;
  });
  const truncated = buf.n > 3e6 * 9;

  // bores: two openings back to back within 22 LDU are one through bore
  const used = new Array(opens.length).fill(false);
  for (let i = 0; i < opens.length; i++) {
    if (used[i]) continue;
    let best = -1, bd = Infinity;
    for (let j = 0; j < opens.length; j++) {
      if (j === i || used[j] || opens[j].t !== opens[i].t) continue;
      if (dot(opens[i].n, opens[j].n) > -0.985) continue;
      const v = [opens[j].p[0] - opens[i].p[0], opens[j].p[1] - opens[i].p[1], opens[j].p[2] - opens[i].p[2]];
      const d = -dot(v, opens[i].n);
      if (d <= 0.5 || d > 22) continue;
      const off = Math.hypot(v[0] + opens[i].n[0] * d, v[1] + opens[i].n[1] * d, v[2] + opens[i].n[2] * d);
      if (off > 0.6) continue;
      if (d < bd) { bd = d; best = j; }
    }
    if (best >= 0) { used[i] = used[best] = true; segs.push({ t: opens[i].t, a: opens[i].p, b: opens[best].p }); }
  }
  for (let i = 0; i < opens.length; i++) if (!used[i]) pts.push({ t: opens[i].t, p: opens[i].p, n: opens[i].n, len: 0 });

  // line features: merge collinear segments that touch (gap <= 1)
  const lineKey = (tag, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const L = Math.hypot(d[0], d[1], d[2]);
    if (L < 1e-6) return null;
    const u = canon([d[0] / L, d[1] / L, d[2] / L]);
    const ta = dot(a, u), tb = dot(b, u);
    const anchor = [a[0] - u[0] * ta, a[1] - u[1] * ta, a[2] - u[2] * ta];
    return { k: tag + '|' + u.map((v) => Math.round(v * 50)).join(',') + '|' + anchor.map((v) => Math.round(v * 2)).join(','), u, anchor, t0: Math.min(ta, tb), t1: Math.max(ta, tb) };
  };
  const mergeLines = (items, gap) => { // items: {tag, a, b, w} -> [{tag, u, at(t), t0, t1, w}]
    const groups = new Map();
    for (const s of items) {
      const lk = lineKey(s.tag, s.a, s.b);
      if (!lk) continue;
      let g = groups.get(lk.k);
      if (!g) groups.set(lk.k, g = { tag: s.tag, u: lk.u, anchor: lk.anchor, iv: [] });
      g.iv.push([lk.t0, lk.t1, (s.w ?? 1) * (lk.t1 - lk.t0)]);
    }
    const res = [];
    for (const g of groups.values()) {
      g.iv.sort((a, b) => a[0] - b[0]);
      const merged = [];
      for (const iv of g.iv) {
        const last = merged[merged.length - 1];
        if (last && iv[0] <= last[1] + gap) { last[1] = Math.max(last[1], iv[1]); last[2] += iv[2]; } else merged.push([iv[0], iv[1], iv[2]]);
      }
      const at = (t) => [g.anchor[0] + g.u[0] * t, g.anchor[1] + g.u[1] * t, g.anchor[2] + g.u[2] * t];
      for (const [t0, t1, w] of merged) res.push({ tag: g.tag, u: g.u, at, t0, t1, cover: w / (t1 - t0) });
    }
    return res;
  };
  // plain r4 cylinders read by section and facing (SECTION_RULES)
  for (const c of mergeLines(cyls.map((c) => ({ tag: c.inside ? 'in' : 'out', a: c.a, b: c.b, w: c.frac })), 0.5)) {
    const len = c.t1 - c.t0, R = SECTION_RULES;
    let t = null;
    if (c.tag === 'out') { if (c.cover >= R.bar.minCover && len >= R.bar.minLen) t = 'bar'; }
    else if (c.cover >= R.barhole.minCover) { if (len >= R.barhole.minLen) t = 'barhole'; }
    else if (c.cover >= R.clip.minCover && c.cover < R.clip.maxCover && len >= R.clip.minLen && len <= R.clip.maxLen) t = 'clip';
    if (t) { segs.push({ t, a: c.at(c.t0), b: c.at(c.t1) }); inferred++; }
  }
  const linePorts = [];
  for (const g of mergeLines(segs.map((s) => ({ tag: s.t, a: s.a, b: s.b })), 1)) {
    const len = g.t1 - g.t0;
    if (g.tag === 'pinhole' && len > 22) { // a long bore takes a pin at each mouth
      pts.push({ t: g.tag, p: g.at(g.t0), n: [-g.u[0], -g.u[1], -g.u[2]], len: 0 });
      pts.push({ t: g.tag, p: g.at(g.t1), n: g.u, len: 0 });
    } else linePorts.push({ t: g.tag, p: g.at((g.t0 + g.t1) / 2), u: g.u, len });
  }

  // bounding box from the triangles
  const a = buf.a, n = buf.n;
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i += 3) {
    if (a[i] < b[0]) b[0] = a[i]; if (a[i] > b[3]) b[3] = a[i];
    if (a[i + 1] < b[1]) b[1] = a[i + 1]; if (a[i + 1] > b[4]) b[4] = a[i + 1];
    if (a[i + 2] < b[2]) b[2] = a[i + 2]; if (a[i + 2] > b[5]) b[5] = a[i + 2];
  }

  // lattice phase: the part's own vertical ports, else the origin
  const phase = [0, 0];
  for (const ax of [0, 2]) {
    const h = new Map();
    for (const p of pts) {
      if (Math.abs(p.n[1]) < 0.985) continue;
      const m = Math.round((((p.p[ax] % 10) + 10) % 10) * 2) / 2 % 10;
      h.set(m, (h.get(m) || 0) + 1);
    }
    let bc = 0;
    for (const [m, c] of h) if (c > bc) { bc = c; phase[ax ? 1 : 0] = m; }
  }
  const probe = n ? probeSockets(a, n, phase) : { sites: [], diag: { cols: 0, skipped: 'empty' } };

  // ports out: [typeIndex, x, y, z, axis] or [typeIndex, x, y, z, axis, length] for a two-way line port
  const out = [], seen = new Set();
  const emit = (rec) => { const k = JSON.stringify(rec); if (!seen.has(k)) { seen.add(k); out.push(rec); } };
  for (const p of pts) emit([TI[p.t], r2(p.p[0]), r2(p.p[1]), r2(p.p[2]), axisOf(p.n)]);
  for (const l of linePorts) emit([TI[l.t], r2(l.p[0]), r2(l.p[1]), r2(l.p[2]), axisOf(l.u), Math.max(1, Math.round(l.len))]);

  // sockets: probe sites, except where the void is the inside of a tube or of a vertical bore
  let tubesDown = 0, tubesSeen = 0, inBore = 0, sockets = 0;
  const tubes = pts.filter((p) => p.t === 'tube' && p.n[1] > 0.985);
  const stubsDown = pts.filter((p) => p.t === 'bar' && p.n[1] > 0.985).length;
  tubesDown = tubes.length;
  const tubeHit = new Set();
  // the part's own 20-pitch lattice: where its up-studs and held voids agree; else the bounding box
  const m20 = (v) => ((Math.round(v) % 20) + 20) % 20;
  const lat = [0, 2].map((ax) => {
    const h = new Map();
    for (const p of pts) if (p.t === 'stud' && p.n[1] < -0.985) h.set(m20(p.p[ax]), (h.get(m20(p.p[ax])) || 0) + 1);
    for (const s of probe.sites) if (s[3] >= 2) h.set(m20(s[ax]), (h.get(m20(s[ax])) || 0) + 1);
    let best = m20(b[ax] + 10), bc = 0;
    for (const [k, c] of h) if (c > bc) { bc = c; best = k; }
    return best;
  });
  const weak = [], settledSites = [];
  for (const s of probe.sites) {
    // a void that is only touched, not held, counts on the lattice only
    if (s[3] < 2 && (process.env.NOWEAK || m20(s[0]) !== lat[0] || m20(s[2]) !== lat[1] || Math.abs(s[0] - Math.round(s[0])) > 0.01 || Math.abs(s[2] - Math.round(s[2])) > 0.01)) continue;
    let merged = false;
    for (let i = 0; i < tubes.length; i++) {
      const t = tubes[i];
      if (Math.abs(t.p[0] - s[0]) <= 1 && Math.abs(t.p[2] - s[2]) <= 1 && Math.abs(t.p[1] - s[1]) <= 4.5) { tubeHit.add(i); merged = true; }
    }
    if (!merged) for (const l of linePorts) {
      if ((l.t === 'pinhole' || l.t === 'axlehole') && Math.abs(l.u[1]) > 0.985 && Math.abs(l.p[0] - s[0]) <= 1 && Math.abs(l.p[2] - s[2]) <= 1) { inBore++; merged = true; break; }
    }
    if (!merged) for (const p of pts) {
      if (p.t === 'pinhole' && Math.abs(p.n[1]) > 0.985 && Math.abs(p.p[0] - s[0]) <= 1 && Math.abs(p.p[2] - s[2]) <= 1) { inBore++; merged = true; break; }
    }
    if (merged) continue;
    sockets++;
    emit([TI.socket, r2(s[0]), r2(s[1]), r2(s[2]), 2]);
    if (s[3] < 2) weak.push([r2(s[0]), r2(s[1]), r2(s[2])]);
    if (s[3] === 3) settledSites.push([r2(s[0]), r2(s[1]), r2(s[2])]);
  }
  tubesSeen = tubeHit.size;

  // confidence from internal evidence only (no registry is consulted)
  const nOther = Object.keys(other).length;
  const oblique = out.some((p) => typeof p[4] !== 'number');
  let c;
  const flags = [];
  if (!out.length && !nOther) c = 0;
  else {
    c = 0.9;
    if (nOther) { c -= 0.2; flags.push('other'); }
    if (oblique) { c -= 0.15; flags.push('oblique'); }
    if (inferred) { c -= 0.1; flags.push('section-inferred'); }
    if ((tubesDown + stubsDown) > 0 && sockets === 0 && tubesSeen === 0) { c -= 0.25; flags.push('understructure-no-socket'); }
    if (tubesDown > 0 && tubesSeen < tubesDown) { c -= 0.1; flags.push('tube-not-probed'); }
    if (weak.length) { c -= 0.1; flags.push('weak-sockets'); }
    if (probe.diag.skipped || truncated) { c -= 0.2; flags.push('probe-' + (probe.diag.skipped || 'truncated')); }
    const studsUp = out.filter((p) => p[0] === TI.stud && p[4] === 3);
    if (sockets > 0 && studsUp.length === sockets && !nOther && !oblique) {
      // every socket lies straight under a stud at one offset: a pure stacker
      const key = new Set(out.filter((p) => p[0] === TI.socket).map((p) => p[1] + ',' + p[3]));
      if (studsUp.every((p) => key.has(p[1] + ',' + p[3]))) c += 0.05;
    }
    c = Math.max(0.1, Math.round(c * 100) / 100);
  }
  return {
    b: n ? b.map((v) => Math.round(v * 10) / 10) : null,
    ports: out, other, c, flags, weak, settledSites,
    diag: { tris: n / 9, cols: probe.diag.cols, inBore, tubesDown, tubesSeen, stubsDown },
  };
}
