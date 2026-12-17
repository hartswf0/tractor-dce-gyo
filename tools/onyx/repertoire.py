#!/usr/bin/env python3
"""repertoire.py — the named things earlier practice already made: keyed actions, characters, drawn objects, swarms.

  python3 tools/onyx/repertoire.py  ->  films/onyx/residue/repertoire.json (+ rep_emb.npy, CLIP text)

Pictures alone do not say that Shim "carries the heavy end" or that a drawn sailboat exists that moves like
footage. These do, in their makers' words:
  crash-lab   132 keyed vignettes for Bola, Shim, Dot and extras (bolas/lab/crash-lab)
  range-test  motions one skeleton can perform, from joint range to everyday tasks (bolas/lab/range-test)
  physical    47 cartoon proofs, each naming what it proves (bolas/lab/the-physical)
  signs       the 45 cinema signs the family performed (bolas/lab/crash-lab)
  character   the bolas cast: dummies, the Found Odyssey cast, the paper poet (bolas/catalog.json)
  film        the bolas films and what each one did (bolas/catalog.json)
  subject     secondhand-motion subjects: a Quick, Draw! doodle moving as real footage moves
  swarm       the SCION swarms: each one a process, with its lineage and prompt
"""
import json, os, re, glob, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = f'{ROOT}/films/onyx/residue'; os.makedirs(OUT, exist_ok=True)
B = '/home/user/bolas'; SM = '/home/user/secondhand-motion'
rep = []
def add(src, id, title, text, where, **kw):
    rep.append(dict(src=src, id=id, title=title, text=re.sub(r'\s+', ' ', text).strip()[:500], where=where, **kw))

s = open(f'{B}/lab/crash-lab/index.html').read()
cats = dict(enumerate(['Feet and weight', 'Hands and objects', 'Touch between characters', 'A single gesture', 'Environment', 'Messy interactions', 'Acting Arena', 'Cineosis worlds']))
for n, m in enumerate(re.finditer(r"\bV\(\{cat:(\d+),(?:act:'[^']*',)?title:'((?:[^'\\]|\\.)*)',after:'((?:[^'\\]|\\.)*)',note:'((?:[^'\\]|\\.)*)'", s)):
    c, t, a, note = m.groups(); actors = set(re.findall(r"mk\('([A-O]2?)'", s[m.end():m.end() + 4000].split('\nV({')[0]))
    add('crash-lab', f'T{n + 1:03d}', t.replace("\\'", "'"), f"{cats[int(c)]}. {note}".replace("\\'", "'"), 'bolas/lab/crash-lab', after=a, cast=sorted(actors))
for m in re.finditer(r'"name": "([^"]+)"[^}]{0,400}?"(?:desc|description|line|def)": "([^"]+)"', s):
    add('sign', m.group(1), m.group(1), m.group(2), 'bolas/lab/crash-lab')
r = open(f'{B}/lab/range-test/index.html').read()
grp = {'A': 'Range of motion', 'B': 'Movement screen', 'C': 'Exercises', 'D': 'Locomotion', 'E': 'Tasks'}
for m in re.finditer(r"\bT\('([^']+)','([A-E])','((?:[^'\\]|\\.)*)','((?:[^'\\]|\\.)*)'", r):
    add('range-test', m.group(1), m.group(3), f"{grp[m.group(2)]}. {m.group(4)}", 'bolas/lab/range-test')
p = open(f'{B}/lab/the-physical/index.html').read()
for m in re.finditer(r"title:'((?:[^'\\]|\\.)*)',proves:'((?:[^'\\]|\\.)*)',principle:'((?:[^'\\]|\\.)*)'", p):
    add('physical', m.group(1), m.group(1), f"Proves {m.group(2)}. {m.group(3)}", 'bolas/lab/the-physical')
cat = json.load(open(f'{B}/catalog.json'))
for x in cat['characters']:
    add('character', x['id'], x['name'], f"{x.get('spec', '')}. {x['line']}", f"bolas/media/cast/{x.get('img', '')}", program=x['program'], img=x.get('img'))
for x in cat['films']:
    add('film', x['id'], x['title'], f"{x['line']} Cast: {', '.join(x.get('chars') or [])}", f"bolas/{x.get('file', '')}", program=x['program'])
for f in sorted(glob.glob(f'{SM}/shots/*/item.json')):
    try: o = json.load(open(f))
    except Exception: continue
    add('subject', o.get('id'), o.get('title') or o.get('id'), f"Quick, Draw! {o.get('category', '')} redrawn moving as the footage moves. {o.get('blurb', '')}",
        os.path.relpath(os.path.dirname(f), '/home/user'), status=o.get('status'), stage=o.get('stage'), cover=o.get('cover'))
sw = json.load(open(f'{B}/paeleo/scion/swarms.json')); sw = sw if isinstance(sw, list) else sw.get('swarms', sw)
aw = json.load(open(f'{B}/paeleo/allways/scion/scion-allways.json')); aw = aw if isinstance(aw, list) else aw.get('swarms', aw)
for x in list(sw) + list(aw):
    if not isinstance(x, dict): continue
    add('swarm', x.get('id'), x.get('title', ''), f"{x.get('family', '')}. {x.get('lineage', '')}. {x.get('prompt', '')}", 'bolas/paeleo/scion', family=x.get('family'))
json.dump(rep, open(f'{OUT}/repertoire.json', 'w'), indent=0)
from collections import Counter
print(len(rep), Counter(x['src'] for x in rep))
sys.path.insert(0, os.path.dirname(__file__)); from seek import encode
import numpy as np
E = np.concatenate([encode([f"{x['title']}. {x['text']}"[:300] for x in rep[i:i + 64]]) for i in range(0, len(rep), 64)])
np.save(f'{OUT}/rep_emb.npy', E.astype(np.float32)); print('embedded', E.shape)
