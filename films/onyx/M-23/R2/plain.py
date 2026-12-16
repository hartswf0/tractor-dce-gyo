#!/usr/bin/env python3
"""plain.py — the Plain Man's version of what page 3 paints as witchcraft (repair after the independent critique).
Page 3 draws the Zande account into the picture itself: the glyph wall behind the boy, his glowing white eyes and the
glowing marks on his face. In R2 as first made those were part of the shared take, so the Plain Man's telling inherited
the Anthropologist's picture. This script separates them from the take, as layers a telling can show or not:
  boy_plain.png   the boy cut with the glow taken out of his face: eye whites refilled as ordinary sclera (the irises are
                  drawn by scene.js inside the ellipses in plain.json, so his gaze can move), glowing face marks inpainted.
  wallbark.png    a replacement for the glyph wall (GLY box, half page resolution): bark from the big trunk behind the
                  Plain Man on the same page (x 700-1040, y 430-1380), fitted to the wall's oval with a feathered edge.
                  It replaces the earlier wallplain.png, whose Telea inpaint left a dark blurred oval.
Usage: python3 plain.py   (reads media/…/3.png and assets/boy.png, writes assets/ and plain.json)"""
import cv2, numpy as np, json
from pathlib import Path
HERE = Path(__file__).parent; ROOT = HERE.parents[3]; A = HERE / 'assets'
PAGE = ROOT / 'media/ch23_THE-PLAIN-MAN-vs-THE-ANTHROPOLOGIST/3.png'
GLY = [1830, 370, 2440, 1470]                      # same box as glyphs.py / scene.js
TRUNK = [700, 430, 1040, 1380]                     # the plain bark on page 3, behind the Plain Man

rec = [r for r in json.load(open(A / 'assets.json')) if r['file'] == 'boy.png'][0]; bx0, by0 = rec['figure_box'][:2]
boy = cv2.imread(str(A / 'boy.png'), cv2.IMREAD_UNCHANGED); bgr = boy[..., :3].copy(); al = boy[..., 3]
hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV); H_, S_, V_ = [hsv[..., i].astype(int) for i in range(3)]
inside = cv2.erode((al > 200).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0

# 1 · eyes: the glowing whites (bright, unsaturated) inside the two eye boxes, in boy-cut pixels
eyes = []; eyemask = np.zeros(al.shape, np.uint8)
for (x0, y0, x1, y1) in [(130, 170, 225, 240), (230, 160, 330, 235)]:
    m = np.zeros(al.shape, np.uint8); sub = (V_[y0:y1, x0:x1] > 185) & (S_[y0:y1, x0:x1] < 140)
    m[y0:y1, x0:x1] = sub.astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == k).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    cnt = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)
    (cx, cy), (w, h), ang = cv2.fitEllipse(cnt); eyes.append({'c': [cx + bx0, cy + by0], 'ax': [w / 2, h / 2], 'ang': ang})
    eyemask |= m
# the glow spills a little onto the lids: take one more pixel, then fill with an ordinary eye white, shaded under the lid
em = cv2.dilate(eyemask, np.ones((3, 3), np.uint8)) > 0
ys, xs = np.nonzero(em); sclera = np.array([196, 206, 214], np.float32)          # BGR, a warm off-white
top = {}
for x, y in zip(xs, ys):
    top[x] = min(top.get(x, 9999), y)
for x, y in zip(xs, ys):
    d = (y - top[x]) / 10.0; shade = .62 + .38 * min(1, d)                         # lid shadow across the top of the white
    bgr[y, x] = np.clip(sclera * shade, 0, 255)
# a dark ring round each eye white keeps the ink line closed where the glow had eaten it
ring = (cv2.dilate(em.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & ~em & (V_ > 150)
bgr[ring] = (bgr[ring] * .45).astype(np.uint8)

# 2 · glowing marks on the face (cyan / green, bright) and the green rim light: inpainted from the skin around them
face = np.zeros(al.shape, bool); face[70:340, 110:390] = True
mouth = np.zeros(al.shape, bool); mouth[280:330, 185:285] = True                  # the teeth are pale too: keep them
lid = cv2.dilate(em.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
marks = face & inside & ~lid & ~mouth & ((((H_ >= 25) & (H_ <= 110)) & (V_ > 130)) | ((S_ < 65) & (V_ > 165)))
marks = cv2.dilate(marks.astype(np.uint8), np.ones((5, 5), np.uint8))
bgr = cv2.inpaint(bgr, marks, 5, cv2.INPAINT_TELEA)
cv2.imwrite(str(A / 'boy_plain.png'), np.dstack([bgr, al]))

# 3 · the wall: bark from the trunk, fitted to the wall's oval (the same ellipse glyphs.py keys inside), feathered
page = cv2.imread(str(PAGE)); x0, y0, x1, y1 = GLY; W, H = x1 - x0, y1 - y0
bark = page[TRUNK[1]:TRUNK[3], TRUNK[0]:TRUNK[2]]
bark = cv2.resize(bark, (int(W * .98), int(H * 1.0)), interpolation=cv2.INTER_CUBIC)
canvas = np.zeros((H, W, 3), np.uint8); ox = (W - bark.shape[1]) // 2; canvas[:, ox:ox + bark.shape[1]] = bark[:H]
yy, xx = np.mgrid[0:H, 0:W]
r = ((xx - W * .52) / (W * .47)) ** 2 + ((yy - H * .5) / (H * .5)) ** 2
alpha = np.clip((1.0 - r) / .10, 0, 1).astype(np.float32); alpha = cv2.GaussianBlur(alpha, (0, 0), 6)
shade = np.clip(1.08 - .38 * r, .55, 1)[..., None]                                 # a little darker toward the rim: a trunk, not a hole
canvas = np.clip(canvas * shade, 0, 255).astype(np.uint8)
half = lambda a: cv2.resize(a, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
cv2.imwrite(str(A / 'wallbark.png'), half(np.dstack([canvas, (alpha * 255).astype(np.uint8)])))
json.dump({'eyes': eyes, 'GLY': GLY, 'TRUNK': TRUNK, 'note': 'eye ellipses in page pixels (cv2.fitEllipse: full axes halved, angle in degrees)'},
          open(A / 'plain.json', 'w'), indent=1)
(HERE / 'tmp').mkdir(exist_ok=True)
reg = page[y0:y1, x0:x1].astype(np.float32); comp = reg * (1 - alpha[..., None]) + canvas * alpha[..., None]
cv2.imwrite(str(HERE / 'tmp/plain_check.jpg'), np.hstack([half(reg.astype(np.uint8)), half(comp.astype(np.uint8))]))
cv2.imwrite(str(HERE / 'tmp/boy_plain_check.jpg'), cv2.resize(np.hstack([boy[60:360, 60:400, :3], bgr[60:360, 60:400]]), None, fx=1.5, fy=1.5))
print('eyes', json.dumps(eyes)); print('marks px', int(marks.sum()), 'eye px', int(em.sum()))
