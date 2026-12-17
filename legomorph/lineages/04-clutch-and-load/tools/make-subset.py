#!/usr/bin/env python3
"""Write parts.subset.json for lineage 04 from the repository registries.

Run from anywhere:  python3 tools/make-subset.py
Reads  nabugo-parts.json (box, footprint), nabugo-ports.json (studs, tubes)
and, as a second method, the stud primitives in ldraw/parts/*.dat.
A part id that the registry lacks is resolved through the LDraw
"0 ~Moved to <id>" header of its .dat file (data, not code in the kernel).
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
OUT = os.path.join(HERE, '..', 'parts.subset.json')
WANT = ['3001', '3003', '3004', '3005', '3020', '3022', '3023', '3024',
        '3039', '3068b', '3795', '3034', '3832']

parts = {p['id']: p for p in json.load(open(os.path.join(ROOT, 'nabugo-parts.json')))['parts']}
ports = json.load(open(os.path.join(ROOT, 'nabugo-ports.json')))
pmap, axes = ports['map'], ports['axes']
LD = os.path.join(ROOT, 'ldraw')


def find(name):
    name = name.replace('\\', '/').lower()
    for d in ('parts', 'p'):
        f = os.path.join(LD, d, name)
        if os.path.exists(f):
            return f
    return None


def moved_to(pid):
    f = find(pid + '.dat')
    if not f:
        return None
    m = re.match(r'0 ~Moved to (\S+)', open(f, errors='replace').readline().strip())
    return m.group(1) if m else None


def mul(A, B):  # 3x4 affine compose, A after B
    r = [[sum(A[i][k] * B[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
    t = [sum(A[i][k] * B[k][3] for k in range(3)) + A[i][3] for i in range(3)]
    return [r[i] + [t[i]] for i in range(3)]


def ldraw_studs(name, M=None, depth=0, out=None):
    """Second method: positions of stud.dat primitives, by recursion through subfiles and stug-*.dat groups."""
    out = [] if out is None else out
    M = M or [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]]
    f = find(name)
    if not f or depth > 6:
        return out
    for line in open(f, errors='replace'):
        t = line.split()
        if len(t) < 15 or t[0] != '1':
            continue
        v = list(map(float, t[2:14]))
        L = [[v[3], v[4], v[5], v[0]], [v[6], v[7], v[8], v[1]], [v[9], v[10], v[11], v[2]]]
        child = ' '.join(t[14:]).replace('\\', '/').lower()
        W = mul(M, L)
        if child == 'stud.dat':
            out.append(tuple(round(W[i][3], 3) for i in range(3)))
        else:
            ldraw_studs(child, W, depth + 1, out)
    return out


res, report = {}, []
for pid in WANT:
    src = pid
    if src not in parts:
        src = moved_to(pid)
        if src not in parts:
            sys.exit('no registry entry for ' + pid)
    p = parts[src]
    pp = pmap.get(src)
    if pp is None:
        sys.exit('no port entry for ' + src)
    b, s = p['b'], p['s']
    nx, nz = round((b[3] - b[0]) / 20), round((b[5] - b[2]) / 20)
    foot_ok = sorted([nx, nz]) == sorted(s)
    reg = sorted((float(x), float(y), float(z)) for t, x, y, z, a in pp if t == 0)
    dat = sorted(ldraw_studs(src + '.dat'))
    stud_ok = reg == dat
    report.append((pid, src, len(reg), len(dat), stud_ok, foot_ok))
    res[pid] = {'d': ' '.join(p['d'].split()), 'registryId': src, 'b': b, 's': s, 'ports': pp,
                'check': {'studsMatchLDraw': stud_ok, 'footprintMatchesBox': foot_ok}}

json.dump({'note': 'Subset of nabugo-parts.json + nabugo-ports.json for lineage 04. ports: [type,x,y,z,axis]; '
                   'type 0 stud (male), 1 tube. Tubes are kept as data and are NOT used as sockets.',
           'axes': axes, 'parts': res}, open(OUT, 'w'), indent=0, separators=(',', ':'))
for r in report:
    print('%-6s registry=%-6s studs=%2d ldraw=%2d studsMatch=%s footprintMatchesBox=%s' % r)
