#!/usr/bin/env python3
"""plates.py — paint several cut figures out of one page at once (cut.py --plate does one at a time).
Masks are rebuilt from each cut's alpha and its figure_box in assets.json. Fill: OpenCV Telea inpaint at half
resolution, pasted into the hole only; the result is a 1600-px-wide JPEG plate. Usage: python3 plates.py"""
import json, cv2, numpy as np
from pathlib import Path
HERE = Path(__file__).parent; A = HERE / 'assets'; ROOT = HERE.parents[3]
recs = {r['file']: r for r in json.load(open(A / 'assets.json'))}
def plate(page, files, out, extra_tmp=()):
    img = cv2.imread(str(ROOT / page)); H, W = img.shape[:2]; m = np.zeros((H, W), np.uint8)
    for f in files:
        p = A / f if (A / f).exists() else HERE / 'tmp' / f
        r = recs.get(f) or json.load(open(HERE / 'tmp' / 'assets.json'))[0]
        x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(str(p), cv2.IMREAD_UNCHANGED)[..., 3]
        a = cv2.resize(a, (x1 - x0, y1 - y0)); m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], (a > 20).astype(np.uint8))
    s = 1600 / W; sm = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    hole = cv2.dilate(cv2.resize(m, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((13, 13), np.uint8))
    half = cv2.resize(sm, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); hh = cv2.resize(hole, (half.shape[1], half.shape[0]), interpolation=cv2.INTER_NEAREST)
    fill = cv2.resize(cv2.inpaint(half, hh, 9, cv2.INPAINT_TELEA), (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_CUBIC)
    soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 3)[..., None]; soft = np.clip(soft * 1.6, 0, 1)
    res = (sm * (1 - soft) + fill * soft).astype(np.uint8)
    cv2.imwrite(str(A / out), res, [cv2.IMWRITE_JPEG_QUALITY, 86]); print(out, res.shape)
P = 'media/ch23_THE-PLAIN-MAN-vs-THE-ANTHROPOLOGIST/'
plate(P + '2.png', ['anth2.png', 'plain2.png', 'cloud.png', 'bal2_plateonly.png'], 'plate2.jpg')
plate(P + '3.png', ['boy.png', 'plain3.png', 'bal_witch.png', 'bal_stump.png'], 'plate3.jpg')
