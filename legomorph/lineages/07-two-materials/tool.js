// tool.js — the page: one view, one pointer, the five hand actions, window.LegoMorph.
// No material is named here. What the pointer touches answers.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { World, loadScene, say, ACTIONS } from './world.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
const sceneUrl = new URL(params.get('scene') || 'scene.json', location.href).href;
let world = null;

// ---------- view ----------
const canvas = document.getElementById('world'), answer = document.getElementById('answer');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9e4da);
const camera = new THREE.PerspectiveCamera(32, 1, 10, 6000);
camera.position.set(-300, 250, 780);
const controls = new OrbitControls(camera, canvas);
controls.target.set(-215, 10, 0); controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.update();
scene.add(new THREE.HemisphereLight(0xffffff, 0xb8ad9c, 1.25));
const sun = new THREE.DirectionalLight(0xfff4e2, 2.1);
sun.position.set(-500, 700, 420); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.25;
Object.assign(sun.shadow.camera, { left: -700, right: 700, top: 520, bottom: -520, near: 100, far: 2200 });
scene.add(sun);
// matter lives in the LDraw frame (Y down); the view turns it over
const frame = new THREE.Group(); frame.rotation.x = Math.PI; scene.add(frame);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshStandardMaterial({ color: 0xd9d3c6, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const skin = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0 });
let boxMesh = null, cylMesh = null, heldBoxes = new Set(), heldCyls = new Set(), drawn = '';
function batch(old, geometry, n) {
  if (old && old.instanceMatrix.count >= n) return old;
  if (old) { frame.remove(old); old.dispose(); }
  const mesh = new THREE.InstancedMesh(geometry, skin, Math.ceil(n * 1.3) + 64);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; frame.add(mesh);
  return mesh;
}
const boxGeo = new THREE.BoxGeometry(1, 1, 1), cylGeo = new THREE.CylinderGeometry(1, 1, 1, 20);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0);
function redraw() {
  const sig = world.materials.map(m => m.version).join('.') + ':' + world.rev;
  if (sig === drawn) return;
  drawn = sig;
  const boxes = [], cyls = [];
  for (const m of world.materials) { const s = m.solids(world.load); boxes.push(...s.boxes); cyls.push(...s.cyls); }
  boxMesh = batch(boxMesh, boxGeo, boxes.length); cylMesh = batch(cylMesh, cylGeo, cyls.length);
  heldBoxes = new Set(); heldCyls = new Set();
  boxes.forEach((b, i) => {
    const [x0, y0, z0, x1, y1, z1] = b.box;
    M.compose(P.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Q.identity(), S.set(x1 - x0, y1 - y0, z1 - z0));
    boxMesh.setMatrixAt(i, M); boxMesh.setColorAt(i, C.setHex(b.color));
    if (b.held) heldBoxes.add(i);
  });
  cyls.forEach((c, i) => {
    Q.setFromUnitVectors(UP, P.set(c.n[0], c.n[1], c.n[2]));
    M.compose(P.set(c.p[0] + c.n[0] * c.height / 2, c.p[1] + c.n[1] * c.height / 2, c.p[2] + c.n[2] * c.height / 2), Q, S.set(c.radius, c.height, c.radius));
    cylMesh.setMatrixAt(i, M); cylMesh.setColorAt(i, C.setHex(c.color));
    if (c.held) heldCyls.add(i);
  });
  for (const [mesh, n] of [[boxMesh, boxes.length], [cylMesh, cyls.length]]) {
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere();
  }
}
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 52 : 32; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();
function frameLoop() { if (world) redraw(); controls.update(); renderer.render(scene, camera); requestAnimationFrame(frameLoop); }

// ---------- the pointer is the hand ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function reach(e) { // what is under the pointer, as a point in the matter frame
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects([boxMesh, cylMesh, ground].filter(Boolean), false);
  for (const h of hits) {
    if ((h.object === boxMesh && heldBoxes.has(h.instanceId)) || (h.object === cylMesh && heldCyls.has(h.instanceId))) continue;
    const p = frame.worldToLocal(h.point.clone().addScaledVector(ray.ray.direction, 0.6));
    return { p: [p.x, p.y, p.z], matter: h.object !== ground };
  }
  return null;
}
function show(res, e) {
  if (!res) return;
  answer.textContent = (res.material ? res.material + ': ' : '') + say(res);
  answer.className = res.ok ? '' : 'refused';
  answer.style.left = e.clientX + 'px'; answer.style.top = e.clientY + 'px'; answer.style.opacity = 1;
  clearTimeout(show.t); show.t = setTimeout(() => { answer.style.opacity = 0; }, 1800);
}
let g = null;
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (!world || g) return;
  const hit = reach(e);
  if (!world.load && (!hit || !hit.matter)) return; // open ground and an empty hand: the view turns
  controls.enabled = false; canvas.setPointerCapture(e.pointerId);
  g = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: e.timeStamp, p: hit && hit.p, moved: false, hard: e.button === 2 || e.shiftKey, carrying: !!world.load };
  if (g.carrying) { g.moved = true; if (hit) world.hand('carry', { p: hit.p }); return; }
  g.timer = setTimeout(() => { if (g && !g.moved) { answer.textContent = 'pull'; answer.className = ''; answer.style.left = g.x + 'px'; answer.style.top = g.y + 'px'; answer.style.opacity = 1; } }, 420);
});
canvas.addEventListener('pointermove', e => {
  if (!g || e.pointerId !== g.id) return;
  if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) {
    g.moved = true; clearTimeout(g.timer);
    if (e.timeStamp - g.t0 > 420) g.hard = true; // held still first: the hand pulls
    let res = world.hand(g.hard ? 'pull' : 'take', { p: g.p });
    if (!res.ok && !g.hard) { const harder = world.hand('pull', { p: g.p }); if (harder.ok) res = harder; }
    show(res, e); g.carrying = res.ok && !!world.load;
  }
  if (g.carrying) { const hit = reach(e); if (hit) world.hand('carry', { p: hit.p }); }
});
function letGo(e) {
  if (!g || e.pointerId !== g.id) return;
  clearTimeout(g.timer);
  if (!g.moved) show(world.hand('push', { p: g.p }), e);
  else if (g.carrying && world.load) { const hit = reach(e); show(world.hand('put', hit ? { p: hit.p } : {}), e); }
  g = null; controls.enabled = true;
}
canvas.addEventListener('pointerup', letGo);
canvas.addEventListener('pointercancel', letGo);

// ---------- program interface ----------
const ready = loadScene(sceneUrl).then(loaded => { world = new World(loaded, seed); redraw(); frameLoop(); });
window.LegoMorph = {
  lineage: '07-two-materials',
  ready,
  actions: ACTIONS,
  getState: () => world.getState(),
  apply: op => world.apply(op),
  hand: (action, target) => world.hand(action, target),
  log: () => world.entries.map(e => JSON.parse(JSON.stringify(e))),
  refusals: () => world.refusals.slice(),
  invariants: () => world.invariants(),
  exportLDraw: () => world.exportLDraw(),
  outcomeTable: () => world.outcomeTable(),
  probe: p => world.probe(p),
  describe: () => world.materials.map(m => ({ contract: m.contract, ...m.describe() })),
  moments: () => world.loaded.scene.moments,
  breaker: () => world.tripped,
  replayCheck() { // the log replays to the same state
    const twin = world.fresh().replay(world.entries);
    return { ok: JSON.stringify(twin.getState()) === JSON.stringify(world.getState()), operations: world.entries.length };
  },
  screen(p) { camera.updateMatrixWorld(); scene.updateMatrixWorld(); const v = frame.localToWorld(new THREE.Vector3(...p)).project(camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
  view(position, target) { camera.position.set(...position); controls.target.set(...target); controls.update(); renderer.render(scene, camera); },
};
