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
import zlib from 'node:zlib';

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

// The census records: the raw file while a run is going, or the packed copy that is kept in the repository.
function censusLines() {
  const raw = path.join(here, 'results/census.jsonl'), packed = raw + '.gz';
  if (fs.existsSync(raw)) return fs.readFileSync(raw, 'utf8').split('\n');
  if (fs.existsSync(packed)) return zlib.gunzipSync(fs.readFileSync(packed)).toString('utf8').split('\n');
  return [];
}
export async function familiesAndMarks(ids) {
  const recs = new Map();
  for (const line of censusLines()) { if (!line) continue; const r = JSON.parse(line); recs.set(r.id, r); }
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

// For the field served from the repository: the family of every measured part, and the marks of every part.
//   node build-families.mjs --all [id ...]   -> web/families.json (all families; marks for the ids given) and web/marks/*.json (all marks)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), all = args[0] === '--all'; if (all) args.shift();
  const out = await familiesAndMarks(args);
  if (all) {
    const marks = {}; out.family = {};
    for (const line of censusLines()) {
      if (!line) continue; const r = JSON.parse(line), f = familyOf(r); if (!f) continue;
      out.family[r.id] = f;
      const m = marksOf(r); for (const k of ['S', 'T', 'P']) m[k] = m[k].map((v) => v.map((x) => +x.toFixed(1)));
      marks[r.id] = m;
    }
    for (const id of Object.keys(out.marks)) out.marks[id] = marks[id] ?? out.marks[id];
    // the marks are kept in one file for each first two characters of the part number; the field reads a file when a part of it is first touched
    const dir = path.join(here, 'web/marks'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const shards = new Map();
    for (const [id, m] of Object.entries(marks)) { const k = id.slice(0, 2); if (!shards.has(k)) shards.set(k, {}); shards.get(k)[id] = m; }
    let bytes = 0; for (const [k, v] of shards) { const t = JSON.stringify(v); bytes += t.length; fs.writeFileSync(path.join(dir, k + '.json'), t); }
    console.log('all:', Object.keys(out.family).length, 'parts in families; marks in', shards.size, 'files,', (bytes / 1e6).toFixed(2), 'MB');
  }
  fs.writeFileSync(path.join(here, 'web/families.json'), JSON.stringify(out));
  console.log(out.measured, 'parts measured', out.families.map((f) => `${f.key} ${f.count}`).join(' · '), '· families.json', (fs.statSync(path.join(here, 'web/families.json')).size / 1e6).toFixed(2), 'MB');
}
