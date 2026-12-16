#!/usr/bin/env python3
"""films/onyx/M-12/R1/build_timeline.py — resolve gag.json's word anchors to seconds; write timeline.json.

The voice is the clock. Phrase edges are measured from the Bishop's loudness envelope in seg.json (silences of 3+ frames
inside a line); word onsets inside a phrase are estimated by syllable count (no forced aligner is available here), and a
word's hit is its stressed syllable. If the measured pauses do not match the phrase list (a re-voiced script), the phrase
edges fall back to proportional timing over the line, so nothing breaks — it only gets less exact."""
import json, re
from pathlib import Path
SEG = Path(__file__).resolve().parent
seg = json.load(open(SEG / 'seg.json')); gag = json.load(open(SEG / 'gag.json')); fps = seg['fps']
env = seg['env']['THE BISHOP']
# phrase breaks inside each line, by the words that end a spoken phrase (the punctuation the voice actually pauses on)
BREAKS = {3: ['language.', 'point,', 'sound:', 'Slab.', 'object.', 'thing.', 'names.', 'learns?', 'object,', 'rejection,', 'this,']}
STRESS = {'desire': 1, 'rejection,': 1, 'reality': 1, 'association': 3, 'observe.': 1, 'between': 1, 'instantly': 0}

def syl(w):
    w = re.sub(r'[^a-z]', '', w.lower()); n = len(re.findall(r'[aeiouy]+', w))
    if w.endswith('e') and n > 1 and not w.endswith('le'): n -= 1
    return max(1, n)

def silences(a, b, minf=3):
    out, cur = [], None
    for i in range(int(a * fps), min(len(env), int(b * fps) + 1)):
        s = env[i] < 0.05
        if s and cur is None: cur = i
        if not s and cur is not None:
            if i - cur >= minf: out.append((cur / fps, i / fps))
            cur = None
    return out

phrases = []
for L in seg['lines']:
    words = L['text'].split(); brk = BREAKS.get(L['i'], [])
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if brk and w == brk[0]: groups.append(cur); cur = []; brk = brk[1:]
    if cur: groups.append(cur)
    sil = [s for s in silences(L['t0'], L['t1']) if s[0] > L['t0'] + 0.1 and s[1] < L['t1'] - 0.1]
    if len(sil) == len(groups) - 1:
        edges = [L['t0']] + [x for s in sil for x in s] + [L['t1']]
        spans = [(edges[2 * k], edges[2 * k + 1]) for k in range(len(groups))]; measured = True
    else:
        tot = sum(sum(syl(w) for w in g) + 1 for g in groups); t = L['t0']; spans = []; measured = False
        for g in groups:
            d = (L['t1'] - L['t0']) * (sum(syl(w) for w in g) + 1) / tot; spans.append((t, t + d)); t += d
    # first voiced frame of the line (the line's t0 in seg.json can lead the sound a little)
    for k, (g, (a, b)) in enumerate(zip(groups, spans)):
        if k == 0:
            i = int(a * fps)
            while i < len(env) and env[i] < 0.05: i += 1
            a = max(a, i / fps - 0.02)
        n = sum(syl(w) for w in g); t = a; ws = []
        for w in g:
            d = (b - a) * syl(w) / n; s = STRESS.get(w.lower(), 0)
            ws.append(dict(w=w, t0=round(t, 3), t1=round(t + d, 3), hit=round(t + d * s / syl(w) + min(0.06, d * 0.25), 3))); t += d
        phrases.append(dict(line=L['i'], text=' '.join(g), t0=round(a, 3), t1=round(b, 3), measured=measured, words=ws))

def at(anchor, key='hit'):
    p = phrases[anchor['p']]
    for w in p['words']:
        if w['w'] == anchor['w']: return w[key]
    raise SystemExit(f"anchor not found: {anchor} in '{p['text']}'")

beats = []
for b in gag['beats']:
    r = {k: v for k, v in b.items() if k not in ('at', 'from', 'to')}
    if 'at' in b: r['t'] = at(b['at'])
    if 'from' in b: r['t0'] = at(b['from'], 't0'); r['t1'] = at(b['to'], 't1')
    beats.append(r)
out = dict(fps=fps, duration=seg['duration'], pivot=gag['pivot'], mouth=gag['mouth'], targets=gag['targets'], phrases=phrases, beats=beats)
json.dump(out, open(SEG / 'timeline.json', 'w'), indent=1)
for p in phrases: print(f"{p['t0']:6.2f}-{p['t1']:6.2f} {'M' if p['measured'] else 'P'}  {p['text']}")
for b in beats: print(f"  {b.get('t', b.get('t0')):6.2f}  {b['op']:8s} {b.get('target', '')}")
