// Builds one self-contained HTML file of the bench: the page, the renderer, the kernel, and a pack of real
// LDraw part files (text, gzip). Nothing is fetched when it runs.
// Usage: node build-single.mjs <path-to-esbuild-module> [maxParts=400] [hostedDir]  -> legomorph-bench.html
// With hostedDir it also writes index.html + pack.json for a host that serves the page's own files.
// The pack holds the default pile plus plain, unpatterned parts of the basic families, lowest part numbers first.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseText } from './ldraw-core.mjs';
import { familiesAndMarks } from './build-families.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LDRAW = path.resolve(here, '../../ldraw');
const esbuild = await import(pathToFileURL(path.resolve(process.argv[2])).href);
const MAX = +(process.argv[3] || 400);

const bench = fs.readFileSync(path.join(here, 'web/bench.mjs'), 'utf8');
// the opening build's own designs travel in the pack, so the island opens whole
const islandIds = fs.readFileSync(path.join(here, 'web/island.ldr'), 'utf8').split(/\r?\n/).filter((l) => l.startsWith('1 ')).map((l) => l.trim().split(/\s+/)[14].replace(/\.dat$/i, '').toLowerCase());
// the designs of the worlds on the rim travel too, so that each world opens whole
const worldIds = JSON.parse(fs.readFileSync(path.join(here, 'web/worlds-ids.json'), 'utf8'));
const defaults = [...new Set([...islandIds, ...worldIds, ...bench.match(/DEFAULT_PARTS = '([^']+)'/)[1].split(','), ...bench.match(/TOOL_PARTS = '([^']+)'/)[1].split(',')])];
const library = JSON.parse(fs.readFileSync(path.join(here, 'web/library.json'), 'utf8'));
const FAMILY = /^(Brick|Plate|Tile|Slope|Technic|Hinge|Bar|Wedge|Cone|Cylinder|Panel|Arch|Bracket|Wheel|Tyre|Minifig|Door|Window|Fence|Antenna|Car|Wing|Dish|Round|Support|Container|Plant|Tap|Hose|Ladder)\b/;
const plain = library.filter(([id, d]) => /^\d{3,5}[a-z]?$/.test(id) && FAMILY.test(d) && !/pattern|sticker|baseplate|\(obsolete\)|needs work/i.test(d))
  .filter(([id]) => fs.statSync(path.join(LDRAW, 'parts', id + '.dat')).size < 24000)
  .sort((p, q) => parseInt(p[0]) - parseInt(q[0]));
// take an even spread over the part-number range, so the pack is not only the oldest parts
const want = Math.max(0, MAX - defaults.length), chosen = new Set(defaults);
for (let i = 0; i < want && plain.length; i++) chosen.add(plain[Math.floor(i * plain.length / want)][0]);

const prims = new Set(JSON.parse(fs.readFileSync(path.join(here, 'web/prims.json'), 'utf8')));
const files = {};
function take(name) {
  if (name in files) return;
  const f = path.join(LDRAW, prims.has(name) ? 'p' : 'parts', name);
  if (!fs.existsSync(f)) { files[name] = null; return; }
  const raw = fs.readFileSync(f, 'latin1').split(/\r?\n/);
  // keep the title line and the geometry lines (sub-file, edge, triangle, quad); drop comments and optional lines
  const text = [raw[0], ...raw.slice(1).filter((l) => /^\s*[1234]\s/.test(l)).map((l) => l.trim().replace(/\s+/g, ' '))].join('\n');
  files[name] = text;
  for (const ref of parseText(text).refs) take(ref.file);
}
for (const id of chosen) take(id + '.dat');
for (const k of Object.keys(files)) if (files[k] === null) delete files[k];
const desc = new Map(library);
const list = [...chosen].filter((id) => files[id + '.dat']).map((id) => [id, desc.get(id) || '']);
const packJson = JSON.stringify({ list, files });
// the families of the rim and the marks of each packed part, from the census
const fam = await familiesAndMarks(list.map(([id]) => id));
const famScript = `<script>globalThis.LEGOMORPH_FAMILIES = ${JSON.stringify(fam).replace(/</g, '\\u003c')};</script>`;
console.log(`families from ${fam.measured} measured parts: ${fam.families.map((f) => `${f.key} ${f.count}`).join(' · ')}`);
const packB64 = zlib.gzipSync(packJson, { level: 9 }).toString('base64');

const vendor = path.resolve(here, '../vendor/three');
const bundle = async (entry) => (await esbuild.build({
  entryPoints: [path.join(here, entry)], bundle: true, format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'none',
  plugins: [{ name: 'three', setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(vendor, 'three.module.min.js') }));
    b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: path.join(vendor, a.path.slice('three/'.length)) }));
  } }],
})).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const js = await bundle('web/bench.mjs'), unpack = await bundle('web/pack-inline.mjs');

const page = fs.readFileSync(path.join(here, 'index.html'), 'utf8').replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '');
const note = `${list.length} real LDraw part files (${Object.keys(files).length} files with their sub-files). three.js r180 (MIT), fflate (MIT) and the kernel follow.`;

// 1. one file: the pack travels inside the page
const html = page
  .replace('<title>Lego Morph · solid bench</title>', '<title>Lego Morph · the field (single file)</title>')
  .replace('<script type="module" src="./web/bench.mjs"></script>', () => `<script id="legomorph-pack" type="application/octet-stream">${packB64}</script>
<!-- ${note} -->
${famScript}
<script type="module">${unpack}</script>
<script type="module">${js}</script>`);
fs.writeFileSync(path.join(here, 'legomorph-bench.html'), html);
console.log(`legomorph-bench.html: ${(html.length / 1e6).toFixed(2)} MB, ${list.length} parts, ${Object.keys(files).length} files, pack ${(packJson.length / 1e6).toFixed(1)} MB raw -> ${(packB64.length / 1e6).toFixed(2)} MB`);

// 2. hosted page: index.html plus pack.json beside it (one record per line), for a host that serves the page's own files
const outDir = process.argv[4];
if (outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const lines = [JSON.stringify(['', list]), ...Object.entries(files).map((e) => JSON.stringify(e))];
  fs.writeFileSync(path.join(outDir, 'pack.json'), '[\n' + lines.join(',\n') + '\n]\n');
  const hosted = page
    .replace('<title>Lego Morph · solid bench</title>', `<title>Lego Morph bench</title>\n<meta name="claude:search" content="A building field with a pile of toy bricks and plates in the centre and the part library lying on the rim as small parts, drawn in 3D from real LDraw part files. The rim piles are families sorted by what each part was measured to do. Drag a part in from the rim and onto another part; it clicks into place wherever the shapes hold each other. A touched part shows marks at its measured holds. It is a brick-building sandbox with no menus.">`)
    .replace('<script type="module" src="./web/bench.mjs"></script>', () => `<!-- ${note} -->
${famScript}
<script>
globalThis.LEGOMORPH_PACK = fetch('./pack.json').then((r) => r.json()).then((rows) => ({ list: rows[0][1], files: new Map(rows.slice(1)) }));
</script>
<script type="module">${js}</script>`);
  fs.writeFileSync(path.join(outDir, 'index.html'), hosted);
  console.log(`${outDir}: index.html ${(hosted.length / 1e6).toFixed(2)} MB, pack.json ${(fs.statSync(path.join(outDir, 'pack.json')).size / 1e6).toFixed(2)} MB`);
}
