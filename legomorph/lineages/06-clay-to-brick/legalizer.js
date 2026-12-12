// legalizer.js — hands a clay shape to the hard material.
// It plans on the lattice, then every part is taken from the pile and pressed through kernel.apply,
// so the kernel (not this file) decides whether each press is legal.
// Parts are chosen by what their data says: lattice footprint, height in plates, studs and receptors.
// There is no branch on a part id, a part name or a family name in this file (I5).
import { sdfLdu, boundsLdu } from "./clay.js";
import { IDENTITY, YAW90, rot } from "./kernel.js";

const CELL = [20, 8, 20];               // lattice cell in LDU: pitch, one plate, pitch
const CELL_VOL = CELL[0] * CELL[1] * CELL[2];

export function planLegal(pieces, kernel, options = {}) {
  const thr = options.threshold ?? 0.5;
  const t0 = Date.now();
  // ---- 1. sample the clay on the lattice -------------------------------------------------
  // The floor has no studs, so the lattice may sit at any phase in x and z. Four phases are
  // sampled and the one whose cells overlap the clay best is kept.
  const B = boundsLdu(pieces);
  const empty = !Number.isFinite(B[0]);
  const SX = 4, SY = 2, SZ = 4, SN = SX * SY * SZ;
  const own = { idx: -1 };
  function sample(px, pz) {
    const x0 = empty ? 0 : Math.floor((B[0] - px) / 20), z0 = empty ? 0 : Math.floor((B[2] - pz) / 20);
    const NX = empty ? 1 : Math.min(96, Math.ceil((B[3] - px) / 20) - x0), NZ = empty ? 1 : Math.min(96, Math.ceil((B[5] - pz) / 20) - z0);
    const NL = empty ? 1 : Math.max(1, Math.min(160, Math.ceil(-B[1] / 8)));
    const frac = new Float32Array(NX * NZ * NL), tone = new Int16Array(NX * NZ * NL).fill(-1);
    let clayVol = 0, inW = 0, nW = 0, c = 0;
    for (let L = 0; L < NL; L++) for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++, c++) {
      const X = (x0 + x) * 20 + px, Y = -8 * (L + 1), Z = (z0 + z) * 20 + pz;
      const dc = sdfLdu(pieces, X + 10, Y + 4, Z + 10, own);
      let f;
      if (dc > 24) f = 0; else if (dc < -24) f = 1;
      else {
        let n = 0;
        for (let i = 0; i < SX; i++) for (let j = 0; j < SY; j++) for (let k = 0; k < SZ; k++)
          if (sdfLdu(pieces, X + (i + 0.5) * 20 / SX, Y + (j + 0.5) * 8 / SY, Z + (k + 0.5) * 20 / SZ) < 0) n++;
        f = n / SN;
      }
      frac[c] = f; tone[c] = own.idx; clayVol += f;
      if (f >= thr) { inW += f; nW++; }
    }
    return { px, pz, x0, z0, NX, NZ, NL, frac, tone, clayVol: clayVol * CELL_VOL, iou: clayVol + nW - inW > 0 ? inW / (clayVol + nW - inW) : 0 };
  }
  let S = null;
  for (const ph of options.phase ? [options.phase] : [[0, 0], [10, 0], [0, 10], [10, 10]]) { const c = sample(ph[0], ph[1]); if (!S || c.iou > S.iou + 1e-6) S = c; }
  const { x0, z0, NX, NZ, NL, frac, tone, clayVol, px, pz } = S;
  const N = NX * NZ * NL;
  const at = (x, z, L) => x + NX * (z + NZ * L);
  const wanted = new Uint8Array(N);
  let nWanted = 0;
  for (let c = 0; c < N; c++) if (frac[c] >= thr) { wanted[c] = 1; nWanted++; }

  // ---- 2. the catalog: lattice cuboids the pile holds, by footprint and height -----------
  const avail = Object.assign({}, kernel.pileCount());
  const pileBefore = Object.values(avail).reduce((a, b) => a + b, 0);
  const variants = [];
  for (const [type, T] of kernel.types) {
    if (!T.lattice || !avail[type]) continue;
    const { nx, nz, h } = T.lattice;
    variants.push({ type, dx: nx, dz: nz, h, yaw: 0, vol: nx * nz * h });
    if (nx !== nz) variants.push({ type, dx: nz, dz: nx, h, yaw: 1, vol: nx * nz * h });
  }
  variants.sort((a, b) => b.vol - a.vol);

  // ---- 3. fill, layer by layer, largest part first, seams staggered ----------------------
  const owner = new Int32Array(N);       // 0 free, n > 0 part n-1, -1 nothing in the pile fits
  let parts = [];                        // {type, x, z, L, dx, dz, h, yaw} or null
  const fits = (v, x, z, L) => {
    if (x < 0 || z < 0 || x + v.dx > NX || z + v.dz > NZ || L + v.h > NL) return false;
    if (L % v.h) return false;             // courses: a part h plates high starts on a multiple of h, so tall parts stay in phase
    for (let l = L; l < L + v.h; l++) for (let j = z; j < z + v.dz; j++) for (let i = x; i < x + v.dx; i++) { const c = at(i, j, l); if (!wanted[c] || owner[c] !== 0) return false; }
    return true;
  };
  const ownerAt = (x, z, L) => (x < 0 || z < 0 || x >= NX || z >= NZ || L < 0 || L >= NL ? 0 : owner[at(x, z, L)]);
  function score(v, x, z, L) {
    if (L === 0) return 1e4 + v.vol;                       // rests on the floor
    let studs = 0, a = 0, b = 0, cnt = 0, aligned = 0, interior = 0;
    const seen = [];
    for (let j = z; j < z + v.dz; j++) for (let i = x; i < x + v.dx; i++) { const o = owner[at(i, j, L - 1)]; if (o > 0) { studs++; if (!seen.includes(o)) seen.push(o); } }
    cnt = seen.length;
    const edge = (xi, zi, xo, zo) => { a = ownerAt(xi, zi, L - 1); b = ownerAt(xo, zo, L - 1); if (a > 0 && b > 0) { interior++; if (a !== b) aligned++; } };
    for (let i = x; i < x + v.dx; i++) { edge(i, z, i, z - 1); edge(i, z + v.dz - 1, i, z + v.dz); }
    for (let j = z; j < z + v.dz; j++) { edge(x, j, x - 1, j); edge(x + v.dx - 1, j, x + v.dx, j); }
    const tie = 1 + 0.5 * (Math.min(cnt, 3) - 1);          // more distinct parts below: a stronger tie
    const seam = 1 - 0.6 * (interior ? aligned / interior : 0); // an edge over a seam below: weaker
    return (studs > 0 ? 1e4 : 0) + v.vol * tie * seam + 0.25 * studs;
  }
  function choose(cx, cz, L, floorScore) {   // best part over one cell; only parts that reach a stud below
    let best = null, bs = floorScore;
    for (const v of variants) {
      if (avail[v.type] <= 0) continue;
      for (let ox = 0; ox < v.dx; ox++) for (let oz = 0; oz < v.dz; oz++) {
        const x = cx - ox, z = cz - oz;
        if (!fits(v, x, z, L)) continue;
        const s = score(v, x, z, L);
        if (s > bs) { bs = s; best = { type: v.type, x, z, L, dx: v.dx, dz: v.dz, h: v.h, yaw: v.yaw }; }
      }
    }
    return best;
  }
  function place(p) {
    parts.push(p); avail[p.type]--;
    for (let l = p.L; l < p.L + p.h; l++) for (let j = p.z; j < p.z + p.dz; j++) for (let i = p.x; i < p.x + p.dx; i++) owner[at(i, j, l)] = parts.length;
  }
  function unplace(n) {
    const p = parts[n]; parts[n] = null; avail[p.type]++;
    for (let l = p.L; l < p.L + p.h; l++) for (let j = p.z; j < p.z + p.dz; j++) for (let i = p.x; i < p.x + p.dx; i++) owner[at(i, j, l)] = 0;
  }
  function fillLayer(L, cells) {
    // A. overhang cells first (nothing under them): give each the part that reaches back over a stud
    if (L > 0) for (const c of cells) {
      if (owner[at(c[0], c[1], L)] !== 0 || owner[at(c[0], c[1], L - 1)] > 0) continue;
      const p = choose(c[0], c[1], L, 1e4);
      if (p) place(p);
    }
    // B. the rest of the layer, largest volume first; among equals the best tied, least seam-aligned
    for (let i = 0; i < variants.length;) {
      let j = i; while (j < variants.length && variants[j].vol === variants[i].vol) j++;
      const cands = [];
      for (const c of cells) {
        if (owner[at(c[0], c[1], L)] !== 0) continue;
        for (let k = i; k < j; k++) { const v = variants[k]; if (avail[v.type] > 0 && fits(v, c[0], c[1], L)) cands.push({ v, x: c[0], z: c[1], s: score(v, c[0], c[1], L) }); }
      }
      cands.sort((p, q) => q.s - p.s);
      for (const c of cands) if (avail[c.v.type] > 0 && fits(c.v, c.x, c.z, L)) place({ type: c.v.type, x: c.x, z: c.z, L, dx: c.v.dx, dz: c.v.dz, h: c.v.h, yaw: c.v.yaw });
      i = j;
    }
    // C. cells no part of the pile can take
    for (const c of cells) { const k = at(c[0], c[1], L); if (owner[k] === 0) owner[k] = -1; }
  }
  function fillCells(cells) {             // lower layers first, so each layer sees the finished layer below
    cells.sort((p, q) => p[2] - q[2] || p[1] - q[1] || p[0] - q[0]);
    for (let i = 0; i < cells.length;) {
      let j = i; while (j < cells.length && cells[j][2] === cells[i][2]) j++;
      fillLayer(cells[i][2], cells.slice(i, j).filter((c) => wanted[at(c[0], c[1], c[2])] && owner[at(c[0], c[1], c[2])] === 0));
      i = j;
    }
  }
  const all = [];
  for (let L = 0; L < NL; L++) for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) if (wanted[at(x, z, L)]) all.push([x, z, L]);
  fillCells(all);

  // ---- 4. connectivity: the planned bond graph, then repair ------------------------------
  function graph() {
    const n = parts.length, adj = new Array(n), comp = new Int32Array(n).fill(-1), grounded = new Uint8Array(n);
    let studPairs = 0;
    for (let a = 0; a < n; a++) adj[a] = [];
    for (let a = 0; a < n; a++) {
      const p = parts[a]; if (!p) continue;
      const lt = p.L + p.h;
      if (lt >= NL) continue;
      for (let j = p.z; j < p.z + p.dz; j++) for (let i = p.x; i < p.x + p.dx; i++) {
        const o = owner[at(i, j, lt)];
        if (o > 0) { studPairs++; if (!adj[a].includes(o - 1)) { adj[a].push(o - 1); adj[o - 1].push(a); } }
      }
    }
    let nc = 0;
    const sizes = [], onFloor = [];
    for (let a = 0; a < n; a++) {
      if (!parts[a] || comp[a] >= 0) continue;
      let size = 0, fl = false;
      const q = [a]; comp[a] = nc;
      while (q.length) { const u = q.pop(), p = parts[u]; size += p.dx * p.dz * p.h; if (p.L === 0) fl = true; for (const w of adj[u]) if (comp[w] < 0) { comp[w] = nc; q.push(w); } }
      sizes.push(size); onFloor.push(fl); nc++;
    }
    let main = -1, floatCells = 0;
    for (let c = 0; c < nc; c++) { if (onFloor[c]) { if (main < 0 || sizes[c] > sizes[main]) main = c; } else floatCells += sizes[c]; }
    for (let a = 0; a < n; a++) if (parts[a] && onFloor[comp[a]]) grounded[a] = 1;
    return { adj, comp, grounded, nc, main, floatCells, studPairs, sizes, onFloor };
  }
  const cellsOf = (p) => { const out = []; for (let l = p.L; l < p.L + p.h; l++) for (let j = p.z; j < p.z + p.dz; j++) for (let i = p.x; i < p.x + p.dx; i++) out.push([i, j, l]); return out; };
  const better = (g, h) => g.floatCells < h.floatCells || (g.floatCells === h.floatCells && g.nc < h.nc);
  const repairs = { tried: 0, accepted: 0 };
  let G = graph();
  const budget = options.repairMs ?? 4000, tRepair = Date.now();
  const firstGraph = { components: G.nc, floatingCells: G.floatCells };
  for (let round = 0; round < 400 && (G.floatCells > 0 || G.nc > 1) && Date.now() - tRepair < budget; round++) {
    let improved = false;
    outer:
    for (let a = 0; a < parts.length; a++) {
      const p = parts[a];
      if (!p || G.comp[a] === G.main) continue;                      // a weak place: floating, or a loose island
      const near = new Set();
      for (const [i, j, l] of cellsOf(p)) for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = ownerAt(i + di, j + dj, l); if (o > 0 && G.comp[o - 1] !== G.comp[a]) near.add(o - 1); }
      for (const b of near) {
        const q = parts[b];
        const inP = new Set(cellsOf(p).map((c) => at(c[0], c[1], c[2]))), inQ = new Set(cellsOf(q).map((c) => at(c[0], c[1], c[2])));
        const region = cellsOf(p).concat(cellsOf(q));
        const snap = { owner: owner.slice(), parts: parts.slice(), avail: Object.assign({}, avail) };
        unplace(a); unplace(b);
        // a part that straddles both: it ties the weak place to its neighbour
        const cands = [];
        const straddles = (v, x, z, L) => { let hp = false, hq = false; for (let l = L; l < L + v.h; l++) for (let j = z; j < z + v.dz; j++) for (let i = x; i < x + v.dx; i++) { const c = at(i, j, l); if (inP.has(c)) hp = true; else if (inQ.has(c)) hq = true; } return hp && hq; };
        const seenC = new Set();
        for (const [cx, cz, L] of region) for (const v of variants) {
          if (avail[v.type] <= 0) continue;
          for (let ox = 0; ox < v.dx; ox++) for (let oz = 0; oz < v.dz; oz++) {
            const x = cx - ox, z = cz - oz, key = v.type + ":" + v.yaw + ":" + x + ":" + z + ":" + L;
            if (seenC.has(key)) continue; seenC.add(key);
            if (fits(v, x, z, L) && straddles(v, x, z, L)) cands.push({ type: v.type, x, z, L, dx: v.dx, dz: v.dz, h: v.h, yaw: v.yaw, vol: v.vol });
          }
        }
        cands.sort((m, n) => n.vol - m.vol);
        const base = { owner: owner.slice(), parts: parts.slice(), avail: Object.assign({}, avail) };
        for (const cand of cands.slice(0, 10)) {
          repairs.tried++;
          place(cand);
          fillCells(region.map((c) => c.slice()));
          const H = graph();
          if (better(H, G)) { G = H; repairs.accepted++; improved = true; break outer; }
          owner.set(base.owner); parts = base.parts.slice(); Object.assign(avail, base.avail);
        }
        owner.set(snap.owner); parts = snap.parts.slice(); Object.assign(avail, snap.avail);
      }
    }
    if (!improved) break;
  }
  // ---- 5. what the material cannot hold is given back and reported ------------------------
  const loss = [];
  const centre = (x, z, L) => [(x0 + x) * 20 + px + 10, -8 * L - 4, (z0 + z) * 20 + pz + 10];
  const lose = (x, z, L, reason) => loss.push({ cell: [x0 + x, L, z0 + z], p: centre(x, z, L), fill: Math.round(frac[at(x, z, L)] * 100) / 100, reason });
  for (let a = 0; a < parts.length; a++) {
    const p = parts[a];
    if (!p || G.grounded[a]) continue;
    for (const [i, j, l] of cellsOf(p)) lose(i, j, l, "no-bond-path");
    unplace(a);
  }
  for (let L = 0; L < NL; L++) for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    const c = at(x, z, L);
    if (owner[c] === -1) lose(x, z, L, "pile-exhausted");
    else if (!wanted[c] && frac[c] >= 0.15) {
      let nb = false;
      for (const [di, dj, dl] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const i = x + di, j = z + dj, l = L + dl; if (i >= 0 && j >= 0 && l >= 0 && i < NX && j < NZ && l < NL && wanted[at(i, j, l)]) nb = true; }
      if (!nb) lose(x, z, L, "thin");
    }
  }
  G = graph();

  // ---- 6. seat order: every part bonds to an earlier one or rests on the floor ------------
  const order = [], queued = new Uint8Array(parts.length), heap = [];
  for (let a = 0; a < parts.length; a++) if (parts[a] && parts[a].L === 0) { heap.push(a); queued[a] = 1; }
  while (heap.length) {
    let bi = 0;
    for (let i = 1; i < heap.length; i++) { const p = parts[heap[i]], q = parts[heap[bi]]; if (p.L < q.L || (p.L === q.L && (p.z < q.z || (p.z === q.z && p.x < q.x)))) bi = i; }
    const a = heap.splice(bi, 1)[0];
    order.push(a);
    for (const w of G.adj[a]) if (!queued[w]) { queued[w] = 1; heap.push(w); }
  }
  // ---- 7. poses, and which part of the pile each one is ------------------------------------
  const rgb = options.rgb || (() => [0.5, 0.5, 0.5]);
  const free = new Map();
  for (const inst of kernel.pile()) { if (!free.has(inst.part)) free.set(inst.part, []); free.get(inst.part).push(inst); }
  const seats = [];
  let brickVol = 0, inter = 0, builtCells = 0;
  const byPart = {};
  for (const a of order) {
    const p = parts[a], T = kernel.types.get(p.type), r = p.yaw ? YAW90 : IDENTITY;
    let mn = [Infinity, Infinity, Infinity], mxY = -Infinity;
    for (let c = 0; c < 8; c++) { const v = rot(r, [T.body[c & 1 ? 3 : 0], T.body[c & 2 ? 4 : 1], T.body[c & 4 ? 5 : 2]]); mn = [Math.min(mn[0], v[0]), Math.min(mn[1], v[1]), Math.min(mn[2], v[2])]; mxY = Math.max(mxY, v[1]); }
    const t = [(x0 + p.x) * 20 + px - mn[0], -8 * p.L - mxY, (z0 + p.z) * 20 + pz - mn[2]];
    const ti = tone[at(p.x + (p.dx >> 1), p.z + (p.dz >> 1), p.L)], want = ti >= 0 ? pieces[ti].tone : [0.8, 0.5, 0.4];
    const list = free.get(p.type);
    let bi = 0, bd = Infinity;
    for (let i = 0; i < list.length; i++) { const c = rgb(list[i].color), d = (c[0] - want[0]) ** 2 + (c[1] - want[1]) ** 2 + (c[2] - want[2]) ** 2; if (d < bd) { bd = d; bi = i; } }
    const inst = list.splice(bi, 1)[0];
    seats.push({ id: inst.id, part: p.type, t, r: r.slice(), cell: [x0 + p.x, p.L, z0 + p.z], span: [p.dx, p.h, p.dz] });
    byPart[p.type] = (byPart[p.type] || 0) + 1;
    for (const [i, j, l] of cellsOf(p)) { inter += frac[at(i, j, l)] * CELL_VOL; builtCells++; }
    brickVol += (T.body[3] - T.body[0]) * (T.body[4] - T.body[1]) * (T.body[5] - T.body[2]);
  }
  // clay lumps (6-connected wanted cells) against bond components
  let lumps = 0;
  { const seen = new Uint8Array(N);
    for (let c = 0; c < N; c++) { if (!wanted[c] || seen[c]) continue; lumps++; const q = [c]; seen[c] = 1;
      while (q.length) { const u = q.pop(), x = u % NX, z = Math.floor(u / NX) % NZ, L = Math.floor(u / (NX * NZ));
        for (const [di, dj, dl] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const i = x + di, j = z + dj, l = L + dl; if (i < 0 || j < 0 || l < 0 || i >= NX || j >= NZ || l >= NL) continue; const w = at(i, j, l); if (wanted[w] && !seen[w]) { seen[w] = 1; q.push(w); } } } } }
  const byReason = {};
  let lossVol = 0;
  for (const c of loss) { byReason[c.reason] = (byReason[c.reason] || 0) + 1; lossVol += c.fill * CELL_VOL; }
  const round = (v) => Math.round(v * 1000) / 1000;
  return {
    seats,
    report: {
      ok: true,
      lattice: { cell: CELL, grid: [NX, NL, NZ], origin: [x0 * 20 + px, 0, z0 * 20 + pz], phase: [px, pz], threshold: thr, samplesPerCell: SN },
      counts: { cellsWanted: nWanted, cellsBuilt: builtCells, parts: seats.length, byPart, pileBefore, pileAfter: pileBefore - seats.length, plannedStudPairs: G.studPairs, components: G.nc, clayLumps: lumps },
      volume: { clay: Math.round(clayVol), bricks: Math.round(brickVol), match: clayVol ? round(brickVol / clayVol) : 0, iou: clayVol + brickVol - inter > 0 ? round(inter / (clayVol + brickVol - inter)) : 0 },
      loss: { count: loss.length, byReason, volume: Math.round(lossVol), cells: loss },
      repair: Object.assign({ before: firstGraph }, repairs),
      ms: Date.now() - t0,
    },
  };
}

// The morph is a walk along the seat order. Forward: pick from the pile, press. Back: pull, drop.
// Every position of the walk is a legal assembly, because every step is a kernel operation.
export function createMorph(kernel, plan) {
  let k = 0;
  const refused = [];
  function to(u) {
    const n = plan.seats.length, target = Math.max(0, Math.min(n, Math.round(u * n)));
    if (kernel.hand) kernel.apply({ op: "drop", id: kernel.hand });
    while (k < target) {
      const s = plan.seats[k++], part = kernel.part(s.id);
      if (part.where !== "pile") continue;                 // another hand has it
      kernel.apply({ op: "pick", id: s.id });
      const res = kernel.apply({ op: "press", id: s.id, t: s.t, r: s.r });
      if (!res.ok) { kernel.apply({ op: "drop", id: s.id }); refused.push({ id: s.id, part: s.part, t: s.t, reason: res.reason, refusedBy: res.refusedBy }); }
    }
    while (k > target) {
      const s = plan.seats[--k], part = kernel.part(s.id);
      if (part.where !== "build") continue;
      kernel.apply({ op: "pull", id: s.id });
      kernel.apply({ op: "drop", id: s.id });
    }
    return { seated: k, of: n };
  }
  return { to, refused, get seated() { return k; }, get u() { return plan.seats.length ? k / plan.seats.length : 0; } };
}
