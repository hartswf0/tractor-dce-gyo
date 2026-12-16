#!/usr/bin/env python3
"""Page 1 plate for R3 (run from the repo root), replacing cut.py's plate1.jpg: the golden bird AND the thought balloon
'A miracle. An agreement.' painted out (cv2 TELEA), so the balloon can pop on the whisper and the bird can be born."""
import json, numpy as np, cv2
S = 'films/onyx/M-40/R3/assets/'; page = cv2.imread('media/ch40_THE-MONAD-vs-THE-CACOPHONY/1.png'); H, W = page.shape[:2]
recs = {r['file']: r for r in json.load(open(S + 'assets.json'))}
def mask(name):
    r = recs[name]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(S + name, cv2.IMREAD_UNCHANGED)[..., 3]
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = cv2.resize(a, (x1 - x0, y1 - y0)) > 20; return m
hole = np.maximum(mask('gold_bird.png'), mask('miracle_balloon.png'))
s = 1600 / W; sm = cv2.resize(page, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
hs = cv2.dilate(cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((15, 15), np.uint8))
cv2.imwrite(S + 'plate1.jpg', cv2.inpaint(sm, hs, 7, cv2.INPAINT_TELEA), [cv2.IMWRITE_JPEG_QUALITY, 88])
L = json.load(open(S + 'assets.json'))
for r in L:
    if r['file'] == 'gold_bird.png': r['plate'] = 'plate1.jpg (rebuilt by make_plate1.py with the miracle balloon also painted out)'
json.dump(L, open(S + 'assets.json', 'w'), indent=1); print('ok')
