#!/usr/bin/env python3
"""films/onyx/M-29/R3/build_timeline.py — the round's working state as data (SCION 69 native objects).

Reads seg.json (spoken lines + loudness envelopes) and writes timeline.json, which scene.js draws from and
build_sound.py scores from. Nothing here is typed as a clock time except offsets *inside* a measured span:
  cues      word times: line t0/t1 from seg.json; inside the Ragpicker's long line the sentence groups are found as
            pauses in his loudness envelope, and a word inside a group is placed by character position (an estimate).
  sources   every recording or page the round shows: id, title, year, place, genre, interval, what it actually is.
  shots     the Chronicler's chain: source, function (cue/action/reaction/aftermath), motion direction, phase.
  edges     every apparent causal edge between shots, with its status (observed / fictional / editorial).
  intervals interruption cards and empty intervals.
  score     the music/image counterpoint score: what the newly composed sound does against what the picture does.
Run:  python3 films/onyx/M-29/R3/build_timeline.py"""
import json, re
from pathlib import Path
SEG = Path(__file__).resolve().parent
seg = json.load(open(SEG / 'seg.json')); fps = seg['fps']
L = {l['i']: l for l in seg['lines']}
nar, c1, c2, rag = L[10], L[11], L[12], L[14]

def voiced_groups(line, thr=0.06, minrun=4):
    """Split a line into voiced spans at pauses of the speaker's envelope (>= minrun frames under thr)."""
    e = seg['env'][line['speaker']]; a, b = int(line['t0'] * fps), int(line['t1'] * fps) + 1
    spans, start, run = [], None, 0
    for i in range(a, min(b, len(e))):
        if e[i] < thr:
            run += 1
            if start is not None and run == minrun: spans.append([start / fps, (i - minrun + 1) / fps]); start = None
        else:
            if start is None: start = i
            run = 0
    if start is not None: spans.append([start / fps, min(b, len(e)) / fps])
    return [[round(x, 3), round(y, 3)] for x, y in spans]

def word_time(text, span, phrase, end=False):
    """Estimated time of `phrase` inside `text` spoken over `span`, by character position."""
    k = text.lower().index(phrase.lower()) + (len(phrase) if end else 0)
    w = lambda s: len(s) + 7 * len(re.findall(r'[.!?]\s', s)) + 3 * len(re.findall(r'[,:;]\s', s))   # a sentence stop costs ~7 characters of time, a comma ~3
    return round(span[0] + (span[1] - span[0]) * w(text[:k]) / w(text + ' '), 3)

sentences = re.split(r'(?<=[.!?])\s+', rag['text'])
groups = voiced_groups(rag)
# the envelope gives 6 voiced groups; sentences are assigned to them in order (checked by hand against the envelope plot)
plan = [[0, 1, 2], [3], [4], [5, 6], [7], [8]]
assert len(groups) == len(plan), (groups, 'expected 6 voiced groups in the Ragpicker line')
G = [{'text': ' '.join(sentences[j] for j in p), 'span': groups[k]} for k, p in enumerate(plan)]
def rw(g, phrase, end=False): return word_time(G[g]['text'], G[g]['span'], phrase, end)
ng = voiced_groups(nar, thr=0.06, minrun=4)
nar_span = [ng[0][0], ng[-1][1]]

cues = {
  'n_start': nar['t0'], 'n_points': word_time(nar['text'], nar_span, 'points'), 'n_painting': word_time(nar['text'], nar_span, 'painting'),
  'n_klee': word_time(nar['text'], nar_span, "Paul Klee's"), 'n_angelus': word_time(nar['text'], nar_span, 'Angelus'), 'n_end': nar['t1'],
  'c_lovely': c1['t0'], 'c_lovely_end': c1['t1'], 'c_angel': c2['t0'], 'c_flying': word_time(c2['text'], [c2['t0'], c2['t1']], 'flying'),
  'c_future': word_time(c2['text'], [c2['t0'], c2['t1']], 'future'), 'c_end': c2['t1'],
  'r_no': G[0]['span'][0], 'r_look': rw(0, 'Look'), 'r_staring': rw(0, 'staring'), 'r_backward': rw(0, 'backward'),
  'r_where': G[1]['span'][0], 'r_chain': rw(1, 'chain of events'), 'r_sees': rw(1, 'he sees'), 'r_catastrophe': rw(1, 'catastrophe'),
  'r_piling': rw(1, 'piling'), 'r_upon': rw(1, 'upon wreckage'), 'r_hurls': rw(1, 'hurls'), 'r_feet': rw(1, 'feet'), 'r_g1_end': G[1]['span'][1],
  'r_wants': G[2]['span'][0], 'r_awaken': rw(2, 'awaken'), 'r_whole': rw(2, 'make whole'), 'r_smashed': rw(2, 'smashed'), 'r_g2_end': G[2]['span'][1],
  'r_storm': G[3]['span'][0], 'r_paradise': rw(3, 'Paradise'), 'r_caught': rw(3, 'It has caught'), 'r_violence': rw(3, 'violence'),
  'r_close': rw(3, 'close them'), 'r_g3_end': G[3]['span'][1],
  'r_propels': G[4]['span'][0], 'r_future': rw(4, 'into the future'), 'r_back': rw(4, 'his back'), 'r_pile': rw(4, 'while the pile'),
  'r_grows': rw(4, 'grows'), 'r_sky': rw(4, 'sky-high'), 'r_g4_end': G[4]['span'][1],
  'r_this': G[5]['span'][0], 'r_progress': rw(5, 'progress'), 'r_end': rag['t1'], 'end': seg['duration'],
}

sources = {
  'klee_p2': {'kind': 'drawing', 'title': "page 2 of this film: the Klee painting on the Chronicler's wall", 'year': '2026', 'place': 'this project',
              'genre': 'comic page (drawn pastiche of Klee, not the 1920 work)', 'interval': 'crop x1495-2150 y25-760 of 2.png', 'is': 'a drawing of a painting'},
  'p4': {'kind': 'drawing', 'title': 'page 4 of this film: ANGELUS NOVUS: THE STORM OF PROGRESS', 'year': '2026', 'place': 'this project',
         'genre': 'comic page', 'interval': 'angel cut (SAM 2) + painted-out plate', 'is': 'a drawing'},
  'cart': {'kind': 'found', 'id': 'cf0e0223-fae7-529f-b99d-a34621c75ae6', 'title': 'Wheels of Progress', 'year': '1927', 'place': 'USA (road film)',
           'genre': 'sponsored road-building film', 'interval': 'lab shot 231.80-244.81 s; used 1.5-6.5 s of it', 'is': 'a horse cart on a dirt road'},
  'wheelcard': {'kind': 'found', 'id': 'cf0e0223-fae7-529f-b99d-a34621c75ae6', 'title': 'Wheels of Progress', 'year': '1927', 'place': 'USA (road film)',
                'genre': 'intertitle', 'interval': 'lab shot 231.80-244.81 s; used 8.0-11.0 s of it', 'is': "an intertitle: 'The wheel of progress ever turning.'"},
  'sf_walk': {'kind': 'found', 'id': 'dcc3c5bd-f293-5876-b3c4-182177f74698', 'title': 'San Francisco Earthquake Aftermath, Part 6', 'year': '1906',
              'place': 'San Francisco', 'genre': 'actuality', 'interval': 'lab shot 0-20.55 s; used 0.6-13.6 s', 'is': 'men walking a street of earthquake ruins'},
  'sf_rubble': {'kind': 'found', 'id': 'f125ae2e-fed3-553e-99c0-aed6528847d3', 'title': 'San Francisco Earthquake Aftermath, Part 1', 'year': '1906',
                'place': 'San Francisco', 'genre': 'actuality', 'interval': 'lab shot 569.04-595.90 s; used 4.0-11.0 s', 'is': 'a field of rubble after the 1906 earthquake and fire'},
  'mse_rubble': {'kind': 'found', 'id': '3e715a85-7f0d-5329-8ec7-7779de3b270a', 'title': 'Men, Steel and Earthquakes', 'year': '1960',
                 'place': 'not stated in the record', 'genre': 'engineering film', 'interval': 'lab shot 1067.13-1079.51 s; used 0-7.5 s', 'is': 'broken concrete and steel being examined'},
  'tor_house': {'kind': 'found', 'id': '59683b41-7cd0-506b-b86b-3b683c1c3f80', 'title': 'Tornado', 'year': 'n.d.', 'place': 'USA',
                'genre': 'weather-education film', 'interval': 'lab shot 123.72-145.85 s; used 0-2.4 s', 'is': 'a still photograph of a wrecked house'},
  'tacoma': {'kind': 'found', 'id': '28001536-1cfa-50df-bb51-1882c3795b84', 'title': 'Tacoma Narrows Bridge Collapse', 'year': '1940',
             'place': 'Tacoma Narrows, Washington', 'genre': 'actuality (engineering-failure footage; no person seen)', 'interval': 'lab shot 109.54-125.53 s; used 0.04-2.08 s (24 fps)',
             'is': 'one section of the bridge deck falls into the water and throws up a splash', 'run': 'backward in the round (19.8-21.9 s)'},
  'tor_funnel': {'kind': 'found', 'id': '59683b41-7cd0-506b-b86b-3b683c1c3f80', 'title': 'Tornado', 'year': 'n.d.', 'place': 'USA',
                 'genre': 'weather-education film', 'interval': 'lab shot 123.72-145.85 s; used 18.6-21.9 s', 'is': 'a funnel cloud over a town'},
}
for s in sources.values():
    if s['kind'] == 'found': s['rights'] = 'Moving Image Archive record; reported public-domain collection footage, not checked'

C = cues
shots = [  # the Chronicler's chain: four separate recordings cut on motion so that they read as one event
  {'n': 1, 'src': 'klee_p2', 'fn': 'cue', 't0': C['n_end'], 't1': C['c_lovely_end'] + 0.12, 'motion': 'none (the angel faces right)', 'phase': 'look',
   'crop': {'zoom': 1.0, 'cx': .5, 'cy': .5}},
  {'n': 2, 'src': 'cart', 'fn': 'action', 't0': C['c_lovely_end'] + 0.12, 't1': C['c_flying'], 'motion': 'toward the lens, drifting right', 'phase': 'set off',
   'crop': {'zoom': 1.25, 'cx': .45, 'cy': .55}, 'from': 0.0},
  {'n': 3, 'src': 'wheelcard', 'fn': 'action', 't0': C['c_flying'], 't1': C['c_future'] - 0.15, 'motion': 'rotation (clockwise)', 'phase': 'gather speed',
   'crop': {'zoom': 2.3, 'cx': .71, 'cy': .72}, 'from': 0.3},
  {'n': 4, 'src': 'sf_walk', 'fn': 'reaction', 't0': C['c_future'] - 0.15, 't1': C['r_no'], 'motion': 'toward the lens', 'phase': 'arrival (never completed)',
   'crop': {'zoom': 1.6, 'cx': .55, 'cy': .7}, 'from': 7.6},
]
edges = [  # what the cut implies, and what is actually known
  {'from': 1, 'to': 2, 'implies': 'the angel sets off', 'status': 'editorial', 'short': 'drawing (2026) | film (1927)', 'known': 'a 2026 drawing and a 1927 road film; no relation'},
  {'from': 2, 'to': 3, 'implies': "the cart's wheel turns faster", 'status': 'editorial', 'short': 'not the cart\'s wheel: an intertitle', 'known': 'the wheel is an emblem on an intertitle, not on the cart'},
  {'from': 3, 'to': 4, 'implies': 'the future arrives: people come to meet it', 'status': 'editorial', 'short': '1927 -> 1906, another city', 'known': 'San Francisco 1906: men walking through earthquake ruins, 21 years earlier'},
  {'from': 4, 'to': 'pile', 'implies': 'progress produced this wreckage', 'status': 'editorial', 'short': 'quake 1906 | bridge 1940 | study 1960 | tornado n.d.',
   'known': 'earthquake (1906), bridge failure (1940), engineering study (1960), tornado (n.d.): no common cause; Benjamin\'s image, not a historical claim'},
]
intervals = [
  {'kind': 'empty', 't0': C['r_no'], 't1': C['r_no'] + 0.55, 'why': "the Ragpicker's 'No!' stops the chain before the arrival; only a residual tick sounds"},
]
pile = [  # wreckage frames hurled in front of the angel: [source, arrive time, slot]; slots grow toward the lens and upward
  ['sf_walk', C['r_catastrophe'], 0], ['sf_rubble', C['r_piling'], 1], ['mse_rubble', C['r_upon'], 2], ['tor_house', C['r_upon'] + 0.45, 3],
  ['cart', C['r_hurls'] - 0.25, 4], ['sf_rubble', C['r_hurls'] + 0.2, 5],
]
score = [  # newly composed sound (build_sound.py), and what it argues against the picture
  {'t0': 0.0, 't1': C['n_end'], 'cue': 'room', 'against': 'none: a low room tone under the narration'},
  {'t0': C['n_end'], 't1': C['r_no'], 'cue': 'machine', 'bpm': [112, 168], 'against': 'the chain: a pulse that accelerates and rises as if something were about to arrive'},
  {'t0': C['r_no'], 't1': C['r_no'] + 0.55, 'cue': 'residual', 'against': 'the empty interval: the pulse is cut on No!; one ratchet keeps ticking, slowing'},
  {'t0': C['r_where'], 't1': C['r_catastrophe'], 'cue': 'links', 'against': 'one clink per chain link as the strip is laid out'},
  {'t0': C['r_catastrophe'], 't1': C['r_g1_end'], 'cue': 'crash', 'against': 'one crash per frame that lands on the pile'},
  {'t0': C['r_wants'], 't1': C['r_g2_end'], 'cue': 'crash_forward', 'against': 'DISAGREEMENT: the 1940 bridge film runs backward on screen (the splash falls back into the water, the deck rises) while the sound plays the same kind of event forward: a groan, one impact and splash on the frame where the picture starts to reverse, debris settling, and a second impact on the frame where the picture arrives back at whole. Nothing is unbroken.',
   'events': {'groan': C['r_wants'] - 0.05, 'impact': C['r_wants'] + 0.45, 'impact2': C['r_wants'] + 0.45 + 49 / 24}},
  {'t0': C['r_storm'], 't1': C['r_g4_end'], 'cue': 'wind', 'against': 'the storm: wind rises; from "propels" the machine pulse returns under it, faster'},
  {'t0': C['r_this'], 't1': C['end'] - 0.15, 'cue': 'machine_phrase', 'bpm': [112, 112], 'against': 'the word progress lands on the opening machine pulse; it plays one more phrase after the voice and stops'},
]
out = {'film': 'M-29', 'seg': 'R3', 'cues': cues, 'rag_groups': G, 'sources': sources, 'shots': shots, 'edges': edges,
       'intervals': intervals, 'pile': pile, 'score': score}
json.dump(out, open(SEG / 'timeline.json', 'w'), indent=1)
for k, v in cues.items(): print(f'{k:14s} {v:7.2f}')
