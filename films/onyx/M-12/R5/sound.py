#!/usr/bin/env python3
"""films/onyx/M-12/R5/sound.py — R5's sound: the synthetic voice (Kokoro-82M, unchanged) plus an ORIGINAL score made here from
sine partials and noise in numpy. Nothing is fetched and no archive sound is used: the foraged films are silent in this round.
There is no location audio anywhere; where the picture asks for street sound (the pause), a synthetic stand-in is used and the
frame says so.

  python3 films/onyx/M-12/R5/cues.py && python3 films/onyx/M-12/R5/motion.py && python3 films/onyx/M-12/R5/sound.py  ->  round.wav

The score is civic counterpoint built from the picture's own measurements:
- the calculus: a woodblock tick every 0.50 s from "calculus" to "Bishop", then the grid's fall as a scatter of ticks.
  It goes on very quietly under the board, so the places' own beats can be heard landing off it.
- the board: every place sounds on its own MEASURED motion peaks (motion.json), each with its own voice:
  old streets = low wooden note, new suburbs = soft pluck, notations = chalk scratch, cries/crew = low thud.
- the pause: the score stops. A synthetic street stand-in (low rumble, irregular wheel clacks of the passing freight) replaces it.
- use: the cart's measured peaks give a rattle; the low note returns.
- relay: one bell-like tone per use as each shot opens; shutdown: a switch-off click as each one ENDS.
- dusk: a low evening pad; 'essence': a thin high shimmer that breaks off. Bedrock: one deep thud on "bedrock", one on "act".
Cue times come from cues.json (the voice's own pauses) and motion.json, the same files scene.js reads."""
import json, wave
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; SR = 24000
cues = json.load(open(HERE / 'cues.json')); C, E = cues['words'], cues['events']; MO = json.load(open(HERE / 'motion.json'))
w = wave.open(str(HERE / 'voice.wav')); assert (w.getnchannels(), w.getframerate()) == (1, SR), (w.getnchannels(), w.getframerate())
voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0; w.close()
N = len(voice); T = np.arange(N) / SR; rng = np.random.default_rng(83); score = np.zeros(N); street = np.zeros(N); log = []

def place(buf, snd, at, gain, name=None):
    i = int(round(at * SR));
    if i >= N or i + len(snd) <= 0: return
    a, b = max(0, i), min(N, i + len(snd)); buf[a:b] += gain * snd[a - i:b - i]
    if name: log.append((round(at, 3), name))
def env(n, att=.003, dec=.2):
    t = np.arange(n) / SR; return np.minimum(1, t / att) * np.exp(-t / dec)
def tone(f, dur, dec, partials=((1, 1),)):
    n = int(dur * SR); t = np.arange(n) / SR; s = sum(a * np.sin(2 * np.pi * f * r * t) for r, a in partials); return s * env(n, .002, dec)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = ((f >= lo) & (f <= hi)).astype(float); return np.fft.irfft(X * m, len(x))
def noise(dur, lo, hi, dec):
    n = int(dur * SR); s = band(rng.normal(0, 1, n), lo, hi); s /= np.abs(s).max() + 1e-9; return s * env(n, .002, dec)

def mix(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
wood = lambda: tone(1250, .12, .025, ((1, 1), (2.7, .4))) + .3 * noise(.12, 1500, 5000, .01)
low = lambda: tone(196, .6, .18, ((1, 1), (2, .35), (3.9, .12)))
pluck = lambda: tone(330, .5, .12, ((1, 1), (2, .5), (3, .2)))
chalk = lambda: noise(.09, 2500, 7000, .03)
thud = lambda: mix(tone(70, .5, .12, ((1, 1), (1.5, .3))), .4 * noise(.2, 40, 400, .05))
click = lambda: noise(.03, 800, 6000, .006)
bellt = lambda f: tone(f, 1.6, .5, ((1, 1), (2.01, .35), (2.76, .2), (5.4, .08)))

# site: a stone CLANG on the page, dust rumble under the pull-out, an air sweep with the arm
place(score, mix(tone(410, 1.2, .25, ((1, 1), (2.32, .6), (3.9, .3), (6.1, .15))), noise(.3, 300, 3000, .04)), .03, .18, 'clang')
rum = band(rng.normal(0, 1, N), 30, 220); rum /= np.abs(rum).max(); score += .05 * rum * np.clip(1 - T / E['calc0'], 0, 1) * np.clip(T / .2, 0, 1)
sw = noise(1.2, 300, 2500, 10) * np.sin(np.linspace(0, np.pi, int(1.2 * SR))); place(score, sw, E['whip'], .1, 'whip / arm sweep')
place(score, noise(.9, 400, 3000, 10) * np.sin(np.linspace(0, np.pi, int(.9 * SR))), E['armUp0'], .07)
# the calculus: one beat
t = C['calculus']
while t < E['crack']: place(score, wood(), t, .22, 'calculus tick'); t += .5
for k in range(14): place(score, wood(), E['crack'] + .05 + .055 * k + .03 * rng.random(), .16 * (1 - k / 16), 'grid falls' if k == 0 else None)
# the dive: rising air, a low arrival on "city"
n = int((E['city'] - E['dive0'] + .1) * SR); rise = band(rng.normal(0, 1, n), 200, 3000) * np.linspace(0, 1, n) ** 2; rise /= np.abs(rise).max()
place(score, rise, E['dive0'], .09, 'dive'); place(score, tone(98, 1.5, .5, ((1, 1), (2, .3))), E['city'], .2, 'city')
# the board: the calculus keeps ticking, very quietly
t = E['board0']
while t < E['pause0'] - .05: place(score, wood(), t, .05); t += .5
VOICES = {'alley': (low, .2), 'suburb': (pluck, .14), 'board': (chalk, .1), 'crew': (thud, .32)}
PAN = [('alley', 'maze', True), ('suburb', 'suburbs', False), ('board', 'notations', False), ('crew', 'cries', False)]
for k, cue, loop in PAN:
    m = MO['x_' + k]; t0 = C[cue] - .08; snd, g = VOICES[k]; place(score, snd(), t0 + .02, g, f'{k} enters')
    for rep in range(6):
        if rep and not loop: break
        for pk in m['peaks']:
            tp = t0 + (pk + rep * m['count']) / m['fps']
            if t0 < tp < E['pause0'] - .05: place(score, snd(), tp, g * .8, f'{k} beat')
# the pause: no score. synthetic street stand-in: freight rumble and uneven wheel clacks, swelling then passing
a, b = E['pause0'], E['use0']; n = int((b - a + .4) * SR); tt = np.arange(n) / SR
fr = band(rng.normal(0, 1, n), 25, 180); fr /= np.abs(fr).max(); shape = np.clip(tt / .4, 0, 1) * np.clip((b - a + .3 - tt) / .5, 0, 1) * (.6 + .4 * np.sin(np.pi * np.clip(tt / (b - a), 0, 1)))
hiss = band(rng.normal(0, 1, n), 1500, 6000); hiss /= np.abs(hiss).max()
place(street, fr * shape * .16 + hiss * shape * .015, a, 1, 'pause: synthetic street stand-in')
t = a + .25
while t < b - .1:
    place(street, click(), t, .09); place(street, click(), t + .07 + .02 * rng.random(), .07); t += .38 + .12 * rng.random()
# use: the cart's measured peaks rattle; the low note comes back
m = MO['x_cart']; place(score, low(), E['use0'] + .05, .2, 'use: low note returns')
for pk in m['peaks']:
    tp = E['use0'] + pk / m['fps'] - 3.5
    if E['use0'] < tp < E['relay0']:
        for j in range(3): place(score, click(), tp + .03 * j, .12)
        log.append((round(tp, 3), 'cart beat'))
# relay: a tone as each use opens; shutdown clicks
for j, (cue, f) in enumerate([('meaning', 392), ('use', 494), ('game', 587)]):
    place(score, bellt(f), C[cue] - .1 + .45, .12, f'relay {j + 1} opens')
for j in range(3): place(score, mix(click(), .5 * tone(150, .1, .02)), E['shut0'] + j * .5, .2, f'relay {j + 1} ENDS')
# dusk pad; essence shimmer that breaks off
a, b = E['dusk0'], E['bed0'] + .3; n = int((b - a) * SR); tt = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * f * tt + p) for f, p in [(110, 0), (164.8, 1), (220.4, .5)]) / 3 * np.clip(tt / .6, 0, 1) * np.clip((b - a - tt) / .4, 0, 1)
place(score, pad, a, .07, 'evening pad')
n = int(.9 * SR); tt = np.arange(n) / SR; sh = np.sin(2 * np.pi * 1760 * tt) * (1 + .3 * np.sin(2 * np.pi * 7 * tt)) * np.clip(tt / .2, 0, 1) * (tt < .75)
place(score, sh, E['essence'] - .15, .035, 'essence shimmer'); place(score, noise(.15, 1000, 6000, .04), E['essence'] + .6, .08, 'essence breaks')
# bedrock
place(score, thud(), C['bedrock'], .5, 'bedrock'); place(score, thud(), C['act'], .35, 'act')
place(score, tone(55, 2.0, .8, ((1, 1), (2, .2))), C['act'], .12)

out = voice + .7 * score + street        # score sits about 9 dB under the voice (RMS)
peak = np.abs(out).max(); out = out / max(1, peak / .95)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
with wave.open(str(HERE / 'round.wav'), 'w') as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
json.dump(dict(sr=SR, seconds=round(N / SR, 3), peak=round(float(peak), 3), voice_rms_db=round(rms(voice), 1), score_rms_db=round(rms(.7 * score), 1),
               street_rms_db=round(rms(street), 1), cues=sorted(log)), open(HERE / 'sound.json', 'w'), indent=1)
print(f'round.wav {N / SR:.3f}s peak {peak:.3f} voice {rms(voice):.1f} dB  score {rms(.7 * score):.1f} dB  street {rms(street):.1f} dB  cues {len(log)}')
