// Clusters the raw poses from search.mjs. Poses of the same orientation within 1.5 LDU are one hold;
// the representative is the pose with the most touching skin.
// Usage: node summarize.mjs [results/holds-*.json ...]  -> results/summary.json and a table on stdout
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(path.join(here, 'results')).filter((f) => f.startsWith('holds-')).map((f) => path.join(here, 'results', f));

export function cluster(holds) {
  const groups = [];
  const byRot = new Map();
  for (const h of holds) (byRot.get(h.r) || byRot.set(h.r, []).get(h.r)).push(h);
  for (const list of byRot.values()) {
    const used = new Array(list.length).fill(false);
    for (let i = 0; i < list.length; i++) {
      if (used[i]) continue;
      const g = [list[i]]; used[i] = true;
      for (let a = 0; a < g.length; a++) for (let j = 0; j < list.length; j++) {
        if (used[j]) continue;
        if (Math.max(...[0, 1, 2].map((k) => Math.abs(g[a].t[k] - list[j].t[k]))) <= 1.5) { used[j] = true; g.push(list[j]); }
      }
      const best = g.reduce((p, q) => (q.free.length < p.free.length || (q.free.length === p.free.length && q.contact > p.contact) ? q : p));
      groups.push({ ...best, poses: g.length, span: [0, 1, 2].map((k) => Math.max(...g.map((x) => x.t[k])) - Math.min(...g.map((x) => x.t[k]))) });
    }
  }
  return groups;
}

const summary = [];
for (const f of files) {
  const S = JSON.parse(fs.readFileSync(f, 'utf8'));
  const C = cluster(S.holds);
  const press = C.filter((c) => c.free.length === 1), locked = C.filter((c) => c.free.length === 0), slide = C.filter((c) => c.free.length === 2);
  const rec = { a: S.a, aDesc: S.aDesc, b: S.b, bDesc: S.bDesc, drops: S.offsets, seconds: S.seconds, rawPoses: S.holds.length,
    held1: press.length, locked: locked.length, twoFree: slide.length,
    press: press.sort((p, q) => q.contact - p.contact).map((c) => ({ r: c.r, t: c.t, free: c.free, rubLDU2: c.contact / 4, via: c.approach, span: c.span })),
    lockedList: locked.map((c) => ({ r: c.r, t: c.t, rubLDU2: c.contact / 4, via: c.approach, span: c.span })),
    slides: slide.sort((p, q) => q.contact - p.contact).slice(0, 12).map((c) => ({ r: c.r, t: c.t, free: c.free, rubLDU2: c.contact / 4, via: c.approach, span: c.span })) };
  summary.push(rec);
  console.log(`\n${S.a} ${S.aDesc}  <-  ${S.b} ${S.bDesc}   (${S.offsets} drops, ${S.seconds} s, ${S.holds.length} raw poses)`);
  console.log(`  held, one way out: ${press.length}   locked, no way out: ${locked.length}   two ways free: ${slide.length}`);
  const tally = {};
  for (const c of press) { const k = `out ${c.free[0]}, came ${c.approach}`; (tally[k] ||= []).push(c); }
  for (const [k, v] of Object.entries(tally)) console.log(`    ${String(v.length).padStart(3)} x ${k.padEnd(20)} rub ${Math.min(...v.map((c) => c.contact / 4))}..${Math.max(...v.map((c) => c.contact / 4))} LDU2   e.g. rot ${v[0].r} t=[${v[0].t}]`);
  for (const c of locked.slice(0, 4)) console.log(`    locked: rot ${c.r} t=[${c.t}] rub ${c.contact / 4} span ${c.span}`);
}
fs.writeFileSync(path.join(here, 'results', 'summary.json'), JSON.stringify(summary, null, 1));
