#!/usr/bin/env node
// Proves verify.mjs: it must pass good.html and catch every fault of bad.html.
//   python3 -m http.server 8710 --directory <repo root>   (in the background)
//   node legomorph/verify/fixture/run-fixtures.mjs [http://localhost:8710] [--out dir]
import fs from 'node:fs';
import path from 'node:path';
import { run } from '../verify.mjs';

const args = process.argv.slice(2);
const oi = args.indexOf('--out');
const outDir = oi >= 0 ? args.splice(oi, 2)[1] : null;
const origin = (args[0] || 'http://localhost:8710').replace(/\/$/, '');
const base = origin + '/legomorph/verify/fixture/';

// fault -> the rows that must FAIL. The first six are the faults the task names.
const CASES = [
  ['good.html', null, []],
  ['bad.html', '', []], // bad.html with no fault is the good kernel
  ['bad.html', 'overlap', ['I1', 'ADV-overlap']],
  ['bad.html', 'falsebond', ['I2']],
  ['bad.html', 'float', ['I3', 'ADV-midair']],
  ['bad.html', 'lose', ['I4']],
  ['bad.html', 'exportpose', ['I6a']],
  ['bad.html', 'noreason', ['I7']],
  ['bad.html', 'nobond', ['I2+']],
  ['bad.html', 'snap', ['ADV-offlattice']],
  ['bad.html', 'mirror', ['ADV-mirror', 'POSE']],
  ['bad.html', 'overlap,lie', ['I1', 'INV']],
];

let allOk = true;
const rows = [];
for (const [page, fault, mustFail] of CASES) {
  const url = base + page + (fault ? '?fault=' + fault : '');
  const report = await run(url);
  const failed = Object.entries(report.checks).filter(([, c]) => c.status === 'FAIL').map(([id]) => id);
  const missed = mustFail.filter((id) => !failed.includes(id));
  const ok = !report.crash && (mustFail.length ? missed.length === 0 : failed.length === 0);
  allOk = allOk && ok;
  rows.push({ page, fault: fault || '-', expectedFail: mustFail, failed, ok });
  console.log(`${ok ? 'ok  ' : 'BAD '} ${(page + (fault ? '?fault=' + fault : '')).padEnd(30)} expected FAIL: ${(mustFail.join(', ') || 'none').padEnd(22)} got FAIL: ${failed.join(', ') || 'none'}${report.crash ? '  CRASH ' + report.crash.split('\n')[0] : ''}`);
  for (const id of failed) console.log(`       ${id}: ${String(report.checks[id].detail).slice(0, 230)}`);
  if (outDir) fs.writeFileSync(path.join(outDir, 'fixture-' + page.replace('.html', '') + (fault ? '-' + fault.replace(',', '+') : '') + '.json'), JSON.stringify(report, null, 1));
}
console.log(allOk ? '\nFIXTURES: verify.mjs passes the good page and catches every fault.' : '\nFIXTURES: verify.mjs is NOT proven; see the BAD rows.');
process.exit(allOk ? 0 : 1);
