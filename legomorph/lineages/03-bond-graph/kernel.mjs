// Lego Morph lineage 03-bond-graph: headless kernel. Node and browser, no imports.
// State = parts with poses + bonds (one compatible port pair each).
// Change = one operation with preconditions, checked against the head revision.
// Every accepted operation is a commit in an append-only journal.
// Nothing in this file names a part, a part number, or a family; all of that is data.

export const LINEAGE = '03-bond-graph';
const AX = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const VERBS = ['pick', 'turn', 'press', 'pull', 'drop'];

export function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }

// The 24 axis-aligned orientations (copied from ldraw-affordance/src/engine.js).
export const ORIENTATIONS = (() => { const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mats = []; for (const x of AX) for (const y of AX) { if (dot(x, y) !== 0) continue; const z = cross(x, y); mats.push([x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]); } return mats; })();
// P2: returns the snapped orientation, or null when r is not one of the 24.
export function orient(r) {
  if (!Array.isArray(r) || r.length !== 9) return null;
  const s = r.map(v => Math.round(v));
  for (let i = 0; i < 9; i++) if (!Number.isFinite(r[i]) || Math.abs(r[i] - s[i]) > 1e-6) return null;
  for (const o of ORIENTATIONS) { let same = true; for (let i = 0; i < 9; i++) if (o[i] !== s[i]) { same = false; break; } if (same) return s; }
  return null;
}
export function rotY(quarter) { return [[1, 0, 0, 0, 1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0, -1, 0, 0], [-1, 0, 0, 0, 1, 0, 0, 0, -1], [0, 0, -1, 0, 1, 0, 1, 0, 0]][((quarter % 4) + 4) % 4]; }

// ---------------------------------------------------------------------------
// Data: every part becomes {body box, ports, protrusion boxes} by the same rules.
export function prepare(subset) {
  const rules = subset.rules, tol = rules.positionTolerance ?? 0.01, ntol = rules.normalTolerance ?? 0.999;
  const compatMemo = new Map();
  // copied from engine.js compatibility(): a rule must exist for the two (type, gender) pairs.
  const compat = (pa, pb) => {
    const k = pa.type + ':' + pa.gender + '|' + pb.type + ':' + pb.gender;
    if (compatMemo.has(k)) return compatMemo.get(k);
    const rule = rules.rules.find(r => (r.a.type === pa.type && r.a.gender === pa.gender && r.b.type === pb.type && r.b.gender === pb.gender) || (r.a.type === pb.type && r.a.gender === pb.gender && r.b.type === pa.type && r.b.gender === pa.gender));
    const opposite = (pa.gender === 'male' && pb.gender === 'female') || (pa.gender === 'female' && pb.gender === 'male') || pa.gender === 'neutral' || pb.gender === 'neutral';
    const out = rule && opposite && (rule.normalRelation || 'opposed') === 'opposed' ? rule.joint : null;
    compatMemo.set(k, out); return out;
  };
  const defs = new Map();
  for (const src of subset.parts) {
    const box = src.b.slice(), ports = [], counts = {};
    for (const row of src.ports || []) {
      const pt = subset.portTypes[row[0]]; if (!pt) continue;
      const k = counts[pt.prefix] = (counts[pt.prefix] || 0) + 1;
      ports.push({ id: pt.prefix + (k - 1), type: pt.type, gender: pt.gender, p: [row[1], row[2], row[3]], n: AX[row[4]], protrude: pt.protrude || 0, half: pt.half || 0 });
    }
    // Body = box with the protrusion layer taken off: where a box face lies exactly one
    // protrusion height beyond the base plane of the ports that look that way, the face moves back.
    const body = box.slice();
    for (let d = 0; d < 6; d++) {
      const a = d >> 1, sign = d & 1 ? -1 : 1; let base = null, h = 0;
      for (const p of ports) if (p.protrude > 0 && p.n[a] === sign) { const c = p.p[a] * sign; if (base === null || c > base) { base = c; h = p.protrude; } }
      if (base === null) continue;
      const face = (sign > 0 ? box[a + 3] : box[a]) * sign;
      if (Math.abs(face - (base + h)) <= 0.5) { if (sign > 0) body[a + 3] = base * sign; else body[a] = base * sign; }
    }
    // Derived receptors (the registry has none): one per pitch cell of a body face.
    for (const rule of subset.derive || []) {
      const n = AX[rule.axis], a = rule.axis >> 1, sign = rule.axis & 1 ? -1 : 1, u = (a + 1) % 3, v = (a + 2) % 3;
      const face = sign > 0 ? body[a + 3] : body[a];
      const nu = Math.round((body[u + 3] - body[u]) / rule.pitch), nv = Math.round((body[v + 3] - body[v]) / rule.pitch);
      let k = 0;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const p = [0, 0, 0]; p[a] = face; p[u] = body[u] + rule.pitch * (i + 0.5); p[v] = body[v] + rule.pitch * (j + 0.5);
        ports.push({ id: rule.prefix + (k++), type: rule.type, gender: rule.gender, p, n, protrude: 0, half: 0, derived: true });
      }
    }
    const portIx = new Map(ports.map((p, i) => [p.id, i]));
    defs.set(src.id, { id: src.id, d: src.d, box, body, ports, portIx });
  }
  const f = subset.floor, fpt = subset.portTypes[f.portType];
  const floor = { y: f.y, studded: !!f.studded, pitch: f.pitch, phase: f.phase.slice(), extent: f.extent.slice(), up: AX[f.up], port: { type: fpt.type, gender: fpt.gender, protrude: fpt.protrude || 0, half: fpt.half || 0, prefix: fpt.prefix } };
  let maxProtrude = floor.port.protrude; for (const d of defs.values()) for (const p of d.ports) if (p.protrude > maxProtrude) maxProtrude = p.protrude;
  return { defs, rules, tol, ntol, compat, floor, maxProtrude, colors: subset.colors || {}, starter: subset.starter || {}, ids: subset.parts.map(p => p.id), words: [...new Set(subset.parts.flatMap(p => [p.c, ...String(p.d).split(/[^A-Za-z]+/)]).filter(w => w && w.length > 3 && w[0] !== w[0].toLowerCase()).map(w => w.toLowerCase()))] };
}

// World placement of one part: body box, port positions and normals, protrusion boxes.
export function place(def, t, r) {
  const b = def.body, box = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 3; i++) {
    let lo = t[i], hi = t[i];
    for (let j = 0; j < 3; j++) { const m = r[i * 3 + j]; if (m > 0) { lo += m * b[j]; hi += m * b[j + 3]; } else if (m < 0) { lo += m * b[j + 3]; hi += m * b[j]; } }
    box[i] = lo; box[i + 3] = hi;
  }
  const n = def.ports.length, pp = new Array(n), pn = new Array(n), sb = [];
  for (let i = 0; i < n; i++) {
    const p = def.ports[i], q = mv(r, p.p), w = [q[0] + t[0], q[1] + t[1], q[2] + t[2]], nn = mv(r, p.n);
    pp[i] = w; pn[i] = nn;
    if (p.protrude > 0) sb.push({ i, box: protrusion(w, nn, p.protrude, p.half) });
  }
  return { box, pp, pn, sb };
}
function protrusion(w, n, h, half) {
  const s = [0, 0, 0, 0, 0, 0];
  for (let a = 0; a < 3; a++) { if (Math.abs(n[a]) > 0.5) { const e = w[a] + h * n[a]; s[a] = Math.min(w[a], e); s[a + 3] = Math.max(w[a], e); } else { s[a] = w[a] - half; s[a + 3] = w[a] + half; } }
  return s;
}
const overlap = (a, b, e) => a[0] < b[3] - e && b[0] < a[3] - e && a[1] < b[4] - e && b[1] < a[4] - e && a[2] < b[5] - e && b[2] < a[5] - e;
const bondKey = b => b.a + '|' + b.aPort + '|' + b.b + '|' + b.bPort;
const FLOOR = 'floor';

function floorPortAt(floor, p, tol) {
  if (!floor.studded || Math.abs(p[1] - floor.y) > tol) return null;
  const fi = (p[0] - floor.phase[0]) / floor.pitch, fk = (p[2] - floor.phase[1]) / floor.pitch, i = Math.round(fi), k = Math.round(fk);
  if (Math.abs(fi - i) * floor.pitch > tol || Math.abs(fk - k) * floor.pitch > tol) return null;
  if (p[0] < floor.extent[0] || p[0] > floor.extent[2] || p[2] < floor.extent[1] || p[2] > floor.extent[3]) return null;
  return { id: floor.port.prefix + ':' + i + ':' + k, type: floor.port.type, gender: floor.port.gender, n: floor.up };
}
function floorPortById(floor, id) {
  const m = String(id).split(':'); if (m.length !== 3 || m[0] !== floor.port.prefix) return null;
  const i = Number(m[1]), k = Number(m[2]); if (!Number.isInteger(i) || !Number.isInteger(k)) return null;
  const p = [floor.phase[0] + floor.pitch * i, floor.y, floor.phase[1] + floor.pitch * k];
  if (p[0] < floor.extent[0] || p[0] > floor.extent[2] || p[2] < floor.extent[1] || p[2] > floor.extent[3]) return null;
  return { id, type: floor.port.type, gender: floor.port.gender, p, n: floor.up };
}
// Floor protrusions that enter a box: [{id, box}]
function floorProtrusionsIn(floor, box, e) {
  const out = [], fp = floor.port; if (!floor.studded || fp.protrude <= 0) return out;
  const up = floor.up[1] < 0 ? -1 : 1, y0 = Math.min(floor.y, floor.y + up * fp.protrude), y1 = Math.max(floor.y, floor.y + up * fp.protrude);
  if (!(box[1] < y1 - e && y0 < box[4] - e)) return out;
  const lo = (c, ph) => Math.ceil((c + e - fp.half - ph) / floor.pitch - 1e-9), hi = (c, ph) => Math.floor((c - e + fp.half - ph) / floor.pitch + 1e-9);
  for (let i = lo(box[0], floor.phase[0]); i <= hi(box[3], floor.phase[0]); i++) for (let k = lo(box[2], floor.phase[1]); k <= hi(box[5], floor.phase[1]); k++) {
    const cx = floor.phase[0] + floor.pitch * i, cz = floor.phase[1] + floor.pitch * k;
    if (cx < floor.extent[0] || cx > floor.extent[2] || cz < floor.extent[1] || cz > floor.extent[3]) continue;
    const sbox = [cx - fp.half, y0, cz - fp.half, cx + fp.half, y1, cz + fp.half];
    if (overlap(sbox, box, e)) out.push({ id: fp.prefix + ':' + i + ':' + k, box: sbox });
  }
  return out;
}

// ---------------------------------------------------------------------------
// LDraw line type 1, and back. Import derives the bond graph from poses alone.
const fmt = n => (Math.abs(n) < 1e-9 ? '0' : Number(n.toFixed(6)).toString());
export function exportLines(parts) {
  const out = [];
  for (const p of parts) { if (p.where !== 'build') continue; out.push('0 !LEGOMORPH part ' + p.id); out.push('1 ' + p.color + ' ' + p.t.map(fmt).join(' ') + ' ' + p.r.map(fmt).join(' ') + ' ' + p.part + '.dat'); }
  return out;
}
export function importLDraw(text, data) {
  const parts = []; let pending = null, auto = 0;
  for (const line of String(text).split(/\r?\n/)) {
    const f = line.trim().split(/\s+/);
    if (f[0] === '0' && f[1] === '!LEGOMORPH' && f[2] === 'part') pending = f[3];
    else if (f[0] === '1' && f.length >= 15) { const n = f.slice(2, 14).map(Number); parts.push({ id: pending || ('imp' + (auto++)), part: f.slice(14).join(' ').replace(/\.dat$/i, ''), color: Number(f[1]), t: n.slice(0, 3), r: n.slice(3), where: 'build' }); pending = null; }
  }
  return { parts, bonds: deriveBonds(parts, data) };
}
// Every compatible, coincident, opposed port pair among build parts and the floor.
export function deriveBonds(parts, data) {
  const { defs, tol, ntol, compat, floor } = data, at = new Map(), out = [];
  const key = p => Math.round(p[0]) + ',' + Math.round(p[1]) + ',' + Math.round(p[2]);
  for (const part of parts) {
    if (part.where !== 'build') continue; const def = defs.get(part.part); if (!def) continue;
    const w = place(def, part.t, part.r);
    for (let i = 0; i < def.ports.length; i++) {
      const port = def.ports[i], k = key(w.pp[i]), list = at.get(k);
      if (list) for (const o of list) {
        if (o.part === part) continue; const joint = compat(port, o.port); if (!joint) continue;
        if (dot(w.pn[i], o.n) > -ntol || Math.hypot(w.pp[i][0] - o.p[0], w.pp[i][1] - o.p[1], w.pp[i][2] - o.p[2]) > tol) continue;
        out.push(port.gender === 'male' ? { a: part.id, aPort: port.id, b: o.part.id, bPort: o.port.id, joint } : { a: o.part.id, aPort: o.port.id, b: part.id, bPort: port.id, joint });
      }
      if (list) list.push({ part, port, p: w.pp[i], n: w.pn[i] }); else at.set(k, [{ part, port, p: w.pp[i], n: w.pn[i] }]);
      const fp = floorPortAt(floor, w.pp[i], tol);
      if (fp) { const joint = compat(port, fp); if (joint && dot(w.pn[i], fp.n) <= -ntol) out.push({ a: FLOOR, aPort: fp.id, b: part.id, bPort: port.id, joint }); }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// The full invariant suite, recomputed from plain state. It shares place() and the
// data with the kernel but none of the kernel's incremental indexes.
export function checkState(parts, bonds, data, ctx = {}) {
  const { defs, tol, ntol, compat, floor } = data, results = [], cost = {};
  const timed = (id, fn) => { const t0 = now(); let r; try { r = fn(); } catch (e) { r = { ok: false, detail: 'checker threw: ' + e.message }; } cost[id] = now() - t0; results.push({ id, ok: r.ok, detail: r.detail }); };
  const firstIx = new Map(); parts.forEach((p, i) => { if (!firstIx.has(p.id)) firstIx.set(p.id, i); });
  const W = parts.map(p => (p.where === 'hand' || !defs.has(p.part)) ? null : place(defs.get(p.part), p.t, p.r));
  const byPort = new Map(), bondList = [...bonds];
  for (const b of bondList) { byPort.set(b.a + '|' + b.aPort, (byPort.get(b.a + '|' + b.aPort) || []).concat([b])); byPort.set(b.b + '|' + b.bPort, (byPort.get(b.b + '|' + b.bPort) || []).concat([b])); }
  const bonded = (aId, aPort, bId) => (byPort.get(aId + '|' + aPort) || []).some(b => (b.a === aId && b.b === bId) || (b.b === aId && b.a === bId));

  timed('I1', () => {
    const C = 40, cells = new Map(), bad = [];
    const each = (box, fn) => { for (let x = Math.floor((box[0] + tol) / C); x <= Math.floor((box[3] - tol) / C); x++) for (let y = Math.floor((box[1] + tol) / C); y <= Math.floor((box[4] - tol) / C); y++) for (let z = Math.floor((box[2] + tol) / C); z <= Math.floor((box[5] - tol) / C); z++) fn((x + 8192) * 268435456 + (y + 8192) * 16384 + (z + 8192)); };
    W.forEach((w, i) => { if (w) each(w.box, k => { const l = cells.get(k); if (l) l.push(i); else cells.set(k, [i]); }); });
    const seen = new Set();
    W.forEach((w, i) => {
      if (!w || bad.length > 8) return; const p = parts[i];
      if (w.box[4] > floor.y + tol) bad.push(p.id + ' is ' + fmt(w.box[4] - floor.y) + ' LDU into the floor');
      each(w.box, k => { for (const j of cells.get(k)) { if (j <= i) continue; const pk = i * 1048576 + j; if (seen.has(pk)) continue; seen.add(pk); if (overlap(w.box, W[j].box, tol)) bad.push(p.id + ' and ' + parts[j].id + ' share volume'); } });
      for (const s of w.sb) { const sid = defs.get(p.part).ports[s.i].id; const hit = new Set(); each(s.box, k => { const l = cells.get(k); if (l) for (const j of l) if (j !== i && !hit.has(j) && overlap(s.box, W[j].box, tol)) hit.add(j); }); for (const j of hit) if (!bonded(p.id, sid, parts[j].id)) bad.push('port ' + sid + ' of ' + p.id + ' is inside ' + parts[j].id + ' with no bond'); }
      for (const fs of floorProtrusionsIn(floor, w.box, tol)) if (!bonded(FLOOR, fs.id, p.id)) bad.push('floor port ' + fs.id + ' is inside ' + p.id + ' with no bond');
    });
    return { ok: !bad.length, detail: bad.length ? bad.slice(0, 4).join('; ') : 'no shared volume among ' + W.filter(Boolean).length + ' placed parts' };
  });

  timed('I2', () => {
    const bad = [], used = new Set();
    const res = (id, portId) => {
      if (id === FLOOR) { const fp = floorPortById(floor, portId); return fp ? { port: fp, p: fp.p, n: fp.n } : null; }
      const i = firstIx.get(id); if (i === undefined) return null; const p = parts[i], def = defs.get(p.part); if (!def || p.where !== 'build') return null;
      const pi = def.portIx.get(portId); if (pi === undefined) return null; return { port: def.ports[pi], p: W[i].pp[pi], n: W[i].pn[pi] };
    };
    for (const b of bondList) {
      if (bad.length > 8) break; const A = res(b.a, b.aPort), B = res(b.b, b.bPort), name = b.a + '.' + b.aPort + '~' + b.b + '.' + b.bPort;
      if (!A || !B) { bad.push(name + ': a port or part is missing or not in the build'); continue; }
      if (!compat(A.port, B.port)) { bad.push(name + ': ' + A.port.type + '/' + A.port.gender + ' with ' + B.port.type + '/' + B.port.gender + ' is not in the rule table'); continue; }
      const d = Math.hypot(A.p[0] - B.p[0], A.p[1] - B.p[1], A.p[2] - B.p[2]);
      if (d > tol) { bad.push(name + ': ports are ' + fmt(d) + ' LDU apart'); continue; }
      if (dot(A.n, B.n) > -ntol) { bad.push(name + ': normals are not opposed'); continue; }
      for (const k of [b.a + '|' + b.aPort, b.b + '|' + b.bPort]) { if (used.has(k)) bad.push(name + ': port ' + k + ' carries two bonds'); used.add(k); }
    }
    return { ok: !bad.length, detail: bad.length ? bad.slice(0, 4).join('; ') : bondList.length + ' bonds, each compatible, coincident, opposed' };
  });

  timed('I3', () => {
    const adj = new Map(), link = (x, y) => { const l = adj.get(x); if (l) l.push(y); else adj.set(x, [y]); };
    for (const b of bondList) { link(b.a, b.b); link(b.b, b.a); }
    const reached = new Set([FLOOR]), queue = [FLOOR]; let build = 0;
    parts.forEach((p, i) => { if (p.where !== 'build') return; build++; if (W[i] && Math.abs(W[i].box[4] - floor.y) <= tol && !reached.has(p.id)) { reached.add(p.id); queue.push(p.id); } });
    while (queue.length) { const x = queue.pop(); for (const y of adj.get(x) || []) if (!reached.has(y)) { reached.add(y); queue.push(y); } }
    const floating = parts.filter(p => p.where === 'build' && !reached.has(p.id)).map(p => p.id);
    return { ok: !floating.length, detail: floating.length ? 'no path to the floor: ' + floating.slice(0, 6).join(', ') : build + ' build parts, each with a bond path to the floor or resting on it' };
  });

  timed('I4', () => {
    const g = ctx.genesis; const census = {}, ids = new Set(), dups = [];
    for (const p of parts) { census[p.part] = (census[p.part] || 0) + 1; if (ids.has(p.id)) dups.push(p.id); ids.add(p.id); }
    const bad = [];
    if (dups.length) bad.push('duplicate part id: ' + dups.slice(0, 4).join(', '));
    if (g) { if (parts.length !== g.count) bad.push('part count ' + parts.length + ' is not the starting count ' + g.count); for (const k of new Set([...Object.keys(census), ...Object.keys(g.census)])) if ((census[k] || 0) !== (g.census[k] || 0)) { bad.push('count of ' + k + ' changed from ' + (g.census[k] || 0) + ' to ' + (census[k] || 0)); break; } }
    const lost = parts.filter(p => !['pile', 'hand', 'build'].includes(p.where)).length; if (lost) bad.push(lost + ' parts are nowhere');
    const tally = { pile: 0, hand: 0, build: 0 }; for (const p of parts) tally[p.where] = (tally[p.where] || 0) + 1;
    return { ok: !bad.length, detail: bad.length ? bad.join('; ') : 'pile ' + tally.pile + ' + hand ' + tally.hand + ' + build ' + tally.build + ' = ' + parts.length + (g ? ' (start ' + g.count + ')' : '') };
  });

  timed('I5', () => ctx.source ? ctx.source : { ok: true, detail: 'source scan not run in this context (run scanSource on kernel.mjs)' });

  timed('I6', () => {
    const text = exportLines(parts).join('\n'), imp = importLDraw(text, data);
    const build = parts.filter(p => p.where === 'build'), byId = new Map(build.map(p => [p.id, p])), bad = [];
    if (imp.parts.length !== build.length) bad.push('import has ' + imp.parts.length + ' parts, build has ' + build.length);
    for (const q of imp.parts) { const p = byId.get(q.id); if (!p || p.part !== q.part || p.t.some((v, i) => Math.abs(v - q.t[i]) > 1e-6) || p.r.some((v, i) => Math.abs(v - q.r[i]) > 1e-6)) { bad.push('part ' + q.id + ' does not come back the same'); break; } }
    const have = new Set(bondList.map(bondKey)), got = new Set(imp.bonds.map(bondKey));
    let missing = 0, extra = 0; for (const k of have) if (!got.has(k)) missing++; for (const k of got) if (!have.has(k)) extra++;
    if (missing || extra) bad.push('bond graph differs after import: ' + missing + ' recorded bonds not re-derived, ' + extra + ' derived bonds not recorded');
    return { ok: !bad.length, detail: bad.length ? bad.join('; ') : 'export then import: ' + build.length + ' parts, ' + have.size + ' bonds, same graph' };
  });

  timed('I7', () => {
    const r = ctx.refusals || { total: 0, bare: 0 };
    return { ok: r.bare === 0, detail: r.total + ' refusals, ' + r.bare + ' without a property or invariant' };
  });
  return { ok: results.every(r => r.ok), results, cost };
}

// I5: a static scan of the kernel source for any part number, part name word, or family word.
export function scanSource(src, data) {
  const hits = [], lines = String(src).split('\n');
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const idRe = new RegExp('(^|[^A-Za-z0-9_.])(' + data.ids.map(esc).join('|') + ')($|[^A-Za-z0-9_])'), wordRe = new RegExp('\\b(' + data.words.map(esc).join('|') + ')s?\\b', 'i');
  const branchRe = /(\.part|\bpart|\.d|\.c|family|name)\s*(===|!==|==|!=)\s*['"`]|switch\s*\(\s*[^)]*\b(part|family|name)\s*\)|\.(startsWith|endsWith|includes|match|test)\(\s*['"`/][^)]*\)\s*.*\bpart\b/;
  lines.forEach((line, i) => { if (idRe.test(line)) hits.push('line ' + (i + 1) + ': part number literal'); else if (wordRe.test(line)) hits.push('line ' + (i + 1) + ': part or family word "' + wordRe.exec(line)[1] + '"'); else if (branchRe.test(line)) hits.push('line ' + (i + 1) + ': comparison of a part field with a literal'); });
  return { ok: !hits.length, detail: hits.length ? hits.slice(0, 5).join('; ') : lines.length + ' source lines scanned for ' + data.ids.length + ' part numbers and ' + data.words.length + ' name words: none' };
}

// ---------------------------------------------------------------------------
// Piles. A pile part rests on the bare floor outside the port lattice of the floor.
export function makePile(data, counts, seed = 1) {
  const rnd = mulberry32(seed), palette = Object.keys(data.colors).map(Number), parts = [], f = data.floor;
  const width = Math.max(f.extent[2] - f.extent[0], 640), x0 = -width / 2; let x = x0, z = f.extent[3] + 60, rowDepth = 0, n = 0;
  const order = []; for (const [part, c] of Object.entries(counts)) for (let i = 0; i < c; i++) order.push(part);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (const part of order) {
    const def = data.defs.get(part); if (!def) continue; const b = def.body, w = b[3] - b[0], d = b[5] - b[2];
    if (x + w > x0 + width) { x = x0; z += rowDepth + 12; rowDepth = 0; }
    parts.push({ id: 'p' + (n++), part, color: palette[Math.floor(rnd() * palette.length)], t: [x - b[0], f.y - b[4], z - b[2]], r: ID.slice(), where: 'pile' });
    x += w + 12; if (d > rowDepth) rowDepth = d;
  }
  return parts;
}

// ---------------------------------------------------------------------------
export function createKernel(data, opts = {}) {
  const { defs, tol, ntol, compat, floor } = data;
  const checkEvery = opts.checkEvery ?? 1, locate = opts.locate ?? true, readSet = opts.readSet ?? true;
  const parts = [], idIx = new Map(), bonds = new Map(), occ = new Map(), partBonds = new Map();
  const cells = new Map(), portAt = new Map(), pileByType = new Map(), buildSet = new Set();
  const journal = [], commits = [];
  let rev = 0, seq = 0, sinceCheck = 0, lastGoodCommit = 0, lastGoodRev = 0, lastReport = null, source = opts.source || null;
  let breaker = { open: false };
  const stats = { applyMs: 0, checkMs: 0, checks: 0, checkCost: {}, proposed: 0, accepted: 0, refused: 0, bare: 0, trips: 0 };
  const C = 40, E = tol;

  // ---- indexes (all mutation goes through setPart / addBond / removeBond) ----
  const eachCell = (box, fn) => { for (let x = Math.floor((box[0] + E) / C); x <= Math.floor((box[3] - E) / C); x++) for (let y = Math.floor((box[1] + E) / C); y <= Math.floor((box[4] - E) / C); y++) for (let z = Math.floor((box[2] + E) / C); z <= Math.floor((box[5] - E) / C); z++) fn((x + 8192) * 268435456 + (y + 8192) * 16384 + (z + 8192)); };
  const pkey = (x, y, z) => (x + 8192) * 268435456 + (y + 8192) * 16384 + (z + 8192);
  function index(ix) {
    const p = parts[ix]; if (p.where === 'hand') { p.w = null; return; }
    const def = defs.get(p.part), w = p.w = place(def, p.t, p.r);
    eachCell(w.box, k => { const l = cells.get(k); if (l) l.push(ix); else cells.set(k, [ix]); });
    if (p.where === 'build') { buildSet.add(ix); for (let i = 0; i < w.pp.length; i++) { const q = w.pp[i], k = pkey(Math.round(q[0]), Math.round(q[1]), Math.round(q[2])), l = portAt.get(k); if (l) l.push(ix, i); else portAt.set(k, [ix, i]); } }
    else if (p.where === 'pile' && idIx.get(p.id) === ix) { let s = pileByType.get(p.part); if (!s) pileByType.set(p.part, s = new Set()); s.add(p.id); }
  }
  function unindex(ix) {
    const p = parts[ix], w = p.w; if (!w) return;
    eachCell(w.box, k => { const l = cells.get(k); if (!l) return; const i = l.indexOf(ix); if (i >= 0) l.splice(i, 1); if (!l.length) cells.delete(k); });
    if (p.where === 'build') { buildSet.delete(ix); for (let i = 0; i < w.pp.length; i++) { const q = w.pp[i], k = pkey(Math.round(q[0]), Math.round(q[1]), Math.round(q[2])), l = portAt.get(k); if (!l) continue; for (let j = 0; j < l.length; j += 2) if (l[j] === ix && l[j + 1] === i) { l.splice(j, 2); break; } if (!l.length) portAt.delete(k); } }
    else if (p.where === 'pile') { const s = pileByType.get(p.part); if (s && idIx.get(p.id) === ix) s.delete(p.id); }
    p.w = null;
  }
  const FIELDS = ['where', 'holder', 't', 'r', 'movedRev', 'movedBy', 'rest'];
  const snap = p => ({ where: p.where, holder: p.holder, t: p.t, r: p.r, movedRev: p.movedRev, movedBy: p.movedBy, rest: p.rest });
  function setPart(ix, next, delta) { const p = parts[ix], before = snap(p); unindex(ix); for (const f of FIELDS) if (f in next) p[f] = next[f]; index(ix); if (delta) delta.push(['p', ix, before, snap(p)]); }
  function addBond(b, delta) { const k = bondKey(b); bonds.set(k, b); for (const [id, port] of [[b.a, b.aPort], [b.b, b.bPort]]) { occ.set(id + '|' + port, k); let s = partBonds.get(id); if (!s) partBonds.set(id, s = new Set()); s.add(k); } if (delta) delta.push(['b+', b]); }
  function removeBond(b, delta) { const k = bondKey(b); if (!bonds.delete(k)) return; for (const [id, port] of [[b.a, b.aPort], [b.b, b.bPort]]) { if (occ.get(id + '|' + port) === k) occ.delete(id + '|' + port); const s = partBonds.get(id); if (s) s.delete(k); } if (delta) delta.push(['b-', b]); }
  function createPart(rec, delta) { const ix = parts.length; parts.push(rec); if (!idIx.has(rec.id)) idIx.set(rec.id, ix); index(ix); if (delta) delta.push(['c', ix, { id: rec.id, part: rec.part, color: rec.color, ...snap(rec) }]); return ix; }
  function step(s, dir) {
    if (s[0] === 'p') { const ix = s[1], p = parts[ix], v = dir > 0 ? s[3] : s[2]; unindex(ix); for (const f of FIELDS) p[f] = v[f]; index(ix); }
    else if (s[0] === 'b+') { if (dir > 0) addBond(s[1]); else removeBond(s[1]); }
    else if (s[0] === 'b-') { if (dir > 0) removeBond(s[1]); else addBond(s[1]); }
    else if (s[0] === 'c') { if (dir > 0) createPart({ ...s[2], home: { t: s[2].t, r: s[2].r } }); else { const ix = parts.length - 1; unindex(ix); const p = parts.pop(); if (idIx.get(p.id) === ix) idIx.delete(p.id); } }
  }
  const undo = d => { for (let i = d.length - 1; i >= 0; i--) step(d[i], -1); };
  const redo = d => { for (let i = 0; i < d.length; i++) step(d[i], 1); };

  // ---- genesis ----
  for (const g of opts.pile || []) createPart({ id: g.id, part: g.part, color: g.color ?? 16, where: 'pile', holder: null, t: g.t.slice(), r: g.r.slice(), movedRev: 0, movedBy: null, rest: true, home: { t: g.t.slice(), r: g.r.slice() }, w: null });
  const genesis = { count: parts.length, census: {}, parts: parts.map(p => ({ id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: 'pile' })) };
  for (const p of parts) genesis.census[p.part] = (genesis.census[p.part] || 0) + 1;

  // ---- queries ----
  function bodiesIn(box, except) { const out = []; eachCell(box, k => { const l = cells.get(k); if (l) for (const j of l) if (j !== except && !out.includes(j) && overlap(box, parts[j].w.box, E)) out.push(j); }); return out; }
  function portsNear(q) {
    const out = [], xs = new Set([Math.round(q[0] - tol), Math.round(q[0] + tol)]), ys = new Set([Math.round(q[1] - tol), Math.round(q[1] + tol)]), zs = new Set([Math.round(q[2] - tol), Math.round(q[2] + tol)]);
    for (const x of xs) for (const y of ys) for (const z of zs) { const l = portAt.get(pkey(x, y, z)); if (!l) continue; for (let j = 0; j < l.length; j += 2) { const w = parts[l[j]].w.pp[l[j + 1]]; if (Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]) <= tol) out.push(l[j], l[j + 1]); } }
    return out;
  }
  const conflictOf = (p, base) => (p && p.movedRev > base ? { rev: p.movedRev, hand: p.movedBy, part: p.id } : undefined);

  // The preconditions of a press, checked against the head revision.
  function pressCheck(ix, t, r, base) {
    const self = parts[ix], def = defs.get(self.part), w = place(def, t, r);
    if (w.box[4] > floor.y + tol) return { ok: false, refusedBy: 'P5', reason: 'P5: volume taken by the floor (the part would reach ' + fmt(w.box[4] - floor.y) + ' LDU below it)' };
    const hits = bodiesIn(w.box, ix);
    if (hits.length) { const o = parts[hits[0]], c = conflictOf(o, base); return { ok: false, refusedBy: 'P5', reason: 'P5: volume taken by ' + o.id + ' (' + o.where + (c ? ', placed at rev ' + c.rev + ' by ' + c.hand + ', after the revision ' + base + ' this press read' : '') + ')', blocker: o.id, conflict: c }; }
    const made = [], need = new Set();
    for (let i = 0; i < def.ports.length; i++) {
      const port = def.ports[i], q = w.pp[i], n = w.pn[i], near = portsNear(q);
      for (let j = 0; j < near.length; j += 2) {
        if (near[j] === ix) continue; const o = parts[near[j]], op = defs.get(o.part).ports[near[j + 1]], joint = compat(port, op);
        if (!joint || dot(n, o.w.pn[near[j + 1]]) > -ntol) continue;
        if (occ.has(o.id + '|' + op.id)) { const c = conflictOf(o, base); return { ok: false, refusedBy: 'P5', reason: 'P5: port ' + op.id + ' of ' + o.id + ' already holds a bond', blocker: o.id, conflict: c }; }
        made.push(port.gender === 'male' ? { a: self.id, aPort: port.id, b: o.id, bPort: op.id, joint } : { a: o.id, aPort: op.id, b: self.id, bPort: port.id, joint });
      }
      const fp = floorPortAt(floor, q, tol);
      if (fp) { const joint = compat(port, fp); if (joint && dot(n, fp.n) <= -ntol) { if (occ.has(FLOOR + '|' + fp.id)) return { ok: false, refusedBy: 'P5', reason: 'P5: floor port ' + fp.id + ' already holds a bond' }; made.push({ a: FLOOR, aPort: fp.id, b: self.id, bPort: port.id, joint }); } }
    }
    for (const b of made) need.add(b.a + '|' + b.aPort + '>' + b.b);
    // a protrusion may enter another body only through a bond made by this press
    for (const s of w.sb) for (const j of bodiesIn(s.box, ix)) { const o = parts[j], sid = def.ports[s.i].id; if (!need.has(self.id + '|' + sid + '>' + o.id)) return { ok: false, refusedBy: 'P5', reason: 'P5: port ' + sid + ' would enter ' + o.id + ' where it has no receptor', blocker: o.id, conflict: conflictOf(o, base) }; }
    const grown = [w.box[0] - data.maxProtrude, w.box[1] - data.maxProtrude, w.box[2] - data.maxProtrude, w.box[3] + data.maxProtrude, w.box[4] + data.maxProtrude, w.box[5] + data.maxProtrude];
    for (const j of bodiesIn(grown, ix)) { const o = parts[j], od = defs.get(o.part); for (const s of o.w.sb) if (overlap(s.box, w.box, E) && !need.has(o.id + '|' + od.ports[s.i].id + '>' + self.id)) return { ok: false, refusedBy: 'P5', reason: 'P5: port ' + od.ports[s.i].id + ' of ' + o.id + ' would enter this part where it has no receptor', blocker: o.id, conflict: conflictOf(o, base) }; }
    for (const fs of floorProtrusionsIn(floor, w.box, E)) if (!need.has(FLOOR + '|' + fs.id + '>' + self.id)) return { ok: false, refusedBy: 'P5', reason: 'P5: floor port ' + fs.id + ' would enter this part where it has no receptor (the pose is off the lattice)' };
    const rest = Math.abs(w.box[4] - floor.y) <= tol;
    if (!made.length && !rest) return { ok: false, refusedBy: 'P4', reason: 'P4: no compatible free ports coincide at this pose; P6: nothing would hold the part' };
    return { ok: true, bonds: made, rest, needs: { base, volume: w.box, ports: made.map(b => (b.a === self.id ? b.b + '.' + b.bPort : b.a + '.' + b.aPort)) } };
  }
  // Build parts that lose every path to the floor when part ix leaves.
  function stranded(ix) {
    const self = parts[ix], mine = partBonds.get(self.id); if (!mine || !mine.size) return [];
    let others = false; for (const k of mine) { const b = bonds.get(k); if ((b.a === self.id ? b.b : b.a) !== FLOOR) { others = true; break; } } if (!others) return [];
    const reached = new Set(), queue = [];
    for (const j of buildSet) { if (j === ix) continue; const p = parts[j]; let root = p.rest; if (!root) { const s = partBonds.get(p.id); if (s) for (const k of s) { const b = bonds.get(k); if (b.a === FLOOR || b.b === FLOOR) { root = true; break; } } } if (root) { reached.add(p.id); queue.push(p.id); } }
    while (queue.length) { const x = queue.pop(), s = partBonds.get(x); if (s) for (const k of s) { const b = bonds.get(k), y = b.a === x ? b.b : b.a; if (y !== FLOOR && y !== self.id && !reached.has(y)) { reached.add(y); queue.push(y); } } }
    const out = []; for (const j of buildSet) if (j !== ix && !reached.has(parts[j].id)) out.push(parts[j].id); return out;
  }
  function homeFor(ix) {
    const p = parts[ix], def = defs.get(p.part), depth = def.body[5] - def.body[2] + 12;
    for (let k = 0; k < 400; k++) { const t = [p.home.t[0], p.home.t[1], p.home.t[2] + k * depth]; if (!bodiesIn(place(def, t, p.home.r).box, ix).length) return { t, r: p.home.r.slice() }; }
    return null;
  }

  // ---- journal ----
  function refuse(op, hand, base, refusedBy, reason, extra) {
    stats.refused++; if (!/^(P[1-8]|I[1-7])$/.test(refusedBy) || !reason) stats.bare++;
    const e = { seq: seq++, kind: 'refusal', rev, hand, base, op, refusedBy, reason }; if (extra && extra.conflict) e.conflict = extra.conflict; if (extra && extra.breaker) e.breaker = true; if (extra && extra.raw) e.raw = true;
    journal.push(e);
    const out = { ok: false, reason, refusedBy, rev, base }; if (e.conflict) out.conflict = e.conflict; if (extra && extra.blocker) out.blocker = extra.blocker; if (e.breaker) out.breaker = true; return out;
  }
  function commit(op, hand, base, delta, extra) {
    rev++; stats.accepted++;
    const e = { seq: seq++, kind: 'commit', rev, hand, base, op, delta, ...extra }; journal.push(e); commits.push(e); sinceCheck++;
    const out = { ok: true, rev }; if (extra && extra.bonds) { out.bonds = extra.bonds; if (extra.needs) out.needs = extra.needs; }
    if (checkEvery > 0 && sinceCheck >= checkEvery) { const tripped = audit(); if (tripped) { out.tripped = true; out.rev = rev; out.breaker = { ...breaker }; } }
    return out;
  }

  // ---- invariants and the circuit breaker ----
  function runSuite() {
    const t0 = now(), report = checkState(parts, bonds.values(), data, { genesis, source, refusals: { total: stats.refused, bare: stats.bare } });
    const ms = now() - t0; stats.checkMs += ms; stats.checks++; for (const k in report.cost) stats.checkCost[k] = (stats.checkCost[k] || 0) + report.cost[k];
    return report;
  }
  function audit() {
    const report = runSuite();
    if (report.ok) { lastReport = report; lastGoodCommit = commits.length; lastGoodRev = rev; sinceCheck = 0; return false; }
    trip(report); return true;
  }
  function trip(report) {
    const window = commits.slice(lastGoodCommit), failed = report.results.filter(r => !r.ok);
    for (let i = window.length - 1; i >= 0; i--) undo(window[i].delta);
    let culprit = window.length - 1, why = failed;
    if (locate && window.length > 1) { // walk forward to the first commit that breaks an invariant
      culprit = -1;
      for (let i = 0; i < window.length; i++) { redo(window[i].delta); const r = runSuite(); if (!r.ok) { undo(window[i].delta); culprit = i; why = r.results.filter(x => !x.ok); break; } }
      if (culprit < 0) { for (let i = window.length - 1; i >= 0; i--) undo(window[i].delta); culprit = 0; }
    }
    const lost = window.slice(culprit), kept = window.slice(0, culprit), restoredTo = kept.length ? kept[kept.length - 1].rev : lastGoodRev, inverse = [];
    for (let i = lost.length - 1; i >= 0; i--) { lost[i].rolledBack = true; const d = lost[i].delta; for (let j = d.length - 1; j >= 0; j--) { const s = d[j]; inverse.push(s[0] === 'p' ? ['p', s[1], s[3], s[2]] : s[0] === 'b+' ? ['b-', s[1]] : s[0] === 'b-' ? ['b+', s[1]] : ['c-', s[1], s[2]]); } }
    commits.length = lastGoodCommit + kept.length;
    const c = lost[0]; stats.trips++;
    breaker = { open: true, rev: rev + 1, failed: why.map(r => r.id), detail: why.map(r => r.id + ': ' + r.detail).join(' | '), culprit: { rev: c.rev, hand: c.hand, op: c.op, raw: !!c.raw }, restoredTo, detectedAt: rev, lost: lost.length, window: window.length };
    journal.push({ seq: seq++, kind: 'breaker', rev, ...breaker, open: undefined });
    rev++; journal.push({ seq: seq++, kind: 'restore', rev, restoredTo, delta: inverse, rolledBack: lost.map(e => e.rev) });
    const after = runSuite(); breaker.restoredOk = after.ok; if (after.ok) lastReport = after;
    lastGoodCommit = commits.length; lastGoodRev = rev; sinceCheck = 0;
  }

  // ---- the five verbs, checked ----
  function apply(input) {
    const t0 = now(); stats.proposed++;
    const out = applyChecked(input || {}); stats.applyMs += now() - t0; return out;
  }
  function applyChecked(input) {
    const hand = input.hand ?? 'h0', base = Number.isInteger(input.base) ? Math.min(Math.max(input.base, 0), rev) : rev;
    const op = { op: input.op, id: input.id }; if (input.t) op.t = Array.from(input.t); if (input.r) op.r = Array.from(input.r);
    if (breaker.open) return refuse(op, hand, base, breaker.failed[0], breaker.failed[0] + ': circuit breaker is open since rev ' + breaker.rev + ' (' + breaker.detail + '). No commit until it is reset.', { breaker: true });
    if (!VERBS.includes(op.op)) { // refused by the shape of what it declares, never by its name
      if ('aPort' in input || 'bPort' in input) return refuse(input, hand, base, 'P4', 'P4: a bond exists only where two compatible ports coincide after a press. It cannot be declared.');
      if ('part' in input) return refuse(input, hand, base, 'P8', 'P8: parts are not created or destroyed during a session.');
      return refuse(op, hand, base, 'P1', 'P1: the material has no verb "' + op.op + '". The verbs are ' + VERBS.join(', ') + '.');
    }
    const ix = idIx.get(op.id);
    if (ix === undefined) return refuse(op, hand, base, 'P8', 'P8: there is no part "' + op.id + '". Parts are not created during a session.');
    const p = parts[ix], held = p.where === 'hand' && p.holder === hand;
    // The read set of an operation is its part. If another hand changed that part after the
    // revision this operation read, the operation was planned against a part that is gone.
    if (readSet && p.movedRev > base && p.movedBy !== hand) return refuse(op, hand, base, 'P8', 'P8: part ' + p.id + ' changed at rev ' + p.movedRev + ' (hand ' + p.movedBy + ', now ' + (p.where === 'hand' ? 'in that hand' : 'in the ' + p.where) + '), after the revision ' + base + ' this ' + op.op + ' read. One part is in one place.', { conflict: conflictOf(p, base) });
    const notHeld = () => refuse(op, hand, base, 'P8', 'P8: part ' + p.id + ' is ' + (p.where === 'hand' ? 'in hand ' + p.holder : 'in the ' + p.where) + ', not in hand ' + hand + (p.movedRev > base ? ' (changed at rev ' + p.movedRev + ' by ' + p.movedBy + ')' : '') + '. One part is in one place.', { conflict: conflictOf(p, base) });
    const delta = [], mark = { movedRev: rev + 1, movedBy: hand };

    if (op.op === 'pick') {
      if (p.where === 'hand') return notHeld();
      if (p.where === 'build') {
        const mine = partBonds.get(p.id), def = defs.get(p.part);
        if (mine) for (const k of mine) { const b = bonds.get(k), port = b.a === p.id ? b.aPort : b.bPort, other = b.a === p.id ? b.b : b.a; if (other !== FLOOR && dot(p.w.pn[def.portIx.get(port)], floor.up) > 0.5) return refuse(op, hand, base, 'P6', 'P6: part ' + other + ' is bonded above on port ' + port + ' and bears on this part. Take ' + other + ' first, or pull.', { conflict: conflictOf(parts[idIx.get(other)], base) }); }
        const s = stranded(ix); if (s.length) return refuse(op, hand, base, 'I3', 'I3: taking ' + p.id + ' would leave ' + s.slice(0, 4).join(', ') + ' with no bond path to the floor');
        if (mine) for (const k of [...mine]) removeBond(bonds.get(k), delta);
      }
      setPart(ix, { where: 'hand', holder: hand, rest: false, ...mark }, delta);
      return commit(op, hand, base, delta);
    }
    if (op.op === 'pull') {
      if (p.where !== 'build') return refuse(op, hand, base, 'P7', 'P7: pull breaks bonds, and part ' + p.id + ' has none: it is in ' + (p.where === 'hand' ? 'hand ' + p.holder : 'the pile') + '.', { conflict: conflictOf(p, base) });
      const s = stranded(ix); if (s.length) return refuse(op, hand, base, 'I3', 'I3: pulling ' + p.id + ' would leave ' + s.slice(0, 4).join(', ') + ' with no bond path to the floor');
      const mine = partBonds.get(p.id), broken = []; if (mine) for (const k of [...mine]) { const b = bonds.get(k); broken.push(b); removeBond(b, delta); }
      setPart(ix, { where: 'hand', holder: hand, rest: false, ...mark }, delta);
      return commit(op, hand, base, delta, { broken: broken.length });
    }
    if (!held) return notHeld();
    if (op.op === 'turn') {
      const r = orient(op.r); if (!r) return refuse(op, hand, base, 'P2', 'P2: a pose is one of 24 axis-aligned orientations; r is not one of them');
      op.r = r; setPart(ix, { r, ...mark }, delta); return commit(op, hand, base, delta);
    }
    if (op.op === 'drop') {
      const h = homeFor(ix); if (!h) return refuse(op, hand, base, 'P5', 'P5: no free volume in the pile');
      setPart(ix, { where: 'pile', holder: null, t: h.t, r: h.r, rest: true, ...mark }, delta); return commit(op, hand, base, delta);
    }
    // press
    const r = orient(op.r ?? p.r); if (!r) return refuse(op, hand, base, 'P2', 'P2: a pose is one of 24 axis-aligned orientations; r is not one of them');
    if (!Array.isArray(op.t) || op.t.length !== 3 || !op.t.every(Number.isFinite)) return refuse(op, hand, base, 'P2', 'P2: a pose needs a position t = [x, y, z] in LDU');
    op.r = r;
    const c = pressCheck(ix, op.t, r, base); if (!c.ok) return refuse(op, hand, base, c.refusedBy, c.reason, c);
    setPart(ix, { where: 'build', holder: null, t: op.t.slice(), r, rest: c.rest, ...mark }, delta);
    for (const b of c.bonds) addBond({ ...b, rev: rev + 1, hand }, delta);
    return commit(op, hand, base, delta, { bonds: c.bonds, needs: c.needs });
  }

  // ---- the unchecked path: what a kernel without preconditions would do. Fault injection
  // and the no-refusal experiment use it. The breaker is the only guard behind it.
  function unchecked(input) {
    const hand = input.hand ?? 'h0', base = Number.isInteger(input.base) ? input.base : rev; stats.proposed++;
    const op = { ...input }; delete op.hand; delete op.base;
    if (breaker.open) return refuse(op, hand, base, breaker.failed[0], breaker.failed[0] + ': circuit breaker is open since rev ' + breaker.rev + '. No commit until it is reset.', { breaker: true, raw: true });
    const delta = [], mark = { movedRev: rev + 1, movedBy: hand };
    if (op.op === 'spawn') {
      if (!defs.has(op.part)) return refuse(op, hand, base, 'P8', 'P8: no data for part type ' + op.part);
      createPart({ id: op.id, part: op.part, color: op.color ?? 16, where: op.where || 'build', holder: null, t: op.t.slice(), r: (op.r || ID).slice(), rest: false, home: { t: op.t.slice(), r: (op.r || ID).slice() }, w: null, ...mark }, delta);
      return commit(op, hand, base, delta, { raw: true });
    }
    if (op.op === 'bond') { addBond({ a: op.a, aPort: op.aPort, b: op.b, bPort: op.bPort, joint: op.joint || 'forced', rev: rev + 1, hand }, delta); return commit(op, hand, base, delta, { raw: true }); }
    const ix = idIx.get(op.id); if (ix === undefined) return refuse(op, hand, base, 'P8', 'P8: there is no part "' + op.id + '"');
    const p = parts[ix];
    if (op.op === 'pick' || op.op === 'pull') { const mine = partBonds.get(p.id); if (mine) for (const k of [...mine]) removeBond(bonds.get(k), delta); setPart(ix, { where: 'hand', holder: hand, rest: false, ...mark }, delta); }
    else if (op.op === 'turn') setPart(ix, { r: op.r.slice(), ...mark }, delta);
    else if (op.op === 'drop') setPart(ix, { where: 'pile', holder: null, t: p.home.t.slice(), r: p.home.r.slice(), rest: true, ...mark }, delta);
    else if (op.op === 'press') {
      const r = (op.r || p.r).slice(), def = defs.get(p.part), made = [];
      setPart(ix, { where: 'build', holder: null, t: op.t.slice(), r, rest: Math.abs(place(def, op.t, r).box[4] - floor.y) <= tol, ...mark }, delta);
      const w = parts[ix].w;
      for (let i = 0; i < def.ports.length; i++) {
        const port = def.ports[i], near = portsNear(w.pp[i]);
        for (let j = 0; j < near.length; j += 2) { if (near[j] === ix) continue; const o = parts[near[j]], oport = defs.get(o.part).ports[near[j + 1]], joint = compat(port, oport); if (!joint || dot(w.pn[i], o.w.pn[near[j + 1]]) > -ntol || occ.has(o.id + '|' + oport.id) || occ.has(p.id + '|' + port.id)) continue; made.push(port.gender === 'male' ? { a: p.id, aPort: port.id, b: o.id, bPort: oport.id, joint } : { a: o.id, aPort: oport.id, b: p.id, bPort: port.id, joint }); }
        const fp = floorPortAt(floor, w.pp[i], tol); if (fp && compat(port, fp) && dot(w.pn[i], fp.n) <= -ntol && !occ.has(FLOOR + '|' + fp.id) && !occ.has(p.id + '|' + port.id)) made.push({ a: FLOOR, aPort: fp.id, b: p.id, bPort: port.id, joint: compat(port, fp) });
      }
      for (const b of made) addBond({ ...b, rev: rev + 1, hand }, delta);
      return commit(op, hand, base, delta, { raw: true, bonds: made });
    } else return refuse(op, hand, base, 'P1', 'P1: the material has no verb "' + op.op + '"');
    return commit(op, hand, base, delta, { raw: true });
  }

  // ---- public surface ----
  const publicPart = p => { const o = { id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: p.where }; if (p.where === 'hand') o.holder = p.holder; return o; };
  const publicBond = b => ({ a: b.a, aPort: b.aPort, b: b.b, bPort: b.bPort, joint: b.joint });
  function getState() { return { units: 'LDU', lineage: LINEAGE, rev, parts: parts.map(publicPart), bonds: [...bonds.values()].map(publicBond), floor: { y: floor.y, studded: floor.studded, pitch: floor.pitch, phase: floor.phase.slice(), extent: floor.extent.slice() }, breaker: { open: breaker.open } }; }
  function hash() { const a = parts.map(p => [p.id, p.part, p.where, p.holder || '', p.t.map(fmt).join(','), p.r.join(',')].join(' ')).sort(), b = [...bonds.keys()].sort(); return fnv(a.join('\n') + '#' + b.join('\n')); }
  function invariants() { const report = runSuite(); if (report.ok) lastReport = report; return { ok: report.ok, results: report.results, rev, breaker: { ...breaker } }; }
  function exportLDraw() {
    const rep = lastReport || runSuite(), eff = commits.length;
    return ['0 Lego Morph ' + LINEAGE + ' export', '0 Name: legomorph-' + LINEAGE + '.ldr', '0 Author: program hands, kernel ' + LINEAGE,
      '0 !LEGOMORPH rev ' + rev + ' state ' + hash() + ' build ' + buildSet.size + ' bonds ' + bonds.size,
      '0 !LEGOMORPH invariants ' + rep.results.map(r => r.id + ':' + (r.ok ? 'ok' : 'FAIL')).join(' '),
      '0 !LEGOMORPH log ' + eff + ' commits in effect, ' + stats.refused + ' refusals, ' + stats.trips + ' breaker trips, digest ' + fnv(commits.map(e => e.rev + e.op.op + (e.op.id || '')).join(',')),
      '0 !LEGOMORPH floor y ' + floor.y + ' studded ' + (floor.studded ? 1 : 0) + ' pitch ' + floor.pitch + ' phase ' + floor.phase.join(' '),
      ...exportLines(parts)].join('\n') + '\n';
  }
  const flat = e => { const o = { rev: e.rev, base: e.base, hand: e.hand, ...e.op }; if (e.bonds) o.bonds = e.bonds; if (e.raw) o.raw = true; return o; };

  return {
    lineage: LINEAGE, data, apply, unchecked, getState, hash, invariants, exportLDraw,
    auditNow() { if (breaker.open) return true; return audit(); }, // run the suite now; trips the breaker on failure
    importLDraw: text => importLDraw(text, data),
    log: () => commits.map(flat),
    journal: () => journal,
    genesis: () => genesis,
    breaker: () => ({ ...breaker }),
    resetBreaker(by = 'operator') { if (!breaker.open) return false; journal.push({ seq: seq++, kind: 'reset', rev, by }); breaker = { open: false, last: breaker }; return true; },
    setSource(result) { source = result; },
    stats: () => ({ ...stats, checkCost: { ...stats.checkCost }, rev, parts: parts.length, build: buildSet.size, bonds: bonds.size, journal: journal.length }),
    get rev() { return rev; },
    // read-only helpers for hands (a read at the head revision)
    part(id) { const ix = idIx.get(id); return ix === undefined ? null : parts[ix]; },
    pileOf(part) { return pileByType.get(part) || new Set(); },
    volumeFree(box) { return bodiesIn(box, -1).length === 0; },
    dryPress(id, t, r, hand = 'h0') { const ix = idIx.get(id); if (ix === undefined) return { ok: false, refusedBy: 'P8', reason: 'P8: no such part' }; const rr = orient(r); if (!rr) return { ok: false, refusedBy: 'P2', reason: 'P2: not an orientation' }; return pressCheck(ix, t, rr, rev); },
  };
}

// Re-run a recorded journal on a fresh kernel: same proposals in the same order, the
// kernel decides again. Returns what differed from the record.
export function replay(data, record, opts = {}) {
  const k = createKernel(data, { pile: record.genesis, checkEvery: record.checkEvery ?? 1, locate: record.locate ?? true, readSet: record.readSet ?? true, source: opts.source });
  const diffs = [];
  for (const e of record.entries) {
    if (e.kind === 'reset') { k.resetBreaker(e.by); continue; }
    const res = (e.raw ? k.unchecked : k.apply)({ ...e.op, hand: e.hand, base: e.base });
    if (res.ok !== e.ok || (!res.ok && res.refusedBy !== e.refusedBy) || (res.ok && !res.tripped && res.rev !== e.rev)) diffs.push({ entry: e, got: res });
  }
  return { kernel: k, diffs, hash: k.hash(), rev: k.rev, same: !diffs.length && (!record.final || (record.final.hash === k.hash() && record.final.rev === k.rev)) };
}
