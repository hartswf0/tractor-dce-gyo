// films/onyx/M-17/R1/events.mjs — dumps the grammar's sound events (rule firings and disc tooth crossings) as JSON for sfx.py.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { build, TOKENS } from './grammar.js';
const here = path.dirname(fileURLToPath(import.meta.url)), seg = JSON.parse(fs.readFileSync(path.join(here, 'seg.json'))), G = build(seg), C = G.C;
const teeth = { F: [], A: [] }, step = 2 * Math.PI / 36;
for (const s of ['F', 'A']) { let prev = Math.floor(G.theta(s, 0) / step); for (let i = 1; i < seg.duration * 1000; i++) { const t = i / 1000, k = Math.floor(G.theta(s, t) / step); if (k !== prev) teeth[s].push(+t.toFixed(4)); prev = k; } }
const ev = { C, teeth, rules: G.R.map(r => ({ op: r.op, node: r.node || null, t0: r.t0 ?? r.t, t: r.t, t1: r.t1 ?? null })), locks: G.lock, duration: seg.duration };
process.stdout.write(JSON.stringify(ev));
