#!/usr/bin/env python3
"""M-27 R1 "The speed of a horse" — build step: the temporal-mode timeline and the original score.

Run from the repository root:  python3 films/onyx/M-27/R1/build.py
Inputs : seg.json (lines, voice envelope), voice.wav, assets/{rider,wire,bigtrain}/frames.json (forage.py), assets/assets.json (cut.py).
Outputs: assets/timeline.json  the native working state of SCION 79 for this round:
           cues    word cues found from the voice envelope (phrase onsets), so a re-voice moves every cut and action;
           units   mode-tagged shot units (speaker | embodied | infrastructure | mediated) with source id, source interval,
                   capture/output time ratio, and the measured check that output duration x ratio == source duration;
           derivs  transformation lineage of every mediated-image derivative (crop, mirror, re-time) with its parent clip;
           score   the original score's pulse / phrase / counter-rhythm events, unit by unit;
           route   the Chicago -> New York context marker (SCION 91: restore enough context to recognise the leap).
         round.wav voice.wav (synthetic voice, Kokoro-82M, untouched) + the newly composed score, mono 24 kHz.
Deterministic: same inputs, same bytes."""
import json, wave
from pathlib import Path
import numpy as np

SEG = Path(__file__).resolve().parent
A = SEG / 'assets'
seg = json.load(open(SEG / 'seg.json'))
FPS = seg['fps']; DUR = seg['duration']; env = seg['env']['THE TRANSMITTER']

# ---------- cues: phrase onsets from the voice envelope (threshold 0.06, gap >= 1 frame) ----------
def phrases(e, thr=.06):
    out, on, st = [], False, 0
    for i, v in enumerate(list(e) + [0]):
        if v > thr and not on: on, st = True, i
        if v <= thr and on: on = False; out.append([round(st / FPS, 3), round(i / FPS, 3)])
    return out
P = phrases(env)
assert len(P) == 22, f'expected 22 phrases in this voicing, got {len(P)}: re-check the cue map below'
on = lambda k: P[k][0]
def within(k0, k1, frac):                     # a word inside a run of phrases, placed by syllable share (estimate, flagged)
    a, b = P[k0][0], P[k1][1]; return round(a + (b - a) * frac, 3)
cues = {
    'speed': on(0), 'everything': on(2), 'line1_end': P[2][1],
    'before': on(3), 'information': on(4), 'horse': on(5),
    'now': on(6), 'it_moves': on(7), 'light': on(8),
    'we_send': on(9), 'send': within(10, 10, .25), 'pork': on(11), 'chicago': within(12, 12, .16), 'newyork': within(12, 12, .72), 'seconds': on(13),
    'control': on(14), 'markets': within(16, 17, .62), 'unite': within(18, 18, .55), 'nation': on(19),
    'communication': on(20), 'transportation': on(21), 'without': within(21, 21, .42), 'body': within(21, 21, .72), 'line2_end': P[21][1],
}
estimated = ['send', 'chicago', 'newyork', 'markets', 'unite', 'without', 'body']

# ---------- clips ----------
clip = {k: json.load(open(A / k / 'frames.json')) for k in ('rider', 'wire', 'bigtrain')}
def src(k): m = clip[k]; return dict(id=m['id'], title=m['title'], year=m['year'], page=m['page'], fetched=m['cut'], fps=m['fps'], clip_interval_in_film=m['interval'])

# ---------- mode-tagged shot units (cut on the word) ----------
c = cues
units = [
    dict(id='S1', mode='speaker', t0=0.0, t1=c['before'], what='page 2: the Transmitter presses the key on "everything"; the message slip leaves the key',
         source='media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/2.png (drawn, this film)', ratio=None),
    dict(id='S2', mode='embodied', t0=c['before'], t1=c['now'], what='riders at a gallop, normal speed; the slip rides with the lead rider',
         clip='rider', src_t0=14.0, ratio=1.0),
    dict(id='S3', mode='infrastructure', t0=c['now'], t1=c['we_send'], what='wires and poles from a moving vehicle, time-compressed 2:1; the slip becomes light on "light"',
         clip='wire', src_t0=26.05, ratio=2.0),
    dict(id='S4', mode='mediated', t0=c['we_send'], t1=c['control'], what='page 2 again: key on "send", the slip runs the page\'s own bolt from CHICAGO to NEW YORK, arriving on "seconds"',
         source='media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/2.png (drawn, this film)', ratio=None),
    dict(id='S5', mode='mediated', t0=c['control'], t1=c['communication'], what='one train shot, mirrored and re-timed 2:1, full frame (D1); on "markets" it splits into three labelled derivatives, each on its own clock; on "unite" they lock into one frame on one clock. The slip rides the locomotive',
         clip='bigtrain', src_t0=13.4, ratio=2.0, derivs=['D1', 'D2', 'D3']),
    dict(id='S6', mode='embodied', t0=c['communication'], t1=round(DUR, 4), what='the riders again, unaltered, normal speed; on "without" the slip leaves them at the speed of light; the bodies ride on',
         clip='rider', src_t0=17.6, ratio=1.0),
]
for u in units:
    u['out_dur'] = round(u['t1'] - u['t0'], 4)
    if u.get('clip') and u.get('ratio'):
        m = clip[u['clip']]; u['src_t1'] = round(u['src_t0'] + u['out_dur'] * u['ratio'], 4)
        lo, hi = m['cut']; assert lo - 1e-6 <= u['src_t0'] and u['src_t1'] <= hi + 1e-6, (u['id'], u['src_t0'], u['src_t1'], m['cut'])
        u['check'] = f"output {u['out_dur']:.3f} s x {u['ratio']:g} = source {u['src_t1'] - u['src_t0']:.3f} s ({u['src_t0']}-{u['src_t1']} s of the fetched clip)"
        u['source'] = src(u['clip'])
assert abs(units[-1]['t1'] - DUR) < 1e-3 and all(abs(units[i]['t1'] - units[i + 1]['t0']) < 1e-9 for i in range(len(units) - 1))

# ---------- derivative lineage (mediated images) ----------
# repair (after independent critique): the parent is now a shot in which the train itself travels (a streamliner approaching under
# telegraph poles and passing the camera), not a 4.5 s loop of a dark, static carriage side. Every derivative runs forward on its own clock
# from the moment it appears (t_at, src_at, rate); at "unite" all of them take D1's clock. No loops.
P0 = 13.4
derivs = [
    dict(id='D1', parent='bigtrain', t_at=c['control'], src_at=P0, rate=2.0, panel='centre (full frame before "markets" and after "unite")',
         ops=['crop to the frame or panel, following the locomotive', 'mirror (so the train travels left to right, as the message does)', 're-time: rate 2.0 (2:1) from 13.4 s'],
         parent_interval=[P0, round(P0 + 2.0 * (c['communication'] - c['control']), 3)]),
    dict(id='D2', parent='bigtrain', t_at=c['markets'], src_at=17.2, rate=2.5, panel='right',
         ops=['crop to a 1:1.7 panel, following the locomotive', 'mirror', 're-time: rate 2.5 from 17.2 s (ahead of D1)', 'duplicate of D1\'s parent'],
         parent_interval=[17.2, round(17.2 + 2.5 * (c['unite'] - c['markets']), 3)]),
    dict(id='D3', parent='bigtrain', t_at=c['markets'], src_at=14.9, rate=1.5, panel='left',
         ops=['crop to a 1:1.7 panel, following the locomotive', 'mirror', 're-time: rate 1.5 from 14.9 s (behind D1)', 'duplicate of D1\'s parent'],
         parent_interval=[14.9, round(14.9 + 1.5 * (c['unite'] - c['markets']), 3)]),
]
for d in derivs:
    d['source'] = src(d['parent']); d['status'] = 'DERIVATIVE: altered archive image, not documentary evidence of any place or route named on screen'
    lo, hi = clip['bigtrain']['cut']; assert lo <= d['parent_interval'][0] and d['parent_interval'][1] <= hi, (d['id'], d['parent_interval'])

# ---------- the key in S4: the Transmitter keys the message, one press at least every 0.5 s (repair: the S4 page held still for 1.7 s) ----------
keying = [[c['we_send'], .10], [c['send'], .24]]
_pat = [.09, .24, .09, .09, .24, .24, .09, .24, .09, .09]      # held times of the presses (short / long), not a claim of real Morse
t = c['send'] + .40; j = 0
while t < c['seconds'] - .12:
    h = _pat[j % len(_pat)]; keying.append([round(t, 3), h]); t += h + .14; j += 1
assert all(b[0] - a[0] <= .5 for a, b in zip(keying, keying[1:]))


route = dict(a='CHICAGO', b='NEW YORK', carriers={
    'horse': dict(label='HORSE RELAY', time='about 4 days (estimate: ~790 mi at Pony-Express-like relay pace)'),
    'wire': dict(label='TELEGRAPH', time='seconds'),
    'train': dict(label='EXPRESS TRAIN', time='about 20 h (1902 Twentieth Century Limited schedule)')})

# ---------- original score: one phrase (D F A G), three relations to action ----------
SR = 24000; N = int(round(DUR * SR)); out = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
MOTIF = [62, 65, 69, 67]                       # D4 F4 A4 G4: the phrase every section varies
ev = []                                        # (t, kind, pitch, gain, unit)
def note(t, m, g, dec=.35, bright=.25):
    i0 = int(t * SR); n = int(min(1.6, dec * 5) * SR); n = min(n, N - i0)
    if n <= 0: return
    x = np.arange(n) / SR; f = hz(m); y = (np.sin(2 * np.pi * f * x) + bright * np.sin(4 * np.pi * f * x) + .08 * np.sin(6 * np.pi * f * x)) * np.exp(-x / dec)
    y *= np.minimum(1, x / .004); out[i0:i0 + n] += g * y
def thump(t, g, f=70, dec=.07):
    i0 = int(t * SR); n = min(int(.35 * SR), N - i0)
    if n <= 0: return
    x = np.arange(n) / SR; ph = 2 * np.pi * (f * x + 40 * dec * (1 - np.exp(-x / dec))); out[i0:i0 + n] += g * np.sin(ph) * np.exp(-x / (dec * 1.6))
def click(t, g, dec=.004):
    i0 = int(t * SR); n = min(int(.03 * SR), N - i0)
    if n <= 0: return
    x = np.arange(n) / SR; r = np.random.default_rng(int(t * 1000)); out[i0:i0 + n] += g * (r.standard_normal(n) * .6 + np.sin(2 * np.pi * 2200 * x)) * np.exp(-x / dec)
def drone(t0, t1, m, g):
    i0, i1 = int(t0 * SR), min(N, int(t1 * SR)); x = np.arange(i1 - i0) / SR; L = (i1 - i0) / SR
    env_ = np.minimum(1, x / .6) * np.minimum(1, (L - x) / .8); f = hz(m)
    out[i0:i1] += g * env_ * (np.sin(2 * np.pi * f * x) + .3 * np.sin(2 * np.pi * 2 * f * x + .4))

U = {u['id']: u for u in units}
# S1 speaker: a drone enters; the key clicks on "speed" and "everything" (the pulse is not yet a pulse)
drone(.25, U['S5']['t1'] + .4, 38, .05)
for t in (c['speed'], c['everything']): click(t, .35); ev.append((t, 'key', None, .35, 'S1'))
# S2 embodied: the phrase is played by the gallop, not by a grid. Stride period and offsets wander (seeded), never quantised.
r = np.random.default_rng(79); t = U['S2']['t0'] + .05; k = 0
while t < U['S2']['t1'] - .1:
    per = .43 + .05 * r.standard_normal()
    for j, off in enumerate((0, .085 + .015 * r.standard_normal(), .19 + .02 * r.standard_normal())):
        thump(t + off, .22 if j == 2 else .15); ev.append((round(t + off, 3), 'hoof', None, .2, 'S2'))
    if k % 2 == 0: m = MOTIF[(k // 2) % 4]; note(t, m - 12, .10, dec=.5, bright=.1); ev.append((round(t, 3), 'phrase', m - 12, .1, 'S2'))
    t += per; k += 1
# S3 infrastructure: the same phrase compressed onto a regular 16th grid at 12 notes/s, rising; on "light" one held high tone
t = U['S3']['t0']; i = 0
while t < c['light']:
    m = MOTIF[i % 4] + 12 * (i // 8); g = .05 + .06 * (t - U['S3']['t0']) / (c['light'] - U['S3']['t0'])
    note(t, m, g, dec=.07, bright=.4); ev.append((round(t, 3), 'pulse', m, round(g, 3), 'S3')); t += 1 / 12; i += 1
drone(c['light'], U['S3']['t1'] + .2, 81, .035); ev.append((c['light'], 'light', 81, .035, 'S3'))
# S4 mediated (the page): the key on "send", then the phrase spelled as a click train while the slip runs the bolt; a ping on arrival
run1 = c['seconds']
for k0, hold in keying:                        # the sounder: a click down and a softer click up for every press the picture shows
    click(k0, .3); click(k0 + hold, .12); ev.append((k0, 'key', None, .3, 'S4'))
note(run1, 81, .09, dec=.6, bright=.1); ev.append((run1, 'arrive', 81, .09, 'S4'))
# S5 mediated (derivatives): three voices of the phrase, each on its derivative's re-timed clock, out of phase; on "unite" one chord
for d, base in zip(derivs, (62, 57, 50)):
    per = .72 / d['rate']; t = d['t_at']; i = 0
    while t < c['unite'] - .05:
        note(t, base + MOTIF[i % 4] - 62, .055, dec=.18, bright=.3); ev.append((round(t, 3), 'phase-' + d['id'], base + MOTIF[i % 4] - 62, .055, 'S5')); t += per; i += 1
for m in (50, 62, 65, 69): note(c['unite'], m, .06, dec=.9, bright=.15)
ev.append((c['unite'], 'unison', 'D F A', .06, 'S5'))
# S6 embodied again: the gallop returns, thinning; on "without" the light tone leaves with the slip; the end is the voice alone, then silence
t = U['S6']['t0'] + .05; r = np.random.default_rng(80); g = .14
while t < c['without']:
    for off in (0, .09, .2): thump(t + off, g)
    ev.append((round(t, 3), 'hoof', None, round(g, 3), 'S6')); t += .43 + .05 * r.standard_normal(); g *= .82
note(c['without'], 93, .05, dec=.25, bright=.05); ev.append((c['without'], 'light-leaves', 93, .05, 'S6'))

# ---------- mix: voice untouched + score about 18 dB under it ----------
w = wave.open(str(SEG / 'voice.wav')); assert w.getframerate() == SR and w.getnchannels() == 1
v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768; w.close()
v = np.pad(v, (0, max(0, N - len(v))))[:N]
rms = lambda x: float(np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))) if np.any(np.abs(x) > 1e-4) else 0
vr, sr_ = rms(v), rms(out); out *= (vr * 10 ** (-18 / 20)) / sr_
mix = v + out; pk = np.max(np.abs(mix)); mix = mix / pk * .89 if pk > .89 else mix
ww = wave.open(str(SEG / 'round.wav'), 'wb'); ww.setnchannels(1); ww.setsampwidth(2); ww.setframerate(SR); ww.writeframes((mix * 32767).astype(np.int16).tobytes()); ww.close()
score_db = 20 * np.log10(rms(out) / vr)

json.dump(dict(film='M-27', seg='R1', fps=FPS, duration=DUR, phrases=P, cues=cues, cues_estimated_within_phrase=estimated, units=units, keying=keying,
               derivs=derivs, route=route, motif=MOTIF, score_vs_voice_db=round(float(score_db), 1),
               score_events=[dict(t=float(e[0]), kind=e[1], pitch=e[2], gain=e[3], unit=e[4]) for e in ev]), open(A / 'timeline.json', 'w'), indent=1)
print('cues', cues); [print(u['id'], u['mode'], u['t0'], u['t1'], u.get('check', '')) for u in units]; print('score vs voice dB', round(float(score_db), 1))
