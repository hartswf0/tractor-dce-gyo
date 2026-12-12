// build-ports.mjs — regenerate ports.json from ldraw/ alone.
//   node build-ports.mjs            all part files in ldraw/parts
//   node build-ports.mjs 3001 3005  only these (prints, writes nothing)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { HERE, listParts, resolveRef, describe, dropPartCache } from './ldraw-walk.mjs';
import { derivePart, AXES } from './derive.mjs';
import { TYPES, TYPE_INFO, SECTION_RULES } from './primitive-ports.mjs';
import { packPorts } from './ports-codec.mjs';

function doOne(name) {
  const r = resolveRef(name);
  const d = derivePart(r.key, r.file);
  return { id: name.replace(/\.dat$/, ''), d: describe(r.key, r.file), b: d.b, c: d.c, p: packPorts(d.ports), n: d.ports.length, w: d.weak, o: d.other, f: d.flags, diag: d.diag };
}

if (!isMainThread) {
  parentPort.on('message', (batch) => {
    const res = batch.map(doOne);
    dropPartCache();
    parentPort.postMessage(res);
  });
} else {
  const only = process.argv.slice(2);
  if (only.length) {
    for (const id of only) console.log(JSON.stringify(doOne(id.toLowerCase() + '.dat')));
    process.exit(0);
  }
  const t0 = Date.now();
  const names = listParts();
  const BATCH = 120;
  const batches = [];
  for (let i = 0; i < names.length; i += BATCH) batches.push(names.slice(i, i + BATCH));
  const results = new Map();
  let next = 0, done = 0, live = 0;
  const nW = Math.max(1, Math.min(os.cpus().length, 8));
  await new Promise((resolve) => {
    for (let w = 0; w < nW; w++) {
      const worker = new Worker(new URL(import.meta.url));
      live++;
      const feed = () => { if (next < batches.length) worker.postMessage(batches[next++]); else { worker.terminate(); if (--live === 0) resolve(); } };
      worker.on('message', (res) => {
        for (const r of res) results.set(r.id, r);
        done += res.length;
        if ((done / BATCH | 0) % 20 === 0) process.stderr.write(`\r${done}/${names.length}`);
        feed();
      });
      worker.on('error', (e) => { console.error('worker error', e); process.exit(1); });
      feed();
    }
  });
  const parts = {};
  const tot = { files: 0, withPorts: 0, ports: 0, tris: 0, probeSkipped: 0, noGeometry: 0 };
  for (const name of names) {
    const r = results.get(name.replace(/\.dat$/, ''));
    tot.files++; tot.tris += r.diag.tris; tot.ports += r.n; if (r.n) tot.withPorts++;
    if (!r.b) tot.noGeometry++;
    if (r.f.some((f) => f.startsWith('probe-'))) tot.probeSkipped++;
    const rec = { b: r.b, c: r.c, p: r.p };
    if (Object.keys(r.o).length) rec.o = r.o;
    if (r.f.length) rec.f = r.f;
    if (r.w.length) rec.w = r.w;
    parts[r.id] = rec;
  }
  const meta = {
    lineage: '05-ports-from-geometry',
    source: 'ldraw/parts/*.dat walked recursively through sub-files and primitives; no registry consulted',
    units: 'LDU, LDraw frame, Y down',
    types: TYPES, typeInfo: TYPE_INFO, axes: AXES, sectionRules: SECTION_RULES,
    encoding: 'p: point [type,x,y,z,axis] | line [type,x,y,z,axis,length] | run [type,x,y,z,axis,length,n,dx,dy,dz]; axis = index into axes or a unit vector',
    fields: 'b: bounding box [minx,miny,minz,maxx,maxy,maxz]; c: confidence 0..1 from internal evidence (0 = no connection feature found); o: features outside the vocabulary {tag: count}; f: flags; w: positions of sockets that are touched but not held (weak)',
    socketRule: 'socket = stud-sized void (r6, depth 4, axis Y, opening +Y) on the half-pitch lattice: mouth on the lowest material within a stud radius; no surface nearer than 5.4 to the axis (FREE); a surface at 5.4..6.6 (TOUCHED); HELD when the touching directions leave no angular gap over 180 degrees. Held voids count anywhere on the half-pitch lattice; voids only touched count on the part\'s 20-pitch lattice and are listed in w (weak). A blocked candidate may settle up to 3.5 LDU off the nearest surface and counts if held there. Voids inside a tube primitive or a vertical bore are not emitted as sockets.',
    totals: tot, seconds: Math.round((Date.now() - t0) / 1000),
  };
  const descs = {};
  for (const name of names) { const r = results.get(name.replace(/\.dat$/, '')); descs[r.id] = r.d; }
  const body = '{"meta":' + JSON.stringify(meta) + ',"parts":{\n' + Object.entries(parts).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}}\n';
  fs.writeFileSync(path.join(HERE, 'ports.json'), body);
  fs.writeFileSync(path.join(HERE, 'names.json'), JSON.stringify(descs));
  process.stderr.write('\n');
  console.log(JSON.stringify(tot), meta.seconds + 's', 'ports.json', (body.length / 1048576).toFixed(2) + ' MB');
}
