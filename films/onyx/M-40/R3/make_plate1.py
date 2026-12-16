#!/usr/bin/env python3
"""Page 1 plate for R3 (run from the repo root), replacing cut.py's plate1.jpg: the golden bird, the thought balloon
'A miracle. An agreement.' and (repair pass) the two laughing diners' heads painted out (cv2 TELEA), so the balloon can pop on
the whisper, the bird can be born and the diners can laugh and turn. Repair pass: the plate is now the RIGHT PANEL ONLY
(page x 1440..2881) at full page resolution, because the shot is framed tighter to keep the page edge out of frame."""
import json, numpy as np, cv2
S = 'films/onyx/M-40/R3/assets/'; page = cv2.imread('media/ch40_THE-MONAD-vs-THE-CACOPHONY/1.png'); H, W = page.shape[:2]
PX0 = 1440
recs = {r['file']: r for r in json.load(open(S + 'assets.json'))}
def mask(name):
    r = recs[name]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(S + name, cv2.IMREAD_UNCHANGED)[..., 3]
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = cv2.resize(a, (x1 - x0, y1 - y0)) > 20; return m
big = cv2.dilate(np.maximum(mask('gold_bird.png'), mask('miracle_balloon.png')), np.ones((27, 27), np.uint8))
heads = cv2.dilate(np.maximum(mask('diner_bald.png'), mask('diner_grey.png')), np.ones((7, 7), np.uint8))
hole = np.maximum(big, heads)[:, PX0:]
plate = cv2.inpaint(page[:, PX0:], hole, 9, cv2.INPAINT_TELEA)
cv2.imwrite(S + 'plate1.jpg', plate, [cv2.IMWRITE_JPEG_QUALITY, 85])
L = json.load(open(S + 'assets.json'))
L = [r for r in L if r['file'] != 'plate1.jpg']
for r in L:
    if r['file'] in ('gold_bird.png', 'diner_bald.png', 'diner_grey.png'): r['plate'] = 'plate1.jpg (make_plate1.py: right panel, page x 1440..2881, full resolution; bird, balloon and both diners\' heads painted out)'
L.append(dict(file='plate1.jpg', source='media/ch40_THE-MONAD-vs-THE-CACOPHONY/1.png', method='make_plate1.py: cv2 TELEA inpaint of gold_bird + miracle_balloon (dilated 27 px) and diner_bald + diner_grey (dilated 7 px)',
              page_size=[W, H], figure_box=[PX0, 0, W, H], scale=1.0))
json.dump(L, open(S + 'assets.json', 'w'), indent=1); print('ok')
