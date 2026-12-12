// Cross-check: the census against the port table that the Nabugo builder uses (nabugo-ports.json, made by
// build-nabugo-ports.js from the names of the stud primitives in each part file). The census was told nothing about
// studs; this asks how often it finds a hold where that table lists a stud, and what it finds that the table does not list.
// Writes results/compare-ports.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { familyOf } from './build-families.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const NAB = JSON.parse(fs.readFileSync(path.join(root, 'nabugo-ports.json'), 'utf8')).map;
const DIRV = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const REF = 680, FIRM = 0.6;
const out = { nabugoParts: Object.keys(NAB).length, censusParts: 0, both: 0, studs: 0, studsFound: 0, studsFirm: 0, partsAllFound: 0, partsWithStuds: 0,
  notInTable: 0, notInTableWithHold: 0, inTableNoStud: 0, inTableNoStudButHold: 0, examples: [] };
for (const line of fs.readFileSync(path.join(here, 'results/census.jsonl'), 'utf8').split('\n')) {
  if (!line) continue; const r = JSON.parse(line); if (r.kind !== 'solid') continue;
  out.censusParts++;
  const fam = familyOf(r), anyFirm = fam !== 'none', firmS = r.S.reduce((n, l) => n + l.filter((s) => s[3] >= FIRM * REF).length, 0);
  const ports = NAB[r.id];
  if (!ports) { out.notInTable++; if (anyFirm) out.notInTableWithHold++; continue; }
  out.both++;
  const studs = ports.filter((p) => p[0] === 0);
  if (!studs.length) { out.inTableNoStud++; if (firmS) { out.inTableNoStudButHold++; if (out.examples.length < 12) out.examples.push([r.id, r.desc, firmS]); } continue; }
  out.partsWithStuds++;
  let found = 0;
  const used = r.S.map(() => new Set());
  for (const [, x, y, z, axis] of studs) {
    // a stud that points along e is met by the hollow-side probe that travels along -e
    const e = axis, d = e ^ 1, a = e >> 1, u = a === 0 ? 1 : 0, v = a === 2 ? 1 : 2, p = [x, y, z], sites = r.S[d];
    const hit = sites.findIndex((c, i) => !used[d].has(i) && Math.abs(c[u] - p[u]) <= 2 && Math.abs(c[v] - p[v]) <= 2 && Math.abs(c[a] - p[a]) <= 12);
    out.studs++;
    if (hit >= 0) { used[d].add(hit); found++; out.studsFound++; if (sites[hit][3] >= FIRM * REF) out.studsFirm++; }
  }
  if (found === studs.length) out.partsAllFound++;
}
fs.writeFileSync(path.join(here, 'results/compare-ports.json'), JSON.stringify(out, null, 1));
console.log(out);
