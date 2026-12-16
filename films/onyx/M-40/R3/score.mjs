// node films/onyx/M-40/R3/score.mjs — writes score.json, the audio-event score of R3, from seg.json and loops.js (the same code the scene draws from)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { score } from './loops.js';
const dir = path.dirname(fileURLToPath(import.meta.url)); const seg = JSON.parse(fs.readFileSync(path.join(dir, 'seg.json'), 'utf8'));
const s = score(seg); fs.writeFileSync(path.join(dir, 'score.json'), JSON.stringify({ film: 'M-40', seg: 'R3', note: 'times in seconds of the voice track; loops are drawn, not heard: the only sound is the synthetic (Kokoro-82M) voice', ...s }, null, 1));
console.log(JSON.stringify(s.T)); console.log(s.events.filter(e => e.kind !== 'onset').map(e => `${e.t.toFixed(2)} ${e.kind} ${e.loop || e.who || e.speaker || ''} ${e.t1 ? '→' + e.t1.toFixed(2) : ''}`).join('\n'));
console.log('onsets', s.events.filter(e => e.kind === 'onset').reduce((a, e) => (a[e.loop] = (a[e.loop] || []).concat(e.t.toFixed(2)), a), {}));
