#!/usr/bin/env python3
"""build_sound.py - the rhythm and sound designer's score for M-41 R6 (SCION 59: an understated pulse).
One tap at every registered cut (times read from assets/ledger.json), its timbre set by the material in the anchor:
silver ping, stone thud, burlap, bread, brass, thorn crack, heartbeat, wax, bronze. The expected beat at the contextual
release (the crown seen on the head) is omitted on purpose. Plus a few foley events: coins dropping into the palm, the
sizzle of the burning coin, the coin spinning and landing skull-up, the roll across the field, a low swell under "blood".
All of it is SYNTHESISED in numpy (no recordings), mixed well under the synthetic Kokoro voice -> round.wav.
usage: python3 films/onyx/M-41/R6/build_sound.py"""
import json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(HERE, 'assets/ledger.json')))
with wave.open(os.path.join(HERE, 'voice.wav')) as w:
    SR = w.getframerate(); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
N = len(voice); T = np.arange(int(SR * 1.5)) / SR; rng = np.random.default_rng(41)
def env(dec, att=.002): return np.minimum(T / att, 1) * np.exp(-T / dec)
def partials(fs, dec, amps=None):
    amps = amps or [1] * len(fs); return sum(a * np.sin(2 * np.pi * f * T + rng.uniform(0, 6)) for f, a in zip(fs, amps)) * env(dec)
def noise(dec, lo, hi):
    n = rng.standard_normal(len(T)); F = np.fft.rfft(n); fr = np.fft.rfftfreq(len(T), 1 / SR); F[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(F, len(T)) / 3 * env(dec)
def thud(f0, dec): return np.sin(2 * np.pi * (f0 * T + 30 * (1 - np.exp(-T / .03)))) * env(dec)
SOUND = {   # material -> one tap
    'silver': lambda: partials([2093, 3347, 5274, 6900], .22, [1, .6, .35, .2]) * .7 + noise(.01, 3000, 9000) * .5,
    'stone':  lambda: thud(70, .16) + noise(.05, 80, 600) * .6,
    'burlap': lambda: noise(.07, 250, 1500) * 1.2 + thud(110, .05) * .4,
    'bread':  lambda: thud(150, .07) * .7 + noise(.04, 400, 2500) * .6,
    'brass':  lambda: partials([622, 1288, 1977, 2730], .5, [1, .5, .35, .2]) * .55,
    'thorn':  lambda: noise(.012, 2000, 8000) * 1.4 + noise(.03, 600, 3000) * .5,
    'heart':  lambda: thud(55, .09) + np.roll(thud(50, .08) * .7, int(.18 * SR)),
    'wax':    lambda: thud(130, .05) * .8 + noise(.02, 300, 1200) * .4,
    'bronze': lambda: partials([392, 1046, 1810, 2650], .7, [1, .45, .3, .15]) * .45,
    'field':  lambda: thud(60, .2) * 1.1 + noise(.12, 60, 500) * .7,
}
mix = np.zeros(N + len(T))
def put(t, x, g):
    i = int(t * SR); mix[i:i + len(x)] += x * g
pulses = []
for s in L['shots']:
    t = max(.03, s['t0']); put(t, SOUND[s['pulse']](), .12 if s['id'] != 'k11' else .14); pulses.append((round(t, 3), s['pulse']))
omitted = [s['omitted_beat_at'] for s in L['shots'] if s['omitted_beat_at']]
sh = {s['id']: s for s in L['shots']}; a = .5; d = sh['k11']['t0'] + .04
for k in range(7):                                    # coins dropping into the palm on "thirty pieces"
    put(a + .55 + k * .2 + rng.uniform(0, .05), partials([2400 + 300 * rng.random(), 3900, 6100], .08, [1, .5, .3]) * .5 + noise(.01, 3000, 9000) * .3, .05)
n = int(1.3 * SR); i0 = int((d + .65) * SR)              # sizzle: the silver burns his hand
sz = rng.standard_normal(n); F = np.fft.rfft(sz); fr = np.fft.rfftfreq(n, 1 / SR); F[fr < 2500] = 0; sz = np.fft.irfft(F, n)
sz *= np.minimum(np.arange(n) / (.15 * SR), 1) * np.minimum((n - np.arange(n)) / (.4 * SR), 1) * (1 + .5 * (rng.random(n) > .995))
mix[i0:i0 + n] += sz * .05
for k, tk in enumerate(np.linspace(d + 2.05, d + 3.0, 7) ** 1):      # the coin spins: rings slowing
    put(tk + .02 * k * k, partials([2093, 3347, 5274], .1, [1, .5, .3]), .035)
put(d + 3.1, SOUND['silver']() * .6 + thud(90, .06), .12)             # lands: skull up
for k in range(3): put(sh['k12']['t0'] + .02 + k * .17, thud(80, .06), .08 / (k + 1))   # the coin lands on its edge in the field
for tk in np.arange(d + 5.3, d + 6.75, .05):                           # the roll: grit under the rim, accelerating then gone
    if rng.random() < .7: put(tk + .03 * rng.random(), noise(.015, 300, 2500), .03 * (1 - (tk - d - 5.3) / 1.6))
n = int((L['shots'][-1]['t1'] - (d + 6.4)) * SR); i0 = int((d + 6.4) * SR); tt = np.arange(n) / SR   # blood: a low swell, faded by the last frame
sw = (np.sin(2 * np.pi * 55 * tt) + .5 * np.sin(2 * np.pi * 82.5 * tt)) * np.minimum(tt / 1.2, 1) * np.minimum((n - np.arange(n)) / (.5 * SR), 1)
mix[i0:i0 + n] += sw * .045
mix = mix[:N]
out = voice + mix; peak = np.abs(out).max(); out = out / max(1, peak / .97)
with wave.open(os.path.join(HERE, 'round.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
json.dump({'made_by': 'build_sound.py', 'synthesised': True, 'sr': SR, 'pulses_at_cuts': pulses, 'omitted_beat_at': omitted,
           'events': ['coin drops 1.05-2.4s', f'sizzle {d + .65:.2f}-{d + 1.95:.2f}s', f'spin rings {d + 2.05:.2f}-{d + 3.0:.2f}s, land {d + 3.1:.2f}s',
                      f'field landing {sh["k12"]["t0"]:.2f}s', f'roll {d + 5.3:.2f}-{d + 6.75:.2f}s', f'low swell {d + 6.4:.2f}s-end'],
           'rms_db': {'voice': round(db(voice), 1), 'score': round(db(mix), 1)}, 'peak_scale': round(float(peak), 3)},
          open(os.path.join(HERE, 'assets/score.json'), 'w'), indent=1)
print('round.wav', 'voice rms', round(db(voice), 1), 'dB  score rms', round(db(mix), 1), 'dB  peak', round(float(peak), 3), ' omitted', omitted)
