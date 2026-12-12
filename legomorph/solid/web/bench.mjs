// Lego Morph, the field.
// Every part is read from the LDraw library as raw triangles and turned into a solid. The only rules are:
// solids never share volume, touching skins rub, and a part is held when touching skins block its way.
// There is no stud table, no port list, and no grid.
// The page is one field with no menu. The centre shows parts at true size. Past the ring a part is drawn smaller
// the farther it lies, so the library lies on the rim as small parts, in families sorted by what the census measured.
// A family member that is pulled to the centre is a solid part. A touched part shows its marks: the measured holds.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { voxelize, rotate, ROTATIONS } from '../voxel.mjs';
import { prep, drop, collides, contact, contactCells } from '../fit.mjs';
import { makeLibrary } from './ldraw-web.mjs';
import { flatLDraw } from './ldraw-text.mjs';
import { COLOURS } from './colours.mjs';
import { ISLAND } from './island.mjs';
import { WORLDS as THINGS } from './worlds.mjs';
const WORLDS = THINGS.filter((w) => !w.cast), CAST = THINGS.filter((w) => w.cast); // a world fills the centre; one of the cast (a person, an animal, a vehicle) comes into the world that is there
import { NEXT } from './next.mjs';
import { makeSand, relax, settleSand, press, pack, dig, wet, toSolid, meshOf, limitUnder, volume, HOLDS } from './sand.mjs';

const H = 0.5;            // cell size, LDU
const STEP = 4;           // cells: "blocked" means it cannot move 2 LDU that way
const MODULE = 20, QUICK_R = 30; // cells: the module of the system (10 LDU), and how far the first look reaches (15 LDU)
const SNAP_R = 10;        // LDU: a held pose this near the hand pulls the part in
const LATERAL = 0b110011; // +x -x +z -z
const DIRV = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const DIR_WORD = ['east', 'west', 'down', 'up', 'south', 'north'];
// The colours a part gets when it comes from a pile: twelve plain colours of the library's own table, by code.
const CODES = [4, 1, 14, 2, 15, 71, 72, 25, 19, 0, 322, 27];
const COLORS = CODES.map((c) => COLOURS[c][0]);
// The pile a builder starts with: mostly plain bricks and plates, so there is something to build with.
const DEFAULT_PARTS = '3001,3001,3001,3001,3001,3001,3003,3003,3003,3003,3003,3004,3004,3004,3004,3004,3010,3010,3010,3005,3005,3005,3005,3622,3622,3020,3020,3020,3022,3022,3022,3023b,3023b,3023b,3023b,3024,3024,3024,3710,3710,3021,3021,3068b,3068b,3069b,3069b,3039,3039,3040b,3040b,3040b,3660,3665,3062b,3062b,6141,6141,3700,3700,2780,2780,3794b,4070,2420,4286,3705,32064a,4085c,30374';
const BASICS = [...new Set(DEFAULT_PARTS.split(','))];

const qs = new URLSearchParams(location.search);
const NORENDER = qs.has('norender'); // inspection: the rules run and nothing is drawn, to time the rules alone
// inspection: with drawing off, one frame can still be drawn by a call, so that a test can look at what it measured
// The single-file build sets LEGOMORPH_PACK (file name -> LDraw text); the served page reads the repository's library.
const PACK = await (globalThis.LEGOMORPH_PACK ?? null);
const lib = PACK ? makeLibrary('', PACK.files) : makeLibrary(new URL('../../../ldraw/', import.meta.url).href);
// Families and marks come from the census (build-families.mjs). Without them the field has no rim piles.
const FAM = await (globalThis.LEGOMORPH_FAMILIES ?? fetch(new URL('./families.json', import.meta.url)).then((r) => (r.ok ? r.json() : null)).catch(() => null));

// ---------- the fovea ----------
const SMALL = Math.min(innerWidth, innerHeight) < 600;
const MAX_CELLS = +(new URLSearchParams(location.search).get('cells') ?? 1.2e7); // a part larger than this many cells is not made solid here: it is drawn, and the hand passes through it
// What the field opens on: the island (a whole build that stands in the sea) or the plain pile of parts.
const OPEN = qs.get('open') ?? (qs.has('parts') || qs.has('ldr') || qs.has('mpd') ? 'pile' : 'island');
let RF = OPEN === 'island' ? 400 : SMALL ? 150 : 240; // LDU: radius of the centre, where a part is drawn at true size. It grows for a world that is larger.
const RF0 = RF, K = RF0 / (SMALL ? 150 : 240); // the sizes of the rim follow the size of the centre
let LX = 240 * K, LZ = 240 * K;    // LDU: how deep the rim is drawn to the sides, and to the front and back
const F = [0, 0], Fgoal = [0, 0];  // the place on the table that the centre shows, LDU
let layRim = null;                 // set when the rim exists: lays the families out again for the screen's shape
const rimTurn = [0, -1];           // the way from the centre to the camera, on the table: the rim's box turns with the view
function rimDepth(dx, dz) {        // the rim is a rounded box, like the screen
  const r = Math.hypot(dx, dz) || 1, w = (dx * rimTurn[0] + dz * rimTurn[1]) / r, u = (dz * rimTurn[0] - dx * rimTurn[1]) / r;
  return ((u / LX) ** 4 + (w / LZ) ** 4) ** -0.25;
}
function fovea(x, z) {             // a place on the table -> where it is drawn, and how large
  const dx = x - F[0], dz = z - F[1], r = Math.hypot(dx, dz);
  if (r <= RF) return [dx, dz, 1];
  const L = rimDepth(dx, dz), s = Math.exp(-(r - RF) / L), g = RF + L * (1 - s);
  return [dx / r * g, dz / r * g, s];
}
function unfovea(dx, dz) {         // a drawn place -> the place on the table
  const g = Math.hypot(dx, dz);
  if (g <= RF) return [F[0] + dx, F[1] + dz];
  const L = rimDepth(dx, dz), r = RF - L * Math.log(Math.max(1e-4, 1 - (g - RF) / L));
  return [F[0] + dx / g * r, F[1] + dz / g * r];
}

// ---------- rotations ----------
const apply = (R, v) => [0, 1, 2].map((a) => R.sign[a] * v[R.perm[a]]);
const rotKey = (R) => R.m.flat().join();
const ROT_INDEX = new Map(ROTATIONS.map((R, i) => [rotKey(R), i]));
function composeRot(first, then) { // apply `first`, then `then`
  const A = ROTATIONS[first].m, B = ROTATIONS[then].m, m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) m[i][j] += B[i][k] * A[k][j];
  return ROT_INDEX.get(m.flat().join());
}
const IDENTITY = ROTATIONS.findIndex((R) => rotKey(R) === '1,0,0,0,1,0,0,0,1');
const YAW = ROTATIONS.findIndex((R) => apply(R, [0, 1, 0]).join() === '0,1,0' && apply(R, [1, 0, 0]).join() === '0,0,-1');
const PITCH = ROTATIONS.findIndex((R) => apply(R, [1, 0, 0]).join() === '1,0,0' && apply(R, [0, 1, 0]).join() === '0,0,1');

// ---------- the world ----------
const parts = [];         // {uid, id, desc, color, base, grids:Map(rot->grid), rot, grid, t:[i,j,k], mesh}
const kinds = new Map();  // id -> {desc, tris, lines, base, geometry, edges}
const kindNow = new Map(); // the same, once read
let nextUid = 1, rev = 0;
const events = [];

function gridFor(kind, rot) {
  if (!kind.grids.has(rot)) {
    const g = prep(rot === IDENTITY ? kind.base : rotate(kind.base, ROTATIONS[rot]));
    const [nx, ny, nz] = g.n; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (g.depth[i + nx * (j + ny * k)]) {
      if (i < lo[0]) lo[0] = i; if (i > hi[0]) hi[0] = i; if (j < lo[1]) lo[1] = j; if (j > hi[1]) hi[1] = j; if (k < lo[2]) lo[2] = k; if (k > hi[2]) hi[2] = k;
      sx += i; sy += j; sz += k; cnt++;
    }
    const foot = [1e9, -1e9, 1e9, -1e9]; // the part of the solid that touches a flat table
    for (let k = 0; k < nz; k++) for (let j = hi[1] - 1; j <= hi[1]; j++) for (let i = 0; i < nx; i++) if (g.depth[i + nx * (j + ny * k)]) {
      if (i < foot[0]) foot[0] = i; if (i > foot[1]) foot[1] = i; if (k < foot[2]) foot[2] = k; if (k > foot[3]) foot[3] = k;
    }
    g.c = [sx / cnt + g.o[0], sy / cnt + g.o[1], sz / cnt + g.o[2]]; // centre of mass, cells
    g.foot = [foot[0] + g.o[0], foot[1] + g.o[0], foot[2] + g.o[2], foot[3] + g.o[2]];
    g.lo = lo.map((v, a) => v + g.o[a]); g.hi = hi.map((v, a) => v + g.o[a]);
    kind.grids.set(rot, g);
  }
  return kind.grids.get(rot);
}
const floorRest = (g) => -g.hi[1];                       // lowest filled cell sits on the table plane y = 0
const xzNear = (a, ta, b, tb, pad = STEP + 2) =>
  a.lo[0] + ta[0] - pad <= b.hi[0] + tb[0] && b.lo[0] + tb[0] - pad <= a.hi[0] + ta[0] &&
  a.lo[2] + ta[2] - pad <= b.hi[2] + tb[2] && b.lo[2] + tb[2] - pad <= a.hi[2] + ta[2];

// members: [{g, d:[di,dj,dk]}] offsets from the lead. skip: Set of uids not to collide with.
function dropGroup(members, ti, tk, skip) {
  let best = Infinity;
  for (const m of members) {
    best = Math.min(best, floorRest(m.g) - m.d[1]);
    for (const o of parts) {
      if (skip.has(o.uid)) continue;
      const mt = [ti + m.d[0], 0, tk + m.d[2]];
      if (!xzNear(m.g, mt, o.grid, o.t, 0)) continue;
      const r = drop(o.grid, m.g, mt[0] - o.t[0], mt[2] - o.t[2]);
      if (r !== null) best = Math.min(best, r + o.t[1] - m.d[1]);
    }
  }
  return best;
}
function hitsAny(members, t, skip) {
  for (const m of members) if (t[1] + m.d[1] > floorRest(m.g)) return true; // the table first: it is the cheapest thing to ask
  for (const m of members) {
    const mt = [t[0] + m.d[0], t[1] + m.d[1], t[2] + m.d[2]];
    for (const o of parts) {
      if (skip.has(o.uid) || !xzNear(m.g, mt, o.grid, o.t)) continue;
      if (collides(o.grid, m.g, [mt[0] - o.t[0], mt[1] - o.t[1], mt[2] - o.t[2]])) return true;
    }
  }
  return false;
}
function blockedMask(members, t, skip) {
  let mask = 0;
  for (let d = 0; d < 6; d++) { const u = DIRV[d]; if (hitsAny(members, [t[0] + u[0] * STEP, t[1] + u[1] * STEP, t[2] + u[2] * STEP], skip)) mask |= 1 << d; }
  return mask;
}
function rubbing(members, t, skip) {
  let c = 0;
  for (const m of members) for (const o of parts) {
    const mt = [t[0] + m.d[0], t[1] + m.d[1], t[2] + m.d[2]];
    if (skip.has(o.uid) || !xzNear(m.g, mt, o.grid, o.t)) continue;
    c += contact(o.grid, m.g, [mt[0] - o.t[0], mt[1] - o.t[1], mt[2] - o.t[2]]);
  }
  return c;
}
const solo = (p) => [{ g: p.grid, d: [0, 0, 0] }];
const only = (p) => new Set([p.uid]);
// A pressed body: parts that came pressed together (a person, a vehicle that came whole), or that the solvent welded.
// The rules read it as one body. Its inside is not asked: an arm is inside its torso in the part files themselves.
const bodyM = (p) => (p.weld ? parts.filter((q) => q.weld === p.weld) : [p]).map((q) => ({ g: q.grid, d: [q.t[0] - p.t[0], q.t[1] - p.t[1], q.t[2] - p.t[2]] }));
const bodyS = (p) => (p.weld ? new Set(parts.filter((q) => q.weld === p.weld).map((q) => q.uid)) : new Set([p.uid]));

// p is gripped by q when q alone blocks p in all four sideways directions.
// The grips are kept between changes. Only the parts that moved since the last call are looked at again, so a build
// of hundreds of parts costs no more to ask than the few parts in the hand.
const web = { sig: new Map(), edges: new Map(), shareSig: new Map(), share: new Set() };
const sigOf = (p) => p.rot + ',' + p.t[0] + ',' + p.t[1] + ',' + p.t[2];
function gripPair(p, q) {
  const rel = [p.t[0] - q.t[0], p.t[1] - q.t[1], p.t[2] - q.t[2]];
  if (!contact(q.grid, p.grid, rel)) return false;
  for (const d of [0, 1, 4, 5]) { const u = DIRV[d]; if (!collides(q.grid, p.grid, [rel[0] + u[0] * STEP, rel[1], rel[2] + u[2] * STEP])) return false; }
  return true;
}
function grips() {
  const E = web.edges, live = new Set(), moved = [];
  for (const p of parts) { live.add(p.uid); const sg = sigOf(p); if (web.sig.get(p.uid) !== sg || !E.has(p.uid)) { moved.push(p); web.sig.set(p.uid, sg); } }
  for (const u of [...E.keys()]) if (!live.has(u)) { for (const v of E.get(u)) E.get(v)?.delete(u); E.delete(u); web.sig.delete(u); }
  if (!moved.length) return E;
  const order = new Map(moved.map((p, i) => [p.uid, i]));
  for (const p of moved) { const old = E.get(p.uid); if (old) for (const v of old) E.get(v)?.delete(p.uid); E.set(p.uid, new Set()); }
  moved.forEach((p, i) => {
    for (const q of parts) {
      if (p === q || (order.get(q.uid) ?? 1e9) < i) continue;
      if (p.weld && p.weld === q.weld) { E.get(p.uid).add(q.uid); E.get(q.uid).add(p.uid); continue; } // one pressed body
      if (!xzNear(p.grid, p.t, q.grid, q.t)) continue;
      if (gripPair(p, q) || gripPair(q, p)) { E.get(p.uid).add(q.uid); E.get(q.uid).add(p.uid); }
    }
  });
  return E;
}
// How many parts share volume with another part. It is looked at again only for the parts that moved, and for
// those that shared volume before.
function sharing() {
  const live = new Set(parts.map((p) => p.uid));
  for (const u of [...web.shareSig.keys()]) if (!live.has(u)) { web.shareSig.delete(u); web.share.delete(u); }
  const again = parts.filter((p) => web.shareSig.get(p.uid) !== sigOf(p) || web.share.has(p.uid));
  for (const p of again) web.share.delete(p.uid);
  for (const p of again) {
    web.shareSig.set(p.uid, sigOf(p));
    if (p.t[1] > floorRest(p.grid)) web.share.add(p.uid);
    for (const o of parts) if (o !== p && !(p.weld && p.weld === o.weld) && xzNear(p.grid, p.t, o.grid, o.t, 0) && collides(o.grid, p.grid, [p.t[0] - o.t[0], p.t[1] - o.t[1], p.t[2] - o.t[2]])) { web.share.add(p.uid); web.share.add(o.uid); }
  }
  return web.share.size;
}
const centreY = (p) => (p.grid.lo[1] + p.grid.hi[1]) / 2 + p.t[1];

// Weight: anything that nothing holds up moves down until something does. Gripped parts move as one body.
function settle(skip = new Set()) {
  const edges = grips(), who = new Map(parts.map((p) => [p.uid, p]));
  const seen = new Set(), bodies = [];
  for (const p of parts) {
    if (seen.has(p.uid) || skip.has(p.uid)) continue;
    const body = [], stack = [p];
    seen.add(p.uid);
    while (stack.length) { const x = stack.pop(); body.push(x); for (const u of edges.get(x.uid)) if (!seen.has(u) && !skip.has(u)) { seen.add(u); stack.push(who.get(u)); } }
    bodies.push(body);
  }
  let moved = false;
  const fallen = new Set();
  for (let pass = 0; pass < 40; pass++) {
    let any = false;
    bodies.sort((a, b) => Math.max(...b.map(centreY)) - Math.max(...a.map(centreY)));
    for (const body of bodies) {
      const lead = body[0];
      const members = body.map((q) => ({ g: q.grid, d: [q.t[0] - lead.t[0], q.t[1] - lead.t[1], q.t[2] - lead.t[2]] }));
      const sk = new Set([...skip, ...body.map((q) => q.uid)]);
      let fell = 0;
      while (fell < 4000 && !hitsAny(members, [lead.t[0], lead.t[1] + fell + 1, lead.t[2]], sk)) fell++;
      if (fell) { for (const q of body) q.t[1] += fell; any = moved = true; if (body.length === 1) fallen.add(lead); }
    }
    if (!any) break;
  }
  for (const p of fallen) balance(p);
  for (const p of parts) place(p);
  return moved;
}

// Balance. A part that nothing grips stays put only while its centre of mass is over what holds it up.
// Otherwise it tips over the nearest edge and comes to rest again. The support is taken as the box around
// the touching cells below the centre of mass, so it is a little generous.
function support(p) {
  const g = p.grid; let b = null;
  const grow = (x0, x1, z0, z1) => { b = b ? [Math.min(b[0], x0), Math.max(b[1], x1), Math.min(b[2], z0), Math.max(b[3], z1)] : [x0, x1, z0, z1]; };
  if (p.t[1] >= floorRest(g)) grow(g.foot[0] + p.t[0], g.foot[1] + p.t[0], g.foot[2] + p.t[2], g.foot[3] + p.t[2]);
  const cy = g.c[1] + p.t[1];
  for (const o of parts) {
    if (o === p || !xzNear(g, p.t, o.grid, o.t)) continue;
    const c = contactCells(o.grid, g, [p.t[0] - o.t[0], p.t[1] - o.t[1], p.t[2] - o.t[2]], 30000);
    for (let i = 0; i < c.length; i += 3) { if (c[i + 1] + o.t[1] < cy) continue; const x = c[i] + o.t[0], z = c[i + 2] + o.t[2]; grow(x, x, z, z); }
  }
  return b;
}
const TUMBLE = DIRV.map((d, e) => (d[1] ? -1 : ROTATIONS.findIndex((R) => apply(R, [0, -1, 0]).join() === d.join() && apply(R, e < 2 ? [0, 0, 1] : [1, 0, 0]).join() === (e < 2 ? '0,0,1' : '1,0,0'))));
function balance(p, tries = 5) {
  let tumbled = 0;
  if (p.kind.sand) return 0;
  while (tumbled < tries) {
    if ((blockedMask(solo(p), p.t, only(p)) & LATERAL) === LATERAL) break; // gripped: the grip holds it
    const b = support(p);
    if (!b) break;
    const g = p.grid, cx = g.c[0] + p.t[0], cz = g.c[2] + p.t[2];
    const past = [cx - b[1] - 1, b[0] - 1 - cx, 0, 0, cz - b[3] - 1, b[2] - 1 - cz]; // how far the centre is past the support, east west . . south north
    let d = -1, far = 0;
    for (const e of [0, 1, 4, 5]) if (past[e] > far) { far = past[e]; d = e; }
    if (d < 0) break;
    const reach = Math.max(4, g.hi[1] - g.c[1]); // the centre swings out by about its own height
    const ex = d === 0 ? b[1] : d === 1 ? b[0] : cx, ez = d === 4 ? b[3] : d === 5 ? b[2] : cz;
    p.rot = composeRot(p.rot, TUMBLE[d]); p.grid = gridFor(p.kind, p.rot);
    const ti = 2 * Math.round((ex + DIRV[d][0] * reach - p.grid.c[0]) / 2), tk = 2 * Math.round((ez + DIRV[d][2] * reach - p.grid.c[2]) / 2);
    p.t = [ti, dropGroup(solo(p), ti, tk, only(p)), tk];
    tumbled++;
  }
  if (tumbled) place(p);
  return tumbled;
}
// For each of the six faces a part can lie on: how far it would have to tip before it falls (margin / height).
function restScores(kind) {
  if (kind.rests) return kind.rests;
  const g = kind.base, [nx, ny, nz] = g.n, D = g.depth, c = [0, 0, 0], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  let n = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (D[i + nx * (j + ny * k)]) {
    c[0] += i; c[1] += j; c[2] += k; n++;
    if (i < lo[0]) lo[0] = i; if (i > hi[0]) hi[0] = i; if (j < lo[1]) lo[1] = j; if (j > hi[1]) hi[1] = j; if (k < lo[2]) lo[2] = k; if (k > hi[2]) hi[2] = k;
  }
  for (let a = 0; a < 3; a++) c[a] /= n;
  const box = Array.from({ length: 6 }, () => [1e9, -1e9, 1e9, -1e9]), q = [0, 0, 0];
  for (q[2] = 0; q[2] < nz; q[2]++) for (q[1] = 0; q[1] < ny; q[1]++) for (q[0] = 0; q[0] < nx; q[0]++) {
    if (!D[q[0] + nx * (q[1] + ny * q[2])]) continue;
    for (let f = 0; f < 6; f++) {
      const a = f >> 1;
      if (f % 2 === 0 ? hi[a] - q[a] > 1 : q[a] - lo[a] > 1) continue;
      const u = a === 0 ? 1 : 0, v = a === 2 ? 1 : 2, bx = box[f];
      if (q[u] < bx[0]) bx[0] = q[u]; if (q[u] > bx[1]) bx[1] = q[u]; if (q[v] < bx[2]) bx[2] = q[v]; if (q[v] > bx[3]) bx[3] = q[v];
    }
  }
  kind.rests = box.map((bx, f) => {
    const a = f >> 1, u = a === 0 ? 1 : 0, v = a === 2 ? 1 : 2;
    return Math.max(0, Math.min(c[u] - bx[0], bx[1] - c[u], c[v] - bx[2], bx[3] - c[v])) / Math.max(1, f % 2 === 0 ? hi[a] - c[a] : c[a] - lo[a]);
  });
  return kind.rests;
}
// An orientation the part can lie in without falling over. Steadier faces are more likely.
function restRot(kind, rand) {
  const s = restScores(kind), best = Math.max(...s), w = s.map((v) => (v >= Math.min(0.45, best) ? v * v : 0));
  let pick = rand() * w.reduce((p, v) => p + v, 0), f = 0;
  for (; f < 5; f++) { pick -= w[f]; if (pick <= 0) break; }
  const options = ROTATIONS.map((R, i) => i).filter((i) => apply(ROTATIONS[i], DIRV[f]).join() === '0,1,0');
  return options[Math.floor(rand() * options.length)];
}
// A bare place on the table near (x, z) LDU, where the part touches nothing.
function freeSpot(g, x, z, rand, r0 = 60) {
  for (let tries = 0, r = r0; tries < 120; tries++, r *= 1.035) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * r;
    const t = [2 * Math.round(x + Math.cos(a) * d), 0, 2 * Math.round(z + Math.sin(a) * d)];
    if (Math.hypot(t[0] * H - F[0], t[2] * H - F[1]) > RF - 26) continue; // stay in the centre
    if (!parts.some((o) => xzNear(g, t, o.grid, o.t, 5))) return t;
  }
  return [2 * Math.round(x), 0, 2 * Math.round(z)];
}

// ---------- drawing ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const SEA = 0x0c5669;
scene.background = new THREE.Color(SEA);
scene.fog = new THREE.Fog(SEA, 2200 * K, 6400 * K);
const camera = new THREE.PerspectiveCamera(38, 1, 10, 9000 * K);
const ELEV = OPEN === 'island' ? 0.72 : 0.927, TURNED = OPEN === 'island' ? -0.5 : 0; // the camera's height angle and its turn to the side, at the start
camera.position.set(Math.sin(TURNED) * Math.cos(ELEV), Math.sin(ELEV), Math.cos(TURNED) * Math.cos(ELEV)).multiplyScalar(1000);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0, RF * (SMALL ? 0.3 : 0.08)); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 60; controls.maxDistance = 3000 * K;
// The world is a sea under one sun. The light is the same for every part, and a part's shadow says where it stands.
scene.add(new THREE.HemisphereLight(0xeef8ff, 0x2a7f8f, 1.2));
const sun = new THREE.DirectionalLight(0xfff3dc, 2.0); sun.position.set(-380, 820, 460); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 1.4;
{ const c = sun.shadow.camera; c.left = c.bottom = -RF * 1.55; c.right = c.top = RF * 1.55; c.near = 200; c.far = 2600; }
scene.add(sun);
function seaTexture() { // short light and dark streaks, as wind draws them on water
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = rng(7);
  x.fillStyle = '#167f93'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) {
    const px = r() * 512, py = r() * 512, w = 16 + r() * 74, light = r() < 0.55;
    x.strokeStyle = light ? `rgba(196,242,240,${(0.05 + r() * 0.13).toFixed(3)})` : `rgba(3,48,64,${(0.05 + r() * 0.13).toFixed(3)})`;
    x.lineWidth = 1 + r() * 2.2; x.lineCap = 'round'; x.beginPath();
    const lift = 2 + r() * 4, end = (r() - 0.5) * 3;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + w / 2, py + oy - lift, px + ox + w, py + oy + end); }
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const seaMap = seaTexture(); seaMap.repeat.set(26 * K, 26 * K);
const table = new THREE.Mesh(new THREE.CircleGeometry(7000 * K, 96), new THREE.MeshStandardMaterial({ map: seaMap, roughness: 0.62, metalness: 0 }));
table.rotation.x = -Math.PI / 2; table.position.y = -0.3; table.receiveShadow = true; scene.add(table);
const centre = new THREE.Mesh(new THREE.CircleGeometry(RF, 128), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false }));
centre.rotation.x = -Math.PI / 2; centre.position.y = -0.2; scene.add(centre);
const RING_REST = 0.6;
const ring = new THREE.Mesh(new THREE.RingGeometry(RF - 0.7 * K, RF + 0.7 * K, 200), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: RING_REST, depthWrite: false }));
ring.rotation.x = -Math.PI / 2; ring.position.y = -0.1; scene.add(ring);
// four grips on the wheel: they show that the ring is a thing to take hold of
const ringGrips = [];
for (let i = 0; i < 4; i++) {
  const a = i * Math.PI / 2 + 0.62, at = [Math.cos(a) * RF, Math.sin(a) * RF];
  const rimOf = new THREE.Mesh(new THREE.CircleGeometry(4.6 * K, 28), new THREE.MeshBasicMaterial({ color: 0x0a3f4e })), dot = new THREE.Mesh(new THREE.CircleGeometry(3.3 * K, 28), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  for (const [m, y] of [[rimOf, 0], [dot, 0.1]]) { m.rotation.x = -Math.PI / 2; m.position.set(at[0], y, at[1]); scene.add(m); ringGrips.push({ m, a, y }); }
}
const world = new THREE.Group(); world.rotation.x = Math.PI; scene.add(world); // LDraw: y down
const fx = new THREE.Group(); world.add(fx);
// The places that hold: while one part is in the hand, each place on the build under it where contact would hold the
// part gets a dot. The dots are the answer of the third rule, asked at many places. They are not a list.
const PLACES_MAX = 3000;
const placeDots = new THREE.InstancedMesh(new THREE.CylinderGeometry(4.2, 4.2, 1.2, 18), new THREE.MeshBasicMaterial({ color: 0xffffff }), PLACES_MAX);
const placeRims = new THREE.InstancedMesh(new THREE.CylinderGeometry(5.6, 5.6, 0.8, 18), new THREE.MeshBasicMaterial({ color: 0x0a3340 }), PLACES_MAX); // a dark edge, so a dot shows on any colour
// A place where the part would be gripped by parts of two builds joins those builds into one. Its dot is yellow.
const joinDots = new THREE.InstancedMesh(new THREE.CylinderGeometry(4.6, 4.6, 1.6, 18), new THREE.MeshBasicMaterial({ color: 0xf5c400 }), PLACES_MAX);
for (const m of [placeDots, placeRims, joinDots]) { m.count = 0; m.frustumCulled = false; world.add(m); }
const noPlaces = () => { placeDots.count = placeRims.count = joinDots.count = 0; };
function buildLabels(skip) { // for each part, the number of the build it is in: parts that grip each other are one build
  const edges = grips(), label = new Map(); let n = 0;
  for (const p of parts) {
    if (label.has(p.uid) || p.kind.sand || skip?.has(p.uid)) continue;
    const stack = [p.uid]; label.set(p.uid, n);
    while (stack.length) for (const u of edges.get(stack.pop())) if (!label.has(u) && !skip?.has(u)) { label.set(u, n); stack.push(u); }
    n++;
  }
  return { label, n };
}
const buildCount = () => buildLabels().n;

// Until the builder moves the camera, it stands far enough back for the whole pile to fit the screen's width.
// Until the builder moves the camera, the centre fills most of the short side of the screen and the rim takes the rest.
let framed = true, dirty = true;
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (framed) {
    const half = Math.tan(camera.fov * Math.PI / 360), tilt = Math.sin(ELEV), wide = OPEN === 'island' ? 0.56 : 0.5; // tilt: sine of the camera's height angle
    const d = Math.max(RF / ((camera.aspect < 0.8 ? 0.82 : wide) * half * camera.aspect), RF * tilt / ((OPEN === 'island' ? 0.64 : 0.56) * half));
    camera.position.sub(controls.target).setLength(d).add(controls.target);
    LX = Math.min(440 * K, Math.max(60 * K, d * half * camera.aspect * 0.97 - RF));
    LZ = Math.min(440 * K, Math.max(60 * K, d * half * 0.92 / tilt - RF));
    layRim?.();
    dirty = true;
  }
}
controls.addEventListener('start', () => { framed = false; });
addEventListener('resize', resize); resize();

const centreOf = (p) => [((p.grid.lo[0] + p.grid.hi[0]) / 2 + p.t[0]) * H, ((p.grid.lo[2] + p.grid.hi[2]) / 2 + p.t[2]) * H];
// A part is drawn through the fovea: at its place and size on the field. Parts that hold each other share one
// anchor (p.a), so a build keeps its shape when it lies on the rim.
let split = 0, splitGoal = 0;  // layers: how far the levels of a build are drawn apart (a way of looking; the parts do not move)
function place(p) {
  const m = ROTATIONS[p.rot].m, a = p.a ?? centreOf(p), [gx, gz, s] = fovea(a[0], a[1]);
  p.at = a; p.g = [gx, gz]; p.s = s;
  p.mesh.matrix.set(s * m[0][0], s * m[0][1], s * m[0][2], gx + s * (p.t[0] * H - a[0]), s * m[1][0], s * m[1][1], s * m[1][2], s * p.t[1] * H * (1 + split), s * m[2][0], s * m[2][1], s * m[2][2], gz + s * (p.t[2] * H - a[1]), 0, 0, 0, 1);
  p.mesh.visible = s > 0.02;
  p.mesh.matrixWorldNeedsUpdate = true;
}
const drawnOf = (p, x, y, z) => new THREE.Vector3(p.g[0] + p.s * (x - p.at[0]), p.s * y, p.g[1] + p.s * (z - p.at[1])); // table point -> drawn point, through p
const tableOf = (p, v) => new THREE.Vector3(p.at[0] + (v.x - p.g[0]) / p.s, v.y / p.s, p.at[1] + (v.z - p.g[1]) / p.s);   // and back
function regroup() { // parts that hold each other get one anchor: the middle of the build
  const edges = grips(), seen = new Set(), who = new Map(parts.map((p) => [p.uid, p]));
  for (const p of parts) {
    if (seen.has(p.uid)) continue;
    const comp = [p], stack = [p]; seen.add(p.uid);
    while (stack.length) for (const u of edges.get(stack.pop().uid)) if (!seen.has(u)) { seen.add(u); const q = who.get(u); comp.push(q); stack.push(q); }
    if (comp.length === 1) { p.a = null; continue; }
    const c = comp.map(centreOf), a = [c.reduce((n, v) => n + v[0], 0) / c.length, c.reduce((n, v) => n + v[1], 0) / c.length];
    for (const q of comp) q.a = a;
  }
  dirty = true;
}

// A world on the rim is the world, small: one box for each of its parts, in the part's colour. It is drawn only.
function worldKind(id) {
  const w = THINGS.find((v) => 'world:' + v.key === id); if (!w) return null;
  const n = w.boxes.length / 7, pos = new Float32Array(n * 108), col = new Float32Array(n * 108), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], c = new THREE.Color();
  const F6 = [[0, 1, 3, 0, 3, 2], [4, 6, 7, 4, 7, 5], [0, 4, 5, 0, 5, 1], [2, 3, 7, 2, 7, 6], [0, 2, 6, 0, 6, 4], [1, 5, 7, 1, 7, 3]];
  for (let b = 0, o = 0; b < n; b++) {
    const q = w.boxes.slice(b * 7, b * 7 + 7); c.setHex(q[6], THREE.SRGBColorSpace);
    for (let a = 0; a < 3; a++) { if (q[a] < lo[a]) lo[a] = q[a]; if (q[3 + a] > hi[a]) hi[a] = q[3 + a]; }
    for (const f of F6) for (const v of f) { pos[o] = v & 1 ? q[3] : q[0]; pos[o + 1] = v & 2 ? q[4] : q[1]; pos[o + 2] = v & 4 ? q[5] : q[2]; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; o += 3; }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); geometry.computeVertexNormals();
  return { id, world: w, desc: w.name, lo, hi, geometry, edges: new THREE.BufferGeometry(), grids: new Map() };
}
// One of the cast on the rim is drawn from its own parts, each from its file: a person is a person, not a set of boxes.
async function castKind(id, w) {
  const rows = w.text.split('\n').filter(Boolean).map((l) => l.split(' ')), bits = []; let n = 0, ne = 0;
  for (const r of rows) { const k = await kindOf(r[14].replace(/\.dat$/, '')); if (!k?.geometry) continue; const tris = k.geometry.getAttribute('position').array, lines = k.edges.getAttribute('position')?.array ?? new Float32Array(0); bits.push({ tris, lines, t: r.slice(2, 5).map(Number), m: r.slice(5, 14).map(Number), c: COLOURS[r[1]]?.[0] ?? 0x9ba19d }); n += tris.length; ne += lines.length; }
  if (!bits.length) return worldKind(id);
  const pos = new Float32Array(n), col = new Float32Array(n), ed = new Float32Array(ne), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], c = new THREE.Color(); let o = 0, oe = 0;
  for (const b of bits) {
    c.setHex(b.c, THREE.SRGBColorSpace); const m = b.m, t = b.t;
    for (let i = 0; i < b.tris.length; i += 3, o += 3) { const x = b.tris[i], y = b.tris[i + 1], z = b.tris[i + 2]; for (let a = 0; a < 3; a++) { const v = m[3 * a] * x + m[3 * a + 1] * y + m[3 * a + 2] * z + t[a]; pos[o + a] = v; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; }
    for (let i = 0; i < b.lines.length; i += 3, oe += 3) { const x = b.lines[i], y = b.lines[i + 1], z = b.lines[i + 2]; for (let a = 0; a < 3; a++) ed[oe + a] = m[3 * a] * x + m[3 * a + 1] * y + m[3 * a + 2] * z + t[a]; }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(creased(pos), 3));
  const edges = new THREE.BufferGeometry(); edges.setAttribute('position', new THREE.BufferAttribute(ed, 3));
  return { id, world: w, desc: w.name, lo, hi, geometry, edges, grids: new Map() };
}
async function kindOf(id) {
  if (kinds.has(id)) return kinds.get(id);
  if (id.startsWith('world:')) { const w = THINGS.find((v) => 'world:' + v.key === id), k = w?.cast ? castKind(id, w) : Promise.resolve(worldKind(id)); kinds.set(id, k); return k; }
  const promise = (async () => {
    const part = await lib.loadPart(id);
    if (!part || !part.tris.length) return null;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < part.tris.length; i++) { const a = i % 3, v = part.tris[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(part.tris, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(creased(part.tris), 3));
    const edges = new THREE.BufferGeometry();
    edges.setAttribute('position', new THREE.BufferAttribute(part.lines, 3));
    if (hi.reduce((p, v, a) => p * ((v - lo[a]) / H + 6), 1) > MAX_CELLS) return { tooBig: true, id: part.id, desc: part.desc, lo, hi, geometry, edges };
    // the solid is made when the part first comes off the rim; on the rim a part is only drawn
    return { id: part.id, desc: part.desc, lo, hi, tris: part.tris, solid: null, get base() { return (this.solid ||= voxelize(this.tris, H)); }, grids: new Map(), geometry, edges };
  })();
  kinds.set(id, promise); promise.then((k) => { if (k) kindNow.set(id, k); });
  return promise;
}

// A part that the text turns off the square lattice (the arm of a minifig, a sail, an open hinge), or mirrors, is made
// solid as it is turned: its own solid, from its own triangles. It is the same part, with the same number.
async function tiltKindOf(id, m) {
  const key = id + '~' + m.map((v) => Math.round(v * 1000) / 1000).join(',');
  if (kinds.has(key)) return kinds.get(key);
  const promise = (async () => {
    const base = await kindOf(id);
    if (!base || base.tooBig) return base; // too large: it is drawn from its own file, with the turn the text gives it
    const turn = (src) => { const out = new Float32Array(src.length); for (let i = 0; i < src.length; i += 3) { const x = src[i], y = src[i + 1], z = src[i + 2]; out[i] = m[0] * x + m[1] * y + m[2] * z; out[i + 1] = m[3] * x + m[4] * y + m[5] * z; out[i + 2] = m[6] * x + m[7] * y + m[8] * z; } return out; };
    const tris = turn(base.tris), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < tris.length; i++) { const a = i % 3, v = tris[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    if (hi.reduce((p, v, a) => p * ((v - lo[a]) / H + 6), 1) > MAX_CELLS) return { tooBig: true, id: base.id, desc: base.desc, lo: base.lo, hi: base.hi, geometry: base.geometry, edges: base.edges }; // drawn with the turn the text gives it
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(tris, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(creased(tris), 3));
    const edges = new THREE.BufferGeometry();
    edges.setAttribute('position', new THREE.BufferAttribute(turn(base.edges.getAttribute('position').array), 3));
    return { id: base.id, key, tilt: m.slice(), desc: base.desc, lo, hi, tris, solid: null, get base() { return (this.solid ||= voxelize(this.tris, H)); }, grids: new Map(), geometry, edges };
  })();
  kinds.set(key, promise); promise.then((k) => { if (k && !k.tooBig) kindNow.set(key, k); });
  return promise;
}

// Normals. A face shares the normal at its corner with the neighbouring faces that turn less than about 35 degrees
// from it, so a stud or a cone reads as round and the edge of a brick stays sharp. The library does not promise which
// way a face is wound, so a neighbour's normal is turned to this face's side before it is added.
function creased(tris) {
  const n = tris.length / 9, fn = new Float32Array(n * 3), out = new Float32Array(tris.length), at = new Map(), keys = new Array(n * 3);
  for (let f = 0; f < n; f++) {
    const o = f * 9, ax = tris[o + 3] - tris[o], ay = tris[o + 4] - tris[o + 1], az = tris[o + 5] - tris[o + 2], bx = tris[o + 6] - tris[o], by = tris[o + 7] - tris[o + 1], bz = tris[o + 8] - tris[o + 2];
    const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1;
    fn[f * 3] = x / l; fn[f * 3 + 1] = y / l; fn[f * 3 + 2] = z / l;
    for (let v = 0; v < 3; v++) { const key = Math.round(tris[o + v * 3] * 40) + ',' + Math.round(tris[o + v * 3 + 1] * 40) + ',' + Math.round(tris[o + v * 3 + 2] * 40); keys[f * 3 + v] = key; const list = at.get(key); if (list) list.push(f); else at.set(key, [f]); }
  }
  for (let f = 0; f < n; f++) for (let v = 0; v < 3; v++) {
    const nx = fn[f * 3], ny = fn[f * 3 + 1], nz = fn[f * 3 + 2]; let x = 0, y = 0, z = 0;
    for (const g of at.get(keys[f * 3 + v])) { const d = nx * fn[g * 3] + ny * fn[g * 3 + 1] + nz * fn[g * 3 + 2]; if (d > 0.82) { x += fn[g * 3]; y += fn[g * 3 + 1]; z += fn[g * 3 + 2]; } else if (d < -0.82) { x -= fn[g * 3]; y -= fn[g * 3 + 1]; z -= fn[g * 3 + 2]; } }
    const l = Math.hypot(x, y, z) || 1, o = f * 9 + v * 3; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l;
  }
  return out;
}
const hexOf = (code) => COLOURS[code]?.[0] ?? 0x8d9499, alphaOf = (code) => COLOURS[code]?.[1] ?? 1;
function makeMesh(kind, color, alpha = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(kind.geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0, side: THREE.DoubleSide, transparent: alpha < 1, opacity: alpha < 1 ? 0.66 : 1 }));
  body.castShadow = alpha === 1; body.receiveShadow = true; g.add(body);
  g.add(new THREE.LineSegments(kind.edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2 })));
  g.matrixAutoUpdate = false;
  return g;
}

// ---------- what the material says ----------
const say = document.getElementById('say');
function describe(p, mask, rub) {
  const free = []; for (let d = 0; d < 6; d++) if (!(mask & (1 << d))) free.push(DIR_WORD[d]);
  const held = free.length <= 1 || (mask & LATERAL) === LATERAL;
  const area = (rub * H * H).toFixed(0);
  const state = held ? (free.length === 0 ? 'locked' : 'held') : ((mask & 4) ? 'resting' : 'loose');
  return { state, held, free, rubLDU2: +area, text: `<b>${p.id}</b> ${p.desc} · <b>${state}</b>${rub ? ` · ${area} LDU² of skin rubs` : ''} · free to move: ${free.length ? free.join(', ') : 'nowhere'}` };
}
function seatOf(p) {
  const m = p.weld ? bodyM(p) : solo(p), sk = p.weld ? bodyS(p) : only(p);
  const mask = blockedMask(m, p.t, sk), rub = rubbing(m, p.t, sk);
  return { ...describe(p, mask, rub), mask };
}

let audio = null;
function click(strength) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const n = Math.floor(audio.sampleRate * 0.045), buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.12));
    const src = audio.createBufferSource(); src.buffer = buf;
    const f = audio.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400 - Math.min(1400, strength * 0.25); f.Q.value = 1.4;
    const g = audio.createGain(); g.gain.value = Math.min(0.5, 0.08 + strength / 9000);
    src.connect(f).connect(g).connect(audio.destination); src.start();
  } catch { /* no sound */ }
}
// A struck bar: its first three free modes (1, 2.76, 5.4 times the pitch), each dying faster than the one below.
function bar(pitch, long, loud, bend = 1) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime;
    [[1, 1, 1], [2.76, 0.3, 0.55], [5.4, 0.1, 0.3]].forEach(([mode, gain, life]) => {
      const o = audio.createOscillator(), g = audio.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(pitch * mode, t); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(pitch * mode * bend, t + long * life);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(loud * gain, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + long * life);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long * life + 0.03);
    });
  } catch { /* no sound */ }
}
const sound = {
  seat: (rub) => { click(rub); bar(1500 - Math.min(950, rub * 0.2), 0.09 + Math.min(0.12, rub / 9000), 0.16); }, // held: the larger the grip, the lower the note
  tick: () => bar(2100, 0.03, 0.045),          // the hand passes a place that would hold
  lift: () => bar(620, 0.07, 0.07, 1.5),       // a part comes away
  loose: () => bar(210, 0.09, 0.14, 0.7),      // put down, and nothing holds it
  turn: () => bar(980, 0.05, 0.08),
  back: () => bar(440, 0.16, 0.1, 1.26),       // a step back along the trail
};

const fading = [];
function fxAdd(owner, obj, life, extra) { // a short-lived sign that stays with its part on the field
  const holder = new THREE.Group(); holder.matrixAutoUpdate = false; holder.add(obj); fx.add(holder);
  fading.push({ obj, holder, owner, born: performance.now(), life, ...extra });
}
function showRub(owner, members, t, skip) {
  const pos = [];
  for (const m of members) for (const o of parts) {
    const mt = [t[0] + m.d[0], t[1] + m.d[1], t[2] + m.d[2]];
    if (skip.has(o.uid) || !xzNear(m.g, mt, o.grid, o.t)) continue;
    const c = contactCells(o.grid, m.g, [mt[0] - o.t[0], mt[1] - o.t[1], mt[2] - o.t[2]]);
    for (let i = 0; i < c.length; i += 3) pos.push((c[i] + o.t[0]) * H, (c[i + 1] + o.t[1]) * H, (c[i + 2] + o.t[2]) * H);
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff3b0, size: 1.3, transparent: true, opacity: 0.95, depthTest: false }));
  pts.renderOrder = 5; fxAdd(owner, pts, 1500);
}
function showFree(p, mask) {
  const c = [(p.grid.lo[0] + p.grid.hi[0]) / 2 + p.t[0], (p.grid.lo[1] + p.grid.hi[1]) / 2 + p.t[1], (p.grid.lo[2] + p.grid.hi[2]) / 2 + p.t[2]].map((v) => v * H);
  for (let d = 0; d < 6; d++) {
    if (mask & (1 << d)) continue;
    const half = Math.abs(DIRV[d][0]) * (p.grid.hi[0] - p.grid.lo[0]) + Math.abs(DIRV[d][1]) * (p.grid.hi[1] - p.grid.lo[1]) + Math.abs(DIRV[d][2]) * (p.grid.hi[2] - p.grid.lo[2]);
    const a = new THREE.ArrowHelper(new THREE.Vector3(...DIRV[d]), new THREE.Vector3(...c).addScaledVector(new THREE.Vector3(...DIRV[d]), half * H / 2 + 2), 16, 0x1d1b17, 6, 4);
    a.line.material.transparent = a.cone.material.transparent = true; a.line.material.depthTest = a.cone.material.depthTest = false; a.renderOrder = 6;
    fxAdd(p, a, 1800, { arrow: true });
  }
}

// ---------- adding parts ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
async function add(id, opt = {}) {
  const kind = await kindOf(String(id).toLowerCase());
  if (!kind) return { ok: false, reason: `No part "${id}" in the library.` };
  if (kind.tooBig) return { ok: false, reason: `<b>${kind.id}</b> ${kind.desc} is too large for the bench to make solid yet.` };
  // opt.rest: lie in a steady orientation. opt.spread: look for a bare place within that many LDU.
  const rand = opt.rand ?? Math.random;
  const rot = opt.rot ?? (opt.rest ? (rand() < 0.7 && restScores(kind)[2] >= 0.45 ? [IDENTITY, YAW][Math.floor(rand() * 2)] : restRot(kind, rand)) : IDENTITY);
  const p = { uid: 'p' + nextUid++, id: kind.id, desc: kind.desc, kind, color: opt.color ?? COLORS[(nextUid * 7) % COLORS.length], rot, grid: gridFor(kind, rot), t: [0, 0, 0] };
  p.mesh = makeMesh(kind, p.color); p.mesh.userData.part = p; world.add(p.mesh);
  const at = opt.spread ? freeSpot(p.grid, opt.x ?? 0, opt.z ?? 0, rand, opt.spread) : [2 * Math.round(opt.x ?? 0), 0, 2 * Math.round(opt.z ?? 0)];
  p.t = [at[0], dropGroup(solo(p), at[0], at[2], only(p)), at[2]];
  parts.push(p); balance(p); place(p); changed('add', p);
  return { ok: true, uid: p.uid, ...seatOf(p) };
}

let bulk = false; // while many parts are added at once, builds are not looked for after each one
// ---------- the trail: time as a thing ----------
// Every change leaves one stud on the ring. A tap on a stud puts the field back as it was at that moment. The studs
// after it stay until the next change, so a step back can be taken forward again.
const trail = { steps: [], at: -1, beads: [], restoring: false, on: false, angle: 0 };
function snapshot(op) {
  const last = trail.steps[trail.at], s = bed?.kind.sand;
  return { op, parts: parts.filter((p) => !p.kind.sand).map((p) => ({ uid: p.uid, id: p.id, kindKey: p.kind.key, code: p.code, color: p.color, rot: p.rot, t: p.t.slice(), weld: p.weld, home: p.home ? { t: p.home.t.slice(), rot: p.home.rot } : null })),
    sand: !bed ? null : last?.sand && last.sand.rev === bedRev ? last.sand : { rev: bedRev, t: bed.t.slice(), h: s.h.slice(), k: s.k.slice(), fired: s.fired, pores: s.pores } };
}
function record(op) {
  if (!trail.on || trail.restoring || bulk) return;
  trail.steps.length = trail.at + 1; trail.steps.push(snapshot(op));
  if (trail.steps.length > 30) trail.steps.shift();
  trail.at = trail.steps.length - 1; layTrail();
}
function goTo(i) {
  const step = trail.steps[i]; if (!step || i === trail.at) return false;
  trail.restoring = true;
  const want = new Map(step.parts.map((q) => [q.uid, q]));
  for (const p of parts.slice()) if (!p.kind.sand && !want.has(p.uid)) { world.remove(p.mesh); parts.splice(parts.indexOf(p), 1); }
  const have = new Map(parts.map((p) => [p.uid, p]));
  for (const q of step.parts) {
    let p = have.get(q.uid);
    if (!p) { const kind = kindNow.get(q.kindKey ?? q.id); if (!kind) continue; p = { uid: q.uid, id: kind.id, desc: kind.desc, kind, code: q.code, color: q.color }; p.mesh = makeMesh(kind, q.color, alphaOf(q.code)); p.mesh.userData.part = p; world.add(p.mesh); parts.push(p); }
    p.rot = q.rot; p.grid = gridFor(p.kind, q.rot); p.t = q.t.slice(); p.weld = q.weld; p.home = q.home ? { t: q.home.t.slice(), rot: q.home.rot } : null;
  }
  if (bed && step.sand && step.sand.rev !== bedRev) {
    const s = bed.kind.sand, was = s.fired; s.h.set(step.sand.h); s.k.set(step.sand.k); s.fired = step.sand.fired; s.pores = step.sand.pores; bed.t = step.sand.t.slice();
    bedRev = step.sand.rev; drawBed(); solidBed(); if (!s.fired) { ceilBed(); s.active = true; s.flow = 0; } else s.active = false; void was;
  }
  const from = trail.at; trail.at = i; trail.restoring = false;
  regroup(); dirty = true; rev++; syncSubstrate(); layTrail(); sound.back();
  const n = trail.steps.length, next = trail.steps[i + 1];
  say.innerHTML = i < from ? `<b>back</b> to step ${i + 1} of ${n}` + (next ? ` · before: ${next.op}` : '') + ' · the later studs stay until the next change' : `<b>forward</b> to step ${i + 1} of ${n} · after: ${step.op}`;
  events.push({ rev, op: 'trail', to: i, of: n });
  return true;
}
function layTrail() { // the studs lie on the ring, the newest toward the camera's right; the one for now is yellow
  for (const b of trail.beads) world.remove(b.mesh);
  trail.beads = [];
  const kind = kindNow.get('6141') ?? kindNow.get('4073') ?? kindNow.get('3024'); if (!kind) return;
  const n = trail.steps.length, shown = Math.min(n, SMALL ? 9 : 14), first = Math.max(0, Math.min(trail.at - Math.floor(shown / 2), n - shown));
  const size = (SMALL ? 1.9 : 1.5) * K, gap = 24 * size / RF;
  for (let k = 0; k < shown; k++) {
    const i = first + k, now = i === trail.at, a = trail.angle + (k - (shown - 1) / 2) * gap;
    const mesh = makeMesh(kind, now ? hexOf(14) : hexOf(15), i > trail.at ? 0.5 : 1); mesh.children[0].castShadow = false;
    const s = size * (now ? 1.25 : 1), x = Math.cos(a) * RF, z = Math.sin(a) * RF;
    mesh.matrix.set(s, 0, 0, x - s * (kind.lo[0] + kind.hi[0]) / 2, 0, s, 0, -s * kind.hi[1], 0, 0, s, z - s * (kind.lo[2] + kind.hi[2]) / 2, 0, 0, 0, 1); mesh.matrixWorldNeedsUpdate = true;
    mesh.userData.bead = i; world.add(mesh); trail.beads.push({ i, mesh });
  }
}
function changed(op, p, extra) { if (p && !p.kind?.sand && (op === 'place' || op === 'add')) { const k = NX.idx.get(mouldOf(p.id)); if (k !== undefined) NX.last = k; } if (!bulk) NX.due = true;
  record(op); if (!bulk) regroup(); dirty = true; rev++; events.push({ rev, op, uid: p && p.uid, part: p && p.id, ...extra }); if (events.length > 400) events.shift(); syncSubstrate(); }
function stateOf(p) { return { uid: p.uid, part: p.id, desc: p.desc, rot: ROTATIONS[p.rot].m.flat(), t: p.t.map((v) => v * H) }; }
function syncSubstrate() {
  document.getElementById('legomorph-substrate').textContent = JSON.stringify({ protocol: 'legomorph-solid/0', units: 'LDU', up: '-y', cell: H, rev, parts: parts.map(stateOf) });
  subDue = true;
}
let studioSubstrate = null, subDue = false, subAt = 0; // set below, when the rim and the tools exist; written at most twice a second

// ---------- the rim: the library in families ----------
// A family is a pile of real parts on the rim. Its members are the parts that the census measured to do the same
// thing. The nearest places in the pile are the largest. A tap on the family's name turns the pile: the front
// members go to the back and the next ones come forward.
const CELL = (SMALL ? 64 : 80) * K * (OPEN === 'island' ? 1.2 : 1), SHOWN = OPEN === 'island' ? (SMALL ? 10 : 14) : SMALL ? 18 : 30, TURN = SMALL ? 4 : 6;
// the parts that lie on the rim as tools; a tool is not also shown in a family, so one thing does one thing
const TOOL_PARTS = '55295,3837,6936,6126a,55296,96874,30152a,30089b';
const TOOL_IDS = new Set(TOOL_PARTS.split(','));
const fams = [];   // {key, name, count, ids, turn, angle, width, icons: Map(id -> icon), label}
const icons = [];  // {id, fam, kind, color, mesh, pos, goal, fit, s}
if (FAM) {
  const here = (PACK ? PACK.list.map(([id]) => id) : Object.keys(FAM.family)).filter((id) => !TOOL_IDS.has(id));
  const first = new Map(BASICS.map((id, i) => [id, i]));
  for (const f of FAM.families) {
    const ids = here.filter((id) => FAM.family[id] === f.key).sort((a, b) => (first.get(a) ?? 1e3) - (first.get(b) ?? 1e3));
    if (ids.length) fams.push({ ...f, ids, turn: 0, angle: 0, width: 0.8, icons: new Map(), label: null });
  }
}
function slot(f, i) { // the i-th place of a family: rows go outward, and each row is a little wider
  for (let row = 0, start = 0; ; row++) {
    const r = RF + (SMALL ? 70 : 88) * K + row * CELL, n = Math.max(1, Math.floor(f.width * r / CELL));
    if (i < start + n) { const a = f.angle + (i - start - (n - 1) / 2) * CELL / r; return [Math.cos(a) * r, Math.sin(a) * r]; }
    start += n;
  }
}
const WIDE = ['both', 'cast', 'next', 'pin', 'takes', 'side', 'worlds', 'tools', 'gives', 'none']; // on a wide screen: five piles on an arc at each side, each list from the far end to the near end
const ARC = { both: 1, cast: 1.7, next: 1, pin: 0.6, takes: 0.7, side: 1, worlds: 1.5, tools: 1.1, gives: 0.7, none: 0.7 }; // the share of its arc that a pile has: people, vehicles and worlds are large things. Each arc sums to 5.
const TALL = ['takes', 'both', 'next', 'side', 'pin', 'gives', 'worlds', 'cast', 'tools', 'none']; // on a tall screen: five piles on the far side and five on the near side; the middle of each row has the most room
function layFamilies() { // around the centre on a wide screen; above and below it on a tall one
  const n = fams.length, tall = camera.aspect < 0.8, top = Math.ceil(n / 2);
  // On a wide screen the build in the centre stands in front of the far side of the ring: a thing there is hidden.
  // The near side lies at the lower edge of the screen: a thing there is off the screen. So the piles lie on two arcs,
  // at the left and at the right, where a wide screen has room.
  let near = 0; const gapFar = 0.7, gapNear = 1.2, half = Math.ceil(n / 2), pw = (Math.PI - gapFar / 2 - gapNear / 2) / half;
  { camera.updateMatrixWorld(); world.updateMatrixWorld(); const r0 = RF + 88 * K; let low = -1e9; for (let a = 0; a < 72; a++) { const an = a * Math.PI / 36, sc = api.project([Math.cos(an) * r0, -4, Math.sin(an) * r0]); if (sc[1] > low) { low = sc[1]; near = an; } } }
  fams.forEach((f, i0) => {
    const i = tall && n === TALL.length && TALL.includes(f.key) ? TALL.indexOf(f.key) : i0;
    if (tall) { const up = i < top, m = up ? top : n - top, j = up ? i : i - top, step = Math.min(0.5, 1.56 / Math.max(1, m - 1)); f.pitch = step; f.inside = j % 2 === 1; f.nameFit = 2; f.width = Math.min(0.4, step * 0.96); f.angle = up ? near + Math.PI + (j - (m - 1) / 2) * step : near - (j - (m - 1) / 2) * step; }
    else { const known = n === WIDE.length && WIDE.includes(f.key), at = known ? WIDE.indexOf(f.key) : i, j = at % half, a0 = at - j; f.inside = j === 2 || j === 4; f.nameFit = j === 0 ? 1.5 : j === 1 ? 1 : 2; // at the far end the build hides the inside of the ring, so the first two names stay outside
      const wOf = (k) => (known ? ARC[WIDE[k]] ?? 1 : 1); let before = 0; for (let k = a0; k < at; k++) before += wOf(k);
      const w = wOf(at), off = Math.PI - gapFar / 2 - (before + w / 2) * pw; f.pitch = w * pw; f.width = Math.min(1.1, 0.92 * w * pw); f.angle = near + (at < half ? -off : off); }
    for (const ic of f.icons.values()) ic.goal = slot(f, ic.place);
  });
}
function placeIcon(ic) {
  const [gx, gz, s0] = fovea(ic.pos[0], ic.pos[1]), k = ic.kind, s = s0 * ic.fit;
  ic.s = s;
  ic.mesh.matrix.set(s, 0, 0, gx - s * (k.lo[0] + k.hi[0]) / 2, 0, s, 0, -s * k.hi[1] + s0 * ic.y, 0, 0, s, gz - s * (k.lo[2] + k.hi[2]) / 2, 0, 0, 0, 1);
  ic.mesh.visible = s0 > 0.03; ic.mesh.matrixWorldNeedsUpdate = true;
}
function makeLabel(f) {
  // the name of the family and how many parts of the library were measured to be of it; narrow on a small screen
  const W = SMALL ? 300 : 620, big = '600 46px system-ui, -apple-system, "Segoe UI", sans-serif', small = '400 34px system-ui, -apple-system, "Segoe UI", sans-serif';
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const wrap = (text, font) => { x.font = font; const out = []; let line = ''; for (const w of text.split(' ')) { if (line && x.measureText(line + ' ' + w).width > W - 16) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; } out.push(line); return out; };
  const rows = [...wrap(f.name, big).map((t) => [t, big, 1, 54]), ...wrap(f.sub ? f.sub : f.tool ? 'things that act on things' : SMALL || !PACK ? `${f.count.toLocaleString('en')} parts` : `${f.count.toLocaleString('en')} parts · ${f.ids.length} in this file`, small).map((t) => [t, small, 0.72, 42])];
  c.width = W; c.height = rows.reduce((h, r) => h + r[3], 14);
  x.textAlign = 'center'; x.fillStyle = '#f4f9f8'; x.shadowColor = 'rgba(2, 34, 44, 0.6)'; x.shadowBlur = 7;
  let y = 0; for (const [t, font, alpha, h] of rows) { y += h; x.font = font; x.globalAlpha = alpha; x.fillText(t, W / 2, y - 8); }
  f.labelSize = (SMALL ? [78, 78 * c.height / W] : [205, 205 * c.height / W]).map((v) => v * K);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // the name is written flat on the table, along the ring, like the words around the rim of a plate
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.rotation.order = 'YXZ'; sp.renderOrder = 2; sp.userData.fam = f; scene.add(sp); f.label = sp;
}
function placeLabel(f) {
  if (!f.label) return;
  // the names of two piles side by side would run into each other, so every second name lies inside the ring
  const r = RF + (f.inside ? -(SMALL ? 24 : 30) : (SMALL ? 20 : 24)) * K, [gx, gz, s] = fovea(Math.cos(f.angle) * r, Math.sin(f.angle) * r);
  // scene axes: the world group is turned over (y down), so z changes sign. The top of the words points away from the
  // centre on the far side of the ring and toward it on the near side, so the camera always reads them upright.
  let ux = gx, uz = -gz; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n;
  if (ux * (controls.target.x - camera.position.x) + uz * (controls.target.z - camera.position.z) < 0) { ux = -ux; uz = -uz; }
  f.label.position.set(gx, 0.5, -gz); f.label.rotation.set(-Math.PI / 2, Math.atan2(-ux, -uz), 0);
  const fitW = Math.min(1, (f.nameFit ?? 2) * (f.pitch ?? 9) * r * 0.94 / f.labelSize[0]); // a name is never longer than the arc of its pile
  f.label.scale.set(f.labelSize[0] * s * fitW, f.labelSize[1] * s * fitW, 1); f.label.visible = s > 0.12;
}
async function iconFor(f, id, place) {
  let ic = f.icons.get(id);
  if (ic) { ic.place = place; ic.goal = slot(f, place); return ic; }
  const kind = await kindOf(id);
  if (!kind || kind.tooBig) { f.ids = f.ids.filter((v) => v !== id); return null; }
  if (f.icons.has(id)) return f.icons.get(id);
  const pickCode = CODES[(parseInt(id, 10) || id.length) % CODES.length], color = f.tool ? TOOLS[id][1] : hexOf(pickCode);
  ic = { id, fam: f, kind, color, code: f.tool ? undefined : pickCode, mesh: makeMesh(kind, f.world ? 0xffffff : color), place, goal: slot(f, place), y: 0, fit: Math.min((f.tool ? 1.5 : 1) * K * (OPEN === 'island' ? 1.35 : 1), CELL * (f.cast ? 1.25 : f.world ? 1.5 : 0.86) / Math.max(kind.hi[0] - kind.lo[0], kind.hi[2] - kind.lo[2], f.cast ? 0.8 * (kind.hi[1] - kind.lo[1]) : 0, 1)) }; // a person is tall on a small foot: its height counts too, or it stands in front of the others
  if (f.world) { const m = ic.mesh.children[0].material; m.vertexColors = true; m.needsUpdate = true; }
  ic.pos = slot(f, place + SHOWN).slice(); // it comes forward from the back of the pile
  ic.mesh.userData.icon = ic; world.add(ic.mesh); icons.push(ic); f.icons.set(id, ic); placeIcon(ic);
  return ic;
}
// How many places of a pile lie on the screen. A thing that lies past the edge cannot be taken, so it is not laid there:
// the pile shows what the screen has room for, and a tap on its name turns up the rest.
function roomOf(f) {
  let k = 0;
  for (; k < SHOWN; k++) { const [x, z] = slot(f, k), s = api.project([x, -4, z]); if (s[0] < 20 || s[0] > innerWidth - 20 || s[1] < 20 || s[1] > innerHeight - 20) break; }
  return Math.max(1, k);
}
async function arrange(f) { // which members are in front now
  const n = f.ids.length, show = new Map(); f.room = roomOf(f);
  for (let k = 0; k < Math.min(SHOWN, n, f.room); k++) show.set(f.ids[(f.turn + k) % n], k);
  for (const [id, ic] of f.icons) if (!show.has(id)) { world.remove(ic.mesh); icons.splice(icons.indexOf(ic), 1); f.icons.delete(id); }
  for (const [id, k] of show) { if (f.icons.has(id)) await iconFor(f, id, k); }
  for (const [id, k] of show) { if (!f.icons.has(id)) { await iconFor(f, id, k); await new Promise((r) => setTimeout(r, 0)); } }
}
// ---------- what comes next ----------
// One pile on the rim is not a family. It holds the parts that real sets most often put next, given the parts that
// are in the centre now. The tables are counts from real sets (next/): how often a mould is used at all, how often
// it follows the last mould placed, and how often it is in a set that has the moulds that are here. Contact has no
// part in this number; contact decides where a part holds, and this pile only brings parts forward.
const NX = (() => { const idx = new Map(NEXT.names.map((n, i) => [n, i])), tot = NEXT.uni.reduce((a, b) => a + b, 0); return { idx, tot, notAlone: new Set(NEXT.notAlone ?? []), last: null, rank: new Map(), fam: null, due: false, at: 0 }; })();
const mouldOf = (id) => { if (NX.idx.has(id)) return id; const m = id.match(/^(\d+[a-z]?)(?:p[0-9a-z]+|d[0-9a-z]+)$/); return m && NX.idx.has(m[1]) ? m[1] : id; };
function likelyNext(n = 24) {
  const V = NEXT.names.length, cnt = new Map(); let total = 0;
  for (const p of parts) { if (p.kind.sand || (p.s ?? 1) < 0.9) continue; const k = NX.idx.get(mouldOf(p.id)); if (k === undefined) continue; cnt.set(k, (cnt.get(k) ?? 0) + 1); total++; }
  const score = new Float64Array(V), lam = total / (total + 8);
  for (let k = 0; k < V; k++) score[k] = (0.1 + 0.4 * (1 - lam)) * NEXT.uni[k] / NX.tot;
  for (const [k, c] of cnt) score[k] += 0.4 * lam * c / total;
  const b = NX.last !== null ? NEXT.bi[NX.last] : null;
  if (b) { const lb = b[0] / (b[0] + 5); for (let i = 1; i < b.length; i += 2) score[b[i]] += 0.25 * lb * b[i + 1] / b[0]; }
  let used = 0; for (const j of cnt.keys()) if (NEXT.co[j]) used++;
  for (const j of cnt.keys()) { const row = NEXT.co[j]; if (row) for (let i = 0; i < row.length; i += 2) score[row[i]] += 0.25 * 0.9 * row[i + 1] / 1e4 / used; }
  const have = (id) => !PACK || PACK.files.has(id + '.dat');
  const order = [...score.keys()].sort((x, y) => score[y] - score[x]), out = [];
  NX.rank.clear();
  for (let r = 0; r < order.length && out.length < n; r++) { const id = NEXT.names[order[r]]; if (TOOLS[id] || !have(id) || NX.notAlone.has(order[r])) continue; NX.rank.set(id, r + 1); out.push({ id, rank: r + 1, score: score[order[r]] }); }
  return { list: out, partsInCentre: total, mouldsInCentre: cnt.size };
}
async function refreshNext() {
  const f = NX.fam; if (!f) return;
  const ids = likelyNext(Math.max(SHOWN, 24)).list.map((v) => v.id);
  if (ids.join() === f.ids.join()) return;
  f.ids = ids; f.count = ids.length; f.turn = 0; await arrange(f);
}
// A world on the rim comes to the centre. The world that was there goes back to the rim as it is now: its text is kept.
let worldNow = null, worldBusy = false;
async function openWorld(key) {
  const w = WORLDS.find((v) => v.key === key || 'world:' + v.key === key); if (!w) return { ok: false, reason: 'No such world.' };
  if (worldBusy) return { ok: false, reason: 'A world is on its way.' };
  if (worldNow === w) { say.innerHTML = `<b>${w.name}</b> is in the centre now · ${w.from}`; return { ok: true, same: true }; }
  worldBusy = true;
  try {
    const set = parts.filter((q) => !q.kind.sand);
    if (worldNow && set.length) { worldNow.text = ldrawText(set); worldNow.kept = true; }
    hand = null; noPlaces();
    bulk = true; for (const q of set) remove(q); bulk = false;
    scenery.clear(); trail.steps = []; trail.at = -1; // the trail is the trail of one world: it starts again
    web.edges.clear(); web.sig.clear(); web.shareSig.clear(); web.share.clear();
    focus(0, 0);
    // the world takes the centre; the sand then goes to a bare place beside it, and the ring grows if there is none
    const sandOut = !!bed && parts.includes(bed); if (sandOut) parts.splice(parts.indexOf(bed), 1);
    let r;
    try { r = await loadLDraw(w.text, w.name, { show: true, fit: true, half: w.key === 'beacon' && !w.kept }); }
    finally { if (sandOut) { let t = bedSpot(bed.t[0] * H, bed.t[2] * H) ?? bedSpot(bed.t[0] * H, bed.t[2] * H, true); if (t) bed.t = t; parts.push(bed); place(bed); } } // the sand never shares volume with the world: if the ring has no bare place, it lies outside the ring
    worldNow = w; regroup(); record('the start');
    const nb = buildCount(); api.opened = { ...r, builds: nb, world: w.key };
    if (r.ok) say.innerHTML = `<b>${w.name}</b> · ${w.from} · ${r.held} of ${r.placed + r.moved + r.beside} parts are held by contact alone, in ${nb} build${nb === 1 ? '' : 's'}`
      + (r.pressed ? ` · ${r.pressed} ${r.pressed === 1 ? 'person or animal is one pressed body' : 'people and animals are each one pressed body'}` + (r.pressedRaised ? `, ${r.pressedRaised} of them a little higher than the text puts ${r.pressedRaised === 1 ? 'it' : 'them'}: the legs would pass through the seat` : '') + (r.pressedAside ? `, ${r.pressedAside} beside the build` : '') : '') + (r.skew ? ` · ${r.skew} parts are turned off the square` : '') + (r.scenery ? ` · ${r.scenery} large part${r.scenery === 1 ? ' is' : 's are'} drawn but not solid: the hand passes through` : '') + (r.notParts ? ` · rope drawn from ${r.notParts} small cylinders is left out` : '') + (r.moved + r.beside ? ` · ${r.moved + r.beside} gave way to a part they would pass through` : '');
    return { ok: !!r.ok, world: w.key, ...r, builds: nb };
  } finally { worldBusy = false; }
}
// One of the cast comes into the world that is in the centre: a person, an animal or a vehicle, whole, as its own
// parts. It stands at a bare place: near the place where the pointer let it go, or near the centre.
async function addCast(key, near) {
  const w = CAST.find((v) => v.key === key || 'world:' + v.key === key); if (!w) return { ok: false, reason: 'No such person or vehicle.' };
  if (worldBusy) return { ok: false, reason: 'A world is on its way.' };
  worldBusy = true;
  try {
    hand = null; noPlaces();
    const r = await loadLDraw(w.text, w.name, { show: true, near, weld: true });
    if (!r.ok) return r;
    const mine = new Set(r.uids), body = parts.filter((q) => mine.has(q.uid)), low = body.reduce((a, q) => (!a || q.t[1] + q.grid.hi[1] > a.t[1] + a.grid.hi[1] || (q.t[1] + q.grid.hi[1] === a.t[1] + a.grid.hi[1] && q.kind.tris.length > a.kind.tris.length) ? q : a), null);
    const comes = low ? carryBody(low).filter((q) => mine.has(q.uid)).length : 0;
    const st = low ? seatOf(low).state : '';
    say.innerHTML = `<b>${w.name}</b> · ${w.from} · ${body.length} part${body.length === 1 ? '' : 's'}${body.length > 1 ? ', pressed into one body: lift any part and all of it comes' : ''} · it is <b>${st}</b>${st === 'resting' ? ' on the table: put it on studs and contact holds it' : ''}`
      + (r.skew ? ` · ${r.skew} turned off the square, each made solid as it is turned` : '') + (r.scenery ? ` · ${r.scenery} large part${r.scenery === 1 ? ' is' : 's are'} drawn but not solid` : '');
    return { ...r, cast: w.key, kind: w.cast, comes, lowest: low?.uid, state: st };
  } finally { worldBusy = false; }
}
let castDrag = null; // {w, down:[x, y]}: one of the cast was pressed on the rim; where the pointer lets go is where it shall stand
function stir(f) {
  if (f.cast) { say.innerHTML = '<b>people and vehicles</b> · ' + CAST.map((w) => `<b>${w.name}</b> (${w.parts})`).join(', ') + '. Tap one, or drag it to a place: it comes into the world that is in the centre, whole, as its own parts.' + (f.ids.length > f.room ? ` Showing ${Math.min(f.room, f.ids.length)} of ${f.ids.length}: tap the name again for the next.` : ''); if (f.ids.length > f.room) { f.turn = (f.turn + Math.max(1, Math.min(TURN, f.room))) % f.ids.length; arrange(f); } return; }
  if (f.next) { const l = likelyNext(8); say.innerHTML = `<b>comes next</b> · the parts that ${NEXT.sets} real sets most often put next, by the ${l.partsInCentre} parts in the centre: ` + l.list.slice(0, 6).map((v) => `<b>${v.id}</b>`).join(', ') + '. This pile changes when the centre changes.'; return; }
  if (f.world) { say.innerHTML = '<b>worlds</b> · ' + WORLDS.map((w) => `<b>${w.name}</b> (${w.parts} parts)`).join(', ') + '. Tap one: it comes to the centre, and the world that is there goes back to the rim as you leave it.' + (f.ids.length > f.room ? ` Showing ${Math.min(f.room, f.ids.length)} of ${f.ids.length}: tap the name again for the next.` : ''); if (f.ids.length > f.room) { f.turn = (f.turn + Math.max(1, Math.min(TURN, f.room))) % f.ids.length; arrange(f); } return; }
  if (f.tool) { say.innerHTML = '<b>tools</b> · drag a tool onto a thing and let go. ' + f.ids.map((id) => `<b>${TOOLS[id][0]}</b>`).join(', ') + '.' + (f.ids.length > f.room ? ` Showing ${Math.min(f.room, f.ids.length)} of ${f.ids.length}: tap the name again for the next.` : ''); if (f.ids.length > f.room) { f.turn = (f.turn + Math.max(1, Math.min(TURN, f.room))) % f.ids.length; arrange(f); } return; }
  if (f.ids.length <= TURN) return;
  f.turn = (f.turn + TURN) % f.ids.length;
  say.innerHTML = `<b>${f.name}</b> · ${f.count.toLocaleString('en')} parts of the library measured this way · ${PACK ? `${f.ids.length} of them are in this file` : 'all of them are in this pile'} · showing from number ${f.turn + 1}`;
  arrange(f);
}
let rimFilled = false;
function relayRim() { if (!rimFilled) return; layFamilies(); for (const f of fams) { placeLabel(f); arrange(f); } }
addEventListener('resize', relayRim); // a screen that changes its form: each pile is laid again in the room it has
// The centre is as large as the world in it. A world wider than the ring would lie over the piles of the rim, so the
// ring grows to hold it and the camera goes back by the same measure. The sizes of the things on the rim stay.
function setRadius(r) {
  r = Math.round(Math.min(2 * RF0, Math.max(RF0, r))); if (r === RF) return;
  RF = r; const k = RF / RF0;
  centre.scale.setScalar(k); ring.scale.setScalar(k);
  for (const g of ringGrips) g.m.position.set(Math.cos(g.a) * RF, g.y, Math.sin(g.a) * RF);
  controls.target.set(0, 0, RF * (SMALL ? 0.3 : 0.08)); controls.maxDistance = 3000 * K * k;
  { const c = sun.shadow.camera; c.left = c.bottom = -RF * 1.55; c.right = c.top = RF * 1.55; c.updateProjectionMatrix(); }
  const was = framed; framed = true; resize(); framed = was;
  relayRim(); layTrail(); dirty = true;
}
async function fillRim() { // the piles fill one row at a time, all families together
  layFamilies();
  camera.updateMatrixWorld(); world.updateMatrixWorld();
  for (const f of fams) { makeLabel(f); placeLabel(f); f.room = roomOf(f); }
  rimFilled = true;
  for (let k = 0; k < SHOWN; k++) for (const f of fams) {
    if (k >= f.ids.length || k >= f.room) continue;
    await iconFor(f, f.ids[(f.turn + k) % f.ids.length], k);
    await new Promise((r) => setTimeout(r, 0));
  }
  return true;
}
layRim = layFamilies;
function focus(x, z) { Fgoal[0] = x; Fgoal[1] = z; }

// A part of a family comes away as a solid part, at the place where it lay.
function spawn(ic) {
  const kind = ic.kind, p = { uid: 'p' + nextUid++, id: kind.id, desc: kind.desc, kind, code: ic.code, color: ic.color, rot: IDENTITY, grid: gridFor(kind, IDENTITY), t: [0, 0, 0] };
  p.mesh = makeMesh(kind, p.color); p.mesh.userData.part = p; world.add(p.mesh);
  const g = p.grid, ti = 2 * Math.round((ic.pos[0] / H - (g.lo[0] + g.hi[0]) / 2) / 2), tk = 2 * Math.round((ic.pos[1] / H - (g.lo[2] + g.hi[2]) / 2) / 2);
  p.t = [ti, dropGroup(solo(p), ti, tk, only(p)), tk];
  parts.push(p); place(p);
  return p;
}
function bring(p) { // to a bare place in the centre
  const at = freeSpot(p.grid, F[0], F[1], Math.random, 70);
  p.t = [at[0], dropGroup(solo(p), at[0], at[2], only(p)), at[2]];
  balance(p); settle();
  const s = seatOf(p); say.innerHTML = marksText(p);
  changed('add', p, { state: s.state });
}
function remove(p) { world.remove(p.mesh); parts.splice(parts.indexOf(p), 1); changed('remove', p); }
function putAway(p) { // a single part let go on the rim, inside its own family, goes back into the pile
  const f = fams.find((g) => g.key === FAM?.family[p.id]);
  if (!f) return false;
  const c = centreOf(p), r = Math.hypot(c[0], c[1]);
  let da = Math.atan2(c[1], c[0]) - f.angle; da = Math.atan2(Math.sin(da), Math.cos(da));
  if (r < RF + 40 * K || Math.abs(da) > f.width / 2 + 0.08) return false;
  remove(p);
  say.innerHTML = `<b>${p.id}</b> ${p.desc} · put back with its family, <b>${f.name}</b>`;
  return true;
}

// ---------- marks: the measured holds of a part, drawn on the part ----------
// S: a plate holds here, on this part.  T: this part holds here, on a stud.  P: a pin holds here.
// A firm hold is drawn full; a loose one is drawn faint.
const MARK = { S: ['#1f6f54', 'dot'], T: ['#1c4f9c', 'ring'], P: ['#a8421f', 'square'] };
const markTex = {};
function markTexture(kind) {
  if (markTex[kind]) return markTex[kind];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), [col, shape] = MARK[kind];
  x.fillStyle = '#fffdf6'; x.strokeStyle = col; x.lineWidth = 9;
  if (shape === 'square') { x.fillRect(10, 10, 44, 44); x.fillStyle = col; x.fillRect(19, 19, 26, 26); }
  else { x.beginPath(); x.arc(32, 32, 26, 0, 7); x.fill(); x.fillStyle = col; x.beginPath(); x.arc(32, 32, shape === 'dot' ? 16 : 19, 0, 7); if (shape === 'dot') x.fill(); else x.stroke(); }
  return (markTex[kind] = new THREE.CanvasTexture(c));
}
// Served from the repository, the field knows the family of every measured part, and reads the marks of a part when
// the part is first touched. The marks lie in one file for each first two characters of the part number.
const markFiles = new Map();
function needMarks(id) {
  if (PACK || !FAM || FAM.marks[id] || !FAM.family[id]) return null;
  const k = id.slice(0, 2);
  if (!markFiles.has(k)) markFiles.set(k, fetch(new URL(`./marks/${k}.json`, import.meta.url)).then((r) => (r.ok ? r.json() : {})).then((j) => { Object.assign(FAM.marks, j); }).catch(() => {}));
  return markFiles.get(k);
}
function showMarks(p, keep = null) { // the marks of p; the marks of `keep` stay, all others go
  const wait = needMarks(p.id);
  if (wait && !p.asked) { p.asked = true; const plain = `<b>${p.id}</b> ${p.desc}`; wait.then(() => { if (!FAM.marks[p.id]) return; showMarks(p, keep); if (say.innerHTML === plain) say.innerHTML = marksText(p); }); }
  const m = p.kind.tilt ? null : FAM?.marks[p.id]; // the marks were measured on the part as the library holds it
  for (let i = fading.length - 1; i >= 0; i--) if (fading[i].mark && fading[i].owner !== keep) { fading[i].obj.parent?.remove(fading[i].obj); fading.splice(i, 1); }
  if (!m) return;
  // each mark is a small flat sign on the face where the hold is: on top of the stud for a plate, at the mouth for a stud or a pin.
  // It is on the part, so a mark on the underside is seen when the part is tipped over.
  for (const k of ['S', 'T', 'P']) for (const firm of [1, 0]) {
    const pos = [], uv = [], half = firm ? 4.6 : 2.8;
    for (const v of m[k]) {
      if (v[3] !== firm) continue;
      const d = DIRV[v[4]], out = k === 'S' ? 4.6 : 0.7, c = [v[0] - out * d[0], v[1] - out * d[1], v[2] - out * d[2]];
      const a = d[1] ? [1, 0, 0] : [0, 1, 0], b = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]];
      const q = (su, sv) => [c[0] + half * (su * a[0] + sv * b[0]), c[1] + half * (su * a[1] + sv * b[1]), c[2] + half * (su * a[2] + sv * b[2])];
      pos.push(...q(-1, -1), ...q(1, -1), ...q(1, 1), ...q(-1, -1), ...q(1, 1), ...q(-1, 1)); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
    }
    if (!pos.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const signs = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: markTexture(k), transparent: true, opacity: 1, alphaTest: 0.05, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    signs.renderOrder = 7; p.mesh.add(signs);
    fading.push({ obj: signs, owner: p, born: performance.now(), life: 7000, mark: true, gain: firm ? 3 : 1.2 });
  }
}
function marksText(p) {
  const m = FAM?.marks[p.id];
  if (!m) return `<b>${p.id}</b> ${p.desc}`;
  const n = (k, firm) => m[k].filter((v) => v[3] === firm).length, places = (c) => `${c} place${c === 1 ? '' : 's'}`;
  const bits = [];
  if (n('S', 1)) bits.push(`<i style="color:${MARK.S[0]}">●</i> a plate holds on it in ${places(n('S', 1))}`);
  if (n('T', 1)) bits.push(`<i style="color:${MARK.T[0]}">○</i> it holds on a stud in ${places(n('T', 1))}`);
  if (n('P', 1)) bits.push(`<i style="color:${MARK.P[0]}">■</i> a pin holds in it in ${places(n('P', 1))}`);
  const loose = n('S', 0) + n('T', 0) + n('P', 0);
  return `<b>${p.id}</b> ${p.desc} · ${bits.length ? bits.join(' · ') : 'no firm hold was measured'}${loose ? ` · ${loose} loose` : ''}`;
}

// ---------- the hand ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

// ---------- sand: a second material under the same rules ----------
// The bed is a part in `parts`. Its solid is made from the sand's columns (sand.mjs), so every rule above works on it
// unchanged. Until it is fired it stays where it is, and tools change it. When it is fired it is a part like any other.
let bed = null, bedRev = 0;
const softBed = (p) => !!(p && p.kind.sand && !p.kind.sand.fired);
function makeBed(x, z) {
  const side = SMALL ? 70 : 120, sand = makeSand({ cells: 2 * (side + 20), bed: side, height: 10 });
  settleSand(sand);
  const kind = { id: 'sand', desc: 'Sand', sand, grids: new Map(), geometry: new THREE.BufferGeometry(), solid: null, get base() { return (this.solid ||= toSolid(this.sand)); } };
  const mesh = new THREE.Group();
  mesh.add(new THREE.Mesh(kind.geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, flatShading: true })));
  mesh.matrixAutoUpdate = false;
  bed = { uid: 'p' + nextUid++, id: 'sand', desc: 'Sand', kind, color: 0xdcc79a, rot: IDENTITY, grid: gridFor(kind, IDENTITY), t: [2 * Math.round(x), 0, 2 * Math.round(z)], mesh };
  mesh.userData.part = bed; world.add(mesh); parts.push(bed);
  drawBed(); place(bed);
}
function bedSpot(x, z, anywhere) { // a bare place in the centre for the sand, as near (x, z) as there is one
  for (let k = 0; k < (anywhere ? 30000 : 9000); k++) { // out to 570 LDU: past a large world
    const a = k * 2.4, d = 6 * Math.sqrt(k), t = [2 * Math.round((x + Math.cos(a) * d) / H / 2), 0, 2 * Math.round((z + Math.sin(a) * d) / H / 2)];
    if (Math.max(...[bed.grid.lo, bed.grid.hi].flatMap((c) => [bed.grid.lo, bed.grid.hi].map((e) => Math.hypot((c[0] + t[0]) * H, (e[2] + t[2]) * H)))) > RF - 8 && !anywhere) continue;
    if (!parts.some((o) => o !== bed && xzNear(bed.grid, t, o.grid, o.t, 10))) return t;
  }
  return null;
}
function drawBed() {
  const k = bed.kind, m = (k.draw = meshOf(k.sand, k.draw)), g = k.geometry;
  if (!g.getAttribute('position')) { g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(m.col, 3)); }
  g.getAttribute('position').needsUpdate = true; g.getAttribute('color').needsUpdate = true;
  g.setIndex(new THREE.BufferAttribute(m.idx, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
}
function solidBed() { const k = bed.kind; k.solid = null; k.grids.clear(); bed.grid = gridFor(k, bed.rot); place(bed); }
function ceilBed(skip = new Set()) { // how high the sand may stand: up to the underside of each part over it
  const s = bed.kind.sand, lim = new Float32Array(s.W * s.W).fill(1e9);
  for (const q of parts) if (q !== bed && !skip.has(q.uid) && xzNear(q.grid, q.t, bed.grid, bed.t, 0)) limitUnder(s, q.grid, [q.t[0] - bed.t[0], q.t[1] - bed.t[1], q.t[2] - bed.t[2]], lim);
  return (s.ceil = lim);
}
function stirBed(skip, touched = false) { if (!softBed(bed)) return; bedRev++; ceilBed(skip); const s = bed.kind.sand; s.active = true; s.touched ||= touched; s.flow = 0; }
function sandStep() { // loose sand slumps a little each frame; when it is still, the solid is made again
  const s = bed.kind.sand;
  const moved = relax(s, 24); s.flow += moved;
  if (moved > 0.02) { drawBed(); return; }
  s.active = false;
  if (s.touched || s.flow > 0.5) { drawBed(); solidBed(); settle(); dirty = true; }
  s.touched = false;
}
const onBed = (p) => softBed(bed) && p !== bed && contact(bed.grid, p.grid, [p.t[0] - bed.t[0], p.t[1] - bed.t[1], p.t[2] - bed.t[2]]) > 0;
const bedCell = (at) => [(at.x - bed.t[0] * H) / H + bed.kind.sand.W / 2, (at.z - bed.t[2] * H) / H + bed.kind.sand.W / 2];
function sandText() {
  const s = bed.kind.sand; let n = 0, held = 0;
  for (let p = 0; p < s.h.length; p++) if (s.h[p] > 0.05) { n++; if (s.k[p] >= HOLDS) held++; }
  const share = n ? Math.round(100 * held / n) : 0;
  return `<b>Sand</b> · ${Math.round(volume(s)).toLocaleString('en')} LDU³ · ${s.fired ? 'fired: it is rigid, a part like any other' : share > 90 ? 'packed: it holds a wall' : share < 10 ? 'loose: it holds no wall, and a print in it slumps' : `${share}% packed`}`;
}

// ---------- tools: things that act on things ----------
// A tool is a real part of the library that lies on the rim. Drag it onto a thing and let go: it acts, and goes back.
const TOOLS = {
  '55295': ['hammer', 0x3d4046, 'On sand it packs the sand. On a part that lies on sand it drives the part in. On a build it shakes off what is not held.'],
  '3837': ['shovel', 0x6c6e68, 'It digs a scoop of sand and puts the same sand down beside the hole.'],
  '6936': ['water', 0x36aebf, 'It wets the sand. Wet sand holds a wall.'],
  '6126a': ['fire', 0xfe8a18, 'It fires the sand. Fired sand is rigid: a part like any other.'],
  '55296': ['solvent', 0xa0a5a9, 'It welds the parts of a build into one body.'],
  '96874': ['wedge', 0x237841, 'It parts a part from the parts that hold it.'],
  '30152a': ['lens', 0x1b2a34, 'It shows through a part, with all the marks of its measured holds.'],
  '30089b': ['camera', 0x1b2a34, 'It takes a build as LDraw text, for the other builders. On the water it takes everything.'],
};
if (fams.length || !FAM) { NX.fam = { key: 'next', name: 'comes next', sub: `by ${NEXT.sets} real sets`, next: true, count: 0, ids: likelyNext(Math.max(SHOWN, 24)).list.map((v) => v.id), turn: 0, angle: 0, width: 0.8, icons: new Map(), label: null }; fams.push(NX.fam); }
if (CAST.length && (fams.length || !FAM)) fams.push({ key: 'cast', name: 'people and vehicles', sub: 'whole, to stand in the world', world: true, cast: true, count: CAST.length, ids: CAST.map((w) => 'world:' + w.key), turn: 0, angle: 0, width: 0.8, icons: new Map(), label: null });
if (WORLDS.length > 1 && (fams.length || !FAM)) fams.push({ key: 'worlds', name: 'worlds', sub: 'whole builds, each as you left it', world: true, count: WORLDS.length, ids: WORLDS.map((w) => 'world:' + w.key), turn: 0, angle: 0, width: 0.8, icons: new Map(), label: null });
if (fams.length || !FAM) {
  const ids = TOOL_PARTS.split(',').filter((id) => !PACK || PACK.files.has(id + '.dat'));
  if (ids.length) fams.push({ key: 'tools', name: 'tools', tool: true, count: ids.length, ids, turn: 0, angle: 0, width: 0.8, icons: new Map(), label: null });
}
// The field as LDraw text: one line per part, in the library's own units and axes. Sand is not a library part; it is noted.
const LDRAW_COLOUR = Object.fromEntries(CODES.map((c) => [COLOURS[c][0], c]));
function matOf(q) { const R = ROTATIONS[q.rot].m.flat(), t = q.kind.tilt; if (!t) return R; const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(Math.round((R[3 * i] * t[j] + R[3 * i + 1] * t[3 + j] + R[3 * i + 2] * t[6 + j]) * 1e5) / 1e5); return o; }
function ldrawText(set = parts.filter((q) => !q.kind.sand)) {
  const lines = ['0 Lego Morph field', '0 Name: legomorph.ldr', '0 Author: Lego Morph field (solid contact v0)', `0 // ${set.length} parts. Places are in LDU, y down. Each part sits where the contact rules left it.`];
  if (bed) lines.push(`0 // a sand bed (${bed.kind.sand.fired ? 'fired' : 'not fired'}) lies at ${bed.t[0] * H} 0 ${bed.t[2] * H}; it is not a library part and is not written`);
  let press = null;
  for (const q of [...set].sort((a, b) => (a.weld ? 1 : 0) - (b.weld ? 1 : 0) || String(a.weld ?? '').localeCompare(String(b.weld ?? '')))) { // loose parts first, then each pressed body
    if ((q.weld ?? null) !== press) { press = q.weld ?? null; lines.push(press ? `0 !PRESSED ${press}` : '0 !PRESSED'); }
    lines.push(`1 ${q.code ?? LDRAW_COLOUR[q.color] ?? 7} ${q.t[0] * H} ${q.t[1] * H} ${q.t[2] * H} ${matOf(q).join(' ')} ${q.id}.dat`);
  }
  return lines.join('\n') + '\n';
}
// ---------- LDraw text in ----------
// The other builders write a build as LDraw text. The field reads it: each line of type 1 is one part. A part goes
// where the text puts it only if it shares no volume with a part already read; if it would, it lies beside the build.
// A part that is turned off the lattice, or mirrored, is left out and counted. Sub-models of an MPD file are followed.
const scenery = new THREE.Group(); world.add(scenery); // the parts of the world in the centre that are too large to make solid: drawn only
const mul9 = (A, B) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[3 * i] * B[j] + A[3 * i + 1] * B[3 + j] + A[3 * i + 2] * B[6 + j]); return o; };
const mulT = (A, B) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(A[3 * i] * B[3 * j] + A[3 * i + 1] * B[3 * j + 1] + A[3 * i + 2] * B[3 * j + 2]); return o; }; // A times the transpose of B
const mulV = (A, v) => [A[0] * v[0] + A[1] * v[1] + A[2] * v[2], A[3] * v[0] + A[4] * v[1] + A[5] * v[2], A[6] * v[0] + A[7] * v[1] + A[8] * v[2]];
async function loadLDraw(text, name = 'LDraw text', opt = {}) {
  let rows = flatLDraw(String(text)); const ok = [], unknown = new Set(), tooBig = new Set(), big = []; let skew = 0, drawn = 0;
  // A line that names a drawing primitive is not a part: a rope or a hose is drawn in the text as hundreds of small cylinders. They are left out and counted.
  if (!PACK) { const lib = new Set((await api.library()).map((v) => v[0])); const n = rows.length; rows = rows.filter((r) => lib.has(r.file.replace(/^parts\//, '').replace(/\.dat$/, ''))); drawn = n - rows.length; }
  const clock = { t0: performance.now() };
  // While each design is made solid, the parts already read are drawn where the text puts them, so the build is
  // seen to arrive. They are only drawn: no rule acts on a part until all of them are solid.
  const ghost = new THREE.Group(); ghost.visible = !!opt.show; world.add(ghost);
  { const xs = rows.map((r) => (opt.half ? -r.t[0] : r.t[0])), zs = rows.map((r) => (opt.half ? -r.t[2] : r.t[2]));
    if (rows.length) ghost.position.set(F[0] - (Math.min(...xs) + Math.max(...xs)) / 2, 0, F[1] - (Math.min(...zs) + Math.max(...zs)) / 2);
    // the ring holds the world's width; for a tall world (a ship under sail) it grows too, so that the camera stands back far enough to see the top
    if (rows.length && opt.fit) { const ys = rows.map((r) => r.t[1]); setRadius(Math.max(0.45 * Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) + 70, 0.75 * (Math.max(...ys) - Math.min(...ys)))); } }
  // A build is read in its own frame. If most of its parts share one turn off the square (a ship that lies at an
  // angle in its scene), the whole text is turned back by that turn, so that those parts are square again.
  let frame = null;
  { const votes = new Map();
    for (const r of rows) { let best = null, bt = -9; for (const R of ROTATIONS) { const q = mulT(r.m, R.m.flat()), tr = q[0] + q[4] + q[8]; if (tr > bt) { bt = tr; best = q; } } const key = best.map((v) => Math.round(v * 50) / 50).join(); const v = votes.get(key); if (v) v.n++; else votes.set(key, { n: 1, q: best }); }
    const top = [...votes.values()].sort((a, b) => b.n - a.n)[0], square = votes.get('1,0,0,0,1,0,0,0,1')?.n ?? 0;
    if (top && top.n > square && top.n > rows.length * 0.4) { frame = top.q; const Q = [frame[0], frame[3], frame[6], frame[1], frame[4], frame[7], frame[2], frame[5], frame[8]]; for (const r of rows) { r.t = mulV(Q, r.t); r.m = mul9(Q, r.m); } } }
  let lowSoFar = -Infinity;
  for (const r of rows) {
    if (opt.half) { r.t = [-r.t[0], r.t[1], -r.t[2]]; r.m = [-r.m[0], -r.m[1], -r.m[2], r.m[3], r.m[4], r.m[5], -r.m[6], -r.m[7], -r.m[8]]; } // the build is turned half round, to face the camera
    const m = r.m.map(Math.round); let rot = r.m.every((v, i) => Math.abs(v - m[i]) < 0.02) ? ROT_INDEX.get(m.join()) : undefined;
    const id = r.file.replace(/^parts\//, '').replace(/\.dat$/, '');
    if (rot === undefined) skew++;
    if (!kinds.has(id) || (rot === undefined && skew % 8 === 0)) { say.textContent = `${name} · making each part solid from its file · ${kinds.size} solids so far…`; await new Promise((f) => setTimeout(f, 0)); }
    const kind = rot === undefined ? await tiltKindOf(id, r.m) : await kindOf(id);
    if (kind?.tooBig) { tooBig.add(id); big.push({ kind, t: r.t.slice(), m: r.m.slice(), color: COLOURS[r.colour]?.[0] ?? 0x9ba19d, code: r.colour }); continue; }
    if (!kind) { unknown.add(id); continue; }
    if (rot === undefined) rot = IDENTITY;
    const row = { press: opt.weld ? 'all' : r.press, kind, rot, grid: gridFor(kind, rot), t: r.t.map((v) => Math.round(v / H)), code: COLOURS[r.colour] ? r.colour : undefined, color: COLOURS[r.colour]?.[0] ?? COLORS[(parseInt(id, 10) || id.length) % COLORS.length] };
    ok.push(row);
    row.mesh = makeMesh(kind, row.color, alphaOf(row.code));
    { const m = ROTATIONS[rot].m; row.mesh.matrix.set(m[0][0], m[0][1], m[0][2], row.t[0] * H, m[1][0], m[1][1], m[1][2], row.t[1] * H, m[2][0], m[2][1], m[2][2], row.t[2] * H, 0, 0, 0, 1); row.mesh.matrixWorldNeedsUpdate = true; }
    ghost.add(row.mesh);
    const low1 = (row.t[1] + row.grid.hi[1]) * H; if (low1 > lowSoFar) { lowSoFar = low1; ghost.position.y = -lowSoFar; }
  }
  clock.solids = performance.now();
  if (!rows.length) { world.remove(ghost); return { ok: false, reason: 'No LDraw part lines were found in that text.' }; }
  if (!ok.length) { world.remove(ghost); say.innerHTML = `<b>${name}</b> · no part could be read · not in ${PACK ? 'this file' : 'the library'}: ${[...unknown].slice(0, 6).join(', ') || 'none'} · ${skew} turned off the square`; return { ok: false, placed: 0, beside: 0, skew, unknown: [...unknown] }; }
  // the build keeps its own shape: it is moved as one body so that its lowest part stands on the table, at a bare place near the centre
  const low = Math.max(...ok.map((r) => r.t[1] + r.grid.hi[1]));
  // the middle of the build is the middle of all of its parts, the large ones that are only drawn too (a baseplate)
  const ext = { 0: [Infinity, -Infinity], 2: [Infinity, -Infinity] };
  for (const r of ok) for (const a of [0, 2]) { ext[a][0] = Math.min(ext[a][0], r.t[a] + r.grid.lo[a]); ext[a][1] = Math.max(ext[a][1], r.t[a] + r.grid.hi[a]); }
  for (const b of big) for (const x of [b.kind.lo[0], b.kind.hi[0]]) for (const y of [b.kind.lo[1], b.kind.hi[1]]) for (const z of [b.kind.lo[2], b.kind.hi[2]]) for (const a of [0, 2]) {
    const v = (b.t[a] + b.m[a * 3] * x + b.m[a * 3 + 1] * y + b.m[a * 3 + 2] * z) / H; ext[a][0] = Math.min(ext[a][0], v); ext[a][1] = Math.max(ext[a][1], v); }
  const mid = (a) => 2 * Math.round((ext[a][0] + ext[a][1]) / 4), cx = mid(0), cz = mid(2);
  for (const r of ok) { r.t[0] -= cx; r.t[1] -= low; r.t[2] -= cz; }
  const span = (x, z) => ok.some((r) => parts.some((o) => xzNear(r.grid, [r.t[0] + x, 0, r.t[2] + z], o.grid, o.t, 4)));
  let at = null;
  for (let k = 0; k < 9600 && !at; k++) { const a = k * 2.4, d = 6 * Math.sqrt(k), // out to 590 LDU: past the edge of a large world
    x = 2 * Math.round(((opt.near ?? F)[0] + Math.cos(a) * d) / H / 2), z = 2 * Math.round(((opt.near ?? F)[1] + Math.sin(a) * d) / H / 2); if (!span(x, z)) at = [x, z]; }
  at ??= [2 * Math.round(F[0] / H / 2), 2 * Math.round(F[1] / H / 2)];
  ghost.position.set((at[0] - cx) * H, -low * H, (at[1] - cz) * H); // now every part is solid, the drawn build is at its true place
  // A part too large to make solid here is drawn where the text puts it. It is scenery: nothing rests on it and the hand passes through it.
  for (const b of big) { const mesh = makeMesh(b.kind, b.color, alphaOf(b.code)), m = b.m, x = b.t[0] + (at[0] - cx) * H, y = b.t[1] - low * H, z = b.t[2] + (at[1] - cz) * H;
    mesh.matrix.set(m[0], m[1], m[2], x, m[3], m[4], m[5], y, m[6], m[7], m[8], z, 0, 0, 0, 1); mesh.matrixWorldNeedsUpdate = true; mesh.children[0].material.transparent = true; mesh.children[0].material.opacity = Math.min(mesh.children[0].material.opacity, 0.82); scenery.add(mesh); }
  await new Promise((f) => setTimeout(f, 0));
  // Which parts would share volume with another part of the same text. A part with fewer such neighbours is put down
  // first, so the fewest parts have to give way.
  // The parts that give way are chosen one at a time: the part that clears the most clashes and has the fewest parts
  // resting on it goes first, until no two parts share volume. So a tree gives way before the plate a tower stands on.
  // Pressed bodies. A person comes pressed together: the arm is in the torso, the leg is on the pin of the hips, the
  // hand is round the sword. The part files say so: these parts share volume, or hold each other from the side, in
  // ways that a hand on the table cannot make. So the parts of the library's own classes "Minifig" and "Animal" that
  // touch each other in the text are read as one body: a person or an animal, with what it wears, carries or rides.
  // A body that the text names as pressed (a line of the field's own) stays one body.
  const FIG = (r) => !r.press && /^(Minifig|Animal)\b/.test(r.kind.desc ?? '');
  for (const r of ok) { r.clash = new Set(); r.adj = null; }
  for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) {
    const a = ok[i], b = ok[j];
    if (a.press && a.press === b.press) continue; // one pressed body: its inside is not asked
    const figs = !opt.loose && FIG(a) && FIG(b), g = figs ? 2 : 0;
    if (!xzNear(a.grid, a.t, b.grid, b.t, g) || a.t[1] + a.grid.lo[1] > b.t[1] + b.grid.hi[1] + g || b.t[1] + b.grid.lo[1] > a.t[1] + a.grid.hi[1] + g) continue;
    const rel = [b.t[0] - a.t[0], b.t[1] - a.t[1], b.t[2] - a.t[2]], hit = collides(a.grid, b.grid, rel);
    if (hit) { a.clash.add(b); b.clash.add(a); }
    if (figs && (hit || contact(a.grid, b.grid, rel) > 0)) { (a.adj ??= new Set()).add(b); (b.adj ??= new Set()).add(a); }
  }
  const press = new Map(); // name in the text -> the body's name in the field
  for (const r of ok) if (r.press) { if (!press.has(r.press)) press.set(r.press, 'w' + nextUid++); r.weld = press.get(r.press); }
  for (const r of ok) { if (!r.adj || r.weld) continue; const comp = [r], stack = [r], w = 'w' + nextUid++; r.weld = w;
    while (stack.length) { const x = stack.pop(); for (const y of x.adj) if (!y.weld) { y.weld = w; comp.push(y); stack.push(y); } } }
  for (const a of ok) if (a.weld) for (const b of [...a.clash]) if (b.weld === a.weld) { a.clash.delete(b); b.clash.delete(a); }
  const bodies = new Map(); for (const r of ok) if (r.weld) (bodies.get(r.weld) ?? bodies.set(r.weld, []).get(r.weld)).push(r);
  const mid1 = (r) => r.t[1] + (r.grid.lo[1] + r.grid.hi[1]) / 2;
  // a pressed body that would pass through a part outside it gives way first, as one body: a rider gives way to the horse
  const pressClash = []; for (const rows of bodies.values()) for (const r of rows) for (const b of r.clash) pressClash.push([r.kind.id + ' ' + r.kind.desc, b.kind.id + ' ' + b.kind.desc]);
  for (const rows of bodies.values()) if (rows.some((r) => r.clash.size)) for (const r of rows) { r.gives = true; for (const b of r.clash) b.clash.delete(r); r.clash.clear(); }
  for (const a of ok) if (a.clash.size) { a.load = 0; for (const b of ok) if (b !== a && !a.clash.has(b) && mid1(b) < mid1(a) && xzNear(a.grid, a.t, b.grid, b.t, 2) && contact(a.grid, b.grid, [b.t[0] - a.t[0], b.t[1] - a.t[1], b.t[2] - a.t[2]]) > 0) a.load++; }
  for (;;) {
    let worst = null, score = 0;
    for (const a of ok) if (!a.gives && a.clash.size) { const v = a.clash.size / (1 + a.load); if (v > score) { score = v; worst = a; } }
    if (!worst) break;
    worst.gives = true; for (const b of worst.clash) b.clash.delete(worst); worst.clash.clear();
  }
  clock.clash = performance.now();
  bulk = true; let placed = 0, beside = 0, moved = 0; const made = [], later = [];
  const make = (r) => { const p = { uid: 'p' + nextUid++, id: r.kind.id, desc: r.kind.desc, kind: r.kind, code: r.code, color: r.color, rot: r.rot, grid: r.grid, t: [r.t[0] + at[0], r.t[1], r.t[2] + at[1]] }; if (r.weld) p.weld = r.weld; p.mesh = r.mesh; p.mesh.userData.part = p; world.add(p.mesh); return p; };
  for (const r of ok.sort((a, b) => (a.gives ? 1 : 0) - (b.gives ? 1 : 0) || (b.t[1] + b.grid.hi[1]) - (a.t[1] + a.grid.hi[1]))) { // from the table upward; the parts that give way come last
    if (r.weld && !r.gives && !r.asked) { // a pressed body never comes apart: if one of its parts would share volume with a part that is there, all of it gives way
      const rows = bodies.get(r.weld), none = new Set(); for (const x of rows) x.asked = true;
      if (rows.some((x) => hitsAny([{ g: x.grid, d: [0, 0, 0] }], [x.t[0] + at[0], x.t[1], x.t[2] + at[1]], none))) for (const x of rows) x.gives = true; }
    if (r.weld && r.gives) { if (!r.sent) { const rows = bodies.get(r.weld); for (const x of rows) x.sent = true; later.push({ body: rows.map(make) }); } continue; }
    const p = make(r);
    if (hitsAny(solo(p), p.t, r.weld ? bodyS(p) : only(p))) { later.push(p); continue; }
    placed++; parts.push(p); made.push(p); place(p);
    if (made.length % 12 === 0) { say.textContent = `${name} · ${made.length} of ${ok.length} parts stand…`; await new Promise((f) => setTimeout(f, 0)); }
  }
  // A part that cannot stand where the text puts it goes to the nearest place at the same height where it shares no
  // volume and is held. If there is none within four studs, it lies beside the build.
  let pressedAside = 0, pressedRaised = 0;
  for (const p of later) {
    if (p.body) { // a pressed body: it goes as one to the nearest place that holds it, or it stands beside the build
      const body = p.body, lead = body.reduce((a, q) => (q.t[1] + q.grid.hi[1] > a.t[1] + a.grid.hi[1] ? q : a)), home = lead.t.slice(), sk = new Set(body.map((q) => q.uid));
      const mem = body.map((q) => ({ q, g: q.grid, d: [q.t[0] - lead.t[0], q.t[1] - lead.t[1], q.t[2] - lead.t[2]] })), cands = []; let seat = null;
      for (let dx = -8; dx <= 8; dx++) for (let dz = -8; dz <= 8; dz++) if (dx || dz) cands.push([dx * dx + dz * dz, home[0] + dx * 20, home[2] + dz * 20]);
      const t0 = performance.now();
      // first straight up: a person whose legs would pass through its seat sits on top of the seat
      for (let up = 1; up <= 60 && !seat; up++) { const t = [home[0], home[1] - up, home[2]]; if (!hitsAny(mem, t, sk)) seat = t; }
      if (seat) pressedRaised++;
      else for (const c of cands.sort((a, b) => a[0] - b[0])) { if (performance.now() - t0 > 1500) break; const t = [c[1], home[1], c[2]]; if (hitsAny(mem, t, sk)) continue; if ((blockedMask(mem, t, sk) & LATERAL) === LATERAL) { seat = t; break; } }
      if (seat) moved += body.length;
      else { // a bare place beside the build, found the way the build's own place was found
        const bare = (x, z) => !mem.some((m) => parts.some((o) => xzNear(m.g, [x + m.d[0], 0, z + m.d[2]], o.grid, o.t, 4)));
        for (let k = 1; k < 1500 && !seat; k++) { const a = k * 2.4, d = 14 * Math.sqrt(k), x = home[0] + 2 * Math.round(Math.cos(a) * d), z = home[2] + 2 * Math.round(Math.sin(a) * d); if (bare(x, z)) seat = [x, dropGroup(mem, x, z, sk), z]; }
        seat ??= [home[0], dropGroup(mem, home[0], home[2], sk), home[2]]; beside += body.length; pressedAside++;
      }
      for (const m of mem) { m.q.t = [seat[0] + m.d[0], seat[1] + m.d[1], seat[2] + m.d[2]]; m.q.gaveWay = true; parts.push(m.q); made.push(m.q); place(m.q); }
      await new Promise((f) => setTimeout(f, 0)); continue;
    }
    const home = p.t.slice(), cands = []; let seat = null, rest = null;
    for (let dx = -8; dx <= 8; dx++) for (let dz = -8; dz <= 8; dz++) if (dx || dz) cands.push([dx * dx + dz * dz, home[0] + dx * 20, home[2] + dz * 20]);
    const t0 = performance.now();
    for (const c of cands.sort((a, b) => a[0] - b[0])) {
      if (performance.now() - t0 > 2500) break;
      const t = [c[1], home[1], c[2]];
      if (hitsAny(solo(p), t, only(p))) continue;
      const mask = blockedMask(solo(p), t, only(p));
      if ((mask & LATERAL) === LATERAL) { seat = t; break; }
      if ((mask & 4) && !rest) rest = t;
    }
    if (seat) { p.t = seat; moved++; }
    else { const c = freeSpot(p.grid, home[0] * H, home[2] * H, Math.random, 70); p.t = [c[0], dropGroup(solo(p), c[0], c[2], only(p)), c[2]]; beside++; }
    p.gaveWay = true; parts.push(p); made.push(p); place(p);
    await new Promise((f) => setTimeout(f, 0));
  }
  clock.stand = performance.now();
  world.remove(ghost);
  settle(); bulk = false; regroup(); dirty = true;
  clock.settle = performance.now();
  const held = made.filter((q) => seatOf(q).held).length;
  clock.held = performance.now();
  api.timing = { solidsMs: Math.round(clock.solids - clock.t0), clashMs: Math.round(clock.clash - clock.solids), standMs: Math.round(clock.stand - clock.clash), settleMs: Math.round(clock.settle - clock.stand), heldMs: Math.round(clock.held - clock.settle) };
  changed('load', made[0], { name, placed, moved, beside, skew, unknown: [...unknown], tooBig: [...tooBig] });
  say.innerHTML = `<b>${name}</b> · ${placed === 1 ? '1 part stands where the text puts it' : `${placed} parts stand where the text puts them`} · ${held} of ${made.length} held`
    + (moved ? ` · ${moved} would share volume with another part, and ${moved === 1 ? 'stands' : 'stand'} at the nearest place that holds` : '')
    + (beside ? ` · ${beside} would share volume with another part, and ${beside === 1 ? 'lies' : 'lie'} beside` : '')
    + (skew ? ` · ${skew} turned off the square, each made solid as it is turned` : '')
    + (bodies.size && !opt.weld ? ` · ${bodies.size} pressed ${bodies.size === 1 ? 'body' : 'bodies'} (a person: the part files put an arm inside its torso)` : '')
    + (drawn ? ` · ${drawn} lines draw a rope or a hose from small cylinders: not parts, left out` : '')
    + (big.length ? ` · ${big.length} large part${big.length === 1 ? ' is' : 's are'} drawn but not solid (${[...tooBig].slice(0, 4).join(', ')}${tooBig.size > 4 ? '…' : ''})` : '')
    + (unknown.size ? ` · not in ${PACK ? 'this file' : 'the library'}: ${[...unknown].slice(0, 6).join(', ')}${unknown.size > 6 ? '…' : ''}` : '');
  return { ok: true, placed, moved, beside, held, skew, pressed: bodies.size, pressedParts: [...bodies.values()].reduce((a, v) => a + v.length, 0), pressedAside, pressedRaised, pressClash: pressClash.slice(0, 40), unknown: [...unknown], tooBig: [...tooBig], scenery: big.length, ownFrame: !!frame, notParts: drawn, uids: made.map((q) => q.uid), gaveWay: made.filter((q) => q.gaveWay).map((q) => ({ uid: q.uid, part: q.id, desc: q.desc })) };
}
// a file let go on the field, or text put in with the keyboard's paste, is read as a build
addEventListener('dragover', (ev) => ev.preventDefault());
addEventListener('drop', async (ev) => { ev.preventDefault(); for (const file of ev.dataTransfer?.files ?? []) await loadLDraw(await file.text(), file.name); });
addEventListener('paste', (ev) => { const t = ev.clipboardData?.getData('text') ?? ''; if (/^\s*1\s+\d+(\s+-?[\d.eE+-]+){12}\s+\S+/m.test(t)) { ev.preventDefault(); loadLDraw(t, 'pasted LDraw text'); } });

let tool = null; // {ic, key, over, at, down}
function rayAt(ev) { // what the pointer is on: a solid part, or the table
  ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(parts.map((p) => p.mesh.children[0]), false)[0];
  if (hit) { const o = hit.object.parent.userData.part; return { part: o, at: tableOf(o, world.worldToLocal(hit.point.clone())) }; }
  const v = new THREE.Vector3();
  if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v)) return null;
  world.worldToLocal(v); const [x, z] = unfovea(v.x, v.z);
  return { part: null, at: new THREE.Vector3(x, 0, z) };
}
function moveTool(ev) {
  const r = rayAt(ev.pointerType === 'touch' ? { clientX: ev.clientX, clientY: ev.clientY - FINGER * Math.min(1, Math.hypot(ev.clientX - tool.down[0], ev.clientY - tool.down[1]) / 60) } : ev); if (!r) return;
  tool.over = r.part; tool.at = r.at;
  tool.ic.pos = [r.at.x, r.at.z]; tool.ic.goal = tool.ic.pos; tool.ic.y = r.at.y - 12; placeIcon(tool.ic);
  const name = TOOLS[tool.ic.id][0];
  say.innerHTML = `<b>${name}</b> over ${r.part ? `<b>${r.part.id}</b> ${r.part.desc}` : 'the water'}`;
}
function fallOff(q) { // a part that nothing holds comes off and lies beside
  const c = centreOf(q);
  q.rot = restRot(q.kind, Math.random); q.grid = gridFor(q.kind, q.rot);
  const at = freeSpot(q.grid, c[0], c[1], Math.random, 55);
  q.t = [at[0], dropGroup(solo(q), at[0], at[2], only(q)), at[2]];
}
function shake(from) { // from: a part, or null for everything in the centre. What no part grips, and lies on another part, falls off.
  const edges = grips(); let pile = parts.filter((q) => q !== bed || !softBed(bed));
  if (from) { // the pile: everything that touches, from this part outward
    const seen = new Set([from.uid]), stack = [from]; pile = [from];
    while (stack.length) { const x = stack.pop(); for (const q of parts) { if (seen.has(q.uid) || softBed(q) || !xzNear(x.grid, x.t, q.grid, q.t)) continue; if (contact(x.grid, q.grid, [q.t[0] - x.t[0], q.t[1] - x.t[1], q.t[2] - x.t[2]]) > 0) { seen.add(q.uid); pile.push(q); stack.push(q); } } }
  }
  let held = 0, fell = 0;
  for (const q of pile.slice().sort((a, b) => centreY(a) - centreY(b))) {
    if (q.kind.sand) continue;
    if (edges.get(q.uid).size || q.weld) { held++; continue; }
    if (q.t[1] >= floorRest(q.grid)) continue; // it lies on the table
    fallOff(q); fell++;
  }
  settle();
  return { held, fell };
}
function useTool(id, o, at) {
  const name = TOOLS[id][0], s = bed?.kind.sand, soft = softBed(o);
  const nothing = (why) => { say.innerHTML = `<b>${name}</b> · ${why}`; return { ok: false, reason: why }; };
  if (name === 'camera') { // the build under it, or everything, written as LDraw lines
    let set = parts.filter((q) => !q.kind.sand);
    if (o && !o.kind.sand) { const edges = grips(), seen = new Set([o.uid]), stack = [o.uid]; while (stack.length) for (const u of edges.get(stack.pop())) if (!seen.has(u)) { seen.add(u); stack.push(u); } set = set.filter((q) => seen.has(q.uid)); }
    const text = ldrawText(set);
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'legomorph.ldr'; a.click(); } catch { /* the text is still in the page */ }
    document.getElementById('legomorph-ldraw').textContent = text; navigator.clipboard?.writeText(text).catch(() => {});
    say.innerHTML = `<b>camera</b> · ${set.length} part${set.length === 1 ? '' : 's'} written as LDraw text (legomorph.ldr). Any LDraw builder can read it.`; return { ok: true, did: 'ldraw', parts: set.length, text };
  }
  if (!o && name === 'wedge') { // on the water it opens every build in layers, and closes them again
    splitGoal = splitGoal ? 0 : 1.15;
    say.innerHTML = splitGoal ? '<b>wedge</b> on the water · every build is drawn open in layers, so each level shows. No part has moved. The wedge on the water again closes them.' : '<b>wedge</b> on the water · the layers are closed';
    return { ok: true, did: 'layers', open: !!splitGoal };
  }
  if (!o) return nothing('it met only the water');
  if (name === 'hammer') {
    if (soft) { const [cx, cz] = bedCell(at), lost = pack(s, cx, cz, 30); stirBed(new Set(), true); say.innerHTML = `<b>hammer</b> on sand · packed here: it holds a wall now · ${Math.round(lost)} LDU³ of pore space closed`; changed('pack', bed); return { ok: true, did: 'pack', lost }; }
    if (onBed(o)) { // the part goes down into the sand; the sand it pushes out goes up around it
      const body = carryBody(o), skip = new Set([...body.map((q) => q.uid), bed.uid]), members = body.map((q) => ({ g: q.grid, d: [q.t[0] - o.t[0], q.t[1] - o.t[1], q.t[2] - o.t[2]] }));
      let down = 0; for (; down < 8; down++) { if (hitsAny(members, [o.t[0], o.t[1] + down + 1, o.t[2]], skip)) break; }
      for (const q of body) q.t = [q.t[0], q.t[1] + down, q.t[2]];
      const out = press(s, ceilBed()); stirBed(new Set(), true); for (const q of body) place(q);
      say.innerHTML = `<b>hammer</b> on <b>${o.id}</b> · driven ${down * H} LDU into the sand · ${Math.round(out).toLocaleString('en')} LDU³ of sand pushed up around it`;
      changed('press', o, { down: down * H, sandMoved: out }); return { ok: true, did: 'press', down: down * H, moved: out };
    }
    const r = shake(o); say.innerHTML = `<b>hammer</b> on <b>${o.id}</b> · shaken: ${r.held} held, ${r.fell} fell off`; changed('shake', o, r); return { ok: true, did: 'shake', ...r };
  }
  if (name === 'shovel') {
    if (!soft) return nothing(o.kind.sand ? 'fired sand does not dig' : 'it digs only sand');
    const [cx, cz] = bedCell(at), c = s.W / 2, far = Math.hypot(cx - c, cz - c) || 1, dir = far > 30 ? [(c - cx) / far, (c - cz) / far] : [1, 0];
    const v = dig(s, cx, cz, cx + dir[0] * 56, cz + dir[1] * 56, 24, 7); stirBed(new Set(), true);
    say.innerHTML = `<b>shovel</b> on sand · ${Math.round(v).toLocaleString('en')} LDU³ dug here and put down beside · none made, none lost`; changed('dig', bed); return { ok: true, did: 'dig', moved: v };
  }
  if (name === 'water') {
    if (!soft) return nothing(o.kind.sand ? 'fired sand takes no water' : 'water changes only sand');
    wet(s); drawBed(); bedRev++; say.innerHTML = '<b>water</b> on sand · wet sand holds a wall: a print in it keeps its shape'; changed('wet', bed); return { ok: true, did: 'wet' };
  }
  if (name === 'fire') {
    if (!o.kind.sand) return nothing('this plastic is made already; fire changes only sand');
    if (!soft) return nothing('it is fired already');
    s.fired = true; s.active = false; bedRev++; drawBed(); solidBed(); settle(); changed('fire', o);
    say.innerHTML = `<b>fire</b> on sand · fired: ${Math.round(volume(s)).toLocaleString('en')} LDU³ of rigid solid. It is a part now. Only the contact rules say what it holds.`; return { ok: true, did: 'fire' };
  }
  if (name === 'solvent') {
    if (soft) return nothing('loose sand does not weld');
    const edges = grips(), seen = new Set([o.uid]), stack = [o.uid];
    while (stack.length) for (const u of edges.get(stack.pop())) if (!seen.has(u)) { seen.add(u); stack.push(u); }
    if (seen.size < 2) return nothing('it holds nothing to weld to');
    const w = 'w' + nextUid++; for (const q of parts) if (seen.has(q.uid)) q.weld = w;
    say.innerHTML = `<b>solvent</b> on <b>${o.id}</b> · ${seen.size} parts welded into one body`; changed('weld', o, { parts: seen.size }); return { ok: true, did: 'weld', parts: seen.size };
  }
  if (name === 'wedge') {
    if (soft) return nothing('it parts parts, not sand');
    if (o.weld) return nothing('this build is welded: it is one body');
    const n = grips().get(o.uid).size;
    if (!n) return nothing('no part holds it');
    fallOff(o); settle(); place(o);
    say.innerHTML = `<b>wedge</b> on <b>${o.id}</b> · parted from ${n} part${n === 1 ? '' : 's'}`; changed('part', o, { from: n }); return { ok: true, did: 'part', from: n };
  }
  if (name === 'lens') {
    if (o.kind.sand) { say.innerHTML = sandText(); return { ok: true, did: 'look' }; }
    const m = o.mesh.children[0].material, was = [m.transparent, m.opacity]; m.transparent = true; m.opacity = 0.35; m.depthWrite = false;
    setTimeout(() => { m.transparent = was[0]; m.opacity = was[1]; m.depthWrite = true; }, 7000);
    showMarks(o); say.innerHTML = marksText(o); return { ok: true, did: 'look' };
  }
  return nothing('nothing happened');
}

// ---------- the studios' substrate ----------
// The Legomorph studios each keep a JSON record of their state in a script element, under one protocol. The field
// keeps the same record, so the studios' workbench and checks can read the field as one more studio.
studioSubstrate = () => {
  const el = document.getElementById('legomorph-agent-substrate'); if (!el) return;
  const off = camera.position.clone().sub(controls.target), s = bed?.kind.sand;
  const edges = grips();
  el.textContent = JSON.stringify({
    protocol: 'legomorph-substrate/v1', lineage: 'L9-field', units: 'LDU', up: '-y',
    law: api.law,
    turntable: { focus: [F[0], 0, F[1]], yawDeg: +(Math.atan2(off.x, off.z) * 180 / Math.PI).toFixed(1), pitchDeg: +(Math.asin(off.y / off.length()) * 180 / Math.PI).toFixed(1), dist: +off.length().toFixed(1), foveaRadius: RF },
    pieceCount: parts.length,
    pieces: parts.map((p) => p.kind.sand
      ? { id: p.uid, title: 'Sand', kind: 'granular-heightfield', material: 'sand', phase: s.fired ? 'fired' : 'granular', regime: s.fired ? 'rigid_fired' : 'granular_sand', zone: 'foveal-3d', pos: p.t.map((v) => v * H), volumeLDU3: +volume(s).toFixed(1) }
      : { id: p.uid, partId: p.id + '.dat', title: p.desc, kind: 'real-ldraw-part', material: 'ABS', phase: 'rigid', regime: 'rigid_abs', family: FAM?.family[p.id] ?? null, zone: 'foveal-3d', pos: p.t.map((v) => v * H), rot: ROTATIONS[p.rot].m.flat(), weld: p.weld ?? null, grippedBy: edges.get(p.uid)?.size ?? 0 }),
    rim: fams.map((f) => ({ family: f.key, name: f.name, measured: f.count, here: f.ids.length, shown: [...f.icons.keys()], zone: 'rim-pile' })),
    tools: (fams.find((f) => f.tool)?.ids ?? []).map((id) => ({ id: TOOLS[id][0], partId: id + '.dat', toolRole: TOOLS[id][2], zone: 'rim-pile' })),
    invariants: { zeroMenu: { select: document.querySelectorAll('select').length, input: document.querySelectorAll('input').length, button: document.querySelectorAll('button').length, dialog: document.querySelectorAll('dialog').length },
      sharedVolumePairs: sharing(), maxBend: 0, sandVolumeLDU3: s ? +volume(s).toFixed(1) : null },
  });
};

// ---------- the wheel ----------
// The ring around the centre is a wheel. Drag it and the field turns. Let it go fast and everything in the centre is
// whipped: a part that no part grips, and that lies on another part, is thrown off. What is held stays.
let wheel = null;
const screenOfCentre = () => { const v = controls.target.clone().project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
function turnField(by) { camera.position.sub(controls.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), by).add(controls.target); camera.lookAt(controls.target); }
function onRing(ev) {
  ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const v = new THREE.Vector3();
  return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v) && Math.abs(Math.hypot(v.x - 0, v.z - 0) - RF) < (SMALL ? 14 : 11) * K ? v : null;
}
function startWheel(ev, v) {
  const c = screenOfCentre(), a = Math.atan2(ev.clientY - c[1], ev.clientX - c[0]);
  const angOf = () => { const q = v.clone().project(camera); return Math.atan2((1 - q.y) / 2 * innerHeight - c[1], (q.x + 1) / 2 * innerWidth - c[0]); };
  // which way the picture turns when the camera turns: found by trying a small turn
  const before = angOf(); turnField(0.02); const d = angOf() - before; turnField(-0.02);
  wheel = { v: v.clone(), t0: performance.now(), a, t: performance.now(), speed: 0, sign: Math.sign(Math.atan2(Math.sin(d), Math.cos(d))) || 1, turned: 0 };
  ring.material.opacity = 1;
}
function moveWheel(ev) {
  const c = screenOfCentre(), a = Math.atan2(ev.clientY - c[1], ev.clientX - c[0]), now = performance.now();
  let d = a - wheel.a; d = Math.atan2(Math.sin(d), Math.cos(d));
  turnField(d * wheel.sign); wheel.turned += Math.abs(d);
  const dt = Math.max(1, now - wheel.t) / 1000; wheel.speed = wheel.speed * 0.6 + (d / dt) * 0.4;
  wheel.a = a; wheel.t = now;
}
function whip(speed) {
  const r = shake(null);
  say.innerHTML = `The wheel was whipped · ${r.held} held, stayed · ${r.fell} loose on another part, thrown off`;
  changed('whip', null, { speed, ...r });
  return r;
}
function endWheel() {
  const w = wheel; wheel = null; ring.material.opacity = RING_REST;
  if (performance.now() - w.t < 120 && Math.abs(w.speed) > 5) whip(w.speed);
  else if (w.turned < 0.02 && performance.now() - w.t0 < 450) { // a tap on the wheel: that side of it comes to the front
    const off = camera.position.clone().sub(controls.target), by = Math.atan2(off.z, off.x) - Math.atan2(w.v.z - controls.target.z, w.v.x - controls.target.x);
    spinLeft = Math.atan2(Math.sin(by), Math.cos(by)); sound.turn();
  }
}
let spinLeft = 0;


let hand = null; // {lead, body, members, skip, plane, off, cache, cands, idx, target, pose, moved, down}
let lastTap = null;
function goHome(p) { // back to the seat it left, with everything it carries, if that seat is still free
  if (!p.home || p.rot !== p.home.rot) return false;
  const body = carryBody(p), members = body.map((q) => ({ g: q.grid, d: [q.t[0] - p.t[0], q.t[1] - p.t[1], q.t[2] - p.t[2]] })), skip = new Set(body.map((q) => q.uid));
  if (hitsAny(members, p.home.t, skip)) { say.innerHTML = `<b>${p.id}</b> ${p.desc} · the seat it left is taken now`; sound.loose(); return true; }
  const d = [0, 1, 2].map((a) => p.home.t[a] - p.t[a]);
  for (const q of body) q.t = [q.t[0] + d[0], q.t[1] + d[1], q.t[2] + d[2]];
  p.home = null; settle();
  const st = seatOf(p); say.innerHTML = `<b>${p.id}</b> ${p.desc} · back in the seat it left · <b>${st.state}</b>` + (body.length > 1 ? ` · with ${body.length - 1} more` : '');
  if (st.held) sound.seat(st.rubLDU2); else sound.loose();
  changed('home', p, { state: st.state });
  return true;
}
function pick(ev) {
  const h = pickAt(ev.clientX, ev.clientY);
  // A finger is wider than a small part. If its middle is on nothing, or on a name, the things within 20 px are asked, nearest first.
  if (ev.pointerType !== 'touch' || (h && !h.label)) return h;
  for (const r of [10, 20]) { // of the things found on this ring, the one whose middle is nearest the finger
    let best = null, bd = 1e9;
    for (let a = 0; a < 8; a++) { const g = pickAt(ev.clientX + r * Math.cos(a * Math.PI / 4), ev.clientY + r * Math.sin(a * Math.PI / 4)); if (!g || g.label) continue;
      const c = g.icon ? api.project([g.icon.pos[0], -4, g.icon.pos[1]]) : g.part ? (() => { const m = centreOf(g.part); return api.project([m[0], (g.part.t[1] + g.part.grid.lo[1]) * H, m[1]]); })() : [ev.clientX, ev.clientY];
      const d = Math.hypot(c[0] - ev.clientX, c[1] - ev.clientY); if (d < bd) { bd = d; best = g; } }
    if (best) { best.near = r; return best; }
  }
  return h;
}
function pickAt(cx, cy) { // a solid part, a part of a family on the rim, or a family's name
  ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const bead = ray.intersectObjects(trail.beads.map((b) => b.mesh.children[0]), false)[0];
  if (bead) return { bead: bead.object.parent.userData.bead };
  const hit = ray.intersectObjects([...parts.map((p) => p.mesh.children[0]), ...icons.map((ic) => ic.mesh.children[0])], false)[0];
  if (!hit) { const name = ray.intersectObjects(fams.map((f) => f.label).filter((l) => l?.visible), false)[0]; return name ? { label: name.object.userData.fam } : null; }
  const ud = hit.object.parent.userData;
  if (ud.icon) return { icon: ud.icon };
  return { part: ud.part, point: tableOf(ud.part, world.worldToLocal(hit.point.clone())) };
}
function planePoint(ev, y) {
  ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), y); // world plane at LDraw height y  (three y = -LDraw y)
  const v = new THREE.Vector3();
  if (!ray.ray.intersectPlane(pl, v)) return null;
  world.worldToLocal(v); const [x, z] = unfovea(v.x, v.z);
  return new THREE.Vector3(x, 0, z);
}
// Where the hand points. The ray stops at the first thing it meets, another part or the table, and the part's
// underside goes there: point at the top of a stack and the part lands on the stack. When a part is picked up,
// the ray starts where the part's underside is on the screen and moves to the pointer over the first 60 px of
// travel, so the part does not jump.
const FINGER = 58; // px
function aim(ev) {
  const k = Math.max(0, 1 - Math.hypot(ev.clientX - hand.down[0], ev.clientY - hand.down[1]) / 60);
  const up = hand.touch ? FINGER * (1 - k) : 0; // under a finger the part rides above the finger, so that the part and its seat are seen
  ndc.set(((ev.clientX + hand.sOff[0] * k) / innerWidth) * 2 - 1, -((ev.clientY - up + hand.sOff[1] * k) / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(parts.filter((p) => !hand.skip.has(p.uid)).map((p) => p.mesh.children[0]), false)[0];
  hand.over = hit ? hit.object.parent.userData.part : null;
  if (hit) return tableOf(hand.over, world.worldToLocal(hit.point.clone()));
  const v = new THREE.Vector3();
  if (!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v)) return null;
  world.worldToLocal(v); const [x, z] = unfovea(v.x, v.z);
  return new THREE.Vector3(x, 0, z);
}
function buildOf(p) { // how many parts hang together with this one
  const edges = grips(), seen = new Set([p.uid]), stack = [p.uid];
  while (stack.length) for (const u of edges.get(stack.pop())) if (!seen.has(u)) { seen.add(u); stack.push(u); }
  return seen.size;
}
function carryBody(lead) { // the part, and everything gripped to it from above
  const edges = grips(), body = [lead], seen = new Set([lead.uid]), stack = [lead];
  while (stack.length) { const x = stack.pop(); for (const u of edges.get(x.uid)) { const q = parts.find((r) => r.uid === u); if (!seen.has(u) && (centreY(q) < centreY(x) || (x.weld && q.weld === x.weld))) { seen.add(u); body.push(q); stack.push(q); } } }
  return body;
}
function poseAt(ti, tk) {
  const key = ti + ',' + tk;
  if (!hand.cache.has(key)) {
    const tj = downAt(ti, tk), t = [ti, tj, tk];
    const mask = blockedMask(hand.members, t, hand.skip);
    hand.cache.set(key, { t, mask, held: (mask & LATERAL) === LATERAL });
  }
  return hand.cache.get(key);
}
function retarget(ti, tk) {
  hand.target = [ti, tk]; hand.cands = [];
  for (let dx = -SNAP_R; dx <= SNAP_R; dx++) for (let dz = -SNAP_R; dz <= SNAP_R; dz++) { const r2 = dx * dx + dz * dz; if (r2 && r2 <= SNAP_R * SNAP_R) hand.cands.push([r2, ti + 2 * dx, tk + 2 * dz]); }
  hand.cands.sort((a, b) => a[0] - b[0]); hand.idx = 0; hand.order = null;
  // The parts of this system are made on one module: 10 LDU, half the pitch of the studs. So the first places asked
  // are the nine nearest that lie a whole number of modules from the part under the hand. This is only the order
  // of the questions. Whether the part is held at a place is still decided by contact alone.
  hand.quick = [];
  if (hand.over && !hand.over.kind.sand) {
    const o = hand.over.t, x0 = o[0] + MODULE * Math.round((ti - o[0]) / MODULE), z0 = o[2] + MODULE * Math.round((tk - o[2]) / MODULE);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = x0 + a * MODULE, z = z0 + b * MODULE, r2 = (x - ti) ** 2 + (z - tk) ** 2; if (r2 && r2 <= QUICK_R * QUICK_R) hand.quick.push([r2, x, z]); }
    hand.quick.sort((a, b) => a[0] - b[0]);
  }
  hand.pose = poseAt(ti, tk); hand.snapped = hand.pose.held;
  showHand();
}
// Look outward from the hand for the nearest pose where the part is held. A part that is held has gone down onto
// what holds it, so the poses are asked in this order: first how far the part comes down at each pose near the hand
// (one cheap question each), then the poses where it comes down a little farther than under the hand (by a stud's
// height or less), nearest first, then the rest. A pose is given up at the first side on which nothing blocks the part.
function heldAt(ti, tk) {
  const key = ti + ',' + tk, got = hand.cache.get(key);
  if (got) return got.held ? got : null;
  if (hand.not.has(key)) return null;
  const t = [ti, downAt(ti, tk), tk];
  for (const d of [0, 1, 4, 5]) { const u = DIRV[d]; if (!hitsAny(hand.members, [t[0] + u[0] * STEP, t[1], t[2] + u[2] * STEP], hand.skip)) { hand.not.add(key); return null; } }
  return poseAt(ti, tk);
}
function downAt(ti, tk) {
  const key = ti + ',' + tk; let v = hand.down1.get(key);
  if (v === undefined) { v = dropGroup(hand.members, ti, tk, hand.skip); hand.down1.set(key, v); }
  return v;
}
// When the part in the hand has found one place that holds it, the same question is asked over the whole build under
// the hand: at each place one stud pitch (20 LDU) from that first place, nearest first. A few are asked each frame.
function holdsAt(ti, tk) { // the height at which the part is held at this place, or null
  const key = ti + ',' + tk, got = hand.cache.get(key);
  if (got) return got.held ? got.t[1] : null;
  if (hand.not.has(key)) return null;
  const tj = downAt(ti, tk);
  for (const d of [0, 1, 4, 5]) { const u = DIRV[d]; if (!hitsAny(hand.members, [ti + u[0] * STEP, tj, tk + u[2] * STEP], hand.skip)) { hand.not.add(key); return null; } }
  return tj;
}
function joinsAt(t) { // would the part, at this place, be gripped by parts of two builds, or grip them
  const p = { grid: hand.lead.grid, t }, pl = hand.places, found = new Set();
  for (const q of parts) {
    if (hand.skip.has(q.uid) || q.kind.sand || !pl.label.has(q.uid) || found.has(pl.label.get(q.uid)) || !xzNear(p.grid, p.t, q.grid, q.t)) continue;
    if (gripPair(p, q) || gripPair(q, p)) { found.add(pl.label.get(q.uid)); if (found.size > 1) return true; }
  }
  return false;
}
function startPlaces() {
  // every part that is in the centre at full size is asked about, not only the build under the hand: builds that
  // lie side by side look like one thing, and a person does not see where one ends
  const o = hand.over, key = 'centre', seen = new Set(parts.filter((q) => !hand.skip.has(q.uid) && !q.kind.sand && (q.s ?? 1) > 0.9).map((q) => q.uid));
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const q of parts) if (seen.has(q.uid) && !q.kind.sand) { x0 = Math.min(x0, q.t[0] + q.grid.lo[0]); x1 = Math.max(x1, q.t[0] + q.grid.hi[0]); z0 = Math.min(z0, q.t[2] + q.grid.lo[2]); z1 = Math.max(z1, q.t[2] + q.grid.hi[2]); }
  // The studs of a build have a pitch of 20 LDU, but a build can lie half a pitch from another, and so can a part in
  // a build (a jumper plate). So the places one pitch apart from the place of the hand are asked first, and then the
  // three sets of places that lie half a pitch from them. The count does not depend on where the hand came down.
  const g = hand.lead.grid, t = hand.pose.t, P = 2 * MODULE, list = [];
  for (const [ox, oz] of [[0, 0], [MODULE, 0], [0, MODULE], [MODULE, MODULE]]) {
    const part = [], tx = t[0] + ox, tz = t[2] + oz;
    for (let x = tx + P * Math.ceil((x0 - g.hi[0] - tx) / P); x + g.lo[0] <= x1; x += P) for (let z = tz + P * Math.ceil((z0 - g.hi[2] - tz) / P); z + g.lo[2] <= z1; z += P) part.push([(x - t[0]) ** 2 + (z - t[2]) ** 2, x, z]);
    part.sort((a, b) => a[0] - b[0]); list.push(...part.slice(0, PLACES_MAX));
  }
  const labels = buildLabels(hand.skip);
  hand.places = { key, over: o, list, idx: 0, n: 0, at: [], parts: seen.size, done: false, label: labels.label, builds: labels.n, joins: 0, joinAt: new Set() };
  noPlaces();
}
const dotAt = new THREE.Matrix4();
function placesStep(budgetMs) {
  if (!hand || !hand.moved || hand.body.length !== 1 || hand.lead.kind.sand || !hand.down) return;
  const o = hand.over;
  if (hand.snapped && o && !o.kind.sand && (o.s ?? 1) > 0.9 && !hand.places) startPlaces();
  const pl = hand.places; if (!pl || pl.done) return;
  const t0 = performance.now(), g = hand.lead.grid, was = pl.n;
  while (pl.idx < pl.list.length) {
    const c = pl.list[pl.idx++], tj = holdsAt(c[1], c[2]);
    if (tj !== null && pl.n < PLACES_MAX) { // the dot lies over the place where the middle of the part's foot would be, clear of the studs there
      const v = new THREE.Vector3((c[1] + (g.lo[0] + g.hi[0]) / 2) * H - F[0], (tj + g.hi[1]) * H - 9, (c[2] + (g.lo[2] + g.hi[2]) / 2) * H - F[1]); // the centre is drawn at true size: a table point, less the centre's own place
      pl.at.push([c[1] * H, tj * H, c[2] * H]);
      dotAt.makeTranslation(v.x, v.y, v.z); placeDots.setMatrixAt(pl.n, dotAt);
      dotAt.makeTranslation(v.x, v.y + 0.5, v.z); placeRims.setMatrixAt(pl.n++, dotAt);
      if (joinsAt([c[1], tj, c[2]])) { pl.joinAt.add(c[1] + ',' + c[2]); dotAt.makeTranslation(v.x, v.y - 0.3, v.z); joinDots.setMatrixAt(pl.joins++, dotAt); }
    }
    if (performance.now() - t0 > budgetMs) break;
  }
  if (pl.idx >= pl.list.length) pl.done = true;
  if (pl.n !== was || pl.done) { placeDots.count = placeRims.count = pl.n; joinDots.count = pl.joins; placeDots.instanceMatrix.needsUpdate = placeRims.instanceMatrix.needsUpdate = joinDots.instanceMatrix.needsUpdate = true; handSay(); }
}
function placesText() {
  const pl = hand?.places; if (!pl || !pl.n) return '';
  const here = hand.snapped && pl.joinAt.has(hand.pose.t[0] + ',' + hand.pose.t[2]) ? ' · <b>here it joins two builds</b>' : '';
  return here + ` · <b>${pl.n}</b> place${pl.n === 1 ? '' : 's'} in the centre would hold it${pl.joins ? `, and ${pl.joins} of them join two builds` : ''}${pl.done ? '' : ' so far…'}`;
}
function searchStep(budgetMs) {
  if (!hand || !hand.moved || hand.snapped) return;
  const t0 = performance.now(), late = () => performance.now() - t0 > budgetMs;
  if (hand.quick.length) { // the module places first: there are at most nine
    const list = hand.quick; hand.quick = [];
    for (const c of list) { const q = heldAt(c[1], c[2]); if (q) { hand.pose = q; hand.snapped = true; showHand(); return; } }
  }
  if (!hand.order) { // first: how far down at each pose
    while (hand.idx < hand.cands.length) { const c = hand.cands[hand.idx++]; c[3] = downAt(c[1], c[2]); if (late()) return; }
    const here = hand.pose.t[1];
    const first = (c) => (c[3] > here && c[3] - here <= 12 ? 0 : 1); // down by a stud's height or less: the part has gone onto studs, not off an edge
    hand.order = hand.cands.slice().sort((a, b) => first(a) - first(b) || a[0] - b[0]); hand.idx = 0;
  }
  while (hand.idx < hand.order.length) {
    const c = hand.order[hand.idx++], q = heldAt(c[1], c[2]);
    if (q) { hand.pose = q; hand.snapped = true; showHand(); return; }
    if (late()) return;
  }
}
function handSay() { // while a part is in the hand: would it hold where it is now
  if (!hand.down) return; // a call from the program interface says nothing
  const p = hand.lead, held = hand.snapped, key = hand.pose.t.join();
  if (held && hand.seatKey !== key) { hand.seatKey = key; sound.tick(); try { navigator.vibrate && navigator.vibrate(6); } catch { /* no buzz */ } }
  if (!held) hand.seatKey = null;
  const more = hand.body.length > 1 ? ` · with ${hand.body.length - 1} more` : '';
  if (SMALL) { const pl = hand.places, joinsHere = held && pl?.joinAt.has(hand.pose.t[0] + ',' + hand.pose.t[2]);
    say.innerHTML = `<b>${p.desc}</b>${more} · ` + (held ? `<b>holds here</b>${joinsHere ? ' · <b>joins two builds</b>' : ''}` : hand.over ? 'loose here' : 'over the water') + (pl?.n ? ` · ${pl.n} places${pl.joins ? `, ${pl.joins} join` : ''}${pl.done ? '' : '…'}` : '');
    return; }
  say.innerHTML = `<b>${p.id}</b> ${p.desc}${more} · ` + (held ? `<b>would hold here</b> · ${(rubbing(hand.members, hand.pose.t, hand.skip) * H * H).toFixed(0)} LDU² of skin rubs` : hand.over ? 'loose here: nothing blocks it sideways' : 'over the water') + placesText();
}
function showHand() {
  handSay();
  const t = hand.pose.t;
  for (let i = 0; i < hand.body.length; i++) { const q = hand.body[i], d = hand.members[i].d; q.t = [t[0] + d[0], t[1] + d[1], t[2] + d[2]]; }
  const a = centreOf(hand.lead); // what is in the hand moves through the fovea as one thing
  for (const q of hand.body) { q.a = a; place(q); }
}

// Two quick taps on the bare table pour a handful more parts from the library at that place.
let lastBare = null, pourList = null, pouring = false;
async function pour(x, z, count = 6) {
  if (pouring) return { ok: false, reason: 'Still pouring.' };
  pouring = true;
  try {
    pourList ||= (await api.library()).filter(([, d]) => d && !/^[~=_]/.test(d) && !/sticker|pattern|baseplate/i.test(d));
    say.textContent = 'pouring a handful from the library…';
    const got = [];
    for (let tries = 0; got.length < count && tries < count * 3; tries++) {
      // two of every three are plain bricks and plates; the third is anything the library holds
      const id = tries % 3 === 2 ? pourList[Math.floor(Math.random() * pourList.length)][0] : BASICS[Math.floor(Math.random() * BASICS.length)];
      const res = await add(id, { x, z, spread: 50, rest: true });
      if (res.ok) got.push(id);
      await new Promise((f) => setTimeout(f, 0));
    }
    settle();
    say.innerHTML = `poured ${got.map((id) => `<b>${id}</b>`).join(', ')} · ${parts.length} parts in the field`;
    return { ok: true, parts: got };
  } finally { pouring = false; }
}

canvas.addEventListener('pointerdown', (ev) => {
  if (!ev.isPrimary) return;
  let hit = pick(ev);
  if (hit?.bead !== undefined) { ev.stopImmediatePropagation(); goTo(hit.bead); return; } // a stud of the trail: the field goes back to that moment
  if (split && hit?.part) { split = splitGoal = 0; for (const p of parts) place(p); world.updateMatrixWorld(true); hit = pick(ev); } // a part is taken at its true place: the layers close
  if (hit?.part && softBed(hit.part)) { say.innerHTML = sandText(); return; } // sand is not picked up; a drag on it turns the view
  if (!hit || hit.label) { // the ring is a wheel; two quick taps on the bare table bring the centre to that place
    const onIt = onRing(ev);
    if (onIt) { ev.stopImmediatePropagation(); controls.enabled = false; canvas.setPointerCapture(ev.pointerId); startWheel(ev, onIt); return; }
    if (!hit) {
      const now = performance.now();
      if (lastBare && now - lastBare[2] < 380 && Math.hypot(ev.clientX - lastBare[0], ev.clientY - lastBare[1]) < 28) {
        lastBare = null;
        const pt = planePoint(ev, 0);
        if (pt) { ev.stopImmediatePropagation(); focus(pt.x, pt.z); }
      } else lastBare = [ev.clientX, ev.clientY, now];
      return;
    }
  }
  ev.stopImmediatePropagation(); // the camera does not turn while a part is in the hand
  if (hit.label) { stir(hit.label); return; }
  controls.enabled = false; canvas.setPointerCapture(ev.pointerId);
  if (hit.icon?.fam.cast) { const w = CAST.find((v) => 'world:' + v.key === hit.icon.id); castDrag = { w, down: [ev.clientX, ev.clientY] }; say.innerHTML = `<b>${w.name}</b> · ${w.from} · ${w.parts} part${w.parts === 1 ? '' : 's'} · let go here and it comes to the centre; drag it to a place and it stands there`; return; }
  if (hit.icon?.fam.world) { openWorld(hit.icon.id); return; } // a world on the rim: it comes to the centre
  if (hit.icon?.fam.tool) { tool = { ic: hit.icon, down: [ev.clientX, ev.clientY], moved: false, over: null, at: null }; say.innerHTML = `<b>${TOOLS[hit.icon.id][0]}</b> · ${TOOLS[hit.icon.id][2]}`; return; }
  let fromIcon = null;
  if (hit.icon) { // a part of a family: the thing on the rim is the part, and it comes away solid
    fromIcon = hit.icon; hit.part = spawn(hit.icon);
    const c = centreOf(hit.part); hit.point = new THREE.Vector3(c[0], (hit.part.grid.lo[1] + hit.part.t[1]) * H, c[1]);
  }
  const lead = hit.part, body = carryBody(lead);
  showMarks(lead); say.innerHTML = marksText(lead) + (body.length > 1 ? (lead.weld && body.every((q) => q.weld === lead.weld) ? ` · one pressed body: its ${body.length - 1} other part${body.length === 2 ? '' : 's'} come with it` : ` · ${body.length - 1} more part${body.length === 2 ? ' stands' : 's stand'} on it and would come with it`) : '')
    + (fromIcon?.fam?.next ? ` · number <b>${NX.rank.get(fromIcon.id) ?? '?'}</b> of ${NEXT.names.length.toLocaleString('en-US')} moulds in what real sets put next` : fromIcon?.fam?.count ? ` · one of <b>${fromIcon.fam.count.toLocaleString('en-US')}</b> parts of the library that hold in this way` : ''); // the count on the rim: the large number, before any limit of the centre
  hand = { fromIcon, wasHeld: !fromIcon && lead.s > 0.9 && seatOf(lead).held, lead, body, members: body.map((q) => ({ g: q.grid, d: [q.t[0] - lead.t[0], q.t[1] - lead.t[1], q.t[2] - lead.t[2]] })), skip: new Set(body.map((q) => q.uid)),
    off: [lead.t[0] * H - hit.point.x, lead.t[2] * H - hit.point.z], cache: new Map(), down1: new Map(), not: new Set(), cands: [], idx: 0, moved: false, down: [ev.clientX, ev.clientY, performance.now()], from: lead.t.slice() };
  const under = world.localToWorld(drawnOf(lead, hit.point.x, (lead.grid.hi[1] + lead.t[1]) * H, hit.point.z)).project(camera);
  hand.sOff = [(under.x + 1) / 2 * innerWidth - ev.clientX, (1 - under.y) / 2 * innerHeight - ev.clientY];
  hand.touch = ev.pointerType === 'touch'; say.classList.toggle('top', hand.touch);
}, { capture: true });
canvas.addEventListener('pointermove', (ev) => {
  if (!ev.isPrimary) return;
  if (wheel) { moveWheel(ev); return; }
  if (tool) { if (tool.moved || Math.hypot(ev.clientX - tool.down[0], ev.clientY - tool.down[1]) > 6) { tool.moved = true; moveTool(ev); } return; }
  if (!hand) return;
  if (!hand.moved) {
    if (Math.hypot(ev.clientX - hand.down[0], ev.clientY - hand.down[1]) < 7) return;
    hand.moved = true; sound.lift();
    settle(hand.skip); // what the lifted body was holding up comes down
    if (hand.body.some(onBed)) stirBed(hand.skip); // and loose sand slumps into the place it leaves
  }
  const pt = aim(ev);
  if (!pt) return;
  if (hand.over && hand.over !== hand.shown) { hand.shown = hand.over; showMarks(hand.over, hand.lead); } // the part under the hand shows where it holds
  const ti = 2 * Math.round(pt.x + hand.off[0]), tk = 2 * Math.round(pt.z + hand.off[1]);
  if (!hand.target || hand.target[0] !== ti || hand.target[1] !== tk) retarget(ti, tk);
});
function release(ev) {
  if (!ev.isPrimary) return;
  if (wheel) { controls.enabled = true; endWheel(); return; }
  if (castDrag) { // one of the cast: it stands where the pointer lets go, if that is a place on the table away from the rim
    controls.enabled = true; const c = castDrag; castDrag = null; let near;
    if (Math.hypot(ev.clientX - c.down[0], ev.clientY - c.down[1]) > 14) { const h = rayAt(ev); if (h?.at && Math.hypot(h.at.x - F[0], h.at.z - F[1]) < RF * 1.6) near = [h.at.x, h.at.z]; }
    addCast(c.w.key, near); return;
  }
  if (tool) { // the tool acts on the thing it is over, and goes back to the rim
    controls.enabled = true; const t = tool; tool = null;
    if (t.moved) useTool(t.ic.id, t.over, t.at);
    t.ic.goal = slot(t.ic.fam, t.ic.place);
    return;
  }
  if (!hand) return;
  controls.enabled = true;
  if (hand.moved && !hand.snapped && hand.target) searchStep(160); // the part is let go: the look for the nearest place that holds it is finished first
  const h = hand; hand = null; noPlaces(); say.classList.remove('top');
  api.places = h.places ? { count: h.places.n, joins: h.places.joins, asked: h.places.idx, of: h.places.list.length, done: h.places.done, builds: h.places.builds, at: h.places.at } : null;
  const buildsWas = h.moved ? (h.places?.builds ?? buildLabels(h.skip).n) : 0;
  if (!h.moved) {
    const now = performance.now(), twice = lastTap && lastTap[0] === h.lead.uid && now - lastTap[1] < 420; lastTap = [h.lead.uid, now];
    if (h.fromIcon) bring(h.lead);                       // a tap on a part of a family brings it to the centre
    else if (h.lead.s < 0.5) { if (!goHome(h.lead)) focus(h.lead.at[0], h.lead.at[1]); } // a tap on a small thing sends it back to the seat it left; if it left none, the centre goes to it
    else if (h.body.length === 1 && !h.wasHeld) turn(h.lead, now - h.down[2] > 450 ? PITCH : YAW); // a tap turns a loose part; a long press tips it
    else if (twice) { const c = centreOf(h.lead); focus(c[0] , c[1]); } // two taps on a held part bring the centre to it
    return;
  }
  settle();
  // A part that leaves a seat where it was held, and is let go on the rim, keeps that seat: a tap sends it back.
  const out = Math.hypot(...centreOf(h.lead).map((v, a) => v - F[a])) > RF;
  const keeps = h.wasHeld && out;
  if (keeps) h.lead.home = { t: h.from, rot: h.lead.rot };
  if (h.body.length === 1 && !keeps && putAway(h.lead)) return;
  const fell = h.body.length === 1 ? balance(h.lead) : 0;
  if (fell) settle();
  const s = seatOf(h.lead), build = buildOf(h.lead);
  const among = s.held && h.places && h.places.n > 1 ? ` · one of ${h.places.done ? '' : 'at least '}${h.places.n} places in the centre that hold it` : '';
  // the second number: parts that hold each other are one build. A part let go across a seam makes two builds one.
  // wasB was counted without the part in the hand. If the count is now less, the part holds builds together.
  const nowB = buildCount(), wasB = buildsWas, made = wasB - nowB + 1;
  const joined = s.held && nowB < wasB ? ` · <b>${made === 2 ? 'two' : made} builds are now one</b> · ${nowB} build${nowB === 1 ? ' is' : 's are'} left in the field` : '';
  say.innerHTML = s.text + (fell ? ' · it tipped over' : '') + (h.body.length > 1 ? ` · carried with ${h.body.length - 1} more` : '') + (build > 1 ? ` · a build of ${build} parts` : '') + among + joined;
  showRub(h.lead, solo(h.lead), h.lead.t, only(h.lead)); showFree(h.lead, s.mask);
  if (s.held) sound.seat(s.rubLDU2); else sound.loose();
  changed('place', h.lead, { t: h.lead.t.map((v) => v * H), state: s.state, free: s.free, rubLDU2: s.rubLDU2, ...(h.places ? { placesThatHold: h.places.n, placesThatJoin: h.places.joins, placesAllAsked: h.places.done } : {}), builds: nowB, buildsBefore: wasB });
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

function turn(p, by) {
  const c0 = [0, 1, 2].map((a) => (p.grid.lo[a] + p.grid.hi[a]) / 2 + p.t[a]);
  p.rot = composeRot(p.rot, by); p.grid = gridFor(p.kind, p.rot);
  const ti = 2 * Math.round((c0[0] - (p.grid.lo[0] + p.grid.hi[0]) / 2) / 2), tk = 2 * Math.round((c0[2] - (p.grid.lo[2] + p.grid.hi[2]) / 2) / 2);
  p.t = [ti, dropGroup(solo(p), ti, tk, only(p)), tk];
  settle();
  if (balance(p)) settle();
  const s = seatOf(p); say.innerHTML = s.text; showFree(p, s.mask); sound.turn();
  changed('turn', p, { state: s.state });
  showMarks(p);
}

// Typing a part number and Enter brings that part from the library. Any of the 23,511 files works
// (the single-file build carries a smaller set).
let typed = '';
addEventListener('keydown', async (ev) => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); goTo(trail.at + (ev.shiftKey ? 1 : -1)); return; }
  if (ev.metaKey || ev.ctrlKey) return;
  if (ev.key === 'Enter' && typed) { const id = typed; typed = ''; say.textContent = `fetching ${id} from the library…`; const r = await add(id, { x: controls.target.x, z: -controls.target.z }); say.innerHTML = r.ok ? r.text : r.reason + (PACK ? ` This file carries ${PACK.list.length} parts; the page served from the repository reads all of them.` : ''); }
  else if (ev.key === 'Backspace') { typed = typed.slice(0, -1); say.textContent = typed; }
  else if (ev.key === 'Escape') { typed = ''; say.textContent = ''; }
  else if (/^[a-z0-9]$/i.test(ev.key)) { typed += ev.key.toLowerCase(); say.textContent = typed + ' ⏎'; }
});

// ---------- program interface ----------
function byUid(u) { return parts.find((p) => p.uid === u); }
const api = {
  law: 'solid contact v0: no shared volume; touching skin rubs; blocked on four sides is held',
  library: () => (PACK ? Promise.resolve(PACK.list) : fetch(new URL('./library.json', import.meta.url)).then((r) => r.json())),
  parts: () => parts.map(stateOf),
  state: () => JSON.parse(document.getElementById('legomorph-substrate').textContent),
  events: () => events.slice(),
  add,
  pour: (x = 0, z = 0, count = 6) => pour(x, z, count),
  seat(uid) { const p = byUid(uid); if (!p) return { ok: false, reason: 'No such part.' }; const s = seatOf(p); return { ok: true, state: s.state, held: s.held, free: s.free, rubLDU2: s.rubLDU2 }; },
  // Put a part down at (x, z) in LDU. It is lowered until it would share volume. With snap, the nearest held pose within reach wins.
  put(uid, { x, z, rot, snap = false } = {}) {
    const p = byUid(uid); if (!p) return { ok: false, reason: 'No such part.' };
    if (rot !== undefined) { p.rot = rot; p.grid = gridFor(p.kind, rot); }
    const body = [p];
    hand = { lead: p, body, members: solo(p), skip: only(p), cache: new Map(), down1: new Map(), not: new Set(), cands: [], idx: 0, moved: true };
    settle(hand.skip);
    retarget(2 * Math.round(x), 2 * Math.round(z));
    if (snap) searchStep(1e9);
    hand = null; settle();
    const s = seatOf(p);
    changed('place', p, { t: p.t.map((v) => v * H), state: s.state, free: s.free, rubLDU2: s.rubLDU2 });
    return { ok: true, t: p.t.map((v) => v * H), state: s.state, held: s.held, free: s.free, rubLDU2: s.rubLDU2 };
  },
  turn(uid, how = 'yaw') { const p = byUid(uid); if (!p) return { ok: false, reason: 'No such part.' }; turn(p, how === 'pitch' ? PITCH : YAW); return { ok: true, ...api.seat(uid) }; },
  // Would these two parts share volume if b sat at offset t (LDU) from a?  The raw law, for checking.
  test(uidA, uidB, t) { const a = byUid(uidA), b = byUid(uidB); const c = t.map((v) => Math.round(v / H)); return { shareVolume: collides(a.grid, b.grid, c), rubLDU2: contact(a.grid, b.grid, c) * H * H }; },
  // Inspection only: put a part at an exact pose (rotation index, t in LDU) without weight or search, then report the law's verdict.
  setPose(uid, rot, t) { const p = byUid(uid); if (!p) return { ok: false, reason: 'No such part.' }; p.rot = rot; p.grid = gridFor(p.kind, rot); p.t = t.map((v) => Math.round(v / H)); place(p); syncSubstrate(); return { ok: true, shareVolume: hitsAny(solo(p), p.t, only(p)), ...api.seat(uid) }; },
  // Inspection only: see through a part.
  ghost(uid, opacity = 0.35) { const p = byUid(uid); if (!p) return; const m = p.mesh.children[0].material; m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity >= 1; },
  // screen position (CSS px) of a point given in LDU, for driving the page with a real pointer
  project(t) { const [gx, gz, k] = fovea(t[0], t[2]); const v = world.localToWorld(new THREE.Vector3(gx, k * t[1], gz)).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
  // the field: where the centre is, the families on the rim, and the gestures as calls
  field: () => ({ centre: F.slice(), radius: RF, rim: [LX, LZ], families: fams.map((f) => ({ key: f.key, name: f.name, measured: f.count, here: f.ids.length, shown: [...f.icons.keys()] })) }),
  focus: (x, z) => focus(x, z),
  stir: (key) => { const f = fams.find((g) => g.key === key); if (f) stir(f); return !!f; },
  icon: (id) => { // where a thing of the rim is, and a screen point at which a pointer takes it
    const ic = icons.find((i) => i.id === id); if (!ic) return null;
    let screen = api.project([ic.pos[0], -4, ic.pos[1]]);
    // A person has nothing between its feet, a wedge nothing at its middle, and a thing can stand in front of another.
    // So the point is looked for over the thing: up its middle first, then to its sides.
    let taken = api.at(screen[0], screen[1])?.icon === id;
    if (!taken) { const k = ic.kind, h = ic.fit * (k.hi[1] - k.lo[1]), wx = ic.fit * (k.hi[0] - k.lo[0]), wz = ic.fit * (k.hi[2] - k.lo[2]);
      look: for (const [ax, az] of [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25], [0.4, 0.4], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4]]) for (const f of [0.5, 0.3, 0.7, 0.15, 0.85, 0.05, 0.97]) {
        const s2 = api.project([ic.pos[0] + ax * wx, -Math.max(1, f * h), ic.pos[1] + az * wz]); if (api.at(s2[0], s2[1])?.icon === id) { screen = s2; taken = true; break look; } } }
    return { id, family: ic.fam.key, at: ic.pos.slice(), screen, taken };
  },
  marks: (id) => FAM?.marks[id] ?? null,
  // tools and sand, as calls: tool name, the uid of the thing (or 'sand'), and a place on the table in LDU
  tool(name, uid, at) { const id = Object.keys(TOOLS).find((k) => TOOLS[k][0] === name), o = uid === 'sand' ? bed : byUid(uid); if (!id) return { ok: false, reason: 'No such tool.' }; const c = o ? centreOf(o) : [0, 0]; return useTool(id, o, new THREE.Vector3(at?.[0] ?? c[0], 0, at?.[1] ?? c[1])); },
  tools: () => Object.values(TOOLS).map(([name, , does]) => ({ name, does })),
  sand: () => (bed ? { uid: bed.uid, at: [bed.t[0] * H, bed.t[2] * H], volume: volume(bed.kind.sand), fired: bed.kind.sand.fired, active: bed.kind.sand.active, poresClosed: bed.kind.sand.pores } : null),
  whip: (speed = 20) => whip(speed),
  ldraw: () => ldrawText(),
  load: (text, name) => loadLDraw(text, name),
  substrate() { studioSubstrate(); return JSON.parse(document.getElementById('legomorph-agent-substrate').textContent); },
  turnField: (by) => turnField(by),
  // the trail: the steps so far, and a step back or forward
  trail: () => ({ at: trail.at, steps: trail.steps.map((st) => st.op), studs: trail.beads.map((b) => ({ step: b.i, screen: (() => { const v = new THREE.Vector3().setFromMatrixPosition(b.mesh.matrixWorld).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; })() })) }),
  undo: () => goTo(trail.at - 1), redo: () => goTo(trail.at + 1),
  layers: () => split,
  buildCount: () => buildCount(),
  next: (n = 12) => likelyNext(n),
  worlds: () => WORLDS.map((w) => ({ key: w.key, name: w.name, from: w.from, parts: w.parts, designs: w.designs, inTheCentre: w === worldNow })),
  openWorld: (key) => openWorld(key),
  cast: () => CAST.map((w) => ({ key: w.key, name: w.name, kind: w.cast, from: w.from, parts: w.parts })),
  addCast: (key, near) => addCast(key, near),
  // inspection: what the part in the hand has been told so far (places in LDU)
  inHand: () => { const pl = hand?.places; return !hand ? null : { part: hand.lead.id, uid: hand.lead.uid, snapped: !!hand.snapped, at: hand.pose?.t.map((v) => v * H), places: pl ? { count: pl.n, joins: pl.joins, done: pl.done, builds: pl.builds, joinAt: [...pl.joinAt].map((k) => { const [x, z] = k.split(',').map(Number); const i = pl.at.findIndex((a) => a[0] === x * H && a[2] === z * H); return pl.at[i]; }) } : null }; },
  builds: () => { // the sizes of the builds: sets of parts that hold each other
    const edges = grips(), seen = new Set(), out = [];
    for (const p of parts) { if (seen.has(p.uid) || p.kind.sand) continue; let n = 0; const stack = [p.uid]; seen.add(p.uid); while (stack.length) { n++; for (const u of edges.get(stack.pop())) if (!seen.has(u)) { seen.add(u); stack.push(u); } } out.push(n); }
    return out.sort((a, b) => b - a);
  },
  cost(uid, x, z) { // how long the two questions of the hand take for this part at this place (ms)
    const p = byUid(uid), m = solo(p), sk = only(p), ti = 2 * Math.round(x), tk = 2 * Math.round(z);
    const t0 = performance.now(); let tj; for (let i = 0; i < 5; i++) tj = dropGroup(m, ti, tk, sk);
    const t1 = performance.now(); for (let i = 0; i < 5; i++) blockedMask(m, [ti, tj, tk], sk);
    const t2 = performance.now(); const near = parts.filter((o) => !sk.has(o.uid) && xzNear(m[0].g, [ti, 0, tk], o.grid, o.t, 0)).map((o) => o.id + ' ' + (o.grid.n ?? []).join('x'));
    return { downMs: (t1 - t0) / 5, blockedMs: (t2 - t1) / 5, near };
  },
  at: (x, y) => { const h = pick({ clientX: x, clientY: y }); return !h ? null : h.bead !== undefined ? { stud: h.bead } : h.label ? { name: h.label.key } : h.icon ? { icon: h.icon.id } : { uid: h.part.uid, part: h.part.id }; },
  see: (uid) => { // a screen point at which a pointer takes this part, or null if no such point is found
    const p = byUid(uid); if (!p) return null;
    const lo = p.grid.lo, hi = p.grid.hi, n = 6;
    for (let k = 0; k < n * n * 3; k++) {
      const u = ((k % n) + 0.5) / n, v = ((Math.floor(k / n) % n) + 0.5) / n, w = [0, 0.5, 1][Math.floor(k / (n * n))];
      const pt = world.localToWorld(drawnOf(p, (p.t[0] + lo[0] + (hi[0] - lo[0]) * u) * H, (p.t[1] + lo[1] + (hi[1] - lo[1]) * w) * H, (p.t[2] + lo[2] + (hi[2] - lo[2]) * v) * H)).project(camera);
      const x = (pt.x + 1) / 2 * innerWidth, y = (1 - pt.y) / 2 * innerHeight, h = pick({ clientX: x, clientY: y });
      if (h?.part === p) return [x, y];
    }
    return null;
  },
  home: (uid) => { const p = byUid(uid); return p ? goHome(p) : false; },
  // inspection: is this screen point on the wheel, and is the wheel in the hand now
  wheel: (x, y) => ({ onRing: !!onRing({ clientX: x, clientY: y }), turning: !!wheel, speed: wheel?.speed ?? null, picked: (() => { const h = pick({ clientX: x, clientY: y }); return h ? (h.label ? 'name' : h.icon ? 'icon ' + h.icon.id : 'part ' + h.part.id) : null; })() }),
  view(pos, target) { framed = false; camera.position.set(...pos); controls.target.set(...target); controls.update(); },
  rotations: { IDENTITY, YAW, PITCH, compose: composeRot },
};
window.LegoMorph = api;
addEventListener('error', (ev) => { say.textContent = 'Something broke: ' + (ev.message || 'unknown error'); });
addEventListener('unhandledrejection', (ev) => { say.textContent = 'Something broke: ' + (ev.reason && ev.reason.message || ev.reason); });

// ---------- start ----------
api.shared = () => { sharing(); return parts.filter((p) => web.share.has(p.uid)).map((p) => ({ uid: p.uid, part: p.id, desc: p.desc, t: p.t.map((v) => v * H), gaveWay: !!p.gaveWay, weld: p.weld ?? null, underTheTable: p.t[1] > floorRest(p.grid) })); }; // inspection: the parts that share volume, which must be none
api.draw = () => new Promise((f) => requestAnimationFrame(() => { renderer.render(scene, camera); requestAnimationFrame(() => f(true)); }));
function frame() {
  { // a screen that draws slowly gets more time for the questions in each frame, so that the answers do not wait on the drawing
    const t = performance.now(), dt = t - (frame.last ?? t); frame.last = t;
    searchStep(Math.min(60, Math.max(9, dt * 0.2)));
    placesStep(Math.min(60, Math.max(7, dt * 0.2)));
    if (NX.due && !hand && !tool && !bulk && t - NX.at > 500) { NX.due = false; NX.at = t; refreshNext(); } // the pile of what comes next follows the centre
  }
  const now = performance.now();
  for (let i = fading.length - 1; i >= 0; i--) {
    const f = fading[i], k = 1 - (now - f.born) / f.life;
    if (k <= 0) { (f.holder ? fx : f.obj.parent)?.remove(f.holder ?? f.obj); fading.splice(i, 1); continue; }
    if (f.holder) { const o = f.owner, q = o.s ?? 1, g = o.g ?? [0, 0], a = o.at ?? [0, 0]; f.holder.matrix.set(q, 0, 0, g[0] - q * a[0], 0, q, 0, 0, 0, 0, q, g[1] - q * a[1], 0, 0, 0, 1); f.holder.matrixWorldNeedsUpdate = true; }
    if (f.arrow) { f.obj.line.material.opacity = f.obj.cone.material.opacity = Math.min(1, k * 2); } else f.obj.material.opacity = Math.min(1, k * (f.gain ?? 1));
  }
  if (Math.abs(splitGoal - split) > 0.004) { split += (splitGoal - split) * 0.16; dirty = true; } else if (split !== splitGoal) { split = splitGoal; dirty = true; }
  if (Math.abs(spinLeft) > 0.003) { const step = spinLeft * 0.14; turnField(step); spinLeft -= step; }
  if (Math.hypot(Fgoal[0] - F[0], Fgoal[1] - F[1]) > 0.4) { F[0] += (Fgoal[0] - F[0]) * 0.16; F[1] += (Fgoal[1] - F[1]) * 0.16; dirty = true; }
  for (const ic of icons) {
    const far = Math.hypot(ic.goal[0] - ic.pos[0], ic.goal[1] - ic.pos[1]);
    if (far > 0.4) { ic.pos[0] += (ic.goal[0] - ic.pos[0]) * 0.2; ic.pos[1] += (ic.goal[1] - ic.pos[1]) * 0.2; if (ic !== tool?.ic) ic.y *= 0.8; placeIcon(ic); } else if (dirty) placeIcon(ic);
  }
  if (bed && bed.kind.sand.active && !bed.kind.sand.fired && !hand) sandStep();
  if (dirty) { for (const p of parts) place(p); dirty = false; }
  if (subDue && !bulk && now > subAt) { subDue = false; subAt = now + 500; studioSubstrate(); }
  { const ox = camera.position.x - controls.target.x, oz = -(camera.position.z - controls.target.z), l = Math.hypot(ox, oz) || 1;
    if (Math.abs(ox / l - rimTurn[0]) + Math.abs(oz / l - rimTurn[1]) > 0.004) { rimTurn[0] = ox / l; rimTurn[1] = oz / l; for (const p of parts) place(p); for (const ic of icons) placeIcon(ic); } }
  seaMap.offset.x = now * 0.0000035; seaMap.offset.y = now * 0.0000016;
  for (const f of fams) placeLabel(f); // the names turn with the camera, so they are placed each frame
  controls.update(); if (!NORENDER) renderer.render(scene, camera); else { scene.updateMatrixWorld(); camera.updateMatrixWorld(); }
  requestAnimationFrame(frame);
}
frame();

api.ready = (async () => {
  bulk = true;
  if (OPEN === 'island') {
    // The field opens on a whole build: Beacon Island, as its LDraw text. Every part of it is made solid from its own
    // file and stands under the same three rules as a part from the rim.
    const r = await loadLDraw(ISLAND, 'Beacon Island', { half: true, show: true });
    worldNow = WORLDS.find((w) => w.key === 'beacon') ?? null; if (worldNow) worldNow.kept = true; // it is in the centre now; when it goes to the rim its text is written as it stands
    if (!qs.has('nosand')) { makeBed(4000, 4000); const t = bedSpot(-230, -200); /* toward the camera and to the left: open water in front of the island */ if (t) { bed.t = t; place(bed); } else { world.remove(bed.mesh); parts.splice(parts.indexOf(bed), 1); bed = null; } }
    regroup();
    api.opened = r;
    const n = r.placed + r.moved + r.beside, gave = [...new Set(r.gaveWay.map((g) => (/tree/i.test(g.desc) ? 'tree' : g.part)))];
    const nb = buildCount(); api.opened.builds = nb;
    say.innerHTML = `<b>Beacon Island</b> · ${r.held} of ${n} parts are held by contact alone`
      + (nb > 1 ? ` · they are <b>${nb} builds</b>, not one: with a part in your hand, a yellow dot is a place that joins two of them` : '')
      + (r.moved + r.beside && !SMALL ? ` · ${r.moved + r.beside} (${gave.join(', ')}${gave.length === 1 && r.moved + r.beside > 1 ? 's' : ''}) would pass through other parts where the text puts them, so each stands at the nearest place that holds it` : r.moved + r.beside ? ` · ${r.moved + r.beside} moved to a place that holds` : '')
      + (SMALL ? '. Lift a part. Drag one in from the rim. Drag the ring to turn.' : '. Lift a part: what it holds up comes with it. Drag a part in from the rim. Drag a tool onto a thing. Drag the ring to turn the island.');
  } else {
    let ids = (qs.get('parts') ?? DEFAULT_PARTS).split(',').map((s) => s.trim()).filter(Boolean);
    if (!qs.has('parts')) ids = ids.filter((_, i) => i % (SMALL ? 5 : 2) === 0); // a small pile in the centre: the rest of the library is on the rim
    if (!qs.has('nosand')) makeBed(SMALL ? -62 : -110, SMALL ? -50 : -60);
    const rand = rng(+(qs.get('seed') ?? 1));
    say.textContent = 'reading parts from the LDraw library…';
    let n = 0;
    for (const id of ids) {
      const res = await add(id, { x: 0, z: 0, spread: 70, rest: true, rand, color: COLORS[Math.floor(rand() * COLORS.length)] });
      if (res.ok) n++;
      say.textContent = `${n} of ${ids.length} parts in the field…`;
      await new Promise((f) => setTimeout(f, 0));
    }
    settle(); bulk = false; regroup();
    say.innerHTML = fams.length
      ? 'The centre is the bench. The rim is the library, in families by what each part was measured to do. Drag a part in, or tap it. Drag a tool onto a thing. Drag the ring to turn the field.'
      : 'Drag a part onto another. Tap a part to turn it; hold it to tip it over. Drag the water to look around.';
  }
  bulk = false;
  { // the trail lies on the near side of the ring between two families; on a tall screen it lies at the side
    const a = Math.atan2(rimTurn[1], rimTurn[0]), n = fams.length || 1; let best = a, far = 9;
    for (let i = 0; i < n; i++) { const m = (i + 0.5) * 2 * Math.PI / n, d = Math.abs(Math.atan2(Math.sin(m - a + 0.5), Math.cos(m - a + 0.5))); if (d < far) { far = d; best = m; } }
    trail.angle = camera.aspect < 0.8 ? Math.atan2(rimTurn[0], -rimTurn[1]) : best; trail.on = true;
  }
  record('the start');
  api.rim = fillRim();
  // a build handed over in the address: ?ldr= holds the text (base64), ?mpd= names a file, as the WAG viewers take it
  try {
    if (qs.has('ldr')) await loadLDraw(decodeURIComponent(escape(atob(qs.get('ldr').replace(/-/g, '+').replace(/_/g, '/')))), 'the build in the address');
    else if (qs.has('mpd')) await loadLDraw(await (await fetch(qs.get('mpd'))).text(), qs.get('mpd').split('/').pop());
  } catch (e) { say.textContent = 'The build in the address could not be read.'; }
  return true;
})();
