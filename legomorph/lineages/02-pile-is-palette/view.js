// view.js — the table, the hand, and the eye for lineage 02-pile-is-palette.
// One pointer handler. No palette, no menu, no panel. Every part is drawn from the same
// record at every distance; a far part is small only because the camera is far from it.
// All material decisions are made by kernel.js; this file proposes poses and shows answers.
import * as THREE from 'three';
import { createKernel, math } from './kernel.js';

try {
  await boot();
} catch (err) {
  console.error(err);
  window.__lmFail(err);
}

async function boot() {
  const q = new URLSearchParams(location.search);
  const seed = Number(q.get('seed')) || 1;
  const [data, compat, geomBuf, kernelSrc, viewSrc] = await Promise.all([
    fetch('./parts.json').then(r => r.json()),
    fetch('../../../ldraw-affordance/library/compatibility.json').then(r => r.json()),
    fetch('./geom.bin').then(r => r.arrayBuffer()),
    fetch('./kernel.js').then(r => r.text()),
    fetch('./view.js').then(r => r.text()),
  ]);
  const K = createKernel(data, compat, { seed, sources: { 'kernel.js': kernelSrc, 'view.js': viewSrc } });
  const TABLE = K.table;

  // ---------- scene ----------
  const canvas = document.getElementById('c'), sayEl = document.getElementById('say');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#24211e');
  // LDraw frame (Y down) inside a group turned half a turn about X: three's Y is up.
  const world = new THREE.Group();
  world.rotation.x = Math.PI;
  scene.add(world);
  const toT = p => new THREE.Vector3(p[0], -p[1], -p[2]);
  const toL = v => [v.x, -v.y, -v.z];

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a8f80, 1.5));
  const sun = new THREE.DirectionalLight(0xfff4e6, 2.6);
  sun.position.set(-420, 900, 520);
  sun.target.position.set(0, 0, -120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -760, right: 760, top: 760, bottom: -760, near: 100, far: 2400 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const tw = TABLE.x1 - TABLE.x0, td = TABLE.z1 - TABLE.z0, tcx = (TABLE.x0 + TABLE.x1) / 2, tcz = (TABLE.z0 + TABLE.z1) / 2;
  const tableMat = new THREE.MeshStandardMaterial({ color: '#b9ae9c', roughness: 0.92 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(tw + 40, 30, td + 40), tableMat);
  slab.position.copy(toT([tcx, 15, tcz])); slab.receiveShadow = true; scene.add(slab);
  const rimMat = new THREE.MeshStandardMaterial({ color: '#8d8371', roughness: 0.9 });
  for (const [w, d, x, z] of [[tw + 40, 10, tcx, TABLE.z0 - 15], [tw + 40, 10, tcx, TABLE.z1 + 15], [10, td + 20, TABLE.x0 - 15, tcz], [10, td + 20, TABLE.x1 + 15, tcz]]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w, 12, d), rimMat);
    rim.position.copy(toT([x, -6, z])); rim.castShadow = rim.receiveShadow = true; scene.add(rim);
  }

  // ---------- parts: one instanced mesh per registry record, one material for all ----------
  const plastic = new THREE.MeshStandardMaterial({ roughness: 0.36, metalness: 0.0, side: THREE.DoubleSide });
  const st = K.getState();
  const geoms = {}, meshes = {}, counts = {};
  for (const p of st.parts) counts[p.part] = (counts[p.part] || 0) + 1;
  for (const k of Object.keys(counts)) {
    const g = data.parts[k].geom, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(geomBuf, g.pos, g.tris * 9), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(geomBuf, g.nrm, g.tris * 9), 3, true));
    geoms[k] = geo;
    const m = new THREE.InstancedMesh(geo, plastic, counts[k]);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    meshes[k] = m; world.add(m);
  }
  const M4 = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1);
  const quatOf = r => new THREE.Quaternion().setFromRotationMatrix(M4.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1));
  const views = new Map(), next = {};
  for (const p of st.parts) {
    const idx = next[p.part] = (next[p.part] || 0), mesh = meshes[p.part];
    next[p.part]++;
    const v = { id: p.id, part: p.part, mesh, idx, pos: new THREE.Vector3(...p.t), quat: quatOf(p.r), key: '', tw: null, shake: 0 };
    v.key = p.t.join() + '|' + p.r.join();
    mesh.setColorAt(idx, new THREE.Color(data.colours[p.color] ? data.colours[p.color].hex : '#888888'));
    mesh.setMatrixAt(idx, M4.compose(v.pos, v.quat, ONE));
    views.set(p.id, v);
  }
  for (const k in meshes) { meshes[k].instanceMatrix.needsUpdate = true; meshes[k].instanceColor.needsUpdate = true; }

  // ---------- cue: where the press will land, and which ports will meet ----------
  const ghost = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false }));
  ghost.visible = false; ghost.matrixAutoUpdate = false; ghost.renderOrder = 5; world.add(ghost);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthTest: false }));
  edge.visible = false; edge.matrixAutoUpdate = false; edge.renderOrder = 6; world.add(edge);
  const ringGeo = new THREE.RingGeometry(6.6, 9.4, 28); ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide });
  const rings = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(ringGeo, ringMat); m.visible = false; m.renderOrder = 7; world.add(m); return m; });
  const hoverBox = new THREE.LineSegments(edge.geometry, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
  hoverBox.visible = false; hoverBox.matrixAutoUpdate = false; world.add(hoverBox);
  const palm = new THREE.Mesh(new THREE.CircleGeometry(K.handRadius, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a1512, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  palm.visible = false; world.add(palm);
  let ringsUntil = 0;
  function boxMatrix(t, r, box) {
    const c = [(box[0] + box[3]) / 2, (box[1] + box[4]) / 2, (box[2] + box[5]) / 2], wc = math.mv(r, c);
    const m = new THREE.Matrix4().set(r[0], r[1], r[2], t[0] + wc[0], r[3], r[4], r[5], t[1] + wc[1], r[6], r[7], r[8], t[2] + wc[2], 0, 0, 0, 1);
    return m.multiply(new THREE.Matrix4().makeScale(box[3] - box[0], box[4] - box[1], box[5] - box[2]));
  }
  function showRings(list, colour) {
    ringMat.color.set(colour);
    rings.forEach((m, i) => { m.visible = i < list.length; if (m.visible) m.position.set(list[i][0], list[i][1] - 0.8, list[i][2]); });
  }
  function clearCue() { ghost.visible = edge.visible = false; if (performance.now() > ringsUntil) showRings([], 0xffffff); }

  // ---------- camera ----------
  const camera = new THREE.PerspectiveCamera(30, 1, 20, 9000);
  const cam = { az: 0, el: 0.8, dist: 2000, fit: 2000, target: new THREE.Vector3(0, 0, -tcz), home: new THREE.Vector3(0, 0, -tcz) };
  function placeCamera() {
    const c = Math.cos(cam.el);
    camera.position.set(cam.target.x + cam.dist * Math.sin(cam.az) * c, cam.target.y + cam.dist * Math.sin(cam.el), cam.target.z + cam.dist * Math.cos(cam.az) * c);
    camera.lookAt(cam.target);
    camera.updateMatrixWorld();
  }
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    cam.el = w >= h ? 0.80 : 1.02;
    const pts = [];
    for (const x of [TABLE.x0 - 20, TABLE.x1 + 20]) for (const z of [TABLE.z0 - 20, TABLE.z1 + 20]) pts.push(toT([x, 0, z]), toT([x, z > 0 ? -150 : -60, z]));
    const zoom = cam.dist / cam.fit;
    for (let d = 400; d < 9000; d *= 1.02) {
      cam.dist = d; placeCamera();
      if (pts.every(p => { const n = p.clone().project(camera); return Math.abs(n.x) < 0.97 && Math.abs(n.y) < 0.95; })) break;
    }
    cam.fit = cam.dist; cam.dist = cam.fit * Math.min(1.5, Math.max(0.25, zoom || 1));
    placeCamera();
  }
  fit();
  window.addEventListener('resize', fit);

  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function rayAt(x, y) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return { o: toL(raycaster.ray.origin), d: toL(raycaster.ray.direction) };
  }
  function planeHit(ray, y) { // LDraw horizontal plane
    if (Math.abs(ray.d[1]) < 1e-6) return null;
    const t = (y - ray.o[1]) / ray.d[1];
    return t > 0 ? [ray.o[0] + ray.d[0] * t, y, ray.o[2] + ray.d[2] * t] : null;
  }
  const onTable = p => p && p[0] >= TABLE.x0 && p[0] <= TABLE.x1 && p[2] >= TABLE.z0 && p[2] <= TABLE.z1;
  function pointAt(x, y) { // what the hand points at: a part, the bare table, or nothing
    const ray = rayAt(x, y), hit = K.raycast(ray.o, ray.d), tp = planeHit(ray, K.floor.y);
    if (hit) return { ray, part: hit, table: null };
    return { ray, part: null, table: onTable(tp) ? tp : null };
  }
  function project(p) {
    const n = toT(p).project(camera), rect = canvas.getBoundingClientRect();
    return { x: rect.left + (n.x + 1) / 2 * rect.width, y: rect.top + (1 - n.y) / 2 * rect.height };
  }

  // ---------- sound: only material events make a sound ----------
  let ac = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function noise(dur, freq, qv, gain, when = 0) {
    if (!ac) return;
    const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = qv; g.gain.value = gain;
    src.connect(f).connect(g).connect(ac.destination); src.start(ac.currentTime + when);
  }
  const sound = {
    click() { noise(0.035, 3200, 1.2, 0.5); noise(0.05, 900, 2, 0.35, 0.012); },
    knock() { noise(0.09, 260, 1.5, 0.6); },
    thud(n = 1) { for (let i = 0; i < Math.min(n, 5); i++) noise(0.08, 420 + 180 * Math.random(), 1, 0.28, 0.16 + i * 0.05 + Math.random() * 0.04); },
    scrape() { noise(0.07, 1800 + 900 * Math.random(), 0.8, 0.07); },
    lift() { noise(0.03, 1500, 1, 0.12); },
  };

  // ---------- the answer of the material, next to the hand ----------
  let sayUntil = 0;
  function say(text, x, y, refused, hold) {
    sayEl.textContent = text;
    sayEl.className = refused ? 'no' : '';
    const w = sayEl.offsetWidth, vw = window.innerWidth;
    sayEl.style.transform = `translate(${Math.round(Math.max(6, Math.min(vw - w - 6, x - w / 2)))}px, ${Math.round(Math.max(6, y - 74))}px)`;
    sayEl.style.opacity = 1;
    sayUntil = hold ? performance.now() + hold : Infinity;
  }
  const hush = () => { sayUntil = 0; };

  // ---------- one path for every accepted or refused operation ----------
  function act(op) {
    const res = K.apply(op);
    if (res.ok && res.bonds && res.bonds.length) { showRings(res.bonds.map(b => b.p), 0xffffff); ringsUntil = performance.now() + 420; }
    return res;
  }

  // ---------- the hand ----------
  const pointers = new Map();
  let mode = null, carry = null, stirAt = null, lastNo = { id: null, at: 0 }, pinch = null, lastXY = { x: 0, y: 0 };
  const CARRY_Y = -210, HOVER_LIFT = 16;

  function grab(id, x, y) {
    let res = act({ op: 'pick', id });
    if (!res.ok && lastNo.id === id && performance.now() - lastNo.at < 2600) res = act({ op: 'pull', id });
    if (!res.ok) {
      lastNo = { id, at: performance.now() };
      views.get(id).shake = performance.now() + 260;
      sound.knock(); say(res.reason, x, y, true, 2400);
      return;
    }
    lastNo = { id: null, at: 0 };
    sound.lift(); if (res.fell && res.fell.length) sound.thud(res.fell.length);
    const v = views.get(id);
    carry = { id, quarter: K.quarterOf(id), cue: null, pos: v.pos.clone(), quat: v.quat.clone(), at: null };
    mode = 'carry';
    moveCarry(x, y);
  }
  function moveCarry(x, y) {
    const c = carry, pt = pointAt(x, y), pose = K.pose(c.id), bx = K.boxes(c.id);
    const target = pt.part ? pt.part : pt.table ? { id: null, point: pt.table, normal: [0, -1, 0] } : null;
    const prop = target ? K.propose(c.id, target, c.quarter) : null;
    c.at = target ? [target.point[0], target.point[2]] : null;
    if (prop) {
      const probe = K.probe({ op: 'press', id: c.id, t: prop.t, r: prop.r });
      c.cue = { prop, probe };
      c.pos.set(prop.t[0], prop.t[1] - HOVER_LIFT, prop.t[2]); c.quat.copy(quatOf(prop.r));
      const colour = probe.ok ? 0xdfffe6 : 0xff5a3c;
      if (ghost.geometry !== geoms[pose.part]) ghost.geometry = geoms[pose.part];
      ghost.material.color.set(colour); ghost.material.opacity = probe.ok ? 0.38 : 0.5;
      ghost.matrix.set(prop.r[0], prop.r[1], prop.r[2], prop.t[0], prop.r[3], prop.r[4], prop.r[5], prop.t[1], prop.r[6], prop.r[7], prop.r[8], prop.t[2], 0, 0, 0, 1);
      edge.material.color.set(colour); edge.matrix.copy(boxMatrix(prop.t, prop.r, bx.b));
      ghost.visible = edge.visible = true;
      ringsUntil = 0;
      showRings(probe.ok ? probe.bonds.map(b => b.p) : [], 0xffffff);
      if (probe.ok) say(probe.bonds.length ? `press: ${probe.bonds.length} port${probe.bonds.length > 1 ? 's' : ''} coincide` : 'rests on the table', x, y, false);
      else say(probe.reason, x, y, true);
    } else {
      c.cue = null; clearCue(); showRings([], 0xffffff);
      const p = planeHit(pt.ray, CARRY_Y) || [0, CARRY_Y, 0], wc = math.mv(pose.r, bx.c);
      c.pos.set(p[0] - wc[0], p[1] - wc[1], p[2] - wc[2]); c.quat.copy(quatOf(pose.r));
      say('let go: it falls to the pile', x, y, false);
    }
  }
  function turnCarry(dir) {
    if (!carry) return;
    carry.quarter = (carry.quarter + (dir > 0 ? 1 : 3)) & 3;
    moveCarry(lastXY.x, lastXY.y);
  }
  function release(x, y) {
    const c = carry; carry = null; mode = null; clearCue();
    if (c.cue) {
      const { prop } = c.cue;
      act({ op: 'carry', id: c.id, t: [prop.t[0], prop.t[1] - HOVER_LIFT, prop.t[2]] });
      act({ op: 'turn', id: c.id, r: prop.r });
      const res = act({ op: 'press', id: c.id, t: prop.t, r: prop.r });
      if (res.ok) { sound.click(); say(res.bonds.length ? `click: ${res.bonds.length} bond${res.bonds.length > 1 ? 's' : ''}` : 'rests on the table', x, y, false, 900); return; }
      sound.knock(); say(res.reason, x, y, true, 2600);
      act({ op: 'drop', id: c.id }); sound.thud(1);
      return;
    }
    const res = act(c.at ? { op: 'drop', id: c.id, at: c.at } : { op: 'drop', id: c.id });
    if (res.ok) { sound.thud(1); hush(); }
  }
  function stirTo(x, y) {
    const pt = pointAt(x, y), ray = pt.ray, p = planeHit(ray, K.floor.y);
    if (!p) return;
    const to = [Math.max(TABLE.x0, Math.min(TABLE.x1, p[0])), Math.max(TABLE.z0, Math.min(TABLE.z1, p[2]))];
    palm.position.set(to[0], -0.6, to[1]);
    if (Math.hypot(to[0] - stirAt[0], to[1] - stirAt[1]) < 10) return;
    const res = act({ op: 'stir', from: stirAt, to });
    stirAt = to;
    if (res.ok && res.moved.length) sound.scrape();
    if (res.ok && res.fell && res.fell.length > res.moved.length) sound.thud(1);
  }
  function orbit(dx, dy) {
    cam.az -= dx * 0.005; cam.el = Math.max(0.3, Math.min(1.5, cam.el + dy * 0.005));
    placeCamera();
  }
  function zoomAt(x, y, k) {
    const old = cam.dist, nd = Math.max(cam.fit * 0.22, Math.min(cam.fit * 1.5, cam.dist * k));
    const p = planeHit(rayAt(x, y), K.floor.y);
    if (nd < old && p) cam.target.lerp(toT(p), 1 - nd / old);
    else if (nd > old) cam.target.lerp(cam.home, Math.min(1, (nd - old) / Math.max(1, cam.fit - old + 1)));
    cam.dist = nd; placeCamera();
  }

  canvas.addEventListener('pointerdown', e => {
    audio();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      if (mode === 'carry') { turnCarry(1); return; }
      const [a, b] = [...pointers.values()];
      mode = 'pinch'; palm.visible = false;
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      return;
    }
    if (pointers.size > 2) return;
    lastXY = { x: e.clientX, y: e.clientY };
    hoverBox.visible = false;
    if (e.button === 2) { mode = 'orbit'; return; }
    const pt = pointAt(e.clientX, e.clientY);
    if (pt.part) grab(pt.part.id, e.clientX, e.clientY);
    else if (pt.table) { mode = 'stir'; stirAt = [pt.table[0], pt.table[2]]; palm.position.set(stirAt[0], -0.6, stirAt[1]); palm.visible = true; }
    else mode = 'orbit';
  });
  canvas.addEventListener('pointermove', e => {
    const prev = pointers.get(e.pointerId);
    if (prev && mode === 'pinch' && pointers.size === 2) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      zoomAt(mx, my, pinch.d / Math.max(1, d)); orbit(mx - pinch.mx, my - pinch.my);
      pinch = { d, mx, my };
      return;
    }
    if (prev) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (mode === 'carry') { if (prev && pointers.size === 2 && [...pointers.keys()][0] !== e.pointerId) return; lastXY = { x: e.clientX, y: e.clientY }; moveCarry(e.clientX, e.clientY); }
    else if (mode === 'stir' && prev) stirTo(e.clientX, e.clientY);
    else if (mode === 'orbit' && prev) orbit(e.clientX - prev.x, e.clientY - prev.y);
    else if (!mode && e.pointerType === 'mouse') {
      const pt = pointAt(e.clientX, e.clientY);
      hoverBox.visible = !!pt.part;
      if (pt.part) { const ps = K.pose(pt.part.id); hoverBox.matrix.copy(boxMatrix(ps.t, ps.r, K.boxes(pt.part.id).b)); }
      canvas.style.cursor = pt.part ? 'grab' : 'default';
    }
  });
  function up(e) {
    const had = pointers.delete(e.pointerId);
    if (!had) return;
    if (mode === 'carry') { if (pointers.size === 0) release(e.clientX, e.clientY); return; }
    if (mode === 'pinch' && pointers.size > 0) return;
    palm.visible = false; mode = null; stirAt = null;
  }
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    if (mode === 'carry') turnCarry(e.deltaY); else zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY * 0.0012));
  }, { passive: false });
  window.addEventListener('keydown', e => { if (mode === 'carry' && (e.key === 'r' || e.key === ' ')) turnCarry(1); });

  // ---------- frame: every part moves toward where the kernel says it is ----------
  const tmpV = new THREE.Vector3();
  let last = performance.now(), moving = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const dirty = new Set();
    moving = 0;
    for (const v of views.values()) {
      if (carry && carry.id === v.id) {
        const a = 1 - Math.exp(-dt * 26);
        v.pos.lerp(carry.pos, a); v.quat.slerp(carry.quat, a); v.tw = null; v.key = 'hand';
        v.mesh.setMatrixAt(v.idx, M4.compose(v.pos, v.quat, ONE)); dirty.add(v.mesh); moving++;
        continue;
      }
      const ps = K.pose(v.id), key = ps.t.join() + '|' + ps.r.join();
      if (key !== v.key) {
        v.key = key;
        const p1 = new THREE.Vector3(...ps.t), dist = p1.distanceTo(v.pos);
        const toss = ps.where === 'pile' && dist > 170;
        v.tw = { p0: v.pos.clone(), p1, q0: v.quat.clone(), q1: quatOf(ps.r), t0: now, dur: Math.max(0.12, Math.min(0.6, 0.1 + dist / 1300)) * 1000, arc: toss ? Math.min(150, dist * 0.28) : 0, fall: !toss && ps.where === 'pile' && (p1.y - v.pos.y) > 0.6 * dist && dist > 4 };
      }
      if (v.tw) {
        const s = Math.min(1, (now - v.tw.t0) / v.tw.dur), e = v.tw.arc ? s : v.tw.fall ? s * s : 1 - (1 - s) ** 3;
        v.pos.lerpVectors(v.tw.p0, v.tw.p1, e); v.pos.y -= v.tw.arc * 4 * e * (1 - e);
        v.quat.slerpQuaternions(v.tw.q0, v.tw.q1, Math.min(1, e * 1.4));
        if (s >= 1) v.tw = null;
        moving++;
      } else if (now >= v.shake && !v.shaking) continue;
      tmpV.copy(v.pos);
      v.shaking = now < v.shake;
      if (v.shaking) { tmpV.x += Math.sin(now * 0.09) * 1.6; moving++; }
      v.mesh.setMatrixAt(v.idx, M4.compose(tmpV, v.quat, ONE)); dirty.add(v.mesh);
    }
    for (const m of dirty) m.instanceMatrix.needsUpdate = true;
    if (!carry && now > ringsUntil && rings[0].visible) showRings([], 0xffffff);
    if (now > sayUntil && sayEl.style.opacity !== '0') sayEl.style.opacity = 0;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- eyes: how much of the pile can be seen from where the camera is ----------
  function visibility() {
    const o = toL(camera.position), s = K.getState(), byPart = {};
    let seen = 0, clear = 0, total = 0;
    for (const p of s.parts) {
      if (p.where !== 'pile') continue;
      total++;
      const bx = K.boxes(p.id), pts = [];
      for (const [a, b, c] of [[0, 0, 0], [0.6, 0.6, 0.6], [-0.6, 0.6, 0.6], [0.6, -0.6, 0.6], [0.6, 0.6, -0.6], [-0.6, -0.6, 0.6], [-0.6, 0.6, -0.6], [0.6, -0.6, -0.6], [-0.6, -0.6, -0.6]]) {
        const l = [bx.c[0] + a * bx.h[0], bx.c[1] + b * bx.h[1], bx.c[2] + c * bx.h[2]], w = math.mv(p.r, l);
        pts.push([w[0] + p.t[0], w[1] + p.t[1], w[2] + p.t[2]]);
      }
      // a sample counts when the first thing on the line of sight to it is this part
      let n = 0;
      for (const w of pts) {
        const d = [w[0] - o[0], w[1] - o[1], w[2] - o[2]], L = Math.hypot(...d), hit = K.raycast(o, d.map(v => v / L));
        if (hit && hit.id === p.id) n++;
      }
      const f = n / pts.length;
      if (f > 0) seen++;
      if (f >= 0.5) clear++;
      byPart[p.part] = Math.max(byPart[p.part] || 0, f);
    }
    const kinds = Object.keys(byPart);
    return { total, seen, clear, kinds: kinds.length, kindsClear: kinds.filter(k => byPart[k] >= 0.5).length, hiddenKinds: kinds.filter(k => byPart[k] < 0.5) };
  }
  function at(x, y) {
    const pt = pointAt(x, y);
    return pt.part ? { id: pt.part.id, where: pt.part.where, point: pt.part.point } : pt.table ? { table: [pt.table[0], pt.table[2]] } : null;
  }
  function replay() {
    const K2 = createKernel(data, compat, { seed });
    for (const op of K.log()) K2.apply(op);
    const a = K.getState(), b = K2.getState();
    return { same: JSON.stringify(a) === JSON.stringify(b), ops: K.log().length, rev: a.rev };
  }

  Object.assign(window.LegoMorph, {
    seed,
    getState: () => K.getState(),
    apply: op => act(op),
    log: () => K.log(),
    invariants: () => K.invariants(),
    exportLDraw: o => K.exportLDraw(o),
    // extras, documented in LINEAGE.md
    importLDraw: text => K.importLDraw(text),
    probe: op => K.probe(op),
    refused: () => K.refused(),
    ports: part => K.ports(part),
    replay,
    view: {
      project, at, visibility,
      size: () => ({ w: canvas.clientWidth, h: canvas.clientHeight }),
      idle: () => new Promise(res => { const tick = () => (moving === 0 && !carry) ? res(true) : requestAnimationFrame(tick); requestAnimationFrame(() => requestAnimationFrame(tick)); }),
      carrying: () => carry ? { id: carry.id, cue: carry.cue ? { t: carry.cue.prop.t, r: carry.cue.prop.r, ok: carry.cue.probe.ok, refusedBy: carry.cue.probe.refusedBy || null, reason: carry.cue.probe.reason || null, bonds: carry.cue.probe.ok ? carry.cue.probe.bonds.length : 0 } : null, label: sayEl.textContent } : null,
    },
  });
  window.__lmReady(true);
}
