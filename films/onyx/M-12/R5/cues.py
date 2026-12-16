#!/usr/bin/env python3
"""films/onyx/M-12/R5/cues.py — the clock. Reads seg.json (the voice's lines and loudness envelopes) and writes cues.json,
which scene.js (api.json) and sound.py both read, so picture and score hit the same words.

- pieces: each spoken line is split at the pauses actually in its envelope (runs of >= 4 frames below 0.06). If the number of
  pauses matches the number of sentences in PIECES, the sentence times are the voice's own; otherwise they fall back to length.
- words: a word's time is its character position inside its piece (start or end of the word), then moved to the nearest
  envelope onset (a frame where loudness rises through 0.25) within 0.12 s, if there is one.
Run: python3 films/onyx/M-12/R5/cues.py"""
import json
from pathlib import Path
HERE = Path(__file__).resolve().parent
seg = json.load(open(HERE / 'seg.json')); FPS = seg['fps']
PIECES = {
    16: ['THE FOREMAN sweeps his arm across the chaotic construction site.'],
    17: ['Language is not a calculus of logic, Bishop.', 'It is this city.',
         'It is a maze of old streets, new suburbs, chemical notations, and primitive cries.',
         'To understand it, you must not ask what a word is.', 'You must ask how it is used.',
         'The meaning of a word is its use in the language-game.',
         'And explanations come to an end not when we find the "essence",', 'but when we hit the bedrock of how we act'],
}
# name -> (line, piece, word, at end of word?)
WORDS = {
    'foreman': (16, 0, 'FOREMAN', False), 'sweeps': (16, 0, 'sweeps', False), 'arm': (16, 0, 'arm', False), 'across': (16, 0, 'across', False),
    'chaotic': (16, 0, 'chaotic', False), 'site': (16, 0, 'site', False),
    'language': (17, 0, 'Language', False), 'calculus': (17, 0, 'calculus', False), 'logic': (17, 0, 'logic', False), 'bishop': (17, 0, 'Bishop', False),
    'city': (17, 1, 'city', False),
    'maze': (17, 2, 'maze', False), 'old': (17, 2, 'old', False), 'suburbs': (17, 2, 'new', False), 'notations': (17, 2, 'chemical', False),
    'cries': (17, 2, 'primitive', False),
    'understand': (17, 3, 'understand', False), 'what': (17, 3, 'what', False), 'wordis': (17, 3, 'word', False),
    'how': (17, 4, 'how', False), 'used': (17, 4, 'used', False),
    'meaning': (17, 5, 'meaning', False), 'use': (17, 5, 'use', False), 'game': (17, 5, 'language-game', False),
    'explanations': (17, 6, 'explanations', False), 'end': (17, 6, 'end', False), 'essence': (17, 6, 'essence', False),
    'bedrock': (17, 7, 'bedrock', False), 'act': (17, 7, 'act', False),
}

def gaps(line):
    e = seg['env'][line['speaker']]; out, run = [], None
    for f in range(int(line['t0'] * FPS) + 1, int(line['t1'] * FPS) + 1):
        q = (e[f] if f < len(e) else 0) < .06
        if q and run is None: run = f
        if not q and run is not None:
            if f - run >= 4: out.append((run / FPS, f / FPS))
            run = None
    return out

def pieces():
    out = {}
    for l in seg['lines']:
        ps = PIECES.get(l['i'], [l['text']]); g = gaps(l)
        if len(g) == len(ps) - 1:
            out[l['i']] = [dict(text=p, t0=round(g[k - 1][1] if k else l['t0'], 3), t1=round(g[k][0] if k < len(g) else l['t1'], 3), timed='voice pauses') for k, p in enumerate(ps)]
        else:
            tot = sum(len(p) for p in ps); t = l['t0']; out[l['i']] = []
            for p in ps:
                d = (l['t1'] - l['t0']) * len(p) / tot; out[l['i']].append(dict(text=p, t0=round(t, 3), t1=round(t + d, 3), timed='length')); t += d
    return out

def onsets(speaker):
    e = seg['env'][speaker]; return [f / FPS for f in range(1, len(e)) if e[f - 1] < .25 <= e[f]]

P = pieces(); W = {}
for name, (li, k, word, end) in WORDS.items():
    p = P[li][k]; i = p['text'].find(word); c = i + (len(word) if end else 0)
    t = p['t0'] + (p['t1'] - p['t0']) * c / len(p['text'])
    spk = next(l['speaker'] for l in seg['lines'] if l['i'] == li)
    near = [o for o in onsets(spk) if abs(o - t) <= .12 and p['t0'] - .05 <= o <= p['t1']]
    W[name] = round(min(near, key=lambda o: abs(o - t)) if near else t, 3)
# EVENTS: the round's passage boundaries (opening, flows, pause, use, closure ...), all derived from the voice
F = P[17]; C = W
EV = dict(whip=C['sweeps'] - .22, p7=C['sweeps'] - .1, armUp0=C['sweeps'] + .02, armUp1=C['across'] + .05, travel1=C['language'] - .1,
          calc0=C['language'], crack=C['bishop'], dive0=F[0]['t1'] + .15, city=C['city'], board0=F[1]['t1'] + .2,
          pause0=F[2]['t1'] + .12, use0=F[3]['t1'] + .3, relay0=C['meaning'] - .12, shut0=C['explanations'], dusk0=C['end'], essence=C['essence'],
          bed0=F[6]['t1'] + .2, bedrock=C['bedrock'], ret0=C['act'] - .25)
EV = {k: round(v, 3) for k, v in EV.items()}
json.dump(dict(pieces={str(k): v for k, v in P.items()}, words=W, events=EV), open(HERE / 'cues.json', 'w'), indent=1)
print(EV)
for li, ps in P.items():
    for p in ps: print(f"{li} {p['t0']:6.2f}-{p['t1']:6.2f} [{p['timed']}] {p['text']}")
print(' '.join(f'{k}={v}' for k, v in W.items()))
