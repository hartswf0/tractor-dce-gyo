// cues.mjs — the sound column of the exposure sheet: every contact the rigs make plus the props' events. Writes cues.json for sfx.py.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import * as R from './rig.js';
const here = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(path.join(here, 'seg.json'))); const X = R.xsheet(seg.lines), c = X.cue;
const ev = R.contactEvents(X, seg.fps, seg.frames).map(e => ({ t: +e.t.toFixed(3), kind: e.kind, size: e.size, pan: +((e.x / 640) - 1).toFixed(2) }));
const add = (t, kind, size = 1, x = 640) => ev.push({ t: +t.toFixed(3), kind, size, pan: +((x / 640) - 1).toFixed(2) });
add(0.02, 'bell', 1, 640);
for (const [k, x] of [['matter', 140], ['energy', 290], ['infra', 440], ['information', 900], ['voice1', 1040], ['superstructure', 1180]]) add(c[k], 'clack', 0.8, x);
add(X.T(8.72), 'grind', 1, 600); add(X.T(11.3), 'rustle', 0.7, 712); add(X.T(14.12), 'swish', 1, 712); add(X.T(14.4), 'grab', 0.7, 690);
add(X.T(23.0), 'blink', 0.6, 1100); add(X.T(23.72), 'scrape', 0.6, 1040);
for (let i = 0; i < 3; i++) add(c.voice + 0.08 + i * 0.16, 'breath', 0.7 - i * 0.15, 900 - i * 120);
ev.sort((a, b) => a.t - b.t); fs.writeFileSync(path.join(here, 'cues.json'), JSON.stringify({ note: 'sound cues derived from rig.js contacts and the exposure sheet; seconds on this voicing', cues: ev }, null, 1));
console.log(ev.length, 'cues');
