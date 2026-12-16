#!/usr/bin/env python3
"""films/onyx/M-14/R0/sound.py — local sound cues tied to route events (SCION 73 native object), mixed under the voice.

Reads route.json (written by check_route.mjs from scene.js: cuts, rule windows, compass swing, sheets, grid ...) and voice.wav,
writes cues.wav (cues alone) and round.wav (voice + cues), 24 kHz mono like the voice. Every cue is NEWLY SYNTHESIZED here
from seeded noise and sine partials (no recordings, no music); the voice is synthetic (Kokoro-82M) and is left untouched.
Render with:  node tools/onyx/render.mjs films/onyx/M-14/R0 --audio round.wav
"""
import json, wave, pathlib
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
R = json.load(open(HERE / 'route.json'))
w = wave.open(str(HERE / 'voice.wav')); SR = w.getframerate(); N = w.getnframes()
voice = np.frombuffer(w.readframes(N), dtype=np.int16).astype(np.float64) / 32768.0
rng = np.random.default_rng(1414)
cues = np.zeros(N)
LOG = []
TRIM = 6.0   # dB: raised after measuring the cues 15-26 dB under the voice (round 1); now about 9-20 dB under


def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = ((f >= lo) & (f <= hi)).astype(float)
    m = np.convolve(m, np.hanning(31) / np.hanning(31).sum(), 'same'); return np.fft.irfft(X * m, len(x))


def put(t, sig, gain_db, name):
    i = int(round(t * SR)); j = min(N, i + len(sig))
    if i >= N: return
    gain_db += TRIM; sig = sig / (np.max(np.abs(sig)) + 1e-9) * 10 ** (gain_db / 20); cues[i:j] += sig[:j - i]
    LOG.append((round(t, 2), name, gain_db, round(len(sig) / SR, 2)))


def env(n, a, d):  # attack/decay envelope in seconds
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)


def slide(dur=.32):  # acetate sheet sliding over acetate: bright band noise with a swelling-then-falling envelope
    n = int(dur * SR); x = band(rng.standard_normal(n), 1600, 7000); s = np.sin(np.pi * np.arange(n) / n) ** 1.5
    return x * s * (1 + .4 * np.sin(np.arange(n) / SR * 2 * np.pi * 23))


def rustle(dur, lo=900, hi=5000, grain=.035):  # leaves: band noise gated by random grains
    n = int(dur * SR); x = band(rng.standard_normal(n), lo, hi); g = np.zeros(n); k = 0
    while k < n:
        L = int(SR * grain * (0.5 + rng.random())); g[k:k + L] += rng.random() * np.hanning(min(L, n - k)); k += int(L * (.4 + .8 * rng.random()))
    fade = np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / (.4 * SR)); return x * g * fade


def tink(f0=1760., dur=.6):  # glass of a rule window catching light: two inharmonic partials, fast decay
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) + .5 * np.sin(2 * np.pi * f0 * 2.76 * t) + .25 * np.sin(2 * np.pi * f0 * 5.4 * t)) * env(n, .002, .14)


def click(dur=.025, bright=1.):  # compass card detent
    n = int(dur * SR); x = band(rng.standard_normal(n), 1500 * bright, 9000) * env(n, .0005, .004)
    return x + .6 * np.sin(2 * np.pi * 2400 * np.arange(n) / SR) * env(n, .0005, .006)


def scratch(dur=.07):  # pen on acetate
    n = int(dur * SR); return band(rng.standard_normal(n), 2500, 8000) * env(n, .004, .03)


def thrum(dur=1.4):  # low swell under "deep roots": filtered low noise, slow rise and fall
    n = int(dur * SR); x = band(rng.standard_normal(n), 45, 220); return x * np.sin(np.pi * np.arange(n) / n) ** 2


ev = {e['id']: e for e in R['events']}
for e in R['events']:
    k, t = e['kind'], e['t']
    if k == 'cut': put(t - .06, slide(), -30, f"slide ({e['id']})")
    elif k == 'dense': put(t - .5, rustle(1.4, 400, 2500, .06), -31, 'rustle swell (forest thickens)')
    elif k == 'roots': put(t - .2, thrum(1.5), -27, 'low swell (roots)')
    elif k == 'path':
        for i, tt in enumerate(np.arange(t, e['t1'], .095)): put(tt, scratch(), -33 + (i % 2), 'pen dash' if i == 0 else None)
    elif k == 'rule': put(t, tink({'S → NP VP': 1568., 'NP → Det N': 1760., 'VP → V NP': 1976.}.get(e['id'], 1760.)), -31, f"glass ({e['id']})")
    elif k == 'sheets':
        for d in (0, .22, .44): put(t + d, slide(.45), -31, 'sheet lifts')
    elif k == 'swing':  # ticks slowing as the card settles (matches roseAngle: damped swing over ~1.1 s)
        tt, gap = t, .035
        while tt < e['t1'] - .05: put(tt, click(), -34, None); tt += gap; gap *= 1.22
    elif k == 'fix': put(t, click(.04, .7), -25, 'card fixed')
    elif k == 'grid':
        for tt in np.linspace(t, e['t1'], 10): put(float(tt), scratch(.12), -34, None)
# a quiet bed of leaves while the camera is inside the thicket (M2, M3 first visit), and in M3 again until the forest turns to haze
put(2.42, rustle(9.0), -40, 'leaf bed (thicket)')
put(22.75, rustle(3.3) * np.linspace(1, 0, int(3.3 * SR)) ** .7, -40, 'leaf bed thinning to nothing (illusion)')

LOG = [l for l in LOG if l[1]]
mix = voice + cues
peak = np.max(np.abs(mix)); g = min(1.0, .97 / peak); mix *= g
for name, x in (('cues.wav', cues * g), ('round.wav', mix)):
    o = wave.open(str(HERE / name), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print(f'voice peak {20*np.log10(np.max(np.abs(voice))):.1f} dBFS, rms {rms(voice):.1f}; cues peak {20*np.log10(np.max(np.abs(cues))+1e-12):.1f}, rms {rms(cues):.1f}; mix gain {20*np.log10(g):.2f} dB')
json.dump({'note': 'all cues synthesized by sound.py (seeded noise / sine partials); voice is synthetic Kokoro-82M', 'cues': LOG}, open(HERE / 'cues.json', 'w'), indent=1)
print(len(LOG), 'cues logged to cues.json')
