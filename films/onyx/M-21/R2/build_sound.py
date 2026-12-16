#!/usr/bin/env python3
"""films/onyx/M-21/R2/build_sound.py — the effects track, synthesized (numpy only; no recordings), mixed under the voice.
Cue times come from probe.json, which scene.js computes from the voice envelope (same clock as the picture).
Run after probe.mjs:  python3 films/onyx/M-21/R2/build_sound.py   -> round.wav (24 kHz mono, exactly as long as voice.wav)"""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; SR = 24000; rng = np.random.default_rng(2121)
w = wave.open(str(D / 'voice.wav')); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; N = len(voice)
pj = json.load(open(D / 'probe.json')); C, P = pj['cues'], pj['plan']; seg = json.load(open(D / 'seg.json'))
fx = np.zeros(N, np.float32)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def put(t, sig, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > max(i, 0): fx[max(i, 0):j] += g * sig[max(0, -i):j - i]
def env(n, a=.005, r=None):
    e = np.ones(n, np.float32); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: e *= np.exp(-np.arange(n) / (r * SR)); return e
    nr = max(1, n // 4); e[-nr:] *= np.linspace(1, 0, nr); return e
def tone(f, d, r=.2, partials=((1, 1),)):
    n = int(d * SR); t = np.arange(n) / SR; s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in partials); return (s * env(n, .002, r)).astype(np.float32)
def tok(f):                                                     # a wooden toy block set down
    s = tone(f, .25, .045, ((1, 1), (2.7, .45), (5.1, .2))); s += .5 * band(rng.standard_normal(len(s)).astype(np.float32), 1500, 6000) * env(len(s), .001, .008); return s
def ticks(t0, t1, rate, g, lo=2500, hi=9000):
    t = t0
    while t < t1: c = band(rng.standard_normal(240).astype(np.float32), lo, hi) * env(240, .0005, .003); put(t, c, g * (.6 + .4 * rng.random())); t += rng.exponential(1 / rate)
def noise_swell(t0, t1, lo, hi, g, shape='rise'):
    n = int((t1 - t0) * SR); x = band(rng.standard_normal(n).astype(np.float32), lo, hi); u = np.linspace(0, 1, n)
    e = {'rise': u ** 2, 'fall': (1 - u) ** 2, 'arc': np.sin(np.pi * u)}[shape]; put(t0, x * e, g)

# bed: room tone of the machine, all the way through
n = N; bed = band(rng.standard_normal(n).astype(np.float32), 30, 400); bed /= np.abs(bed).max(); tt = np.arange(n) / SR
fx += .022 * bed + .010 * np.sin(2 * np.pi * 55 * tt)
# the Oracle's hum stops dead on "frozen"
hum = (.014 * np.sin(2 * np.pi * 220 * tt) + .008 * np.sin(2 * np.pi * 330 * tt)) * (1 + .3 * np.sin(2 * np.pi * 2.3 * tt))
hum[int(C['frozen'] * SR):] = 0; fx += hum.astype(np.float32)
# 0 -> "THE CHILD": the cloud gathers (ticks get denser, a rising shimmer), and locks with a bell
ticks(0.0, C['child'] + .1, 30, .10); noise_swell(0.0, C['child'] + .15, 1500, 7000, .06, 'rise')
put(C['child'] + .1, tone(1046.5, 1.6, .5, ((1, 1), (1.5, .5), (2.0, .25))), .09)
put(C['adaptive'] - .1, tok(1800), .10); ticks(C['level'], C['level'] + .45, 22, .14, 3000, 9000)
# "messy, shifting cloud of code": bit-crushed bursts with the band shifts
for k in range(int((C['cloud'] + .55 - C['messy']) * 12)):
    t0 = C['messy'] - .15 + k / 12; x = band(rng.standard_normal(int(.06 * SR)).astype(np.float32), 400, 5000); x = np.round(x * 4) / 4; put(t0, x * env(len(x), .001, .02), .05)
# "rewriting itself": the scan sweeps down, typing as it goes
noise_swell(C['rewriting'] - .4, C['rewriting'] + 1.2, 2000, 6000, .05, 'arc'); ticks(C['rewriting'] - .4, C['rewriting'] + 1.2, 26, .10)
put(C['toy'] + .3, tok(820), .30); put(C['question'] + .05, tone(1567.98, .9, .35, ((1, 1), (2, .3))), .07)
# "You are frozen": crackle, thud, ice shimmer
ticks(C['frozen'] - .1, C['frozen'] + .65, 160, .18, 3000, 11000); put(C['frozen'], tone(70, .6, .18), .35)
noise_swell(C['frozen'], C['frozen'] + 1.2, 6000, 11500, .05, 'fall')
# grammar rules type on; "steeple" is not in the lexicon (a dull error buzz)
for k, t0 in enumerate([C['rules'] - .1, C['rules'] + .25, C['grammar']]): ticks(t0, t0 + .4, 20, .09, 3000, 9000)
n2 = int(.28 * SR); sq = np.sign(np.sin(2 * np.pi * 110 * np.arange(n2) / SR)).astype(np.float32); put(C['steeple'], band(sq, 80, 1200) * env(n2), .05)
# the gather: granular rise, then three blocks set down on "two", "cubes", "pyramid"
ticks(P['dis'][0], P['low'][0], 50, .07); noise_swell(P['dis'][0], P['low'][0] + .2, 800, 5000, .04, 'rise')
for k, rg in enumerate(['low', 'up', 'pyr']):
    ticks(P[rg][0], P[rg][1], 70, .07); put(P[rg][1] - .05, tok([660, 800, 990][k]), .34)
# back into the Child; the reach; the table drawn in light
noise_swell(P['rev'][0], P['rev'][1], 600, 4000, .07, 'arc'); noise_swell(P['reach'][0], P['reach'][1], 300, 2500, .06, 'arc')
nt = int((P['table'][1] - P['table'][0]) * SR); bz = (np.sin(2 * np.pi * 120 * np.arange(nt) / SR) + .3 * np.sin(2 * np.pi * 240 * np.arange(nt) / SR)).astype(np.float32); put(P['table'][0], bz * env(nt, .05), .02)
for k in range(6): put(P['table'][0] + (P['table'][1] - P['table'][0]) * .6 * k / 6, tone(2400 + 200 * k, .12, .03), .03)
# ? -> wing: shimmer; the wing falls (soft flutter) and lands without a sound worth the name; the check; the Oracle cracks
put(P['qbf'][0], tone(1318.5, 1.0, .4, ((1, 1), (1.5, .4))), .05)
nf = int((P['fall'][1] - P['fall'][0]) * SR); tf = np.arange(nf) / SR
fl = band(rng.standard_normal(nf).astype(np.float32), 1500, 6000) * (.5 + .5 * np.sin(2 * np.pi * 19 * tf)) ** 2 * np.linspace(1, .4, nf); put(P['fall'][0], fl, .035)
put(P['fall'][1], band(rng.standard_normal(300).astype(np.float32), 3000, 9000) * env(300, .0005, .004), .05)
put(P['check'][0], tone(1046.5, .5, .25), .07); put(P['check'][0] + .12, tone(1568, .7, .3), .07)
cr = band(rng.standard_normal(int(.5 * SR)).astype(np.float32), 2500, 11000) * env(int(.5 * SR), .0005, .05)
cr += tone(3150, .5, .25, ((1, 1), (1.47, .6), (2.3, .4))); put(C['break'], cr, .16); ticks(C['break'], C['break'] + .45, 90, .12, 4000, 11000)

# duck the effects under the voice, mix, keep the length
ev = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode='same'); duck = 1 - .45 * np.clip(ev / (ev.max() * .5), 0, 1)
mix = voice + fx * duck; peak = np.abs(mix).max(); mix = mix / max(1.0, peak / .95)
o = wave.open(str(D / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print(f'round.wav {len(mix)} samples ({len(mix) / SR:.3f} s); voice RMS {rms(voice):.1f} dB, effects RMS {rms(fx):.1f} dB, peaks {np.abs(voice).max():.2f}/{np.abs(fx).max():.2f}')
