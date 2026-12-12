// Regenerates legomorph/swarm-round-1.html (the first-round page, set aside) from what is on disk.
// Run from anywhere: node legomorph/build-index.mjs
// Inputs: lineages/<id>/{index.html,LINEAGE.md,shot.png,selftest.cjs}, progress/notes.json, verify/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const P = (...a) => path.join(here, ...a);
const has = (...a) => fs.existsSync(P(...a));
const read = (...a) => (has(...a) ? fs.readFileSync(P(...a), 'utf8') : '');

const LINEAGES = [
  ['01-fovea-transplant', 'Fovea transplant', 'Keep the Fovea Morph stage, turntable, rim continuum, and program interface. Replace clay with bricks. Delete every clay operation the material forbids.', 'How much of Fovea Morph survives a change of material?'],
  ['02-pile-is-palette', 'The pile is the palette', 'The lying pile is the only source of parts. No palette, no search, no menu.', 'Can a builder find and take parts by sight alone?'],
  ['03-bond-graph', 'Bond graph', 'The state is a graph of bonds with an operation log. Several program hands build at once, with refusal, repair, and a circuit breaker.', 'Does the material contract hold under many fast hands?'],
  ['04-clutch-and-load', 'Clutch and load', 'A bond has strength. Weight and leverage act. An overloaded bond lets go and the parts fall back to the pile.', 'Can the material teach structure when the builder removes a support?'],
  ['05-ports-from-geometry', 'Ports from geometry', 'Sort every part by what its ports do, not by its name. Derive the socket lattice the registries lack.', 'What is the true, minimal property set of this material?'],
  ['06-clay-to-brick', 'Clay to brick', 'Shape free clay, then let the material take over: the shape becomes a bonded brick assembly.', 'Can a morph cross from a soft material to a hard one and stay legal?'],
  ['07-two-materials', 'Two materials, one hand', 'One set of hand actions. Two contract files: brick and sand. No branch on the material in the tool code.', 'Is "material-based, not feature-based" true in code?'],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

function section(md, name) {
  const lines = md.split(/\r?\n/);
  const start = lines.findIndex((l) => /^#{1,4}\s/.test(l) && l.toLowerCase().includes(name.toLowerCase()));
  if (start < 0) return '';
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,4}\s/.test(lines[i])) break;
    out.push(lines[i]);
  }
  return out.join('\n').trim();
}

function mdToHtml(md, maxItems = 8) {
  if (!md) return '';
  const html = [];
  let list = [];
  const flush = () => { if (list.length) { html.push('<ul>' + list.map((x) => `<li>${inline(x)}</li>`).join('') + '</ul>'); list = []; } };
  let n = 0;
  for (const raw of md.split(/\r?\n/)) {
    const l = raw.trim();
    if (!l || /^\|?\s*:?-{3,}/.test(l)) continue;
    if (n >= maxItems) { list.push('…'); break; }
    if (/^[-*]\s+/.test(l) || /^\d+\.\s+/.test(l)) { list.push(l.replace(/^([-*]|\d+\.)\s+/, '')); n++; continue; }
    if (l.startsWith('|')) { list.push(l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()).filter(Boolean).join(' · ')); n++; continue; }
    flush(); html.push(`<p>${inline(l)}</p>`); n++;
  }
  flush();
  return html.join('');
}

async function thumbs(ids) {
  // Downscale screenshots to JPEG so the page stays one small self-contained file.
  const todo = ids.filter((id) => has('lineages', id, 'shot.png'));
  const out = {};
  if (!todo.length) return out;
  fs.mkdirSync(P('progress'), { recursive: true });
  const require = createRequire(import.meta.url);
  let chromium;
  try { ({ chromium } = require('playwright')); } catch { return out; }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 1 });
  for (const id of todo) {
    const src = P('lineages', id, 'shot.png');
    const dst = P('progress', id + '.jpg');
    const fresh = fs.existsSync(dst) && fs.statSync(dst).mtimeMs >= fs.statSync(src).mtimeMs;
    if (!fresh) {
      const b64 = fs.readFileSync(src).toString('base64');
      await page.setContent(`<body style="margin:0;background:#111"><img id="i" style="width:720px;display:block" src="data:image/png;base64,${b64}"></body>`);
      const el = await page.$('#i');
      await el.screenshot({ path: dst, type: 'jpeg', quality: 72 });
    }
    out[id] = 'data:image/jpeg;base64,' + fs.readFileSync(dst).toString('base64');
  }
  await browser.close();
  return out;
}

const notes = has('progress', 'notes.json') ? JSON.parse(read('progress', 'notes.json')) : {};
const imgs = await thumbs(LINEAGES.map((l) => l[0]));

const VERDICT_CLASS = { 'bar met': 'ok', 'bar not met': 'bad', inconclusive: 'warn', pending: 'idle' };
const verdict = (label, v) => {
  const val = (v && v.verdict) || 'pending';
  return `<div class="verdict"><span class="pill ${VERDICT_CLASS[val] || 'idle'}">${esc(val)}</span><b>${label}</b>${v && v.gap ? `<p>${inline(v.gap)}</p>` : ''}</div>`;
};

let landed = 0;
const cards = LINEAGES.map(([id, name, bet, question]) => {
  const f = { page: has('lineages', id, 'index.html'), record: has('lineages', id, 'LINEAGE.md'), shot: has('lineages', id, 'shot.png'), test: has('lineages', id, 'selftest.cjs') };
  const n = notes[id] || {};
  const done = f.page && f.record && f.shot;
  if (done) landed++;
  const status = n.status || (done ? 'landed' : f.page ? 'page written, not yet proven' : has('lineages', id) && fs.readdirSync(P('lineages', id)).length ? 'building' : 'started');
  const cls = done ? 'ok' : f.page ? 'warn' : 'idle';
  const md = read('lineages', id, 'LINEAGE.md');
  const proves = mdToHtml(section(md, 'What it proves'));
  const failed = mdToHtml(section(md, 'What failed'), 5);
  const next = mdToHtml(section(md, 'Next stepping stone'), 4);
  return `<article class="card" id="${id}">
  <header><span class="num">${id.slice(0, 2)}</span><h2>${esc(name)}</h2><span class="pill ${cls}">${esc(status)}</span></header>
  <p class="q">${esc(question)}</p>
  <p class="bet">${esc(bet)}</p>
  ${imgs[id] ? `<img alt="Screenshot of lineage ${esc(id)} after its scripted build" src="${imgs[id]}">` : '<div class="noimg">No screenshot yet</div>'}
  ${n.report ? `<h3>Builder's report <span class="tag">not yet checked</span></h3><p>${inline(n.report)}</p>` : ''}
  ${proves ? `<h3>What the builder says it proves</h3>${proves}` : ''}
  ${failed ? `<h3>What failed</h3>${failed}` : ''}
  <h3>Independent verdicts</h3>
  <div class="verdicts">${verdict('Invariant critic', n.invariant)}${verdict('Desk critic', n.desk)}</div>
  ${next ? `<h3>Next stepping stone</h3>${next}` : ''}
  <footer>${f.page ? `<a href="lineages/${id}/index.html?seed=1">Open the page</a>` : ''}${f.record ? `<a href="lineages/${id}/LINEAGE.md">Record</a>` : ''}<span class="files">${Object.entries(f).map(([k, v]) => `<span class="${v ? 'y' : 'n'}">${k}</span>`).join('')}</span></footer>
</article>`;
}).join('\n');

const checker = notes.checker || {};
const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lego Morph · pre-make swarm</title>
<style>
:root{color-scheme:light dark;--bg:#f4f1ea;--card:#fffdf8;--ink:#1c1a17;--mute:#6b655c;--line:#ddd6c8;--ok:#1d7a46;--warn:#a86100;--bad:#b3261e;--idle:#6b655c;--accent:#c4281c}
@media (prefers-color-scheme:dark){:root{--bg:#141310;--card:#1d1b17;--ink:#f1ede4;--mute:#a39c8f;--line:#34302a;--ok:#5fcf8e;--warn:#f0b35a;--bad:#ff8a80;--idle:#a39c8f;--accent:#ff6b5e}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:1180px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:28px;line-height:1.15;margin:0 0 6px;letter-spacing:-.01em}
.lede{color:var(--mute);margin:0 0 18px;max-width:68ch}
.bar{display:flex;flex-wrap:wrap;gap:10px 22px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);margin-bottom:22px;font-size:14px}
.bar b{font-size:22px;display:block;line-height:1.1;font-variant-numeric:tabular-nums}
.bar span{color:var(--mute)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;min-width:0}
.card header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.num{font:600 13px ui-monospace,Menlo,monospace;background:var(--accent);color:#fff;border-radius:6px;padding:2px 7px}
h2{font-size:18px;margin:0;flex:1;min-width:0}
h3{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:8px 0 0}
p{margin:0}
.q{font-weight:600}
.bet{color:var(--mute);font-size:14px}
.card img,.noimg{width:100%;border-radius:8px;border:1px solid var(--line);aspect-ratio:16/10;object-fit:cover}
.noimg{display:grid;place-items:center;color:var(--mute);font-size:13px;border-style:dashed}
ul{margin:0;padding-left:18px;font-size:14px}
li{margin:2px 0;overflow-wrap:anywhere}
.card p{font-size:14px;overflow-wrap:anywhere}
code{font:12.5px ui-monospace,Menlo,monospace;background:color-mix(in srgb,var(--ink) 8%,transparent);padding:1px 4px;border-radius:4px}
.pill{font-size:12px;font-weight:600;border:1px solid currentColor;border-radius:99px;padding:1px 9px;white-space:nowrap}
.ok{color:var(--ok)}.warn{color:var(--warn)}.bad{color:var(--bad)}.idle{color:var(--idle)}
.tag{font-weight:500;text-transform:none;letter-spacing:0;color:var(--warn)}
.verdicts{display:grid;gap:6px}
.verdict{font-size:14px}.verdict b{margin-left:8px;font-weight:600}.verdict p{color:var(--mute);margin-top:2px}
footer{margin-top:auto;padding-top:10px;display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px}
a{color:var(--accent)}
.files{margin-left:auto;display:flex;gap:6px;font:11px ui-monospace,Menlo,monospace}
.files .y{color:var(--ok)}.files .n{color:var(--idle);text-decoration:line-through;opacity:.6}
.docs{margin-top:26px;font-size:14px;color:var(--mute)}
.rank{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin-bottom:22px}
.rank h2{margin-bottom:6px}
</style>
</head>
<body>
<main>
<h1>Lego Morph · pre-make swarm</h1>
<p class="lede">Seven independent lineages test one idea: the material, not the feature list, decides what a builder can do. A builder's own report never counts as a pass; two critics who did not build the work give the verdicts.</p>
<div class="bar">
  <div><b>${landed} / ${LINEAGES.length}</b><span>lineages landed</span></div>
  <div><b>${esc(checker.status || 'being written')}</b><span>independent checker</span></div>
  <div><b>${esc(notes.deskCritic || 'not started')}</b><span>desk critic</span></div>
  <div><b>${esc(stamp)}</b><span>page generated</span></div>
</div>
${notes.ranking ? `<section class="rank"><h2>Ranking</h2>${mdToHtml(notes.ranking, 20)}</section>` : ''}
${checker.summary ? `<section class="rank"><h2>Checker and geometry oracle</h2>${mdToHtml(checker.summary, 12)}</section>` : ''}
<div class="grid">
${cards}
</div>
<p class="docs">Sources: <a href="SCION-LEGOMORPH.md">Scion instruction</a> · <a href="MATERIAL-CONTRACT.md">Material contract</a> · <a href="PROMPT-STE.md">Source prompt in Simplified Technical English</a> · <a href="reference/fovea-morph.html">Fovea Morph</a> · <a href="verify/README.md">Checker</a></p>
</main>
</body>
</html>
`;
fs.writeFileSync(P('swarm-round-1.html'), html);
console.log(`index.html written: ${landed}/${LINEAGES.length} landed, ${Object.keys(imgs).length} screenshots, ${(html.length / 1024).toFixed(0)} KB`);
