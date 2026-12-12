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

const H = 0.5;            // cell size, LDU
const STEP = 4;           // cells: "blocked" means it cannot move 2 LDU that way
const SNAP_R = 10;        // LDU: a held pose this near the hand pulls the part in
const LATERAL = 0b110011; // +x -x +z -z
const MAX_CELLS = 9e6;    // a part larger than this many cells is not made solid in the browser yet
const DIRV = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const DIR_WORD = ['east', 'west', 'down', 'up', 'south', 'north'];
const COLORS = [0xc91a09, 0x0055bf, 0xf2cd37, 0x237841, 0xf4f4f4, 0xa0a5a9, 0x6c6e68, 0xfe8a18, 0xe4cd9e, 0x1b2a34, 0x36aebf, 0xbbe90b];
// The pile a builder starts with: mostly plain bricks and plates, so there is something to build with.
const DEFAULT_PARTS = '3001,3001,3001,3001,3001,3001,3003,3003,3003,3003,3003,3004,3004,3004,3004,3004,3010,3010,3010,3005,3005,3005,3005,3622,3622,3020,3020,3020,3022,3022,3022,3023b,3023b,3023b,3023b,3024,3024,3024,3710,3710,3021,3021,3068b,3068b,3069b,3069b,3039,3039,3040b,3040b,3040b,3660,3665,3062b,3062b,6141,6141,3700,3700,2780,2780,3794b,4070,2420,4286,3705,32064a,4085c,30374';
const BASICS = [...new Set(DEFAULT_PARTS.split(','))];

const qs = new URLSearchParams(location.search);
// The single-file build sets LEGOMORPH_PACK (file name -> LDraw text); the served page reads the repository's library.
const PACK = await (globalThis.LEGOMORPH_PACK ?? null);
const lib = PACK ? makeLibrary('', PACK.files) : makeLibrary(new URL('../../../ldraw/', import.meta.url).href);
// Families and marks come from the census (build-families.mjs). Without them the field has no rim piles.
const FAM = await (globalThis.LEGOMORPH_FAMILIES ?? fetch(new URL('./families.json', import.meta.url)).then((r) => (r.ok ? r.json() : null)).catch(() => null));

// ---------- the fovea ----------
const SMALL = Math.min(innerWidth, innerHeight) < 600;
const RF = SMALL ? 150 : 240;      // LDU: radius of the centre, where a part is drawn at true size
let LX = 240, LZ = 240;            // LDU: how deep the rim is drawn to the sides, and to the front and back
const F = [0, 0], Fgoal = [0, 0];  // the place on the table that the centre shows, LDU
let layRim = null;                 // set when the rim exists: lays the families out again for the screen's shape
function rimDepth(dx, dz) { const r = Math.hypot(dx, dz) || 1; return ((dx / r / LX) ** 4 + (dz / r / LZ) ** 4) ** -0.25; } // the rim is a rounded box, like the screen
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
  for (const m of members) {
    const mt = [t[0] + m.d[0], t[1] + m.d[1], t[2] + m.d[2]];
    if (mt[1] > floorRest(m.g)) return true;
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

// p is gripped by q when q alone blocks p in all four sideways directions.
function grips() {
  const edges = new Map(parts.map((p) => [p.uid, new Set()]));
  for (const p of parts) for (const q of parts) {
    if (p === q || !xzNear(p.grid, p.t, q.grid, q.t)) continue;
    const rel = [p.t[0] - q.t[0], p.t[1] - q.t[1], p.t[2] - q.t[2]];
    if (!contact(q.grid, p.grid, rel)) continue;
    let ok = true;
    for (const d of [0, 1, 4, 5]) { const u = DIRV[d]; if (!collides(q.grid, p.grid, [rel[0] + u[0] * STEP, rel[1], rel[2] + u[2] * STEP])) { ok = false; break; } }
    if (ok) { edges.get(p.uid).add(q.uid); edges.get(q.uid).add(p.uid); }
  }
  return edges;
}
const centreY = (p) => (p.grid.lo[1] + p.grid.hi[1]) / 2 + p.t[1];

// Weight: anything that nothing holds up moves down until something does. Gripped parts move as one body.
function settle(skip = new Set()) {
  const edges = grips();
  const seen = new Set(), bodies = [];
  for (const p of parts) {
    if (seen.has(p.uid) || skip.has(p.uid)) continue;
    const body = [], stack = [p];
    seen.add(p.uid);
    while (stack.length) { const x = stack.pop(); body.push(x); for (const u of edges.get(x.uid)) if (!seen.has(u) && !skip.has(u)) { seen.add(u); stack.push(parts.find((q) => q.uid === u)); } }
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
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd9d4c7);
const camera = new THREE.PerspectiveCamera(38, 1, 10, 9000);
camera.position.set(0, 800, 600);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0, RF * (SMALL ? 0.3 : 0.08)); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 60; controls.maxDistance = 3000;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8375, 1.15));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(180, 420, 260); scene.add(sun);
const table = new THREE.Mesh(new THREE.CircleGeometry(2600, 96), new THREE.MeshBasicMaterial({ color: 0xd9d4c7 }));
table.rotation.x = -Math.PI / 2; table.position.y = -0.3; scene.add(table);
const centre = new THREE.Mesh(new THREE.CircleGeometry(RF, 128), new THREE.MeshBasicMaterial({ color: 0xe8e4d9 }));
centre.rotation.x = -Math.PI / 2; centre.position.y = -0.2; scene.add(centre);
const ring = new THREE.Mesh(new THREE.RingGeometry(RF - 0.5, RF + 0.5, 160), new THREE.MeshBasicMaterial({ color: 0x26231d, transparent: true, opacity: 0.28 }));
ring.rotation.x = -Math.PI / 2; ring.position.y = -0.1; scene.add(ring);
const world = new THREE.Group(); world.rotation.x = Math.PI; scene.add(world); // LDraw: y down
const fx = new THREE.Group(); world.add(fx);

// Until the builder moves the camera, it stands far enough back for the whole pile to fit the screen's width.
// Until the builder moves the camera, the centre fills most of the short side of the screen and the rim takes the rest.
let framed = true, dirty = true;
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (framed) {
    const half = Math.tan(camera.fov * Math.PI / 360), tilt = 0.8; // sine of the camera's height angle
    const d = Math.max(RF / ((camera.aspect < 0.8 ? 0.82 : 0.5) * half * camera.aspect), RF * tilt / (0.56 * half));
    camera.position.sub(controls.target).setLength(d).add(controls.target);
    LX = Math.min(440, Math.max(60, d * half * camera.aspect * 0.97 - RF));
    LZ = Math.min(440, Math.max(60, d * half * 0.92 / tilt - RF));
    layRim?.();
    dirty = true;
  }
}
controls.addEventListener('start', () => { framed = false; });
addEventListener('resize', resize); resize();

const centreOf = (p) => [((p.grid.lo[0] + p.grid.hi[0]) / 2 + p.t[0]) * H, ((p.grid.lo[2] + p.grid.hi[2]) / 2 + p.t[2]) * H];
// A part is drawn through the fovea: at its place and size on the field. Parts that hold each other share one
// anchor (p.a), so a build keeps its shape when it lies on the rim.
function place(p) {
  const m = ROTATIONS[p.rot].m, a = p.a ?? centreOf(p), [gx, gz, s] = fovea(a[0], a[1]);
  p.at = a; p.g = [gx, gz]; p.s = s;
  p.mesh.matrix.set(s * m[0][0], s * m[0][1], s * m[0][2], gx + s * (p.t[0] * H - a[0]), s * m[1][0], s * m[1][1], s * m[1][2], s * p.t[1] * H, s * m[2][0], s * m[2][1], s * m[2][2], gz + s * (p.t[2] * H - a[1]), 0, 0, 0, 1);
  p.mesh.visible = s > 0.02;
  p.mesh.matrixWorldNeedsUpdate = true;
}
const drawnOf = (p, x, y, z) => new THREE.Vector3(p.g[0] + p.s * (x - p.at[0]), p.s * y, p.g[1] + p.s * (z - p.at[1])); // table point -> drawn point, through p
const tableOf = (p, v) => new THREE.Vector3(p.at[0] + (v.x - p.g[0]) / p.s, v.y / p.s, p.at[1] + (v.z - p.g[1]) / p.s);   // and back
function regroup() { // parts that hold each other get one anchor: the middle of the build
  const edges = grips(), seen = new Set();
  for (const p of parts) {
    if (seen.has(p.uid)) continue;
    const comp = [p], stack = [p]; seen.add(p.uid);
    while (stack.length) for (const u of edges.get(stack.pop().uid)) if (!seen.has(u)) { seen.add(u); const q = parts.find((r) => r.uid === u); comp.push(q); stack.push(q); }
    if (comp.length === 1) { p.a = null; continue; }
    const c = comp.map(centreOf), a = [c.reduce((n, v) => n + v[0], 0) / c.length, c.reduce((n, v) => n + v[1], 0) / c.length];
    for (const q of comp) q.a = a;
  }
  dirty = true;
}

async function kindOf(id) {
  if (kinds.has(id)) return kinds.get(id);
  const promise = (async () => {
    const part = await lib.loadPart(id);
    if (!part || !part.tris.length) return null;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < part.tris.length; i++) { const a = i % 3, v = part.tris[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    if (hi.reduce((p, v, a) => p * ((v - lo[a]) / H + 6), 1) > MAX_CELLS) return { tooBig: true, id: part.id, desc: part.desc };
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(part.tris, 3));
    geometry.computeVertexNormals();
    const edges = new THREE.BufferGeometry();
    edges.setAttribute('position', new THREE.BufferAttribute(part.lines, 3));
    // the solid is made when the part first comes off the rim; on the rim a part is only drawn
    return { id: part.id, desc: part.desc, lo, hi, tris: part.tris, solid: null, get base() { return (this.solid ||= voxelize(this.tris, H)); }, grids: new Map(), geometry, edges };
  })();
  kinds.set(id, promise);
  return promise;
}

function makeMesh(kind, color) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(kind.geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0, side: THREE.DoubleSide, flatShading: true })));
  g.add(new THREE.LineSegments(kind.edges, new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })));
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
  const mask = blockedMask(solo(p), p.t, only(p)), rub = rubbing(solo(p), p.t, only(p));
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
function changed(op, p, extra) { if (!bulk) regroup(); dirty = true; rev++; events.push({ rev, op, uid: p && p.uid, part: p && p.id, ...extra }); if (events.length > 400) events.shift(); syncSubstrate(); }
function stateOf(p) { return { uid: p.uid, part: p.id, desc: p.desc, rot: ROTATIONS[p.rot].m.flat(), t: p.t.map((v) => v * H) }; }
function syncSubstrate() {
  document.getElementById('legomorph-substrate').textContent = JSON.stringify({ protocol: 'legomorph-solid/0', units: 'LDU', up: '-y', cell: H, rev, parts: parts.map(stateOf) });
}

// ---------- the rim: the library in families ----------
// A family is a pile of real parts on the rim. Its members are the parts that the census measured to do the same
// thing. The nearest places in the pile are the largest. A tap on the family's name turns the pile: the front
// members go to the back and the next ones come forward.
const CELL = SMALL ? 64 : 80, SHOWN = SMALL ? 18 : 30, TURN = SMALL ? 4 : 6;
const fams = [];   // {key, name, count, ids, turn, angle, width, icons: Map(id -> icon), label}
const icons = [];  // {id, fam, kind, color, mesh, pos, goal, fit, s}
if (FAM) {
  const here = PACK ? PACK.list.map(([id]) => id) : Object.keys(FAM.family);
  const first = new Map(BASICS.map((id, i) => [id, i]));
  for (const f of FAM.families) {
    const ids = here.filter((id) => FAM.family[id] === f.key).sort((a, b) => (first.get(a) ?? 1e3) - (first.get(b) ?? 1e3));
    if (ids.length) fams.push({ ...f, ids, turn: 0, angle: 0, width: 0.8, icons: new Map(), label: null });
  }
}
function slot(f, i) { // the i-th place of a family: rows go outward, and each row is a little wider
  for (let row = 0, start = 0; ; row++) {
    const r = RF + (SMALL ? 62 : 78) + row * CELL, n = Math.max(1, Math.floor(f.width * r / CELL));
    if (i < start + n) { const a = f.angle + (i - start - (n - 1) / 2) * CELL / r; return [Math.cos(a) * r, Math.sin(a) * r]; }
    start += n;
  }
}
function layFamilies() { // around the centre on a wide screen; above and below it on a tall one
  const n = fams.length, tall = camera.aspect < 0.8, top = Math.ceil(n / 2);
  fams.forEach((f, i) => {
    if (tall) { const up = i < top, m = up ? top : n - top, j = up ? i : i - top; f.width = 0.4; f.angle = (up ? 1 : -1) * (Math.PI / 2 + (j - (m - 1) / 2) * 0.46); }
    else { f.width = Math.min(0.8, 5 / n); f.angle = i * 2 * Math.PI / n; }
    for (const ic of f.icons.values()) ic.goal = slot(f, ic.place);
  });
}
function placeIcon(ic) {
  const [gx, gz, s0] = fovea(ic.pos[0], ic.pos[1]), k = ic.kind, s = s0 * ic.fit;
  ic.s = s;
  ic.mesh.matrix.set(s, 0, 0, gx - s * (k.lo[0] + k.hi[0]) / 2, 0, s, 0, -s * k.hi[1], 0, 0, s, gz - s * (k.lo[2] + k.hi[2]) / 2, 0, 0, 0, 1);
  ic.mesh.visible = s0 > 0.03; ic.mesh.matrixWorldNeedsUpdate = true;
}
function makeLabel(f) {
  // the name of the family and how many parts of the library were measured to be of it; narrow on a small screen
  const W = SMALL ? 300 : 620, big = '600 46px system-ui, -apple-system, "Segoe UI", sans-serif', small = '400 34px system-ui, -apple-system, "Segoe UI", sans-serif';
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const wrap = (text, font) => { x.font = font; const out = []; let line = ''; for (const w of text.split(' ')) { if (line && x.measureText(line + ' ' + w).width > W - 16) { out.push(line); line = w; } else line = line ? line + ' ' + w : w; } out.push(line); return out; };
  const rows = [...wrap(f.name, big).map((t) => [t, big, 1, 54]), ...wrap(SMALL ? `${f.count.toLocaleString('en')} parts` : `${f.count.toLocaleString('en')} parts · ${f.ids.length} in this file`, small).map((t) => [t, small, 0.72, 42])];
  c.width = W; c.height = rows.reduce((h, r) => h + r[3], 14);
  x.textAlign = 'center'; x.fillStyle = '#26231d';
  let y = 0; for (const [t, font, alpha, h] of rows) { y += h; x.font = font; x.globalAlpha = alpha; x.fillText(t, W / 2, y - 8); }
  f.labelSize = SMALL ? [88, 88 * c.height / W] : [205, 205 * c.height / W];
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.renderOrder = 8; sp.userData.fam = f; world.add(sp); f.label = sp;
}
function placeLabel(f) {
  if (!f.label) return;
  const r = RF + 30, [gx, gz, s] = fovea(Math.cos(f.angle) * r, Math.sin(f.angle) * r);
  f.label.position.set(gx, -9 * s, gz); f.label.scale.set(f.labelSize[0] * s, f.labelSize[1] * s, 1); f.label.visible = s > 0.12;
}
async function iconFor(f, id, place) {
  let ic = f.icons.get(id);
  if (ic) { ic.place = place; ic.goal = slot(f, place); return ic; }
  const kind = await kindOf(id);
  if (!kind || kind.tooBig) { f.ids = f.ids.filter((v) => v !== id); return null; }
  if (f.icons.has(id)) return f.icons.get(id);
  const color = COLORS[(parseInt(id, 10) || id.length) % COLORS.length];
  ic = { id, fam: f, kind, color, mesh: makeMesh(kind, color), place, goal: slot(f, place), fit: Math.min(1, CELL * 0.86 / Math.max(kind.hi[0] - kind.lo[0], kind.hi[2] - kind.lo[2], 1)) };
  ic.pos = slot(f, place + SHOWN).slice(); // it comes forward from the back of the pile
  ic.mesh.userData.icon = ic; world.add(ic.mesh); icons.push(ic); f.icons.set(id, ic); placeIcon(ic);
  return ic;
}
async function arrange(f) { // which members are in front now
  const n = f.ids.length, show = new Map();
  for (let k = 0; k < Math.min(SHOWN, n); k++) show.set(f.ids[(f.turn + k) % n], k);
  for (const [id, ic] of f.icons) if (!show.has(id)) { world.remove(ic.mesh); icons.splice(icons.indexOf(ic), 1); f.icons.delete(id); }
  for (const [id, k] of show) { if (f.icons.has(id)) await iconFor(f, id, k); }
  for (const [id, k] of show) { if (!f.icons.has(id)) { await iconFor(f, id, k); await new Promise((r) => setTimeout(r, 0)); } }
}
function stir(f) {
  if (f.ids.length <= TURN) return;
  f.turn = (f.turn + TURN) % f.ids.length;
  say.innerHTML = `<b>${f.name}</b> · ${f.count.toLocaleString('en')} parts of the library measured this way · ${f.ids.length} of them are in this file · showing from number ${f.turn + 1}`;
  arrange(f);
}
async function fillRim() { // the piles fill one row at a time, all families together
  layFamilies();
  for (const f of fams) { makeLabel(f); placeLabel(f); }
  for (let k = 0; k < SHOWN; k++) for (const f of fams) {
    if (k >= f.ids.length) continue;
    await iconFor(f, f.ids[(f.turn + k) % f.ids.length], k);
    await new Promise((r) => setTimeout(r, 0));
  }
  return true;
}
layRim = layFamilies;
function focus(x, z) { Fgoal[0] = x; Fgoal[1] = z; }

// A part of a family comes away as a solid part, at the place where it lay.
function spawn(ic) {
  const kind = ic.kind, p = { uid: 'p' + nextUid++, id: kind.id, desc: kind.desc, kind, color: ic.color, rot: IDENTITY, grid: gridFor(kind, IDENTITY), t: [0, 0, 0] };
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
  if (r < RF + 40 || Math.abs(da) > f.width / 2 + 0.08) return false;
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
function showMarks(p, keep = null) { // the marks of p; the marks of `keep` stay, all others go
  const m = FAM?.marks[p.id];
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
let hand = null; // {lead, body, members, skip, plane, off, cache, cands, idx, target, pose, moved, down}
function pick(ev) { // a solid part, a part of a family on the rim, or a family's name
  ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects([...parts.map((p) => p.mesh.children[0]), ...icons.map((ic) => ic.mesh.children[0]), ...fams.map((f) => f.label).filter(Boolean)], false)[0];
  if (!hit) return null;
  if (hit.object.userData.fam) return { label: hit.object.userData.fam };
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
function aim(ev) {
  const k = Math.max(0, 1 - Math.hypot(ev.clientX - hand.down[0], ev.clientY - hand.down[1]) / 60);
  ndc.set(((ev.clientX + hand.sOff[0] * k) / innerWidth) * 2 - 1, -((ev.clientY + hand.sOff[1] * k) / innerHeight) * 2 + 1);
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
  while (stack.length) { const x = stack.pop(); for (const u of edges.get(x.uid)) { const q = parts.find((r) => r.uid === u); if (!seen.has(u) && centreY(q) < centreY(x)) { seen.add(u); body.push(q); stack.push(q); } } }
  return body;
}
function poseAt(ti, tk) {
  const key = ti + ',' + tk;
  if (!hand.cache.has(key)) {
    const tj = dropGroup(hand.members, ti, tk, hand.skip), t = [ti, tj, tk];
    const mask = blockedMask(hand.members, t, hand.skip);
    hand.cache.set(key, { t, mask, held: (mask & LATERAL) === LATERAL });
  }
  return hand.cache.get(key);
}
function retarget(ti, tk) {
  hand.target = [ti, tk]; hand.cands = [];
  for (let dx = -SNAP_R; dx <= SNAP_R; dx++) for (let dz = -SNAP_R; dz <= SNAP_R; dz++) { const r2 = dx * dx + dz * dz; if (r2 && r2 <= SNAP_R * SNAP_R) hand.cands.push([r2, ti + 2 * dx, tk + 2 * dz]); }
  hand.cands.sort((a, b) => a[0] - b[0]); hand.idx = 0;
  hand.pose = poseAt(ti, tk); hand.snapped = hand.pose.held;
  showHand();
}
function searchStep(budgetMs) { // look outward from the hand for the nearest pose where the part is held
  if (!hand || !hand.moved || hand.snapped) return;
  const t0 = performance.now();
  while (hand.idx < hand.cands.length && performance.now() - t0 < budgetMs) {
    const c = hand.cands[hand.idx++], q = poseAt(c[1], c[2]);
    if (q.held) { hand.pose = q; hand.snapped = true; showHand(); try { navigator.vibrate && navigator.vibrate(8); } catch { /* no buzz */ } return; }
  }
}
function showHand() {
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
    say.innerHTML = `poured ${got.map((id) => `<b>${id}</b>`).join(', ')} · ${parts.length} parts on the table`;
    return { ok: true, parts: got };
  } finally { pouring = false; }
}

canvas.addEventListener('pointerdown', (ev) => {
  if (!ev.isPrimary) return;
  const hit = pick(ev);
  if (!hit) { // two quick taps on the bare table bring the centre to that place
    const now = performance.now();
    if (lastBare && now - lastBare[2] < 380 && Math.hypot(ev.clientX - lastBare[0], ev.clientY - lastBare[1]) < 28) {
      lastBare = null;
      const pt = planePoint(ev, 0);
      if (pt) { ev.stopImmediatePropagation(); focus(pt.x, pt.z); }
    } else lastBare = [ev.clientX, ev.clientY, now];
    return;
  }
  ev.stopImmediatePropagation(); // the camera does not turn while a part is in the hand
  if (hit.label) { stir(hit.label); return; }
  controls.enabled = false; canvas.setPointerCapture(ev.pointerId);
  let fromIcon = null;
  if (hit.icon) { // a part of a family: the thing on the rim is the part, and it comes away solid
    fromIcon = hit.icon; hit.part = spawn(hit.icon);
    const c = centreOf(hit.part); hit.point = new THREE.Vector3(c[0], (hit.part.grid.lo[1] + hit.part.t[1]) * H, c[1]);
  }
  const lead = hit.part, body = carryBody(lead);
  showMarks(lead); say.innerHTML = marksText(lead);
  hand = { fromIcon, lead, body, members: body.map((q) => ({ g: q.grid, d: [q.t[0] - lead.t[0], q.t[1] - lead.t[1], q.t[2] - lead.t[2]] })), skip: new Set(body.map((q) => q.uid)),
    off: [lead.t[0] * H - hit.point.x, lead.t[2] * H - hit.point.z], cache: new Map(), cands: [], idx: 0, moved: false, down: [ev.clientX, ev.clientY, performance.now()], from: lead.t.slice() };
  const under = world.localToWorld(drawnOf(lead, hit.point.x, (lead.grid.hi[1] + lead.t[1]) * H, hit.point.z)).project(camera);
  hand.sOff = [(under.x + 1) / 2 * innerWidth - ev.clientX, (1 - under.y) / 2 * innerHeight - ev.clientY];
}, { capture: true });
canvas.addEventListener('pointermove', (ev) => {
  if (!hand || !ev.isPrimary) return;
  if (!hand.moved) {
    if (Math.hypot(ev.clientX - hand.down[0], ev.clientY - hand.down[1]) < 7) return;
    hand.moved = true;
    settle(hand.skip); // what the lifted body was holding up comes down
  }
  const pt = aim(ev);
  if (!pt) return;
  if (hand.over && hand.over !== hand.shown) { hand.shown = hand.over; showMarks(hand.over, hand.lead); } // the part under the hand shows where it holds
  const ti = 2 * Math.round(pt.x + hand.off[0]), tk = 2 * Math.round(pt.z + hand.off[1]);
  if (!hand.target || hand.target[0] !== ti || hand.target[1] !== tk) retarget(ti, tk);
});
function release(ev) {
  if (!hand || !ev.isPrimary) return;
  controls.enabled = true;
  const h = hand; hand = null;
  if (!h.moved) {
    if (h.fromIcon) bring(h.lead);                       // a tap on a part of a family brings it to the centre
    else if (h.lead.s < 0.5) focus(h.lead.at[0], h.lead.at[1]); // a tap on a small thing brings the centre to it
    else if (h.body.length === 1) turn(h.lead, performance.now() - h.down[2] > 450 ? PITCH : YAW); // a tap turns a part; a long press tips it
    return;
  }
  settle();
  if (h.body.length === 1 && putAway(h.lead)) return;
  const fell = h.body.length === 1 ? balance(h.lead) : 0;
  if (fell) settle();
  const s = seatOf(h.lead), build = buildOf(h.lead);
  say.innerHTML = s.text + (fell ? ' · it tipped over' : '') + (h.body.length > 1 ? ` · carried with ${h.body.length - 1} more` : '') + (build > 1 ? ` · a build of ${build} parts` : '');
  showRub(h.lead, solo(h.lead), h.lead.t, only(h.lead)); showFree(h.lead, s.mask);
  if (s.held) click(s.rubLDU2);
  changed('place', h.lead, { t: h.lead.t.map((v) => v * H), state: s.state, free: s.free, rubLDU2: s.rubLDU2 });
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
  const s = seatOf(p); say.innerHTML = s.text; showFree(p, s.mask);
  changed('turn', p, { state: s.state });
  showMarks(p);
}

// Typing a part number and Enter brings that part from the library. Any of the 23,511 files works
// (the single-file build carries a smaller set).
let typed = '';
addEventListener('keydown', async (ev) => {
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
    hand = { lead: p, body, members: solo(p), skip: only(p), cache: new Map(), cands: [], idx: 0, moved: true };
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
  icon: (id) => { const ic = icons.find((i) => i.id === id); return ic ? { id, family: ic.fam.key, at: ic.pos.slice(), screen: api.project([ic.pos[0], -4, ic.pos[1]]) } : null; },
  marks: (id) => FAM?.marks[id] ?? null,
  view(pos, target) { framed = false; camera.position.set(...pos); controls.target.set(...target); controls.update(); },
  rotations: { IDENTITY, YAW, PITCH, compose: composeRot },
};
window.LegoMorph = api;
addEventListener('error', (ev) => { say.textContent = 'Something broke: ' + (ev.message || 'unknown error'); });
addEventListener('unhandledrejection', (ev) => { say.textContent = 'Something broke: ' + (ev.reason && ev.reason.message || ev.reason); });

// ---------- start ----------
function frame() {
  searchStep(9);
  const now = performance.now();
  for (let i = fading.length - 1; i >= 0; i--) {
    const f = fading[i], k = 1 - (now - f.born) / f.life;
    if (k <= 0) { (f.holder ? fx : f.obj.parent)?.remove(f.holder ?? f.obj); fading.splice(i, 1); continue; }
    if (f.holder) { const o = f.owner, q = o.s ?? 1, g = o.g ?? [0, 0], a = o.at ?? [0, 0]; f.holder.matrix.set(q, 0, 0, g[0] - q * a[0], 0, q, 0, 0, 0, 0, q, g[1] - q * a[1], 0, 0, 0, 1); f.holder.matrixWorldNeedsUpdate = true; }
    if (f.arrow) { f.obj.line.material.opacity = f.obj.cone.material.opacity = Math.min(1, k * 2); } else f.obj.material.opacity = Math.min(1, k * (f.gain ?? 1));
  }
  if (Math.hypot(Fgoal[0] - F[0], Fgoal[1] - F[1]) > 0.4) { F[0] += (Fgoal[0] - F[0]) * 0.16; F[1] += (Fgoal[1] - F[1]) * 0.16; dirty = true; }
  for (const ic of icons) {
    const far = Math.hypot(ic.goal[0] - ic.pos[0], ic.goal[1] - ic.pos[1]);
    if (far > 0.4) { ic.pos[0] += (ic.goal[0] - ic.pos[0]) * 0.2; ic.pos[1] += (ic.goal[1] - ic.pos[1]) * 0.2; placeIcon(ic); } else if (dirty) placeIcon(ic);
  }
  if (dirty) { for (const p of parts) place(p); for (const f of fams) placeLabel(f); dirty = false; }
  controls.update(); renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

api.ready = (async () => {
  let ids = (qs.get('parts') ?? DEFAULT_PARTS).split(',').map((s) => s.trim()).filter(Boolean);
  if (!qs.has('parts')) ids = ids.filter((_, i) => i % (SMALL ? 5 : 2) === 0); // a small pile in the centre: the rest of the library is on the rim
  bulk = true;
  const rand = rng(+(qs.get('seed') ?? 1));
  say.textContent = 'reading parts from the LDraw library…';
  let n = 0;
  for (const id of ids) {
    const res = await add(id, { x: 0, z: 0, spread: 70, rest: true, rand, color: COLORS[Math.floor(rand() * COLORS.length)] });
    if (res.ok) n++;
    say.textContent = `${n} of ${ids.length} parts on the table…`;
    await new Promise((f) => setTimeout(f, 0));
  }
  settle(); bulk = false; regroup();
  say.innerHTML = fams.length
    ? 'The centre is the bench. The rim is the library, in families by what each part was measured to do. Drag a part in, or tap it. Tap a family’s name for more of it.'
    : 'Drag a part onto another. Tap a part to turn it; hold it to tip it over. Drag the table to look around.';
  api.rim = fillRim();
  return true;
})();
