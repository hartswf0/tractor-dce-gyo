// selftest.cjs: drives the representative passage of lineage 04 through window.LegoMorph.
// Serve the repository root first:  python3 -m http.server 8704 --directory <repo>
// Then:  node legomorph/lineages/04-clutch-and-load/selftest.cjs
// Prints the load numbers for the holding case and the failing case and the invariant report.
// Saves shot.png (the bridge with its strained bond, in the frame before it lets go),
// shot-hold.png (the holding cantilever) and shot-after.png (the parts back in the pile).
const { chromium } = require('playwright');
const path = require('path');

const URL = process.env.LEGOMORPH_URL || 'http://localhost:8704/legomorph/lineages/04-clutch-and-load/index.html?seed=1';
const out = (name) => path.join(__dirname, name);
const fails = [];
const expect = (cond, what) => { console.log((cond ? '  pass  ' : '  FAIL  ') + what); if (!cond) fails.push(what); };
const n3 = (v) => Number(v).toFixed(3);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  page.on('pageerror', (e) => { console.log('[pageerror] ' + e.message); fails.push('pageerror ' + e.message); });
  await page.goto(URL);
  await page.evaluate(() => window.LegoMorph.ready);
  const ev = (fn, arg) => page.evaluate(fn, arg);
  const apply = (op) => ev((o) => window.LegoMorph.apply(o), op);
  const idle = () => ev(() => window.LegoMorph.view.idle());
  const strained = async (label) => {
    const loads = (await ev(() => window.LegoMorph.loads())).sort((a, b) => b.ratio - a.ratio);
    console.log('  ' + label + ': ' + loads.length + ' bonds; the most loaded:');
    for (const l of loads.slice(0, 4)) console.log('    ' + (l.a + '.' + l.aPort).padEnd(16) + ' > ' + (l.b + '.' + l.bPort).padEnd(9) + ' demand ' + n3(l.demand) + ' N  capacity ' + n3(l.capacity) + ' N  ratio ' + n3(l.ratio) + '  net ' + n3(l.net) + ' N');
    return loads;
  };
  const report = async (label) => {
    const inv = await ev(() => window.LegoMorph.invariants());
    console.log('  invariants ' + label + ': ' + (inv.ok ? 'ok' : 'FAIL'));
    for (const r of inv.results) console.log('    ' + r.id + ' ' + (r.ok ? 'ok  ' : 'FAIL') + ' ' + r.detail);
    return inv;
  };

  const info = await ev(() => { const L = window.LegoMorph, s = L.getState(); return { lineage: L.lineage, m: L.material, n: s.parts.length, floor: s.floor, masses: [...new Set(s.parts.map((p) => p.part))].map((part) => part + ' ' + L.mass(s.parts.find((p) => p.part === part).id).mass_g + ' g') }; });
  console.log('LINEAGE ' + info.lineage + '   ' + URL);
  console.log('MATERIAL  clutch ' + info.m.clutch.force_N + ' N per stud-socket pair; stud radius ' + info.m.stud.radius + ' LDU; wall ' + info.m.wall + ' LDU; density ' + info.m.density_g_per_cm3 + ' g/cm3; g ' + info.m.gravity.g_m_per_s2 + ' along ' + JSON.stringify(info.m.gravity.dir));
  console.log('PILE  ' + info.n + ' parts; floor ' + JSON.stringify(info.floor));
  console.log('MASS from volume  ' + info.masses.join(', '));

  console.log('\n1. BUILD: two towers, a bridge of three plates, two bricks on the bridge near the right tower');
  const ps = await ev(() => window.LegoMorph.passage.bridge());
  for (const s of ps.build) { const r = await apply(s.op); if (s.op.op === 'press') console.log('  ' + s.name.padEnd(11) + ' press ' + JSON.stringify(s.op.t).padEnd(16) + (r.ok ? ' ok rev ' + r.rev + ', ' + r.bonds.length + ' bonds' : ' REFUSED ' + r.reason)); if (!r.ok) fails.push('build step ' + s.name); }
  await idle();
  const l0 = await strained('standing on both towers');
  expect(l0[0].ratio < 0.5, 'both supports in place: no bond is strained (max ratio ' + n3(l0[0].ratio) + ')');
  expect((await report('after the build')).ok, 'invariants I1 to I7 pass after the build');

  console.log('\n2. HOLDING CASE: pull the left tower top brick; the load is near the remaining support');
  const rh = await apply(ps.holdingCase[0].op);
  console.log('  pull ' + ps.ids.leftTop + ' -> ' + JSON.stringify({ ok: rh.ok, rev: rh.rev, events: rh.events || [] }));
  await idle();
  const lh = await strained('cantilever from the right tower');
  const sh = await ev(() => window.LegoMorph.getState());
  expect(rh.ok && !rh.events, 'the pull is accepted and no bond lets go');
  expect(lh[0].ratio > 0.5 && lh[0].ratio <= 1, 'the root bond is strained but within capacity (demand ' + n3(lh[0].demand) + ' N <= capacity ' + n3(lh[0].capacity) + ' N)');
  expect(sh.parts.filter((p) => p.where === 'build').length === 8, 'all 8 remaining parts stay in the build');
  await page.screenshot({ path: out('shot-hold.png') });

  console.log('\n3. RESTORE: press the left tower top brick back');
  const rr = await apply(ps.restore[0].op);
  await idle();
  const lr = await strained('standing on both towers again');
  expect(rr.ok && lr[0].ratio < 0.5, 'the support is back and the strain is gone (max ratio ' + n3(lr[0].ratio) + ')');

  console.log('\n4. FAILING CASE: pull the right tower top brick; the same load is now far from the remaining support');
  const before = await ev(() => window.LegoMorph.getState());
  await ev(() => { window.LegoMorph.view.hold = true; }); // keep the frame the model computed just before letting go
  const rf = await apply(ps.failingCase[0].op);
  console.log('  pull ' + ps.ids.rightTop + ' -> ok ' + rf.ok + ', rev ' + rf.rev + ', material events:');
  for (const e of rf.events || []) console.log('    ' + (e.op === 'letgo' ? 'letgo ' + e.bond.a + '.' + e.bond.aPort + ' > ' + e.bond.b + '.' + e.bond.bPort + '  demand ' + n3(e.demand) + ' N  capacity ' + n3(e.capacity) + ' N' : 'fall  ' + e.id + ' -> ' + JSON.stringify(e.t)) + '   cause: ' + e.cause);
  await page.waitForTimeout(900);
  await page.screenshot({ path: out('shot.png') });
  await ev(() => { window.LegoMorph.view.hold = false; });
  await page.waitForTimeout(400);
  await idle();
  await page.screenshot({ path: out('shot-after.png') });
  const after = await ev(() => window.LegoMorph.getState());
  const letgo = (rf.events || []).filter((e) => e.op === 'letgo'), fell = (rf.events || []).filter((e) => e.op === 'fall');
  expect(rf.ok && letgo.length > 0 && letgo[0].demand > letgo[0].capacity, 'a bond lets go because demand ' + (letgo[0] ? n3(letgo[0].demand) : '?') + ' N > capacity ' + (letgo[0] ? n3(letgo[0].capacity) : '?') + ' N');
  expect(fell.length === 5 && fell.every((e) => after.parts.find((p) => p.id === e.id).where === 'pile'), 'the 3 bridge plates and the 2 load bricks fall back to the pile');
  expect(after.parts.length === before.parts.length, 'part count is conserved (I4): ' + before.parts.length + ' before, ' + after.parts.length + ' after');
  const log = await ev(() => window.LegoMorph.log());
  const mat = log.filter((e) => e.material);
  expect(mat.some((e) => e.op === 'letgo' && /clutch exceeded/.test(e.cause)) && mat.some((e) => e.op === 'fall' && /P6/.test(e.cause)), 'the log records the let-go and the falls as material events with their cause (' + mat.length + ' material entries)');
  expect(lh[0].capacity === letgo[0].capacity, 'both outcomes used the same capacity; only the lever arm of the load changed');
  await strained('what still stands');
  expect((await report('after the collapse')).ok, 'invariants I1 to I7 pass after the collapse');

  console.log('\n5. REFUSALS: illegal operations return the property that refused them');
  const id = after.parts.find((p) => p.where === 'pile' && p.part === '3003').id, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  await apply({ op: 'pick', id });
  for (const [what, op, want] of [
    ['overlapping press', { op: 'press', id, t: [-220, -30, 0], r: I }, 'P5'],
    ['floating press', { op: 'press', id, t: [0, -200, 0], r: I }, 'P4'],
    ['press with no coincident ports', { op: 'press', id, t: [5, -24, 3], r: I }, 'P4|P5'],
    ['scaled part', { op: 'press', id, t: [0, -24, 0], r: [2, 0, 0, 0, 1, 0, 0, 0, 1] }, 'P1'],
    ['unknown verb', { op: 'melt', id }, 'P1'],
  ]) { const r = await apply(op); console.log('  ' + what.padEnd(31) + ' -> ' + JSON.stringify(r)); expect(!r.ok && new RegExp('^(' + want + ')$').test(r.refusedBy), what + ' is refused by ' + r.refusedBy); }
  await apply({ op: 'drop', id });

  console.log('\n6. REPLAY: the five-verb log applied to a fresh page gives the same state');
  const page2 = await browser.newPage();
  await page2.goto(URL);
  await page2.evaluate(() => window.LegoMorph.ready);
  const full = await ev(() => window.LegoMorph.log());
  const same = await page2.evaluate((entries) => { for (const e of entries) if (!e.material) window.LegoMorph.apply(e); return JSON.stringify(window.LegoMorph.getState()) + JSON.stringify(window.LegoMorph.log()); }, full);
  expect(same === await ev(() => JSON.stringify(window.LegoMorph.getState()) + JSON.stringify(window.LegoMorph.log())), 'replay of ' + full.filter((e) => !e.material).length + ' operations reproduces the state and the ' + full.filter((e) => e.material).length + ' material events');
  expect((await report('at the end')).ok, 'invariants I1 to I7 pass at the end');

  await browser.close();
  console.log('\n' + (fails.length ? 'SELFTEST FAILED: ' + fails.join('; ') : 'SELFTEST PASSED'));
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
