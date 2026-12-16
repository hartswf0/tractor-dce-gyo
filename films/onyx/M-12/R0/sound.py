#!/usr/bin/env python3
"""films/onyx/M-12/R0/sound.py — R0's sound: the synthetic voice (Kokoro-82M, unchanged) plus a few synthesized sounds placed on the
picture's own cues. Nothing is fetched; every sound here is made from noise and sine partials in numpy.

  node films/onyx/M-12/R0/check.mjs && python3 films/onyx/M-12/R0/sound.py   ->  round.wav (mono, 24 kHz, the voice's length)

- the bell: two strikes of an inharmonic bell at the first frame (the round's name is "Bell"), under the first word.
- depth audio: a bed whose character follows the camera (camera.json): where focus is far (the city) a low, muffled city rumble;
  where it is on the site, a brighter dusty wind. Its level follows how close the camera is to the ground line.
- near-plane passes: a soft air swell when a name card (the plane nearest the lens) crosses the frame.
- the naming: a small wooden tock as each of the Bishop's plaques lands.
- the strike: hammer on stone where the Foreman's swing lands, just after the last word.
Cue times are read from seg.json the same way graph.js reads them (line index + fraction), so a re-voiced line moves them."""
import json, wave
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; SR = 24000
seg = json.load(open(HERE / 'seg.json')); cam = json.load(open(HERE / 'camera.json'))
w = wave.open(str(HERE / 'voice.wav')); assert (w.getnchannels(), w.getframerate()) == (1, SR); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0; w.close()
N = len(voice); t = np.arange(N) / SR; rng = np.random.default_rng(44)
L = {l['i']: l for l in seg['lines']}; cue = lambda i, f: L[i]['t0'] + f * (L[i]['t1'] - L[i]['t0'])
CUE = dict(bishop=cue(1, 0.0), other=cue(1, 0.561), tag1=cue(1, 0.447), tag2=cue(1, 0.478), tag3=cue(1, 0.508), strike=seg['lines'][-1]['t1'] + 0.05)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = ((f >= lo) & (f <= hi)).astype(float)
    m = np.convolve(m, np.hanning(61) / np.hanning(61).sum(), 'same'); return np.fft.irfft(X * m, len(x))
def env_at(arr, fps):                       # per-frame values -> per-sample, linear
    fr = np.arange(len(arr)) / fps; return np.interp(t, fr, arr)
def place(buf, snd, at, gain):
    i = int(at * SR); j = min(N, i + len(snd)); buf[i:j] += gain * snd[:j - i]

out = voice.copy()
# bell: partials of a hand bell (inharmonic ratios), struck twice
def bell(f0=1180.0, dur=2.6):
    tt = np.arange(int(dur * SR)) / SR; s = np.zeros_like(tt)
    for r, a, d in [(1, 1, 1.4), (2.0, .55, .9), (2.76, .5, .7), (5.4, .25, .35), (8.93, .12, .2)]: s += a * np.sin(2 * np.pi * f0 * r * tt) * np.exp(-tt / d)
    s *= np.minimum(1, tt / .002); return s / np.abs(s).max()
place(out, bell(), 0.02, 0.34); place(out, bell(), 0.27, 0.26)
# depth bed
F = np.array(cam['frames']); fps = cam['fps']; D, zF = F[:, 2], F[:, 4]
far = np.clip((zF - 300) / 2500, 0, 1); near = np.clip((1000 - D) / 700, 0, 1) * (1 - far)
wf, wn = env_at(far, fps), env_at(near, fps)
noise = rng.normal(0, 1, N); rumble = band(noise, 30, 260); rumble /= np.abs(rumble).max()
gust = 0.6 + 0.4 * np.interp(t, np.arange(0, t[-1] + 2, 0.7), rng.uniform(0, 1, int((t[-1] + 2) / 0.7) + 1))
wind = band(rng.normal(0, 1, N), 500, 3800) * gust; wind /= np.abs(wind).max()
bed = 0.055 * (0.35 + 0.65 * wf) * rumble + 0.030 * (0.4 + 0.6 * wn) * (1 - 0.7 * wf) * wind
bed *= np.clip(t / 0.4, 0, 1) * np.clip((t[-1] - t) / 0.05, 0, 1)
out += bed
# near-plane passes: the name cards cross the lens
def swell(dur=0.9):
    tt = np.arange(int(dur * SR)) / SR; s = band(rng.normal(0, 1, len(tt)), 300, 2400) * np.sin(np.pi * tt / dur) ** 2; return s / np.abs(s).max()
place(out, swell(), CUE['bishop'] + 0.05, 0.10); place(out, swell(), CUE['other'] + 0.05, 0.10)
# the naming: a wooden tock per plaque
def tock(f=640.0):
    tt = np.arange(int(0.12 * SR)) / SR; s = np.sin(2 * np.pi * f * tt) * np.exp(-tt / .025) + 0.5 * np.sin(2 * np.pi * f * 2.3 * tt) * np.exp(-tt / .012); return s / np.abs(s).max()
for k, f in zip(('tag1', 'tag2', 'tag3'), (600, 700, 820)): place(out, tock(f), CUE[k] + 0.05, 0.16)
# the strike: hammer on stone
tt = np.arange(int(1.2 * SR)) / SR
crack = band(rng.normal(0, 1, len(tt)), 900, 7000) * np.exp(-tt / .018)
thud = np.sin(2 * np.pi * 72 * tt) * np.exp(-tt / .16) + .6 * np.sin(2 * np.pi * 131 * tt) * np.exp(-tt / .09)
ring = .35 * np.sin(2 * np.pi * 1310 * tt) * np.exp(-tt / .28) + .2 * np.sin(2 * np.pi * 2870 * tt) * np.exp(-tt / .15)
grit = band(rng.normal(0, 1, len(tt)), 200, 2500) * np.exp(-tt / .45) * .25
hit = crack / np.abs(crack).max() + thud / np.abs(thud).max() * .9 + ring + grit; hit /= np.abs(hit).max()
place(out, hit, CUE['strike'], 0.62)
pk = np.abs(out).max(); out = out / max(1.0, pk / 0.97)
o = wave.open(str(HERE / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print(json.dumps({'round.wav_s': round(N / SR, 3), 'peak': round(float(np.abs(out).max()), 3), 'voice_rms_db': round(rms(voice), 1), 'bed_rms_db': round(rms(bed), 1),
                  'cues_s': {k: round(v, 2) for k, v in CUE.items()}}))
