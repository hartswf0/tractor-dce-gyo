#!/usr/bin/env python3
"""films/onyx/M-12/R2/build_sound.py — the contact sound of the round, made in code from contacts.json and mixed under the voice.

Every effect is placed on an event of the contact timeline that probe.mjs writes from rig.js, so a sound happens only where
the picture shows a contact: a boot bearing weight, hands gripping, the stone resisting, leaving the stack, landing on the wall,
glass, brass labels, the lever, the mallet. No recordings: numpy noise and partials, fixed seeds. Footsteps are heavier while
he carries the stone. The voice (synthetic, Kokoro-82M) is untouched and on top; effects sit about 8-12 dB under it.
Writes round.wav (24 kHz mono 16-bit, the length of voice.wav). Render with: node tools/onyx/render.mjs films/onyx/M-12/R2 --audio round.wav"""
import json, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; SR = 24000
CT = json.load(open(SEG / 'contacts.json')); C = CT['cues']; EV = CT['events']
w = wave.open(str(SEG / 'voice.wav')); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
fx = np.zeros_like(voice); rng = np.random.default_rng(33)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def env(n, a, d): k = np.arange(n) / SR; return np.minimum(1, k / max(a, 1e-4)) * np.exp(-k / d)
def norm(s): return s / (np.abs(s).max() + 1e-9)
def put(t, s, g=1.0):
    i = int(round(t * SR)); j = min(len(fx), i + len(s))
    if 0 <= i < len(fx): fx[i:j] += g * s[:j - i]
def step(heavy):                       # a boot taking weight on gravel: low body + crunch
    n = int(.22 * SR); k = np.arange(n) / SR
    body = np.sin(2 * np.pi * (70 if heavy else 95) * k) * env(n, .002, .05 if heavy else .03)
    crunch = band(rng.standard_normal(n), 900, 5000) * env(n, .001, .025) * (np.abs(band(rng.standard_normal(n), 20, 60)) * 4 + .3)
    return norm(body * (1.4 if heavy else .8) + crunch * .7)
def thud(f0=58, d=.22):                # stone set down on stone
    n = int(.9 * SR); k = np.arange(n) / SR
    s = np.sin(2 * np.pi * f0 * k * (1 - .15 * k)) * env(n, .003, d) + .8 * band(rng.standard_normal(n), 80, 900) * env(n, .002, .06)
    s += .35 * band(rng.standard_normal(n), 1500, 6000) * env(n, .001, .012)
    return norm(s)
def scrape(dur):                       # stone dragged off stone
    n = int(dur * SR); k = np.arange(n) / n
    s = band(rng.standard_normal(n), 250, 2500) * (np.sin(np.pi * k) ** .7) * (.6 + .4 * np.abs(band(rng.standard_normal(n), 8, 30)) * 3)
    return norm(s)
def strain(dur):                       # the stone resisting: a low grinding creak under his grip
    n = int(dur * SR); k = np.arange(n) / SR; u = k / dur
    s = band(rng.standard_normal(n), 60, 400) * (.5 + .5 * np.sin(2 * np.pi * 11 * k) ** 2) * np.minimum(1, u * 6) * np.minimum(1, (1 - u) * 6)
    return norm(s)
def scuff():
    n = int(.12 * SR); return norm(band(rng.standard_normal(n), 600, 4000) * env(n, .004, .03))
def tink(f0=2400, d=.18):              # brass label
    n = int(.5 * SR); k = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * k) * np.exp(-k / (d * dd)) for r, a, dd in [(1, 1, 1), (1.52, .5, .6), (2.31, .3, .4)])
    return norm(s + band(rng.standard_normal(n), 3000, 9000) * env(n, .0005, .004) * 1.2)
def clatter():                         # a brass plate landing flat
    n = int(.35 * SR); s = np.zeros(n)
    for o, g in [(0, 1), (.07, .5), (.11, .3)]:
        i = int(o * SR); m = n - i; s[i:] += g * tink(1500 + 300 * o * 10, .05)[:m] * .7 + g * band(rng.standard_normal(m), 400, 3000) * env(m, .001, .01)
    return norm(s)
def glass_set():
    n = int(.6 * SR); k = np.arange(n) / SR
    return norm(sum(a * np.sin(2 * np.pi * f * k) * np.exp(-k / d) for f, a, d in [(3150, 1, .25), (4720, .6, .15), (6320, .3, .1)]) + .6 * np.sin(2 * np.pi * 140 * k) * env(n, .002, .04))
def shatter():
    n = int(1.4 * SR); s = band(rng.standard_normal(n), 2000, 11000) * env(n, .001, .09) * 1.2
    for _ in range(46):
        o = rng.uniform(0, 1.0) ** 1.6; i = int(o * SR); f = rng.uniform(2800, 7500); m = min(n - i, int(.15 * SR)); kk = np.arange(m) / SR
        s[i:i + m] += rng.uniform(.15, .5) * np.sin(2 * np.pi * f * kk) * np.exp(-kk / .03)
    return norm(s)
def whoosh(dur, lo=300, hi=2500):
    n = int(dur * SR); k = np.arange(n) / n; return norm(band(rng.standard_normal(n), lo, hi) * np.sin(np.pi * k) ** 2)
def clank(f0=310, d=.35):              # iron: lever thrown / mallet struck
    n = int(1.0 * SR); k = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * k) * np.exp(-k / (d * dd)) for r, a, dd in [(1, 1, 1), (2.76, .7, .5), (5.4, .45, .3), (8.93, .25, .15)])
    return norm(s + band(rng.standard_normal(n), 1000, 7000) * env(n, .0005, .01) * 1.5)
def pop():
    n = int(.08 * SR); k = np.arange(n) / SR; f = 1100 * np.exp(-k * 35) + 250; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .025))
def paper(dur=.3):                     # the cut-out turning: a card flipped
    n = int(dur * SR); k = np.arange(n) / n; return norm(band(rng.standard_normal(n), 900, 6000) * np.sin(np.pi * k) ** 3 * (1 + .6 * np.sin(2 * np.pi * 18 * k * dur)))

carrying = lambda t: (C['lift1'] < t < C['place1']) or (C['lift2'] < t < C['place2'])
for e in EV:
    t, kd, who, note = e['t'], e['kind'], e.get('who', ''), e.get('note', '')
    if kd == 'bear' and who.startswith('foot'): put(t, step(carrying(t)), .22 if carrying(t) else .12)
    elif kd == 'touch' and who == 'glass case': put(t, glass_set(), .16)
    elif kd == 'touch' and who.startswith('label'): put(t, tink(2300 + 150 * (len(who) % 4)), .11)
    elif kd == 'force' and who == 'the word':
        put(t - .02, whoosh(.32, 400, 3500), .14); put(t + .2, thud(90, .08), .16)
    elif kd == 'recoil': put(t, shatter(), .24)
    elif kd == 'slip' and who.startswith('labels'):
        for k2, dt in enumerate((.42, .5, .58)): put(t + dt, clatter(), .1)
    elif kd == 'grip': put(t, scuff(), .12)
    elif kd == 'resist' and 'stone' in who:
        r = float(note.split('for ')[1].split(' s')[0]); put(t + .03, strain(r + .1), .1)
    elif kd == 'bear' and note == 'leaves the stack': put(t, scrape(.45), .16); put(t, thud(110, .05), .06)
    elif kd == 'bear' and note == 'overhead': put(t, thud(120, .04), .07)
    elif kd == 'bear' and who == 'wall': put(t, thud(55, .25), .42); put(t + .02, scrape(.2), .06)
    elif kd == 'slip' and who == 'label SLAB': put(t + .32, clatter(), .1)
    elif kd == 'force' and 'lever' in note: put(t - .45, whoosh(.25, 300, 1800), .08); put(t, clank(330, .3), .2)
    elif kd == 'force' and who == 'mallet': put(t, clank(240, .45), .24)
    elif kd == 'turn': put(t + .05, paper(.28), .07)
put(C['cloudIn'], whoosh(.3, 500, 3000), .05); put(C['cloudPop'], pop(), .18)
# the yard: a low wind of dust under everything, so silence is a place and not a hole
n = len(fx); air = band(rng.standard_normal(n), 40, 700) * (.6 + .4 * np.abs(band(rng.standard_normal(n), .05, .4)) * 6)
fx += norm(air) * .018
mix = voice + fx; peak = np.abs(mix).max()
if peak > .95: mix *= .95 / peak
out = wave.open(str(SEG / 'round.wav'), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(SR)
out.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); out.close()
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) + 1e-9)
print('round.wav', round(len(mix) / SR, 3), 's; fx peak', round(float(np.abs(fx).max()), 3), 'voice peak', round(float(np.abs(voice).max()), 3),
      '; rms voice', round(rms(voice), 1), 'dB, fx', round(rms(fx), 1), 'dB')
