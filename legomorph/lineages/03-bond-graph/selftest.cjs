// Lineage 03-bond-graph self test. Needs the static server at the repository root:
//   python3 -m http.server 8703 --directory <repo>      then      node selftest.cjs
// Drives the page only through window.LegoMorph, prints the invariant report, saves shot.png.
const { chromium } = require('playwright');
const path = require('path');
const BASE = process.env.LM_BASE || 'http://localhost:8703/legomorph/lineages/03-bond-graph/index.html';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage(), errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));

  await page.goto(BASE + '?seed=1');
  await page.evaluate(() => window.LegoMorph.ready);
  const out = await page.evaluate(() => {
    const L = window.LegoMorph, ID = [1, 0, 0, 0, 1, 0, 0, 0, 1], s0 = L.getState();
    const two = s0.parts.filter(p => p.part === '3001' && p.where === 'pile').slice(0, 2).map(p => p.id);
    const steps = [];
    steps.push(['hand A picks ' + two[0], L.apply({ op: 'pick', id: two[0], hand: 'A' })]);
    steps.push(['hand B picks ' + two[1], L.apply({ op: 'pick', id: two[1], hand: 'B' })]);
    const base = L.getState().rev;                                   // both hands read this revision
    const pose = { t: [0, -24, 0], r: ID };
    steps.push(['A presses at [0,-24,0], read rev ' + base, L.apply({ op: 'press', id: two[0], ...pose, hand: 'A', base })]);
    const refused = L.apply({ op: 'press', id: two[1], ...pose, hand: 'B', base });
    steps.push(['B presses at the same pose, read rev ' + base, refused]);
    const repaired = L.apply({ op: 'press', id: two[1], t: [0, -48, 20], r: ID, hand: 'B', base: L.getState().rev });
    steps.push(['B repairs: re-reads, presses one course up and one stud over', repaired]);
    const inv = L.invariants(), s1 = L.getState();
    // the breaker, on the page
    const spare = s1.parts.find(p => p.part === '3003' && p.where === 'pile').id, before = { rev: s1.rev, hash: L.hash() };
    const fault = L.fault({ op: 'press', id: spare, t: [0, -24, 0], r: ID, hand: 'X' });
    const open = L.breaker(), whileOpen = L.apply({ op: 'pick', id: spare }), after = { rev: L.getState().rev, hash: L.hash() };
    L.resetBreaker('selftest');
    const afterReset = L.apply({ op: 'pick', id: spare }), back = L.apply({ op: 'drop', id: spare });
    return { steps, inv, state: { rev: L.getState().rev, build: L.getState().parts.filter(p => p.where === 'build').length, bonds: L.getState().bonds.length, log: L.log().length, floor: s1.floor },
      breaker: { before, faultTripped: !!fault.tripped, failed: open.failed, culprit: open.culprit, whileOpen, after, restored: before.hash === after.hash, afterReset: afterReset.ok && back.ok }, finalInv: L.invariants(), ldraw: L.exportLDraw() };
  });
  console.log('== representative passage (page, ?seed=1) ==');
  for (const [what, res] of out.steps) console.log((res.ok ? 'ok      ' : 'REFUSED ') + what + (res.ok ? ' -> rev ' + res.rev + (res.bonds ? ', ' + res.bonds.length + ' bonds' : '') : ' -> ' + res.refusedBy + ' | ' + res.reason));
  console.log('== invariants after both ==');
  for (const r of out.inv.results) console.log(r.id, r.ok ? 'ok  ' : 'FAIL', r.detail);
  console.log('state', JSON.stringify(out.state));
  console.log('== circuit breaker (page) ==');
  console.log('unchecked overlapping press tripped:', out.breaker.faultTripped, 'failed:', out.breaker.failed, 'culprit rev:', out.breaker.culprit && out.breaker.culprit.rev);
  console.log('while open:', out.breaker.whileOpen.refusedBy, '|', out.breaker.whileOpen.reason.slice(0, 120));
  console.log('state hash before', out.breaker.before.hash, 'after restore', out.breaker.after.hash, 'restored:', out.breaker.restored, '| commits again after reset:', out.breaker.afterReset);
  console.log('invariants at end:', out.finalInv.ok);
  console.log(out.ldraw.trim());

  await page.goto(BASE + '?replay=1');
  const rep = await page.evaluate(async () => { await window.LegoMorph.ready; const L = window.LegoMorph, s = L.getState(); return { replay: L.replay, rev: s.rev, build: s.parts.filter(p => p.where === 'build').length, parts: s.parts.length, bonds: s.bonds.length, inv: L.invariants().ok, journal: L.journal().length }; });
  console.log('== replay (page, ?replay=1) ==');
  console.log(JSON.stringify(rep));
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(__dirname, 'shot.png') });
  console.log('saved shot.png; page errors:', errors.length ? errors : 'none');
  await browser.close();
  const pass = out.steps[2][1].ok && !out.steps[3][1].ok && /^P\d$/.test(out.steps[3][1].refusedBy) && out.steps[4][1].ok && out.inv.ok && out.breaker.faultTripped && out.breaker.restored && out.finalInv.ok && rep.replay.same && rep.inv && !errors.length;
  console.log(pass ? 'SELFTEST PASS' : 'SELFTEST FAIL'); process.exit(pass ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
