#!/usr/bin/env python3
"""forage.py — for every thing an ONYX film has to show, what already exists to show it.

  python3 tools/onyx/forage.py  ->  films/onyx/residue/forage.json

Three stocks, searched with the same need (films/onyx/plates/needs.json):
  archive     camera footage in cineosis-lab (15,149 shots)            CLIP text -> image
  residue     code-made frames and stills from the studio repos        CLIP text -> image
  repertoire  named actions, characters, subjects and swarms           CLIP text -> text, plus shared words
Plus storyboard characters (inventory figure crops) matched by image to residue frames, both sides centred.

Scores are not comparable across stocks (a phrase lands differently on photographs and drawings), so each
need also gets z: how far its best hit stands above that stock's typical score for the same phrase.
"""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from seek import encode
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
RES = f'{ROOT}/films/onyx/residue'; LAB = '/home/user/cineosis-lab/lab'
needs = json.load(open(f'{ROOT}/films/onyx/plates/needs.json')); needs.pop('_about', None)
E = np.load(f'{LAB}/cache/emb.npy'); eids = json.load(open(f'{LAB}/cache/emb_ids.json'))
shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
det = json.load(open(f'{ROOT}/films/onyx/plates/arch_detail.json'))
J = encode(['a completely black frame', 'a blank white screen', 'a title card with white text on black', 'film leader countdown numbers', 'credits text on screen'])
junk = (E @ J.T).max(1); AJ = (junk > np.percentile(junk, 95)) | np.array([det.get(i, 99) < 14 for i in eids])

frames = json.load(open(f'{RES}/frames.json')); R = np.load(f'{RES}/emb.npy'); frames = frames[:len(R)]
items = {i['rel']: i for i in json.load(open(f'{RES}/items.json'))}; projects = json.load(open(f'{RES}/projects.json'))
rj = (R @ J.T).max(1); RJ = rj > np.percentile(rj, 92)            # blank canvases, title cards and UI text in the residue
TXT = encode(['a page of text', 'a screenshot of a web page with text', 'a spreadsheet table', 'a user interface with buttons'])
RJ |= (R @ TXT.T).max(1) > np.percentile((R @ TXT.T).max(1), 85)  # pages of words show nothing to film
rep = json.load(open(f'{RES}/repertoire.json')); RE = np.load(f'{RES}/rep_emb.npy')
STOP = set('a an the of on in to and with his her its at by from into onto over one two who is are as for that this then'.split())
def words(t): return {w for w in re.findall(r'[a-z]+', t.lower()) if w not in STOP and len(w) > 2}

COARSE = {'cineosis-lab/lab', 'cineosis-lab', 'bolas', 'tractor-dce-gyo', 'secondhand-motion'}
DEPTH = [('secondhand-motion/shots/', 3), ('bolas/paeleo/handmade/', 4), ('bolas/paeleo/scion/oulipo/films/swarm/', 7),
         ('bolas/paeleo/', 3), ('tractor-dce-gyo/films/onyx/', 4), ('tractor-dce-gyo/films/', 3), ('bolas/allways', 3), ('bolas/afterlight/', 3)]
def norm(p):
    """one project, not one per revision folder"""
    for pre, n in DEPTH:
        if p.startswith(pre): return '/'.join(p.split('/')[:n])
    return p
def provenance(rel):
    it = items.get(rel, {}); p = projects.get(it.get('project'), {}); proj = it.get('project')
    if proj in COARSE:   # a repo or lab root says nothing: name the folder (or, for catalogued films, the film)
        parts = rel.split('/'); proj = '/'.join(parts[:4]) if it.get('cat') or parts[1] == 'films' else '/'.join(parts[:3 if parts[1] != 'lab' else 4])
    proj = norm(proj or '')
    return {'project': proj, 'swarm': it.get('swarm'), 'cat': it.get('cat'), 'about': (it.get('cat') or p.get('text', ''))[:240]}

def z(s, top): return float((top - s.mean()) / (s.std() + 1e-9))

out = {}
for film, rows in needs.items():
    fo = []
    for kind, side, desc, q in rows:
        t = encode([q])[0]
        # archive: one shot per source title
        a = E @ t; a[AJ] = -1; picks, seen = [], set()
        for i in np.argsort(-a)[:400]:
            ti = shots[eids[i]]['title'].split(' · ')[0][:24]
            if ti in seen: continue
            seen.add(ti); picks.append({'id': eids[i], 'title': shots[eids[i]]['title'].split(' · ')[0], 'year': shots[eids[i]].get('year'), 'slug': shots[eids[i]]['slug'], 's': round(float(a[i]), 3)})
            if len(picks) == 6: break
        # residue: one frame per project
        r = R @ t; r[RJ] = -1; rp, seenp, own = [], set(), []
        for i in np.argsort(-r)[:800]:
            fr = frames[i]; pv = provenance(fr['rel'])
            if pv['project'] in seenp: continue
            if (pv['project'] or '').startswith(f'tractor-dce-gyo/films/onyx/{film}'):   # this film's own earlier rounds: kept apart
                if len(own) < 3 and pv['project'] not in {o['project'] for o in own}: own.append({'rel': fr['rel'], 'f': fr['f'], 's': round(float(r[i]), 3), **pv})
                continue
            seenp.add(pv['project']); rp.append({'rel': fr['rel'], 'f': fr['f'], 't': fr.get('t'), 's': round(float(r[i]), 3), **pv})
            if len(rp) == 8: break
        # repertoire: text against text, nudged by shared words
        w = words(desc + ' ' + q); rs = RE @ t + np.array([0.02 * len(w & words(x['title'] + ' ' + x['text'])) for x in rep])
        rr = [{**{k: rep[i][k] for k in ('src', 'id', 'title', 'where')}, 'text': rep[i]['text'][:200], 's': round(float(rs[i]), 3)} for i in np.argsort(-rs)[:6]]
        fo.append({'kind': kind, 'side': side, 'need': desc, 'q': q, 'archive': picks, 'residue': rp, 'own': own, 'repertoire': rr,
                   'z_archive': round(z(a[~AJ], a.max()), 2), 'z_residue': round(z(r[~RJ], r.max()), 2)})
    out[film] = {'needs': fo}

# storyboard characters -> code-made figures, both sets centred on their own mean
INV = f'{ROOT}/films/onyx/inventory'
inv = json.load(open(f'{INV}/items.json')); X = np.load(f'{INV}/emb.npy')
Xc = X - X.mean(0); Xc /= np.linalg.norm(Xc, axis=1, keepdims=True)
Rc = R - R.mean(0); Rc /= np.linalg.norm(Rc, axis=1, keepdims=True)
for film in out:
    figs = [it for it in inv if it['film'] == film and it['kind'] == 'figure']
    best = []
    for it in figs[:12]:
        s = Rc @ Xc[it['i']]; s[RJ] = -1; seenp, hits = set(), []
        for i in np.argsort(-s)[:300]:
            pv = provenance(frames[i]['rel'])
            if pv['project'] in seenp: continue
            seenp.add(pv['project']); hits.append({'rel': frames[i]['rel'], 'f': frames[i]['f'], 's': round(float(s[i]), 3), **pv})
            if len(hits) == 5: break
        best.append({'figure': it['i'], 'page': it['page'], 'hits': hits})
    out[film]['figures'] = best

# which code-made projects answer the most films
from collections import Counter, defaultdict
pc, pf = Counter(), defaultdict(set)
for film, o in out.items():
    for n in o['needs']:
        for h in n['residue'][:3]: pc[h['project']] += 1; pf[h['project']].add(film)
json.dump({'films': out, 'projects_by_reach': [{'project': p, 'needs': c, 'films': sorted(pf[p])} for p, c in pc.most_common(60)]}, open(f'{RES}/forage.json', 'w'))
print('needs', sum(len(o['needs']) for o in out.values()))
for p, c in pc.most_common(15): print(c, len(pf[p]), p)
