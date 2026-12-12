// Sorts the library into families by what the census measured, not by part name.
// A hold is "firm" when the rubbing skin is at least 0.6 of the yardstick (a plate on a plate, a pin in a pin hole).
// The first rule that is true gives the family:
//   pin     a pin holds firm in one of its four sides, or a pin is the only thing that holds firm
//   side    a plate holds firm on one of its four sides
//   both    a plate holds firm above it and it holds firm on a plate below
//   gives   a plate holds firm on it, and it holds firm on nothing
//   takes   it holds firm on a stud, and no plate holds firm on it
//   none    none of the three probes found a firm hold
// Usage: node build-families.mjs [id ...]   -> web/families.json   (marks are written for the ids given)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const REF = { S: 680, T: 680, P: 3328 }, FIRM = 0.6;
const DIRV = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export const FAMILIES = [
  ['both', 'holds above and below'],
  ['side', 'holds on a side'],
  ['pin', 'takes a pin'],
  ['takes', 'holds on a stud, gives none'],
  ['gives', 'gives a hold, takes none'],
  ['none', 'no firm hold found'],
];

function firm(rec, k, dirs) {
  let n = 0;
  for (const d of dirs) for (const s of rec[k]?.[d] ?? []) if (s[3] >= FIRM * REF[k]) n++;
  return n;
}
export function familyOf(rec) {
  if (rec.kind !== 'solid') return null;
  const all = [0, 1, 2, 3, 4, 5], lateral = [0, 1, 4, 5];
  const S = firm(rec, 'S', all), T = firm(rec, 'T', all), P = firm(rec, 'P', all);
  if (firm(rec, 'P', lateral) || (P && !S && !T)) return 'pin';
  if (firm(rec, 'S', lateral) || firm(rec, 'T', lateral)) return 'side';
  if (S && T) return 'both';
  if (T) return 'takes';
  if (S) return 'gives';
  return 'none';
}
// Where to draw each hold on the part: the face where the probe sits.
export function marksOf(rec) {
  const out = { S: [], T: [], P: [] };
  for (const k of ['S', 'T', 'P']) for (let d = 0; d < 6; d++) for (const s of rec[k]?.[d] ?? []) {
    const off = k === 'S' ? 8 : 0, m = DIRV[d];
    out[k].push([s[0] + off * m[0], s[1] + off * m[1], s[2] + off * m[2], s[3] >= FIRM * REF[k] ? 1 : 0, d]); // d: the way the probe came
  }
  return out;
}

export async function familiesAndMarks(ids) {
  const file = path.join(here, 'results/census.jsonl');
  const recs = new Map();
  if (fs.existsSync(file)) for (const line of fs.readFileSync(file, 'utf8').split('\n')) { if (!line) continue; const r = JSON.parse(line); recs.set(r.id, r); }
  const missing = ids.filter((id) => !recs.has(id));
  if (missing.length) {
    const { censusPart } = await import('./census.mjs');
    for (const id of missing) { try { recs.set(id, censusPart(id)); } catch { /* left out */ } }
  }
  const members = Object.fromEntries(FAMILIES.map(([k]) => [k, []]));
  for (const r of recs.values()) { const f = familyOf(r); if (f) members[f].push(r.id); }
  const marks = {}, family = {};
  for (const id of ids) { const r = recs.get(id); if (!r) continue; const f = familyOf(r); if (f) { family[id] = f; marks[id] = marksOf(r); } }
  return {
    measured: recs.size,
    families: FAMILIES.map(([key, name]) => ({ key, name, count: members[key].length })),
    family, marks,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await familiesAndMarks(process.argv.slice(2));
  fs.writeFileSync(path.join(here, 'web/families.json'), JSON.stringify(out));
  console.log(out.measured, 'parts measured', out.families.map((f) => `${f.key} ${f.count}`).join(' · '));
}
