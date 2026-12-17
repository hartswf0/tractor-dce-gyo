#!/usr/bin/env python3
"""rank.py — which ONYX films to make first: an explicit trade-off between how strong the film can be,
how well the archive supplies it, how distinct its material is, and what its storyboard gives us.

  python3 tools/onyx/rank.py  ->  films/onyx/plates/rank.json

value = power + archive fit + distinctness + storyboard, weighted by lane (fit matters most for archive films).
The first slate is chosen greedily: each pick lowers the value of films by the same author or sharing a plate cluster,
so the slate covers different arguments, not three versions of one.
"""
import json, os
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
P = f'{ROOT}/films/onyx/plates'
M = json.load(open(f'{P}/match.json')); F = json.load(open(f'{P}/films.json'))
man = {m['id']: m for m in json.load(open(f'{ROOT}/chapters/manifest.json'))}
import re
def author(f):
    t = open(f"{ROOT}/{man[f]['file']}").read(); a = re.search(r'^\*\*([^*]+)\*\*\s*$', t, re.M)
    return a.group(1).split('(')[0].strip() if a else '?'
BOARD = {'photoreal': 1.0, 'cinematic': 1.0, 'photoreal nature': 1.0, 'photomontage': 0.9, 'photo-collage': 0.9, 'maps and photoreal': 0.9,
         'painterly': 0.8, 'boards': 0.8, 'comic': 0.6, 'painted': 0.6, 'expressionist': 0.6, 'neon': 0.5, 'neon comic': 0.5, 'comic and neon': 0.5,
         'UPA flat': 0.6, 'CRT': 0.4, 'mixed': 0.6, 'pixel': 0.7, 'diagram': 0.4, 'blueprint': 0.5, 'none': 0.2}
CH = ['txtW', 'imgpage', 'cast']
st = {c: np.array([M['films'][f]['channels'].get(c, {}).get('strength', np.nan) for f in F if f[0] == 'M'], float) for c in CH}
fids = [f for f in F if f[0] == 'M']
_ag = [max((v for c, v in M['films'][f].get('agree', {}).items() if c != 'txtL'), default=np.nan) for f in fids]; AGm, AGs = np.nanmean(_ag), np.nanstd(_ag) + 1e-9
zc = {c: (v - np.nanmean(v)) / (np.nanstd(v) + 1e-9) for c, v in st.items() if np.isfinite(v).any()}
out = []
for k, f in enumerate(fids):
    d = F[f]; m = M['films'][f]
    # words strength, plus the best image channel only as far as its shots agree with the words
    ag = max((v for c, v in m.get('agree', {}).items() if c != 'txtL'), default=None)
    zs = [zc['txtW'][k]] + ([(ag - AGm) / AGs] if ag is not None else [])
    fit = float(np.mean(zs))
    fitn = 1 / (1 + np.exp(-fit))                         # 0..1
    powern = (d['power'] - 1) / 2
    distinct = 1 - m.get('shared', 0)
    board = BOARD.get(d['board'], 0.5)
    wf = 0.35 if d['lane'] == 'archive' else 0.12
    value = 0.45 * powern + wf * fitn + 0.1 * distinct + 0.15 * board
    out.append({'id': f, 'author': author(f), 'title': man[f]['subtitle'], 'p1': man[f]['p1'], 'p2': man[f]['p2'], 'winner': man[f]['winner'],
                'lane': d['lane'], 'lead': d['lead'], 'power': d['power'], 'why': d['why'], 'drawn': d.get('drawn'), 'board': d['board'],
                'cluster': d.get('cluster'), 'fit': round(fitn, 3), 'fit_parts': {'words': round(float(zc['txtW'][k]), 2), 'agree': m.get('agree', {})},
                'distinct': round(distinct, 3), 'boardv': board, 'value': round(value, 3)})
out.sort(key=lambda r: -r['value'])
# greedy slate with redundancy penalty
left = {r['id']: dict(r) for r in out}; slate = []
while left and len(slate) < 8:
    b = max(left.values(), key=lambda r: r['value']); slate.append(b['id']); del left[b['id']]
    for r in left.values():
        if r['author'] == b['author']: r['value'] -= 0.12
        if r['cluster'] and r['cluster'] == b['cluster']: r['value'] -= 0.15
json.dump({'films': out, 'slate': slate}, open(f'{P}/rank.json', 'w'), indent=1)
for r in out: print(f"{r['id']} {r['value']:.3f} P{r['power']} fit {r['fit']:.2f} w {r['fit_parts']['words']} ag {max(r['fit_parts']['agree'].values(), default=None)} dist {r['distinct']:.2f} {r['lane']:7s} {r['author']}")
print('slate', slate)
