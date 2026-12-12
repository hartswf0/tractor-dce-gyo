// Lego Morph, solid bench.
// Every part is read from the LDraw library as raw triangles and turned into a solid. The only rules are:
// solids never share volume, touching skins rub, and a part is held when touching skins block its way.
// There is no stud table, no port list, and no grid. The table is blank.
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
    if (Math.hypot(t[0], t[2]) * H > 820) continue; // stay on the table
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
camera.position.set(240, 360, 400);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 10, 0); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 60; controls.maxDistance = 3000;
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8375, 1.15));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(180, 420, 260); scene.add(sun);
const table = new THREE.Mesh(new THREE.CircleGeometry(900, 96), new THREE.MeshStandardMaterial({ color: 0xcfc9ba, roughness: 1 }));
table.rotation.x = -Math.PI / 2; table.position.y = -0.3; scene.add(table);
const world = new THREE.Group(); world.rotation.x = Math.PI; scene.add(world); // LDraw: y down
const fx = new THREE.Group(); world.add(fx);

// Until the builder moves the camera, it stands far enough back for the whole pile to fit the screen's width.
let framed = true;
let pileR = 120;
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (framed) {
    const half = Math.tan(camera.fov * Math.PI / 360);
    const need = pileR * Math.max(0.95 / (half * camera.aspect), 0.76 / half); // wide enough and deep enough for the pile
    camera.position.sub(controls.target).setLength(Math.max(420, need)).add(controls.target);
  }
}
controls.addEventListener('start', () => { framed = false; });
addEventListener('resize', resize); resize();

function place(p) {
  const m = ROTATIONS[p.rot].m;
  p.mesh.matrix.set(m[0][0], m[0][1], m[0][2], p.t[0] * H, m[1][0], m[1][1], m[1][2], p.t[1] * H, m[2][0], m[2][1], m[2][2], p.t[2] * H, 0, 0, 0, 1);
  p.mesh.matrixWorldNeedsUpdate = true;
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
    return { id: part.id, desc: part.desc, base: voxelize(part.tris, H), grids: new Map(), geometry, edges };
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
function showRub(members, t, skip) {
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
  pts.renderOrder = 5; fx.add(pts); fading.push({ obj: pts, born: performance.now(), life: 1500 });
}
function showFree(p, mask) {
  const c = [(p.grid.lo[0] + p.grid.hi[0]) / 2 + p.t[0], (p.grid.lo[1] + p.grid.hi[1]) / 2 + p.t[1], (p.grid.lo[2] + p.grid.hi[2]) / 2 + p.t[2]].map((v) => v * H);
  for (let d = 0; d < 6; d++) {
    if (mask & (1 << d)) continue;
    const half = Math.abs(DIRV[d][0]) * (p.grid.hi[0] - p.grid.lo[0]) + Math.abs(DIRV[d][1]) * (p.grid.hi[1] - p.grid.lo[1]) + Math.abs(DIRV[d][2]) * (p.grid.hi[2] - p.grid.lo[2]);
    const a = new THREE.ArrowHelper(new THREE.Vector3(...DIRV[d]), new THREE.Vector3(...c).addScaledVector(new THREE.Vector3(...DIRV[d]), half * H / 2 + 2), 16, 0x1d1b17, 6, 4);
    a.line.material.transparent = a.cone.material.transparent = true; a.line.material.depthTest = a.cone.material.depthTest = false; a.renderOrder = 6;
    fx.add(a); fading.push({ obj: a, born: performance.now(), life: 1800, arrow: true });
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

function changed(op, p, extra) { rev++; events.push({ rev, op, uid: p && p.uid, part: p && p.id, ...extra }); if (events.length > 400) events.shift(); syncSubstrate(); }
function stateOf(p) { return { uid: p.uid, part: p.id, desc: p.desc, rot: ROTATIONS[p.rot].m.flat(), t: p.t.map((v) => v * H) }; }
function syncSubstrate() {
  document.getElementById('legomorph-substrate').textContent = JSON.stringify({ protocol: 'legomorph-solid/0', units: 'LDU', up: '-y', cell: H, rev, parts: parts.map(stateOf) });
}

// ---------- the hand ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let hand = null; // {lead, body, members, skip, plane, off, cache, cands, idx, target, pose, moved, down}
function pick(ev) {
  ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(parts.map((p) => p.mesh.children[0]), false)[0];
  return hit ? { part: hit.object.parent.userData.part, point: world.worldToLocal(hit.point.clone()) } : null;
}
function planePoint(ev, y) {
  ndc.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), y); // world plane at LDraw height y  (three y = -LDraw y)
  const v = new THREE.Vector3();
  return ray.ray.intersectPlane(pl, v) ? world.worldToLocal(v) : null;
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
  if (hit) return world.worldToLocal(hit.point.clone());
  const v = new THREE.Vector3();
  return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v) ? world.worldToLocal(v) : null;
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
  for (let i = 0; i < hand.body.length; i++) { const q = hand.body[i], d = hand.members[i].d; q.t = [t[0] + d[0], t[1] + d[1], t[2] + d[2]]; place(q); }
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
  if (!hit) {
    const now = performance.now();
    if (lastBare && now - lastBare[2] < 380 && Math.hypot(ev.clientX - lastBare[0], ev.clientY - lastBare[1]) < 28) {
      lastBare = null;
      const pt = planePoint(ev, 0);
      if (pt) { ev.stopImmediatePropagation(); pour(pt.x, pt.z); }
    } else lastBare = [ev.clientX, ev.clientY, now];
    return;
  }
  ev.stopImmediatePropagation(); // the camera does not turn while a part is in the hand
  controls.enabled = false; canvas.setPointerCapture(ev.pointerId);
  const lead = hit.part, body = carryBody(lead);
  hand = { lead, body, members: body.map((q) => ({ g: q.grid, d: [q.t[0] - lead.t[0], q.t[1] - lead.t[1], q.t[2] - lead.t[2]] })), skip: new Set(body.map((q) => q.uid)),
    off: [lead.t[0] * H - hit.point.x, lead.t[2] * H - hit.point.z], cache: new Map(), cands: [], idx: 0, moved: false, down: [ev.clientX, ev.clientY, performance.now()], from: lead.t.slice() };
  const under = world.localToWorld(new THREE.Vector3(hit.point.x, (lead.grid.hi[1] + lead.t[1]) * H, hit.point.z)).project(camera);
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
  const ti = 2 * Math.round(pt.x + hand.off[0]), tk = 2 * Math.round(pt.z + hand.off[1]);
  if (!hand.target || hand.target[0] !== ti || hand.target[1] !== tk) retarget(ti, tk);
});
function release(ev) {
  if (!hand || !ev.isPrimary) return;
  controls.enabled = true;
  const h = hand; hand = null;
  if (!h.moved) { // a tap turns a single part; a long press tumbles it
    if (h.body.length === 1) turn(h.lead, performance.now() - h.down[2] > 450 ? PITCH : YAW);
    return;
  }
  settle();
  const fell = h.body.length === 1 ? balance(h.lead) : 0;
  if (fell) settle();
  const s = seatOf(h.lead), build = buildOf(h.lead);
  say.innerHTML = s.text + (fell ? ' · it tipped over' : '') + (h.body.length > 1 ? ` · carried with ${h.body.length - 1} more` : '') + (build > 1 ? ` · a build of ${build} parts` : '');
  showRub(solo(h.lead), h.lead.t, only(h.lead)); showFree(h.lead, s.mask);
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
  project(t) { const v = world.localToWorld(new THREE.Vector3(...t)).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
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
    if (k <= 0) { fx.remove(f.obj); fading.splice(i, 1); continue; }
    if (f.arrow) { f.obj.line.material.opacity = f.obj.cone.material.opacity = Math.min(1, k * 2); } else f.obj.material.opacity = k;
  }
  controls.update(); renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

api.ready = (async () => {
  let ids = (qs.get('parts') ?? DEFAULT_PARTS).split(',').map((s) => s.trim()).filter(Boolean);
  if (!qs.has('parts') && Math.min(innerWidth, innerHeight) < 600) ids = ids.filter((_, i) => i % 3 !== 2); // a smaller pile on a small screen
  const rand = rng(+(qs.get('seed') ?? 1));
  say.textContent = 'reading parts from the LDraw library…';
  let n = 0;
  for (const id of ids) {
    const res = await add(id, { x: 0, z: 0, spread: 70, rest: true, rand, color: COLORS[Math.floor(rand() * COLORS.length)] });
    if (res.ok) n++;
    pileR = Math.max(pileR, ...parts.slice(-1).map((p) => Math.hypot(p.t[0], p.t[2]) * H + 40)); resize();
    say.textContent = `${n} of ${ids.length} parts on the table…`;
    await new Promise((f) => setTimeout(f, 0));
  }
  settle();
  say.innerHTML = `Drag a part onto another. Tap a part to turn it; hold it to tip it over. Drag the table to look around. Tap the bare table twice for more parts${PACK ? '' : ', or type a part number'}.`;
  return true;
})();
