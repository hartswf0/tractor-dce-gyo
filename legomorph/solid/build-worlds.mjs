// Writes web/worlds.mjs: the worlds that lie on the rim of the field as things. Each world is LDraw text (one line
// per part, submodels opened), and a small model of it made of one box per part, which is what is drawn on the rim.
// Usage: node build-worlds.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { flatten } from '../next/corpus.mjs';
import { loadPart } from './ldraw.mjs';
import { COLOURS } from './web/colours.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');
// key, name, file, where it is from
const LIST = JSON.parse(fs.readFileSync(path.join(here, 'worlds.json'), 'utf8'));
const box = new Map();
function bbox(id) {
  if (!box.has(id)) { let b = null; try { const p = loadPart(id); if (p?.tris?.length) b = [p.lo, p.hi]; } catch { /* not a part that can be read */ } box.set(id, b); }
  return box.get(id);
}
const out = [];
for (const w of LIST) {
  let text = fs.readFileSync(path.resolve(ROOT, '..', w.file), 'utf8');
  // A card of the Odyssey stands its figure on a plate. For the cast, the line that puts the plate is left out: the figure stands in the world, not on a card.
  if (w.drop) text = text.split(/\r?\n/).filter((l) => !(l.startsWith('1 ') && l.trim().endsWith(' - ' + w.drop + '.ldr'))).join('\n');
  const fl = flatten(text), lines = [], boxes = [], ids = new Set();
  for (const p of fl.parts) {
    lines.push(`1 ${p.c} ${p.t.join(' ')} ${p.m.join(' ')} ${p.id}.dat`); ids.add(p.id);
    const b = bbox(p.id); if (!b) continue;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let c = 0; c < 8; c++) { const v = [c & 1 ? b[1][0] : b[0][0], c & 2 ? b[1][1] : b[0][1], c & 4 ? b[1][2] : b[0][2]]; for (let a = 0; a < 3; a++) { const x = p.m[3 * a] * v[0] + p.m[3 * a + 1] * v[1] + p.m[3 * a + 2] * v[2] + p.t[a]; if (x < lo[a]) lo[a] = x; if (x > hi[a]) hi[a] = x; } }
    boxes.push(...lo.map(Math.round), ...hi.map(Math.round), COLOURS[p.c]?.[0] ?? 0x9ba19d);
  }
  out.push({ key: w.key, name: w.name, from: w.from, ...(w.cast ? { cast: w.cast } : {}), parts: fl.parts.length, designs: ids.size, text: lines.join('\n') + '\n', boxes });
  console.log(`${w.key}: ${fl.parts.length} parts of ${ids.size} designs, ${fl.steps} steps, ${fl.parts.filter((p) => p.r < 0).length} turned off the square`);
}
fs.writeFileSync(path.join(here, 'web/worlds.mjs'), `// The worlds on the rim: LDraw text and a small model of boxes for each. Written by build-worlds.mjs from worlds.json.\nexport const WORLDS = ${JSON.stringify(out)};\n`);
fs.writeFileSync(path.join(here, 'web/worlds-ids.json'), JSON.stringify([...new Set(out.flatMap((w) => w.text.split('\n').filter(Boolean).map((l) => l.split(' ')[14].replace(/\.dat$/, ''))))]));
