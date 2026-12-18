"""M-49 full film edit: phrase anchors snapped to the voice's real onsets, the shot list, and subtitle cues."""
import json, re, numpy as np
M = '/home/user/tractor-dce-gyo/films/onyx/M-49'; FPS = 24; SR = 48000
T = json.load(open(f'{M}/timeline.json')); DUR = T['duration']; NF = int(round(DUR * FPS))
v = np.load('out/voice.npy'); hop = SR // 100; rms = np.sqrt(np.convolve(v ** 2, np.ones(hop * 2) / (hop * 2), 'same')[::hop])
on = rms > 10 ** (-38 / 20)
onsets = [i / 100 for i in range(12, len(on)) if on[i] and not on[i - 12:i].any()]   # speech after >= 120 ms quiet
def snap(t, w=0.6):
    c = [o for o in onsets if abs(o - t) <= w]; return min(c, key=lambda o: abs(o - t)) if c else t
lines = []; A = {}
for s in T['segments']:
    d = json.load(open(f"{M}/{s['seg']}/seg.json"))
    for l in d['lines']:
        a = s['t0'] + l['t0']; b = s['t0'] + l['t1']; t = l['text']; n = len(t)
        parts = [p for p in re.split(r'(?<=[.?!;])\s+', t) if p]; pos = 0; chunks = []
        for p in parts:
            i = t.index(p, pos); ta = snap(a + (b - a) * i / n) if i else a; chunks.append([ta, p]); pos = i + len(p)
        for k in range(len(chunks)): chunks[k].append(chunks[k + 1][0] if k + 1 < len(chunks) else b)
        lines.append(dict(seg=s['seg'], speaker=l['speaker'], a=a, b=b, chunks=chunks))
RAW = []
for s_ in T['segments']:
    for l in json.load(open(f"{M}/{s_['seg']}/seg.json"))['lines']: RAW.append((s_['seg'], s_['t0'] + l['t0'], s_['t0'] + l['t1'], l['text']))
def at(text, seg=None):
    """the phrase's own start: its character position within the line, snapped to the nearest real onset"""
    for sg, a, b, t in RAW:
        i = t.lower().find(text.lower())
        if i >= 0 and (seg is None or sg == seg): return snap(a + (b - a) * i / len(t)) if i else a
    raise KeyError(text)
def P(n): return f'panel:{n}'
SEG = {s['seg']: s['t0'] for s in T['segments']}
# (start, name, kind, params); each shot runs to the next start
S = [
 (0.0, 'title', 'title', {}),
 (SEG['R0'], 'office', 'develop', dict(panel=2, src='office_wide', c0=0.2, g='cool', hold=1.4)),
 (at('two figures') - 0.05, 'table', 'two', dict(src='planner_glasses', c0=0.0, speed=0.75, src2='pilot_cap', c0b=1.0, focus=(0.5, 0.42), focus2=(0.45, 0.5))),
 (at('One is THE PLANNER') - 0.05, 'glasses', 'arch', dict(src='planner_glasses', c0=0.0, g='cool', speed=0.62, push=0.16, focus=(0.3, 0.45))),
 (at('He wears a lab coat') - 0.05, 'sleeve', 'arch', dict(src='draft_sleeve', c0=0.3, g='cool')),
 (at('To him,') - 0.05, 'coast', 'coast_geom', {}),
 (at('He has designed a perfect port') - 0.05, 'model', 'arch', dict(src='model_blocks', c0=13.0, g='cool')),
 (at('He has designed a perfect port') + 3.2, 'port', 'port_plan', {}),
 (at('We have calculated the tides') - 0.05, 'tide', 'tide', {}),
 (at('We have measured the depth') - 0.05, 'staff', 'arch', dict(src='depth_staff', c0=7.0, g='cool')),
 (at('We have built a breakwater') - 0.05, 'breakwater', 'arch', dict(src='breakwater', c0=0.5, g='cool')),
 (at('Any ship can dock here') - 0.05, 'steamer', 'arch', dict(src='steamer', c0=1.0, g='cool')),
 (at('It is a universal solution') - 0.05, 'model2', 'arch', dict(src='model_blocks', c0=12.0, g='cool')),
 (at('The rules are clear') - 0.05, 'rules', 'rules', {}),
 (SEG['R2'], 'sea', 'develop', dict(panel=5, src='sea_gnsr', c0=0.0, g='warm', hold=1.4)),
 (at("She wears a sea-captain's cap") - 0.05, 'cap', 'arch', dict(src='pilot_cap', c0=0.3, g='warm', push=0.06, focus=(0.45, 0.5))),
 (at("She wears a sea-captain's cap") + 2.75, 'memory', 'arch', dict(src='sea_chop', c0=42.0, g='warm')),
 (at('To her,') - 0.05, 'spit', 'arch', dict(src='spit_aerial', c0=0.0, g='warm')),
 (at('shifting beast') - 0.05, 'beast', 'arch', dict(src='shallow', c0=3.0, g='warm')),
 (at('You have measured the average depth') - 0.05, 'average', 'avg_depth', {}),
 (at('But you do not know the sandbar') - 0.05, 'sandbar', 'sandbar', {}),
 (at('cross-current') - 0.05, 'current', 'currents', dict()),
 (at('You have a map;') - 0.05, 'mapfeel', 'split', dict(src='hand_wheel', c0=0.0)),
 (SEG['R3'], 'gangway', 'arch', dict(src='climb', c0=0.5, g='warm', push=0.08)),
 (at('Metis is not a rule') - 0.05, 'wheel', 'develop', dict(panel=6, src='valve_wheel', c0=0.5, g='warm', hold=0.9)),
 (at('It is Odysseus') - 0.05, 'eye', 'arch', dict(src='eye_close', c0=2.0, g='warm')),
 (at('It is the firefighter') - 0.05, 'fire', 'arch', dict(src='firefighter', c0=16.5, g='warm')),
 (at('It is the skill that cannot') - 0.05, 'book', 'arch', dict(src='old_book', c0=0.2, g='warm')),
 (at('It is the skill that cannot') + 2.3, 'world', 'arch', dict(src='sea_port', c0=29.0, g='warm')),
 (at('It is the art of the locality') - 0.05, 'notes', 'notes', dict(notes=3)),
 (SEG['R4'], 'beatB', 'insert', dict(path='out/beatB_v.mp4')),
 (SEG['R4'] + 346 / 24, 'face', 'two', dict(src='planner_glasses', c0=0.5, speed=0.8, src2='HYDRO', c0b=3.0, focus=(0.42, 0.42), coast=False)),
 (at('Where is the scientific method') - 0.05, 'ruler', 'arch', dict(src='ruler_tornado', c0=0.2, g='cool')),
 (at('I am solving the problem') - 0.05, 'helm', 'arch', dict(src='HYDRO', c0=5.0, g='warm')),
 (at('Squanto told') - 0.05, 'leaves', 'arch', dict(src='leaves', c0=1.0, g='warm')),
 (at('Squanto told') + 2.9, 'planting', 'arch', dict(src='planting', c0=0.5, g='warm')),
 (at('Was that science?') - 0.05, 'corn', 'arch', dict(src='corn_man', c0=2.0, g='warm')),
 (at('It was a local index') - 0.05, 'notes2', 'notes', dict(notes=4)),
 (at('Your "Scientific Agriculture"') - 0.05, 'rows', 'arch', dict(src='rows', c0=0.0, g='cool')),
 (at('I adapt my formula') - 0.05, 'bleed', 'bleed', dict(src='waves_photog', c0=0.0)),
 (at('The ship docks safely') - 0.05, 'dock', 'berth', dict()),
 (at('The Pilot jumps onto the pier') - 0.05, 'pier', 'arch', dict(src='alongside', c0=3.0, g='warm', push=0.04)),
 (at('High Modernism fails') - 0.05, 'facade', 'arch', dict(src='facade', c0=0.0, g='cool')),
 (at('It ignores the complexity') - 0.05, 'forest', 'arch', dict(src='tangle', c0=0.5, g='warm')),
 (at('It tries to replace the forest') - 0.05, 'farm', 'arch', dict(src='plantation', c0=12.0, g='cool')),
 (at('the city with a grid') - 0.05, 'grid', 'arch', dict(src='grid_sf', c0=1.0, g='cool')),
 (at('the worker with a robot') - 0.05, 'robot', 'arch', dict(src='robot', c0=3.0, g='cool')),
 (at('But the world fights back') - 0.05, 'back', 'arch', dict(src='sea_port', c0=45.5, g='warm')),
 (at('The forest dies') - 0.05, 'burnt', 'arch', dict(src='burnt', c0=0.5, g='warm')),
 (at('The city alienates') - 0.05, 'alien', 'arch', dict(src='blocks', c0=0.3, g='cool')),
 (at('The worker works-to-rule') - 0.05, 'halt', 'arch', dict(src='factory_idle', c0=2.0, g='cool', halt=True)),
 (SEG['R6'], 'blueprint', 'develop', dict(panel=9, src='BLUEPRINT', g='cool', hold=1.8, soft=1.9, fadein=True)),
 (at('We need both') - 0.05, 'both', 'split', dict(src='waves_photog', c0=6.0)),
 (at('We need the Techne') - 0.05, 'techne', 'arch', dict(src='planner_glasses', c0=0.3, g='cool', push=0.18, focus=(0.32, 0.45))),
 (at('We need the Techne') + 1.75, 'metis', 'arch', dict(src='hand_wheel', c0=0.9, g='warm', push=0.10, focus=(0.6, 0.5))),
 (at('But do not mistake the map') - 0.05, 'territory', 'territory', dict(src='spit_aerial', c0=0.0)),
 (at('And do not try to scrub') - 0.05, 'slate', 'notes', dict(notes=4, done=True)),
 (at('The past is not a mistake') - 0.05, 'stacks', 'arch', dict(src='stacks', c0=0.5, g='warm')),
 (SEG['DEC'], 'verdict', 'verdict', dict(src='harbour_dusk', c0=1.0)),
]
shots = []
for k, (t, n, kind, p) in enumerate(S):
    f0 = int(round(t * FPS)); f1 = int(round(S[k + 1][0] * FPS)) if k + 1 < len(S) else NF
    shots.append(dict(i=k, n=n, kind=kind, f0=f0, f1=f1, **p))
for a, b in zip(shots, shots[1:]): assert b['f0'] > a['f0'], (a['n'], b['n'])
ins = [s for s in shots if s['kind'] == 'insert'][0]; assert ins['f1'] - ins['f0'] == 346, ins
subs = []
for L in lines:
    for ta, p, tb in L['chunks']: subs.append(dict(a=round(ta - 0.06, 3), b=round(min(tb, L['b']) + 0.25, 3), who=L['speaker'], text=p, seg=L['seg']))
for x, y in zip(subs, subs[1:]):
    x['b'] = min(x['b'], y['a'] - 0.02)
    if x['b'] < x['a'] + 0.55: x['b'] = round(x['a'] + 0.55, 3); y['a'] = max(y['a'], round(x['b'] + 0.02, 3))   # a short cue ('No.') still gets read time
json.dump(dict(fps=FPS, frames=NF, shots=shots, subs=subs, anchors_onsets=len(onsets)), open('edit.json', 'w'), indent=0)
L = [(s['n'], s['f0'], s['f1'] - s['f0']) for s in shots]; print(len(shots), 'shots; shortest', sorted(L, key=lambda x: x[2])[:5])
print('subs', len(subs))
