// Reads results/census.jsonl and writes results/census-summary.json plus a table on stdout.
// Scoring uses the names of stud primitives inside each file. The kernel never saw those names.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPart, clearCache } from './ldraw.mjs';
import { scoreStuds } from './census.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const R = fs.readFileSync(path.join(here, 'results/census.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const total = fs.readdirSync(path.resolve(here, '../../ldraw/parts')).filter((n) => n.endsWith('.dat')).length;
const sum = (a) => a.reduce((p, v) => p + v, 0);
// score again from the files, so the answer key can change without a new run
{ let k = 0; for (const r of R) if (r.kind === 'solid' && (sum(r.studs) > 0 || r.tilted)) { scoreStuds(r, loadPart(r.id).studPrims); if (++k % 400 === 0) clearCache(); } }
const kinds = {};
for (const r of R) kinds[r.kind] = (kinds[r.kind] || 0) + 1;
const solids = R.filter((r) => r.kind === 'solid');
const count = (r, k) => sum(r[k].map((s) => s.length));
const withS = solids.filter((r) => count(r, 'S')), withT = solids.filter((r) => count(r, 'T')), withP = solids.filter((r) => count(r, 'P'));
const any = solids.filter((r) => count(r, 'S') + count(r, 'T') + count(r, 'P'));
const none = solids.filter((r) => !(count(r, 'S') + count(r, 'T') + count(r, 'P')));

// stud score
const studded = solids.filter((r) => sum(r.studs) > 0);
const studs = sum(studded.map((r) => sum(r.studs))), matched = sum(studded.map((r) => sum(r.matched)));
const exact = studded.filter((r) => r.studs.every((n, e) => r.matched[e] === n && r.S[e ^ 1].length === n) && r.extraS === 0);
const allFound = studded.filter((r) => r.studs.every((n, e) => r.matched[e] === n));
const missedParts = studded.filter((r) => r.studs.some((n, e) => r.matched[e] < n));
const noneFound = studded.filter((r) => sum(r.matched) === 0);
const unlisted = solids.filter((r) => sum(r.studs) === 0 && !r.tilted && count(r, 'S') > 0);
const extraSites = sum(solids.map((r) => r.extraS || 0));
const brief = (r) => (r.S ? { id: r.id, desc: r.desc, studs: sum(r.studs), found: sum(r.matched), S: count(r, 'S'), T: count(r, 'T'), P: count(r, 'P') } : { id: r.id, desc: r.desc, size: r.size, studs: 0, found: 0, S: 0, T: 0, P: 0 });
const pick = (list, n) => list.slice().sort((p, q) => (p.id.length - q.id.length) || p.id.localeCompare(q.id)).slice(0, n).map(brief);
const ms = solids.map((r) => r.ms).sort((p, q) => p - q);

// How hard a hold grips is the touching skin (rule 2). The yardstick is the probe held by its own kind:
// plate on plate for S and T, pin in a Technic brick hole for P. A hold "grips" at 60 % of that or more.
const byId = new Map(R.map((r) => [r.id, r]));
const REF = { S: byId.get('3024')?.S[2][0]?.[3] ?? 680, T: byId.get('3024')?.T[3][0]?.[3] ?? 680, P: byId.get('3700')?.P[4][0]?.[3] ?? 3328 };
const GRIP = 0.6;
const grips = (r, k) => sum(r[k].map((s) => s.filter((c) => c[3] >= GRIP * REF[k]).length));
const EDGES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.5, 2, 99];
const hist = (list, k) => { const h = new Array(EDGES.length - 1).fill(0); for (const r of list) for (const s of r[k]) for (const c of s) { const x = c[3] / REF[k]; for (let i = 0; i < h.length; i++) if (x >= EDGES[i] && x < EDGES[i + 1]) { h[i]++; break; } } return h; };
const pureStud = studded.filter((r) => r.extraS === 0 && sum(r.matched) === sum(r.studs));
const noStudName = solids.filter((r) => sum(r.studs) === 0 && !r.tilted);
// behaviour kind of a part: how many places grip a plate from outside, take a stud, take a pin
const kindsOf = new Map();
const behaviour = {};
for (const r of solids) {
  const sig = [grips(r, 'S'), grips(r, 'T'), grips(r, 'P')];
  behaviour[r.id] = [...sig, count(r, 'S') - sig[0], count(r, 'T') - sig[1], count(r, 'P') - sig[2]];
  const key = sig.join(',');
  (kindsOf.get(key) || kindsOf.set(key, []).get(key)).push(r);
}
const kindList = [...kindsOf.entries()].sort((p, q) => q[1].length - p[1].length);
const plainFirst = (list) => list.slice().sort((p, q) => (/pattern|sticker|^[~=_]/i.test(p.desc) - /pattern|sticker|^[~=_]/i.test(q.desc)) || (p.id.length - q.id.length) || p.id.localeCompare(q.id, 'en', { numeric: true }));
let cum = 0; const cover = {};
kindList.forEach(([, v], i) => { cum += v.length; for (const f of [0.5, 0.8, 0.95]) if (!(f in cover) && cum >= f * solids.length) cover[f] = i + 1; });
const gripNone = solids.filter((r) => grips(r, 'S') + grips(r, 'T') + grips(r, 'P') === 0);

const S = {
  filesInLibrary: total, filesDone: R.length, kinds,
  solids: solids.length,
  sites: { S: sum(solids.map((r) => count(r, 'S'))), T: sum(solids.map((r) => count(r, 'T'))), P: sum(solids.map((r) => count(r, 'P'))) },
  partsWith: { S: withS.length, T: withT.length, P: withP.length, any: any.length, none: none.length },
  studScore: { partsWithStuds: studded.length, studs, found: matched, recall: +(matched / studs).toFixed(4), partsAllFound: allFound.length, partsExact: exact.length, partsMissedSome: missedParts.length, partsFoundNone: noneFound.length,
    tiltedStuds: sum(solids.map((r) => r.tilted || 0)), sitesWithNoStudName: extraSites, partsWithNoStudNameButSites: unlisted.length },
  examples: { gripUnlisted: plainFirst(noStudName.filter((r) => grips(r, 'S'))).slice(0, 60).map(brief), gripNone: plainFirst(gripNone).slice(0, 60).map(brief), missed: pick(missedParts.filter((r) => !/pattern/i.test(r.desc)), 40), foundNone: pick(noneFound, 30), unlisted: pick(unlisted, 60), none: pick(none.filter((r) => !/pattern|sticker/i.test(r.desc)), 40), tooBig: pick(R.filter((r) => r.kind === 'too-big'), 20) },
  reference: REF, gripFraction: GRIP, histogramEdges: EDGES,
  histogram: { studParts: { S: hist(pureStud, 'S') }, noStudNameParts: { S: hist(noStudName, 'S') }, all: { S: hist(solids, 'S'), T: hist(solids, 'T'), P: hist(solids, 'P') } },
  grip: { sites: { S: sum(solids.map((r) => grips(r, 'S'))), T: sum(solids.map((r) => grips(r, 'T'))), P: sum(solids.map((r) => grips(r, 'P'))) },
    partsWith: { S: solids.filter((r) => grips(r, 'S')).length, T: solids.filter((r) => grips(r, 'T')).length, P: solids.filter((r) => grips(r, 'P')).length, any: solids.length - gripNone.length, none: gripNone.length },
    gripWithNoStudName: sum(noStudName.map((r) => grips(r, 'S'))), partsGripWithNoStudName: noStudName.filter((r) => grips(r, 'S')).length },
  behaviourKinds: { distinct: kindList.length, kindsToCover: cover,
    top: kindList.slice(0, 40).map(([key, v]) => ({ on: +key.split(',')[0], into: +key.split(',')[1], pin: +key.split(',')[2], parts: v.length, examples: plainFirst(v).slice(0, 5).map((r) => [r.id, r.desc]) })) },
  seconds: { cpuTotal: Math.round(sum(ms) / 1000), median: ms[ms.length >> 1] / 1000, p95: ms[Math.floor(ms.length * 0.95)] / 1000, max: ms[ms.length - 1] / 1000 },
};
fs.writeFileSync(path.join(here, 'results/census-summary.json'), JSON.stringify(S, null, 1));
fs.writeFileSync(path.join(here, 'results/behaviour.json'), JSON.stringify(behaviour));
const { examples, ...head } = S;
console.log(JSON.stringify(head, null, 1));
for (const k of ['missed', 'foundNone', 'gripUnlisted', 'gripNone']) { console.log('\n' + k); for (const e of examples[k].slice(0, 25)) console.log(`  ${e.id.padEnd(12)} studs ${String(e.studs).padStart(3)} found ${String(e.found).padStart(3)}  S ${String(e.S).padStart(3)} T ${String(e.T).padStart(3)} P ${String(e.P).padStart(3)}  ${e.desc}`); }
