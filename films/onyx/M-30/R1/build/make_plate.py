#!/usr/bin/env python3
"""build/make_plate.py — the stage: page 11 with its own walker, his thought balloon and the "THE TOURIST." caption box
painted out (cv2 Telea inpainting at 1600 px wide), so that the walker and the balloon can move as puppets in front of it.
Masks come from the SAM cuts in assets/ (figure_box in page pixels). Writes assets/plate11.jpg and a record in assets.json."""
import json, numpy as np, cv2
from pathlib import Path
SEG = Path(__file__).resolve().parents[1]; ROOT = SEG.parents[3]
PAGE = 'media/ch30_THE-TOURIST-vs-THE-PHILOSOPHER/11.png'
img = cv2.imread(str(ROOT / PAGE)); H, W = img.shape[:2]; s = 1600 / W
recs = {r['file']: r for r in json.load(open(SEG / 'assets/assets.json'))}
hole = np.zeros((H, W), np.uint8)
for f in ['walker.png', 'bubble.png']:
    r = recs[f]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(str(SEG / 'assets' / f), cv2.IMREAD_UNCHANGED)[..., 3]
    a = cv2.resize(a, (x1 - x0, y1 - y0)); hole[y0:y1, x0:x1] |= (a > 20).astype(np.uint8)
CAPTION = (70, 60, 440, 165)                                   # the "THE TOURIST." box, page pixels
hole[CAPTION[1]:CAPTION[3], CAPTION[0]:CAPTION[2]] = 1
sm = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
hs = cv2.dilate(cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((13, 13), np.uint8))
out = cv2.inpaint(sm, hs, 9, cv2.INPAINT_TELEA)
cv2.imwrite(str(SEG / 'assets/plate11.jpg'), out, [cv2.IMWRITE_JPEG_QUALITY, 88])
L = [r for r in recs.values() if r['file'] != 'plate11.jpg'] + [dict(file='plate11.jpg', source=PAGE, method='build/make_plate.py: cv2 inpaint (Telea) of the walker and balloon SAM masks + caption box',
     painted_out=['walker.png', 'bubble.png', 'caption box ' + str(CAPTION)], page_size=[W, H], saved_size=[sm.shape[1], sm.shape[0]], scale=round(s, 4))]
json.dump(L, open(SEG / 'assets/assets.json', 'w'), indent=1); print('plate', out.shape)
