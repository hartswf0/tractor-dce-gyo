#!/usr/bin/env python3
"""Page 7 layers for R3 (run from the repo root): plate7.jpg (both men, both balloons and the drawn wave painted out)
and wave7.png (the page's own drawn wave and collision star as an RGBA layer, page pixels x 640..2120, y 300..1000).
Masks of the men and balloon come from the cut.py PNGs (alpha put back at their figure_box)."""
import json, numpy as np, cv2
S = 'films/onyx/M-40/R3/assets/'; page = cv2.imread('media/ch40_THE-MONAD-vs-THE-CACOPHONY/7.png'); H, W = page.shape[:2]
recs = {r['file']: r for r in json.load(open(S + 'assets.json'))}
def mask(name):
    r = recs[name]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(S + name, cv2.IMREAD_UNCHANGED)[..., 3]
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = cv2.resize(a, (x1 - x0, y1 - y0)); return m
men = np.maximum.reduce([mask('jovial.png'), mask('doctrine.png'), mask('q_balloon.png'), mask('ha_balloon.png')])
# the drawn wave: bright thin strokes and the glow, found by a white top-hat inside the central box, outside men and balloons
X0, Y0, X1, Y1 = 640, 300, 2120, 1000
g = cv2.cvtColor(page, cv2.COLOR_BGR2GRAY).astype(np.float32)
th = g - cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((25, 25), np.uint8))
wave = np.zeros((H, W), np.float32); wave[Y0:Y1, X0:X1] = np.clip((th[Y0:Y1, X0:X1] - 30) / 40, 0, 1)
hsv = cv2.cvtColor(page, cv2.COLOR_BGR2HSV); glow = ((hsv[..., 2] > 215) & (hsv[..., 1] > 50)).astype(np.float32)   # yellow-white star
star = np.zeros((H, W), np.float32); star[380:900, 1250:1800] = 1; wave = np.maximum(wave, glow * star)
dark = (g < 70).astype(np.float32); ink = np.zeros((H, W), np.float32); ink[Y0:Y1, X0:X1] = 1   # dark ink of the wave on the tan half
ink *= dark; ink[:, :1420] = 0; ink[:, 2000:] = 0; ink[:450, :] = 0; ink[920:, :] = 0
wave = np.maximum(wave, ink * 0.9)
excl = cv2.dilate(np.maximum(men, mask('ha_balloon.png')), np.ones((9, 9), np.uint8)) > 0
wave[excl] = 0
yy, xx = np.mgrid[0:H, 0:W]; wave[np.abs(xx - (1688 - 0.3215 * (yy - 31))) < 30] = 0   # leave the diagonal panel divider on the plate
wave = cv2.GaussianBlur(cv2.dilate(wave, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
hole = ((men > 40) | (wave > 0.15)).astype(np.uint8)
s = 1600 / W; sm = cv2.resize(page, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
hs = cv2.dilate(cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((7, 7), np.uint8))
plate = cv2.inpaint(sm, hs, 9, cv2.INPAINT_TELEA)
cv2.imwrite(S + 'plate7.jpg', plate, [cv2.IMWRITE_JPEG_QUALITY, 88])
rgba = np.dstack([page, (wave * 255).astype(np.uint8)])[Y0:Y1, X0:X1]
rgba = cv2.resize(rgba, None, fx=0.6, fy=0.6, interpolation=cv2.INTER_AREA); cv2.imwrite(S + 'wave7.png', rgba)
L = json.load(open(S + 'assets.json')); L = [r for r in L if r['file'] not in ('plate7.jpg', 'wave7.png')]
L += [dict(file='plate7.jpg', source='media/ch40_THE-MONAD-vs-THE-CACOPHONY/7.png', method='make_plate7.py: cv2 TELEA inpaint of jovial+doctrine+q_balloon+ha_balloon masks and the wave mask', page_size=[W, H], scale=round(s, 4)),
      dict(file='wave7.png', source='media/ch40_THE-MONAD-vs-THE-CACOPHONY/7.png', method='make_plate7.py: white top-hat + glow + dark-ink mask of the drawn wave', page_size=[W, H], figure_box=[X0, Y0, X1, Y1], scale=0.6)]
json.dump(L, open(S + 'assets.json', 'w'), indent=1); print('ok')
