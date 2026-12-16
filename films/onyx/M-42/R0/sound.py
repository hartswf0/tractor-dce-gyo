#!/usr/bin/env python3
"""M-42 R0 sound: voice.wav (synthetic, Kokoro-82M) + newly composed room sound, written to round.wav.
Every composed sound is synthesized here with numpy (no recordings) and placed from score.json, so picture and sound
share one event schedule. Sources sit at different acoustic distances (the SCION 86 'competing sources' primitive):
  far   (BG)  hall murmur bed, cutlery clinks of the eating guests, a glass tink at each sip, a chair dragged back when a
              guest shifts away from the Warrior (repair); the murmur drops 1.5 dB after each big force  — quiet, low-passed, smeared
  near  (FG)  the Warrior's armour on each step / stamp, the front-table glass rattling on the cloth — drier, louder
In shot 2 (the close-up) the hall bed drops and darkens: the room recedes behind him.
  python3 films/onyx/M-42/R0/sound.py [--score score_alt.json --out round_alt.wav]"""
import json, sys, wave, numpy as np
from pathlib import Path
R = Path(__file__).resolve().parent
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
SC = json.load(open(R / arg('--score', 'score.json'))); OUT = R / arg('--out', 'round.wav')
w = wave.open(str(R / 'voice.wav')); SR = w.getframerate(); voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
N = int(round(SC['duration'] * SR)); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
rng = np.random.default_rng(42); T = np.arange(N) / SR
def lp(x, fc):                                   # one-pole low-pass, run twice
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(2):
        y = np.empty_like(x); s = 0.0
        for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
        x = y
    return x
def lp_fast(x, fc):                              # FFT brick-ish low-pass for long signals
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / fc) ** 4); return np.fft.irfft(X, len(x))
def hp_fast(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (f / fc) ** 2 / (1 + (f / fc) ** 2); return np.fft.irfft(X, len(x))
def db(x): return 10 ** (x / 20)
mix = np.zeros(N, np.float32)
def place(sig, t, gain):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: mix[i:j] += sig[:j - i] * gain
def smear(sig, amt=0.35, ms=28):                 # a cheap far-room tail: a few decaying echoes
    out = np.pad(sig, (0, int(SR * .25))); d = int(SR * ms / 1000)
    for k in range(1, 6): out[k * d:k * d + len(sig)] += sig * (amt ** k)
    return out
def clink(f0, dur=.09, bright=1.0):
    t = np.arange(int(SR * dur)) / SR; parts = [(1, 1), (2.76, .5 * bright), (5.4, .25 * bright)]
    s = sum(a * np.sin(2 * np.pi * min(f0 * m, SR * .45) * t) for m, a in parts) * np.exp(-t * 45); s[:24] *= np.linspace(0, 1, 24); return s
def armour(heavy=1.0):
    t = np.arange(int(SR * .35)) / SR; s = np.zeros_like(t)
    for f, a, d in [(310, 1, 18), (467, .7, 22), (733, .5, 30), (1190, .35, 40), (1730, .2, 55)]: s += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * d)
    thud = lp(rng.standard_normal(len(t)).astype(np.float32), 180) * np.exp(-t * 25) * 6
    return (s * .5 + thud * heavy) * np.minimum(1, t * SR / 40)
def chair(dur=.32):                              # a chair dragged a hand's width on a wooden floor: grainy band noise
    n = int(SR * dur); t = np.arange(n) / SR; x = rng.standard_normal(n).astype(np.float32)
    x = hp_fast(lp_fast(x, 1400), 260); grain = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (38 + 30 * t / dur) * t))
    return x / np.max(np.abs(x)) * grain * np.sin(np.pi * t / dur) ** .7
def rattle(n=5, f0=2400, span=.22):
    out = np.zeros(int(SR * (span + .12)), np.float32)
    for k in range(n):
        c = clink(f0 * rng.uniform(.92, 1.1), .07, .6) * (0.9 ** k) * rng.uniform(.6, 1); i = int(SR * span * k / n * rng.uniform(.8, 1.1)); out[i:i + len(c)] += c[:len(out) - i]
    return out
cut = SC['cue']['cut']
# far bed: crowd murmur = band-limited noise with slow syllabic modulation; drops and darkens at the cut
bed = hp_fast(lp_fast(rng.standard_normal(N).astype(np.float32), 900), 160)
mod = 0.75 + 0.25 * np.interp(T, np.arange(0, SC['duration'] + 1, .18), rng.uniform(0, 1, len(np.arange(0, SC['duration'] + 1, .18))))
bed = bed / np.sqrt(np.mean(bed ** 2)) * mod
shot2 = np.clip((T - cut) / .04, 0, 1)
bed2 = lp_fast(bed, 350)
# repair: the room notices. Each big force (step, stamps) lowers the murmur 1.5 dB for good, so the hall quietens as it reorganizes
duck = np.zeros(N, np.float32)
for e in SC['events']:
    if e['who'] == 'warrior' and e['what'] in ('step', 'stamp'): duck += -1.5 * np.clip((T - e['t'] - .15) / .6, 0, 1)
mix += (bed * (1 - shot2) * db(-38 + duck) + bed2 * shot2 * db(-46)).astype(np.float32)
mix *= np.minimum(1, T / .25)                    # the round opens on the room already going, faded in over a quarter second
log = []
for e in SC['events']:
    t, s = e['t'], e.get('sound')
    if not s or t >= cut: continue
    if s == 'clink_far': place(smear(lp(clink(rng.uniform(2600, 3400), .08, .5), 2500)), t + .18, db(-34)); log.append((t, s))
    elif s == 'tink_far': place(smear(lp(clink(rng.uniform(1900, 2200), .12, .7), 3000)), t + .35, db(-36)); log.append((t, s))
    elif s == 'armor': place(armour(1.0), t, db(-17)); log.append((t, s))
    elif s == 'armor_small': place(armour(.4), t, db(-25)); log.append((t, s))
    elif s == 'glass_rattle': place(rattle(6), t + .03, db(-22)); log.append((t, s))
    elif s == 'chair_far': place(smear(lp(chair(), 2200)), t + .05, db(-33)); log.append((t, s))
    elif s == 'glass_tick': place(rattle(2, 2600, .08), t + .03, db(-28)); log.append((t, s))
out = voice + mix
pk = np.max(np.abs(out)); out = out / max(1, pk / .97)
w2 = wave.open(str(OUT), 'wb'); w2.setnchannels(1); w2.setsampwidth(2); w2.setframerate(SR); w2.writeframes((out * 32767).astype(np.int16).tobytes()); w2.close()
json.dump(dict(out=OUT.name, sr=SR, samples=N, voice='voice.wav (synthetic, Kokoro-82M)', composed='numpy synthesis in sound.py, no recordings',
               levels_db=dict(bed_shot1=-38, bed_shot2=-46, clink_far=-34, tink_far=-36, armor=-17, armor_small=-25, glass_rattle=-22, glass_tick=-28, chair_far=-33, bed_duck_per_force=-1.5),
               placed=[dict(t=round(a, 3), sound=b) for a, b in log]), open(R / (OUT.stem + '_sound.json'), 'w'), indent=1)
print(OUT, N / SR, 's', len(log), 'composed events')
