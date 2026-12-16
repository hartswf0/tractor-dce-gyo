#!/usr/bin/env python3
"""films/onyx/M-12/R2/build_point.py — repair pass: the Foreman's pointing forearm.

The page-5 Foreman has only a clenched fist, so the narrator's "The Foreman gestures to a subordinate" had no hand to do it with.
Page 7 draws the same Foreman with his forearm out straight and the index finger pointing. This cuts that forearm (SAM 2 through
tools/onyx/cut.py), matches its colour to the page-5 forearm (Lab mean/std transfer measured on the skin of both), and writes
assets/f_point.png plus its pivots (page-7 px) into assets/rig.json and a provenance record into assets/assets.json.
Run from the repository root: python3 films/onyx/M-12/R2/build_point.py"""
import json, subprocess, sys
from pathlib import Path
import cv2, numpy as np

ROOT = Path(__file__).resolve().parents[4]; SEG = Path(__file__).resolve().parent; A = SEG / 'assets'; TMP = SEG / 'tmp'; TMP.mkdir(exist_ok=True)
P7 = 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/7.png'
BOX, POS, NEG = (480, 640, 760, 815), [(600, 745), (680, 705), (712, 684)], [(580, 690), (700, 770), (640, 790)]
cmd = [sys.executable, str(ROOT / 'tools/onyx/cut.py'), P7, '--box', ','.join(map(str, BOX)), '--keep-largest', '--out', str(TMP / 'point_raw.png')]
for p in POS: cmd += ['--pos', '%d,%d' % p]
for p in NEG: cmd += ['--neg', '%d,%d' % p]
out = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]
rec = json.loads(out)
raw = cv2.imread(str(TMP / 'point_raw.png'), cv2.IMREAD_UNCHANGED)
arm5 = cv2.imread(str(A / 'f_arm.png'), cv2.IMREAD_UNCHANGED)

def skin(img):                                     # opaque, not ink: the painted skin the eye compares
    a = img[..., 3] > 230; lab = cv2.cvtColor(img[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32)
    return lab, a & (lab[..., 0] > 95)
lab7, s7 = skin(raw); lab5, s5 = skin(arm5)
m7, d7 = lab7[s7].mean(0), lab7[s7].std(0); m5, d5 = lab5[s5].mean(0), lab5[s5].std(0)
k = np.clip(d5 / np.maximum(d7, 1), .7, 1.4)
lab = (lab7 - m7) * k + m5
bgr = cv2.cvtColor(lab.clip(0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
al = raw[..., 3].astype(np.float32)
al = np.minimum(al, cv2.GaussianBlur(cv2.erode(raw[..., 3], np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.0))  # trim the page's halo
fb = rec['figure_box']
xs = np.arange(al.shape[1]) + fb[0]
al *= np.clip((xs - 486) / 22.0, 0, 1)[None, :]          # the cut end melts into the upper arm drawn over it
cv2.imwrite(str(A / 'f_point.png'), np.dstack([bgr, al.clip(0, 255).astype(np.uint8)]))
piv = dict(elbow=[515, 764], tip=[722, 681])           # where it joins the elbow (pivot, page-7 px) and the fingertip

# the page-5 arm split at the elbow into an upper arm (sleeve, shoulder pivot) and a forearm with the fist (elbow pivot),
# so the arm can open: the line runs from the inner crease (866,842) to the outer elbow (880,925), page-5 px
fa = cv2.imread(str(A / 'f_arm.png'), cv2.IMREAD_UNCHANGED); fab = json.loads((A / 'rig.json').read_text())['foreman']['f_arm']['box']
yy, xx = np.mgrid[0:fa.shape[0], 0:fa.shape[1]].astype(np.float32); xx += fab[0]; yy += fab[1]
(p0x, p0y), (p1x, p1y) = (866, 842), (880, 925)
side = ((p1x - p0x) * (yy - p0y) - (p1y - p0y) * (xx - p0x)) / np.hypot(p1x - p0x, p1y - p0y)   # > 0: upper-arm side
up = np.clip(.5 + side / 5.0, 0, 1); lo = np.clip(.5 - (side - 14) / 5.0, 0, 1)     # upper: soft edge on the line; forearm: 14 px under it
for nm, w in [('f_upper', up), ('f_fore5', lo)]:
    o = fa.copy(); o[..., 3] = (fa[..., 3] * w).astype(np.uint8); cv2.imwrite(str(A / f'{nm}.png'), o)
rig = json.loads((A / 'rig.json').read_text()); rig['foreman']['f_point'] = dict(box=fb, **piv)
rig['foreman']['f_upper'] = dict(box=fab, shoulder=[805, 795], elbow=[868, 885]); rig['foreman']['f_fore5'] = dict(box=fab, elbow=[868, 885], fist=[985, 790])
(A / 'rig.json').write_text(json.dumps(rig, indent=1))
recs = [r for r in json.loads((A / 'assets.json').read_text()) if r.get('file') not in ('f_point.png', 'f_upper.png', 'f_fore5.png')]
for nm, piv5 in [('f_upper', dict(shoulder=[805, 795], elbow=[868, 885])), ('f_fore5', dict(elbow=[868, 885], fist=[985, 790]))]:
    recs.append(dict(file=f'{nm}.png', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/5.png', method='derived: f_arm.png split at the elbow along (866,842)-(880,925)',
                     figure_box=fab, scale=1.0, pivots=piv5, rights='project-owned figure page', note='repair pass after independent critique'))
recs.append(dict(file='f_point.png', source=P7, method='sam2 (tools/onyx/cut.py) + Lab mean/std colour match to f_arm.png (page 5) + 1 px alpha trim',
                 prompts=[dict(box=list(BOX), pos=POS, neg=NEG)], predicted_iou=rec['predicted_iou'], page_size=rec['page_size'], figure_box=fb,
                 saved_size=rec['saved_size'], scale=1.0, pivots=piv, rights='project-owned figure page',
                 colour=dict(page7_lab_mean=[round(float(x), 1) for x in m7], page5_lab_mean=[round(float(x), 1) for x in m5]), note='repair pass after independent critique'))
(A / 'assets.json').write_text(json.dumps(recs, indent=1))
print('f_point.png', fb, 'lab7', m7.round(1), 'lab5', m5.round(1))
