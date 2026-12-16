#!/usr/bin/env python3
"""sound.py — M-33 R1: the mechanical cues of the staging, mixed under the untouched synthetic voice into round.wav.

  python3 films/onyx/M-33/R1/sound.py        (after check.mjs has written animatic.json)

Every sound here is NEWLY COMPOSED and SYNTHETIC (numpy noise and resonators, seeded, no samples, no recordings):
  winch  the god lowered on cables (a low drum rumble with a slowing pawl ratchet)
  rail   a tier rolling in on its rail (band-limited rumble with wheel ticks)
  lock   a tier stopping in its slot (a click, a short wooden/metal ring and a low thump; the last one heavier)
  knock  offscreen, as her circle enters (9.20 and 9.38 s): something hard set down on a metal shelf, twice (R2 opens on a
         stone on a rack). REPAIR: louder (0.16 -> 0.24) and moved from 9.68/9.82 s, where it was too late and too quiet.
Times come from animatic.json (plan.js cues resolved against seg.json). The voice is the clock and is not altered.
Writes round.wav (24 kHz mono, as voice.wav) and sound.json (what was placed where, at what level)."""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; SR = 24000
A = json.load(open(D / 'animatic.json'))
w = wave.open(str(D / 'voice.wav')); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768; N = len(voice)
rng = np.random.default_rng(89)

def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def hp(x, fc): return x - onepole_lp(x, fc)
def reson(x, f, q):                      # two-pole resonator (a ringing partial)
    r = np.exp(-np.pi * f / (q * SR)); c = 2 * r * np.cos(2 * np.pi * f / SR); y = np.zeros_like(x); y1 = y2 = 0.0
    for i, v in enumerate(x): y0 = v + c * y1 - r * r * y2; y[i] = y0; y2, y1 = y1, y0
    return y / (np.abs(y).max() + 1e-9)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def winch(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    rum = onepole_lp(onepole_lp(rng.standard_normal(n), 140), 140); rum /= np.abs(rum).max()
    shape = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.05).clip(0)
    out = 0.5 * rum * shape
    tick, k = 0.0, 0                                     # the pawl: ticks that slow as the load settles
    while tick < dur - 0.02:
        i = int(tick * SR); m = min(n - i, int(0.03 * SR)); c = hp(rng.standard_normal(m), 1500) * env(m, 0.0005, 0.004)
        out[i:i + m] += 0.35 * c; k += 1; tick += 0.055 + 0.012 * k
    return out
def rail(dur):
    n = int(dur * SR); t = np.arange(n) / SR; p = t / dur; speed = 6 * p * (1 - p)        # smoothstep velocity
    r = hp(onepole_lp(rng.standard_normal(n), 420), 90); r /= np.abs(r).max()
    out = 0.55 * r * (0.15 + speed) / 1.65
    pos = np.cumsum(speed) / SR * 9                     # wheel ticks: faster when the tier moves faster
    for j in np.where(np.diff(np.floor(pos)) > 0)[0]:
        m = min(n - j, int(0.02 * SR)); out[j:j + m] += 0.18 * (0.3 + speed[j]) * hp(rng.standard_normal(m), 2500) * env(m, 0.0003, 0.003)
    return out
def lock(gain=1.0, low=False):
    n = int(0.45 * SR); click = hp(rng.standard_normal(n), 2000) * env(n, 0.0002, 0.003)
    ring = reson(rng.standard_normal(n) * env(n, 0.0002, 0.002), 1150 if not low else 820, 18) * env(n, 0.0005, 0.045)
    thump = np.sin(2 * np.pi * (85 if not low else 58) * np.arange(n) / SR) * env(n, 0.002, 0.09 if not low else 0.2)
    return gain * (0.6 * click + 0.35 * ring + (0.7 if not low else 1.0) * thump)
def knock(gain=1.0):
    n = int(0.6 * SR); exc = rng.standard_normal(n) * env(n, 0.0001, 0.0015)
    metal = sum(a * reson(exc, f, q) for f, q, a in [(1240, 90, 0.5), (2870, 120, 0.3), (4130, 140, 0.18)]) * env(n, 0.0003, 0.22)
    body = np.sin(2 * np.pi * 140 * np.arange(n) / SR) * env(n, 0.001, 0.03)
    return gain * (0.5 * metal + 0.5 * hp(exc, 800) * 3 + 0.4 * body)

mix = np.zeros(N); placed = []
for s in A['sound']:
    k = s['kind']; x = {'winch': lambda: winch(s['dur']), 'rail': lambda: rail(s['dur']), 'lock': lambda: lock(s.get('gain', 1), s.get('low', False)), 'knock': lambda: knock(s.get('gain', 1))}[k]()
    level = {'winch': 0.10, 'rail': 0.07, 'lock': 0.22, 'knock': 0.24}[k]
    i = int(round(s['t'] * SR)); m = min(len(x), N - i); mix[i:i + m] += level * x[:m]
    placed.append({'kind': k, 't': s['t'], 'frame': round(s['t'] * 24), 'dur': round(len(x) / SR, 3), 'level': level, 'cue': s['at'], 'dt': s['dt']})
out = voice + mix; peak = np.abs(out).max()
if peak > 0.98: out *= 0.98 / peak
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
o = wave.open(str(D / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(pcm.tobytes()); o.close()
def db(x): return round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12), 1)
json.dump({'note': 'newly composed synthetic cues under the synthetic Kokoro-82M voice; voice not altered', 'cues': placed,
           'voice_peak': round(float(np.abs(voice).max()), 3), 'cues_peak': round(float(np.abs(mix).max()), 3), 'mix_peak': round(float(peak), 3),
           'voice_rms_db': db(voice[voice != 0]), 'cues_rms_db_where_present': db(mix[mix != 0])}, open(D / 'sound.json', 'w'), indent=1)
print('round.wav written;', len(placed), 'cues; cue peak %.3f vs voice peak %.3f' % (np.abs(mix).max(), np.abs(voice).max()))
