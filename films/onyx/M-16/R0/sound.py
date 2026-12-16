#!/usr/bin/env python3
"""films/onyx/M-16/R0/sound.py — round.wav = the synthetic voice (Kokoro-82M, voice.wav, untouched) + newly composed room sound.
All added sound is synthesized here from numbers (no recordings): SCION 74's "recurring short room sound at each entry boundary"
is a wooden card-drawer knock at every boundary in directory.json; paper ticks follow the riffle (board A) and the shuffle (board C)
at the times scene.js moves the cards. Output: round.wav, 24 kHz mono, exactly as long as voice.wav. Run: python3 sound.py"""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; SR = 24000
with wave.open(str(D / 'voice.wav')) as w: assert w.getframerate() == SR and w.getnchannels() == 1; voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
N = len(voice); DIR = json.load(open(D / 'directory.json')); C = DIR['cues']; rng = np.random.default_rng(74); fx = np.zeros(N, np.float32)

def add(sig, t, gain):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N: fx[i:j] += gain * sig[:j - i]
def knock(dur=.22):   # a wooden drawer knock: three damped modes and a short filtered click
    t = np.arange(int(dur * SR)) / SR
    s = .9 * np.sin(2 * np.pi * 168 * t) * np.exp(-t * 38) + .5 * np.sin(2 * np.pi * 431 * t) * np.exp(-t * 60) + .25 * np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 110)
    n = rng.standard_normal(len(t)) * np.exp(-t * 400); n = np.convolve(n, np.ones(6) / 6, 'same'); return (s + .6 * n) / 1.6
def tick(dur=.018):   # a paper card edge: high-passed noise burst
    t = np.arange(int(dur * SR)) / SR; n = rng.standard_normal(len(t)); n = n - np.convolve(n, np.ones(4) / 4, 'same'); return n * np.exp(-t * 260) * .5
def ease_io(x): return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def key(t, ks):
    if t <= ks[0][0]: return ks[0][1]
    for (t0, v0), (t1, v1) in zip(ks, ks[1:]):
        if t <= t1: return v0 + (v1 - v0) * ease_io((t - t0) / (t1 - t0))
    return ks[-1][1]

for b in DIR['boundaries']: add(knock(), max(0.0, b['t']), .26)           # entry boundaries (0.0 = the drawer opens)
ks = [(C['riffle'] - .05, 0), (C['riffle'] + .3, 1), (C['riffle'] + 1.0, 1), (C['scholars'] - .02, 10)]   # board A riffle, as in scene.js
prev = 0
for i in range(int(C['riffle'] * 1000) - 60, int(C['scholars'] * 1000)):
    r = key(i / 1000, ks)
    if int(r + 1e-6) > prev: prev = int(r + 1e-6); add(tick(), i / 1000, .22)
t = C['shuffling']                                                       # board C shuffle: ticks thin out as the match nears
while t < C['match']:
    sp = 1 - .75 * min(1, max(0, (t - C['until']) / (C['match'] - C['until']))); add(tick(), t, .12 + .08 * rng.random()); t += 1 / (24 * sp)
add(knock(.3), C['match'] + .4, .2)                                      # the matching card lands
add(knock(), C['standard'] + .05, .14); add(knock(), C['zero'], .12)     # the template card and the ZERO stamp land
out = voice + fx; peak = np.abs(out).max(); out = out / peak * .97 if peak > .97 else out
with wave.open(str(D / 'round.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print(f'round.wav {N / SR:.3f}s, fx peak {np.abs(fx).max():.2f}, mix peak {peak:.2f}')
