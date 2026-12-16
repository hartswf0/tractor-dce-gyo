#!/usr/bin/env python3
"""films/onyx/M-29/R3/build_sound.py — the newly composed score, mixed under the voice, from timeline.json's `score`.

Writes round.wav (24 kHz mono 16-bit, exactly as long as voice.wav); render.mjs encodes it with --audio round.wav.
Every sound is synthesized here with fixed seeds (no recordings; the archive clips are used silent). The voice
(synthetic, Kokoro-82M) is untouched and stays on top. Cues:
  room            low room tone under the narration
  machine         the chain: a thump + ratchet pulse that accelerates (112 -> 168 bpm) and a rising tone: something is coming
  residual        cut dead on "No!"; one ratchet keeps ticking, slowing, through the empty interval
  links           a metal clink per link as the chain is laid out
  crash           a crash per frame landing on the pile
  crash_forward   the DISAGREEMENT: the 1940 bridge film runs backward on screen; the sound is one collapse played forward
                  (groan -> impact + splash -> debris settling -> a second impact as the picture arrives back at whole).
                  Repair after the independent critique: the first version was a train of identical short crashes, which has
                  no direction in time, under footage with no visible reversal; see RUN.md, Repair.
  wind            the storm; from "propels" the machine pulse returns under it, faster
  machine_phrase  the opening pulse again under "progress", one phrase past the voice, then it stops"""
import json, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; SR = 24000
TL = json.load(open(SEG / 'timeline.json')); C = TL['cues']
w = wave.open(str(SEG / 'voice.wav')); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
N = len(voice); fx = np.zeros(N, np.float32); rng = np.random.default_rng(69)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def put(t, s, g=1.0):
    i = int(round(t * SR)); j = min(N, i + len(s))
    if 0 <= i < N: fx[i:j] += g * s[:j - i]
def env(n, a, d): k = np.arange(n) / SR; return np.minimum(1, k / max(a, 1e-4)) * np.exp(-k / d)
def thump():
    n = int(.18 * SR); k = np.arange(n) / SR; s = np.sin(2 * np.pi * (70 * k - 60 * k * k)) * env(n, .002, .06); return s / np.abs(s).max()
def ratchet():
    n = int(.05 * SR); s = band(rng.standard_normal(n), 2500, 7000) * env(n, .0005, .006); return s / np.abs(s).max()
def clink(f0=1900):
    n = int(.5 * SR); k = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f0 * r * k) * np.exp(-k / (.12 / r)) / r for r in (1, 2.76, 5.4)) * env(n, .001, 1)
    return s / np.abs(s).max()
def crash(big=False):
    n = int((1.4 if big else .8) * SR); k = np.arange(n) / SR; nz = rng.standard_normal(n)
    s = band(nz, 150, 6000) * env(n, .002, .25 if big else .14) + band(rng.standard_normal(n), 40, 220) * env(n, .004, .35) * (1.6 if big else .9)
    for _ in range(9 if big else 5):                            # debris bits after the hit
        o = int(rng.uniform(.05, .7 if big else .45) * SR); m = int(.03 * SR)
        if o + m < n: s[o:o + m] += band(rng.standard_normal(m), 1500, 6000) * env(m, .0005, .006) * rng.uniform(.2, .5)
    return s / np.abs(s).max()
def groan(dur):                                                  # steel under load: a slow inharmonic creak that rises, then gives
    n = int(dur * SR); k = np.arange(n) / SR; f = 70 + 40 * (k / k[-1]) ** 1.5 + 6 * np.sin(2 * np.pi * 7 * k); ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(r * ph) / r for r in (1, 2.3, 3.7, 5.1)) * (k / k[-1]) ** 1.2 * (1 + .6 * band(rng.standard_normal(n), 3, 25) / .3)
    return (s / np.abs(s).max()).astype(np.float32)
def collapse():                                                  # impact + splash + settling debris, played forward (2.0 s)
    n = int(2.0 * SR); k = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (48 * k - 9 * k * k)) * env(n, .003, .45) * 1.4                         # the body hitting the water
    hit = band(rng.standard_normal(n), 120, 5000) * env(n, .001, .09) * 1.2                          # the hard transient
    wash = band(rng.standard_normal(n), 300, 6000) * np.minimum(1, k / .04) * np.exp(-k / .7) * .8   # the splash, decaying
    s = boom + hit + wash
    for _ in range(22):                                          # debris settling after the hit, thinning out
        o = int(.15 * SR + rng.exponential(.45) * SR); m = int(.03 * SR)
        if o + m < n: s[o:o + m] += band(rng.standard_normal(m), 1200, 6000) * env(m, .0005, .008) * rng.uniform(.15, .45) * np.exp(-o / SR / .8)
    return (s / np.abs(s).max()).astype(np.float32)
def pulse(t0, t1, b0, b1, g=1.0, tone=True):
    t, beat = t0, 0
    while t < t1:
        x = (t - t0) / max(1e-3, t1 - t0); bpm = b0 + (b1 - b0) * x
        put(t, thump(), .55 * g * (.7 + .3 * x)); put(t + 30 / bpm, ratchet(), .28 * g); put(t + 15 / bpm, ratchet(), .12 * g)
        t += 60 / bpm; beat += 1
    if tone:                                                    # the rising tone of anticipation
        n = int((t1 - t0) * SR); k = np.arange(n) / SR; f = 55 * (1 + 1.0 * (k / k[-1]) ** 2); ph = 2 * np.pi * np.cumsum(f) / SR
        s = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * np.minimum(1, k / .4) * (.25 + .75 * (k / k[-1]) ** 2); put(t0, s.astype(np.float32), .16 * g)

for c in TL['score']:
    a, b = c['t0'], c['t1']
    if c['cue'] == 'room':
        n = int((b - a + .3) * SR); s = band(rng.standard_normal(n), 40, 180) * np.minimum(1, np.arange(n) / SR / .5); put(a, s * np.minimum(1, (n - np.arange(n)) / SR / .3), .12)
    elif c['cue'] == 'machine': pulse(a, b, *c['bpm'])
    elif c['cue'] == 'residual':                                # cut dead; one ratchet keeps ticking, slowing
        for k, dt in enumerate([0.0, .16, .36, .62]): put(a + .06 + dt, ratchet(), .32 * (.85 ** k))
    elif c['cue'] == 'links':
        for k in range(3): put(a + .35 + k * .15, clink(1700 + 160 * k), .16)
        put(C['r_sees'], clink(1200), .22); put(C['r_sees'] + .04, ratchet(), .3)          # the links snap
    elif c['cue'] == 'crash':
        tiles = [C['r_catastrophe'], C['r_catastrophe'] + .45, C['r_piling'], C['r_upon'], C['r_hurls'], C['r_hurls'] + .45, C['r_feet'] - .3, C['r_feet']]
        for t in tiles: put(t + .42, crash(big=(t == C['r_hurls'])), .55 if t == C['r_hurls'] else .32)
    elif c['cue'] == 'crash_forward':                           # the picture reverses; the sound does not
        ev = c['events']; put(ev['groan'], groan(ev['impact'] - ev['groan']), .55)
        put(ev['impact'], collapse(), .8)                       # one forward collapse: hard attack, long decay
        put(ev['impact2'], crash(big=True), .5)                  # the picture arrives at whole; the sound breaks again
        n = int((b - a) * SR); k = np.arange(n) / SR; put(a, band(rng.standard_normal(n), 30, 120) * np.minimum(1, k / .5) * np.exp(-np.maximum(0, k - 2.5) / .6), .2)
    elif c['cue'] == 'wind':
        n = int((b - a + .2) * SR); k = np.arange(n) / SR; nz = rng.standard_normal(n).astype(np.float32)
        lo = band(nz, 80, 900); hi = band(nz, 900, 3000); g = np.minimum(1, k / 1.2) * (.55 + .45 * np.sin(k * 1.3) ** 2) * np.minimum(1, (n / SR - k) / .15)
        put(a, (lo * .9 + hi * .35 * (.5 + .5 * np.sin(k * 3.1))) * g, .5)
        pulse(C['r_propels'], b, 150, 200, g=.55, tone=False)
    elif c['cue'] == 'machine_phrase':
        t, bpm = a + .05, c['bpm'][0]; beats = 0
        while t < b - .05: put(t, thump(), .5); put(t + 30 / bpm, ratchet(), .26); t += 60 / bpm; beats += 1
        put(t, clink(900), .15)                                  # the phrase ends: one last struck note, then silence

mix = voice + fx * (10 ** (-9 / 20))                             # score well under the voice
peak = np.abs(mix).max(); mix = mix / max(1.0, peak / .97)
o = wave.open(str(SEG / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
o.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
vr = np.sqrt(np.mean(voice[voice != 0] ** 2)); fr = np.sqrt(np.mean(fx[np.abs(fx) > 1e-4] ** 2)) * 10 ** (-9 / 20)
print(f'round.wav {N / SR:.3f}s  voice rms {20 * np.log10(vr):.1f} dB  score rms {20 * np.log10(fr):.1f} dB  peak {peak:.2f}')
