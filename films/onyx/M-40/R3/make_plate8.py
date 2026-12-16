#!/usr/bin/env python3
"""Page 8 plate for R3 (run from the repo root), replacing cut.py's plate8.jpg: the paper bird is painted out in two passes so the
background never bleeds into the cheese and the cheese never bleeds into the air: the air part of the hole is filled from the blurred
background with the cheese masked, the cheese part from the cheese. Masks: paper_bird.png (cut.py) and a SAM 2 cut of the cheese (convex hull, since the bird hid part of its rim)."""
import json, numpy as np, cv2
S = 'films/onyx/M-40/R3/'; page = cv2.imread('media/ch40_THE-MONAD-vs-THE-CACOPHONY/8.png'); H, W = page.shape[:2]
recs = {r['file']: r for r in json.load(open(S + 'assets/assets.json'))}
r = recs['paper_bird.png']; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(S + 'assets/paper_bird.png', cv2.IMREAD_UNCHANGED)[..., 3]
bird = np.zeros((H, W), np.uint8); bird[y0:y1, x0:x1] = (cv2.resize(a, (x1 - x0, y1 - y0)) > 20); bird = cv2.dilate(bird, np.ones((31, 31), np.uint8))
c = cv2.imread(S + 'tmp/cheese.png', cv2.IMREAD_UNCHANGED); rc = [q for q in json.load(open(S + 'tmp/assets.json')) if q['file'] == 'cheese.png'][-1]
cx0, cy0, cx1, cy1 = rc['figure_box']; cheese = np.zeros((H, W), np.uint8); cheese[cy0:cy1, cx0:cx1] = cv2.resize(c[..., 3], (cx1 - cx0, cy1 - cy0)) > 127
hull = cv2.convexHull(cv2.findNonZero(cheese)); cheese = cv2.fillConvexPoly(np.zeros_like(cheese), hull, 1)   # the bird hid part of the rim: the convex hull restores it
s = 0.25; sm = lambda m: cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_NEAREST)
air = bird & (1 - cheese); fill_air = cv2.inpaint(cv2.resize(page, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), sm(np.maximum(bird, cheese)), 15, cv2.INPAINT_TELEA)
fill_air = cv2.GaussianBlur(cv2.resize(fill_air, (W, H)), (0, 0), 12)
out = page.copy(); out[air > 0] = fill_air[air > 0]
low = bird & cheese; out = cv2.inpaint(out, low, 9, cv2.INPAINT_TELEA)
m = cv2.GaussianBlur(air.astype(np.float32), (0, 0), 6)[..., None]; out = (out * 1.0).astype(np.uint8)
p = cv2.resize(out, (1600, round(H * 1600 / W)), interpolation=cv2.INTER_AREA); cv2.imwrite(S + 'assets/plate8.jpg', p, [cv2.IMWRITE_JPEG_QUALITY, 88]); print('ok')
