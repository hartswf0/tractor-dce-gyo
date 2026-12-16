#!/usr/bin/env python3
"""build/make_plate.py — the stage: page 11 with its own walker painted out (cv2 Telea inpainting at 1600 px wide) so he can
move as a puppet; the hole is later covered by the shadow he leaves behind. His thought balloon stays on the plate, whole.
The "THE TOURIST." caption box is covered by a copy of the rock just below it (a paper patch, not a smear).
Masks come from the SAM cuts in assets/ (figure_box in page pixels). Writes assets/plate11.jpg and a record in assets.json."""
import json, numpy as np, cv2
from pathlib import Path
SEG = Path(__file__).resolve().parents[1]; ROOT = SEG.parents[3]
PAGE = 'media/ch30_THE-TOURIST-vs-THE-PHILOSOPHER/11.png'
img = cv2.imread(str(ROOT / PAGE)); H, W = img.shape[:2]; s = 1600 / W
recs = {r['file']: r for r in json.load(open(SEG / 'assets/assets.json'))}
hole = np.zeros((H, W), np.uint8)
for f in ['walker.png']:
    r = recs[f]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(str(SEG / 'assets' / f), cv2.IMREAD_UNCHANGED)[..., 3]
    a = cv2.resize(a, (x1 - x0, y1 - y0)); hole[y0:y1, x0:x1] |= (a > 20).astype(np.uint8)
CAPTION = (56, 40, 452, 178)                                   # the "THE TOURIST." box, page pixels
sm = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
hs = cv2.dilate(cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((13, 13), np.uint8))
out = cv2.inpaint(sm, hs, 9, cv2.INPAINT_TELEA)
x0, y0, x1, y1 = [int(round(v * s)) for v in CAPTION]; dx = int(round(400 * s)); pad = 14          # rock from just to the right, feathered in
src = out[y0 - pad:y1 + pad, x0 + dx - pad:x1 + dx + pad].astype(np.float32); dst = out[y0 - pad:y1 + pad, x0 - pad:x1 + pad].astype(np.float32)
ring = np.ones(src.shape[:2], bool); ring[pad:-pad, pad:-pad] = False; src = src * (dst[ring].mean(0) / (src[ring].mean(0) + 1e-6))   # match the tone of the rock round the box
m = np.zeros(src.shape[:2], np.float32); m[pad:-pad, pad:-pad] = 1; m = cv2.GaussianBlur(m, (0, 0), 6); m[pad + 4:-pad - 4, pad + 4:-pad - 4] = 1; m = m[..., None]
out[y0 - pad:y1 + pad, x0 - pad:x1 + pad] = (src * m + dst * (1 - m)).astype(np.uint8)
cv2.imwrite(str(SEG / 'assets/plate11.jpg'), out, [cv2.IMWRITE_JPEG_QUALITY, 88])
L = [r for r in recs.values() if r['file'] != 'plate11.jpg'] + [dict(file='plate11.jpg', source=PAGE, method='build/make_plate.py: cv2 inpaint (Telea) of the walker SAM mask + rock patch over the caption box',
     painted_out=['walker.png (Telea)', 'caption box ' + str(CAPTION) + ' covered by the rock 400 px to its right'], page_size=[W, H], saved_size=[sm.shape[1], sm.shape[0]], scale=round(s, 4))]
json.dump(L, open(SEG / 'assets/assets.json', 'w'), indent=1); print('plate', out.shape)
