#!/usr/bin/env python3
"""films/onyx/M-35/R1/score.py — the round's original civic counterpoint, made in code (numpy), and the mix.

Reads plan.json (plan.py, computed from the voice) so the sound moves with the picture. Writes:
  score.wav  the score stem alone      round.wav  voice + score (what round.mp4 carries)      score.json  every layer
Layers (all NEWLY COMPOSED synthetic sound; nothing here is a recording, and no archive soundtrack is used):
  clink  the Warden's beat: a short key-clink on every plan beat (0.5 s), silent through the pause, restarted at the gate
  steps  the people's own pulse: a soft low footfall every 0.73 s, never aligned with the beat, running through the pause
  hum    a low enclosure drone under the institutions; it swells on "concentrate" and drops out for the street
  wash   the pause: a band of filtered noise standing in for street sound (composed, not location audio)
  stamp  one dull stamp on the beat that lands the number at the pay desk
  demand the beats the Warden demands while the count waits on the man at the clock (plan.missed): muffled, uncounted knocks;
         the clink itself comes back off the grid when he is counted in (plan.beats, off_grid)
"""
import json, wave, numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent; plan = json.load(open(D / 'plan.json')); SR = 24000; DUR = plan['dur']
t = np.arange(int(round(DUR * SR))) / SR; N = len(t); rng = np.random.default_rng(83)
def place(x, at, buf):
    i = int(round(at * SR)); j = min(N, i + len(x));
    if 0 <= i < N: buf[i:j] += x[:j - i]
def fade(a, b, att, rel):
    return np.clip((t - a) / att, 0, 1) * np.clip((b - t) / rel, 0, 1)
def lp(x, a):                                                   # one-pole low-pass
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
db = lambda d: 10 ** (d / 20)
clink = np.zeros(N); steps = np.zeros(N); stamp = np.zeros(N)
k = np.arange(int(.09 * SR)) / SR
for b in plan['beats']:                                         # inharmonic partials, fast decay, a slight per-beat detune
    det = 1 + .012 * np.sin(b['n'] * 2.1); x = sum(a * np.sin(2 * np.pi * f * det * k + p) for f, a, p in [(2350, 1, 0), (3420, .7, 1), (5110, .45, 2), (6930, .3, .5)])
    x *= np.exp(-k / .018); x[:24] += rng.normal(0, .6, 24) * np.linspace(1, 0, 24); place(x / 2.2, b['t'], clink)
P2 = .73; kk = np.arange(int(.22 * SR)) / SR
foot = (np.sin(2 * np.pi * 62 * kk) * np.exp(-kk / .05) + .5 * lp(rng.normal(0, 1, len(kk)), .08) * np.exp(-kk / .03))
for i in range(int(DUR / P2) + 1):
    at = .21 + i * P2 + .03 * np.sin(i * 1.7)                  # a walker's pulse, slightly uneven
    if at < DUR - .2: place(foot * (.8 + .2 * np.sin(i)), at, steps)
demand = np.zeros(N); kd = np.arange(int(.12 * SR)) / SR
for m in plan.get('missed', []):                                # a muffled knock where a counted clink would have been
    place(lp(np.sin(2 * np.pi * 330 * kd) * np.exp(-kd / .025) + .3 * rng.normal(0, 1, len(kd)) * np.exp(-kd / .01), .25), m['t'], demand)
nb = next((b for b in plan['beats'] if b['t'] >= plan['sentences'][2]['t0'] + 1.1), None)
if nb: kx = np.arange(int(.25 * SR)) / SR; place((np.sin(2 * np.pi * 95 * kx) + .6 * lp(rng.normal(0, 1, len(kx)), .15)) * np.exp(-kx / .06), nb['t'], stamp)
p0, p1 = plan['pause']; S = plan['sentences']
hum = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(55, 1), (82.4, .55), (110, .3), (164.8, .12)]) * (1 + .1 * np.sin(2 * np.pi * .4 * t))
swell = 1 + .8 * np.exp(-((t - (S[3]['t0'] + S[3]['t1']) / 2) / .6) ** 2)
hum_env = (fade(.3, p0, 1.2, .25) + fade(p1, DUR - .1, .3, .3)) * swell
wash = lp(rng.normal(0, 1, N), .12); wash = wash - lp(wash, .01); wash *= (1 + .3 * np.sin(2 * np.pi * .7 * t)) * fade(p0, p1, .35, .3)
LAYERS = [('clink', clink, -15, 'every beat in plan.beats; none during the pause'), ('steps', steps, -19, f'every {P2} s from 0.21 s, through the pause'),
          ('hum', hum * hum_env, -27, 'under every institution; swells on "I concentrate you"; out for the street'),
          ('wash', wash, -22, f'{p0:.2f}-{p1:.2f} s only: the pause'), ('stamp', stamp, -16, f'{nb["t"] if nb else None} s: the number'),
          ('demand', demand, -24, 'the missed beats ' + ', '.join(f"{m['t']:.2f}" for m in plan.get('missed', [])) + ' s: demanded, not counted')]
score = np.zeros(N)
for name, x, d, _ in LAYERS:
    m = np.abs(x).max() or 1; score += x / m * db(d)
score *= np.clip((DUR - .04 - t) / .08, 0, 1)                   # silent on the last frames: a hard cut follows
def rd(f):
    w = wave.open(str(f)); assert w.getframerate() == SR and w.getnchannels() == 1; return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
def wr(f, x):
    w = wave.open(str(f), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
voice = rd(D / 'voice.wav'); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
wr(D / 'score.wav', score); wr(D / 'round.wav', voice + score)
json.dump(dict(sr=SR, duration=DUR, made_by='score.py (numpy synthesis, newly composed)', location_sound='none: no recording of any site is used; the wash is composed',
               layers=[dict(name=n, peak_dbfs=d, when=w) for n, _, d, w in LAYERS]), open(D / 'score.json', 'w'), indent=1)
print('peak mix', round(20 * np.log10(np.abs(voice + score).max()), 1), 'dBFS')
