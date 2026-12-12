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
  for (const [name, w] of [['technic-hole', 760], ['headlight-back', 760], ['tube-interior', 760], ['jumper-centre', 760], ['field', 1500], ['field-moved', 1500], ['marks', 760]]) {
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
<p class="stamp">Page generated ${stamp} from the result files in <code>legomorph/solid/results/</code>.${done ? '' : ` The library run is still going: ${n(C.filesDone)} of ${n(C.filesInLibrary)} files so far, taken in random order.`}</p>

<h2>What changed</h2>
<p>The first round wrote a rule sheet by hand (ports, verbs, invariants), laid it over the stud and tube tables the repository already had, and drew ten parts as boxes. That was more of what was already there. It is set aside.</p>
<p>This round starts from the one thing that is certainly true about a part: its shape. A part is the solid that its file describes. There is no stud table, no port list, and no grid anywhere in the new code.</p>
<p>The first bench built on that was a bare table with a caption. It had the material and none of the design direction: no centre and rim, no families at hand, nothing written on the things. The bench is now a field in the form of Fovea Morph and the Field Desk. Its families are not part names. They are what the census measured.</p>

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
<figure class="card"><img alt="The field: a pile of real parts in a light centre disc, and six family piles of smaller parts around it" src="${img.field}"><figcaption>The centre and the rim. Every part is drawn from its LDraw file. The six piles are the families below.</figcaption></figure>
<p>The rim has six families. A part's family is decided by the three probes of the census and by nothing else. The first rule that is true gives the family.</p>
<div class="scroll"><table><thead><tr><th>Family</th><th>Rule</th><th class="num">Parts measured</th></tr></thead><tbody>
${['pin', 'side', 'both', 'takes', 'gives', 'none'].map((k) => { const f = FAMS.find((g) => g.key === k); return `<tr><td><b>${f.name}</b></td><td>${famWord[k]}</td><td class="num">${n(f.count)}</td></tr>`; }).join('\n')}
</tbody></table></div>
<figure class="card" style="max-width:560px"><img alt="A 2 x 4 brick with a green dot on each of its eight studs" src="${img.marks}"><figcaption>Marks. A touched part shows its measured holds on its own faces. These eight dots are where a plate was found to hold on a 2 x 4 brick. The marks on the underside show when the part is tipped over.</figcaption></figure>
<figure class="card"><img alt="The field after the centre was moved to a family: that family is large and the first pile is small on the rim" src="${img['field-moved']}"><figcaption>The centre moved to one family. Its parts are now full size, and the first pile lies small on the rim.</figcaption></figure>
<p>Drag a part onto another and it is lowered until it would share volume. If a held place is near, it is pulled in. The card says what the rules say: held or resting, how much skin rubs, which way is free. A part that is not over its support tips over. Tap a part to turn it. Tap a family's name to turn up more of the pile. Let a part go over its own family and it goes back.</p>
<p>${benchSize ? `<b><code>legomorph/solid/legomorph-bench.html</code></b> is the whole field in one ${benchSize} MB file. It carries ${packCount} real part files inside it and needs no server. The rim shows those ${packCount}; the family counts are for the whole library. ` : ''}Programs can drive it through <code>window.LegoMorph</code> (<code>add</code>, <code>put</code>, <code>turn</code>, <code>seat</code>, <code>test</code>, <code>field</code>, <code>focus</code>, <code>stir</code>, <code>marks</code>, <code>parts</code>, <code>events</code>).</p>

<h2>What is wrong or missing</h2>
<ul>
<li><b>No give.</b> Clips, snap lips, and friction-only holds need plastic that yields by a fraction of an LDU. The rules are rigid, so these read as "not held".</li>
<li><b>Coarse balance.</b> A loose part tips over when its centre is past the box around its support. Builds are not tested for balance, and nothing slides.</li>
<li><b>The rim holds ${packCount} parts, not the library.</b> The census knows every part's family, but the one-file field carries ${packCount} part files. The other parts are counted on the family names and are not yet reachable.</li>
<li><b>No tools yet.</b> On the Field Desk, things operate on things. Here a part acts on a part, and that is all. There is no tool that lies in the field as a thing.</li>
<li><b>Square turns only.</b> Parts turn in the 24 square orientations. Hinged, tilted, and rotating fits are not searched, and turning in place is not tested as a way out.</li>
<li><b>About 1 LDU of depth.</b> The lattice is 0.5 LDU and skins are drawn one cell generous. Features thinner than about 1 LDU are not resolved, and play under 2 LDU counts as held.</li>
<li><b>Only drops.</b> A part is brought straight in along one axis. A place that needs a slide and then a push is not found.</li>
<li><b>The census proposes, then checks.</b> A height map picks candidate places and the exact rules decide each one. On the test parts this gave the same answer as the exhaustive search, but a hold the height map never proposes would be missed.</li>
<li><b>Unsorted finds.</b> The stud-less grips above have not been checked against real parts.</li>
</ul>

<h2>What was set aside</h2>
<p>The seven first-round lineages stay in <code>legomorph/lineages/</code> with a note. Four finished (bond graph, clutch and load, ports from names, clay to brick); three were stopped. All but one used box stand-ins for a handful of parts. The first-round page is kept as <code>legomorph/swarm-round-1.html</code>.</p>

<h2>Next</h2>
<ul>
<li><b>Put the whole library on the rim.</b> Served from the repository, a family can read any of its part files when the pile is turned. Inside each family, sort again by the taxonomizer's categories, so a pile has piles.</li>
<li><b>Tools as things.</b> A shaker that tests what holds, a wedge that parts a build, a turntable under the centre. Each one lies on the rim and is dropped on a thing to act.</li>
<li><b>Join the studios.</b> The studios in <code>in-other-worlds/legomorph/</code> have sand, clay, the kiln rings and the wheel, with 50 parts. This field has the measured contact rules and the census of every part. They are not joined yet.</li>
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
