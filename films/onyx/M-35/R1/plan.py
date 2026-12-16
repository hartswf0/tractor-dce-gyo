#!/usr/bin/env python3
"""films/onyx/M-35/R1/plan.py — the round's working state, computed from the voice (the clock) and written to plan.json.

scene.js (picture) and score.py (sound) both read plan.json, so a re-voiced line moves cuts, beats and sound together.
What it holds (SCION 83's native objects, made explicit):
  sentences  speech bursts of the voice envelope grouped into the eight spoken sentences (gap >= 0.25 s = sentence break)
  shots      place/time blocks: address, day phase, recording date and source of each shot, its in-point, its motion
             annotation (direction, cycle, density) and its camera keys
  beats      the Warden's pulse: one beat every 0.5 s, suspended during the pause (the street), restarted from zero
  events     opening, shift change, pause, closure, restart
  cards      subtitle cards, one per sentence, timed to the sentence's own bursts
"""
import json, re
from pathlib import Path
D = Path(__file__).resolve().parent; seg = json.load(open(D / 'seg.json')); FPS = seg['fps']; DUR = seg['duration']
e = seg['env']['THE WARDEN'] + [0]
bursts, on = [], None
for i, v in enumerate(e):
    if v > .06 and on is None: on = i
    if v <= .06 and on is not None: bursts.append([on / FPS, i / FPS]); on = None
sents = [[bursts[0]]]
for b in bursts[1:]:
    (sents.append([b]) if b[0] - sents[-1][-1][1] >= .25 else sents[-1].append(b))
assert len(sents) == 8, f'expected 8 sentences, found {len(sents)}'
words = re.findall(r'[^.]+\.', seg['lines'][0]['text'] + ' ' + seg['lines'][1]['text'])
words = [w.strip() for w in words]; assert len(words) == 8
S = [dict(text=w, t0=s[0][0], t1=s[-1][1], bursts=s) for w, s in zip(words, sents)]
snap = lambda x: round(round(x * FPS) / FPS, 4)
cut = lambda x: snap(x - .12)
s6 = S[6]['bursts']                          # When you leave | the Factory | you go to | the Prison | or the Hospital
prison, hospital = snap(s6[3][0] - .08), snap(s6[4][0] - .08)
# t0/t1 = place on the round's clock; src = asset dir (or drawn page); inn = source second at the shot's first frame
SH = [
 dict(name='gate_dawn', t0=0, t1=cut(S[1]['t0']), kind='gate', address='THE GATE', phase='DAWN', date='drawn page 7 of this film',
      motion='queue advances toward camera, one step per beat; Warden still', density='low'),
 dict(name='school', t0=cut(S[1]['t0']), t1=cut(S[2]['t0']), kind='clip', src='assets/school', inn=0.4, address='SCHOOL', phase='MORNING',
      date='filmed for “Let’s Be Good Citizens at School” (1953)', motion='children stand along the wall; one girl crosses the floor, left to right, her own tempo', density='medium',
      cam=[[0, 1.06, .5, .5], [1, 1.0, .5, .48]]),
 dict(name='ledger', t0=cut(S[2]['t0']), t1=cut(S[3]['t0']), kind='clip', src='assets/ledger', inn=0.2, address='PAY DESK', phase='MORNING',
      date='filmed for “Two Pay Days” (1927)', motion='clerk’s hands enter figures, short irregular strokes', density='low',
      cam=[[0, 1.0, .45, .4], [1, 1.06, .42, .42]]),
 dict(name='hall', t0=cut(S[3]['t0']), t1=cut(S[4]['t0']), kind='clip', src='assets/hall', inn=0.3, address='HALL OF DESKS', phase='MORNING',
      date='filmed for “Fire and Police Service” (1947)', motion='rows recede to one vanishing point; heads bob at their own pace', density='high',
      cam=[[0, 1.0, .52, .45], [1, 1.22, .52, .42]]),
 dict(name='drill', t0=cut(S[4]['t0']), t1=cut(S[5]['t0']), kind='clip', src='assets/drill', inn=0.2, address='DRILL YARD', phase='MIDDAY',
      date='filmed for “Fire and Police Service” (1947)', motion='a row of firemen hold hoses on one diagonal, spray drifts right', density='high',
      cam=[[0, 1.7, .82, .55], [.08, 1.7, .82, .55], [.42, 1.0, .5, .5], [1, 1.0, .5, .5]]),
 dict(name='clock', t0=cut(S[5]['t0']), t1=cut(S[6]['t0']), kind='clip', src='assets/clock', inn=0.6, address='THE CLOCK', phase='DAY',
      date='filmed for “Two Pay Days” (1927)', motion='a wall clock (source cut) then a man arrives and hangs his hat', density='low',
      cam=[[0, 1.0, .5, .4], [1, 1.06, .5, .4]]),
 dict(name='street', t0=cut(S[6]['t0']), t1=prison, kind='clip', src='assets/street', inn=0.0, address='THE STREET', phase='SHIFT CHANGE',
      date='filmed for “Fire and Police Service” (1947)', motion='a crowd walks toward camera, every body at its own pace; no beat', density='high',
      cam=[[0, 1.0, .5, .5], [1, 1.0, .5, .5]]),
 dict(name='cell', t0=prison, t1=hospital, kind='page', src='/media/ch35_THE-WARDEN-vs-THE-SURFER/2.png', rect=[330, 715, 1000, 562],
      address='THE CELL', phase='NIGHT', date='drawn page 2 of this film', motion='eyes behind wire; the first command comes back as a balloon', density='low'),
 dict(name='hospital', t0=hospital, t1=cut(S[7]['t0']), kind='clip', src='assets/hospital', inn=0.1, address='THE WARD', phase='NIGHT',
      date='filmed for “Mental Hospital” (1953)', motion='an attendant’s hands at a patient’s head, slow', density='low',
      cam=[[0, 1.0, .5, .55], [1, 1.04, .5, .55]]),
 dict(name='gate_night', t0=cut(S[7]['t0']), t1=DUR, kind='gate', address='THE GATE', phase='ZERO',
      date='drawn page 7 of this film', motion='the same queue from the same place, again one step per beat', density='low'),
]
P = .5                                                                          # the Warden's beat
pause = [SH[6]['t0'], SH[6]['t1']]; restart = SH[9]['t0']
beats, n, k = [], 0, 1
while k * P < DUR - .05:
    t = round(k * P, 4); k += 1
    if pause[0] <= t < pause[1]: continue
    if t >= restart and n and beats[-1]['t'] < restart: n = 0
    n += 1; beats.append(dict(t=t, n=n))
events = [dict(t=S[0]['t0'], name='OPENING', note='first command; the queue takes its first step'),
          dict(t=pause[0], name='SHIFT CHANGE', note='the beat stops; the crowd is off the clock'),
          dict(t=pause[0], t1=pause[1], name='PAUSE', note='2 s hold at the crowd’s own speed; score drops out'),
          dict(t=restart, name='CLOSURE / RESTART', note='back at the gate at night; the count starts again from zero')]
cards = [dict(text=s['text'], t0=s['t0'], t1=(S[i + 1]['t0'] - .06 if i + 1 < len(S) else min(DUR - .05, s['t1'] + .5))) for i, s in enumerate(S)]
json.dump(dict(fps=FPS, dur=DUR, beat=P, sentences=S, shots=SH, beats=beats, events=events, cards=cards, pause=pause, restart=restart),
          open(D / 'plan.json', 'w'), indent=1, ensure_ascii=False)
for s in SH: print(f"{s['name']:11s} {s['t0']:6.3f}-{s['t1']:6.3f}  {s['address']}")
print('beats', len(beats), 'pause', pause, 'restart', restart)
