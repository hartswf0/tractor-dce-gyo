// Renders the figures for the write-up from the live bench. Usage: node shoot.cjs <base-url>
const { chromium } = require('playwright');
const path = require('path');
const base = process.argv[2] || 'http://localhost:8720/legomorph/solid/index.html';
const SHOTS = [
  { name: 'technic-hole', parts: '3700,3024', a: [0, -60, 0], b: { rot: 4, t: [0, 10, 9.5] }, cam: [[75, 92, -70], [0, 48, -6]], ghost: 0.4 },
  { name: 'headlight-back', parts: '4070,3024', a: [0, -60, 0], b: { rot: 4, t: [0, 10, -13.5] }, cam: [[70, 88, 60], [0, 50, 6]], ghost: 0.4 },
  { name: 'tube-interior', parts: '3001,3024', a: [0, -90, 0], b: { rot: 0, t: [20, 23.5, 0] }, cam: [[70, 12, 75], [8, 72, 0]], ghost: 0.45 },
  { name: 'jumper-centre', parts: '3794b,3004', a: [0, -60, 0], b: { rot: 0, t: [0, -23.5, 0] }, cam: [[70, 95, 85], [0, 66, 0]], ghost: 0.5, ghostB: true },
];
(async () => {
  const br = await chromium.launch();
  const out = {};
  for (const s of SHOTS) {
    const p = await br.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 2 });
    await p.goto(`${base}?parts=${s.parts}&seed=1`);
    await p.waitForFunction(() => window.LegoMorph && window.LegoMorph.ready);
    out[s.name] = await p.evaluate(async (s) => {
      const L = window.LegoMorph; await L.ready;
      const [A, B] = L.parts().map((x) => x.uid);
      L.setPose(A, L.rotations.IDENTITY, s.a);
      const r = L.setPose(B, s.b.rot, s.a.map((v, i) => v + s.b.t[i]));
      if (s.ghost) L.ghost(s.ghostB ? B : A, s.ghost);
      L.view(...s.cam); document.getElementById('say').textContent = '';
      return r;
    }, s);
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(__dirname, s.name + '.png') });
    await p.close();
  }
  const p = await br.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  await p.goto(base);
  await p.waitForFunction(() => window.LegoMorph && window.LegoMorph.ready, null, { timeout: 180000 });
  await p.evaluate(() => window.LegoMorph.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'pile.png') });
  await br.close();
  console.log(JSON.stringify(out, null, 1));
})();
