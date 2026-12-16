#!/usr/bin/env python3
"""sfx.py — round.wav = voice.wav (synthetic Kokoro-82M voices, untouched) + sound events SYNTHESIZED here in numpy.
Nothing is recorded or downloaded. Every sound sits on an event the picture shows, read from the same cue table
(cues.json) and state trace (trace.json, written by test_machine.mjs) that scene.js uses, so each has a cause on screen.
Between events there is no music bed: the pauses stay quiet, above all Isabella's reflection (REFLECT) and the beat
before she speaks. Run from anywhere: python3 films/onyx/M-20/R2/sfx.py  → round.wav, sfx_events.json
  Simulator: one identical tick-clunk every second (his one-state loop)      swirl: a soft data blip per log entry
  whisper: breath swell + glass chime at the ear       stamps (script, PARTY MODE): thunk + paper fall
  seed: falling pluck + plink into the stream           wake: a small square-wave arpeggio
  memory cards: ticks   plan: pen checks   walk: dirt steps   "!": two-tone ping
  greet(): descending creak, ka-chunk, string twang on the tug, snap + error buzz, thud   retrieve: ticks + chime + whoosh
  compose: typing blips   balloon: pop   Tom's "?": a rising blip"""
import json, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; SR = 24000
seg = json.load(open(SEG / 'seg.json')); cj = json.load(open(SEG / 'cues.json')); tr = json.load(open(SEG / 'trace.json'))
L = {l['i']: l for l in seg['lines']}; C = {k: L[v[0]]['t0'] + v[1] for k, v in cj.items() if not k.startswith('_')}
T = {r['to']: r['t'] for r in tr['film'] if r.get('to') and r.get('to') not in ('PERCEIVE',)}
T['PERCEIVE'] = next(r['t'] for r in tr['film'] if r.get('to') == 'PERCEIVE')
w = wave.open(str(SEG / 'voice.wav')); assert w.getframerate() == SR and w.getnchannels() == 1
voice = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768; N = len(voice)
out = np.zeros(N, np.float32); rng = np.random.default_rng(2020); log = []
def add(t, x, g, name):
    i = int(round(t * SR)); j = min(N, i + len(x))
    if 0 <= i < N: out[i:j] += g * x[:j - i]; log.append((round(t, 3), name))
def env(n, a=0.002, d=0.05): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def band(dur, lo, hi):
    n = int(dur * SR); X = np.fft.rfft(rng.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; return norm(np.fft.irfft(X, n))
def tone(dur, f, d, a=0.002, shape='sin'):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (n,)) if np.ndim(f) else np.full(n, f)) / SR
    x = np.sin(ph) if shape == 'sin' else np.sign(np.sin(ph)) * .6; return x * env(n, a, d)
def sweep(dur, f0, f1, d, shape='sin'): n = int(dur * SR); return tone(dur, np.linspace(f0, f1, n), d, shape=shape)
def tickclunk(): n = int(.12 * SR); return norm(tone(.12, 1900, .012) * .6 + sweep(.12, 180, 90, .03) + .3 * band(.12, 2000, 7000) * env(n, .0004, .004))
def blip(f): return norm(tone(.06, f, .02) + .4 * tone(.06, f * 2, .01))
def chime(f=1320): return norm(sum(a * tone(1.2, f * m, d) for m, a, d in [(1, 1, .5), (2.01, .4, .3), (3.02, .2, .18)]))
def pop(): n = int(.09 * SR); return norm(sweep(.09, 520, 180, .025) + .35 * band(.09, 400, 4000) * env(n, .0005, .008))
def breath(dur): n = int(dur * SR); s = np.sin(np.linspace(0, np.pi, n)) ** 2; return norm(band(dur, 1800, 6500) * s)
def thunk(): n = int(.25 * SR); return norm(sweep(.25, 150, 55, .07) + .5 * band(.25, 80, 900) * env(n, .001, .03))
def swish(dur=.4): n = int(dur * SR); return norm(band(dur, 700, 5000) * np.sin(np.linspace(0, np.pi, n)) ** 3)
def pluck(f0, f1): return norm(sweep(.35, f0, f1, .12) + .3 * sweep(.35, f0 * 2, f1 * 2, .06))
def arp(): return np.concatenate([tone(.07, f, .05, shape='sq') for f in (523, 659, 784, 1047)])
def step(): n = int(.07 * SR); return norm(band(.07, 150, 1800) * env(n, .001, .012) + .6 * sweep(.07, 120, 70, .02))
def ping(): return np.concatenate([tone(.07, 988, .05, shape='sq'), tone(.1, 1319, .07, shape='sq')])
def creak(dur): n = int(dur * SR); t = np.arange(n) / SR; return norm(np.sin(2 * np.pi * (300 + 60 * np.sin(t * 9)) * t) * (band(dur, 200, 900) * .5 + .5) * np.sin(np.linspace(0, np.pi, n)))
def twang(): return norm(sweep(.4, 220, 200, .15) + .5 * sweep(.4, 440, 400, .08))
def snap(): n = int(.06 * SR); return norm(band(.06, 1500, 9000) * env(n, .0002, .006))
def buzz(): return norm(tone(.28, 110, .5, shape='sq') * env(int(.28 * SR), .002, .2))
def typing(): return norm(band(.03, 2000, 6000) * env(int(.03 * SR), .0003, .004))
# --- shot 1
for k in range(int((C['room'] - .25) / 1.0) + 1): add(.25 + k, tickclunk(), .10, 'simulator tick')
add(C['name'], chime(990), .05, 'label')
add(C['noscript'], pop(), .14, 'script balloon')
for i in range(24): add(C['stream'] + i * .17, blip(700 + 22 * i), .035, 'log entry')
add(C['boring'], sweep(.5, 300, 140, .2), .05, 'swirl dims')
n = int((C['room'] - C['this']) * SR); add(C['this'], norm(band(n / SR, 600, 6000) * np.linspace(0, 1, n) ** 2), .14, 'riser')
add(C['room'], chime(1760), .10, 'flash')
# --- room
add(C['whisper'] + .5, breath(C['ear'] - C['whisper'] - .4), .10, 'whisper')
add(C['ear'], chime(1568), .09, 'reaches the ear')
add(C['valentine'], pop(), .12, 'thought balloon'); add(C['valentine'] + .08, chime(2093), .04, 'heart')
add(C['script_off'], swish(.3), .08, 'script slides in'); add(C['script_x'], thunk(), .2, 'stamp: script'); add(C['script_x'] + .4, swish(.5), .07, 'script falls')
add(C['partymode'], pop(), .1, 'switch panel'); add(C['pm_word'], thunk(), .2, 'stamp: PARTY MODE'); add(C['pm_word'] + .55, swish(.5), .07, 'panel falls')
ins = next(r['t'] for r in tr['film'] if r.get('on') == 'mem:insert')
for i in range(6): add(C['plant'] + i * .08, blip(1500), .025, 'memory card')
add(C['seed'] + .05, pluck(1400, 500), .08, 'seed falls'); add(ins, chime(880), .1, 'seed lands in the stream')
# --- street
add(T['WAKE'], arp(), .06, 'wake')
for i in range(7): add(C['check'] + i * .12, blip(1200 + 40 * i), .03, 'memory card')
add(C['want'], pop(), .1, 'thought: party')
add(C['plans'], pop(), .1, 'plan card'); add(C['decor'], band(.12, 1500, 5000) * env(int(.12 * SR), .002, .05), .05, 'pen check'); add(C['guests'], band(.12, 1500, 5000) * env(int(.12 * SR), .002, .05), .05, 'pen check')
for k in range(40):
    t = T['WALK'] + k / 4.2
    if t > T['PERCEIVE']: break
    add(t, step(), .10, 'step')
for k in range(4): add(T['COMPOSE'] + k / 4.2, step(), .08, 'step toward Tom')
add(T['PERCEIVE'], ping(), .07, '! sees Tom')
add(C['greet'], creak(.5), .06, 'strings descend'); add(C['greet'] + .55, thunk(), .12, 'command arrives')
add(C['greet_word'], twang(), .12, 'strings tug'); add(C['snap'], snap(), .25, 'strings snap'); add(C['snap'] + .02, buzz(), .06, 'REFUSED')
add(C['snap'] + .8, thunk(), .1, 'command hits the ground')
for i in range(6): add(T['RETRIEVE'] + .05 * i, blip(1800), .03, 'score')
add(T['RETRIEVE'] + .5, chime(1175), .07, 'best match'); add(T['RETRIEVE'] + 1.0, swish(.6), .06, 'memory to her head')
for k in range(5): add(T['COMPOSE'] + .15 + k * .2, typing(), .06, 'composing')
add(T['SPEAK'], pop(), .14, 'balloon'); add(C['hey'] + 2.0, sweep(.18, 600, 900, .08), .05, "Tom's ?")
mix = voice + out; peak = np.abs(mix).max(); mix = mix / max(1.0, peak / .97)
with wave.open(str(SEG / 'round.wav'), 'w') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype('<i2').tobytes())
json.dump([{'t': t, 'sound': n} for t, n in sorted(log)], open(SEG / 'sfx_events.json', 'w'), indent=0)
print('round.wav', len(log), 'events, sfx peak', round(float(np.abs(out).max()), 3), 'mix peak', round(float(peak), 3))
