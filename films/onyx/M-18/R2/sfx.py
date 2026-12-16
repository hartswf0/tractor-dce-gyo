#!/usr/bin/env python3
"""films/onyx/M-18/R2/sfx.py — round.wav = voice.wav (synthetic Kokoro voices, untouched) + contact sounds SYNTHESIZED here.
Nothing was recorded: every sound below is made from noise and sine partials in numpy, and every one is placed on a contact
event of ledger.json (the same cue table scene.js reads), so each has a cause on screen. Between events there is no bed:
the quiet stretches stay quiet. Run from the repository root: python3 films/onyx/M-18/R2/sfx.py
  wade → low slosh swells · press/scoop/grasp → squelch · lift/snap → suction pop · slap/pats → wet slaps
  drips → small plops (on mud) or taps (on the plank) · cards → paper snap + clip click · label → paper slap
  stakes → thunks · splat on the cards → wet splats · drop → plop + splash · tools/brackets/pointer → small ticks
  cube set on the plank → wood knock"""
import json, wave, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; SR = 24000
seg = json.load(open(SEG / 'seg.json')); led = json.load(open(SEG / 'ledger.json'))
L = {l['i']: l for l in seg['lines']}; C = {k: L[li]['t0'] + off for k, (li, off) in led['cues'].items()}
C['L5end'] = L[5]['t1']
w = wave.open(str(SEG / 'voice.wav')); assert w.getframerate() == SR and w.getnchannels() == 1
voice = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768; N = len(voice)
out = np.zeros(N, np.float32); rng = np.random.default_rng(1818); log = []
def add(t, x, g, name):
    i = int(round(t * SR)); j = min(N, i + len(x))
    if 0 <= i < N: out[i:j] += g * x[:j - i]; log.append((round(t, 3), name))
def env(n, a=0.002, d=0.05): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def band(dur, lo, hi):
    n = int(dur * SR); X = np.fft.rfft(rng.normal(0, 1, n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; x = np.fft.irfft(X, n); return x / (np.abs(x).max() + 1e-9)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def sweep(dur, f0, f1, d):
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * t / dur; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, d)
def squelch(dur=0.28): n = int(dur * SR); x = band(dur, 150, 1400) * env(n, 0.02, dur * 0.35) * (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 23)); return norm(x + 0.8 * sweep(dur, 160, 70, dur * 0.3))
def pop(): return norm(sweep(0.09, 420, 140, 0.02) + 0.4 * band(0.09, 300, 3000) * env(int(0.09 * SR), 0.0005, 0.006))
def suck(dur=0.35): n = int(dur * SR); x = band(dur, 300, 2200) * np.linspace(0.2, 1, n) ** 2 * env(n, 0.01, 10); x[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR)); return norm(np.concatenate([x, pop() * 0.9]))
def slap(): n = int(0.16 * SR); return norm(band(0.16, 200, 5000) * env(n, 0.0007, 0.02) + 0.9 * sweep(0.16, 130, 60, 0.05))
def pat(): n = int(0.1 * SR); return norm(band(0.1, 150, 2000) * env(n, 0.001, 0.015) + sweep(0.1, 110, 70, 0.03))
def plop(f=520): return norm(sweep(0.07, f, f * 0.55, 0.018) + 0.25 * band(0.07, 500, 4000) * env(int(0.07 * SR), 0.0005, 0.004))
def tap(): n = int(0.05 * SR); return norm(band(0.05, 900, 5000) * env(n, 0.0005, 0.005) + 0.5 * sweep(0.05, 700, 600, 0.01))
def paper(): n = int(0.05 * SR); x = np.diff(rng.normal(0, 1, n + 1)) * env(n, 0.0005, 0.01); return norm(x)
def click(f=2600): n = int(0.03 * SR); t = np.arange(n) / SR; return norm(np.sin(2 * np.pi * f * t) * env(n, 0.0003, 0.004) + 0.5 * band(0.03, 2000, 8000) * env(n, 0.0003, 0.002))
def tick(f=3300): n = int(0.08 * SR); t = np.arange(n) / SR; return norm((np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.48 * t)) * env(n, 0.0005, 0.018))
def thunk(): n = int(0.22 * SR); return norm(sweep(0.22, 140, 60, 0.06) + 0.4 * band(0.22, 100, 900) * env(n, 0.001, 0.03))
def knock():
    n = int(0.35 * SR); t = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(185, 1, 0.09), (410, 0.6, 0.05), (870, 0.3, 0.025)])
    return norm(x + 0.5 * band(0.35, 800, 6000) * env(n, 0.0005, 0.004) + 0.4 * band(0.35, 150, 900) * env(n, 0.002, 0.06))
def slosh(dur=0.8): n = int(dur * SR); s = np.sin(np.linspace(0, np.pi, n)) ** 2; return norm(band(dur, 80, 700) * s * (0.7 + 0.3 * np.sin(np.arange(n) / SR * 2 * np.pi * 7)))
def splash(): return norm(band(0.5, 200, 6000) * env(int(0.5 * SR), 0.002, 0.11))

# wading in, and the wade to the plank
for t0 in (0.15, 1.05, 1.95): add(t0, slosh(0.85), 0.05, 'wade slosh')
for t0 in (C['carry0'] + 0.05, C['carry0'] + 0.7): add(t0, slosh(0.7), 0.05, 'wade slosh')
# A01 press and lift
add(C['press'] - 0.02, squelch(0.3), 0.10, 'press squelch'); add(C['pressUp'], suck(0.25), 0.07, 'lift suck')
# A02 scoop, slap, pats
add(C['scoop'] - 0.02, squelch(0.25), 0.08, 'scoop squelch'); add(C['scoop'] + 0.2, suck(0.2), 0.06, 'scoop suck')
add(C['slap'], slap(), 0.12, 'slap on the lump')
for k in ('pat1', 'pat2', 'pat3'): add(C[k], pat(), 0.08, 'pat')
# toolbelt
add(C['toolbelt'], pat(), 0.05, 'hand on belt')
for k, f in (('subr', 2900), ('spec', 3500), ('point', 4100)): add(C[k], tick(f), 0.05, 'tool tick')
# stakes rise into place
for i in range(4): add(C['site'] + 0.12 * i + 0.3, thunk(), 0.07, 'stake thunk')
# riffle of index cards
t0 = C['L5']
while t0 < C['L5end']: add(t0 + 0.2, paper(), 0.025, 'card riffle'); t0 += 0.42
# label sticks to the word
add(C['label'] + 0.08, paper(), 0.06, 'label slap'); add(C['label'] + 0.1, pat(), 0.03, 'label slap')
# A04/A05 plunge, grope, grasp, pull, snap
add(C['run'], squelch(0.3), 0.10, 'hand plunge'); add(C['run'] + 0.45, squelch(0.2), 0.04, 'grope'); add(C['run'] + 1.0, squelch(0.2), 0.04, 'grope')
add(C['grasp'], squelch(0.25), 0.06, 'grasp'); add(C['grasp'] + 0.2, suck(0.45), 0.08, 'pull suction'); add(C['snap'] - 0.02, pop(), 0.12, 'strands break')
# drips (same release times and fall time as scene.js); on the plank they tap, on mud they plop
fall = led['drips']['fall_s']; rel = [C['snap'] + o for o in led['drips']['after_snap']] + [C['flick'] + o for o in led['drips']['after_flick']] + [C['snap2'] + o for o in led['drips']['after_snap2']]
for r in rel:
    if r >= C['set']: continue
    onplank = C['carry0'] + 0.9 < r < C['set']
    add(r + fall, tap() if onplank else plop(480 + 80 * ((r * 7.3) % 1)), 0.035 if onplank else 0.045, 'drip ' + ('on plank' if onplank else 'on mud'))
# spectacles
add(C['easy'] + 0.2, click(4200), 0.02, 'spectacles')
# A06 cards: leave the hand, land on the clip
for k in ('k1', 'k2', 'k3', 'k4', 'k5'): add(C[k] - 0.05, paper(), 0.05, 'card flick'); add(C[k] + 0.28, click(2400), 0.045, 'card clip')
# A07 the splat on the cards
add(C['splat'], slap(), 0.07, 'mud splat on paper'); add(C['splat'] + 0.05, slap(), 0.05, 'mud splat on paper')
# A08 drop
land = C['drop'] + 0.22; add(land, plop(260), 0.12, 'drop plop'); add(land + 0.01, splash(), 0.07, 'splash')
# A09 program: tool drawn, pointer hops, brackets, filter, X1
add(C['ng'], click(1800), 0.05, 'tool drawn'); add(C['search'], tick(3800), 0.03, 'search on')
for i in range(6): add(C['scan'] + 0.14 + i * (C['block'] - C['scan'] - 0.1) / 6, tick(3000 + 150 * i), 0.025, 'pointer hop')
for j in range(3): add(C['block'] + 0.03 * j, click(2200), 0.04, 'bracket')
add(C['red'] + 0.3, tick(2000), 0.025, 'brackets drop'); add(C['x1'], click(2800), 0.05, 'X1 bound')
# A10 second pull, carry, set down
add(C['grab2'], squelch(0.25), 0.07, 'grasp'); add(C['grab2'] + 0.12, suck(0.3), 0.08, 'pull suction'); add(C['snap2'] - 0.02, pop(), 0.12, 'strands break')
add(C['set'], knock(), 0.16, 'cube on dry plank'); add(C['set'] + 0.02, pat(), 0.04, 'wet base')

mix = voice + out; peak = np.abs(mix).max()
if peak > 0.98: mix *= 0.98 / peak
o = wave.open(str(SEG / 'round.wav'), 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix * 32767).astype('<i2').tobytes()); o.close()
json.dump({'note': 'synthesized contact sounds (numpy), placed on ledger.json cues; voice.wav untouched underneath', 'events': log}, open(SEG / 'sfx_events.json', 'w'), indent=0)
print(f'round.wav {N / SR:.3f}s  {len(log)} sound events  sfx peak {np.abs(out).max():.3f}  mix peak {np.abs(mix).max():.3f}')
