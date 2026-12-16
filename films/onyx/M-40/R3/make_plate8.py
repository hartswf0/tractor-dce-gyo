#!/usr/bin/env python3
"""Page 8 plate for R3 (run from the repo root), replacing cut.py's plate8.jpg: the paper bird is painted out in two passes so the
background never bleeds into the cheese and the cheese never bleeds into the air: the air part of the hole is filled from the blurred
background with the cheese masked, the cheese part from the cheese. Masks: paper_bird.png (cut.py) and a SAM 2 cut of the cheese (inside the hole, the hidden far rim is a line through the visible rim either side)."""
import json, numpy as np, cv2
S = 'films/onyx/M-40/R3/'; page = cv2.imread('media/ch40_THE-MONAD-vs-THE-CACOPHONY/8.png'); H, W = page.shape[:2]
recs = {r['file']: r for r in json.load(open(S + 'assets/assets.json'))}
r = recs['paper_bird.png']; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(S + 'assets/paper_bird.png', cv2.IMREAD_UNCHANGED)[..., 3]
bird = np.zeros((H, W), np.uint8); bird[y0:y1, x0:x1] = (cv2.resize(a, (x1 - x0, y1 - y0)) > 20); bird = cv2.dilate(bird, np.ones((31, 31), np.uint8))
c = cv2.imread(S + 'tmp/cheese.png', cv2.IMREAD_UNCHANGED); rc = [q for q in json.load(open(S + 'tmp/assets.json')) if q['file'] == 'cheese.png'][-1]
cx0, cy0, cx1, cy1 = rc['figure_box']; cheese = np.zeros((H, W), np.uint8); cheese[cy0:cy1, cx0:cx1] = cv2.resize(c[..., 3], (cx1 - cx0, cy1 - cy0)) > 127
# the bird hid part of the far rim: inside the bird's hole the rim is redrawn as a line through the visible rim on either side
rim = np.array([[1000, 835], [1170, 838], [1300, 872], [1440, 932], [1560, 975]], np.float32)
yy, xx = np.mgrid[0:H, 0:W]; below = yy > np.interp(xx, rim[:, 0], rim[:, 1])
cheese = np.where(bird > 0, (below & (xx > 900) & (xx < 1700)).astype(np.uint8), cheese)
s = 0.25; sm = lambda m: cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_NEAREST)
air = bird & (1 - cheese); fill_air = cv2.inpaint(cv2.resize(page, None, fx=s, fy=s, interpolation=cv2.INTER_AREA), sm(np.maximum(bird, cheese)), 15, cv2.INPAINT_TELEA)
fill_air = cv2.GaussianBlur(cv2.resize(fill_air, (W, H)), (0, 0), 12)
out = page.copy(); out[air > 0] = fill_air[air > 0]
low = bird & cheese                     # the cheese under the bird: real cheese texture copied from 330 px to the left, rims aligned
ry = lambda x: np.interp(x, rim[:, 0], rim[:, 1]); ys, xs = np.where(low > 0); sx = xs - 330; sy = np.clip(ys - (ry(xs) - ry(sx)).astype(int), 0, H - 1)
src = page[sy, np.clip(sx, 0, W - 1)].astype(np.float32)
ring = (cv2.dilate(low, np.ones((41, 41), np.uint8)) > 0) & (low == 0) & (cheese > 0)      # real cheese just around the hole: match its mean colour
src += page[ring].astype(np.float32).mean(0) - src.mean(0)
patch = out.copy(); patch[ys, xs] = np.clip(src, 0, 255).astype(np.uint8)
fm = cv2.GaussianBlur(cv2.erode(low, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 9)[..., None]
out = (patch * fm + out * (1 - fm)).astype(np.uint8)
m = cv2.GaussianBlur(air.astype(np.float32), (0, 0), 6)[..., None]; out = (out * 1.0).astype(np.uint8)
p = cv2.resize(out, (1600, round(H * 1600 / W)), interpolation=cv2.INTER_AREA); cv2.imwrite(S + 'assets/plate8.jpg', p, [cv2.IMWRITE_JPEG_QUALITY, 88]); print('ok')
