#!/usr/bin/env python3
"""M-42 R0 depth/event score. Reads seg.json (the voice is the clock), finds the spoken phrases from the loudness
envelopes, and writes score.json: phrases, word cues, and the foreground / midground / background event schedule that
both scene.js (picture) and sound.py (composed room sound) read. Re-voicing the round re-times everything here.

  python3 films/onyx/M-42/R0/score.py [--alt]      (--alt writes score_alt.json, the comparison schedule)

Word cues inside a phrase are estimates (a fraction of the phrase), not forced alignment; the fractions are listed."""
import json, sys
from pathlib import Path
R = Path(__file__).resolve().parent; seg = json.load(open(R / 'seg.json')); FPS = seg['fps']; DUR = seg['duration']
ALT = '--alt' in sys.argv

def phrases(env, t0, t1, thr=0.12, gap=2, minlen=0.2):
    out, cur, run = [], None, 0
    for i in range(int(t0 * FPS), min(len(env), int(t1 * FPS) + 2)):
        on = env[i] >= thr
        if on:
            if cur is None: cur = [i / FPS, i / FPS]
            elif run >= gap: out.append(cur); cur = [i / FPS, i / FPS]
            cur[1] = (i + 1) / FPS; run = 0
        else: run += 1
    if cur: out.append(cur)
    merged = []
    for p in out:                                    # a blip shorter than minlen joins the phrase before it
        if merged and (p[1] - p[0] < minlen or p[0] - merged[-1][1] < 0.05): merged[-1][1] = p[1]
        else: merged.append(p)
    return [[round(a, 3), round(b, 3)] for a, b in merged]

L = {l['i']: l for l in seg['lines']}
NP = phrases(seg['env']['NARRATOR'], L[0]['t0'] - 0.1, L[0]['t1'] + 0.1)
NAMES = ['In a grand hall,', 'where a thousand guests are eating and drinking,', 'two figures stand apart.',
         'One is The Warrior (representing Conflict,', 'Thesis versus Antithesis).', 'He wears armor and carries a sword.',
         'He believes that change comes from struggle.', 'Force against force.', 'One hundred divisions against one hundred divisions.']
if len(NP) != len(NAMES): sys.exit(f'expected {len(NAMES)} narration phrases, found {len(NP)}: {NP}')
WP = phrases(seg['env']['THE WARRIOR'], L[1]['t0'] - 0.1, L[2]['t1'] + 0.1, gap=2)
WNAMES = ['I will conquer this hall.', 'I will defeat the host.', 'I will impose my order.', 'History is written in blood.']
if len(WP) != len(WNAMES): sys.exit(f'expected {len(WNAMES)} warrior phrases, found {len(WP)}: {WP}')
at = lambda k, f: round(NP[k][0] + f * (NP[k][1] - NP[k][0]), 3)
cue = dict(
    hall=NP[0][0], eating=at(1, .55), drinking=at(1, .80), two_figures=NP[2][0], apart=at(2, .70), warrior=at(3, .22), conflict=at(3, .78),
    thesis=NP[4][0], armor=at(5, .27), sword=at(5, .80), struggle=at(6, .74), force1=NP[7][0], force2=at(7, .62),
    div1=NP[8][0], against=at(8, .42), div2=at(8, .57), div_end=NP[8][1],
    cut=round(L[1]['t0'] - 3 / FPS, 3),           # cut on the line: three frames before the Warrior's first word
    w_conquer=WP[0][0], w_defeat=WP[1][0], w_impose=WP[2][0], w_blood=WP[3][0], blood_word=at_w if (at_w := round(WP[3][0] + .72 * (WP[3][1] - WP[3][0]), 3)) else 0,
)
# ---- the event schedule: who does what, on which depth plane, with which sound -------------------------------------
# The rule (stated through action): at this dinner the guests keep eating and drinking, whatever happens.
# The pressure: every escalation the narration names is answered by the Warrior with force (a step, a stamp, a set of the
# shoulders), and every one of those jolts the same front table. The table's wine glass keeps the record (persistent state).
ev = []
def E(t, plane, who, what, sound=None, **k): ev.append(dict(t=round(t, 3), plane=plane, who=who, what=what, sound=sound, **k))
# BG: the bow-tie man eats on a fixed clock (fork to mouth), the woman at the right table drinks on a slower one.
bite = 2.4 if not ALT else 3.6
t = 0.9
while t < cue['cut'] - 0.6: E(t, 'BG', 'bowtie', 'bite', 'clink_far'); t += bite
t = 1.6
while t < cue['cut'] - 0.8: E(t, 'BG', 'redwoman', 'bite', 'clink_far'); t += 3.1 if not ALT else 4.6
t = 0.4
while t < cue['cut'] - 0.8: E(t, 'MG', 'suitman', 'talk', None); t += 2.7
sips = [cue['drinking'] - 0.35] + [cue['drinking'] - 0.35 + 4.4 * k for k in range(1, 5)]
for s in sips:
    if s < cue['cut'] - 1.2: E(s, 'BG', 'drinker', 'sip', 'tink_far')
# MG: the Troublemaker does nothing but stand apart; one sip at 'two figures stand apart', one at the second 'force'.
E(cue['two_figures'] + 0.3, 'MG', 'troublemaker', 'sip', None)
E(cue['force2'] + 0.25, 'MG', 'troublemaker', 'sip', None)
# FG: the Warrior's force, and its consequence on the front table (same rule every time).
force = [('shift', 'apart', cue['two_figures'] + 0.35, 2), ('set', 'conflict', cue['conflict'], 3), ('settle', 'armor', cue['armor'] - 0.15, 4),
         ('grip', 'sword', cue['sword'], 6), ('step', 'struggle', cue['struggle'], 16), ('stamp', 'force1', cue['force1'] + 0.05, 10),
         ('stamp', 'force2', cue['force2'], 10), ('set', 'div1', cue['div1'] + 0.1, 6), ('set', 'div2', cue['div2'], 6)]
if ALT: force = [f for f in force if f[0] in ('step', 'stamp')]   # comparison: only the three big beats, no small ones
for what, label, tt, adv in force:
    E(tt, 'FG', 'warrior', what, 'armor' if what in ('step', 'stamp') else 'armor_small', advance=adv, label=label)
    E(tt + 0.04, 'FG', 'glass', 'jolt', 'glass_rattle' if what in ('step', 'stamp') else 'glass_tick', strength=adv / 10, cause=label)
# ---- repair (after independent critique): the room answers the same force --------------------------------------------
# Each Warrior force event (the jolt that the glass records) also reaches the guests, nearest first, a beat after it.
# A guest either LOOKS (head turns toward him: a cut-out head substitution, then back to the plate, which is the rule) or
# FLINCHES (a hop, a transient lean, and a persistent lean/shift of the chair away from him that never goes back).
# As the force grows, looks stop returning and eating stops: the dinner keeps its rule less and less, and the crowd
# at the cut is arranged differently from the crowd at the start. Every reaction names its cause.
GUESTS = ['bowtie', 'redwoman', 'suitman', 'drinker', 'rightman']
hop = lambda d: [(g, 'flinch', d + 0.03 * i, dict(hop=4)) for i, g in enumerate(GUESTS)]
REACT = {
    'apart':    [('suitman', 'look', .35, dict(hold=1.3)), ('bowtie', 'flinch', .25, dict(tl=-.16, hold=1.0))],
    'conflict': [('redwoman', 'flinch', .25, dict(lean=.035, dx=5, tl=.05, hold=.6, hop=2)), ('drinker', 'flinch', .5, dict(tl=-.08, hold=.8))],
    'armor':    [('bowtie', 'flinch', .3, dict(tl=-.14, hold=.9))],
    'sword':    [('suitman', 'look', .3, dict(hold=1.7)), ('drinker', 'flinch', .45, dict(lean=-.05, dx=-3, hold=.5))],
    'struggle': [('rightman', 'look', .2, dict(hold=2.4)), ('rightman', 'flinch', .2, dict(tl=-.06, hold=2.2)),
                 ('redwoman', 'flinch', .35, dict(dx=10, lean=.02, hop=2, sound='chair_far')), ('bowtie', 'stop', .3, {}), ('bowtie', 'flinch', .3, dict(lean=-.10))],
    'force1':   hop(.05) + [('suitman', 'stop', .15, {}), ('suitman', 'look', .15, dict(hold=None)), ('suitman', 'flinch', .15, dict(lean=.04))],
    'force2':   hop(.05) + [('drinker', 'stop', .2, {}), ('drinker', 'flinch', .2, dict(lean=.11, dx=6)),
                 ('redwoman', 'flinch', .3, dict(dx=10, lean=.02, sound='chair_far'))],
    'div1':     [('redwoman', 'flinch', .4, dict(dx=9, lean=.03, sound='chair_far')), ('bowtie', 'flinch', .4, dict(lean=-.06, dx=-3))],
    'div2':     [('rightman', 'look', .25, dict(hold=None)), ('rightman', 'flinch', .25, dict(lean=-.05)),
                 ('suitman', 'flinch', .35, dict(lean=.04, dx=4)), ('drinker', 'flinch', .45, dict(lean=.04, dx=4))],
}
for what, label, tt, adv in force:
    for who, kind, d, k in REACT.get(label, []):
        k = dict(k); snd = k.pop('sound', 'chair_far' if kind == 'flinch' and k.get('dx', 0) >= 8 else None)
        E(tt + d, 'BG' if who in ('bowtie', 'drinker', 'redwoman') else 'MG', who, kind, snd, cause=label, **k)
# a guest who has stopped no longer eats: drop clock events after the stop (the rule gives way)
stops = {e['who']: e['t'] for e in ev if e['what'] == 'stop'}
ev[:] = [e for e in ev if not (e['what'] in ('bite', 'sip', 'talk') and e['who'] in stops and e['t'] > stops[e['who']])]
# the plan he states: two blocks of a hundred on the floor, the Troublemaker between them
E(cue['div1'], 'FLOOR', 'divisions', 'block_left', None); E(cue['div2'], 'FLOOR', 'divisions', 'block_right', None)
ev.sort(key=lambda e: e['t'])
out = dict(film='M-42', seg='R0', alt=ALT, fps=FPS, duration=DUR, narration_phrases=[dict(text=n, t0=a, t1=b) for n, (a, b) in zip(NAMES, NP)],
           warrior_phrases=[dict(text=n, t0=a, t1=b) for n, (a, b) in zip(WNAMES, WP)], cue=cue, events=ev,
           note='word cues are fractions of envelope-detected phrases (eating .55, drinking .80, apart .70, warrior .22, conflict .78, armor .27, sword .80, struggle .74, force2 .62, against .42, div2 .57, blood .72)')
f = R / ('score_alt.json' if ALT else 'score.json'); json.dump(out, open(f, 'w'), indent=1); print(f, len(ev), 'events'); print(json.dumps(cue))
