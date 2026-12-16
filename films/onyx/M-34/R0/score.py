#!/usr/bin/env python3
"""films/onyx/M-34/R0/score.py — the round's original score, made in code (numpy), and the mix.

Writes, next to it:  score.wav (the score stem alone), round.wav (voice + score: what round.mp4 carries),
score.json (every phrase with its entry and exit second, its level and what it is made of).
The cut times come from the narrator's pauses by the same rule scene.js uses (narratorPauses), so score and picture
move together if the line is re-voiced. Everything here is NEWLY COMPOSED, synthesized sound: the 50 Hz figure is a
composed image of mains hum, not a recording of wires. There is no site ambience: the two river clips' sources are
digitally silent and the other clips' soundtracks were not listened to (no listening tool here), so none is used.
"""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; seg = json.load(open(D / 'seg.json')); FPS = seg['fps']; SR = 24000; DUR = seg['duration']

def pauses():                                   # same rule as narratorPauses() in scene.js
    e = seg['env']['NARRATOR'] + [0]; out = []; run = None
    for i, v in enumerate(e):
        if v < .08:
            if run is None: run = i
        else:
            if run is not None and i - run >= 5: out.append((run / FPS, i / FPS))
            run = None
    return [p for p in out if p[0] > .1]
p = pauses(); cut = [np.floor((p[k][0] + p[k][1]) / 2 * FPS + .5) / FPS for k in (1, 2, 4, 5, 6)]   # A|B, B|C, C|D, D|E, E|F
sees = seg['lines'][1]['t1'] - 2.6                                                          # the wipe in scene.js starts here

PHRASES = [  # name, entry, exit, attack, release, gain (dBFS of the phrase's own peak), what it is
  dict(name='hum: the wires',     t0=cut[0], t1=cut[1], att=.35, rel=.25, db=-24, voice='hum',   note='enters on the cut to the wires; leaves on the cut to the empty bank'),
  dict(name='hum: the pylon',     t0=cut[2], t1=cut[3], att=.25, rel=.6,  db=-23, voice='hum',   note='returns on the cut to the pylon; decays into the drawing'),
  dict(name='paper: two tones',   t0=cut[3], t1=DUR - .12, att=1.4, rel=.5, db=-27, voice='fifth', note='a low open fifth under the blueprint, held into the last shot'),
  dict(name='hum: under the drawing', t0=sees, t1=DUR - .12, att=1.5, rel=.3, db=-25, voice='hum', note='the wires’ figure comes back as the drawing is laid over the river'),
]
t = np.arange(int(round(DUR * SR))) / SR
def env(ph):
    a = np.clip((t - ph['t0']) / ph['att'], 0, 1); r = np.clip((ph['t1'] - t) / ph['rel'], 0, 1)
    return np.sin(a * np.pi / 2) ** 2 * np.sin(r * np.pi / 2) ** 2 * ((t >= ph['t0']) & (t <= ph['t1']))
def hum():
    hs = [(50, 1.0), (100, .7), (150, .55), (200, .32), (250, .2), (300, .14), (350, .08), (450, .04)]
    x = sum(a * np.sin(2 * np.pi * f * t + k * .7) for k, (f, a) in enumerate(hs))
    wob = 1 + .12 * np.sin(2 * np.pi * .37 * t) + .06 * np.sin(2 * np.pi * 1.13 * t + 1)        # slow beating, as a hum drifts
    return x * wob
def fifth():
    x = np.zeros_like(t)
    for f, a in [(110.0, 1.0), (164.81, .7), (220.0, .25)]:
        x += a * (np.sin(2 * np.pi * f * t) + .18 * np.sin(2 * np.pi * 2 * f * t))
    return x
VOICES = dict(hum=hum(), fifth=fifth())
score = np.zeros_like(t)
for ph in PHRASES:
    v = VOICES[ph['voice']]; v = v / np.abs(v).max(); score += v * env(ph) * 10 ** (ph['db'] / 20)
end = np.clip((DUR - t) / .1, 0, 1); score *= end                                           # silent on the last frame: a hard cut follows

def rd(f):
    w = wave.open(str(f)); assert w.getframerate() == SR and w.getnchannels() == 1; x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; return x
def wr(f, x):
    w = wave.open(str(f), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
voice = rd(D / 'voice.wav'); n = len(t); voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
wr(D / 'score.wav', score); wr(D / 'round.wav', voice + score)
json.dump(dict(sr=SR, duration=DUR, cuts=cut, made_by='score.py (numpy synthesis, newly composed)', ambient='none: see the docstring',
               phrases=[{k: (round(v, 3) if isinstance(v, float) else v) for k, v in ph.items()} for ph in PHRASES]), open(D / 'score.json', 'w'), indent=1)
print('cuts', cut, 'score peak', round(20 * np.log10(np.abs(score).max()), 1), 'dBFS')
