// Writes two small modules that the field imports:
//   web/colours.mjs  the library's own colour table (LDConfig.ldr): code -> [hex, alpha]
//   web/island.mjs   the opening build, as LDraw text
// Usage: node build-world.mjs [path-to-build.ldr]     default: the island text already in web/island.ldr
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = fs.readFileSync(path.resolve(here, '../../ldraw/LDConfig.ldr'), 'latin1');
const table = {};
for (const line of cfg.split(/\r?\n/)) {
  const m = line.match(/^0 !COLOUR\s+(\S+)\s+CODE\s+(\d+)\s+VALUE\s+#([0-9A-Fa-f]{6})\s+EDGE\s+#[0-9A-Fa-f]{6}(?:\s+ALPHA\s+(\d+))?/);
  if (m) table[+m[2]] = [parseInt(m[3], 16), m[4] ? +(+m[4] / 255).toFixed(2) : 1];
}
fs.writeFileSync(path.join(here, 'web/colours.mjs'),
  `// The LDraw library's own colour table (ldraw/LDConfig.ldr): colour code -> [rgb, alpha]. Written by build-world.mjs.\nexport const COLOURS = ${JSON.stringify(table)};\n`);

const src = process.argv[2] ?? path.join(here, 'web/island.ldr');
const text = fs.readFileSync(src, 'utf8').replace(/\r/g, '');
if (process.argv[2]) fs.writeFileSync(path.join(here, 'web/island.ldr'), text);
fs.writeFileSync(path.join(here, 'web/island.mjs'),
  `// The opening build: Beacon Island, as LDraw text. It was made in the LegoMorph Beacon studio\n// (in-other-worlds/legomorph/beacon/Beacon-Island.ldr) and is read here unchanged. Written by build-world.mjs.\nexport const ISLAND = ${JSON.stringify(text)};\n`);
const ids = [...new Set(text.split('\n').filter((l) => l.startsWith('1 ')).map((l) => l.trim().split(/\s+/)[14].replace(/\.dat$/i, '').toLowerCase()))];
console.log(`colours: ${Object.keys(table).length} · island: ${text.split('\n').filter((l) => l.startsWith('1 ')).length} parts of ${ids.length} designs`);
