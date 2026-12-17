#!/usr/bin/env python3
"""Writes parts.subset.json: the registry rows this lineage uses, so the page
never fetches the 3.6 MB registry. Run from anywhere:  python3 build-subset.py

Per part: box `b`, footprint `s`, male ports from nabugo-ports.json. Where the
port registry has no row (the known gap), the male ports are read from the
.dat geometry instead: every `stud.dat` primitive reached through line type 1
references (aliases followed). The same .dat reading is run for every part and
compared with the registry as a second method.
"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
WANT = ['3001', '3003', '3004', '3005', '3020', '3022', '3023', '3024', '3039', '3068b']

parts = {e['id']: e for e in json.load(open(os.path.join(ROOT, 'nabugo-parts.json')))['parts']}
ports = json.load(open(os.path.join(ROOT, 'nabugo-ports.json')))['map']

def find(name):
    name = name.replace('\\', '/').lower()
    for d in ('parts', 'p'):
        f = os.path.join(ROOT, 'ldraw', d, name)
        if os.path.exists(f):
            return f
    return None

def mul(A, B):  # 3x4 affine compose: A after B
    R = [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    t = [sum(A[i][k] * B[k][3] for k in range(3)) + A[i][3] for i in range(3)]
    return [R[i] + [t[i]] for i in range(3)]

def protrusions(name, M, out, depth=0):
    """Collect origins of protruding-cylinder primitives (file name pattern from LDraw: stud*.dat, not hollow-under ones)."""
    f = find(name)
    if not f or depth > 8:
        return None
    alias = None
    for line in open(f, errors='ignore'):
        tok = line.split()
        if len(tok) >= 4 and tok[0] == '0' and tok[1] == '~Moved' and tok[2] == 'to':
            alias = tok[3]
        if len(tok) >= 15 and tok[0] == '1':
            v = list(map(float, tok[2:14]))
            sub = ' '.join(tok[14:])
            L = [[v[3], v[4], v[5], v[0]], [v[6], v[7], v[8], v[1]], [v[9], v[10], v[11], v[2]]]
            W = mul(M, L)
            base = os.path.basename(sub.replace('\\', '/')).lower()
            if re.fullmatch(r'stud(2|2a)?\.dat', base):
                out.append([round(W[0][3], 3), round(W[1][3], 3), round(W[2][3], 3)])
            else:
                protrusions(sub, W, out, depth + 1)
    return alias

I = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]
out = {'units': 'LDU', 'frame': 'LDraw, Y down', 'source': ['nabugo-parts.json', 'nabugo-ports.json', 'ldraw/parts/*.dat'], 'parts': {}}
for pid in WANT:
    geo = []
    alias = protrusions(pid + '.dat', I, geo)
    row = parts.get(pid) or (alias and parts.get(alias))
    reg = ports.get(pid) if isinstance(ports.get(pid), list) else None
    male_reg = sorted([p[1:4] for p in reg if p[0] == 0]) if reg is not None else None
    male_geo = sorted(geo)
    male = male_reg if male_reg is not None else male_geo
    out['parts'][pid] = {
        'd': re.sub(r'\s+', ' ', row['d']), 'b': row['b'], 's': row['s'],
        'male': male, 'maleFrom': 'nabugo-ports.json' if male_reg is not None else 'ldraw .dat geometry',
        'boxFrom': 'nabugo-parts.json' + ('' if pid in parts else ' (row ' + alias + ', alias in .dat)'),
        'datAgrees': (sorted(map(lambda p: [float(x) for x in p], male)) == [[float(x) for x in p] for p in male_geo]),
    }
    print(pid, out['parts'][pid]['d'], 'male', len(male), out['parts'][pid]['maleFrom'], 'datAgrees', out['parts'][pid]['datAgrees'])
json.dump(out, open(os.path.join(HERE, 'parts.subset.json'), 'w'), indent=1)
