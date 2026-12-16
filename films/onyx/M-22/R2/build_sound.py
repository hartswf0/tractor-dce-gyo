#!/usr/bin/env python3
"""films/onyx/M-22/R2/build_sound.py — the effects track for R2, synthesized here with numpy (no recordings), mixed under the voice.
Cue times and the per-frame circuit state come from probe.json, which probe.mjs computes with the scene's own rig.js:
the circuit you see is the circuit you hear. Run after probe.mjs:
    node films/onyx/M-22/R2/probe.mjs && python3 films/onyx/M-22/R2/build_sound.py      -> round.wav (24 kHz mono, as long as voice.wav)
Sound plan (each event tied to what is on screen):
  stage 8  soft neon bed on the Visualizer's side; tag typing ticks; tablet glow swell on "glowing"; harmonic plucks while
           "lines and shapes dance" (the Whitney figure: partials k·f0, one per dot ring); a low thump + balloon pop on "You are blind.";
           three dry paper stamps on R, C, V; on "never hearing the song" the bed is pulled out: silence under the voice.
  stage 3  glass tap on "taps"; the pulse whooshes along the fibres; power-up rise as the circuit comes to life; one blip per
           graph as each grows; then the circuit itself is heard: a quiet tone at 110 Hz × f/fc (its pitch is the slider),
           loudness ∝ |H| (the capacitor voltage) — dragging up raises the pitch and the low-pass takes it down;
           a click on grab and release; a crackle on every glitch spike; a resolving chord on "understanding".
"""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; SR = 24000; rng = np.random.default_rng(2222)
w = wave.open(str(D / 'voice.wav')); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; N = len(voice)
pj = json.load(open(D / 'probe.json')); C = pj['cues']; F = np.array(pj['frames'], np.float64)   # t, f_disp, mag, phase, glitch, grip
fx = np.zeros(N, np.float32); tt = np.arange(N) / SR

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x)).astype(np.float32)
def put(t, sig, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N and j > max(i, 0): fx[max(i, 0):j] += g * sig[max(0, -i):j - i]
def env(n, a=.005, r=None):
    e = np.ones(n, np.float32); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    if r: e *= np.exp(-np.arange(n) / (r * SR)); return e
    nr = max(1, n // 4); e[-nr:] *= np.linspace(1, 0, nr); return e
def tone(f, d, r=.2, partials=((1, 1),)):
    n = int(d * SR); t = np.arange(n) / SR; s = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in partials); return (s * env(n, .002, r)).astype(np.float32)
def noise_swell(t0, t1, lo, hi, g, shape='rise'):
    n = int((t1 - t0) * SR); x = band(rng.standard_normal(n).astype(np.float32), lo, hi); u = np.linspace(0, 1, n)
    e = {'rise': u ** 2, 'fall': (1 - u) ** 2, 'arc': np.sin(np.pi * u)}[shape]; put(t0, x * e, g)
def click(f=3000, d=.03, g=.1): x = band(rng.standard_normal(int(d * SR)).astype(np.float32), f * .5, f * 2) * env(int(d * SR), .0005, d / 5); return x / (np.abs(x).max() + 1e-9) * g
def at(t): return int(t * SR)
cut = C['cut3']

# ---- stage 8 ------------------------------------------------------------------------------------------------------------
bed = (np.sin(2 * np.pi * 110 * tt) * .5 + np.sin(2 * np.pi * 164.8 * tt) * .35 + np.sin(2 * np.pi * 220.5 * tt) * .25) * (1 + .25 * np.sin(2 * np.pi * .3 * tt))
bed_g = np.clip(tt / 1.5, 0, 1) * (1 - np.clip((tt - (C['song'] - 1.2)) / 0.8, 0, 1))          # "never hearing the song": the bed leaves
bed_g[at(cut):] = 0; fx += (.012 * bed * bed_g).astype(np.float32)
put(C['stands'] - .05, band(rng.standard_normal(int(.5 * SR)).astype(np.float32), 60, 400) * env(int(.5 * SR), .01, .12), .12)
for key in ('geometric', 'interactive'):
    for k in range(17): put(C[key] + k / 34, click(4200, .012, 1), .06)
noise_swell(C['glowing'] - .3, C['glowing'] + .9, 1500, 6000, .05, 'arc'); put(C['glowing'] + .1, tone(880, 1.4, .6, ((1, 1), (2, .3), (3, .15))), .04)
# Whitney: the dots k = 1..N turn at k·ω; we hear a few of those rings as harmonics of one fundamental, entering one by one
f0 = 196.0
for k, m in enumerate([1, 2, 3, 4, 5, 6, 8, 10]):
    put(C['lines'] + .05 + k * .22, tone(f0 * m, 1.6, .5, ((1, 1), (2, .2))), .05 / (1 + .2 * k))
put(C['blind'] - .02, tone(55, .7, .2, ((1, 1), (2, .4))), .25); put(C['blind'] + .02, click(1800, .05, 1), .25)
for key in ('R', 'C', 'V'):
    put(C[key] - .04, band(rng.standard_normal(int(.12 * SR)).astype(np.float32), 120, 1600) * env(int(.12 * SR), .001, .03), .2); put(C[key] - .04, tone(140, .15, .04), .15)
for k in range(10): put(C['sheet'] - .1 + k * .16, click(2500, .01, .6), .5)             # pen ticks as the notes are written; no music

# ---- stage 3 ------------------------------------------------------------------------------------------------------------
put(cut, band(rng.standard_normal(int(.25 * SR)).astype(np.float32), 50, 300) * env(int(.25 * SR), .002, .08), .2)   # the hard cut lands
room = band(rng.standard_normal(N).astype(np.float32), 40, 300); room /= np.abs(room).max(); rg = (tt >= cut).astype(np.float32); fx += .02 * room * rg
put(C['taps'], tone(2637, .25, .05, ((1, 1), (2.4, .4))), .14); put(C['taps'], click(5000, .02, 1), .14)
noise_swell(C['taps'] + .05, C['circuit'], 800, 7000, .06, 'arc')
n = at(C['life'] + .35) - at(C['circuit'] - .1); u = np.linspace(0, 1, n); fr = 80 + 520 * u ** 2
pw = np.sin(2 * np.pi * np.cumsum(fr) / SR) * u * (1 - u) ** .3; put(C['circuit'] - .1, pw.astype(np.float32), .07)
put(C['life'] + .3, tone(440, 1.0, .5, ((1, 1), (1.5, .5), (2, .3))), .05)
for k, key in enumerate(('scopeV', 'scopeR', 'scopeC')): put(C[key], tone([784, 988, 1175][k], .3, .08, ((1, 1), (2, .2))), .08)
# the circuit, heard: pitch follows the slider, loudness follows |H|; on from "life", gone at the end
ft = F[:, 0]; fdisp = np.interp(tt, ft, F[:, 1]); mag = np.interp(tt, ft, F[:, 2]); ratio = fdisp / 0.85
ph = 2 * np.pi * np.cumsum(110 * ratio) / SR
song = (np.sin(ph) + .3 * np.sin(2 * ph) + .12 * np.sin(3 * ph)) * mag
sg = np.clip((tt - C['life']) / 1.0, 0, 1) * (tt >= cut) * (1 - np.clip((tt - (C['end'] - .6)) / .6, 0, 1))
fx += (.05 * song * sg).astype(np.float32)
put(C['slider'] - .05, click(2200, .04, 1), .18); put(C['picture'] + .15, click(1700, .04, 1), .12)
# glitch: a crackle at every spike (phase .62 of a cycle) while the glitch is on
g_on = F[:, 4] > 0; cyc = F[:, 3] / (2 * np.pi)
for i in range(1, len(F)):
    if g_on[i]:
        k0, k1 = cyc[i - 1] - .62, cyc[i] - .62
        if np.floor(k1) > np.floor(k0): put(F[i, 0], band(rng.standard_normal(int(.06 * SR)).astype(np.float32), 2000, 9000) * env(int(.06 * SR), .0005, .012), .16)
put(C['wrong'] - .1, tone(233, .35, .12, ((1, 1), (1.06, .8))), .07)                       # a sour two-note "wrong"
for fq, gg in ((261.6, 1), (329.6, .7), (392, .6)): put(C['understanding'] + .1, tone(fq, 1.5, .7, ((1, 1), (2, .3))), .06 * gg)

# ---- mix: duck the effects under the voice, keep the length -------------------------------------------------------------
ev = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode='same'); duck = 1 - .4 * np.clip(ev / (ev.max() * .5), 0, 1)
mix = voice + fx * duck; peak = np.abs(mix).max(); mix = mix / max(1.0, peak / .95)
o = wave.open(str(D / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype(np.int16).tobytes()); o.close()
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print(f'round.wav {len(mix)} samples ({len(mix) / SR:.3f} s); voice RMS {rms(voice):.1f} dB, effects RMS {rms(fx):.1f} dB, peaks {np.abs(voice).max():.2f}/{np.abs(fx).max():.2f}')
