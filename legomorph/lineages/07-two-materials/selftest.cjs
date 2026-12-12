#!/usr/bin/env node
// selftest.cjs — drives the page through window.LegoMorph and prints what the materials did.
// Serve the repository root first:  python3 -m http.server 8707 --directory <repo>
// Then:  node selftest.cjs            (writes shot.png and outcome-table.md next to this file)
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const BASE = process.env.LEGOMORPH_URL || 'http://localhost:8707/legomorph/lineages/07-two-materials/index.html';
const fails = [];
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); if (!ok) fails.push(name); };

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => { console.log('pageerror:', e.message); fails.push('pageerror'); });
  await page.goto(BASE + '?seed=1');
  await page.evaluate(() => window.LegoMorph.ready);

  // ---------- signature moment 1: the same pulls under a pushed mound and under a loose mound ----------
  const sandMoment = await page.evaluate(() => {
    const L = window.LegoMorph, { A, B, dumpA, dumpB } = L.moments(), sum = (evs, type) => evs.filter(e => e.type === type).reduce((n, e) => n + e.n, 0);
    const tunnel = (c, dump) => {
      const out = { dug: 0, collapsed: 0, avalanched: 0, pulls: [] };
      for (let m = 0; m < 7; m++) {
        const r = L.hand('pull', { p: [c[0], -15, c[1] - 90 + 30 * m] });
        out.pulls.push(r.ok ? r.events.map(e => `${e.type} x${e.n}`).join(', ') : r.reason);
        if (r.ok) { out.dug += sum(r.events, 'dig'); out.collapsed += sum(r.events, 'collapse'); out.avalanched += sum(r.events, 'avalanche'); L.hand('put', { p: dump }); }
      }
      const mid = [c[0], -15, c[1]];
      out.centreOpen = !L.probe(mid);
      out.roofAbove = !!L.probe([c[0], -27, c[1]]);
      out.seeThrough = [-60, -30, 0, 30, 60].every(dz => !L.probe([c[0], -15, c[1] + dz]));
      return out;
    };
    const before = L.getState().sand;
    let pushes = 0, packedCells = 0;
    for (const dx of [-50, 0, 50]) for (const dz of [-50, 0, 50]) for (let q = 0; q < 2; q++) { const r = L.hand('push', { p: [A[0] + dx, -76, A[1] + dz] }); pushes += r.ok ? 1 : 0; packedCells += r.ok ? sum(r.events, 'compact') : 0; }
    const afterPush = L.getState().sand;
    const voids0 = afterPush.coveredVoids;
    const pushed = tunnel(A, dumpA); const voids1 = L.getState().sand.coveredVoids;
    const loose = tunnel(B, dumpB); const voids2 = L.getState().sand.coveredVoids;
    return { cellsBefore: before.cells, pushes, packedCells, packedAfterPush: afterPush.packed, pushed: { ...pushed, coveredVoids: voids1 - voids0 }, loose: { ...loose, coveredVoids: voids2 - voids1 }, cellsAfter: L.getState().sand.cells, inHand: L.getState().sand.inHand };
  });
  console.log('\n== Signature moment 1 (cell matter): 7 pulls under a mound pushed 18 times, the same 7 pulls under a loose mound ==');
  console.log(JSON.stringify(sandMoment, null, 1));
  check('pushed mound: tunnel is open end to end and the roof holds', sandMoment.pushed.seeThrough && sandMoment.pushed.roofAbove && sandMoment.pushed.collapsed === 0, `covered voids +${sandMoment.pushed.coveredVoids}, collapsed ${sandMoment.pushed.collapsed}`);
  check('loose mound: the same pulls collapse, no roof is left', sandMoment.loose.collapsed > 0 && !sandMoment.loose.roofAbove && sandMoment.loose.coveredVoids === 0, `collapsed ${sandMoment.loose.collapsed} cells, covered voids +${sandMoment.loose.coveredVoids}`);
  check('grains conserved through both tunnels', sandMoment.cellsBefore === sandMoment.cellsAfter + sandMoment.inHand, `${sandMoment.cellsBefore} = ${sandMoment.cellsAfter} + ${sandMoment.inHand}`);

  // ---------- signature moment 2: ports bond; a rigid part does not pass through another ----------
  const brickMoment = await page.evaluate(() => {
    const L = window.LegoMorph, Q = [0, 0, 1, 0, 1, 0, -1, 0, 0], H = [-1, 0, 0, 0, 1, 0, 0, 0, -1], out = { build: [], refusals: {} };
    const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const place = (id, t, r = I) => { const a = L.apply({ op: 'pick', id }); const b = L.apply({ op: 'press', id, t, r }); out.build.push({ id, pick: a.ok, press: b.ok, bonds: b.bonds ? b.bonds.length : 0, reason: b.reason }); return b; };
    place('b9', [-30, -24, -80], Q); place('b10', [30, -24, -80], Q);     // two posts on the floor
    place('b11', [-30, -48, -80], Q); place('b12', [30, -48, -80], Q);    // second course
    out.lintel = place('b1', [0, -72, -80]);                               // a 2 x 4 across the gap: the bond by coincident ports
    place('b17', [0, -80, -80]); place('b29', [-20, -104, -70]); place('b30', [20, -104, -90], H);
    place('b5', [60, -24, -80]);                                           // a 2 x 2 on the floor, touching the right post
    out.sideways = L.hand('push', { id: 'b5', dir: [-1, 0, 0] });           // sideways into the post
    out.sidewaysFree = L.hand('push', { id: 'b5', dir: [1, 0, 0] });        // sideways into open space
    L.hand('push', { id: 'b5', dir: [-1, 0, 0] });                          // and back
    out.bondedSideways = L.hand('push', { id: 'b1', dir: [1, 0, 0] });      // a bonded part pushed sideways
    L.apply({ op: 'pick', id: 'b2' });
    out.refusals.overlap = L.apply({ op: 'press', id: 'b2', t: [0, -72, -80], r: I });
    out.refusals.floating = L.apply({ op: 'press', id: 'b2', t: [0, -220, -80], r: I });
    out.refusals.halfPitch = L.apply({ op: 'press', id: 'b2', t: [60, -48, -70], r: Q });
    out.refusals.notHeld = L.apply({ op: 'press', id: 'b3', t: [0, -24, 0], r: I });
    out.refusals.pickUnder = L.apply({ op: 'pick', id: 'b11' });
    L.apply({ op: 'drop', id: 'b2' });
    // put, then push: a part let go over ports rests loose on them; a push seats it
    L.hand('take', { id: 'b6' }); L.hand('carry', { r: I });
    out.put = L.hand('put', { p: [60, -90, -80] });
    out.restsLooseAt = L.getState().parts.find(p => p.id === 'b6');
    out.pushLoose = L.hand('push', { id: 'b6' });
    out.seatedAt = L.getState().parts.find(p => p.id === 'b6');
    const s = L.getState();
    out.buildParts = s.parts.filter(p => p.where === 'build').length; out.bonds = s.bonds.length; out.parts = s.parts.length;
    return out;
  });
  console.log('\n== Signature moment 2 (rigid matter): press on coincident ports, push sideways into a neighbour ==');
  console.log(JSON.stringify(brickMoment, null, 1));
  check('press over coincident ports bonds', brickMoment.lintel.ok && brickMoment.lintel.bonds.length === 4, `${brickMoment.lintel.bonds && brickMoment.lintel.bonds.length} bonds on the lintel`);
  check('every scripted press accepted', brickMoment.build.every(b => b.pick && b.press), brickMoment.build.filter(b => !b.press).map(b => b.id + ' ' + b.reason).join('; '));
  check('sideways push into a neighbour refused by P5', !brickMoment.sideways.ok && brickMoment.sideways.refusedBy === 'P5', brickMoment.sideways.reason);
  check('sideways push into open space accepted', brickMoment.sidewaysFree.ok);
  check('overlapping press refused by P5', brickMoment.refusals.overlap.refusedBy === 'P5', brickMoment.refusals.overlap.reason);
  check('floating press refused by I3', brickMoment.refusals.floating.refusedBy === 'I3', brickMoment.refusals.floating.reason);
  check('press with no coincident ports refused by P4', brickMoment.refusals.halfPitch.refusedBy === 'P4', brickMoment.refusals.halfPitch.reason);
  check('put rests loose, push seats and bonds', brickMoment.put.ok && brickMoment.restsLooseAt.where === 'pile' && brickMoment.pushLoose.ok && brickMoment.pushLoose.bonds.length === 4 && brickMoment.seatedAt.where === 'build', `y ${brickMoment.restsLooseAt.t[1]} -> ${brickMoment.seatedAt.t[1]}`);

  // ---------- the two materials meet (optional; recorded as it went) ----------
  const meeting = await page.evaluate(() => {
    const L = window.LegoMorph, out = {}, at = [-340, 100], h = () => { const s = L.getState().sand, i = (at[0] - s.origin[0]) / 10, k = (at[1] - s.origin[2]) / 10; return s.heights.slice(k - 4, k + 4).map(row => row.slice(i - 6, i + 6).join(' ')); };
    out.before = h();
    L.hand('take', { id: 'b3' });
    out.pressIntoBed = L.hand('push', { t: [at[0], -26, at[1]], r: [1, 0, 0, 0, 1, 0, 0, 0, 1] });
    out.withPartIn = h();
    out.partRests = L.getState().parts.find(p => p.id === 'b3');
    out.takeOut = L.hand('take', { id: 'b3' });
    out.mould = h();
    out.putBack = L.hand('put', { p: [at[0], -90, at[1]] });
    out.partOnBed = L.getState().parts.find(p => p.id === 'b3');
    out.scoop = L.hand('take', { p: [-235, -76, -55] });
    out.pourOver = L.hand('put', { p: [at[0], -90, at[1]] });
    const top = out.partOnBed.t[1] - 4;
    out.cellOnPart = L.probe([at[0] + 5, top - 3, at[1] + 5]);
    out.after = h();
    return out;
  });
  console.log('\n== The two materials meet (heights in layers around the spot; rows are z, columns are x) ==');
  console.log(JSON.stringify(meeting, null, 1));
  check('a rigid part pressed into cells: the cells yield and the part rests on them', meeting.pressIntoBed.ok, meeting.pressIntoBed.ok ? meeting.pressIntoBed.events.map(e => e.type).join(',') : meeting.pressIntoBed.reason);
  check('cells poured over a rigid part rest on it', !!meeting.cellOnPart && meeting.cellOnPart.filled, JSON.stringify(meeting.cellOnPart));

  // ---------- records ----------
  const records = await page.evaluate(() => { const L = window.LegoMorph; return { inv: L.invariants(), replay: L.replayCheck(), log: L.log().length, refusals: L.refusals().length, bare: L.refusals().filter(r => !r.refusedBy).length, breaker: L.breaker(), ldraw: L.exportLDraw().split('\n').filter(l => l.startsWith('1 ')).length, table: L.outcomeTable() }; });
  console.log('\n== Tool-by-material outcome table (each row run on a fresh copy of the scene, through hand()) ==');
  console.log(records.table.markdown);
  fs.writeFileSync(path.join(__dirname, 'outcome-table.md'), '# Outcome table, produced by `LegoMorph.outcomeTable()` (selftest.cjs)\n\n' + records.table.markdown + '\n');
  console.log('\n== Invariant report ==');
  for (const r of records.inv.results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.material.padEnd(6)} ${r.id.padEnd(4)} ${r.detail}`);
  check('all invariants hold after both moments', records.inv.ok);
  check('the log replays to the same state', records.replay.ok, `${records.replay.operations} operations`);
  check('every refusal names a property or invariant', records.bare === 0, `${records.refusals} refusals`);
  console.log(`log ${records.log} operations; LDraw export ${records.ldraw} type-1 lines; circuit breaker ${records.breaker ? 'TRIPPED ' + JSON.stringify(records.breaker) : 'never tripped'}`);

  // ---------- the shot: the held tunnel and the build in one view ----------
  const view = process.env.VIEW ? JSON.parse(process.env.VIEW) : [[-365, 112, 690], [-215, 8, 0]];
  await page.evaluate(v => window.LegoMorph.view(v[0], v[1]), view);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(__dirname, 'shot.png') });

  // ---------- pointer events: one real drag and one real tap on the canvas ----------
  const pointer = await (async () => {
    const before = await page.evaluate(() => window.LegoMorph.log().length);
    const [from, to] = await page.evaluate(() => { const L = window.LegoMorph, s = L.getState().sand; return [L.screen([-235, -s.heights[10][32] * 2 - 1, -55]), L.screen([-300, -7, 110])]; });
    await page.mouse.move(from[0], from[1]); await page.mouse.down(); await page.mouse.move(from[0] + 12, from[1] - 12, { steps: 3 }); await page.mouse.move(to[0], to[1], { steps: 8 }); await page.mouse.up();
    await page.mouse.move(to[0], to[1]); await page.mouse.down(); await page.mouse.up();
    return page.evaluate(n => ({ ops: window.LegoMorph.log().slice(n).map(e => e.action), last: window.LegoMorph.refusals().slice(-1)[0], inv: window.LegoMorph.invariants().ok }), before);
  })();
  console.log('\n== Pointer: mouse drag then tap on the tray ==\n' + JSON.stringify(pointer));
  check('pointer drag and tap reach the hand', (pointer.ops.includes('take') || pointer.ops.includes('pull')) && pointer.ops.includes('carry') && pointer.ops.includes('put') && pointer.ops.includes('push') && pointer.inv, pointer.ops.join(' '));

  // ---------- separation ----------
  console.log('\n== Separation check (check-separation.cjs) ==');
  let sep; try { sep = JSON.parse(execFileSync('node', [path.join(__dirname, 'check-separation.cjs')], { encoding: 'utf8' })); } catch (e) { sep = JSON.parse(e.stdout); }
  console.log(`tool files ${sep.tool.files.join(', ')}: ${sep.tool.lines} lines, ${sep.tool.hits.length} hits; interpreter: ${sep.interpreter.lines} lines, ${sep.interpreter.hits.length} hits; words ${sep.words.join(', ')}; ${sep.partIds.length} part ids; unit models ${sep.interpreter.unitModels.join(', ')}`);
  for (const h of [...sep.tool.hits, ...sep.interpreter.hits]) console.log(`  hit ${h.file}:${h.line} ${h.rule}: ${h.text}`);
  check('no material word, part id, or material branch in tool or interpreter', sep.ok);

  // ---------- a third contract, same tool ----------
  const page3 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page3.on('pageerror', e => { console.log('pageerror:', e.message); fails.push('pageerror3'); });
  await page3.goto(BASE + '?seed=1&scene=scene-three.json');
  await page3.evaluate(() => window.LegoMorph.ready);
  const third = await page3.evaluate(() => {
    const L = window.LegoMorph, { C } = L.moments(), s0 = L.getState(), out = { materials: s0.materials, collapsed: 0 };
    for (let m = 0; m < 5; m++) { const r = L.hand('pull', { p: [C[0], -15, C[1] - 60 + 30 * m] }); if (r.ok) { out.material = r.material; out.collapsed += r.events.filter(e => e.type === 'collapse').reduce((n, e) => n + e.n, 0); L.hand('put', { p: [-350, -76, 320] }); } }
    out.centreOpen = !L.probe([C[0], -15, C[1]]);
    out.roofAbove = !!L.probe([C[0], -25, C[1]]);
    out.coveredVoids = L.getState().wetSand.coveredVoids; out.packed = L.getState().wetSand.packed;
    out.inv = L.invariants(); out.rows = L.outcomeTable().rows.filter(r => r.material === out.material);
    return out;
  });
  console.log('\n== Third contract (scene-three.json adds one contract file; no tool change) ==');
  console.log(JSON.stringify({ ...third, inv: third.inv.ok, rows: third.rows.map(r => `${r.action}: ${r.ok ? 'accepted' : 'REFUSED'}: ${r.outcome} ${r.measure}`) }, null, 1));
  check('third contract loads and answers the same hand', third.materials.length === 3 && third.inv.ok && third.rows.length > 0);
  check('third material: a roof holds over the dug centre with no push at all (its cohesion is in its contract)', third.centreOpen && third.roofAbove && third.packed === 0 && third.coveredVoids > 0, `covered voids ${third.coveredVoids}, collapsed ${third.collapsed}`);
  await page3.screenshot({ path: path.join(__dirname, 'shot-three.png') });

  await browser.close();
  console.log(`\n${fails.length ? 'SELFTEST FAILED: ' + fails.join(', ') : 'SELFTEST PASSED'}`);
  process.exit(fails.length ? 1 : 0);
})();
