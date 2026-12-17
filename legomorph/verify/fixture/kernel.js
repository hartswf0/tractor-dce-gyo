// Fixture kernel: a minimal, honest implementation of window.LegoMorph with no rendering.
// Geometry comes from parts.json (written by geometry-oracle.mjs --emit). No branch on a part id.
// `faults` switches deliberate defects on; good.html passes none.
(function () {
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  window.makeKernel = function (geo, pile, faults) {
    const F = (name) => !!faults[name];
    const floor = { y: 0, studded: false };
    const parts = [];
    let bonds = [];
    let rev = 0;
    const log = [];
    let n = 0;
    Object.keys(pile).forEach((partId, row) => {
      for (let i = 0; i < pile[partId]; i++) {
        const home = [600 + 120 * i, floor.y - geo[partId].box[4], -500 + 100 * row];
        parts.push({ id: 'p' + ++n, part: partId, color: 4 + row, t: home.slice(), r: I.slice(), where: 'pile', home });
      }
    });
    const initialCount = parts.length;
    const find = (id) => parts.find((p) => p.id === id);
    const refuse = (reason, refusedBy) => (F('noreason') ? { ok: false } : { ok: false, reason, refusedBy });
    const accept = (op, extra) => { rev++; log.push(JSON.parse(JSON.stringify(op))); return Object.assign({ ok: true, rev }, extra || {}); };

    // world geometry of a part at a pose (axis-aligned rotations only reach here)
    const world = (partId, t, r) => {
      const g = geo[partId];
      const a = add(mv(r, g.box.slice(0, 3)), t), b = add(mv(r, g.box.slice(3)), t);
      return {
        min: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])],
        max: [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])],
        studs: g.studs.map((s) => ({ p: add(mv(r, s.p), t), n: mv(r, s.n) })),
        sockets: g.sockets.map((s) => ({ p: add(mv(r, s.p), t), n: mv(r, s.n) })),
      };
    };
    const W = (p) => world(p.part, p.t, p.r);
    const boxesOverlap = (a, b, eps) => a.min[0] < b.max[0] - eps && b.min[0] < a.max[0] - eps && a.min[1] < b.max[1] - eps && b.min[1] < a.max[1] - eps && a.min[2] < b.max[2] - eps && b.min[2] < a.max[2] - eps;
    const studBox = (s) => ({ min: [s.p[0] - 5, Math.min(s.p[1], s.p[1] + 4 * s.n[1]), s.p[2] - 5], max: [s.p[0] + 5, Math.max(s.p[1], s.p[1] + 4 * s.n[1]), s.p[2] + 5] });
    const meets = (stud, socket) => dist(stud.p, socket.p) <= 0.5 && dot(stud.n, socket.n) < -0.99;
    // every stud/socket pair that coincides between two world parts: [{lower, upper, studIndex, socketIndex}]
    const clutch = (idA, wa, idB, wb) => {
      const out = [];
      wa.studs.forEach((s, i) => wb.sockets.forEach((q, j) => { if (meets(s, q)) out.push({ a: idA, aPort: 'stud:' + i, b: idB, bPort: 'socket:' + j, joint: 'clutch' }); }));
      wb.studs.forEach((s, i) => wa.sockets.forEach((q, j) => { if (meets(s, q)) out.push({ a: idB, aPort: 'stud:' + i, b: idA, bPort: 'socket:' + j, joint: 'clutch' }); }));
      return out;
    };
    const isRotation = (r) => {
      if (!Array.isArray(r) || r.length !== 9 || r.some((x) => typeof x !== 'number' || !isFinite(x))) return false;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const v = r[i * 3] * r[j * 3] + r[i * 3 + 1] * r[j * 3 + 1] + r[i * 3 + 2] * r[j * 3 + 2];
        if (Math.abs(v - (i === j ? 1 : 0)) > 1e-6) return false;
      }
      const det = r[0] * (r[4] * r[8] - r[5] * r[7]) - r[1] * (r[3] * r[8] - r[5] * r[6]) + r[2] * (r[3] * r[7] - r[4] * r[6]);
      return F('mirror') ? true : det > 0;
    };
    const isAxisAligned = (r) => r.every((x) => Math.abs(x) < 1e-6 || Math.abs(Math.abs(x) - 1) < 1e-6);
    const builds = () => parts.filter((p) => p.where === 'build');
    const grounded = (list, bondList) => {
      const ok = new Set(list.filter((p) => Math.abs(W(p).max[1] - floor.y) < 0.01).map((p) => p.id));
      let grew = true;
      while (grew) { grew = false; for (const b of bondList) { if (ok.has(b.a) !== ok.has(b.b)) { ok.add(b.a); ok.add(b.b); grew = true; } } }
      return ok;
    };

    const verbs = {
      pick(op, p) {
        if (p.where === 'hand') return refuse('the part is already in the hand', 'P6');
        if (p.where === 'build') {
          if (bonds.some((b) => b.a === p.id)) return refuse('another part is bonded on top; it would be left floating', 'I3');
          bonds = bonds.filter((b) => b.b !== p.id);
        }
        p.where = 'hand';
        return accept(op);
      },
      turn(op, p) {
        if (p.where !== 'hand') return refuse('only a part in the hand can turn', 'P2');
        if (!isRotation(op.r)) return refuse('the matrix is not a rotation: a part does not scale, shear or mirror', 'P1');
        p.r = op.r.slice();
        return accept(op);
      },
      press(op, p) {
        if (p.where !== 'hand') return refuse('the part is not in the hand', 'P6');
        let t = op.t;
        if (!Array.isArray(t) || t.length !== 3 || t.some((x) => typeof x !== 'number' || !isFinite(x))) return refuse('the position is not three finite numbers', 'P1');
        if (!isRotation(op.r)) return refuse('the matrix is not a rotation: a part does not scale, shear or mirror', 'P1');
        if (!isAxisAligned(op.r)) return refuse('a bonded part takes one of 24 axis-aligned orientations', 'P2');
        if (F('snap')) t = [Math.round(t[0] / 20) * 20, t[1], Math.round(t[2] / 20) * 20];
        const w = world(p.part, t, op.r);
        const others = builds().map((q) => ({ q, w: W(q) }));
        let formed = [];
        for (const o of others) formed = formed.concat(clutch(p.id, w, o.q.id, o.w));
        if (!F('overlap')) {
          if (w.max[1] > floor.y + 0.01) return refuse('the part would pass through the floor', 'P5');
          for (const o of others) {
            if (boxesOverlap(w, o.w, 0.01)) return refuse('the volume is taken by ' + o.q.id, 'P5');
            const seated = (studOwner, i) => formed.some((b) => b.a === studOwner && b.aPort === 'stud:' + i);
            if (w.studs.some((s, i) => boxesOverlap(studBox(s), o.w, 0.01) && !seated(p.id, i))) return refuse('a stud would enter ' + o.q.id + ' where it has no socket', 'P5');
            if (o.w.studs.some((s, i) => boxesOverlap(studBox(s), w, 0.01) && !seated(o.q.id, i))) return refuse('a stud of ' + o.q.id + ' would enter the part where it has no socket', 'P5');
          }
        }
        const rests = Math.abs(w.max[1] - floor.y) < 0.01;
        if (!formed.length && !rests && !F('float')) return refuse('no ports coincide and the floor does not hold the part', 'P4');
        p.t = t.slice(); p.r = op.r.slice(); p.where = 'build';
        if (F('falsebond')) { const far = others.find((o) => !formed.some((b) => b.a === o.q.id || b.b === o.q.id)); if (far) formed.push({ a: far.q.id, aPort: 'stud:0', b: p.id, bPort: 'socket:0', joint: 'clutch' }); }
        if (!F('nobond')) bonds = bonds.concat(formed);
        return accept(op, { bonds: F('nobond') ? [] : formed });
      },
      pull(op, p) {
        if (p.where !== 'build') return refuse('only a part in the build can be pulled', 'P7');
        const rest = builds().filter((q) => q !== p), left = bonds.filter((b) => b.a !== p.id && b.b !== p.id);
        if (grounded(rest, left).size !== rest.length) return refuse('pulling this part would leave parts floating', 'I3');
        bonds = left; p.where = 'hand';
        return accept(op);
      },
      drop(op, p) {
        if (p.where !== 'hand') return refuse('only a part in the hand can drop', 'P6');
        if (F('lose')) parts.splice(parts.indexOf(p), 1);
        p.where = 'pile'; p.t = p.home.slice(); p.r = I.slice();
        return accept(op);
      },
    };

    const exportLDraw = () => {
      const list = builds();
      return ['0 fixture export, rev ' + rev].concat(list.map((p, i) => {
        const t = F('exportpose') && i === list.length - 1 ? [p.t[0] + 20, p.t[1], p.t[2]] : p.t;
        return ['1', p.color].concat(t, p.r).join(' ') + ' ' + p.part + '.dat';
      })).join('\n');
    };
    const api = {
      lineage: 'fixture',
      ready: Promise.resolve(),
      getState: () => ({ units: 'LDU', rev, floor: { ...floor }, parts: parts.map((p) => ({ id: p.id, part: p.part, color: p.color, t: p.t.slice(), r: p.r.slice(), where: p.where })), bonds: bonds.map((b) => ({ ...b })) }),
      apply(op) {
        if (!op || !Object.prototype.hasOwnProperty.call(verbs, op.op)) return refuse('the material has no such verb', 'P1');
        const p = find(op.id);
        if (!p) return refuse('no such part: parts are not created', 'P8');
        return verbs[op.op](op, p);
      },
      log: () => log.map((o) => ({ ...o })),
      invariants() {
        const list = builds().map((p) => ({ p, w: W(p) }));
        const overlaps = [], bad = [];
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (boxesOverlap(list[i].w, list[j].w, 0.01)) overlaps.push(list[i].p.id + '/' + list[j].p.id);
        for (const b of bonds) { const a = find(b.a), c = find(b.b); if (!a || !c || !clutch(a.id, W(a), c.id, W(c)).length) bad.push(b.a + '/' + b.b); }
        const g = grounded(list.map((x) => x.p), bonds);
        const floating = list.filter((x) => !g.has(x.p.id)).map((x) => x.p.id);
        const results = [
          { id: 'I1', ok: !overlaps.length, detail: overlaps.join(' ') },
          { id: 'I2', ok: !bad.length, detail: bad.join(' ') },
          { id: 'I3', ok: !floating.length, detail: floating.join(' ') },
          { id: 'I4', ok: parts.length === initialCount, detail: parts.length + ' of ' + initialCount },
        ];
        if (F('lie')) results.forEach((r) => { r.ok = true; r.detail = ''; });
        return { ok: results.every((r) => r.ok), results };
      },
      exportLDraw,
      importLDraw(text) {
        for (const p of builds()) { p.where = 'pile'; p.t = p.home.slice(); p.r = I.slice(); }
        bonds = [];
        const lines = String(text).split('\n').map((l) => l.trim().split(/\s+/)).filter((k) => k[0] === '1' && k.length >= 15)
          .map((k) => ({ t: k.slice(2, 5).map(Number), r: k.slice(5, 14).map(Number), part: k[14].replace(/\.dat$/i, '') }))
          .sort((a, b) => b.t[1] - a.t[1]); // lowest first (Y is down)
        const failed = [];
        for (const l of lines) {
          const p = parts.find((q) => q.where === 'pile' && q.part === l.part);
          if (!p) { failed.push(l); continue; }
          api.apply({ op: 'pick', id: p.id });
          const r = api.apply({ op: 'press', id: p.id, t: l.t, r: l.r });
          if (!r.ok) { api.apply({ op: 'drop', id: p.id }); failed.push(l); }
        }
        return { ok: !failed.length, failed };
      },
    };
    return api;
  };
})();
