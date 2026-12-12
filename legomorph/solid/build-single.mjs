// Builds one self-contained HTML file of the bench: the page, the renderer, the kernel, and a pack of real
// LDraw part files (text, gzip). Nothing is fetched when it runs.
// Usage: node build-single.mjs <path-to-esbuild-module> [maxParts=400]  -> legomorph-bench.html
// The pack holds the default pile plus plain, unpatterned parts of the basic families, lowest part numbers first.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseText } from './ldraw-core.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const LDRAW = path.resolve(here, '../../ldraw');
const esbuild = await import(pathToFileURL(path.resolve(process.argv[2])).href);
const MAX = +(process.argv[3] || 400);

const bench = fs.readFileSync(path.join(here, 'web/bench.mjs'), 'utf8');
const defaults = [...new Set(bench.match(/DEFAULT_PARTS = '([^']+)'/)[1].split(','))];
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
const packB64 = zlib.gzipSync(packJson, { level: 9 }).toString('base64');

const vendor = path.resolve(here, '../vendor/three');
const out = await esbuild.build({
  entryPoints: [path.join(here, 'web/bench.mjs')], bundle: true, format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'none',
  plugins: [{ name: 'three', setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: path.join(vendor, 'three.module.min.js') }));
    b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: path.join(vendor, a.path.slice('three/'.length)) }));
  } }],
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const page = fs.readFileSync(path.join(here, 'index.html'), 'utf8');
const html = page
  .replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, '')
  .replace('<title>Lego Morph · solid bench</title>', '<title>Lego Morph · solid bench (single file)</title>')
  .replace('<script type="module" src="./web/bench.mjs"></script>', () => `<script id="legomorph-pack" type="application/octet-stream">${packB64}</script>
<script>
// ${list.length} real LDraw part files (${Object.keys(files).length} files with their sub-files), gzip. three.js r180 (MIT) and the kernel follow.
globalThis.LEGOMORPH_PACK = (async () => {
  const bin = Uint8Array.from(atob(document.getElementById('legomorph-pack').textContent), (c) => c.charCodeAt(0));
  const text = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  const pack = JSON.parse(text);
  return { list: pack.list, files: new Map(Object.entries(pack.files)) };
})();
</script>
<script type="module">${js}</script>`);
fs.writeFileSync(path.join(here, 'legomorph-bench.html'), html);
console.log(`legomorph-bench.html: ${(html.length / 1e6).toFixed(2)} MB, ${list.length} parts, ${Object.keys(files).length} files, pack ${(packJson.length / 1e6).toFixed(1)} MB raw -> ${(packB64.length / 1e6).toFixed(2)} MB`);
