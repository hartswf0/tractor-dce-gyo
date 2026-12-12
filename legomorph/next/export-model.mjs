// Writes solid/web/next.mjs: the count tables of the next-piece predictor, small enough to travel in the field.
// The tables are made from every real set and the house's own worlds. Run: node legomorph/next/export-model.mjs [corpusDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seqs, names, tables, V } from './baseline.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const train = seqs.filter((s) => s.group === 'real' || s.group === 'world'), Tb = tables(train);
const top = (map, n) => [...(map ?? [])].sort((a, b) => b[1] - a[1]).slice(0, n);
const co = {}, bi = {};
for (let j = 0; j < V; j++) {
  const row = Tb.co.get(j); if (row) { let tot = 0; for (const c of row.values()) tot += c; co[j] = top(row, 18).flatMap(([k, c]) => [k, Math.round(1e4 * c / tot)]); }
  const b = Tb.bi.get(j); if (b) { let tot = 0; for (const c of b.values()) tot += c; bi[j] = [tot, ...top(b, 8).flatMap(([k, c]) => [k, c])]; }
}
// A name that the library marks with "~" is not a part by itself (one link of a hose, one half of a hinge). It is
// counted, for it is in the builds, but the field does not offer it.
const first = (nm) => { try { return fs.readFileSync(path.join(here, '../../ldraw/parts', nm + '.dat'), 'utf8').split(/\r?\n/, 1)[0]; } catch { return ''; } };
const notAlone = names.map((nm, i) => (/^0\s+~(?!Moved to)/.test(first(nm)) ? i : -1)).filter((i) => i >= 0);
const out = { names, notAlone, uni: Array.from(Tb.uni), co, bi, sets: train.filter((s) => s.group === 'real').length, worlds: train.filter((s) => s.group === 'world').length, placements: train.reduce((a, s) => a + s.parts.length, 0) };
const js = `// The count tables of the next-piece predictor: which mould real sets put next, by what is there. Written by next/export-model.mjs.\nexport const NEXT = ${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(here, '../solid/web/next.mjs'), js);
console.log(`next.mjs: ${(js.length / 1024).toFixed(0)} KB · ${out.sets} sets and ${out.worlds} worlds · ${out.placements} placements · ${V} moulds`);
