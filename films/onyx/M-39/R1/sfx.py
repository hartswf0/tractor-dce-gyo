#!/usr/bin/env python3
"""sfx.py — the sound of R1, synthesised from the cue sheet (events.json, written by test_solver.mjs from the solver and keys)
and mixed under the synthetic voice track (voice.wav, Kokoro-82M). Writes round.wav, which render.mjs muxes with --audio.
Every sound is tied to an action on screen: tortoise footfalls on the road, each wing downstroke, the light pen's taps and its
trace, the two beaks closing on the stick, the stick leaving the grass, the bite, the wind of the climb, the feet leaving the
ground. No recordings: numpy only (filters are FFT-domain), deterministic seed. The voice is never altered; effects duck under it."""
import json, wave, numpy as np
SR = 24000
def read_wav(p):
    with wave.open(p) as w: sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth(); x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    return (x.reshape(-1, ch).mean(1) if ch > 1 else x), sr
voice, sr = read_wav('voice.wav'); assert sr == SR, sr
seg = json.load(open('seg.json')); N = int(round(seg['duration'] * SR)); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
ev = json.load(open('events.json')); rng = np.random.default_rng(39)
def band(x, lo, hi):                                   # FFT band-pass
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def env(n, a, d):                                      # attack / exponential decay, in seconds
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def footstep():                                        # a heavy, soft foot on packed earth
    n = int(.22 * SR); t = np.arange(n) / SR; thump = np.sin(2 * np.pi * (62 + 30 * np.exp(-t / .03)) * t) * env(n, .004, .06)
    grit = band(rng.normal(0, 1, n), 900, 4000) * env(n, .001, .025) * .25; return norm(thump + grit)
def flap(amp):                                         # one wing downstroke: a soft feathered 'fwup'
    n = int(.13 * SR); x = band(rng.normal(0, 1, n), 250, 2200); e = np.sin(np.pi * np.minimum(1, np.arange(n) / n)) ** 1.6; return norm(x * e) * (.55 + .45 * amp)
def clack():                                           # a beak closing on dry wood
    n = int(.12 * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in [(820, .025), (1430, .018), (2370, .012), (3100, .008)])
    return norm(x + band(rng.normal(0, 1, n), 2000, 7000) * env(n, .0005, .006) * 2)
def bite():                                            # two quick clacks and a grain of crunch: the jaw takes the middle
    a = clack(); n = len(a) + int(.05 * SR); x = np.zeros(n); x[:len(a)] += a * .8; x[int(.045 * SR):int(.045 * SR) + len(a)] += a * .9
    x += band(rng.normal(0, 1, n), 1500, 6000) * env(n, .002, .03) * .5; return norm(x)
def pen():                                             # the light pen taps a point: a small clean CRT blip, a relation is made
    n = int(.16 * SR); t = np.arange(n) / SR; return norm(np.sin(2 * np.pi * 1318.5 * t) * env(n, .002, .05) + .4 * np.sin(2 * np.pi * 1975.5 * t) * env(n, .002, .03))
def trace(dur):                                        # the pen drawing the line along the stick: a thin rising tone
    n = int(dur * SR); t = np.arange(n) / SR; f = 660 + 330 * t / dur; ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.minimum(1, t / .05) * np.minimum(1, (dur - t) / .08); return norm(np.sin(ph) * e) * .6
def rustle():                                          # the stick leaves the grass
    n = int(.35 * SR); return norm(band(rng.normal(0, 1, n), 2500, 9000) * env(n, .02, .1))
def whoosh(dur):                                       # the climb: air rising in pitch and level
    n = int(dur * SR); x = rng.normal(0, 1, n); out = np.zeros(n); w = 2048
    for s in range(0, n, w // 2):
        seg_ = x[s:s + w]; k = s / n; lo, hi = 150 + 300 * k, 700 + 2600 * k; y = band(np.pad(seg_, (0, w - len(seg_))), lo, hi)[:len(seg_)] * np.hanning(w)[:len(seg_)]; out[s:s + len(seg_)] += y
    t = np.arange(n) / SR; return norm(out) * np.minimum(1, t / .5) ** 1.5
def place(buf, x, t, g):
    i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
fx = np.zeros(N)
for e in ev:
    t, k = e['t'], e['type']
    if k == 'step': place(fx, footstep(), t, .30)
    elif k == 'flap': place(fx, flap(e.get('amp', 1)), t, .085)
    elif k == 'pen': place(fx, pen(), t, .14)
    elif k == 'trace': place(fx, trace(e['dur']), t, .045)
    elif k == 'grab': place(fx, clack(), t, .32)
    elif k == 'stick-up': place(fx, rustle(), t - .05, .10)
    elif k == 'bite': place(fx, bite(), t, .40)
    elif k == 'whoosh': place(fx, whoosh(e['dur']), t, .16)
    elif k == 'liftoff': place(fx, footstep() * .6 + rustle()[:int(.22 * SR)] * .4, t, .18)
# meadow air under everything, swelling with the climb; effects and air dip while a voice speaks
bed = band(rng.normal(0, 1, N), 80, 900); bed = norm(bed) * .022
vl = np.convolve(np.abs(voice), np.ones(int(.08 * SR)) / int(.08 * SR), 'same'); duck = 1 - .45 * np.clip(vl / (vl.max() * .25), 0, 1)
mix = voice + (fx + bed) * duck
peak = np.abs(mix).max(); mix = mix / max(1, peak / .95)
with wave.open('round.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('round.wav', N / SR, 's; effects', len(ev), '; peak', round(float(peak), 3), '; voice untouched apart from', 'no scaling' if peak <= .95 else f'gain {0.95 / peak:.3f}')
