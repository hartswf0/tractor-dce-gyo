#!/usr/bin/env node
// selftest.cjs — lineage 02-pile-is-palette.
// Serve the repository root first:  python3 -m http.server 8702 --directory <repo>
// Then:  node selftest.cjs [baseUrl]
// Runs the representative passage twice (real pointer events, then window.LegoMorph),
// a touch check at phone size, a scripted build, prints the invariant report, saves shot.png.
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.argv[2] || 'http://localhost:8702';
const URL = BASE + '/legomorph/lineages/02-pile-is-palette/index.html?seed=1';
const OUT = __dirname;
const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); if (!ok) failed++; };

// In the page: a pile part of the wanted kind whose box centre is what the pointer hits there.
async function findVisible(page, part, skip = []) {
  return page.evaluate(async ({ part, skip }) => {
    const L = window.LegoMorph, data = window.__data || (window.__data = await (await fetch('./parts.json')).json());
    const sz = L.view.size();
    for (const p of L.getState().parts) {
      if (p.where !== 'pile' || p.part !== part || skip.includes(p.id)) continue;
      const b = data.parts[p.part].b, c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], r = p.r;
      const w = [r[0] * c[0] + r[1] * c[1] + r[2] * c[2] + p.t[0], r[3] * c[0] + r[4] * c[1] + r[5] * c[2] + p.t[1], r[6] * c[0] + r[7] * c[1] + r[8] * c[2] + p.t[2]];
      const s = L.view.project(w), hit = L.view.at(s.x, s.y);
      if (s.x > 4 && s.y > 4 && s.x < sz.w - 4 && s.y < sz.h - 4 && hit && hit.id === p.id) return { id: p.id, x: s.x, y: s.y, t: p.t, r: p.r };
    }
    return null;
  }, { part, skip });
}
const proj = (page, p) => page.evaluate(p => window.LegoMorph.view.project(p), p);
const state = page => page.evaluate(() => window.LegoMorph.getState());
const partOf = (s, id) => s.parts.find(p => p.id === id);
const idle = page => page.evaluate(() => window.LegoMorph.view.idle());

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const offRepo = [];
  page.on('request', r => { if (!r.url().startsWith(BASE)) offRepo.push(r.url()); });
  await page.goto(URL);
  await page.evaluate(() => window.LegoMorph.ready);

  const s0 = await state(page);
  const count = {}; for (const p of s0.parts) count[p.part] = (count[p.part] || 0) + 1;
  const need = { 3001: 4, 3003: 4, 3004: 4, 3005: 4, 3020: 4, 3022: 4, 3023: 2, 3024: 2, 3039: 2, '3068b': 2 };
  check('starter pile present', Object.entries(need).every(([k, v]) => (count[k] || 0) >= v), `${s0.parts.length} parts, ${Object.keys(count).length} kinds, all where:"pile": ${s0.parts.every(p => p.where === 'pile')}`);
  check('floor reported', s0.floor && typeof s0.floor.y === 'number' && typeof s0.floor.studded === 'boolean', JSON.stringify(s0.floor));
  const inv0 = await page.evaluate(() => window.LegoMorph.invariants());
  check('invariants at load', inv0.ok, `pile centre over support: ${inv0.extra.pileCentreOverSupport}/${inv0.extra.pile}`);
  const vis0 = await page.evaluate(() => window.LegoMorph.view.visibility());
  console.log('SIGHT at load:', JSON.stringify(vis0));
  const noUi = await page.evaluate(() => ({ controls: document.querySelectorAll('button,input,select,textarea,nav,menu,[role=menu],[role=toolbar],[role=dialog],a').length, bodyChildren: [...document.body.children].map(e => e.tagName + (e.id ? '#' + e.id : '')).join(' ') }));
  check('no palette, search, menu, or panel in the DOM', noUi.controls === 0, noUi.bodyChildren);

  // ================= passage 1: real pointer events (mouse) =================
  console.log('\n-- passage through pointer events --');
  // 1a. take a visible 2x4 out of the lying pile, carry it over the bare table, see the cue, let go
  const A = await findVisible(page, '3001');
  check('a 2 x 4 brick is visible in the pile', !!A, A ? `id ${A.id} at ${A.x.toFixed(0)},${A.y.toFixed(0)}` : '');
  const floorA = await proj(page, [-240, 0, -170]);
  await page.mouse.move(A.x, A.y); await page.mouse.down();
  let s = await state(page);
  check('pointer down takes the brick: where:"hand"', partOf(s, A.id).where === 'hand');
  await page.mouse.move(floorA.x, floorA.y, { steps: 14 });
  let c = await page.evaluate(() => window.LegoMorph.view.carrying());
  check('live cue over the bare table before release', !!(c && c.cue && c.cue.ok), c ? `label "${c.label}"` : '');
  await page.mouse.up(); await idle(page);
  s = await state(page);
  const a = partOf(s, A.id);
  check('release on the table: brick rests on the floor, where:"build"', a.where === 'build' && Math.abs(a.t[1] + 24 - s.floor.y) < 0.01, `t=${JSON.stringify(a.t)}`);

  // 1b. take another brick and press it onto the first
  const B = await findVisible(page, '3003');
  const topA = await proj(page, [a.t[0] + 20, a.t[1], a.t[2]]);
  await page.mouse.move(B.x, B.y); await page.mouse.down();
  await page.mouse.move(topA.x, topA.y, { steps: 16 });
  c = await page.evaluate(() => window.LegoMorph.view.carrying());
  check('live cue shows the press and its ports before release', !!(c && c.cue && c.cue.ok && c.cue.bonds > 0), c ? `label "${c.label}"` : '');
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, 'shot-cue.png') });
  const bondsBefore = s.bonds.length;
  await page.mouse.up(); await idle(page);
  s = await state(page);
  const newBonds = s.bonds.filter(b => (b.a === A.id && b.b === B.id) || (b.a === B.id && b.b === A.id));
  const ports = await page.evaluate(() => ({ A: window.LegoMorph.ports('3001'), B: window.LegoMorph.ports('3003') }));
  const wp = (p, q) => [0, 1, 2].map(k => p.r[3 * k] * q.p[0] + p.r[3 * k + 1] * q.p[1] + p.r[3 * k + 2] * q.p[2] + p.t[k]);
  const b = partOf(s, B.id);
  const coincide = newBonds.every(bd => { const pa = wp(a, ports.A[bd.aPort]), pb = wp(b, ports.B[bd.bPort]); return Math.max(...pa.map((v, k) => Math.abs(v - pb[k]))) <= 0.01; });
  check('bond formed, and only where ports coincide', newBonds.length > 0 && s.bonds.length === bondsBefore + newBonds.length && coincide, `${newBonds.length} bonds, each port pair within 0.01 LDU (recomputed here)`);

  // 1c. an overlapping press is refused with P5, and the brick goes back to the pile
  const C = await findVisible(page, '3001', [A.id]);
  const halfX = Math.abs(a.r[0]) > 0.5 ? 40 : 20; // the first brick's half length along x, from its pose
  const beside = await proj(page, [a.t[0] + halfX + 4, 0, a.t[2]]); // bare table, 4 LDU from the brick's side
  const atBeside = await page.evaluate(p => window.LegoMorph.view.at(p.x, p.y), beside);
  await page.mouse.move(C.x, C.y); await page.mouse.down();
  await page.mouse.move(beside.x, beside.y, { steps: 16 });
  c = await page.evaluate(() => window.LegoMorph.view.carrying());
  check('cue shows the refusal before release', !!(c && c.cue && !c.cue.ok && c.cue.refusedBy === 'P5'), c ? `label "${c.label}" (pointer on ${atBeside && atBeside.table ? 'bare table' : JSON.stringify(atBeside)})` : '');
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, 'shot-refused.png') });
  await page.mouse.up(); await idle(page);
  s = await state(page);
  let ref = await page.evaluate(() => window.LegoMorph.refused());
  const lastRef = ref[ref.length - 1];
  check('overlapping press refused with refusedBy:"P5"', lastRef && lastRef.op.op === 'press' && lastRef.op.id === C.id && lastRef.refusedBy === 'P5', lastRef ? lastRef.reason : '');
  check('the refused brick fell back onto the pile', partOf(s, C.id).where === 'pile' && partOf(s, C.id).t[2] > 0, `t=${JSON.stringify(partOf(s, C.id).t)}`);

  // 1d. a release with no coincident ports and no floor contact drops the brick onto the pile
  const D = await findVisible(page, '3004');
  const over = await findVisible(page, '3020', [D.id]) || await findVisible(page, '3001', [A.id, C.id, D.id]);
  await page.mouse.move(D.x, D.y); await page.mouse.down();
  await page.mouse.move(over.x, over.y, { steps: 12 });
  c = await page.evaluate(() => window.LegoMorph.view.carrying());
  check('over the pile there is no press cue', !!(c && !c.cue), c ? `label "${c.label}"` : '');
  await page.mouse.up(); await idle(page);
  s = await state(page);
  const d = partOf(s, D.id);
  const lying = [3, 4, 5].some(k => Math.abs(Math.abs(d.r[k]) - 1) < 1e-4);
  check('released brick lies in the pile again, on a face', d.where === 'pile' && lying && d.t[1] <= 0, `t=${JSON.stringify(d.t)}`);
  const lg = await page.evaluate(() => window.LegoMorph.log());
  check('pointer passage is in the operation log', ['pick', 'carry', 'turn', 'press', 'drop'].every(v => lg.some(o => o.op === v)), lg.map(o => o.op).join(' '));

  // 1e. taking a brick from under others: the ones above fall (P6)
  const under = await page.evaluate(() => {
    const L = window.LegoMorph, s = L.getState(), pile = s.parts.filter(p => p.where === 'pile').sort((p, q) => q.t[1] - p.t[1]);
    for (const p of pile.slice(0, 60)) {
      const res = L.apply({ op: 'pick', id: p.id });
      if (res.fell.length) { L.apply({ op: 'drop', id: p.id }); return { id: p.id, fell: res.fell }; }
      L.apply({ op: 'drop', id: p.id, at: [p.t[0], p.t[2]] });
    }
    return null;
  });
  await idle(page);
  check('picking a brick from under others makes them fall', !!under, under ? `picked ${under.id}; ${under.fell.length} parts fell: ${under.fell.join(',')}` : '');

  // 1f. stirring with the hand as a way to search
  const visA = await page.evaluate(() => window.LegoMorph.view.visibility());
  const strokes = [[[0, 150], [0, 560]], [[-60, 350], [-390, 330]], [[60, 350], [390, 330]], [[-100, 250], [-330, 130]], [[100, 250], [330, 130]], [[0, 420], [-200, 600]], [[0, 420], [200, 600]]];
  const p0 = await proj(page, [0, 0, 60]), p1 = await proj(page, [0, 0, 560]);
  const before = JSON.stringify((await state(page)).parts.map(p => p.t));
  await page.mouse.move(p0.x, p0.y); await page.mouse.down(); await page.mouse.move(p1.x, p1.y, { steps: 40 }); await page.mouse.up();
  await idle(page);
  s = await state(page);
  const lg2 = await page.evaluate(() => window.LegoMorph.log());
  check('a pointer drag on the bare table stirs the pile', lg2.some(o => o.op === 'stir') && JSON.stringify(s.parts.map(p => p.t)) !== before, `${lg2.filter(o => o.op === 'stir').length} stir strokes logged`);
  for (const [f, t] of strokes.slice(1)) await page.evaluate(({ f, t }) => window.LegoMorph.apply({ op: 'stir', from: f, to: t }), { f, t });
  await idle(page);
  const visB = await page.evaluate(() => window.LegoMorph.view.visibility());
  console.log('SIGHT before stirring:', JSON.stringify(visA));
  console.log('SIGHT after 7 strokes :', JSON.stringify(visB));
  let inv = await page.evaluate(() => window.LegoMorph.invariants());
  check('invariants after the pointer passage and stirring', inv.ok, inv.results.filter(r => !r.ok).map(r => r.id + ' ' + r.detail).join('; '));

  // ================= passage 2: window.LegoMorph =================
  console.log('\n-- passage through window.LegoMorph --');
  const api = await page.evaluate(({ I }) => {
    const L = window.LegoMorph, out = {}, s = L.getState(), fy = s.floor.y;
    const take = part => L.getState().parts.find(p => p.where === 'pile' && p.part === part).id;
    const e = take('3001'); out.pick = L.apply({ op: 'pick', id: e });
    out.whereHand = L.getState().parts.find(p => p.id === e).where;
    out.floor = L.apply({ op: 'press', id: e, t: [250, fy - 24, -170], r: I });
    const f = take('3003'); L.apply({ op: 'pick', id: f });
    out.turn = L.apply({ op: 'turn', id: f, r: [0, 0, 1, 0, 1, 0, -1, 0, 0] });
    out.floating = L.apply({ op: 'press', id: f, t: [250, fy - 120, -170], r: I });
    out.overlap = L.apply({ op: 'press', id: f, t: [250, fy - 30, -170], r: I });
    out.noPorts = L.apply({ op: 'press', id: f, t: [240, fy - 48, -170], r: I });
    out.skew = L.apply({ op: 'press', id: f, t: [250, fy - 48, -170], r: [Math.cos(0.3), 0, Math.sin(0.3), 0, 1, 0, -Math.sin(0.3), 0, Math.cos(0.3)] });
    out.scale = L.apply({ op: 'turn', id: f, r: [2, 0, 0, 0, 2, 0, 0, 0, 2] });
    out.melt = L.apply({ op: 'melt', id: f });
    out.spawn = L.apply({ op: 'pick', id: 99999 });
    out.press = L.apply({ op: 'press', id: f, t: [270, fy - 48, -170], r: I });
    out.pickHeld = L.apply({ op: 'pick', id: e });
    const g = take('3004'); L.apply({ op: 'pick', id: g });
    out.drop = L.apply({ op: 'drop', id: g });
    out.dropped = L.getState().parts.find(p => p.id === g);
    out.pull = L.apply({ op: 'pull', id: e });
    const st = L.getState();
    out.afterPull = [st.parts.find(p => p.id === e).where, st.parts.find(p => p.id === f).where];
    out.back = L.apply({ op: 'drop', id: e });
    return out;
  }, { I });
  check('pick: pile -> hand', api.pick.ok && api.whereHand === 'hand');
  check('press on the floor accepted (rests, no bond)', api.floor.ok && api.floor.bonds.length === 0);
  check('turn accepted in the hand', api.turn.ok);
  check('floating press refused', !api.floating.ok && /^(P4|P6|I3)$/.test(api.floating.refusedBy), api.floating.reason);
  check('overlapping press refused with refusedBy:"P5"', !api.overlap.ok && api.overlap.refusedBy === 'P5', api.overlap.reason);
  check('press with no coincident ports refused with P4', !api.noPorts.ok && api.noPorts.refusedBy === 'P4', api.noPorts.reason);
  check('off-lattice orientation refused with P2', !api.skew.ok && api.skew.refusedBy === 'P2', api.skew.reason);
  check('scaling refused with P1', !api.scale.ok && api.scale.refusedBy === 'P1', api.scale.reason);
  check('clay verb refused with P1', !api.melt.ok && api.melt.refusedBy === 'P1', api.melt.reason);
  check('unknown part refused with P8', !api.spawn.ok && api.spawn.refusedBy === 'P8', api.spawn.reason);
  check('press onto studs accepted; reply lists the bonds', api.press.ok && api.press.bonds.length === 4, JSON.stringify(api.press.bonds[0]));
  check('pick of a part with a part bonded above refused', !api.pickHeld.ok && api.pickHeld.refusedBy === 'P4', api.pickHeld.reason);
  check('drop returns the part to the pile, lying', api.drop.ok && api.dropped.where === 'pile', `t=${JSON.stringify(api.dropped.t)}`);
  check('pull breaks the bonds; the part above falls to the pile (P6)', api.pull.ok && api.pull.fell.length === 1 && api.afterPull.join() === 'hand,pile', `fell: ${api.pull.fell}`);
  await idle(page);

  // ================= scripted build (>= 6 bonded parts) =================
  console.log('\n-- scripted build --');
  const build = await page.evaluate(({ I }) => {
    const L = window.LegoMorph, fy = L.getState().floor.y, Q = [0, 0, 1, 0, 1, 0, -1, 0, 0], H = [-1, 0, 0, 0, 1, 0, 0, 0, -1];
    const plan = [ // [part, x, height of the origin above the floor, z, r]
      ['3001', -40, 24, -200, I], ['3001', 40, 24, -200, I], ['3001', -40, 24, -160, I], ['3001', 40, 24, -160, I],
      ['3001', 0, 48, -200, I], ['3003', -60, 48, -200, I], ['3003', 60, 48, -200, I],
      ['3003', -60, 48, -160, Q], ['3003', 60, 48, -160, I], ['3010', 0, 48, -170, I], ['3010', 0, 48, -150, I],
      ['3020', 0, 56, -200, I], ['3039', -20, 80, -190, H], ['3039', 20, 80, -190, H],
      ['3068b', -60, 56, -200, I], ['3005', 70, 72, -210, I], ['3024', 50, 56, -190, I], ['3023', 0, 56, -150, I],
    ];
    const out = [];
    for (const [part, x, h, z, r] of plan) {
      const p = L.getState().parts.find(q => q.where === 'pile' && q.part === part);
      const a = L.apply({ op: 'pick', id: p.id }), b = L.apply({ op: 'press', id: p.id, t: [x, fy - h, z], r });
      if (!b.ok) L.apply({ op: 'drop', id: p.id });
      out.push({ part, id: p.id, pick: a.ok, ok: b.ok, bonds: b.ok ? b.bonds.length : 0, reason: b.reason || null });
    }
    return out;
  }, { I });
  for (const r of build) if (!r.ok) console.log('   refused in build:', r.part, r.reason);
  await idle(page);
  s = await state(page);
  const inBuild = s.parts.filter(p => p.where === 'build');
  const bonded = new Set(); for (const bd of s.bonds) { bonded.add(bd.a); bonded.add(bd.b); }
  check('scripted build: at least 6 bonded parts', bonded.size >= 6 && build.every(r => r.ok), `${inBuild.length} parts in the build, ${bonded.size} bonded, ${s.bonds.length} bonds`);

  // ================= report =================
  inv = await page.evaluate(() => window.LegoMorph.invariants());
  console.log('\n-- invariant report (window.LegoMorph.invariants()) --');
  for (const r of inv.results) console.log(`${r.id} ${r.ok ? 'ok  ' : 'FAIL'} ${r.detail}`);
  console.log(`extra: pile ${inv.extra.pile}, pile centre over support ${inv.extra.pileCentreOverSupport}, circuit breaker tripped: ${JSON.stringify(inv.tripped)}`);
  check('invariants I1 to I7 after the build', inv.ok);
  const rep = await page.evaluate(() => window.LegoMorph.replay());
  check('the log replays to the same state', rep.same, `${rep.ops} operations, rev ${rep.rev}`);
  const ex = await page.evaluate(() => { const L = window.LegoMorph, t = L.exportLDraw(), im = L.importLDraw(t), s = L.getState(); return { lines: t.split('\n').filter(l => l.startsWith('1 ')).length, bonds: im.bonds.length, recorded: s.bonds.length, head: t.split('\n').slice(0, 5) }; });
  check('exportLDraw is line type 1 and re-imports to the same bond count', ex.lines === inBuild.length && ex.bonds === ex.recorded, `${ex.lines} lines, ${ex.bonds} bonds; e.g. "${ex.head[3]}"`);
  const refAll = await page.evaluate(() => window.LegoMorph.refused());
  const byProp = {}; for (const r of refAll) byProp[r.refusedBy] = (byProp[r.refusedBy] || 0) + 1;
  console.log('refusals by property:', JSON.stringify(byProp));
  const visC = await page.evaluate(() => window.LegoMorph.view.visibility());
  console.log('SIGHT at the end:', JSON.stringify(visC));
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'shot.png') });
  console.log('saved shot.png (1440x900 @2x)');
  check('no page errors, no request outside the repository', errors.length === 0 && offRepo.length === 0, errors.concat(offRepo).join(' | '));
  await page.close();

  // ================= touch, at phone size =================
  console.log('\n-- touch at 390 x 844 --');
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const ph = await ctx.newPage();
  await ph.goto(URL);
  await ph.evaluate(() => window.LegoMorph.ready);
  const cdp = await ctx.newCDPSession(ph);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const drag = async (x0, y0, x1, y1, n = 14) => { await touch('touchStart', x0, y0); for (let i = 1; i <= n; i++) await touch('touchMove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
  const T1 = await findVisible(ph, '3001');
  const fl = await proj(ph, [0, 0, -150]);
  await drag(T1.x, T1.y, fl.x, fl.y);
  const tc = await ph.evaluate(() => window.LegoMorph.view.carrying());
  await touch('touchEnd'); await idle(ph);
  let ts = await state(ph);
  check('touch: drag takes a brick from the pile and rests it on the table', !!(tc && tc.cue && tc.cue.ok) && partOf(ts, T1.id).where === 'build');
  const T2 = await findVisible(ph, '3003');
  const t1 = partOf(ts, T1.id), top = await proj(ph, [t1.t[0], t1.t[1], t1.t[2]]);
  await drag(T2.x, T2.y, top.x, top.y);
  await touch('touchEnd'); await idle(ph);
  ts = await state(ph);
  check('touch: press onto the first brick bonds', ts.bonds.length > 0 && partOf(ts, T2.id).where === 'build', `${ts.bonds.length} bonds`);
  const pinv = await ph.evaluate(() => window.LegoMorph.invariants());
  check('touch: invariants', pinv.ok);
  await ph.screenshot({ path: path.join(OUT, 'shot-phone.png') });
  await browser.close();

  console.log(`\n${failed ? 'SELFTEST FAILED: ' + failed + ' check(s)' : 'SELFTEST PASSED'}`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
