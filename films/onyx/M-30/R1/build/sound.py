#!/usr/bin/env python3
"""build/sound.py — the sound editor's pass: voice.wav + synthesized punctuation -> round.wav (24 kHz mono, same length).
Every event sits on the same cue the picture uses (cues.json, as offsets from seg.json line starts), so a re-voiced line
moves picture and sound together. All sounds are made here from noise and sine waves (no outside recordings).
  shutter  : two-part mechanical click (blade + mirror) on each of the three camera clicks
  fwip     : a print leaving (band-passed noise sweep)          slap : a print hitting the wall (low thump + paper)
  rip  : the cave mouth torn off as a print
  ratchet  : the film's shutter closing on 'I was here', clunk on 'here', ticks as it reopens
Also prints the measured voice onsets (RMS, 20 ms) so cues.json can be checked against the voice."""
import json, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parents[1]
seg = json.load(open(SEG / 'seg.json')); cj = json.load(open(SEG / 'cues.json'))
line = {l['i']: l for l in seg['lines']}
C = {k: line[v[0]]['t0'] + v[1] for k, v in cj.items() if isinstance(v, list)}
HOLD = 4 / 24; C['land2'] = C['real'] + 0.45
w = wave.open(str(SEG / 'voice.wav')); sr = w.getframerate(); n = w.getnframes()
voice = np.frombuffer(w.readframes(n), np.int16).astype(np.float32) / 32768
rng = np.random.default_rng(30); out = np.zeros(n, np.float32)
def at(t, x, g):
    i = int(round(t * sr)); j = min(n, i + len(x)); out[i:j] += g * x[:j - i]
def env(L, a, d):  # attack, decay seconds
    tt = np.arange(L) / sr; return np.minimum(1, tt / max(a, 1e-4)) * np.exp(-tt / d)
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def noise(dur): return rng.standard_normal(int(dur * sr)).astype(np.float32)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def shutter():
    a = norm(bp(noise(0.03), 2500, 7000)) * env(int(0.03 * sr), 0.0005, 0.004)
    b = norm(bp(noise(0.06), 700, 3000)) * env(int(0.06 * sr), 0.001, 0.012)
    tt = np.arange(int(0.06 * sr)) / sr; ping = np.sin(2 * np.pi * 3100 * tt) * np.exp(-tt / 0.01)
    x = np.zeros(int(0.12 * sr)); x[:len(a)] += a; k = int(0.05 * sr); x[k:k + len(b)] += b + 0.3 * ping; return x
def fwip(dur=0.22):
    x = noise(dur); L = len(x); seg_ = [bp(x[i:i + 256], 600 + 3000 * i / L, 1400 + 4000 * i / L) for i in range(0, L - 256, 256)]
    y = np.concatenate(seg_); y = norm(y) * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 2; return y
def slap():
    tt = np.arange(int(0.16 * sr)) / sr; thump = np.sin(2 * np.pi * (95 - 40 * tt / 0.16) * tt) * np.exp(-tt / 0.045)
    paper = norm(bp(noise(0.16), 1200, 6000)) * np.exp(-tt / 0.012); return 0.8 * thump + 0.5 * paper
def pop():
    tt = np.arange(int(0.09 * sr)) / sr; f = 280 + 900 * tt / 0.09; return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * tt / 0.09)
def rip(dur=0.3):
    tt = np.arange(int(dur * sr)) / sr; am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * tt + 3 * np.sin(2 * np.pi * 7 * tt)))
    return norm(bp(noise(dur), 900, 5500)) * am * np.minimum(1, tt / 0.02) * np.exp(-tt / 0.18)
def tick(): return norm(bp(noise(0.02), 1800, 6000)) * env(int(0.02 * sr), 0.0003, 0.003)
def clunk():
    tt = np.arange(int(0.35 * sr)) / sr; low = np.sin(2 * np.pi * 58 * tt) * np.exp(-tt / 0.09)
    return 0.9 * low + 0.6 * norm(bp(noise(0.35), 300, 2500)) * np.exp(-tt / 0.025)
for k in ['click1', 'real', 'pro']: at(C[k], shutter(), 0.32)
at(C['click1'] + HOLD, fwip(), 0.10); at(C['have'], slap(), 0.30)
at(C['real'] + HOLD + 0.02, fwip(), 0.09); at(C['land2'], slap(), 0.26)
at(C['pro'] + HOLD - 0.05, rip(), 0.20); at(C['ex'], slap(), 0.2)
for i in range(7): at(C['irisgo'] + i * (C['here'] - C['irisgo']) / 7, tick(), 0.16)
at(C['here'], clunk(), 0.16); at(C['here'], shutter(), 0.14)
for i in range(5): at(C['here'] + 0.1 + i * 0.05, tick(), 0.10)
at(C['here'] + 0.34, slap(), 0.12)                                        # the last print settles on its pin
mix = voice + out; peak = np.abs(mix).max()
if peak > 0.97: mix *= 0.97 / peak
o = wave.open(str(SEG / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
o.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
hop = int(sr * 0.02); r = np.array([np.sqrt((voice[i:i + hop] ** 2).mean()) for i in range(0, n - hop, hop)]); on = (r > 0.1 * r.max()).astype(int)
print('voice onsets (s):', [round(i * 0.02, 2) for i in range(1, len(on)) if on[i] and not on[i - 1]])
print('cues (s):', {k: round(v, 3) for k, v in C.items()})
print('round.wav', round(n / sr, 3), 's  sfx peak', round(float(np.abs(out).max()), 3), ' voice peak', round(float(np.abs(voice).max()), 3))
