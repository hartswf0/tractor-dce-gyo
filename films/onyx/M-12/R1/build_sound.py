#!/usr/bin/env python3
"""films/onyx/M-12/R1/build_sound.py — the impact track, synthesized in code from timeline.json, mixed under the voice.

Writes round.wav (24 kHz mono 16-bit, exactly as long as voice.wav), which render.mjs encodes with --audio round.wav and
assemble.py prefers over voice.wav when it joins the film. No outside recordings: every sound is made here, deterministic
(fixed seeds). The voice (synthetic, Kokoro-82M) is untouched and stays on top: effects peak about 10 dB under it.
  finger lands on stone  -> 'tok' (wood-block knock: band of noise + short low body)
  plaque snaps on        -> brass 'tink' (click + three inharmonic partials)
  arm swing / windmill   -> paper whoosh / whirr
  child emerges          -> cork pop
  gilt frame drops       -> heavy clunk + a small museum bell; the label -> one more tink"""
import json, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; SR = 24000
TL = json.load(open(SEG / 'timeline.json'))
w = wave.open(str(SEG / 'voice.wav')); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
fx = np.zeros_like(voice); rng = np.random.default_rng(12)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def put(t, s, g=1.0):
    i = int(round(t * SR)); j = min(len(fx), i + len(s));
    if 0 <= i < len(fx): fx[i:j] += g * s[:j - i]
def env(n, a, d): k = np.arange(n) / SR; return np.minimum(1, k / max(a, 1e-4)) * np.exp(-k / d)
def tok():
    n = int(0.12 * SR); k = np.arange(n) / SR
    s = band(rng.standard_normal(n), 900, 3200) * env(n, 0.0008, 0.018) * 0.9 + np.sin(2 * np.pi * 190 * k * (1 - 0.6 * k)) * env(n, 0.001, 0.035) * 0.8
    return s / np.abs(s).max()
def tink(f0=2350):
    n = int(0.45 * SR); k = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * k) * np.exp(-k / d) for r, a, d in [(1, 1, .16), (1.47, .55, .1), (2.09, .35, .07)])
    s += band(rng.standard_normal(n), 3000, 9000) * env(n, 0.0005, 0.004) * 1.5
    return s / np.abs(s).max()
def whoosh(dur=0.25, lo=400, hi=2200):
    n = int(dur * SR); k = np.arange(n) / n; s = band(rng.standard_normal(n), lo, hi) * np.sin(np.pi * k) ** 2; return s / np.abs(s).max()
def whirr(dur):
    n = int(dur * SR); k = np.arange(n) / SR; s = band(rng.standard_normal(n), 300, 2500) * (0.55 + 0.45 * np.sin(2 * np.pi * (6 + 10 * k / dur) * k))
    s *= np.sin(np.pi * k / dur) ** 1.5; s += 0.4 * np.sin(2 * np.pi * (260 + 500 * (k / dur) ** 2) * k) * np.sin(np.pi * k / dur); return s / np.abs(s).max()
def pop():
    n = int(0.09 * SR); k = np.arange(n) / SR; f = 900 * np.exp(-k * 30) + 220; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.03); return s / np.abs(s).max()
def clunk():
    n = int(0.5 * SR); k = np.arange(n) / SR
    s = np.sin(2 * np.pi * 68 * k) * env(n, 0.002, 0.12) + band(rng.standard_normal(n), 150, 1800) * env(n, 0.001, 0.03) * 0.7; return s / np.abs(s).max()
def bell():
    n = int(1.6 * SR); k = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * 784 * r * k) * np.exp(-k / d) for r, a, d in [(1, 1, .7), (2.0, .5, .45), (2.76, .35, .3), (5.4, .15, .12)]); return s / np.abs(s).max()

G = dict(tok=0.30, tink=0.17, whoosh=0.07, whirr=0.11, pop=0.22, clunk=0.42, bell=0.11)
prev = None
for b in TL['beats']:
    op, t = b['op'], b.get('t')
    if op in ('raise', 'point', 'land'):
        tr = b.get('travel', 0.3); put(t - tr, whoosh(tr + 0.05), G['whoosh'])
        if op == 'land': put(t, tok(), G['tok'])
        if op == 'land' and b.get('name'): put(t + 0.035, tink(2350 + 90 * (sum(map(ord, b['target'])) % 5)), G['tink'])
    elif op == 'name': put(t, tink(2350), G['tink'] * 1.2)
    elif op == 'spin': put(b['t0'], whirr(b['t1'] - b['t0'] + 0.1), G['whirr'])
    elif op == 'emerge': put(t - 0.06, pop(), G['pop'])
    elif op == 'necklace':
        for i, u in enumerate(np.linspace(b['t0'], b['t1'], 5)): put(u, tink(3100 + 220 * i), G['tink'] * 0.35)
    elif op == 'eyes': put(t, tink(4200), G['tink'] * 0.3)
    elif op == 'frame':
        put(t, clunk(), G['clunk']); put(t + 0.02, bell(), G['bell'])
        lab = max(t + 3 / 24, TL['phrases'][-1]['t1'] + 1 / 24); put(lab, tink(2600), G['tink'])
mix = voice + fx; peak = np.abs(mix).max()
if peak > 0.95: mix *= 0.95 / peak
out = wave.open(str(SEG / 'round.wav'), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(SR)
out.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); out.close()
print('round.wav', len(mix) / SR, 's; fx peak', round(float(np.abs(fx).max()), 3), 'voice peak', round(float(np.abs(voice).max()), 3))
