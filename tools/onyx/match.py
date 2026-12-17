#!/usr/bin/env python3
"""match.py — score every archive shot against every ONYX film, by storyboard image (page/panel/figure) and by words.

  python3 tools/onyx/match.py   ->  films/onyx/plates/match.json

Image channel: storyboard crops and archive frames are each centred on their own mean before cosine,
which removes most of the drawing-vs-photograph gap. Figures are tagged W (winner) / L (loser) by
zero-shot CLIP on the two role names. Text channel: worlds.json W and L phrasings.
Per film: absolute strengths, top shots per channel, and how shared those shots are with other films.
"""
import json, os, sys, re
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from seek import encode
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
LAB = '/home/user/cineosis-lab/lab'
INV = f'{ROOT}/films/onyx/inventory'
K = 60

man = {m['id']: m for m in json.load(open(f'{ROOT}/chapters/manifest.json'))}
worlds = json.load(open(f'{ROOT}/films/onyx/plates/worlds.json'))
E = np.load(f'{LAB}/cache/emb.npy'); ids = json.load(open(f'{LAB}/cache/emb_ids.json'))
shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
Ec = E - E.mean(0); Ec /= np.linalg.norm(Ec, axis=1, keepdims=True)
# junk frames (black, blank, title cards, leader) are pushed out of every channel
J = encode(['a completely black frame', 'a blank white screen', 'a title card with white text on black', 'film leader countdown numbers', 'credits text on screen'])
junk = (E @ J.T).max(1); JUNK = junk > np.percentile(junk, 95)
from PIL import Image
FRC = '/home/user/.onyx-kit/cache/arch_frames'; DET = f'{ROOT}/films/onyx/plates/arch_detail.json'
det = json.load(open(DET)) if os.path.exists(DET) else {}
if len(det) < len(ids):
    for i in ids:
        if i not in det and os.path.exists(f'{FRC}/{i}.jpg'):
            try:
                g = np.asarray(Image.open(f'{FRC}/{i}.jpg').convert('L').resize((96, 72)), np.float32)
                det[i] = round(float(min(g.std(), np.abs(np.diff(g, axis=1)).mean() * 6)), 1)
            except Exception: pass
    json.dump(det, open(DET, 'w'))
FLAT = np.array([det.get(i, 99) < 14 for i in ids]); JUNK = JUNK | FLAT
items = json.load(open(f'{INV}/items.json')); X = np.load(f'{INV}/emb.npy')
for it in items:   # low-detail crops say little about who or where
    g = np.asarray(Image.open(f"{INV}/crops/{it['i']:05d}.jpg").convert('L'), np.float32)
    it['detail'] = round(float(g.std()), 1)
Xc = X - X.mean(0); Xc /= np.linalg.norm(Xc, axis=1, keepdims=True)

PEO = None
if os.path.exists('/home/user/.onyx-kit/cache/people_f32.npy'):
    PEO = np.load('/home/user/.onyx-kit/cache/people_f32.npy')
    ix = {k: n for n, k in enumerate(ids)}
    PSHOT = np.array([ix[p['shot']] for p in json.load(open(f'{ROOT}/films/onyx/plates/cast/people.json'))['people']])
    Pc = PEO - PEO.mean(0); Pc /= np.linalg.norm(Pc, axis=1, keepdims=True)
def z(v): return (v - v.mean()) / (v.std() + 1e-9)
def role(r): return re.sub(r'^THE ', '', r or '').lower()

# tag figures W/L
for f, m in man.items():
    fi = [it for it in items if it['film'] == f and it['kind'] == 'figure']
    if not fi or not m.get('p2'): continue
    w = m['winner']; l = m['p1'] if w == m['p2'] else m['p2']
    if w == 'TIE': continue
    T = encode([f'an illustration of the {role(w)}', f'an illustration of the {role(l)}'])
    for it in fi:
        s = X[it['i']] @ T.T
        it['side'] = 'W' if s[0] - s[1] > 0.01 else 'L' if s[1] - s[0] > 0.01 else '?'

res, tops, wtops = {}, {}, {}
for f, m in man.items():
    r = {'id': f, 'author': None, 'winner': m['winner'], 'margin': (m['score2'] or 0) - (m['score1'] or 0) if m['winner'] == m['p2'] else (m['score1'] or 0) - (m['score2'] or 0)}
    ch = {}
    wd = worlds.get(f)
    if wd:
        for side in ('W', 'L'):
            v = encode(wd[side]).mean(0); v /= np.linalg.norm(v); s = E @ v
            ch['txt' + side] = s
    mine = [it for it in items if it['film'] == f]
    for name, sel in (('page', lambda it: it['kind'] in ('page', 'panel')), ('figW', lambda it: it['kind'] == 'figure' and it.get('side') == 'W'), ('fig', lambda it: it['kind'] == 'figure')):
        rows = [it['i'] for it in mine if sel(it) and it['detail'] > 28]
        if rows:
            S = Xc[rows] @ Ec.T            # crops x shots
            ch['img' + name] = np.sort(S, 0)[-2:].mean(0) if len(rows) > 1 else S[0]   # best two crops per shot
    for c in ch: ch[c] = np.where(JUNK, ch[c].min(), ch[c])
    # cast: winner figures against people cut out of archive frames
    if PEO is not None:
        rows = [it['i'] for it in mine if it['kind'] == 'figure' and it.get('side') == 'W' and it['detail'] > 28] or \
               [it['i'] for it in mine if it['kind'] == 'figure' and it['detail'] > 28]
        if rows:
            S = Xc[rows] @ Pc.T
            best = np.sort(S, 0)[-2:].mean(0) if len(rows) > 1 else S[0]
            v = np.full(len(ids), best.min()); np.maximum.at(v, PSHOT, best)
            ch['cast'] = np.where(JUNK, v.min(), v)
            o = np.argsort(-best)   # best person first, so each shot keeps its best person
            who = {}
            for pi in o:
                if PSHOT[pi] not in who: who[PSHOT[pi]] = int(pi)
                if len(who) >= K: break
            r['castwho'] = {ids[k]: p for k, p in who.items()}
    r['channels'] = {}
    zW = z(ch['txtW']) if 'txtW' in ch else None
    for c, s in ch.items():
        o = np.argsort(-s)[:K]
        if zW is not None and c != 'txtW':   # do this channel's best shots agree with the words?
            r.setdefault('agree', {})[c] = round(float(zW[o[:20]].mean()), 3)
        r['channels'][c] = {'strength': round(float(np.sort(s)[-10:].mean()), 4), 'top': [ids[i] for i in o], 'score': [round(float(s[i]), 4) for i in o]}
    # combined: winner-weighted
    zs = [w * z(ch[c]) for c, w in (('txtW', 1.0), ('cast', 0.9), ('imgfigW', 0.7), ('imgpage', 0.7), ('txtL', 0.5)) if c in ch]
    if zs:
        comb = np.max(np.stack(zs), 0); o = np.argsort(-comb)[:K]
        r['top'] = [ids[i] for i in o]; r['top_score'] = [round(float(comb[i]), 3) for i in o]
        tops[f] = set(r['top'][:40])
        if 'txtW' in ch: wtops[f] = set(r['channels']['txtW']['top'][:40])
    r['n'] = {k: sum(1 for it in mine if it['kind'] == k) for k in ('page', 'panel', 'figure')}
    r['n']['figW'] = sum(1 for it in mine if it.get('side') == 'W')
    res[f] = r

# sharing
from collections import Counter
cnt = Counter(s for t in tops.values() for s in t)
for f, r in res.items():
    if f in tops:
        r['shared'] = round(sum(1 for s in tops[f] if cnt[s] >= 3) / len(tops[f]), 3)
        r['unique'] = [s for s in r['top'][:40] if cnt[s] == 1][:12]
# source films that serve many ONYX films
src = {}
for f, t in wtops.items():
    for sh in t:
        src.setdefault(shots[sh]['title'], set()).add(f)
r_src = sorted(((k, sorted(v)) for k, v in src.items()), key=lambda x: -len(x[1]))
hubs = [{'id': s, 'films': sorted(f for f, t in tops.items() if s in t), 'title': shots[s]['title']} for s, n in cnt.most_common(60) if n >= 3]
json.dump({'films': res, 'hubs': hubs, 'sources': [{'title': k, 'films': v} for k, v in r_src[:80]], 'items_tagged': [{k: it.get(k) for k in ('i', 'film', 'page', 'kind', 'label', 'side')} for it in items]},
          open(f'{ROOT}/films/onyx/plates/match.json', 'w'))
print('films', len(res), 'hubs', len(hubs))
for f, r in res.items():
    c = r['channels']
    print(f, r['n'], 'W', c.get('txtW', {}).get('strength'), 'imgW', c.get('imgfigW', {}).get('strength'), 'page', c.get('imgpage', {}).get('strength'), 'shared', r.get('shared'))
