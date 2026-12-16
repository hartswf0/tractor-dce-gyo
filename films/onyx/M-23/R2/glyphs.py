#!/usr/bin/env python3
"""glyphs.py — two layers from the glyph wall on page 3 (x 1830-2440, y 370-1470), saved at half page resolution:
  glyphs.png     the bright glyphs alone (alpha = brightness key), drawn additively to make the wall flare;
  wallplain.png  the same wall with the glyphs inpainted away (alpha = dilated glyph key), laid over the plate to strip them.
Box in page pixels is GLY below; the scene places both layers with it.
Repair note: scene.js no longer loads wallplain.png (its inpaint left a dark blurred oval); plain.py makes wallbark.png instead."""
import cv2, numpy as np, json
from pathlib import Path
HERE = Path(__file__).parent; ROOT = HERE.parents[3]
GLY = [1830, 370, 2440, 1470]
img = cv2.imread(str(ROOT / 'media/ch23_THE-PLAIN-MAN-vs-THE-ANTHROPOLOGIST/3.png'))
x0, y0, x1, y1 = GLY; reg = img[y0:y1, x0:x1].copy()
hsv = cv2.cvtColor(reg, cv2.COLOR_BGR2HSV); v = hsv[..., 2].astype(np.float32) / 255; s = hsv[..., 1].astype(np.float32) / 255
# the wall: an ellipse; outside it the stump and the night are not glyphs
H, W = reg.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]
ell = (((xx - W * .52) / (W * .45)) ** 2 + ((yy - H * .5) / (H * .49)) ** 2) < 1
# exclude the boy (he is drawn over the wall anyway)
boy = cv2.imread(str(HERE / 'assets/boy.png'), cv2.IMREAD_UNCHANGED); rec = [r for r in json.load(open(HERE / 'assets/assets.json')) if r['file'] == 'boy.png'][0]
bm = np.zeros(img.shape[:2], np.uint8); bx0, by0, bx1, by1 = rec['figure_box']; bm[by0:by1, bx0:bx1] = (boy[..., 3] > 20).astype(np.uint8)
bm = cv2.dilate(bm, np.ones((9, 9), np.uint8))[y0:y1, x0:x1] > 0
key = np.clip((v - .52) / .25, 0, 1) * ell * (~bm)
key = cv2.GaussianBlur(key, (0, 0), 1.2)
glow = np.dstack([reg, (key * 255).astype(np.uint8)])
hole = cv2.dilate((key > .08).astype(np.uint8), np.ones((7, 7), np.uint8))
plain = cv2.inpaint(reg, hole, 6, cv2.INPAINT_TELEA)
plain = cv2.addWeighted(plain, .85, np.zeros_like(plain), .15, 0)
alpha = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 3); alpha = np.clip(alpha * 1.5, 0, 1)
half = lambda a: cv2.resize(a, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
cv2.imwrite(str(HERE / 'assets/glyphs.png'), half(glow)); cv2.imwrite(str(HERE / 'assets/wallplain.png'), half(np.dstack([plain, (alpha * 255).astype(np.uint8)])))
prev = half(reg).astype(np.float32); prev = prev * (1 - half(alpha)[..., None]) + half(plain) * half(alpha)[..., None]
cv2.imwrite(str(HERE / 'tmp/wallplain_check.jpg'), np.hstack([half(reg), prev.astype(np.uint8), (half(glow)[..., :3] * (half(glow)[..., 3:] / 255)).astype(np.uint8)]))
print('glyph layers', GLY)
