#!/usr/bin/env python3
"""sfx.py — the round's sound: the synthetic voice track (voice.wav, Kokoro-82M) plus contact and servo sounds made in code
from the rig's own timeline (contacts.json) and hand motion (curves.csv), both written by test_rig.mjs. Writes round.wav
(mono, 24 kHz, the exact length of voice.wav). Nothing is sampled from outside: every effect below is synthesized here.
  servo   whine + filtered noise whose loudness and pitch follow the claw's speed (curves.csv), strained while bearing the red block
  strike  the claw meeting the green cube: low knock + inharmonic metal partials           grip   two latch clicks + short squeal
  thud    the green cube set on the wooden table: damped low body + short noise burst       release  one latch click
  wake    relay click + rising power whine as the eye lights          rest  falling whine as the Golem settles
Everything is ducked under the voice (ducking follows seg.json's loudness envelope)."""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; SR = 24000
w = wave.open(str(D / 'voice.wav')); N = w.getnframes(); voice = np.frombuffer(w.readframes(N), np.int16).astype(np.float32) / 32768; w.close()
seg = json.load(open(D / 'seg.json')); C = json.load(open(D / 'contacts.json')); cues = C['cues']; g = C['grips']
cur = np.genfromtxt(D / 'curves.csv', delimiter=',', names=True)
rng = np.random.default_rng(7); out = np.zeros(N, np.float32); tt = np.arange(N) / SR

def at(t, sig, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: out[i:j] += gain * sig[:j - i]
def env(n, a, d):  # attack (s), exponential decay time constant (s)
    x = np.arange(n) / SR; return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / d)
def lp(x, k):      # one-pole low-pass, k in (0,1)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
def click(dur=0.012, f=3200):
    n = int(dur * SR); return (0.3 * rng.normal(0, 1, n) * env(n, 0.0005, 0.003) + np.sin(2 * np.pi * f * np.arange(n) / SR) * env(n, 0.0005, 0.004)).astype(np.float32)
def metal(dur, base, partials=(1, 1.47, 2.09, 2.76, 3.9), decay=0.25):
    n = int(dur * SR); x = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * base * p * x + p) * np.exp(-x / (decay / p ** 0.5)) / p for p in partials); return s.astype(np.float32)

# servo: driven by the claw's speed, frame by frame
hx, hy = cur['hand_x'], cur['hand_y']; sp = np.r_[0, np.hypot(np.diff(hx), np.diff(hy))] * seg['fps']   # page px / s
sp = np.convolve(sp, np.ones(3) / 3, 'same'); ft = cur['t']
spd = np.interp(tt, ft, sp); amp = np.clip(spd / 900, 0, 1) ** 0.8
load = np.where(tt > g['redLift'], 1.0, 0.0) * np.clip((tt - g['redLift']) / 0.3, 0, 1) * np.clip((cues['rest'] + 0.8 - tt) / 0.8, 0, 1)
pitch = 170 + 260 * np.clip(spd / 1200, 0, 1) + 90 * load
ph = 2 * np.pi * np.cumsum(pitch) / SR
whine = np.sin(ph) * 0.5 + 0.25 * np.sin(2 * ph + 0.3) + 0.12 * np.sign(np.sin(3 * ph))
grind = lp(rng.normal(0, 1, N).astype(np.float32), 0.18)
out += (0.045 * whine + 0.03 * grind) * np.maximum(amp, 0.55 * load)
# wake: relay click, power whine rising as the eye lights
at(cues['wake'], click(0.02, 2200), 0.22)
n = int(1.3 * SR); x = np.arange(n) / SR; f = 90 + 520 * (x / 1.3) ** 1.5
at(cues['wake'] + 0.02, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / 0.2) * np.exp(-np.maximum(0, x - 1.0) / 0.15)).astype(np.float32), 0.07)
# scan: a faint high sweep while the eye crosses the table
n = int((cues['scanEnd'] - cues['scan']) * SR); x = np.arange(n) / SR; f = 1400 + 500 * np.sin(np.pi * x / x[-1])
at(cues['scan'] + 0.1, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / x[-1]) ** 2).astype(np.float32), 0.02)
# strike: the reach meets the green cube
n = int(0.7 * SR); x = np.arange(n) / SR
knock = (np.sin(2 * np.pi * 95 * x) * np.exp(-x / 0.07) + lp(rng.normal(0, 1, n).astype(np.float32), 0.25) * np.exp(-x / 0.02)).astype(np.float32)
for k, tb in enumerate(C['strikes']):
    gk = 1.0 if k == 0 else 0.6
    at(tb, knock, 0.4 * gk); at(tb, metal(0.7, 610 + 40 * k, decay=0.22), 0.16 * gk); at(tb + 0.004, click(0.015, 2600), 0.35 * gk)
# grips: two latch clicks and a short squeal; release: one click
for tg in (g['green'], g['red']):
    at(tg - 0.02, click(), 0.4); at(tg + 0.07, click(0.01, 4100), 0.3)
    n = int(0.22 * SR); x = np.arange(n) / SR; at(tg + 0.02, (np.sin(2 * np.pi * (900 + 600 * x / 0.22) * x) * env(n, 0.01, 0.08)).astype(np.float32), 0.06)
at(g['release'], click(0.012, 2800), 0.35)
# thud: wood on wood when the green cube lands
n = int(0.5 * SR); x = np.arange(n) / SR
thud = (np.sin(2 * np.pi * 140 * x) * np.exp(-x / 0.06) + 0.6 * np.sin(2 * np.pi * 233 * x) * np.exp(-x / 0.035) + lp(rng.normal(0, 1, n).astype(np.float32), 0.35) * np.exp(-x / 0.015)).astype(np.float32)
at(g['place'], thud, 0.32)
# the red block leaves the table: a scrape-free lift, a creak of strain
n = int(0.5 * SR); x = np.arange(n) / SR; at(g['redLift'], (lp(rng.normal(0, 1, n).astype(np.float32), 0.08) * np.sin(np.pi * x / 0.5) * (1 + 0.5 * np.sin(2 * np.pi * 23 * x))).astype(np.float32), 0.25)
# rest: falling whine, then quiet
n = int(1.4 * SR); x = np.arange(n) / SR; f = 520 * np.exp(-x / 0.6) + 70
at(cues['rest'] + 0.05, (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / 0.05) * np.exp(-x / 0.5)).astype(np.float32), 0.07)
# duck under the voice, then mix
ve = np.interp(tt, np.arange(len(seg['env_all'])) / seg['fps'], seg['env_all'])
sfx = out * (1 - 0.45 * np.clip(ve, 0, 1))
mix = voice + sfx; peak = np.max(np.abs(mix))
if peak > 0.98: mix *= 0.98 / peak
o = wave.open(str(D / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
print('round.wav', N, 'samples', f'voice peak {np.max(np.abs(voice)):.2f}', f'sfx peak {np.max(np.abs(sfx)):.2f}', f'sfx rms {np.sqrt(np.mean(sfx ** 2)):.4f}')
