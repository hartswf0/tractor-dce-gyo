#!/usr/bin/env python3
"""tools/onyx/ready.py — list films whose every round is final (run.json + round.mp4, and the independent critic passed it,
found it inconclusive, or it was repaired after critique) and whose film.mp4 is missing or older than a round."""
import json, os
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
for D in sorted((REPO / 'films' / 'onyx').glob('M-*')):
    if not (D / 'timeline.json').exists(): continue
    T = json.load(open(D / 'timeline.json')); ok = True; newest = 0
    for s in T['segments']:
        if s['seg'] == 'TITLE': continue
        sd = D / s['seg']; run = sd / 'run.json'; mp4 = sd / 'round.mp4'; crit = sd / 'critic.json'
        if not (run.exists() and mp4.exists() and crit.exists()): ok = False; break
        v = json.load(open(crit)).get('verdict'); st = json.load(open(run)).get('status')
        if not (v in ('pass', 'inconclusive') or st == 'repaired'): ok = False; break
        newest = max(newest, mp4.stat().st_mtime)
    if ok and (not (D / 'film.mp4').exists() or (D / 'film.mp4').stat().st_mtime < newest): print(D.name)
