#!/usr/bin/env python3
"""Structural checks for M-36 R3 (SCION 104 section 5, automated part). They check internal consistency of the record,
not the truth of it: the roll is staged and no capture log exists. Writes check.json."""
import json, subprocess, re
from pathlib import Path
D = Path(__file__).resolve().parent; roll = json.load(open(D / 'assets/roll.json')); snd = json.load(open(D / 'sound.json'))
def secs(s): h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x)
res = []; ok = lambda name, cond, detail='': res.append({'check': name, 'pass': bool(cond), 'detail': detail})
caps = roll['supplied']; ws, we = secs(roll['window'][0]), secs(roll['window'][1])
ok('timestamps parse and match t', all(abs(secs(c['event_time']) - c['t']) < 1e-6 for c in caps))
ok('supplied frames in time order, ids unique', [c['t'] for c in caps] == sorted(c['t'] for c in caps) and len({c['id'] for c in caps}) == len(caps))
ok('every frame inside the window', all(ws <= c['t'] <= we for c in caps))
ok('every frame file exists', all((D / c['file']).exists() for c in caps))
ok('filter is a subset of the supplied roll (filtering adds no frames)', set(roll['filters']['deer']) <= {c['id'] for c in caps}, str(roll['filters']['deer']))
ok('selection ids are on the roll', all(v in {c['id'] for c in caps} for v in roll['selection'].values()))
bins = [sum(1 for c in caps if ws + k * 120 <= c['t'] < ws + (k + 1) * 120) for k in range(int((we - ws) // 120))]
shown = '1 1 ? 1 1 1 ? 1 5 1'.split()          # read off the final frame of round.mp4 (watched)
ok('bins recomputed from the supplied sample match the counts on screen', [str(b) if b else '?' for b in bins] == shown, f'recomputed {bins}, shown {shown}')
ok('bins sum to the supplied count', sum(bins) == len(caps))
src = (D / 'scene.js').read_text()
ok('completeness flag is false and the scene labels density from that flag', roll['capture_log']['complete'] is False and 'r.capture_log.complete' in src and 'SELECTED-SAMPLE DENSITY' in src)
ok('scene takes event times from roll.json (no hard-coded frame times in scene.js)', not re.search(r"'06:(1|2)\d:\d\d'", src.replace("'06:25:00'", '')))
r0, r1 = snd['replay'][0], snd['replay'][-1]
pred = [r0 + (c['t'] - caps[0]['t']) * (r1 - r0) / (caps[-1]['t'] - caps[0]['t']) for c in caps]
ok('replay clicks keep source intervals (linear in event time)', max(abs(a - b) for a, b in zip(pred, snd['replay'])) < 2e-3)
n = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', str(D / 'round.mp4')], capture_output=True, text=True).stdout.strip()
ok('round.mp4 has 482 frames', n == '482', n)
json.dump({'checks': res, 'all_pass': all(r['pass'] for r in res)}, open(D / 'check.json', 'w'), indent=1)
for r in res: print('PASS' if r['pass'] else 'FAIL', r['check'], r['detail'])
