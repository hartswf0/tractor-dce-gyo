#!/usr/bin/env python3
"""films/onyx/M-17/R1/sfx.py — round.wav: the synthetic voice (voice.wav, untouched) plus the machine's own sounds, all synthesized
here from the grammar's events (node events.mjs), so every sound has a cause on screen:
  disc teeth crossing the pawl → ratchet ticks (they run together into the whir when the discs spin fast)
  split → paper snap · enter/lock → clack · drop/swap → paper tick · lock of the row ("Click") → heavy clack + thunk
  merge ("Whir") → motor hum under the ratchet · emit ("A story is born") → paper feed, then a small bell when the strip lands
  exit of the muse → an airy breath · shot A: a glint on "Behold", a thump at the cut.
Run from the repository root: python3 films/onyx/M-17/R1/sfx.py"""
import json, subprocess, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; SR = 24000
ev = json.loads(subprocess.check_output(['node', str(SEG / 'events.mjs')]))
w = wave.open(str(SEG / 'voice.wav')); assert w.getframerate() == SR and w.getnchannels() == 1
voice = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768; N = len(voice)
out = np.zeros(N, np.float32); rng = np.random.default_rng(43); C = ev['C']
def add(t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x));
    if 0 <= i < N: out[i:j] += g * x[:j - i]
def env(n, a=0.002, d=0.05):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def reson(x, f, q=8):   # two-pole resonator
    r = np.exp(-np.pi * f / (q * SR)); c = 2 * r * np.cos(2 * np.pi * f / SR); y = np.zeros_like(x)
    for i in range(len(x)): y[i] = x[i] + c * (y[i - 1] if i else 0) - r * r * (y[i - 2] if i > 1 else 0)
    return y / (np.abs(y).max() + 1e-9)
def tick(f):  n = int(0.012 * SR); return reson(rng.normal(0, 1, n) * env(n, 0.0005, 0.002), f, 12) * env(n, 0.0005, 0.004)
def clack(f=1100, d=0.05):
    n = int(0.12 * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) * env(n, 0.0008, d * 0.5) + 0.6 * reson(rng.normal(0, 1, n) * env(n, 0.0005, 0.004), 2400, 6) * env(n, 0.0005, 0.01)
    return x / np.abs(x).max()
def snap():   n = int(0.04 * SR); x = np.diff(rng.normal(0, 1, n + 1)) * env(n, 0.0005, 0.008); return x / np.abs(x).max()
def thunk():  n = int(0.3 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (120 * t - 60 * t * t)) * env(n, 0.002, 0.08)
def bell(f=660):
    n = int(1.3 * SR); t = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (0.5 / m)) for m, a in [(1, 1), (1.5, .5), (2.0, .35), (3.01, .15)]); return x / np.abs(x).max() * env(n, 0.003, 10)
def noise_band(dur, lo, hi):
    n = int(dur * SR); X = np.fft.rfft(rng.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; x = np.fft.irfft(X, n); return x / np.abs(x).max()
T1, T2 = tick(3400), tick(2900)
for t in ev['teeth']['F']: add(t, T1, 0.035)
for t in ev['teeth']['A']: add(t, T2, 0.035)
for r in ev['rules']:
    if r['op'] == 'split': add(r['t'], snap(), 0.07)
    if r['op'] == 'enter': add(r['t'], clack(1150 if r['node'] in ('jaguar', 'coyote', 'mil') else 950), 0.16)
    if r['op'] in ('drop',): add(r['t'], snap(), 0.05)
    if r['op'] == 'replace': add(r['t'], clack(1500, 0.03), 0.08)
    if r['op'] == 'lock': add(r['t'] + 0.06, clack(800, 0.08), 0.22); add(r['t'] + 0.06, thunk(), 0.2)
    if r['op'] == 'merge':
        d = r['t'] - r['t0'] + 0.3; n = int(d * SR); tt = np.arange(n) / SR; f0 = 90 + 90 * np.minimum(1, tt / 0.25)
        hum = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f0 * 2) / SR)
        hum = np.convolve(hum, np.ones(24) / 24, 'same') * np.minimum(1, tt / 0.06) * np.minimum(1, (d - tt) / 0.15); add(r['t0'], hum / np.abs(hum).max(), 0.07)
    if r['op'] == 'emit':
        d = r['t'] - r['t0']; x = noise_band(d, 1500, 6000); tt = np.arange(len(x)) / SR; x *= (0.6 + 0.4 * np.sin(2 * np.pi * 26 * tt)) * np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.1)
        add(r['t0'], x, 0.05); add(r['t'], bell(660), 0.07)
    if r['op'] == 'exit':
        d = 0.9; x = noise_band(d, 200, 1400); tt = np.arange(len(x)) / SR; add(r['t'] - 0.3, x * np.sin(np.pi * tt / d) ** 2, 0.06)
add(C['behold'] + 0.35, bell(1320) * 0.6, 0.035)          # the card's glint
add(C['cut'], thunk(), 0.12)                              # the cut to the machine
mix = voice + out; pk = np.abs(mix).max(); mix *= min(1.0, 0.89 / pk)
w = wave.open(str(SEG / 'round.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f'round.wav {N / SR:.3f}s · voice {db(voice):.1f} dBFS rms · sfx {db(out):.1f} dBFS rms · peak scale {min(1.0, 0.89 / pk):.2f}')
