#!/usr/bin/env python3
"""make_plate.py — the sky plate for R1, made from page 3 of the film's own pages.
The trio (two ducks, the tortoise, the stick) and the printed caption are painted out so the puppets cut from the same
page can move in front of their own sky without a double behind them. Mask = the three SAM 2 cut alphas placed back at
their figure_box (assets.json), plus the stick as a thick line, plus everything below page y 1250 (the caption).
Inpainting is cv2 Telea at quarter resolution, then blurred: the page there is soft mist, so a soft fill is honest.
Writes assets/sky_plate.jpg: page x 0..2881, y 0..1250, at 1600 px wide, and its provenance record in assets/assets.json.
Below page y 1000 (page 3's two painted wind strokes, then the caption) everything is filled as mist."""
import json, numpy as np, cv2
PAGE = '../../../../media/ch39_THE-TORTOISE-vs-THE-DUCK/3.png'
img = cv2.imread(PAGE); H, W = img.shape[:2]; m = np.zeros((H, W), np.uint8)
ALL = json.load(open('assets/assets.json')); recs = {r['file']: r for r in ALL}
for name in ['tortoise.png', 'duck_a.png', 'duck_b.png']:
    r = recs[name]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread('assets/' + name, cv2.IMREAD_UNCHANGED)[:, :, 3]
    a = cv2.resize(a, (x1 - x0, y1 - y0)); m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], (a > 10).astype(np.uint8) * 255)
cv2.line(m, (895, 850), (1945, 560), 255, 34); cv2.line(m, (1560, 640), (1600, 610), 255, 20)   # the stick and its twig
m = cv2.dilate(m, np.ones((31, 31), np.uint8)); Y1 = 1250
m[1000:, :] = 255                                                                  # the painted wind strokes and the caption: mist only
img = img[:Y1]; m = m[:Y1]
s = 4; small = cv2.resize(img, (W // s, Y1 // s), interpolation=cv2.INTER_AREA); ms = cv2.resize(m, (W // s, Y1 // s), interpolation=cv2.INTER_NEAREST)
fill = cv2.inpaint(small, ms, 9, cv2.INPAINT_TELEA); fill = cv2.GaussianBlur(fill, (0, 0), 6)
fill = cv2.resize(fill, (W, Y1), interpolation=cv2.INTER_CUBIC)
noise = (np.random.default_rng(39).normal(0, 2.2, fill.shape)).astype(np.float32)                 # paper grain over the fill
fill = np.clip(fill.astype(np.float32) + noise, 0, 255)
k = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 12)[:, :, None]
out = img.astype(np.float32) * (1 - k) + fill * k
out = cv2.resize(out.astype(np.uint8), (1600, int(Y1 * 1600 / W)), interpolation=cv2.INTER_AREA)
cv2.imwrite('assets/sky_plate.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 88]); print('assets/sky_plate.jpg', out.shape)
ALL = [r for r in ALL if r['file'] != 'sky_plate.jpg'] + [{'file': 'sky_plate.jpg', 'source': 'media/ch39_THE-TORTOISE-vs-THE-DUCK/3.png', 'method': 'make_plate.py: cv2 Telea inpaint at 1/4 res + blur',
  'painted_out': ['tortoise.png', 'duck_a.png', 'duck_b.png', 'the stick', 'page y>=1000 (wind strokes, caption)'], 'figure_box': [0, 0, W, Y1], 'saved_size': [1600, out.shape[0]], 'scale': 1600 / W}]
json.dump(ALL, open('assets/assets.json', 'w'), indent=1)
