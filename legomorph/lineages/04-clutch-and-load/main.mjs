// main.mjs: the hand and the eye of lineage 04. The kernel (kernel.mjs) decides everything;
// this file shows parts, carries one with the pointer, and reports material events as motion and sound.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createKernel } from './kernel.mjs';
import { scanKernelSource } from './scan.mjs';
import { bridge } from './passage.mjs';

const query = new URLSearchParams(location.search);
const seed = Math.floor(Number(query.get('seed'))) || 1;
const getJSON = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

try {
  const material = await getJSON('./material.json');
  const [registry, rules, source] = await Promise.all([getJSON('./parts.subset.json'), getJSON(material.rules), fetch('./kernel.mjs').then((r) => r.text())]);
  const kernel = createKernel({ material, registry, rules, seed, sourceCheck: () => scanKernelSource(source, registry) });
  const view = makeView(kernel, material);
  Object.assign(window.LegoMorph, {
    getState: kernel.getState, apply: kernel.apply, log: kernel.log, invariants: kernel.invariants, exportLDraw: () => kernel.exportLDraw(),
    loads: kernel.loads,               // per bond: {a, aPort, b, bPort, joint, p, demand, capacity, ratio, net, unit:"N", slipped?}
    importLDraw: kernel.importLDraw,   // pure: text -> {parts, bonds} derived from poses alone
    refusals: kernel.refusals, ports: kernel.ports, mass: kernel.mass, deflection: kernel.deflection, check: kernel.check,
    material, seed, view,
    passage: { bridge: () => bridge(kernel.getState()) },
  });
  window.__lm.ok(window.LegoMorph);
  if (query.get('passage') === 'bridge') { // a person may watch the scripted build, then pull a support by hand
    const steps = bridge(kernel.getState()).build;
    let i = 0;
    const next = () => { if (i < steps.length) { kernel.apply(steps[i++].op); setTimeout(next, 260); } };
    setTimeout(next, 600);
  }
} catch (err) {
  window.__lm.fail(err);
  throw err;
}

function makeView(kernel, M) {
  const canvas = document.getElementById('c'), sayEl = document.getElementById('say');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e7e2d6');
  const camera = new THREE.PerspectiveCamera(32, 1, 20, 6000);
  const root = new THREE.Group(); // LDraw frame: Y points down. A half turn about X shows it upright.
  root.rotation.x = Math.PI; scene.add(root);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b09c, 1.15));
  const sun = new THREE.DirectionalLight(0xffffff, 2.0);
  sun.position.set(-320, 760, 420); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -760, right: 760, top: 760, bottom: -760, near: 100, far: 2400 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6; scene.add(sun);

  // ---- the floor: a baseplate with a stud at every lattice point ----
  const P = M.pitch, SR = M.stud.radius, SH = M.stud.height, fy = M.floor.y, Z = M.pile.zone, ext = [Z[0] - 60, Z[1] - 40, Z[2] + 60, 180];
  const plateMat = new THREE.MeshStandardMaterial({ color: '#b8bcb4', roughness: 0.75 });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(ext[2] - ext[0], 8, ext[3] - ext[1]), plateMat);
  plate.position.set((ext[0] + ext[2]) / 2, fy + 4, (ext[1] + ext[3]) / 2); plate.receiveShadow = true; root.add(plate);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ color: '#d9d3c5', roughness: 1 }));
  table.rotation.x = -Math.PI / 2; table.position.y = -(fy + 8); table.receiveShadow = true; scene.add(table);
  {
    const nx = Math.round((ext[2] - ext[0]) / P), nz = Math.round((ext[3] - ext[1]) / P), g = new THREE.CylinderGeometry(SR, SR, SH, 14);
    const im = new THREE.InstancedMesh(g, plateMat, nx * nz), m = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = M.floor.phase[0] + P * Math.round((ext[0] - M.floor.phase[0]) / P + i + 0.5), z = M.floor.phase[1] + P * Math.round((ext[1] - M.floor.phase[1]) / P + j + 0.5);
      im.setMatrixAt(k++, m.makeTranslation(x, fy - SH / 2, z));
    }
    im.receiveShadow = true; root.add(im);
  }

  // ---- one geometry rule for every part: the body box from the registry, a cylinder per stud port ----
  const geoCache = new Map();
  function typeGeo(part) {
    if (geoCache.has(part)) return geoCache.get(part);
    const T = kernel.types.get(part), d = T.bhi.map((v, k) => v - T.blo[k]), c = T.bhi.map((v, k) => (v + T.blo[k]) / 2);
    const box = new THREE.BoxGeometry(d[0], d[1], d[2]); box.translate(c[0], c[1], c[2]);
    const pieces = [box.toNonIndexed()], up = new THREE.Vector3(0, 1, 0);
    for (const s of T.ports) {
      if (s.gender !== 'male') continue;
      const g = new THREE.CylinderGeometry(SR, SR, SH, 18), n = new THREE.Vector3(...s.n);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, n));
      g.translate(s.p[0] + s.n[0] * SH / 2, s.p[1] + s.n[1] * SH / 2, s.p[2] + s.n[2] * SH / 2);
      pieces.push(g.toNonIndexed());
    }
    const merged = new THREE.BufferGeometry();
    for (const name of ['position', 'normal']) {
      const arr = new Float32Array(pieces.reduce((a, g) => a + g.attributes[name].array.length, 0));
      let o = 0;
      for (const g of pieces) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
      merged.setAttribute(name, new THREE.BufferAttribute(arr, 3));
    }
    const out = { mesh: merged, edges: new THREE.EdgesGeometry(box, 30) };
    geoCache.set(part, out);
    return out;
  }
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 });
  const m4 = new THREE.Matrix4();
  const quatOf = (r) => new THREE.Quaternion().setFromRotationMatrix(m4.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1));
  const objs = new Map(), meshes = [];
  for (const p of kernel.getState().parts) {
    const g = typeGeo(p.part), grp = new THREE.Group();
    const mesh = new THREE.Mesh(g.mesh, new THREE.MeshStandardMaterial({ color: M.colors[p.color] || '#999999', roughness: 0.42, metalness: 0.02 }));
    mesh.castShadow = mesh.receiveShadow = true; mesh.userData.id = p.id;
    grp.add(mesh, new THREE.LineSegments(g.edges, edgeMat));
    grp.position.set(...p.t); grp.quaternion.copy(quatOf(p.r)); root.add(grp); meshes.push(mesh);
    objs.set(p.id, { id: p.id, grp, mesh, pos: new THREE.Vector3(...p.t), quat: quatOf(p.r), fall: null, marks: [], shake: 0, where: p.where });
  }

  // ---- sound: every sound is a material event ----
  let ac = null;
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  function noise(dur, freq, qv, gain, when = 0, type = 'bandpass') {
    if (!ac) return;
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = qv; g.gain.value = gain;
    s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + when);
  }
  const sound = {
    click: () => { noise(0.035, 2600, 3, 0.5); noise(0.05, 900, 4, 0.3, 0.004); },       // a bond forms
    pop: () => { noise(0.05, 1500, 2, 0.4); },                                           // a bond breaks in the hand
    scrape: () => { noise(0.09, 3800, 0.8, 0.07); },                                     // a part leaves the pile
    thud: () => { noise(0.08, 240, 1.5, 0.5); },                                         // a refusal: something is in the way
    creak: (level) => { for (let i = 0; i < 5 + Math.round(level * 6); i++) noise(0.03, 300 + 500 * level + 90 * i, 9, 0.25, i * (0.07 - 0.03 * Math.min(1, level)) + Math.random() * 0.01); }, // a bond near its limit
    clatter: (n) => { for (let i = 0; i < Math.min(8, 2 + n * 2); i++) noise(0.06, 1200 + Math.random() * 2400, 2, 0.35, i * 0.045 + Math.random() * 0.03); }, // parts land in the pile
  };

  // ---- display poses follow the kernel state; the elastic deflection of the load model is shown as it is ----
  const creakAt = M.clutch.creak_ratio, markMat = (o) => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: o });
  let phaseA = null, lastMax = 0, lastPoses = new Map(kernel.getState().parts.map((p) => [p.id, p])), carry = null;
  const api = { hold: false, strainMs: 650, settled: true, maxRatio: 0 };
  function poseOf(t, r, d) {
    const pos = new THREE.Vector3(...t), quat = quatOf(r);
    if (d) {
      const rel = [t[0] - d.c[0], t[1] - d.c[1], t[2] - d.c[2]], w = d.w;
      pos.add(new THREE.Vector3(d.u[0] + w[1] * rel[2] - w[2] * rel[1], d.u[1] + w[2] * rel[0] - w[0] * rel[2], d.u[2] + w[0] * rel[1] - w[1] * rel[0]));
      const a = Math.hypot(w[0], w[1], w[2]);
      if (a > 1e-9) quat.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(w[0] / a, w[1] / a, w[2] / a), a));
    }
    return { pos, quat };
  }
  function setMarks(loads, poses) { // the seam of a strained bond whitens, on the part that holds the socket
    for (const o of objs.values()) { for (const m of o.marks) { o.grp.remove(m); m.geometry.dispose(); } o.marks = []; o.strain = 0; }
    let max = 0;
    for (const l of loads) {
      max = Math.max(max, l.ratio);
      if (l.ratio < creakAt) continue;
      const o = objs.get(l.b), B = poses.get(l.b);
      if (!o || !B) continue;
      const rel = [l.p[0] - B.t[0], l.p[1] - B.t[1], l.p[2] - B.t[2]], r = B.r;
      const lp = [r[0] * rel[0] + r[3] * rel[1] + r[6] * rel[2], r[1] * rel[0] + r[4] * rel[1] + r[7] * rel[2], r[2] * rel[0] + r[5] * rel[1] + r[8] * rel[2]];
      const nl = [Math.abs(r[3]), Math.abs(r[4]), Math.abs(r[5])]; // the socket axis in part space (world Y for an upright seam)
      const dims = nl.map((v) => (v > 0.5 ? 1.2 + 2.4 * Math.min(1.3, l.ratio) : P + 1.0));
      const m = new THREE.Mesh(new THREE.BoxGeometry(dims[0], dims[1], dims[2]), markMat(Math.min(1, 0.25 + 0.75 * (l.ratio - creakAt) / (1 - creakAt))));
      m.position.set(lp[0], lp[1], lp[2]); o.grp.add(m); o.marks.push(m); o.strain = Math.max(o.strain, l.ratio);
    }
    return max;
  }
  function sync(events) {
    const st = kernel.getState(), defl = kernel.deflection(), poses = new Map(st.parts.map((p) => [p.id, p]));
    const fell = new Set((events || []).filter((e) => e.op === 'fall').map((e) => e.id));
    for (const p of st.parts) {
      const o = objs.get(p.id);
      o.where = p.where;
      if (carry && carry.id === p.id && p.where === 'hand') continue;
      const t = p.where === 'hand' ? [p.t[0], p.t[1] - 44, p.t[2] - 70] : p.t, tg = poseOf(t, p.r, p.where === 'build' ? defl[p.id] : null);
      if (fell.has(p.id) || (p.where === 'pile' && o.pos.distanceTo(tg.pos) > 1)) o.fall = { from: o.grp.position.clone(), q0: o.grp.quaternion.clone(), s: 0, dur: Math.max(0.16, Math.sqrt(Math.abs(tg.pos.y - o.grp.position.y) / 900)), loud: fell.has(p.id) };
      o.pos.copy(tg.pos); o.quat.copy(tg.quat);
    }
    const max = setMarks(kernel.loads(), poses);
    if (max >= creakAt && max > lastMax + 0.02) { sound.creak(Math.min(1, max)); for (const o of objs.values()) if (o.strain >= creakAt) o.shake = 1; }
    if (fell.size) setTimeout(() => sound.clatter(fell.size), 180);
    lastMax = max; api.maxRatio = max; lastPoses = poses;
  }
  kernel.subscribe(({ op, result, events, before }) => {
    audio();
    if (op.op === 'press' && result.bonds) sound.click();
    if (op.op === 'pull') sound.pop();
    if (op.op === 'pick') sound.scrape();
    if (before && events.some((e) => e.op === 'letgo')) { // show the strained state the model computed, then let go
      const poses = new Map(lastPoses);
      if (op.op === 'press') poses.set(op.id, { id: op.id, t: op.t, r: op.r });
      for (const id of Object.keys(before.defl)) { const p = poses.get(id), o = objs.get(id), tg = poseOf(p.t, p.r, before.defl[id]); o.pos.copy(tg.pos); o.quat.copy(tg.quat); o.where = 'build'; }
      if (op.op !== 'press') { const o = objs.get(op.id), p = kernel.getState().parts.find((x) => x.id === op.id); if (!(carry && carry.id === op.id)) o.pos.set(p.t[0], p.t[1] - 44, p.t[2] - 70); }
      const max = setMarks(before.loads, poses);
      sound.creak(1); for (const o of objs.values()) if (o.strain >= creakAt) o.shake = 1;
      api.maxRatio = max; lastMax = max;
      phaseA = { t: 0, events };
    } else { phaseA = null; sync(events); }
  });

  // ---- the hand: one pointer, no modes. Drag a part to take it; release it on studs to press it. ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), fy);
  const TURN = [0, 0, 1, 0, 1, 0, -1, 0, 0];
  const mm = (a, b) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]));
  const squared = (r) => { const s = r.map(Math.round); const det = s[0] * (s[4] * s[8] - s[5] * s[7]) - s[1] * (s[3] * s[8] - s[5] * s[6]) + s[2] * (s[3] * s[7] - s[4] * s[6]); return det === 1 ? s : [1, 0, 0, 0, 1, 0, 0, 0, 1]; };
  let grab = null, sayTimer = 0, sayAt = null;
  function aim(ev) { const b = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - b.left) / b.width) * 2 - 1, -((ev.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
  function say(text, at) { sayEl.textContent = text; sayAt = at.slice(); sayEl.style.opacity = 1; clearTimeout(sayTimer); sayTimer = setTimeout(() => { sayEl.style.opacity = 0; }, 2600); }
  function seatUnder(ev) { // where would the carried part sit if the hand let go here?
    aim(ev);
    const hits = ray.intersectObjects(meshes.filter((m) => m.userData.id !== carry.id), false), v = new THREE.Vector3();
    let h = null, ys = fy;
    if (hits.length) { h = hits[0].point; const o = objs.get(hits[0].object.userData.id); if (o.where === 'build') ys = kernel.box(o.id).body.lo[1]; } else if (ray.ray.intersectPlane(floorPlane, v)) h = v;
    if (!h) return;
    const hx = h.x, hz = -h.z, bx = kernel.box(carry.id, carry.r), t0 = kernel.getState().parts.find((p) => p.id === carry.id).t;
    const rel = { lo: bx.body.lo.map((v2, k) => v2 - t0[k]), hi: bx.body.hi.map((v2, k) => v2 - t0[k]) }, cx = (rel.lo[0] + rel.hi[0]) / 2, cz = (rel.lo[2] + rel.hi[2]) / 2;
    const sock = kernel.types.get(carry.part).ports.find((p) => p.gender === 'female').p, r = carry.r, ox = r[0] * sock[0] + r[1] * sock[1] + r[2] * sock[2], oz = r[6] * sock[0] + r[7] * sock[1] + r[8] * sock[2];
    const ph = M.floor.phase, t = [ph[0] + P * Math.round((hx - cx + ox - ph[0]) / P) - ox, ys - rel.hi[1], ph[1] + P * Math.round((hz - cz + oz - ph[1]) / P) - oz];
    const chk = kernel.check({ op: 'press', id: carry.id, t, r: carry.r }), o = objs.get(carry.id);
    carry.t = t; carry.chk = chk; carry.free = [hx - cx, ys - rel.hi[1] - 22, hz - cz];
    if (chk.ok) o.pos.set(t[0], t[1] - 5, t[2]); else o.pos.set(...carry.free);
    o.quat.copy(quatOf(carry.r));
  }
  canvas.addEventListener('pointerdown', (ev) => {
    audio();
    if (grab || carry) { if (carry) turnCarried(ev); return; }
    aim(ev);
    const hits = ray.intersectObjects(meshes, false);
    if (!hits.length) return;
    controls.enabled = false;
    grab = { id: hits[0].object.userData.id, x: ev.clientX, y: ev.clientY, pointer: ev.pointerId, pull: false };
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic pointers have no capture */ }
  }, true);
  canvas.addEventListener('pointermove', (ev) => {
    if (carry && ev.pointerId === carry.pointer) { seatUnder(ev); return; }
    if (!grab || ev.pointerId !== grab.pointer) return;
    const d = Math.hypot(ev.clientX - grab.x, ev.clientY - grab.y);
    if (d < (grab.pull ? 20 : 6)) return;
    let res = kernel.apply({ op: grab.pull ? 'pull' : 'pick', id: grab.id });
    if (!res.ok && !grab.pull && res.refusedBy === 'P4') { grab.pull = true; objs.get(grab.id).shake = 0.6; return; } // the clutch resists; a longer tug pulls it out
    if (!res.ok) { say(res.reason, kernel.getState().parts.find((p) => p.id === grab.id).t); sound.thud(); grab = null; return; }
    const p = kernel.getState().parts.find((x) => x.id === grab.id);
    carry = { id: grab.id, part: p.part, pointer: grab.pointer, r: squared(p.r) }; grab = null; canvas.style.cursor = 'grabbing';
    seatUnder(ev);
  });
  function turnCarried(ev) { carry.r = mm(TURN, carry.r); kernel.apply({ op: 'turn', id: carry.id, r: carry.r }); if (ev) seatUnder(Object.assign({}, { clientX: carry.lx, clientY: carry.ly })); }
  canvas.addEventListener('pointermove', (ev) => { if (carry && ev.pointerId === carry.pointer) { carry.lx = ev.clientX; carry.ly = ev.clientY; } }, true);
  window.addEventListener('keydown', (ev) => { if (carry && (ev.key === 'r' || ev.key === 'R' || ev.key === ' ')) turnCarried(ev); });
  canvas.addEventListener('wheel', (ev) => { if (carry) { ev.preventDefault(); ev.stopImmediatePropagation(); turnCarried(ev); } }, { capture: true, passive: false });
  function release(ev) {
    controls.enabled = true; canvas.style.cursor = 'grab';
    if (grab && ev.pointerId === grab.pointer) { // a tap: a loose part turns a quarter where it lies
      const p = kernel.getState().parts.find((x) => x.id === grab.id);
      if (p.where === 'pile' && kernel.apply({ op: 'pick', id: p.id }).ok) { kernel.apply({ op: 'turn', id: p.id, r: mm(TURN, p.r) }); kernel.apply({ op: 'drop', id: p.id, t: p.t }); }
      grab = null; return;
    }
    if (!carry || ev.pointerId !== carry.pointer) return;
    const c = carry; carry = null;
    if (c.t) {
      const res = kernel.apply({ op: 'press', id: c.id, t: c.t, r: c.r });
      if (res.ok) return;
      say(res.reason, c.free); sound.thud(); // the refusal names its property; the part falls back to the pile
    }
    kernel.apply({ op: 'drop', id: c.id, t: c.free || undefined });
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 20, 105); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 200; controls.maxDistance = 3000;
  function fit() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect), tall = camera.aspect < 1;
    const dist = Math.max(1120, Math.min(2300, (tall ? 380 : 590) / Math.tan(half)));
    const dir = (tall ? new THREE.Vector3(0, 0.8, 0.6) : new THREE.Vector3(0, 0.5, 0.866)).normalize(); // a tall screen looks more steeply down
    camera.position.copy(controls.target).addScaledVector(dir, dist); camera.updateProjectionMatrix(); controls.update();
  }
  window.addEventListener('resize', fit); fit();

  // ---- frame loop ----
  const tmp = new THREE.Vector3();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (phaseA) { phaseA.t += dt * 1000; if (!api.hold && phaseA.t >= api.strainMs) { const ev = phaseA.events; phaseA = null; sync(ev); } }
    let moving = !!phaseA && !api.hold;
    const k = 1 - Math.exp(-dt * 20);
    for (const o of objs.values()) {
      if (o.fall) { // P6: a loose part falls; gravity along +Y of the LDraw frame
        o.fall.s = Math.min(1, o.fall.s + dt / o.fall.dur);
        const s = o.fall.s, bounce = s > 0.8 ? Math.sin((s - 0.8) / 0.2 * Math.PI) * 4 : 0;
        o.grp.position.set(o.fall.from.x + (o.pos.x - o.fall.from.x) * s, o.fall.from.y + (o.pos.y - o.fall.from.y) * Math.min(1, s / 0.8) ** 2 - bounce, o.fall.from.z + (o.pos.z - o.fall.from.z) * s);
        o.grp.quaternion.slerpQuaternions(o.fall.q0, o.quat, s);
        if (s >= 1) o.fall = null;
        moving = true; continue;
      }
      if (o.grp.position.distanceTo(o.pos) > 0.02 || o.grp.quaternion.angleTo(o.quat) > 0.0005) moving = true;
      o.grp.position.lerp(o.pos, k); o.grp.quaternion.slerp(o.quat, k);
      if (o.shake > 0.01) { o.shake *= Math.exp(-dt * 5); o.grp.position.y += Math.sin(now * 0.09) * 0.5 * o.shake; moving = true; }
    }
    api.settled = !moving;
    controls.update();
    renderer.render(scene, camera);
    if (sayAt && sayEl.style.opacity !== '0') { tmp.set(sayAt[0], -sayAt[1], -sayAt[2]).project(camera); sayEl.style.left = ((tmp.x + 1) / 2 * window.innerWidth) + 'px'; sayEl.style.top = ((1 - tmp.y) / 2 * window.innerHeight) + 'px'; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  api.idle = () => new Promise((ok) => { const t0 = performance.now(); const tick = () => (api.settled && performance.now() - t0 > 120) || performance.now() - t0 > 6000 ? ok() : requestAnimationFrame(tick); tick(); });
  api.camera = camera; api.controls = controls;
  api.screenOf = (t) => { const v = new THREE.Vector3(t[0], -t[1], -t[2]).project(camera); return [(v.x + 1) / 2 * window.innerWidth, (1 - v.y) / 2 * window.innerHeight]; };
  return api;
}
