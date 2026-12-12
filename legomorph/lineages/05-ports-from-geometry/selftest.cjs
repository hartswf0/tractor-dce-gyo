// selftest.cjs — load the page, print the validation results, save shot.png (1440 x 900, deviceScaleFactor 2).
//   python3 -m http.server 8705 --directory <repository root>   (in another shell)
//   node selftest.cjs [url]
const { chromium } = require('playwright');
const path = require('path');
const URL = process.argv[2] || 'http://localhost:8705/legomorph/lineages/05-ports-from-geometry/index.html?seed=1';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('request failed: ' + r.url()));
  const external = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:8705/')) external.push(r.url()); });
  await page.goto(URL);
  const ready = await page.evaluate(() => window.LegoMorph.ready);
  console.log('lineage', await page.evaluate(() => window.LegoMorph.lineage), 'ready', JSON.stringify(ready));
  const inv = await page.evaluate(() => window.LegoMorph.invariants());
  for (const r of inv.results) console.log((r.ok ? 'PASS ' : 'FAIL ') + r.id + '  ' + r.detail);
  console.log('invariants ok:', inv.ok);
  const info = await page.evaluate(() => {
    const L = window.LegoMorph, s = L.getState(), c = L.coverage;
    return {
      state: { rev: s.rev, parts: s.parts.length, first: s.parts[0] },
      ports3001: L.ports('3001').length, class3039: L.classOf('3039'),
      vocabulary: c.vocabulary.map((v) => `${v.type} ${v.parts} parts / ${v.ports} ports`),
      curve: c.coverage.strict.steps.slice(0, 10).map((x) => `${x.add} ${x.shareOfAllFiles}%`),
      ldrawLines: L.exportLDraw().split('\n').filter((l) => l.startsWith('1 ')).length,
    };
  });
  console.log(JSON.stringify(info, null, 1));
  // the scripted handling: pick up a 2 x 4 brick, turn it so studs and sockets both show
  const acts = await page.evaluate(() => {
    const L = window.LegoMorph;
    const a = L.apply({ op: 'pick', id: '3001' });
    const c = Math.cos(-2.05), s = Math.sin(-2.05), c2 = Math.cos(0.5), s2 = Math.sin(0.5);
    // Rx(-2.05) after Ry(0.5): the underside tilts toward the eye, the studs stay in sight
    const r = [c2, 0, s2, s * s2, c, -s * c2, -c * s2, s, c * c2];
    const b = L.apply({ op: 'turn', id: '3001', r });
    const refused = L.apply({ op: 'press', id: '3001', t: [0, 0, 0], r });
    return { pick: a, turn: b, press: refused, log: L.log() };
  });
  console.log('scripted', JSON.stringify(acts));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(__dirname, 'shot.png') });
  const after = await page.evaluate(() => window.LegoMorph.invariants().ok);
  console.log('invariants after handling:', after, '| requests outside the repository:', external.length, '| page errors:', errors.length, errors.slice(0, 5).join(' ; '));
  await browser.close();
  process.exit(inv.ok && after && !errors.length && !external.length ? 0 : 1);
})();
