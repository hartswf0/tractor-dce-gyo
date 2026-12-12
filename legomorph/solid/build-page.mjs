// Writes legomorph/index.html: the status page for the solid-contact direction. Every number on the page is read
// from the result files in solid/results/. Run: node legomorph/solid/build-page.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const J = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = (v) => Number(v).toLocaleString('en-US');
const pct = (v, d = 1) => (100 * v).toFixed(d) + '%';
const tidy = (s) => String(s).replace(/\s+/g, ' ').trim();

const C = J('results/census-summary.json');
const pairs = J('results/summary.json');
const L = J('results/landscape-3001-3001.json');

// ---------- images: downscale the bench renders to JPEG so the page is one file
async function images() {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const out = {};
  for (const [name, w] of [['technic-hole', 760], ['headlight-back', 760], ['tube-interior', 760], ['jumper-centre', 760], ['field', 1500], ['field-moved', 1500], ['marks', 760], ['sand-press', 690], ['sand-slump', 690], ['sand-fired', 690], ['island-field', 1500], ['island-places', 1500], ['island-joins', 1500], ['island-layers', 1500], ['island-phone', 520], ['castle-in-field', 1500], ['worlds-rim', 1500], ['world-castle', 1500], ['world-gods', 1500], ['world-barracuda', 1500], ['cast-island', 1500], ['phone-hand', 520], ['phone-cast', 520]]) {
    if (!fs.existsSync(path.join(here, 'figures', name + '.png'))) continue;
    const b64 = fs.readFileSync(path.join(here, 'figures', name + '.png')).toString('base64');
    const page = await browser.newPage({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0"><img id="i" style="width:${w}px;display:block" src="data:image/png;base64,${b64}"></body>`);
    out[name] = 'data:image/jpeg;base64,' + (await (await page.$('#i')).screenshot({ type: 'jpeg', quality: 78 })).toString('base64');
    await page.close();
  }
  await browser.close();
  return out;
}
const img = await images();
const { familiesAndMarks } = await import('./build-families.mjs');
const FAMS = (await familiesAndMarks([])).families;
const CP = JSON.parse(fs.readFileSync(path.join(here, 'results/compare-ports.json'), 'utf8'));
const share = (a, b) => (100 * a / b).toFixed(1) + '%';
// the other builders' builds and the real sets, read under the rules (check-builds.mjs)
const CB = J('results/check-builds.json'), CK = J('results/check-kits.json');
const BI = J('results/check-beacon.json').builds[0];
const P = J('results/play-island.json'); // what the pointer test and the timing runs on the island returned
// ---------- the count that a limit leaves
const LAD = J('results/ladder.json');     // random library parts lowered onto the island and onto one brick (ladder.mjs)
const JOIN = J('results/join-island.json'); // the pointer play that joins the builds of the island
const lgBags = (kinds, k = 300) => { let v = 0; for (let i = 1; i <= k; i++) v += Math.log10((kinds - 1 + i) / i); return v; }; // log10 of the count of bags of k parts from this many kinds, a kind as often as wanted
const sci = (lg, d = 3) => `${(10 ** (lg - Math.floor(lg))).toFixed(d)} × 10<sup>${Math.floor(lg)}</sup>`;
const TWO = (() => { // two 2 x 4 bricks: the held poses that the search found with only 'up' free, as places (holds-3001-3001.json)
  const out = [];
  for (const h of J('results/holds-3001-3001.json').holds) {
    if (h.free.join() !== '+y') continue;
    if (!out.some((c) => c.r === h.r && c.t.every((v, i) => Math.abs(v - h.t[i]) <= 2))) out.push(h);
  }
  const turns = [...new Set(out.map((h) => h.r))].map((r) => out.filter((h) => h.r === r).length).sort((x, y) => x - y);
  return { all: out.length, along: turns[0], across: turns[1] };
})();
// ---------- worlds, people and vehicles; the phone; what part comes next
const WR = J('results/worlds.json').rows, CASTR = J('results/cast.json').rows, PH = J('results/phone.json');
const LIFT = fs.existsSync(path.join(here, 'results/cast-lift.json')) ? J('results/cast-lift.json') : null;
const RIM = fs.existsSync(path.join(here, 'results/rim.json')) ? J('results/rim.json') : null;
const NXW = fs.existsSync(path.join(here, 'results/next-worlds.json')) ? J('results/next-worlds.json') : null;
const CORP = J('../next/results-corpus.json'), BASE = J('../next/results-baseline.json'), CHG = J('../next/results-changes.json');
const LOO = CHG.eachSetHeldOut, LSP = CHG.landingSplit, LND = CHG.theLanding;
const WL = Object.fromEntries(WR.map((r) => [r.key, r]));
const bigW = WR.reduce((a, r) => (r.read > a.read ? r : a));
const p1 = (v) => (100 * v).toFixed(1);
const lad = LAD.island, one = LAD.oneBrick;
const askedAll = LAD.rows.reduce((a, r) => a + (r.islandAsked ?? 0), 0), heldAll = LAD.rows.reduce((a, r) => a + (r.island ?? 0), 0);
const J0 = JOIN.rows[0], JP = JOIN.rows.filter((r) => r.by === 'pointer' && r.after < r.buildsBefore), JR = JOIN.rows.find((r) => !r.reached && r.joins), JN = JOIN.rows.filter((r) => r.joins === 0);
const ISL = Object.fromEntries(J('results/check-islands.json').builds.map((b) => [b.build, b]));
const GROUPS = [
  ['Real sets', 'kits/ · 18 sets drawn by people', CK.builds],
  ['Arena castles', 'slipcase-build/arena · agents place by open ports', CB.builds.filter((b) => b.build.startsWith('arena-'))],
  ['Gauntlet and cards', 'gauntlet.html', CB.builds.filter((b) => /^(gauntlet|card)-/.test(b.build))],
  ['Scriptorium and cathedral', 'medusa-scriptorium.html, cathedral-forager.html', CB.builds.filter((b) => /^(medusa|cathedral)-/.test(b.build))],
  ['Expeditions', 'hms-beagle, isabela, santiago', CB.builds.filter((b) => /^(hms-beagle|isabela|santiago)$/.test(b.build))],
  ['Doctrines', 'lego-operator-trace, lego-correspondence', CB.builds.filter((b) => /^(operator-trace|correspondence)$/.test(b.build))],
  ['Finch pages', 'finch-ground, finch-cactus, finch-warbler', CB.builds.filter((b) => b.build.startsWith('finch-'))],
  ['Models at the root', 'five .mpd files; who wrote them is not recorded', CB.builds.filter((b) => /^(fabuland|data-center|simpsons|mars-rover|truck)/.test(b.build))],
].map(([name, from, rows]) => { const t = (k) => rows.reduce((a, r) => a + r[k], 0); return { name, from, n: rows.length, lines: t('lines'), read: t('read'), skew: t('skew'), held: t('held'), rest: t('rest'), alone: t('alone'), share: t('share') }; });
const STATE = [['held', 'held on four sides', '#1f6fb2'], ['rest', 'touches, not held', '#2a9d8f'], ['alone', 'touches nothing', '#8d6cc0'], ['share', 'shares volume', '#cc5a14']];
const stateBar = (g) => `<div class="sbar" role="img" aria-label="${STATE.map(([k, w]) => `${w} ${share(g[k], g.read)}`).join(', ')}">${STATE.map(([k, w, c]) => (g[k] ? `<i style="flex:${g[k]};background:${c}" title="${w}: ${n(g[k])} of ${n(g.read)} (${share(g[k], g.read)})"></i>` : '')).join('')}</div>`;
const buildRows = GROUPS.map((g) => `<tr><td><b>${g.name}</b><br><span class="dim">${g.from}</span></td><td class="num">${g.n}</td><td class="num">${n(g.read)}</td><td style="min-width:200px">${stateBar(g)}</td><td class="num">${share(g.held, g.read)}</td><td class="num">${share(g.alone, g.read)}</td><td class="num">${share(g.share, g.read)}</td><td class="num">${share(g.skew, g.lines)}</td></tr>`).join('\n');
const KIT = GROUPS[0], ARENA = GROUPS[1], FINCH = GROUPS.find((g) => g.name === 'Finch pages'), EXP = GROUPS.find((g) => g.name === 'Expeditions');
const ALLB = { read: CB.total.read, held: CB.total.held, share: CB.total.share, alone: CB.total.alone, lines: CB.total.lines };
const UCS = CK.builds.find((b) => b.build.startsWith('10174'));
const famWord = { both: 'A plate holds firm on it, and it holds firm on a stud below.', side: 'A plate holds firm on one of its four sides.', pin: 'A pin holds firm in one of its sides, or a pin is the only thing that holds firm.', takes: 'It holds firm on a stud. No plate holds firm on it.', gives: 'A plate holds firm on it. It holds firm on nothing.', none: 'None of the three probes found a firm hold.' };

// ---------- figure 1: where a 2x4 brick comes to rest on another, at every offset
const LATERAL = 0b110011;
const sinkOf = (c) => (c[2] === null ? null : +(c[2] - L.flat).toFixed(1));
const sinks = [...new Set(L.cells.map(sinkOf).filter((v) => v !== null))].sort((a, b) => a - b);
const RAMP = ['#cfe2f8', '#a9cbf2', '#7fb0ea', '#5594df', '#2f78cf', '#1b5fb0', '#124a8c', '#0c3768'];
const colorOf = (s) => RAMP[Math.min(RAMP.length - 1, Math.round((s - sinks[0]) / Math.max(1e-9, sinks[sinks.length - 1] - sinks[0]) * (RAMP.length - 1)))];
const CW = 8, X0 = 46, Y0 = 10;
const W = L.xs.length * CW, Hh = L.zs.length * CW;
let rects = '';
const held = [];
for (let r = 0; r < L.zs.length; r++) {
  let run = null;
  for (let c = 0; c <= L.xs.length; c++) {
    const cell = c < L.xs.length ? L.cells[r * L.xs.length + c] : null;
    const s = cell ? sinkOf(cell) : undefined;
    if (cell && cell[2] !== null && (cell[3] & LATERAL) === LATERAL) held.push(cell);
    if (run && run.s !== s) { if (run.s !== null) rects += `<rect x="${X0 + run.c * CW}" y="${Y0 + r * CW}" width="${(c - run.c) * CW}" height="${CW}" fill="${colorOf(run.s)}"/>`; run = null; }
    if (!run && cell) run = { c, s };
  }
}
const marks = held.map((c) => `<circle cx="${X0 + (L.xs.indexOf(c[0]) + 0.5) * CW}" cy="${Y0 + (L.zs.indexOf(c[1]) + 0.5) * CW}" r="7" fill="none" stroke="var(--surface)" stroke-width="2"/><circle cx="${X0 + (L.xs.indexOf(c[0]) + 0.5) * CW}" cy="${Y0 + (L.zs.indexOf(c[1]) + 0.5) * CW}" r="3" fill="var(--surface)"/>`).join('');
const xt = L.xs.filter((x) => x % 20 === 0).map((x) => `<text x="${X0 + (L.xs.indexOf(x) + 0.5) * CW}" y="${Y0 + Hh + 16}" text-anchor="middle">${x}</text>`).join('');
const zt = L.zs.filter((z) => z % 20 === 0).map((z) => `<text x="${X0 - 8}" y="${Y0 + (L.zs.indexOf(z) + 0.5) * CW + 4}" text-anchor="end">${z}</text>`).join('');
const landscapeSvg = `<svg class="viz" viewBox="0 0 ${X0 + W + 10} ${Y0 + Hh + 40}" role="img" aria-label="Map of where one 2 by 4 brick comes to rest when lowered onto another at ${n(L.cells.length)} offsets. It is held at ${held.length} offsets, all on a 20 LDU lattice.">
<g id="lsCells">${rects}</g>${marks}
<g class="tick">${xt}${zt}<text x="${X0 + W / 2}" y="${Y0 + Hh + 34}" text-anchor="middle">offset along the brick, LDU</text></g>
<rect id="lsHit" x="${X0}" y="${Y0}" width="${W}" height="${Hh}" fill="transparent"/>
</svg>`;
const lsData = { xs: L.xs, zs: L.zs, flat: L.flat, y: L.cells.map((c) => c[2]), m: L.cells.map((c) => c[3]), k: L.cells.map((c) => c[4]), cw: CW, x0: X0, y0: Y0 };
const heldXs = [...new Set(held.map((c) => c[0]))].sort((a, b) => a - b), heldZs = [...new Set(held.map((c) => c[1]))].sort((a, b) => a - b);
const legend = sinks.map((s) => `<span class="sw"><i style="background:${colorOf(s)}"></i>${s} LDU</span>`).join('');

// ---------- figure 2: how hard holds grip, as a share of the yardstick
const E = C.histogramEdges;
function bars(h, label, total) {
  const max = Math.max(...h), bw = 34, gap = 2, x0 = 8, base = 118, top = 14;
  const g = h.map((v, i) => {
    const hgt = max ? Math.max(v ? 2 : 0, (v / max) * (base - top)) : 0;
    const lab = `${E[i]}–${E[i + 1] === 99 ? 'more' : E[i + 1]} × yardstick: ${n(v)} holds (${total ? pct(v / total) : '0%'})`;
    return `<g><rect class="hit" x="${x0 + i * (bw + gap)}" y="${top}" width="${bw + gap}" height="${base - top}"><title>${lab}</title></rect>${v ? `<path class="bar" d="M${x0 + i * (bw + gap)},${base} v${-hgt + 3} q0,-3 3,-3 h${bw - 6} q3,0 3,3 v${hgt - 3} z"><title>${lab}</title></path>` : ''}${v === max ? `<text class="val" x="${x0 + i * (bw + gap) + bw / 2}" y="${base - hgt - 4}" text-anchor="middle">${n(v)}</text>` : ''}</g>`;
  }).join('');
  const ticks = E.slice(0, -1).map((e, i) => (i % 2 === 0 || e === 0.6 ? `<text x="${x0 + i * (bw + gap)}" y="${base + 14}" text-anchor="middle">${e}</text>` : '')).join('');
  const gx = x0 + E.indexOf(C.gripFraction) * (bw + gap) - gap / 2;
  return `<figure class="mult"><figcaption><b>${label}</b> · ${n(total)} holds</figcaption>
<svg class="viz" viewBox="0 0 ${x0 * 2 + h.length * (bw + gap)} ${base + 20}" role="img" aria-label="${esc(label)}: distribution of rub area as a share of the yardstick">
<line class="axis" x1="${x0}" x2="${x0 + h.length * (bw + gap) - gap}" y1="${base}" y2="${base}"/><line class="rule" x1="${gx}" x2="${gx}" y1="${top - 8}" y2="${base}"/>
${g}<g class="tick">${ticks}</g></svg></figure>`;
}
const hs = C.histogram.studParts.S, hn = C.histogram.noStudNameParts.S;
const tot = (h) => h.reduce((p, v) => p + v, 0);
const above = (h) => h.slice(E.indexOf(C.gripFraction)).reduce((p, v) => p + v, 0);
const histTable = `<table class="data"><thead><tr><th>Rub ÷ yardstick</th><th>On parts whose only holds are named studs</th><th>On parts with no stud in the file</th></tr></thead><tbody>${hs.map((v, i) => `<tr><td>${E[i]}–${E[i + 1] === 99 ? 'more' : E[i + 1]}</td><td>${n(v)}</td><td>${n(hn[i])}</td></tr>`).join('')}</tbody></table>`;

// ---------- tables
const pairRows = pairs.map((p) => `<tr><td><b>${esc(p.a)}</b> ${esc(tidy(p.aDesc))}</td><td><b>${esc(p.b)}</b> ${esc(tidy(p.bDesc))}</td><td class="num">${p.held1}</td><td class="num">${p.twoFree}</td><td class="num">${n(p.drops)}</td></tr>`).join('');
const K = C.behaviourKinds;
const kindRows = K.top.slice(0, 14).map((k) => `<tr><td class="num">${k.on}</td><td class="num">${k.into}</td><td class="num">${k.pin}</td><td class="num">${n(k.parts)}</td><td>${k.examples.slice(0, 3).map(([id, d]) => `<b>${esc(id)}</b> ${esc(tidy(d))}`).join(' · ')}</td></tr>`).join('');
const exList = (list, m) => list.slice(0, m).map((e) => `<li><b>${esc(e.id)}</b> ${esc(tidy(e.desc))}</li>`).join('');
const sc = C.studScore, done = C.filesDone >= C.filesInLibrary;
const kd = C.kinds;
const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
const benchSize = fs.existsSync(path.join(here, 'legomorph-bench.html')) ? (fs.statSync(path.join(here, 'legomorph-bench.html')).size / 1e6).toFixed(1) : null;
const packCount = benchSize ? +(fs.readFileSync(path.join(here, 'legomorph-bench.html'), 'utf8').match(/(\d+) real LDraw part files/) || [0, 0])[1] : 0;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lego Morph · the part is the rule</title>
<style>
:root{color-scheme:light dark;--bg:#ece8dd;--surface:#f8f5ee;--ink:#1d1b17;--mute:#676156;--line:#d5cebf;--series:#2f78cf;--accent:#b3261e;--warn:#8a5200}
@media (prefers-color-scheme:dark){:root{--bg:#151411;--surface:#1e1c18;--ink:#efebe2;--mute:#a59e90;--line:#37332c;--series:#4a94e8;--accent:#ff8a80;--warn:#f0b35a}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:920px;margin:0 auto;padding:36px 18px 80px}
h1{font-size:34px;line-height:1.1;margin:0 0 10px;letter-spacing:-.015em}
h2{font-size:23px;line-height:1.2;margin:52px 0 10px;letter-spacing:-.01em}
h3{font-size:17px;margin:28px 0 6px}
p{margin:0 0 12px;max-width:70ch}
.lede{font-size:19px;color:var(--mute)}
.stamp{font-size:13px;color:var(--mute);margin-bottom:26px}
ol.law{margin:14px 0 16px;padding:18px 22px 18px 44px;background:var(--surface);border:1px solid var(--line);border-radius:14px;font-size:20px;line-height:1.4}
ol.law li{margin:4px 0}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}
.tile{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.tile b{display:block;font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.tile span{font-size:13px;color:var(--mute);display:block;margin-top:3px}
figure{margin:16px 0}
figure.card,.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px}
figcaption{font-size:14px;color:var(--mute);margin-top:8px;max-width:74ch}
figure.mult figcaption{margin:0 0 4px;color:var(--ink)}
.viz{width:100%;height:auto;display:block}
.viz .tick text,.viz .val{font:11px system-ui,sans-serif;fill:var(--mute)}
.viz .val{fill:var(--ink)}
.viz .bar{fill:var(--series)}
.viz .hit{fill:transparent}
.viz .axis{stroke:var(--line);stroke-width:1}
.viz .rule{stroke:var(--mute);stroke-width:1;stroke-dasharray:3 3}
.legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--mute);margin-top:6px}
.sw{display:inline-flex;align-items:center;gap:5px}.sw i{width:12px;height:12px;border-radius:3px;display:inline-block}
.sw.ring i{background:var(--series);border-radius:50%;box-shadow:inset 0 0 0 3px var(--surface),0 0 0 1px var(--mute)}
#tip{position:fixed;pointer-events:none;background:var(--ink);color:var(--bg);font-size:12.5px;line-height:1.35;padding:6px 9px;border-radius:7px;display:none;z-index:5;max-width:240px}
.four{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}
.four figure{margin:0}
img{width:100%;height:auto;display:block;border-radius:9px}
table{border-collapse:collapse;width:100%;font-size:14.5px}
th,td{text-align:left;padding:7px 10px 7px 0;border-bottom:1px solid var(--line);vertical-align:top}
th{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--mute);font-weight:600}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.scroll{overflow-x:auto}
.dim{color:var(--mute);font-size:12.5px}
.sbar{display:flex;gap:2px;height:14px}.sbar i{display:block;min-width:2px;border-radius:2px}
table.cmp{min-width:720px}
table.cmp td:first-child{white-space:nowrap}
table.cmp tr:last-child td{background:var(--surface)}
details{margin:10px 0}summary{cursor:pointer;color:var(--mute);font-size:14px}
ul{margin:6px 0 12px;padding-left:20px}li{margin:3px 0;max-width:70ch}
ul.cols{columns:2;column-gap:28px;font-size:14.5px}@media (max-width:640px){ul.cols{columns:1}}
.note{border-left:3px solid var(--warn);padding:2px 0 2px 14px;color:var(--mute);margin:14px 0}
code{font:13.5px ui-monospace,Menlo,monospace;background:color-mix(in srgb,var(--ink) 8%,transparent);padding:1px 5px;border-radius:4px}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:12px}
</style>
</head>
<body>
<main>
<h1>Lego Morph: the part is the rule</h1>
<p class="lede">Second start. Nothing here is built on the tables that were already in the repository. The only input is the shape inside each LDraw file.</p>
<p><b>Newest:</b> <a href="#worlds">worlds, people and vehicles</a>, <a href="#phone">the phone</a>, and <a href="#next">what part comes next</a>. The rim now holds ${WR.length + 1} worlds and ${CASTR.length} people, animals and vehicles. The largest world that was read has ${n(bigW.read)} parts. A person is one body: lift any part and all of it comes. A pile on the rim holds the parts that ${BASE.sets} real sets most often put next, and a first test says how good that guess is: for a set that the tables did not see, the right part is among the first ten in ${p1(BASE.heldOut.which.mix.top10)} of 100 steps, and in ${p1(CHG.eachSetHeldOut.whenTheMouldChanges.mix.top10)} of 100 of the steps where the part changes.</p>
<p><b>Before that:</b> <a href="#count">count what a limit leaves</a>. The count of sets of 300 parts was made again from measurement. ${pct(lad.share)} of random library parts have a place on the island, so the material does not make the bag small: it gives each step a count. A part in the hand shows two counts, the places that hold it and the places that join two builds.</p>
<p><b>And before that:</b> <a href="#island">the island</a>. The field opens on the Beacon Island. ${P.opened.held} of its 305 parts are held by contact alone, in ${P.builds.length} builds. A part in the hand shows each place that would hold it. The Post Island, read under the same rules, is whole: ${ISL['Post-Island'].held} of ${ISL['Post-Island'].read} parts held.</p>
<p class="stamp">Page generated ${stamp} from the result files in <code>legomorph/solid/results/</code>.${done ? '' : ` The library run is still going: ${n(C.filesDone)} of ${n(C.filesInLibrary)} files so far, taken in random order.`}</p>

<h2 id="worlds">Worlds, people and vehicles</h2>
<p>You said that the field had no minifigs, no vehicles, and not the scale of the large builds. That was true. The field opened on one island of 305 parts, and it could not read a part that was turned off the square, so an arm, a sail and an open hinge were left out.</p>
<p>The Landing in <code>in-other-worlds</code> (<code>legomorph/beacon/300/</code>, on its main branch) already has what the field lacked, and it is the measure here: 32 people who can be dressed and can ride, 12 vehicles that drive, fly and row, and 12 Odyssey scenes as fixed scenery, the largest of 4,869 placements. Its people and vehicles are apart from its structure, and its contact is a check on a grid, as its own notes say. The field takes the other way: a person and a vehicle are parts under the same three rules as a brick, and nothing is in a strip or behind a button. The cost is scale and play: the field reads worlds of about a thousand parts, its people cannot be dressed, and nothing drives.</p>
<p>Three things were changed.</p>
<ul>
<li><b>A part that is turned is its own solid.</b> A part that the text turns off the square, or mirrors, is made solid as it is turned, from its own triangles. In the real sets here, ${p1(CORP.groups.real.tilted / CORP.groups.real.placements)} of 100 parts are turned this way. They are now read.</li>
<li><b>Worlds lie on the rim as things.</b> Each world is drawn small, one box for each part. Tap one and it comes to the centre. The world that was there goes back to the rim as you left it.</li>
<li><b>People, animals and vehicles lie on the rim as things.</b> Each is drawn from its own parts. Tap one, or drag it to a place: it comes into the world that is in the centre, whole.</li>
</ul>
<div class="tiles">
<div class="tile"><b>${WR.length + 1}</b><span>worlds on the rim</span></div>
<div class="tile"><b>${n(bigW.read)}</b><span>parts in the largest world that was read (${esc(bigW.name)})</span></div>
<div class="tile"><b>${CASTR.length}</b><span>people, animals and vehicles on the rim</span></div>
<div class="tile"><b>${WL.castle.pressedBodies}</b><span>people and horses in the King's Castle, each one body</span></div>
<div class="tile"><b>${WR.reduce((a, r) => a + r.sharedVolumePairs, 0)}</b><span>pairs of parts that share volume, in all worlds</span></div>
</div>
${img['worlds-rim'] ? `<figure class="card"><img alt="The field with the Beacon Island in the centre. On the rim lie piles of parts, a pile of whole small worlds, a pile of people and vehicles, a pile of parts that come next, and the tools." src="${img['worlds-rim']}"><figcaption>The rim now has three more piles: worlds, people and vehicles, and the parts that come next.</figcaption></figure>` : ''}
<div class="scroll"><table style="min-width:860px"><thead><tr><th style="min-width:150px">World</th><th style="min-width:170px">From</th><th class="num">Parts read</th><th class="num">Held</th><th class="num">Builds</th><th class="num">Pressed bodies</th><th class="num">Turned</th><th class="num">Drawn only</th><th class="num">Seconds</th></tr></thead><tbody>
<tr><td><b>Beacon Island</b></td><td>the LegoMorph Beacon studio</td><td class="num">305</td><td class="num">${P.opened.held}</td><td class="num">${P.builds.length}</td><td class="num">0</td><td class="num">0</td><td class="num">0</td><td class="num">${P.ready}</td></tr>
${WR.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.from)}</td><td class="num">${n(r.read)}</td><td class="num">${n(r.held)}</td><td class="num">${r.builds}</td><td class="num">${r.pressedBodies} (${r.pressedParts} parts)</td><td class="num">${r.turnedOffTheSquare}</td><td class="num">${r.sceneryParts}</td><td class="num">${r.seconds}</td></tr>`).join('\n')}
</tbody></table></div>
<p>Held: parts that contact alone holds. Builds: sets of parts that hold each other. Pressed bodies: people and animals that are each one body, with their count of parts. Turned: parts off the square. Drawn only: parts too large to make solid. Each world was brought to the centre of the one-file field by a call, with drawing off, on the test machine. A world is put with its middle at the centre of the ring, its large drawn parts counted. For a world wider than the ring, the ring grows and the camera goes back by the same measure, so the world does not lie over the piles of the rim. No page error came. No two parts share volume in any world. The time is the time to make each design solid and to let each part stand; a phone will take longer.</p>
<div class="two">
${img['world-castle'] ? `<figure class="card"><img alt="A grey castle of real LDraw parts in the centre of the field, with knights on its walls and horses in its yard." src="${img['world-castle']}"><figcaption>King's Castle, set 6080: ${n(WL.castle.read)} parts, ${n(WL.castle.held)} held by contact, ${WL.castle.pressedBodies} people and horses.</figcaption></figure>` : ''}
${img['world-barracuda'] ? `<figure class="card"><img alt="A sailing ship of real LDraw parts in the centre of the field. Its hull and sails are a little transparent." src="${img['world-barracuda']}"><figcaption>Black Seas Barracuda, set 6285: ${n(WL.barracuda.read)} parts, ${n(WL.barracuda.held)} held. The hull sections and the sails are too large to make solid here: they are drawn, and the hand passes through them.</figcaption></figure>` : ''}
${img['world-gods'] ? `<figure class="card"><img alt="A hall of the gods built of real LDraw parts, with seated figures." src="${img['world-gods']}"><figcaption>The Gods Consider Odysseus, Odyssey book 1 scene 1: ${n(WL.gods.read)} parts, ${n(WL.gods.held)} held.</figcaption></figure>` : ''}
${img['cast-island'] ? `<figure class="card"><img alt="The Beacon Island with a minifig with a bow and a small red car standing beside its house." src="${img['cast-island']}"><figcaption>Odysseus and a car, each dragged from the rim by the pointer to a place beside the house. Each stands whole.</figcaption></figure>` : ''}
</div>
<h3>A person is one pressed body</h3>
<p>The first try failed, and the failure says something about the material. A minifig came into the field and fell apart: ${13 - 4} of the 13 parts of Odysseus lay beside the build. The rules were right. In the part files, the arm is inside the torso, the leg is on the pin of the hips, and the hand is round the sword. These parts share volume, or hold each other from the side. A hand that lowers one part onto another cannot make these fits. They are made by a press at the factory.</p>
<p>So the field has one new statement, and it is about how a thing was made, not about a feature: <b>parts that came pressed together are one body.</b> The rules read a pressed body as one solid and do not ask about its inside. Lift any part of it and all of it comes. Which parts are pressed is decided in two ways. A thing from the pile of people and vehicles comes whole, as one body. In a world, the parts of the library's own classes "Minifig" and "Animal" that touch each other in the text are one body: a person or an animal, with what it wears, carries or rides.</p>
<ul>
<li>All ${CASTR.length} things of the pile were brought into the Beacon Island one after the other, each by a tap (no place given). Each came as one body: ${CASTR.filter((r) => r.comes === r.parts).length} of ${CASTR.length} lift whole, and ${CASTR.filter((r) => r.gaveWay === 0).length} of ${CASTR.length} stand with every part where the text puts it. No two parts outside a body share volume.</li>
<li><b>A fault that the picture found.</b> The first tests of this ran with drawing off and counted only which parts come with a lifted part. The first picture showed the truth: after a tap, a person was put at the middle of the island, and its parts were sent aside one by one. The body was one in name and in pieces on the table. Two things were wrong. The search for a bare place stopped 120 LDU from the centre, inside the island. And a part of a pressed body could give way alone. Now the search goes out to 590 LDU, and if one part of a body would pass through a part that is there, all of the body gives way as one. The test now measures the size of each thing after it arrives.</li>
${LIFT && LIFT.odysseus && LIFT.odysseus.liftCard ? `<li>With a real pointer, Odysseus was dragged from the rim to the water, then lifted by one part (${esc(LIFT.odysseus.liftBy)}) and carried over a plate of the island. ${LIFT.odysseus.inHand && LIFT.odysseus.inHand.snapped ? `The card said "${esc(LIFT.odysseus.handCard.split(' · ').slice(1).join(' · '))}". Let go, it was <b>${esc(LIFT.odysseus.seat && LIFT.odysseus.seat.state)}</b>, with no shared volume.` : `The pointer of the test did not find a place that holds it; let go, it was <b>${esc(LIFT.odysseus.seat && LIFT.odysseus.seat.state)}</b>.`}${LIFT.car && LIFT.car.seat ? ` The car came from the rim in the same way, all ${LIFT.car.parts} parts, and was lifted by one part (${esc(LIFT.car.liftBy)}). Let go on the island, it was <b>${esc(LIFT.car.seat.state)}</b>: its tyres stand on the studs and nothing blocks it from the sides, so the rules do not call it held.` : ''}${LIFT.top && LIFT.top.odysseus && LIFT.top.odysseus.seat && LIFT.top.odysseus.seat.state !== 'held' ? ` A limit: in a second run the grip was a high part (${esc(LIFT.top.odysseus.liftBy)}). The pointer of the test then did not bring the body down onto the plate, and it was ${esc(LIFT.top.odysseus.seat.state)}.` : ''}</li>` : ''}
<li>A person in a world keeps its place if no part of it would pass through a part outside it. If its legs would pass through its seat, the body is lifted straight up until it is free, and it sits on top of the seat. In The Gods Consider Odysseus, ${WL.gods.pressedRaised} of ${WL.gods.pressedBodies} bodies sit a little higher than the text puts them, and ${WL.gods.pressedAside} stand${WL.gods.pressedAside === 1 ? 's' : ''} beside the build.</li>
</ul>
<p class="note">Limits. A pressed body cannot be taken apart and its arms cannot be posed: no tool frees it yet. A vehicle from the pile is one body, so its wheels do not turn and no part can be taken off it. In a world, a vehicle is not pressed: it is parts, and a wheel that the text pushes onto its pin gives way like any part that would share volume. A rider and a horse are one body only because both are of the classes named above; a rider on a part of another class stands or sits beside it. The classes are the library's own first word of a part's name. This is the one place where a name is used, and it is used to say how a thing was made.</p>
<h3>What is still too large</h3>
<ul>
<li><b>About a thousand parts.</b> Each design in each turn is a solid of cells of 0.5 LDU. The Farm used ${WL.farm.heapMB} MB and the Barracuda ${WL.barracuda.heapMB} MB of memory. A world of 3,000 parts with many designs was not tried: it would not fit.</li>
<li><b>Large parts are scenery.</b> A hull section, a sail, a baseplate and a large rock are too large to make solid here. They are drawn where the text puts them. Nothing rests on them and the hand passes through them, so parts that stood on them may fall to the table. This is why ${n(WL.scylla.read - WL.scylla.held)} of the ${n(WL.scylla.read)} parts of Between Scylla and Charybdis are not held.</li>
<li><b>Many builds, not one.</b> The Barracuda is ${WL.barracuda.builds} builds under the rules, and the largest has ${WL.barracuda.largestBuilds[0]} parts. Clips, hinges and rigging hold by give, and the rules have no give.</li>
<li><b>Rope is left out.</b> A rope or a hose is written in a file as hundreds of small cylinders. They are not parts and are not read.</li>
<li><b>The X-wing comes apart most.</b> ${WL.xwing.gaveWay} of its ${WL.xwing.read} parts gave way: its wings are held by turned hinges and by pins that share volume with their holes in the files.</li>
</ul>

<h2 id="phone">On a phone</h2>
<p>You said that the field is hard to use on a phone. Three causes were found in a window of the size of a phone (${PH.viewport.width} x ${PH.viewport.height}), driven by touch events, and each was changed.</p>
<ul>
<li><b>The finger hid the part.</b> A part in the hand now rides above the finger. Measured: the part is drawn ${PH.drag.partAboveFingerPx} px above the point of touch.</li>
<li><b>The card lay under the hand.</b> While a finger holds a part, the card is short and at the top. Measured: it is ${PH.drag.card.box.height} px high at ${PH.drag.card.box.top} px from the top, and reads "${esc(PH.drag.card.text)}".</li>
<li><b>A small part was hard to hit.</b> A touch that lands on nothing takes the thing whose middle is nearest, within 20 px. Measured: a tap ${Math.abs(PH.tapBeside.offset[0] || PH.tapBeside.offset[1])} px beside a ${esc(PH.tapBeside.part)}, on a point that is on nothing, took the part (${PH.tapBeside.partsBefore} parts became ${PH.tapBeside.partsAfter}).</li>
${RIM ? `<li><b>Things of a pile lay off the screen.</b> This was found on a wide screen too: the lift test could not take the car, because its place lay below the lower edge. A pile now shows only the places that lie on the screen, and a tap on its name turns up the rest. On a wide screen the piles lie on two arcs at the left and the right: the build hides the far side of the ring, and the near side lies at the lower edge. On a tall screen five piles lie on the far side and five on the near side. Every second name lies inside the ring, so two names do not run into each other. Measured: ${RIM.map((r) => `${esc(r.name)}: ${r.all} things on the rim, ${r.off} off the screen, ${r.hid.length} that a pointer cannot take because another thing stands in front`).join('; ')}.</li>` : ''}
</ul>
<p>In the same run, a plate was dragged by a finger from the pile "comes next" onto the island and was held: the card said "${esc(PH.letGo.text.slice(PH.letGo.text.indexOf('held'), PH.letGo.text.indexOf('held') + 4))}" and "one of ${PH.drag.places.count} places". A tap on Odysseus brought him into the world (${PH.cast.partsBefore} parts became ${PH.cast.partsAfter}). A finger on his torso then moved all of him; the card said "${esc(PH.cast.afterLetGo.split(' · ').slice(1, 2).join(''))}". A tap on the Island Hopper brought that world to the centre: ${PH.world.opened.held} parts held, ${PH.world.opened.builds} builds. No page error came.</p>
<div class="two">
${img['phone-hand'] ? `<figure class="card" style="max-width:340px"><img alt="The field in a phone-sized window. A plate is held above the point of touch over the island, white and yellow dots lie on the island, and a short card is at the top." src="${img['phone-hand']}"><figcaption>A finger holds a plate. The part is above the finger and the card is at the top.</figcaption></figure>` : ''}
${img['phone-cast'] ? `<figure class="card" style="max-width:340px"><img alt="The field in a phone-sized window. A minifig with a bow stands on the boat at the island." src="${img['phone-cast']}"><figcaption>Odysseus came in by a tap. Then a finger on his torso moved him onto the boat: ${/held/.test(PH.cast.afterLetGo) ? 'held' : 'resting'}.</figcaption></figure>` : ''}
</div>
<p class="note">Limits. This is a window of the size of a phone in a desktop browser engine, not a phone. Time to open, heat, and two fingers at once (a pinch) were not measured. ${RIM && RIM.find((r) => /phone/.test(r.name)) ? `On the tall screen the piles at the ends of each row have little room: ${RIM.find((r) => /phone/.test(r.name)).per.filter((x) => parseInt(x.split(':')[1]) < 5).map(esc).join(', ')} (pile:things shown). ` : ''}The long card at the bottom covers part of the rim until a thing is touched.</p>

<h2 id="next">What part comes next</h2>
<p>You asked for a predictor of the next token for Lego: with the parts that are placed, which part is most likely to come next. You asked what the training data could be, which LDraw kits could help, and how to train the model. This section answers with a first model that runs in the field now, a test of it on real sets, and a plan. The instruction for this work, in Scion form, is <code>legomorph/SCION-NEXT.md</code>.</p>
<div class="tiles">
<div class="tile"><b>${CORP.groups.real.models}</b><span>real sets with places and order, in this repository</span></div>
<div class="tile"><b>${n(CORP.groups.real.placements)}</b><span>placements in them, in ${n(CORP.groups.real.steps)} steps</span></div>
<div class="tile"><b>${p1(BASE.heldOut.which.mix.top10)}%</b><span>next part is in the pile's first ten (set not seen)</span></div>
<div class="tile"><b>${p1(LOO.whenTheMouldChanges.mix.top10)}%</b><span>the same, at the steps where the part changes</span></div>
<div class="tile"><b>${p1(BASE.heldOut.where.top5)}%</b><span>right place for a known part, in the first five</span></div>
</div>
<h3>What a token is</h3>
<p>A build is a text, and one line is one part. A token here is not a cell of a grid. It is a mould (a printed part counts as the plain part) and a joint: the part that is already there to which the new part is nearest, the turn of the new part in the frame of that part (one of 24), and the offset in whole LDU in that frame. A joint does not change when the whole build is moved or turned. The same joint in a ship and in a castle is one joint, so the builds share their data.</p>
<h3>The training data</h3>
<div class="scroll"><table><thead><tr><th>Source</th><th>What it gives</th><th>Size</th><th>Terms</th><th>State here</th></tr></thead><tbody>
<tr><td><b>Real sets in this repository</b><br><span class="dim"><code>kits/</code>, <code>ldraw/models/</code>, <code>film-readymades/donors/</code></span></td><td>Each part with its place and turn, in the order of the file. Steps in ${CORP.groups.real.withSteps} of them. People in ${CORP.groups.real.modelsWithMinifig}, wheels in ${CORP.groups.real.modelsWithWheels}.</td><td>${CORP.groups.real.models} sets, ${n(CORP.groups.real.placements)} placements, ${n(CORP.groups.real.moulds)} moulds. The largest: ${CORP.real.slice(0, 4).map((r) => `${esc(r.set)} (${n(r.parts)})`).join(', ')}.</td><td>Creative Commons Attribution; each file names its author.</td><td><b>Used.</b> The test bed and the first training set.</td></tr>
<tr><td><b>LDraw Official Model Repository</b></td><td>The same, for many more official sets.</td><td>Not counted here.</td><td>Creative Commons Attribution.</td><td><b>Blocked.</b> The network settings of this session refuse its host. It is the first source to add.</td></tr>
<tr><td><b>Rebrickable downloads</b></td><td>Which parts are in which set. No places and no order.</td><td>Tens of thousands of sets, as its site reports. Not counted here.</td><td>Not read.</td><td><b>Blocked.</b> For priors only: how often a mould is used, and which moulds are in a set together.</td></tr>
<tr><td><b>The builds of this house</b></td><td>Places and turns. A program wrote most of them.</td><td>${CORP.groups.world.models} worlds (${n(CORP.groups.world.placements)} placements), ${CORP.groups.card.models} Odyssey cards (${n(CORP.groups.card.placements)}), ${n(CORP.groups.module.models)} modules (${n(CORP.groups.module.placements)}).</td><td>Yours.</td><td><b>Counted apart.</b> A second style. Never mixed into the test of real sets.</td></tr>
<tr><td><b>Data sets of other groups</b><br><span class="dim">BrickNet, StableText2Brick, MEPNet, LTRON</span></td><td>Graphs of connectors, or bricks on a grid of whole studs.</td><td>Up to hundreds of thousands of models, as their papers report. Most know 8 to 72 kinds of brick.</td><td>Each differs: open, gated, or for research only. Read before use.</td><td><b>Not used.</b> To compare with, not to build on.</td></tr>
<tr><td><b>The contact law</b></td><td>The places that cannot be. Wrong answers near a right one. Other true orders of a real build.</td><td>No limit.</td><td>Yours.</td><td><b>Not yet used in training.</b> It must never make a positive example from nothing: parts dropped where they hold make a pile, and a pile teaches a model to make piles.</td></tr>
<tr><td><b>The field's own record</b></td><td>What a hand did: what lay in the centre, what the pile offered, which part was taken, where it held.</td><td>None yet.</td><td>The builder's.</td><td><b>To build.</b> The only data with the true order of a hand. It stays in the page.</td></tr>
</tbody></table></div>
<h3>The first model, and how good it is</h3>
<p>The first model only counts. It has four counts: how often a mould is used at all; which moulds are already in the centre; which mould follows the last one; and which moulds are in a set together. For a place, it counts the joints that were seen for each pair of moulds. Each of the ${BASE.sets} real sets was held out in turn, and the counts came from the other sets. The model was asked ${n(BASE.heldOut.which.mix.n)} times.</p>
<div class="scroll"><table><thead><tr><th>Question</th><th>Model</th><th class="num">First</th><th class="num">In the first 5</th><th class="num">In the first 10</th></tr></thead><tbody>
<tr><td rowspan="4"><b>Which part comes next?</b><br><span class="dim">the place is not known</span></td><td>how often a mould is used (the floor)</td><td class="num">${p1(BASE.heldOut.which.unigram.top1)}%</td><td class="num">${p1(BASE.heldOut.which.unigram.top5)}%</td><td class="num">${p1(BASE.heldOut.which.unigram.top10)}%</td></tr>
<tr><td>the moulds that are in the centre</td><td class="num">${p1(BASE.heldOut.which.cache.top1)}%</td><td class="num">${p1(BASE.heldOut.which.cache.top5)}%</td><td class="num">${p1(BASE.heldOut.which.cache.top10)}%</td></tr>
<tr><td>the mould that follows the last one</td><td class="num">${p1(BASE.heldOut.which.bigram.top1)}%</td><td class="num">${p1(BASE.heldOut.which.bigram.top5)}%</td><td class="num">${p1(BASE.heldOut.which.bigram.top10)}%</td></tr>
<tr><td><b>all four counts mixed</b></td><td class="num"><b>${p1(BASE.heldOut.which.mix.top1)}%</b></td><td class="num"><b>${p1(BASE.heldOut.which.mix.top5)}%</b></td><td class="num"><b>${p1(BASE.heldOut.which.mix.top10)}%</b></td></tr>
<tr><td><b>What goes here?</b><br><span class="dim">the place and its nearest part are known</span></td><td>joints seen in other sets</td><td class="num">${p1(BASE.heldOut.here.here.top1)}%</td><td class="num">${p1(BASE.heldOut.here.here.top5)}%</td><td class="num">${p1(BASE.heldOut.here.here.top10)}%</td></tr>
<tr><td><b>Where does it go?</b><br><span class="dim">the part is known</span></td><td>joints seen, among ${Math.round(BASE.heldOut.where.candidatesOnAverage)} candidates on average</td><td class="num">${p1(BASE.heldOut.where.top1)}%</td><td class="num">${p1(BASE.heldOut.where.top5)}%</td><td class="num">${p1(BASE.heldOut.where.top20)}% <span class="dim">(first 20)</span></td></tr>
<tr><td><b>The whole token</b><br><span class="dim">part and place</span></td><td>both</td><td class="num">${p1(BASE.heldOut.token.top1)}%</td><td class="num">${p1(BASE.heldOut.token.top5)}%</td><td class="num">${p1(BASE.heldOut.token.top20)}% <span class="dim">(first 20)</span></td></tr>
</tbody></table></div>
<p>Read the table this way.</p>
<ul>
<li><b>Most of "which part" is repetition.</b> In ${p1(LOO.repeatTheLastMould)} of 100 steps the next mould is the last mould again. The guess "the same again" is right more often than the first guess of the mixed counts (${p1(BASE.heldOut.which.mix.top1)}). So the first guess says little. The table below splits the steps.</li>
<li><b>The pile is a short list, and that is the right form.</b> The pile "comes next" has the right part among its first ten in ${p1(BASE.heldOut.which.mix.top10)} of 100 steps, and in ${p1(LOO.whenTheMouldChanges.mix.top10)} of 100 of the steps where the part changes.</li>
<li><b>Where is not solved.</b> Counts of joints put the true place in the first five in ${p1(BASE.heldOut.where.top5)} of 100. For ${p1(1 - BASE.heldOut.where.truePoseAmongCandidates)} of 100 placements the true place is not among the candidates at all: the joint was never seen, or the part is turned off the square (${p1(1 - BASE.heldOut.where.squareTurn)} of 100 are). The contact law was not used as a mask in this test. This is the gap that a learned model and the law must close.</li>
<li><b>The house style is easier.</b> The ${BASE.houseWorlds.models} worlds of this house, read with tables from real sets only: which part, in the first five, ${p1(BASE.houseWorlds.which.mix.top5)} of 100. A program wrote them, and a program repeats itself more than a designer does.</li>
<li><b>More sets help, and the curve is not flat.</b> The same test on ${BASE.curve.length ? 12 : ''} sets, with tables from fewer sets:</li>
</ul>
<div class="scroll"><table style="max-width:560px"><thead><tr><th class="num">Sets counted</th><th class="num">Placements</th><th class="num">Which part, first 5</th><th class="num">What goes here, first 5</th><th class="num">Where, first 5</th></tr></thead><tbody>
${BASE.curve.map((c) => `<tr><td class="num">${c.sets}</td><td class="num">${n(c.placements)}</td><td class="num">${p1(c.mixTop5)}%</td><td class="num">${p1(c.hereTop5)}%</td><td class="num">${p1(c.whereTop5)}%</td></tr>`).join('\n')}
</tbody></table></div>
<h3>Repeat and change, and the Landing's predictor</h3>
<p>The Landing (<code>in-other-worlds/legomorph/beacon/300/</code>) has a predictor of the next brick, with its own test (<code>training/README.md</code>, as it stands on the main branch). It ranks ${LND.designs} designs with a fitted scorer of 14 features, trained on ${LND.trainingKits} kits, and holds out ${LND.heldOutKits} kits. Its report says a plain thing: the ranker leans on repetition, and when the design changes its first guess is almost never right. The count model here was scored in the same way, and on the same six kits.</p>
<div class="scroll"><table style="min-width:820px"><thead><tr><th style="min-width:230px">Test</th><th class="num">Steps</th><th class="num">Last part again</th><th class="num">First guess</th><th class="num">In first 3</th><th class="num">Change: first</th><th class="num">Change: in first 3</th><th class="num">Change: in first 10</th></tr></thead><tbody>
<tr><td><b>The Landing's fitted ranker</b><br><span class="dim">${LND.designs} designs, ${LND.heldOutKits} kits held out; read from its report</span></td><td class="num">${n(LND.predictions)}</td><td class="num">${p1(LND.repeat / LND.predictions)}%</td><td class="num">${p1(LND.rank1 / LND.predictions)}%</td><td class="num">${p1(LND.rank3 / LND.predictions)}%</td><td class="num">${p1(LND.changeRank1 / LND.changes)}%</td><td class="num">${p1(LND.changeRank3 / LND.changes)}%</td><td class="num">not given</td></tr>
<tr><td><b>The counts here, on the same six kits</b><br><span class="dim">${n(CHG.moulds)} moulds, tables from the ${LSP.fittedOn.length} kits that the Landing fits on</span></td><td class="num">${n(LSP.steps)}</td><td class="num">${p1(LSP.repeatTheLastMould)}%</td><td class="num">${p1(LSP.all.mix.top1)}%</td><td class="num">${p1(LSP.all.mix.top3)}%</td><td class="num">${p1(LSP.whenTheMouldChanges.mix.top1)}%</td><td class="num">${p1(LSP.whenTheMouldChanges.mix.top3)}%</td><td class="num">${p1(LSP.whenTheMouldChanges.mix.top10)}%</td></tr>
<tr><td><b>The counts here, each of ${LOO.sets} sets held out in turn</b></td><td class="num">${n(LOO.steps)}</td><td class="num">${p1(LOO.repeatTheLastMould)}%</td><td class="num">${p1(LOO.all.mix.top1)}%</td><td class="num">${p1(LOO.all.mix.top3)}%</td><td class="num">${p1(LOO.whenTheMouldChanges.mix.top1)}%</td><td class="num">${p1(LOO.whenTheMouldChanges.mix.top3)}%</td><td class="num">${p1(LOO.whenTheMouldChanges.mix.top10)}%</td></tr>
<tr><td><span class="dim">the floor: how often a mould is used, when the part changes</span></td><td class="num">${n(LOO.stepsWhereTheMouldChanges)}</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num">${p1(LOO.whenTheMouldChanges.unigram.top1)}%</td><td class="num">${p1(LOO.whenTheMouldChanges.unigram.top3)}%</td><td class="num">${p1(LOO.whenTheMouldChanges.unigram.top10)}%</td></tr>
</tbody></table></div>
<p>"Change" is the steps where the next part is not the last part again. The two tests are not the same test, so read the rows side by side and not as a race. The Landing chooses among ${LND.designs} designs and reads each sub-model once. The counts here choose among ${n(CHG.moulds)} moulds and read a set as it is built, so a sub-model that is used four times is read four times. A choice among ${LND.designs} is easier than a choice among ${n(CHG.moulds)}. Both say the same thing about the problem:</p>
<ul>
<li><b>The hard step is the change.</b> When the part changes, neither model's first guess is good: ${p1(LND.changeRank1 / LND.changes)} of 100 there, ${p1(LOO.whenTheMouldChanges.mix.top1)} of 100 here. This is the number that training must lift, and it is the number to report.</li>
<li><b>History alone will not lift it far.</b> Both models see only the list of parts so far. What makes a builder change the part is a place: a wall that is done, a stud that is bare, a gap of a known width. A model must see the build as a shape. Here the shape is there, as solids, and the law says which places are open.</li>
<li><b>The Landing's plan and this plan agree.</b> Its report asks for recorded sessions, one output for the design and one for the anchor and turn, hard negatives from legal places that the builder passed by, and a split by kit family. Clause 3 to 6 of <code>SCION-NEXT.md</code> say the same, and add three things that were measured here: the joint as a token that builds share, the curve against the number of sets, and the size of the "where" problem.</li>
</ul>
<h3>In the field now</h3>
<p>The count model is in the one file: ${n(BASE.moulds)} moulds, 219 KB. It is a thing: the pile <b>comes next</b> on the rim. It holds the parts that real sets most often put next, for the parts that are in the centre and the part that was put last. It changes when the centre changes, and it changes with the world.${NXW ? ' Measured in the one file, first parts of the pile: ' + Object.entries(NXW).map(([k, v]) => `${esc(k)}: ${v.slice(0, 6).map((x) => esc(x.id)).join(', ')}`).join('; ') + '.' : ''} Press a part of the pile and the card gives its rank. The model brings parts forward. It places nothing. Contact still decides where a part holds.</p>
<h3>How to train the model</h3>
<ol>
<li><b>Get the data.</b> Allow the hosts of the LDraw Official Model Repository and of Rebrickable for this environment, or put the files into the repository. With 43 sets a large model would learn the sets by heart. A few hundred sets with steps is the smallest honest start.</li>
<li><b>Keep the count floor.</b> Each later model is reported beside these numbers, on sets that it did not see. Split by set, never by step.</li>
<li><b>Train a ranker that uses the law.</b> For a build and a likely part, the law gives the places that hold. A small model gives each place a score from the joint counts, the area of skin that rubs, the height, and the symmetry with what is there. It learns from the true place against near places that hold but that the designer did not use. This needs little data, and it is the first model that can lift the "where" number.</li>
<li><b>Train a small transformer.</b> The sequence is the build. Three outputs in order: the mould; the anchor, as a pointer at a part of the sequence; the joint. The law masks the third. More sequences come from each set by turning the whole build, and by other orders in which each part is held when it comes.</li>
<li><b>Then a language model on LDraw text, if the small model is not enough.</b> LDraw is text, so a model of text can be tuned on it and can take a brief in words. The law stays outside as the judge: a line that shares volume is taken back and written again.</li>
<li><b>Let the field make its own data.</b> Record which part of the pile a builder takes and where it holds. The last test is that number: how often the builder takes what the pile offers, against a pile filled at random.</li>
</ol>
<p class="note">Limits of this first test. ${BASE.sets} sets are few, and ${CORP.real.filter((r) => r.parts > 2000).length} of them hold ${p1(CORP.real.filter((r) => r.parts > 2000).reduce((a, r) => a + r.parts, 0) / CORP.groups.real.placements)} of 100 placements. The order is the order of the file; ${CORP.groups.real.models - CORP.groups.real.withSteps} sets have no steps. For each pair of moulds only the 40 most frequent joints are tried, and only the last 64 parts are looked at. For the sets over 800 parts, "where" was asked at one step in four. The sizes of the outside data sets are as their sites and papers report them and were not counted here.</p>

<h2 id="count">The bigger idea: count what a limit leaves</h2>
<p>Your thread asks how many sets of 300 parts there are, and then how rules make that number small. Its first number is right. It was computed again here: ${sci(lgBags(17395))} bags of 300 parts from 17,395 kinds. Its later numbers are not measured. Each one stands on an input that the thread assumed: 2,500 moulds in use, 85 lots, a palette of 450, 1,000 idioms, 6 chunks. The field has a law that can measure, so the ladder was made again from measurement.</p>
<div class="tiles">
<div class="tile"><b>${sci(lgBags(17395), 2)}</b><span>bags of 300 parts, no limit</span></div>
<div class="tile"><b>${n(LAD.measuredLibrary)}</b><span>kinds of part on the rim, each a measured solid</span></div>
<div class="tile"><b>${J0.places}</b><span>places on the island that hold the one part in the hand</span></div>
<div class="tile"><b>${J0.joins}</b><span>of those places join two builds</span></div>
<div class="tile"><b>1</b><span>place where the hand lets go</span></div>
</div>
<div class="tablewrap"><table><thead><tr><th>The limit</th><th>What it leaves</th><th>How the number is known</th></tr></thead><tbody>
<tr><td>None. A bag of 300 parts from the 17,395 kinds of the official library.</td><td>${sci(lgBags(17395))} bags</td><td>Arithmetic. The same as the thread.</td></tr>
<tr><td>None. The same bag from the ${n(LAD.measuredLibrary)} kinds that were made solid here.</td><td>${sci(lgBags(LAD.measuredLibrary))} bags</td><td>Arithmetic.</td></tr>
<tr><td><b>The material, on the bag.</b> A kind stays if contact holds it at some place on the island.</td><td>${pct(lad.share)} of the kinds stay (${lad.withAPlace} of ${lad.read}; the range for the library is ${pct(lad.share - 1.96 * Math.sqrt(lad.share * (1 - lad.share) / lad.read), 0)} to ${pct(lad.share + 1.96 * Math.sqrt(lad.share * (1 - lad.share) / lad.read), 0)}): ${sci(lgBags(Math.round(LAD.measuredLibrary * lad.share)))} bags</td><td>Measured. ${LAD.sampled} parts were drawn at random from the library and lowered onto the island at each place. The thread's guess for this step was 10<sup>412</sup>.</td></tr>
<tr><td><b>The material, on a place.</b> A place stays if contact holds the part there.</td><td>${pct(heldAll / askedAll)} of the places asked (${n(heldAll)} of ${n(askedAll)})</td><td>Measured, same run.</td></tr>
<tr><td><b>One world.</b> One part from the whole library is added to the island.</td><td>${(LAD.waysToAddOnePartToTheIsland.estimate / 1e6).toFixed(1)} million ways (from ${(LAD.waysToAddOnePartToTheIsland.low / 1e6).toFixed(1)} to ${(LAD.waysToAddOnePartToTheIsland.high / 1e6).toFixed(1)} million)</td><td>Measured: ${n(LAD.measuredLibrary)} kinds × ${lad.meanPlaces.toFixed(0)} places for a part on average. Half the parts have ${lad.median} places or fewer. On one 2 x 4 brick a part has ${one.meanPlaces.toFixed(0)} places on average, and ${pct(one.share)} of the parts have one.</td></tr>
<tr><td><b>One bag.</b> The part in the hand is a 2 x 4 brick.</td><td>${J0.places} places</td><td>Measured in the field with a pointer.</td></tr>
<tr><td><b>One question.</b> The brick must join two builds.</td><td>${J0.joins} places</td><td>Measured in the field with a pointer.</td></tr>
<tr><td><b>One hand.</b></td><td>1 place</td><td>The builder lets go.</td></tr>
</tbody></table></div>
<p class="note">A check on the law. For two 2 x 4 bricks, the search finds ${TWO.all} places where one is held on top of the other: ${TWO.along} with the bricks in line and ${TWO.across} with the bricks crossed. This is the count that stud arithmetic gives for two such bricks (7 × 3 in line, 5 × 5 crossed). When a half turn of the pair is not counted twice, it is the 24 of the literature. The law has no word for a stud.</p>
<h3>What the numbers say</h3>
<ul>
<li><b>The material does not make the bag small.</b> ${pct(lad.share)} of the parts drawn at random have a place on the island. Contact is not a filter on parts. Contact is the thing that changes a bag into a count of places.</li>
<li><b>The large cuts are choices.</b> One world, one bag, one question. Each cut on this ladder after the material is a thing that a builder chooses, not a rule that an author wrote.</li>
<li><b>A count of builds is larger than a count of bags.</b> One bag can be built in many ways: six 2 x 4 bricks are one bag and 915,103,765 builds. So rules do not make 10<sup>658</sup> small. They give each step of a build a count small enough to see: ${J0.places}, then ${J0.joins}, then 1.</li>
<li><b>Each cut is made by a hand on a thing, and the count that is left is written at the thing.</b> The rim holds the large number: the whole library, in six piles. The centre holds the small number: dots on the island. This is the work of the fovea, and it was there in the first Fovea Morph. The count is the new thing.</li>
</ul>
<h3>The second number: join</h3>
<p>The Post Island counts two things: the towns that fit, and the towns that deliver. The field now counts two things from contact alone. A white dot is a place that holds the part in the hand. A yellow dot is a place where the part would hold two builds together. The island opens as ${P.builds.length} builds that do not hold each other, and the card says so. Let go on a yellow dot, the card says that two builds are now one and how many are left.</p>
${img['island-joins'] ? `<figure class="card"><img alt="The island with a brick held over it by the pointer. White dots lie at each place that would hold the brick. A few yellow dots lie at the seams between the builds of the island." src="${img['island-joins']}"><figcaption>A 2 x 4 brick in the hand. White dots: the ${J0.places} places that hold it. Yellow dots: the ${J0.joins} of them that join two builds.</figcaption></figure>` : ''}
<p>This was played with a real pointer, with drawing off. ${JP.map((r) => `A 2 x 4 ${r.part === '3001' ? 'brick' : 'plate'} had ${r.places} places, and ${r.joins} of them joined two builds; let go on one, it left ${r.after} builds.`).join(' ')} ${JR ? `With ${JR.buildsBefore} builds left, a 2 x 4 ${JR.part === '3001' ? 'brick' : 'plate'} has ${JR.places} places, and ${JR.joins} of them join two builds. From the side where the field opens, these lie behind a tall part of the island, and the test's pointer did not reach them. ${JR.by === 'interface' && JR.after < JR.buildsBefore ? `Put on one of them by a call on the interface, the part was ${JR.putSaid} and left ${JR.after} builds.` : 'If a part holds there was not shown.'}` : ''} ${JN.length ? `With ${JN[0].buildsBefore} builds left (${JOIN.buildsAtEnd.join(', ')} parts), ${JN.map((r) => `a 2 x 4 ${r.part === '3001' ? 'brick' : 'plate'} has ${r.places} places`).join(' and ')}, and none of them joins two builds. So these two parts, in the turn they have in the hand, do not make the island one build. A longer part and another turn were not tried.` : ''} The count of joins goes down as the builds are joined: ${JOIN.rows.map((r) => r.joins).join(', ')}.</p>
<p>The Post Island's counts come from a grammar that was written for its one bag of 32 designs: 95,126,814,720 towns, then 138,240 that fit, then 92,160 that deliver, then 9,216 with the centre pinned. These four numbers were read from the Post Island page and were not measured again here. The field's counts come from the solids, so they are there for any part of the library, and they are smaller in reach: one step, not a whole town.</p>
<p class="note">Limits of these numbers. The sample is ${LAD.sampled} parts; ${LAD.tooBig} of them were too large to make solid in the time and were left out, so the sample has no very large part. A part is lowered from above only, at places 10 LDU apart, in the four upright turns. "Held" means blocked on four sides, so a part that is wedged between two walls counts. The library names a printed part as its own kind, and so does the sample. In the field, the dots lie 20 LDU apart in the one turn that the part has in the hand, so each count in the hand is a floor. No count of whole builds of 300 parts was made.</p>

<h2>What changed</h2>
<p>The first round wrote a rule sheet by hand (ports, verbs, invariants), laid it over the stud and tube tables the repository already had, and drew ten parts as boxes. That was more of what was already there. It is set aside.</p>
<p>This round starts from the one thing that is certainly true about a part: its shape. A part is the solid that its file describes. There is no stud table, no port list, and no grid anywhere in the new code.</p>
<p>The first bench built on that was a bare table with a caption. It had the material and none of the design direction: no centre and rim, no families at hand, nothing written on the things. The bench is now a field in the form of Fovea Morph and the Field Desk. Its families are not part names. They are what the census measured.</p>
<p>Since then the library run finished: every one of the ${n(C.filesInLibrary)} part files is measured. The field has tools that are things, sand under the same three rules, a wheel, and LDraw text in and out. It keeps the same record as the Legomorph studios. And the rules were turned on the builds that the other builders wrote, with the real sets as the measure.</p>
<p>Then the owner's island pages were set beside the field: the Beacon Island, the Post Island and the Odyssey Archipelago. They showed what the field still lacked. It had a law and no world, and it said nothing about what a choice leaves. The field now opens on the Beacon Island, each of its 305 parts is solid under the three rules, and a part in the hand shows every place that would hold it. That step is in <a href="#island">The island</a>, below.</p>

<h2>The material, in three rules</h2>
<ol class="law">
<li>Two parts never share volume.</li>
<li>Where their skins touch, they rub.</li>
<li>A part is held when touching skins block its way.</li>
</ol>
<p>A brick cannot bend, so nothing else can happen to it. Every file is turned into a solid on a 0.5 LDU lattice. "Blocked" means the part cannot move 2 LDU in that direction. "Held" means it is blocked on every side but one, and that one is the way it came in. The amount of touching skin is the grip.</p>
<p>Fovea Morph is the guide, not the base. It treats every piece as a field of distance and lets the fields blend. This keeps the field and removes the blend: two brick fields can only touch. The single file, the program interface, the readable state, and the rule that nothing lives in a menu all carry over.</p>

<h2>What the rules find on their own</h2>
<h3>The stud lattice appears without being told</h3>
<p>One 2 x 4 brick was lowered onto another at ${n(L.cells.length)} offsets, ${L.step} LDU apart. It is held at exactly ${held.length} of them. Every one sits on a 20 LDU lattice (${heldXs[0]} to ${heldXs[heldXs.length - 1]} along the brick, ${heldZs[0]} to ${heldZs[heldZs.length - 1]} across). At every other offset it rests on the stud tops and can slide.</p>
<figure class="card">
${landscapeSvg}
<div class="legend"><span>How far the brick sinks below the stud tops:</span>${legend}<span class="sw ring"><i></i>held (blocked on all four sides)</span></div>
<figcaption>Each cell is one drop. Pale cells: the brick sits on top of the studs. Dark cells: it has sunk over them. The rings are the only offsets where it cannot slide. In the dark border the brick hangs past the edge and rests on the rim; it is not held there. The kernel that produced this has no concept of a stud.</figcaption>
</figure>

<h3>Holds that no table lists</h3>
<p>For ${pairs.length} pairs of real parts, every approach direction and every orientation was tried at every 1 LDU offset. These four holds came out of that search. All 353 holds from the search were re-tested directly in the fixed part's frame; all 353 agreed.</p>
<div class="four">
<figure class="card"><img alt="A 1 x 1 plate held sideways with its stud inside the hole of a Technic brick" src="${img['technic-hole']}"><figcaption>A stud inside a Technic brick's hole. The plate can leave only the way it came.</figcaption></figure>
<figure class="card"><img alt="A 1 x 1 plate held on the back of a headlight brick" src="${img['headlight-back']}"><figcaption>A stud in the recessed back of a headlight brick.</figcaption></figure>
<figure class="card"><img alt="A 1 x 1 plate held under a 2 x 4 brick with its stud inside a tube" src="${img['tube-interior']}"><figcaption>A stud inside one of the three tubes under a 2 x 4 brick, half a pitch off the usual lattice.</figcaption></figure>
<figure class="card"><img alt="A 1 x 2 brick centred on a jumper plate's single stud" src="${img['jumper-centre']}"><figcaption>A 1 x 2 brick centred on a jumper plate: the stud sits between the brick's walls.</figcaption></figure>
</div>
<div class="scroll"><table>
<thead><tr><th>Fixed part</th><th>Part brought to it</th><th class="num">Held, one way out</th><th class="num">Slides (two ways free)</th><th class="num">Drops tried</th></tr></thead>
<tbody>${pairRows}</tbody></table></div>
<p>The counts include every orientation, and some of them are loose rests with little rub; the pin row has many of those.</p>
<p class="note">Two rows show zero, and they should not. A bar does snap into a clip, and a bar does stay in a hollow stud. Both need the plastic to give a little or to hold by friction alone. A rule made only of rigid contact cannot see either. This is the first real hole in the material.</p>

<h2>The whole library</h2>
<p>Every part file in <code>ldraw/parts</code> was put through the same rules. Three ordinary parts were used as probes and brought to each part from all six sides: a 1 x 1 plate hollow side first (what can a plate sit on?), the same plate stud first (what can a stud go into?), and a Technic pin end first (what can a pin go into?).</p>
<div class="tiles">
<div class="tile"><b>${n(C.filesDone)}</b><span>of ${n(C.filesInLibrary)} part files read${done ? '' : ' so far'}</span></div>
<div class="tile"><b>${n(kd.solid || 0)}</b><span>became solids</span></div>
<div class="tile"><b>${n(kd.sheet || 0)}</b><span>are sheets with no inside (stickers, cloth, thin shells)</span></div>
<div class="tile"><b>${n(kd.alias || 0)}</b><span>are "moved to" pointers</span></div>
<div class="tile"><b>${n((kd['too-big'] || 0) + (kd.empty || 0) + (kd.error || 0))}</b><span>skipped: too large for the lattice, empty, or failed</span></div>
</div>
<div class="tiles">
<div class="tile"><b>${n(C.grip.sites.S)}</b><span>places that grip a plate from outside</span></div>
<div class="tile"><b>${n(C.grip.sites.T)}</b><span>places that grip a stud pushed in</span></div>
<div class="tile"><b>${n(C.grip.sites.P)}</b><span>places that grip a pin pushed in</span></div>
<div class="tile"><b>${n(C.grip.partsWith.any)}</b><span>solids with at least one grip (${pct(C.grip.partsWith.any / C.solids)})</span></div>
<div class="tile"><b>${n(C.grip.partsWith.none)}</b><span>solids where these three probes grip nothing</span></div>
</div>

<h3>Check against the names the kernel never saw</h3>
<p>LDraw files build their studs from primitives with names such as <code>stud.dat</code>. The kernel only sees triangles, so those names make an independent answer key. Across the library there are ${n(sc.studs)} named studs that point along an axis. The rules found a plate hold on <b>${n(sc.found)}</b> of them: <b>${pct(sc.recall, 2)}</b>. On ${n(sc.partsAllFound)} of ${n(sc.partsWithStuds)} studded parts every stud was found; on ${n(sc.partsMissedSome)} parts at least one was missed. ${n(sc.tiltedStuds)} more studs sit at an angle and were not tried, because only the 24 square orientations are searched.</p>
<p>The misses that were looked at fall in three groups. Some are errors in the answer key: a stud primitive used inside the part as an underside tube (the car base 30235, the arch 30528). Some are studs on a lattice turned 45 or 60 degrees (the hexagonal plate 27255, the angled plate 79846), which a plate in a square orientation cannot fit. The rest have not been checked one by one; several are complete assemblies in which another piece already covers the stud.</p>

<h3>Grip is a quantity, and it separates studs from pockets</h3>
<p>The probe is held in many places that are not studs: a dimple in a hair piece, the gap between two gear teeth. The second rule tells them apart without naming anything. The yardstick is the rub a plate gets on another plate of its own kind (${C.reference.S / 4} LDU²). Holds on named studs sit at 0.7 to 0.9 of it. Holds on parts with no stud are mostly far below.</p>
<div class="two">
<div class="card">${bars(hs, 'Parts whose only holds are named studs', tot(hs))}</div>
<div class="card">${bars(hn, 'Parts with no stud in the file', tot(hn))}</div>
</div>
<p class="legend">Horizontal: touching skin as a share of the yardstick. Each chart is scaled to its own tallest bar. Dashed line: ${C.gripFraction}, the share counted as a grip on this page.</p>
<details><summary>The same data as a table</summary><div class="scroll">${histTable}</div></details>
<p>${pct(above(hs) / tot(hs), 2)} of the stud holds are at or above the line. Of the ${n(tot(hn))} holds on stud-less parts, ${n(above(hn))} are (${pct(above(hn) / tot(hn))}). Those ${n(C.grip.partsGripWithNoStudName)} parts are the interesting ones: either real connections that no stud table lists, or errors. They have not been sorted yet.</p>
<details><summary>Some of the stud-less parts that grip a plate</summary><ul class="cols">${exList(C.examples.gripUnlisted, 36)}</ul></details>
<details><summary>Some parts where the three probes grip nothing</summary><ul class="cols">${exList(C.examples.gripNone, 36)}</ul></details>
${C.examples.missed.length ? `<details><summary>Parts where a named stud was missed</summary><ul class="cols">${C.examples.missed.slice(0, 36).map((e) => `<li><b>${esc(e.id)}</b> ${esc(tidy(e.desc))}: ${e.found} of ${e.studs}</li>`).join('')}</ul></details>` : ''}

<h3>Sorting the library by what a part does</h3>
<p>The repository's taxonomizer sorts parts by the words in their names. The census gives each part three numbers measured from its shape: how many places grip a plate, how many take a stud, how many take a pin. Parts with the same three numbers behave the same under these probes, whatever they are called. There are ${n(K.distinct)} such kinds${done ? '' : ' so far'}; ${K.kindsToCover['0.5']} of them cover half of all solids and ${K.kindsToCover['0.8']} cover 80%.</p>
<div class="scroll"><table>
<thead><tr><th class="num">Grips a plate</th><th class="num">Takes a stud</th><th class="num">Takes a pin</th><th class="num">Parts</th><th>Examples</th></tr></thead>
<tbody>${kindRows}</tbody></table></div>
<p class="note">Three probes are a small alphabet. A part that only takes a bar, an axle, or a ball lands in the "grips nothing" kind today. The earlier name-based census (lineage 05) needed 22 hand-defined port types to reach 78.4% of files. The question for the next step is how few probes reach the same cover with no types defined at all.</p>

<h2>The field</h2>
<p>The bench is one field with no menu. The centre shows parts at true size. Past the ring a part is drawn smaller the farther it lies, so the library lies on the rim as real parts, and anything brought to the centre is full size. A part on the rim is the part: pull it in and it is solid. Throw a thing out and it stays there, small. Two taps on the table bring the centre to that place.</p>
<figure class="card"><img alt="The field: a pile of real parts and a bed of sand in a light centre disc, with six family piles and a pile of tools around it. The family names are written on the table along the ring." src="${img.field}"><figcaption>The pile opening (<code>?open=pile</code>), as the field was before the island. The centre and the rim. Every part is drawn from its LDraw file. The six piles are the families below; the seventh pile is the tools. The names are written on the table, along the ring.</figcaption></figure>
<p>The rim has six families. A part's family is decided by the three probes of the census and by nothing else. The first rule that is true gives the family.</p>
<div class="scroll"><table><thead><tr><th>Family</th><th>Rule</th><th class="num">Parts measured</th></tr></thead><tbody>
${['pin', 'side', 'both', 'takes', 'gives', 'none'].map((k) => { const f = FAMS.find((g) => g.key === k); return `<tr><td><b>${f.name}</b></td><td>${famWord[k]}</td><td class="num">${n(f.count)}</td></tr>`; }).join('\n')}
</tbody></table></div>
<figure class="card" style="max-width:560px"><img alt="A 2 x 4 brick with a green dot on each of its eight studs" src="${img.marks}"><figcaption>Marks. A touched part shows its measured holds on its own faces. These eight dots are where a plate was found to hold on a 2 x 4 brick. The marks on the underside show when the part is tipped over.</figcaption></figure>
<figure class="card"><img alt="The field after the centre was moved to a family: that family is large and the first pile is small on the rim" src="${img['field-moved']}"><figcaption>The centre moved to one family. Its parts are now full size, and the first pile lies small on the rim.</figcaption></figure>
<p>Drag a part onto another and it is lowered until it would share volume. If a held place is near, it is pulled in. The card says what the rules say: held or resting, how much skin rubs, which way is free. A part that is not over its support tips over. Tap a loose part to turn it; a part that is held does not turn, and two taps on it bring the centre to it. Tap a family's name to turn up more of the pile. Let a part go over its own family and it goes back.</p>
<p>${benchSize ? `<b><code>legomorph/solid/legomorph-bench.html</code></b> is the whole field in one ${benchSize} MB file. It carries ${packCount} real part files inside it and needs no server. The rim shows those ${packCount}; the family counts are for the whole library. ` : ''}Programs can drive it through <code>window.LegoMorph</code> (<code>add</code>, <code>put</code>, <code>turn</code>, <code>seat</code>, <code>test</code>, <code>field</code>, <code>focus</code>, <code>stir</code>, <code>marks</code>, <code>tool</code>, <code>sand</code>, <code>whip</code>, <code>ldraw</code>, <code>load</code>, <code>substrate</code>, <code>parts</code>, <code>events</code>).</p>
<p><b>The whole library.</b> Served from the repository, <code>legomorph/solid/index.html</code> is the same field with every measured part on the rim: ${n(FAMS.reduce((a, f) => a + f.count, 0))} parts in the six piles. It reads a part file when the pile is turned to it, and the marks of a part when the part is first touched. Any part number typed on the keyboard is fetched from the library.</p>

<h2 id="island">The island</h2>
<p>Five pages were compared with this field as it was: Fovea Morph, and the three island pages in <code>in-other-worlds/legomorph/</code> as they stand now. The Beacon Island (<code>beacon/</code>) was rebuilt as a foveated desk while this work went on. The Post Island (<code>beacon/300/</code>) and the Odyssey Archipelago (<code>island.html</code>) are new. Each was opened in a browser and its code was read. Each has something that the others lack.</p>
<div class="scroll"><table class="cmp"><thead><tr><th>Page</th><th>What it has</th><th>What it lacks</th></tr></thead><tbody>
<tr><td><b>Fovea Morph</b><br><span class="dim">the start</span></td><td>The handles are on the thing: a ring at the seam, a wand, a disc of shadow on the floor. A wheel with four grips. Sound that is made from the material. A line of time that lies at the rim as an object. No menus.</td><td>The material is clay made in code. There is no library and no rule of contact, so nothing can be built that holds.</td></tr>
<tr><td><b>Beacon Island</b><br><span class="dim">305 parts, 42 designs</span></td><td>A world that a person wants to change: a light, a cottage, a pier, a sea, day and night. One measure of distance from the centre decides the form of a thing: a piece of the world, a paper, a ribbon, an icon. A part in the hand shows its seat and the count of studs before it is let go. A press shows how many parts a lift would take. A trial is held to see it and let go on the island to keep it.</td><td>Its law is a table of stud places written by hand, with lists of part numbers that are exceptions (<code>3659, 6182, 3307, 4490</code> is one). Its own guide says that it does not model clutch or balance. The running page has 87 buttons.</td></tr>
<tr><td><b>Post Island</b><br><span class="dim">300 parts, 32 designs</span></td><td>A question: what can a town still do after a choice? One bag of parts and no more. Before a district is let go, each lot shows the number of towns that the choice leaves. Two numbers stay apart: the towns that fit, and the towns that deliver to all nine stops. The address of the page records the experiment.</td><td>The same table of studs. The counts come from a grammar of nine districts that was written for this town. They are not a property of the parts. 27 buttons.</td></tr>
<tr><td><b>Odyssey Archipelago</b><br><span class="dim">1,203 parts, 105 designs</span></td><td>The whole taxonomy at the rim: 16 trays. A world that lives: six figures walk their routes and a boat sails. A storm is the test: a shake removes what is not held.</td><td>A part is a box. A seat is the highest box top under it. Clutch is a count of cells times stated newtons. The running page has 438 buttons.</td></tr>
<tr><td><b>The field, before this step</b></td><td>A law measured on the shape of every part in the library. Tools that are things. No button anywhere.</td><td>No world: a pile of loose parts with no subject. Weak feel: a part let go near studs did not often go onto them. Nothing said what a choice leaves.</td></tr>
</tbody></table></div>
<p>So the step was plain. The field takes the Beacon's world as its opening, keeps its own law under it, makes each operation a gesture on a thing, and answers the Post Island's question with its own rules.</p>
<figure class="card"><img alt="A small island of real LDraw parts in a blue-green sea: a red and white lighthouse, a cottage with a red roof, pine trees, a pier and a boat. A white ring lies on the water around it. Outside the ring lie small piles of parts and a pile of tools." src="${img['island-field']}"><figcaption>The field as it opens now. The island is the Beacon Island's own LDraw text. The ring is the wheel. The piles past the ring are the six measured families and the tools. The row of studs on the ring is the trail: one stud for each change.</figcaption></figure>

<h3>The three islands under the three rules</h3>
<p>Each island page writes its build as LDraw text. <code>check-builds.mjs</code> read the three texts as it reads every other build, with the size limit raised so that the trees are read.</p>
<div class="scroll"><table><thead><tr><th>Island</th><th class="num">Part lines</th><th class="num">Read</th><th class="num">Held</th><th class="num">Touch nothing</th><th class="num">Share volume</th><th class="num">Tilted, left out</th></tr></thead><tbody>
${[['Post-Island', 'Post Island'], ['Beacon-Island', 'Beacon Island'], ['Odyssey-homestead', 'Odyssey Archipelago, the homestead']].map(([k, name]) => { const b = ISL[k]; return `<tr><td><b>${name}</b></td><td class="num">${n(b.lines)}</td><td class="num">${n(b.read)}</td><td class="num">${n(b.held)} (${share(b.held, b.read)})</td><td class="num">${b.alone}</td><td class="num">${b.share}</td><td class="num">${b.skew}</td></tr>`; }).join('\n')}
</tbody></table></div>
<p><b>The Post Island is whole.</b> All ${ISL['Post-Island'].read} of its parts are held, none shares volume and none touches nothing. Its table of studs and the measured law agree on every part. The real sets reach ${share(KIT.held, KIT.read)} and the arena castles ${share(ARENA.held, ARENA.read)}.</p>
<p><b>The Beacon Island is whole but for its trees.</b> ${ISL['Beacon-Island'].share} parts share volume, in ${ISL['Beacon-Island'].sharePairs} pairs, and a tree is in every pair. The cause is told below.</p>
<p><b>The Odyssey homestead is as solid as a real set, and no more.</b> ${share(ISL['Odyssey-homestead'].held, ISL['Odyssey-homestead'].read)} of its parts are held. ${ISL['Odyssey-homestead'].alone} touch nothing and ${ISL['Odyssey-homestead'].share} share volume: a box does not see what a shape sees. ${ISL['Odyssey-homestead'].offGrid} of its lines give a place finer than half an LDU, which the check rounds, so read its figures as near, not exact. Its other three islands are not in the text that the page writes.</p>

<h3>The trees of the Beacon Island</h3>
<p>With the usual size limit the check leaves out ${BI.tooBig} large trees and reads ${BI.read} parts: ${BI.held} are held (${share(BI.held, BI.read)}) and ${BI.share} share volume, in ${BI.sharePairs} pairs. Both pairs have the small pine (<b>2435</b>) in them. It is wider at its branches than at its foot. Where the text puts it, its branches pass through the slope beside it and through the 6 x 6 plate above it. The Beacon's table tests a box as wide as the foot, so it does not see this. The large trees do the same, which is why the table above counts ${ISL['Beacon-Island'].share}.</p>
<p>In the field all ${BI.lines} parts are solid. ${P.opened.placed} stand where the text puts them. ${P.opened.moved} trees would pass through another part, so each stands at the nearest place at the same height where it shares no volume and is held. ${P.opened.beside} lie beside. Then ${P.opened.held} of ${BI.lines} are held by contact alone, and no two parts share volume.</p>
<p><b>The island is ${P.builds.length} builds, not one.</b> Parts that hold each other make a build. Under contact the island comes apart into ${P.builds.length} builds of ${P.builds.join(', ')} parts. The pier is one of them and a strip of the beach is another. They lie beside the main island, and no part that holds bridges the seam. By this check, each could be lifted off a table alone. The Post Island's page makes this check for its wharf; the field makes it for any build, and the camera writes each build alone when it is let go on that build.</p>
<p>Which part gives way is decided by a rule, not a list: of the parts that clash, the one that clears the most clashes and has the fewest parts resting on it goes first. So a tree gives way before the plate that a tower stands on.</p>

<h3>Their operations, as gestures on things</h3>
<div class="scroll"><table class="cmp"><thead><tr><th>In the Beacon or the Fovea</th><th>In the field</th></tr></thead><tbody>
<tr><td>A part in the hand shows its seat and the count of joined studs.</td><td>While a part is in the hand, the card says <b>would hold here</b> and how much skin would rub, or that it is loose there. Each new place that would hold gives a tick. The count is measured skin in LDU², not studs.</td></tr>
<tr><td>Sound made from the material (Fovea). A click on a seat (Beacon).</td><td>Each sound is a struck bar. A part that is held sounds lower the more skin rubs. A loose part sounds dull.</td></tr>
<tr><td>A unit on the rim keeps its home seat.</td><td>A part that leaves a held seat and is let go past the ring keeps that seat. A tap on the small part sends it back.</td></tr>
<tr><td>A Layers button.</td><td>The wedge, let go on the water, draws every build open in layers. No part moves. The wedge on the water again closes them.</td></tr>
<tr><td>Undo and redo buttons. A line of time at the rim (Fovea).</td><td>Each change puts one stud on the ring. A tap on a stud puts the field back to that moment. The later studs stay until the next change.</td></tr>
<tr><td>An Orbit button. Four grips on the wheel (Fovea).</td><td>Drag the ring to turn the island. A tap on the ring brings that side to the front. The ring has four grips.</td></tr>
<tr><td>A press shows how many parts a lift would take.</td><td>On a press, the card says how many parts stand on the part and would come with it.</td></tr>
<tr><td>Each lot shows the count of towns that a choice leaves (Post Island).</td><td>Each place in the centre that would hold the part in the hand gets a dot, and the card counts them. A place that would join two builds gets a yellow dot, and the card counts those too.</td></tr>
<tr><td>Trade and morph: a part is changed for another in the same seat.</td><td>Not taken. No part can go into a seat that is full: that is the first rule. Lift the first part to the rim, where it keeps its seat, and put the other in.</td></tr>
</tbody></table></div>
<figure class="card"><img alt="The same island drawn open in layers: the roof, the walls and the floors of the cottage and the rings of the lighthouse float one above the other." src="${img['island-layers']}"><figcaption>Layers. The wedge was let go on the water. Each level of each build is drawn apart, and no part has moved. A press on a part closes the layers, so that the part is taken at its true place.</figcaption></figure>
<p>The parts have their LDraw colours now, from the library's own colour table of 319 entries, and round parts are drawn round. The island is drawn at once, part by part, while each design is made solid. No rule acts on a part until all are solid.</p>

<h3>What a choice leaves</h3>
<p>The Post Island shows, before a district is let go, how many towns the choice leaves. Its count comes from a grammar written for that town. The field asks its own third rule the same question. While one part is in the hand, each place in the centre where contact would hold the part gets a dot, nearest first, and the card counts them. Let go, the card says that the part took one of that many places.</p>
<figure class="card"><img alt="The island with a brick held over it by the pointer. Pale dots lie on the green, the paths and the rocks of the island: one at each place where the brick would be held." src="${img['island-places']}"><figcaption>A 2 x 4 brick in the hand over the island. Each dot is a place where contact would hold it: ${P.places['3001'].count} places. A dot lies over the middle of the brick's foot, so a dot past the edge is a brick that hangs over the edge on two studs.</figcaption></figure>
<p>On the island a 2 x 2 brick has ${P.places['3003'].count} such places among ${P.places['3003'].of} asked, a 1 x 1 plate ${P.places['3024'].count} among ${P.places['3024'].of}, a 2 x 4 brick ${P.places['3001'].count} among ${P.places['3001'].of}, and a 2 x 1 slope ${P.places['3040b'].count} among ${P.places['3040b'].of}. With drawing off the count took from ${P.placesMs[0]} to ${P.placesMs[1]} ms. The places asked lie one stud pitch (20 LDU) apart, counted from the first place that held the part, in the turn that the part has in the hand. A place off that lattice, or in another turn, is not counted. The hand comes from above, so a place under a roof is not counted. So the number is a floor, and the card does not call it all places.</p>
<p>Before a lift, the card says how many parts stand on the pressed part and would come with it.</p>

<h3>A part goes onto studs more often</h3>
<p>The largest fault in the feel was measured, not guessed. A 2 x 2 brick was thrown from the rim onto the first point of each of 24 plates of the island that a pointer can reach, with no rest over the seat. It was held 2 times of 24. There were two causes.</p>
<ul>
<li><b>The lowering was slow.</b> To lower a part onto another, every height was asked from the top down. Over a tall tree that is hundreds of questions. Now the highest inside cell of each column is kept, so the heights above the first meeting are not asked. It gives the same answer as before in ${n(P.drop.tried)} of ${n(P.drop.tried)} random cases and is ${P.drop.timesFaster} times faster.</li>
<li><b>The look did not reach the seat.</b> The nearest seat can be 14 LDU from the hand, and the look reached 10. Now the first places asked are the nine nearest that lie a whole number of modules (10 LDU) from the part under the hand. This is the order of the questions only. Contact still decides if the part is held there.</li>
</ul>
<p>After both changes the same throws hold ${P.quick['3003']} times of 24 for the 2 x 2 brick, ${P.quick['3024']} for a 1 x 1 plate and ${P.quick['3005']} for a 1 x 1 brick. The other throws land where the nearest seat is taken or is past an edge.</p>
<p class="note">How this was checked. The one-file field was opened in a browser and played with a real pointer: ${P.play.pass} of ${P.play.total} steps did what was meant, with no page error. ${P.play.text} On this machine, with drawing off, the island is ready ${P.ready} s after the page opens; ${P.solids} s of that is making the ${P.designs} designs solid. The test browser draws in software, so times with drawing on say nothing about a real screen. The sounds were not heard: the test machine has no ears. No real phone was used; a phone-sized window was.</p>
<figure class="card" style="max-width:360px"><img alt="The island field in a tall, narrow window, as on a phone. The island fills the ring, and the piles lie above and below it." src="${img['island-phone']}"><figcaption>A phone-sized window.</figcaption></figure>

<h2>Sand, tools and the wheel</h2>
<p>The studios in <code>in-other-worlds/legomorph/</code> have sand that pours, packs and is fired. That material is now in the field, under the same three rules as the parts. Sand has one number, its packing, and nothing else decides how it behaves.</p>
<ul>
<li><b>Loose sand</b> holds no slope steeper than 40 degrees. A print in it slumps when the part leaves.</li>
<li><b>Packed or wet sand</b> holds a wall. A print in it keeps its shape.</li>
<li><b>Fired sand</b> is rigid. It is then a part like any other, and only the contact rules say what it holds.</li>
</ul>
<div class="four">
<figure class="card"><img alt="A 2 x 4 brick driven into loose sand, with the sand it pushed out raised around it" src="${img['sand-press']}"><figcaption>The hammer drove the brick 4 LDU into loose sand. The sand it pushed out went up around it.</figcaption></figure>
<figure class="card"><img alt="The same sand after the brick was lifted out: a shallow dent with sloped sides" src="${img['sand-slump']}"><figcaption>The brick lifted out. Loose sand slumped into the print.</figcaption></figure>
<figure class="card"><img alt="Fired sand, terracotta in colour, with the sharp print of a 2 x 4 brick in it" src="${img['sand-fired']}"><figcaption>The same sand, dug with the shovel, wetted, pressed again and fired, with the brick lifted out. The new print keeps its walls beside the slumped one. Put back, the brick is held: it can leave only upward.</figcaption></figure>
</div>
<p>Checked in the kernel (<code>test-sand.mjs</code>) and in the page: a press and a dig move sand and never make or lose it (144,000 LDU³ before and after). A brick put back into a fired print of packed sand is held with 392 to 592 LDU² of skin rubbing, by the same rules that hold it on a brick. No rule was added for sand.</p>
<p>The tools are real parts of the library and lie on the rim as one more pile. Drag one onto a thing and let go. It acts, and goes back.</p>
<div class="scroll"><table><thead><tr><th>Tool</th><th>Part</th><th>What it does</th></tr></thead><tbody>
<tr><td><b>hammer</b></td><td>55295</td><td>On sand it packs the sand. On a part that lies on sand it drives the part in. On a build it shakes off what no part holds.</td></tr>
<tr><td><b>shovel</b></td><td>3837</td><td>It digs a scoop of sand and puts the same sand down beside the hole.</td></tr>
<tr><td><b>water</b></td><td>6936</td><td>It wets the sand. Wet sand holds a wall.</td></tr>
<tr><td><b>fire</b></td><td>6126a</td><td>It fires the sand into a rigid part. It does nothing to plastic.</td></tr>
<tr><td><b>solvent</b></td><td>55296</td><td>It welds the parts of a build into one body.</td></tr>
<tr><td><b>wedge</b></td><td>96874</td><td>It parts a part from the parts that hold it. It cannot part a weld.</td></tr>
<tr><td><b>lens</b></td><td>30152a</td><td>It shows through a part, with all its marks.</td></tr>
<tr><td><b>camera</b></td><td>30089b</td><td>It writes a build as LDraw text, so the other builders can read it.</td></tr>
</tbody></table></div>
<p>The ring around the centre is a wheel, as in Fovea Morph. Drag it and the field turns. Let it go fast and the centre is whipped: a part that lies loose on another part is thrown off, and what is held stays.</p>
<p class="note">How this was checked. Each tool was dragged from the rim onto its thing with a real pointer, in a browser, and the card read back: 13 steps, no page error. The wheel's fast release could not be made with a real pointer here, because the test browser draws too slowly for a move to count as fast; the press was real and the moves were sent in the page. A tile lying loose on a tile was thrown off, and a brick held on a brick stayed.</p>

<h2>Beside the other builders</h2>
<p>The repository has many builders. This table says, for each family, what a part is, how a hold is decided, and what form the page has. It was made by reading the code, not by running each page.</p>
<div class="scroll"><table class="cmp"><thead><tr><th>Builder</th><th>What a part is</th><th>How a hold is decided</th><th>Form</th></tr></thead><tbody>
<tr><td><b>Fovea Morph</b><br><span class="dim">the start</span></td><td>Clay shapes made in code. No library.</td><td>Touching clay blends at the seam. No contact rule.</td><td>One stage: full size in the centre, small at the rim, a potter's wheel. No menus.</td></tr>
<tr><td><b>Field Desk</b><br><span class="dim">in-other-worlds/desk</span></td><td>Notes, films and marks. No bricks.</td><td>A thing dropped on a thing acts by a fixed rule.</td><td>One field. Families are icons on the rim. No bars, no panels.</td></tr>
<tr><td><b>Legomorph studios</b><br><span class="dim">in-other-worlds/legomorph</span></td><td>50 real part files, carried in the page. Sand and clay.</td><td>Clutch from stated material numbers and a 20 by 8 LDU relief. Sand by packing.</td><td>A bowl with the pile on the rim, a wheel, rings as tools. No menus.</td></tr>
<tr><td><b>Beacon Island</b><br><span class="dim">in-other-worlds/legomorph/beacon</span></td><td>42 designs in the island, 100 in its kit, real geometry carried in the page.</td><td>A table of stud places written by hand, with lists of part numbers that are exceptions. Four turns, a lattice of plates.</td><td>A sea and an island, drawn smaller from a centre. A seat shown before release. 87 buttons when it runs.</td></tr>
<tr><td><b>Post Island</b><br><span class="dim">in-other-worlds/legomorph/beacon/300</span></td><td>One bag: 300 parts of 32 designs, real geometry carried in the page.</td><td>The same table of studs. A grammar of nine districts with street masks; every town is counted.</td><td>A town on a wharf. Stamps at the sides. Counts on the lots before release. 27 buttons.</td></tr>
<tr><td><b>Odyssey Archipelago</b><br><span class="dim">in-other-worlds/legomorph/island.html</span></td><td>1,203 parts of 105 designs as baked meshes. 16 families on the rim.</td><td>Boxes: the highest top under the part. Clutch as cells times stated newtons. A shake test.</td><td>Four islands, figures that walk, trays on four edges. 438 buttons when it runs.</td></tr>
<tr><td><b>WAG Master, Were, Infinity</b></td><td>A box for every part. The file name is a label.</td><td>None. Dials step by 20 and 8 LDU.</td><td>The scene is LDraw text with a dial on each number. Toolbar.</td></tr>
<tr><td><b>WAG Bronze, Silver, Primitive</b></td><td>Real geometry from the library by path, or boxes.</td><td>None. Free text.</td><td>Panels, a context menu, scenes, a 9 by 9 grid.</td></tr>
<tr><td><b>WAG Courage, Gold, Grace</b></td><td>Real geometry, the whole library, a catalogue browser.</td><td>Rounding to 20 and 8 LDU. A "stud skeleton" voted from drawn vertices.</td><td>A dense icon toolbar and a line editor.</td></tr>
<tr><td><b>The -ators</b><br><span class="dim">minifig, vehicle, location</span></td><td>Real file names from chosen lists. No 3D.</td><td>A fixed table of offsets for each slot.</td><td>One part for each slot, by dial.</td></tr>
<tr><td><b>Word to World, Builder WAG</b></td><td>Real geometry, about 30 parts.</td><td>Grid of 20 and 8 LDU, and a support test: one stud must overlap below. A language model writes a program and a compiler lays the bricks.</td><td>A game: sticks, a palette tray, a prompt bar, hands.</td></tr>
<tr><td><b>Nabugo</b></td><td>Boxes and ports for 16,910 parts.</td><td>Ports from the names of stud primitives in the files (7,831 parts). Box collision.</td><td>Agents build and a critic scores. Not built by hand.</td></tr>
<tr><td><b>Affordance bench</b><br><span class="dim">Build Like a Beaver</span></td><td>19 parts with named ports, checked against the files.</td><td>A "click" only on exact stud seating. Pins are not modelled.</td><td>An agent loop with a dock.</td></tr>
<tr><td><b>Hand Butter</b></td><td>19 parts, real geometry, carried in the page.</td><td>A hand-written port table for 9 parts, then a physics lock.</td><td>About 136 buttons. Tracked hands.</td></tr>
<tr><td><b>Taxonomizer</b></td><td>33,820 file names: parts, sub-parts and primitives.</td><td>None. It sorts by words in the description, into 51 families.</td><td>Tree, sunburst, treemap, search. It exports a list.</td></tr>
<tr><td><b>Lego Morph field</b><br><span class="dim">this work</span></td><td>The solid of each part file. ${n(C.filesDone)} files measured; ${packCount} carried in the one file. Sand.</td><td>Three contact rules on the shapes. No table, no grid, no port.</td><td>One field: centre and rim, families by measured holds, tools as parts, a wheel. It opens on the Beacon Island. No menus.</td></tr>
</tbody></table></div>
<p><b>A wrong claim of mine, corrected.</b> I wrote that no code in the repository derives connections from the part files. That was wrong. Nabugo's port table and the Affordance bench both find studs by following the stud primitives through each file. They find the features that have a name. The census finds the places where the shape holds, with or without a name.</p>
<p><b>The census against Nabugo's port table.</b> ${n(CP.both)} parts are in both. The table lists ${n(CP.studs)} studs on them; the census, told nothing about studs, finds a hold at ${n(CP.studsFound)} (${share(CP.studsFound, CP.studs)}), and a firm one at ${n(CP.studsFirm)}. ${n(CP.partsAllFound)} of ${n(CP.partsWithStuds)} parts with listed studs have every one found. The table has no entry for ${n(CP.notInTable)} measured parts; the census finds a firm hold on ${n(CP.notInTableWithHold)} of them. I have not yet sorted the misses into table errors and census errors.</p>
<p><b>What the field took.</b> The island, the sea, the seat shown before release, the way back to a seat and the trail from the Beacon Island. The centre, the rim and the wheel from Fovea Morph. Families on the rim, tools as things and the single card from the Field Desk. Sand, packing, fire, water, solvent and the whip from the studios. LDraw text from the WAG editors, both ways: the camera writes a build, and a file let go on the field, or text put in with the keyboard's paste, is read as a build.</p>
<p><b>What the others have and the field does not.</b> Trade and morph, day and night, trials that are held and then kept, a form for a thing at each distance (paper, ribbon, icon), and a catalogue with search, from the Beacon Island. A question, a second number for what a build does, and an address that records the experiment, from the Post Island. Figures that walk, a boat that sails and 16 named families, from the Odyssey Archipelago. Handles on the seam of a thing, from Fovea Morph. Editing a build as text. A language model that writes a build. Tracked hands. Rigid-body physics. A slot grammar for minifigs. Step-by-step playback. The taxonomizer's 51 named families. Clay that blends, the press mould and sound, from the studios.</p>

<h3>Their builds, read by the field</h3>
<p>The repository keeps builds that its builder pages wrote on unattended runs (<code>builds/</code>), and ${KIT.n} real sets as LDraw text (<code>kits/</code>). <code>check-builds.mjs</code> reads each one under the three rules. For each part it asks three things. Does it share volume with another part where the text puts it? Does it touch nothing? Is it blocked on four sides?</p>
<p class="legend">${STATE.map(([, w, c]) => `<span class="sw"><i style="background:${c}"></i>${w}</span>`).join(' ')}</p>
<div class="scroll"><table class="builds"><thead><tr><th>Made by</th><th class="num">Builds</th><th class="num">Parts read</th><th>What the rules say</th><th class="num">Held</th><th class="num">Touch nothing</th><th class="num">Share volume</th><th class="num">Lines left out</th></tr></thead><tbody>
${buildRows}
</tbody></table></div>
<p><b>The real sets say how far to trust the check.</b> Of ${n(KIT.read)} parts read from the sets, ${share(KIT.held, KIT.read)} are held and ${share(KIT.share, KIT.read)} are said to share volume. Real sets do not share volume. That ${share(KIT.share, KIT.read)} is the check's own error and LDraw's habits: a minifig arm is drawn inside its socket, a clip is drawn closed on a bar. Read it as the floor.</p>
<p><b>Against that floor.</b> The ${ARENA.n} arena castles, placed by open ports, are as solid as the real sets: ${share(ARENA.held, ARENA.read)} held, ${share(ARENA.share, ARENA.read)} sharing volume. The finch pages put ${share(FINCH.share, FINCH.read)} of their parts inside another part. In the expedition builds ${share(EXP.alone, EXP.read)} of the parts touch nothing; in the real sets ${share(KIT.alone, KIT.read)} do. Over all ${CB.total.builds} builds, ${share(ALLB.held, ALLB.read)} of ${n(ALLB.read)} parts are held and ${share(ALLB.share, ALLB.read)} share volume. I looked at the most common pairs that share volume: they are parts set half a stud off, such as a 1 x 2 brick centred on a stud, and plates 4 LDU apart in height.</p>
<p><b>What the check cannot read.</b> "Lines left out" are parts turned off the square, which the field does not read. The real sets tilt many parts: ${n(KIT.skew)} of ${n(KIT.lines)} lines, ${n(UCS.skew)} of them in one set. The check says nothing about those.</p>
<figure class="card"><img alt="A grey castle of real parts opened in the field. The keep stands full size in the centre; the outer walls lie past the ring and are drawn smaller, curving around the rim." src="${img['castle-in-field']}"><figcaption>An arena castle (<code>builds/arena-s01-field-routing.mpd</code>) opened in the field served from the repository. 201 of its 204 parts stand where the text puts them and 191 are held. Three would share volume and lie beside. The keep is in the centre at full size; the outer walls are past the ring, so they are drawn small.</figcaption></figure>

<h2>Joined with the studios</h2>
<p>The Legomorph studios (<code>in-other-worlds/legomorph/</code>, L1 to L8) each explore one thing: sand, clutch, the pile, the rings, the jigs, the wheel, sound. The field is put beside them as <code>L9-field.html</code>. It is joined in three ways.</p>
<ul>
<li><b>The same record.</b> Each studio keeps its state in <code>&lt;script id="legomorph-agent-substrate"&gt;</code> under the protocol <code>legomorph-substrate/v1</code>. The field keeps the same record: the turntable, each piece with its part file, family, place and phase, the rim, the tools, and the invariants. A program that reads a studio can read the field.</li>
<li><b>The same law of no menus.</b> The field has no select, input, button or dialog element. The record counts them in the page each time it is written, and counts the pairs of parts that share volume: both are 0 in every run above.</li>
<li><b>The same materials, under one rule.</b> The studios' rings act on matter: hydrate, kiln fire, solvent weld. In the field these are the tools water, fire and solvent, and the wheel is the studios' whip. The difference is the rule beneath. A studio computes clutch in newtons from stated material numbers and a relief of 20 by 8 LDU. The field states no number for plastic and no relief: a hold is skin that rubs, measured on the shape.</li>
</ul>
<p><b>Not joined.</b> Clay that blends, the press mould, the tomography and the sound are in the studios only. The studios' sand can stand as an arch; the field's cannot. In the studios water can be taken back; in the field wet sand stays wet. The studios' workbench does not list the field, because its list carries verdicts from the studios' own oracle, and that oracle has not judged the field. By the studios' rule the builder does not award the pass, so no pass is claimed here.</p>

<h2>What is wrong or missing</h2>
<ul>
<li><b>The island was not made one build.</b> Four parts took it from ${JOIN.buildsAtStart.length} builds to ${JOIN.buildsAtEnd.length}. For the builds that are left, a 2 x 4 brick or plate has no place that joins two of them. A longer part, another turn, and a hold from the side were not tried.</li>
<li><b>A dot can lie behind a tall part.</b> A place that holds or joins is drawn where it is. From one side some dots are hidden, and the pointer cannot reach them until the island is turned. The card gives the count, but does not say how many are hidden.</li>
<li><b>The counts are for one step.</b> The field counts the places for the one part in the hand. It does not count whole builds, and it does not look two parts ahead.</li>
<li><b>No give.</b> Clips, snap lips, and friction-only holds need plastic that yields by a fraction of an LDU. The rules are rigid, so these read as "not held".</li>
<li><b>Coarse balance.</b> A loose part tips over when its centre is past the box around its support. Builds are not tested for balance, and nothing slides.</li>
<li><b>The one file holds ${packCount} parts.</b> The one-file field carries ${packCount} part files, and its rim shows those. The whole library is on the rim only when the field is served from the repository.</li>
<li><b>Sand is a height for each column.</b> It cannot overhang, so there is no arch and no tunnel, which the studios' sand has. Packing closes pore space; that loss is counted apart from the rule that sand is never lost.</li>
<li><b>A dent counts as a hold.</b> A brick in a slumped print reads as held, because the rules test straight moves only. The skin that rubs is smaller there, and that is the only sign.</li>
<li><b>The shake is not physics.</b> The hammer and the whip throw off what no part grips and what lies on another part. They do not compute forces.</li>
<li><b>Turned parts are read, not searched.</b> A part that a text turns off the square is made solid as it is turned. In the hand, a part still turns only in the 24 square orientations, and turning in place is not tested as a way out. So a hinge can be read and cannot be built.</li>
<li><b>The check has a floor.</b> The rules say that ${share(KIT.share, KIT.read)} of the parts of real sets share volume. A verdict on one part is not proof; a share far above the floor is.</li>
<li><b>About 1 LDU of depth.</b> The lattice is 0.5 LDU and skins are drawn one cell generous. Features thinner than about 1 LDU are not resolved, and play under 2 LDU counts as held.</li>
<li><b>Only drops.</b> A part is brought straight in along one axis. A place that needs a slide and then a push is not found. The hand lowers a part from above only, so the holds on a side that the census measured cannot be made by dragging.</li>
<li><b>The island takes time to become solid.</b> It is drawn at once, but no part can be moved until every design is solid: ${P.ready} s on the test machine with drawing off. A phone will take longer; that was not measured.</li>
<li><b>No question and no second number.</b> The Post Island asks what a town can still do, and counts the towns that deliver. The field counts the places that hold a part. It has no measure of what a build does.</li>
<li><b>The count of places is a floor.</b> Only places one stud pitch apart, in one turn, reached from above, are asked.</li>
<li><b>Ten worlds, one tuned.</b> Only the Beacon Island was tuned: its place, the view and the size of the ring. The other worlds come to the centre as their text puts them, and a large one reaches past the ring.</li>
<li><b>A pressed body cannot be opened.</b> A person or a vehicle from the rim is one body. No tool takes it apart.</li>
<li><b>The guess of the next part does not look at places.</b> The pile "comes next" ranks moulds. It does not yet rank the places for the part in the hand.</li>
<li><b>Three trees are not where the Beacon put them.</b> Each moved by a stud or two to a place that holds. The text that the camera writes has the new places.</li>
<li><b>The census proposes, then checks.</b> A height map picks candidate places and the exact rules decide each one. On the test parts this gave the same answer as the exhaustive search, but a hold the height map never proposes would be missed.</li>
<li><b>Unsorted finds.</b> The stud-less grips above have not been checked against real parts.</li>
</ul>

<h2>What was set aside</h2>
<p>The instruction for this work, in Scion form, is <code>legomorph/SCION-FIELD.md</code>. It replaces the first-round instruction. The instruction for the predictor is <code>legomorph/SCION-NEXT.md</code>.</p>
<p>The seven first-round lineages stay in <code>legomorph/lineages/</code> with a note. Four finished (bond graph, clutch and load, ports from names, clay to brick); three were stopped. All but one used box stand-ins for a handful of parts. The first-round page is kept as <code>legomorph/swarm-round-1.html</code>.</p>

<h2>Next</h2>
<ul>
<li><b>Piles inside piles.</b> A family has thousands of parts and the pile turns six at a time. Inside each family, sort again by the taxonomizer's categories, so a pile has piles.</li>
<li><b>More real sets.</b> The predictor needs the LDraw Official Model Repository. Its host is blocked from this environment.</li>
<li><b>A ranker for places.</b> Rank the dots in the centre by what real sets do, with a second mark beside hold and join.</li>
<li><b>Coarse solids for large parts.</b> A hull or a baseplate at cells of 2 LDU would be solid enough to stand on.</li>
<li><b>A tool that opens a pressed body.</b></li>
<li><b>Ask the studios' oracle.</b> The field keeps the studios' record. Their oracle and critic can judge it as they judged L1 to L8.</li>
<li><b>Sort the misses.</b> Check each stud that Nabugo's table lists and the census does not find, and each hold the census finds on a part the table does not know.</li>
<li><b>Clay and the mould.</b> The studios' clay and press mould are the next materials: a solid that takes a print and keeps volume, under the same rules.</li>
<li><b>Give the material its missing property.</b> One number for how far plastic yields would let clips and friction holds exist without adding a single feature type. Grip already comes out as an area; clutch strength and "this tower will fall" can follow from it.</li>
<li><b>Grow the probe alphabet from the library itself.</b> Use the parts that grip nothing as the next probes, until few are left.</li>
</ul>
</main>
<div id="tip"></div>
<script>
(() => {
  const D = ${JSON.stringify(lsData)};
  const hit = document.getElementById('lsHit'), tip = document.getElementById('tip');
  if (!hit) return;
  const names = ['east', 'west', 'down', 'up', 'south', 'north'];
  function show(ev) {
    const svg = hit.ownerSVGElement, pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const c = Math.floor((p.x - D.x0) / D.cw), r = Math.floor((p.y - D.y0) / D.cw);
    if (c < 0 || r < 0 || c >= D.xs.length || r >= D.zs.length) { tip.style.display = 'none'; return; }
    const i = r * D.xs.length + c, y = D.y[i];
    let text = 'offset ' + D.xs[c] + ', ' + D.zs[r] + ' LDU: ';
    if (y === null) text += 'the bricks do not meet';
    else {
      const free = names.filter((_, d) => !(D.m[i] & (1 << d)));
      text += 'sinks ' + (y - D.flat).toFixed(1) + ' LDU, ' + (D.k[i] / 4) + ' LDU² rubs, ' + ((D.m[i] & 51) === 51 ? 'HELD, ' : '') + 'free: ' + (free.join(', ') || 'nowhere');
    }
    tip.textContent = text; tip.style.display = 'block';
    tip.style.left = Math.min(innerWidth - 250, ev.clientX + 14) + 'px'; tip.style.top = (ev.clientY + 16) + 'px';
  }
  hit.addEventListener('pointermove', show); hit.addEventListener('pointerdown', show);
  hit.addEventListener('pointerleave', () => { tip.style.display = 'none'; });
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.resolve(here, '../index.html'), html);
console.log(`index.html written: ${(html.length / 1024).toFixed(0)} KB; census ${C.filesDone}/${C.filesInLibrary}`);
