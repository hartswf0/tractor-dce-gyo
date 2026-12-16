#!/usr/bin/env python3
"""sfx.py - the round's sound: voice.wav (synthetic Kokoro-82M narration) plus foley synthesized here in numpy from cues.json.
No recordings from outside. Writes round.wav (24 kHz mono, same length as voice.wav). Run after `node cues.mjs`."""
import json, wave, numpy as np, os
H = os.path.dirname(os.path.abspath(__file__)); SR = 24000
w = wave.open(os.path.join(H, 'voice.wav')); n = w.getnframes(); voice = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768
rng = np.random.default_rng(38); fx = np.zeros(n, np.float32)
def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, a):  # one-pole low-pass, a in (0,1): smaller = darker
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def hp(x, a): return x - lp(x, a)
def env(d, att, dec): t = t_(d); return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / dec)
def thud(d, f0, dec, noise=0.5, dark=0.04):
    t = t_(d); f = f0 * (1 + 0.6 * np.exp(-t / 0.03)); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, dec)
    return s + noise * lp(rng.standard_normal(len(t)), dark) * env(d, 0.001, dec * 0.6) * 4
def scuff(d, dark=0.25, dec=0.05): return hp(lp(rng.standard_normal(int(d * SR)), dark), 0.02) * env(d, 0.004, dec)
def mixp(a, b):
    m = np.zeros(max(len(a), len(b)), np.float64); m[:len(a)] += a; m[:len(b)] += b; return m
def clack(): t = t_(0.12); return (np.sin(2 * np.pi * 820 * t) + 0.6 * np.sin(2 * np.pi * 1390 * t) + 0.3 * np.sin(2 * np.pi * 2210 * t)) * env(0.12, 0.0005, 0.018)
def bell():
    t = t_(2.6); base = 720; s = sum(a * np.sin(2 * np.pi * base * r * t) * np.exp(-t / dd) for r, a, dd in [(1, 1, 1.2), (2.76, 0.5, 0.6), (5.40, 0.25, 0.3), (8.93, 0.12, 0.15), (0.5, 0.3, 1.6)])
    return s * np.minimum(1, t / 0.001)
def rustle(d): x = hp(lp(rng.standard_normal(int(d * SR)), 0.35), 0.05); m = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t_(d))); return x * m * np.sin(np.pi * t_(d) / d)
def swish(d):
    t = t_(d); x = rng.standard_normal(len(t)); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): a = 0.03 + 0.5 * (i / len(x)); s += a * (v - s); y[i] = s
    return hp(y, 0.03) * np.sin(np.pi * t / d) ** 2
def breath(d): t = t_(d); return (hp(lp(rng.standard_normal(len(t)), 0.18), 0.04) * 0.7 + 0.25 * np.sin(2 * np.pi * 330 * t) * lp(rng.standard_normal(len(t)), 0.01) * 6) * np.sin(np.pi * t / d) ** 2
SND = {
  'hand': lambda s: 0.22 * s * thud(0.35, 62, 0.09, 0.6), 'knee': lambda s: 0.18 * s * thud(0.3, 52, 0.08, 0.5),
  'slam': lambda s: mixp(0.28 * thud(1.4, 38, 0.35, 1.2, 0.02), 0.12 * scuff(1.0, 0.5, 0.25)), 'collapse': lambda s: mixp(0.22 * thud(1.0, 44, 0.22, 1.0, 0.03), 0.08 * scuff(0.6, 0.4, 0.15)),
  'step': lambda s: 0.10 * scuff(0.12, 0.3, 0.035), 'trip': lambda s: mixp(0.14 * scuff(0.25, 0.35, 0.07), 0.08 * thud(0.2, 90, 0.05, 0.3)),
  'pound': lambda s: mixp(0.2 * s * thud(0.6, 48, 0.14, 0.9, 0.03), 0.05 * scuff(0.3, 0.4, 0.08)),
  'kneel': lambda s: 0.14 * thud(0.3, 70, 0.07, 0.6), 'clack': lambda s: 0.10 * clack(), 'bell': lambda s: 0.16 * bell(),
  'grind': lambda s: 0.10 * scuff(0.45, 0.2, 0.18), 'rustle': lambda s: 0.06 * rustle(1.0), 'swish': lambda s: 0.12 * swish(0.4), 'grab': lambda s: 0.05 * scuff(0.08, 0.5, 0.02),
  'blink': lambda s: 0.04 * clack()[:1200], 'scrape': lambda s: 0.07 * scuff(0.42, 0.25, 0.2) * (1 + 0.8 * np.sin(2 * np.pi * 23 * t_(0.42))), 'breath': lambda s: 0.06 * s * breath(0.5),
}
cues = json.load(open(os.path.join(H, 'cues.json')))['cues']
for c in cues:
    s = SND[c['kind']](c['size']).astype(np.float32); i = int(c['t'] * SR)
    if i >= n: continue
    m = min(len(s), n - i); fx[i:i + m] += s[:m]
# a low dust wind under everything, edges kept continuous for hard cuts
wind = lp(lp(rng.standard_normal(n), 0.01), 0.05).astype(np.float32); wind *= 0.008 / (np.std(wind) + 1e-9) * (0.8 + 0.2 * np.sin(2 * np.pi * np.arange(n) / SR / 7.0))
fx += wind
# keep the narration on top: duck the foley under the voice envelope
ve = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode='same'); duck = 1 - 0.45 * np.clip(ve / (ve.max() + 1e-9) * 3, 0, 1)
mix = voice + 0.6 * fx * duck
peak = np.abs(mix).max(); mix = mix / peak * 0.89 if peak > 0.89 else mix
out = wave.open(os.path.join(H, 'round.wav'), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(SR); out.writeframes((mix * 32767).astype(np.int16).tobytes()); out.close()
print(f'round.wav {n / SR:.3f}s  cues {len(cues)}  voice rms {np.sqrt(np.mean(voice**2)):.4f}  foley rms {np.sqrt(np.mean(fx**2)):.4f}  peak {np.abs(mix).max():.3f}')
