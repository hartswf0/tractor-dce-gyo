#!/usr/bin/env python3
"""films/onyx/M-12/DEC/sound.py — DEC's sound: the synthetic presenter voice (Kokoro-82M, unchanged) plus effects made here
from sine partials and filtered noise in numpy. Nothing is fetched; no recorded sound is used. Every effect sits on an event
contract from graph.js (cues.json, written by check.mjs), so the sound moves with the picture if the voice is re-timed.

  node films/onyx/M-12/DEC/check.mjs && python3 films/onyx/M-12/DEC/sound.py   ->  round.wav (+ sound.json: cue log, levels)

  "Decision."      one low bell under the word
  "ninety-two"     a bright major chord hit on "two"         (the Foreman's score punches out)
  "thirty-five"    a dull low stamp and a falling tone on "five" (the FAIL stamps down), rain hiss swells
  cut to page 12   evening wind bed
  footfall         heavy low thud; a ground rumble travels to the stone
  exit             stone crack; landing thump with gravel
  split            sharp crack; crumble (grain scatter) as the predicate turns to dust
  retype           two chisel ticks, a type-bar strike on "!", a small bell
  merge            wood 'thock' as the handle drives home
  call / launch    a whoosh rising
  enter            wooden box clunk with a metal rattle, a warm shimmer under the toolbox glow to the end
"""
import json, wave
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent; SR = 24000
C = json.load(open(HERE / 'cues.json'))
w = wave.open(str(HERE / 'voice.wav')); assert (w.getnchannels(), w.getframerate()) == (1, SR)
voice = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768.0; w.close()
N = len(voice); T = np.arange(N) / SR; rng = np.random.default_rng(43); fx = np.zeros(N); log = []

def place(snd, at, gain, name=None):
    i = int(round(at * SR)); a, b = max(0, i), min(N, i + len(snd))
    if a < b: fx[a:b] += gain * snd[a - i:b - i]
    if name: log.append((round(at, 3), name))
def env(n, att=.003, dec=.2):
    t = np.arange(n) / SR; return np.minimum(1, t / att) * np.exp(-t / dec)
def tone(f, dur, dec, partials=((1, 1),), att=.002, glide=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; ff = f * (1 + glide * t / dur); ph = 2 * np.pi * np.cumsum(ff) / SR
    return sum(a * np.sin(ph * r) for r, a in partials) * env(n, att, dec)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * ((f >= lo) & (f <= hi)), len(x))
def noise(dur, lo, hi, dec, att=.002):
    n = int(dur * SR); s = band(rng.normal(0, 1, n), lo, hi); s /= np.abs(s).max() + 1e-9; return s * env(n, att, dec)
def mix(*xs):
    o = np.zeros(max(len(x) for x in xs))
    for x in xs: o[:len(x)] += x
    return o
thud = lambda f=62: mix(tone(f, .7, .16, ((1, 1), (1.5, .3), (2.1, .1))), .5 * noise(.25, 30, 500, .05))
crack = lambda: mix(noise(.12, 1500, 9000, .02, .0005), .6 * noise(.3, 300, 2500, .06, .0005))
def gravel(dur, n_grains, seed):
    r = np.random.default_rng(seed); o = np.zeros(int(dur * SR))
    for _ in range(n_grains):
        g = noise(.03 + .04 * r.random(), 900 + 2000 * r.random(), 6000, .01); i = int(r.random() ** 1.6 * (len(o) - len(g))); o[i:i + len(g)] += (.3 + .7 * r.random()) * g * (1 - i / len(o))
    return o
def swell(dur, lo, hi, peak=.6):
    n = int(dur * SR); s = band(rng.normal(0, 1, n), lo, hi); s /= np.abs(s).max(); x = np.linspace(0, 1, n); return s * np.sin(np.pi * np.clip(x / peak * .5, 0, 1)) ** 2 * np.where(x < peak, 1, np.exp(-(x - peak) * 8))

# ---- page 9: the decision ----
place(tone(98, 2.6, .9, ((1, 1), (2.01, .45), (2.98, .25), (4.1, .12), (5.4, .05))), C['decision'], .06, 'low bell: "Decision"')
place(mix(*[tone(f, 1.4, .45, ((1, 1), (2, .3), (3, .1))) for f in (523.3, 659.3, 784.0, 1046.5)]) / 2.4, C['two'], .085, 'bright chord: "two" (92)')
place(noise(.6, 3000, 9000, .25), C['two'], .015)
place(mix(thud(55), tone(220, 1.2, .5, ((1, 1), (1.5, .3)), glide=-.35)), C['five'], .2, 'low stamp + falling tone: "five" (35)')
rain = band(rng.normal(0, 1, N), 2500, 9000); rain /= np.abs(rain).max()
fx += .01 * rain * np.clip((T - .1) / .4, 0, 1) * (1 + 1.4 * np.clip((T - C['five']) / .3, 0, 1)) * (T < C['cut12'])
# ---- page 12: the rewrite ----
wind = band(rng.normal(0, 1, N), 80, 900); wind /= np.abs(wind).max()
fx += .05 * wind * (0.7 + .3 * np.sin(T * 1.7)) * ((T >= C['cut12']) & (T < C['cut11'])) * np.clip((T - C['cut12']) / .08, 0, 1)
place(thud(48), C['stomp'], .55, 'footfall thud')
place(swell(C['hit'] - C['stomp'] + .15, 25, 260, .85), C['stomp'], .35, 'ground rumble travelling to the stone')
place(crack(), C['hit'], .4, 'stone crack: plaque leaves the stone')
place(mix(thud(80), gravel(.6, 40, 1)), C['land'], .45, 'landing thump + gravel')
place(crack(), C['split'], .35, 'split crack')
place(gravel(.8, 90, 2), C['split'] + .03, .3, 'crumble to dust')
for k, dt in enumerate((-.14, -.06)): place(mix(tone(3100 + 400 * k, .12, .02, ((1, 1), (2.7, .3))), .4 * noise(.05, 3000, 9000, .01)), C['retype'] + dt, .12, 'chisel tick' if k == 0 else None)
place(mix(noise(.05, 800, 7000, .012, .0003), tone(180, .08, .02)), C['retype'], .35, 'type-bar strike: "!"')
place(tone(2093, .9, .3, ((1, 1), (2.76, .2))), C['retype'] + .1, .06, 'small bell')
place(mix(tone(240, .25, .05, ((1, 1), (2.3, .4))), .5 * noise(.08, 400, 3000, .02)), C['merge'], .4, 'wood thock: handle merges')
wh = swell(C['cut11'] - C['call'] + .1, 300, 4000, .9); place(wh, C['call'], .16, 'whoosh: the call answered')
# ---- page 11: the toolbox ----
fall = swell(C['enter'] - C['cut11'] + .02, 500, 3000, .97); place(fall, C['cut11'], .12, 'falling whoosh into the box')
air = band(rng.normal(0, 1, N), 120, 1500); air /= np.abs(air).max(); fx += .02 * air * (T >= C['cut11'])
place(mix(thud(90), tone(150, .4, .08, ((1, 1), (2.4, .5))), .5 * noise(.3, 2500, 8000, .07)), C['enter'], .36, 'box clunk + rattle')
pad = mix(*[tone(f, 9 - C['enter'], 2.5, ((1, 1), (2, .2)), att=.25) for f in (196, 246.9, 293.7, 392)]) / 3
place(pad, C['enter'], .07, 'warm shimmer under the glow')
out = voice + fx; peak = np.abs(out).max(); out = out / max(1.0, peak / .95)
x = (np.clip(out, -1, 1) * 32767).astype(np.int16); ww = wave.open(str(HERE / 'round.wav'), 'w'); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes(x.tobytes()); ww.close()
db = lambda s: round(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-12), 1)
json.dump({'sr': SR, 'seconds': N / SR, 'peak': round(float(peak), 3), 'voice_rms_db': db(voice), 'fx_rms_db': db(fx), 'cues': log}, open(HERE / 'sound.json', 'w'), indent=1)
print(f'round.wav {N / SR:.3f}s peak {peak:.2f} voice {db(voice)} dB fx {db(fx)} dB, {len(log)} cues')
