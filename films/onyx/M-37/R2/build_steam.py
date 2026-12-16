#!/usr/bin/env python3
"""M-37 R2 · steam and breath mattes from page 2 (SCION 31 alpha matting, built here with numpy/cv2).

Page 2 draws two vapours: a grey-white breath plume leaving the Parasite's lips and warm brown steam rising from the soup.
Both are semi-transparent paint over a soft-focus plank wall. This script
  1. estimates the wall behind them (difference matte: inpaint the vapour region at low resolution, Navier-Stokes,
     which carries the vertical plank seams through the hole),
  2. takes alpha from how much the page is brighter than that wall, and un-mixes the vapour colour
     C = (I - (1-a)·B) / a, so the layers have soft edges and no wall baked into them,
  3. splits the vapour by hue: warm excess -> soup steam, neutral/blue excess -> breath plume,
  4. writes a plate with both vapours, the hand (thumb.png, fingers.png) and the printed caption painted out.
Run from the repository root:  python3 films/onyx/M-37/R2/build_steam.py
Outputs (assets/): plate2.jpg, steam_soup.png, breath_plume.png; records appended to assets/assets.json."""
import json, numpy as np, cv2
from pathlib import Path
SEG = Path('films/onyx/M-37/R2'); A = SEG / 'assets'
PAGE = 'media/ch37_THE-HOST-vs-THE-PARASITE/2.png'
img = cv2.imread(PAGE).astype(np.float32); H, W = img.shape[:2]

# vapour region (page px), drawn by eye from a 1:1 crop of the page
PLUME = [(1262, 405), (1300, 340), (1480, 300), (1720, 255), (1900, 290), (2120, 315), (2300, 370), (2430, 420), (2440, 700),
         (2230, 870), (1900, 875), (1680, 740), (1450, 640), (1330, 560), (1270, 470)]
SOUP = [(1300, 470), (1470, 480), (1600, 560), (1720, 690), (1800, 880), (1880, 1060), (1960, 1128), (1340, 1132), (1335, 900),
        (1320, 700)]
CAPTION = (860, 1400, 2020, 1505)
vap = np.zeros((H, W), np.uint8)
cv2.fillPoly(vap, [np.array(PLUME, np.int32)], 1); cv2.fillPoly(vap, [np.array(SOUP, np.int32)], 1)
vap_d = cv2.dilate(vap, np.ones((25, 25), np.uint8))

# 1 · the wall behind the vapour
s = 0.25; small = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).astype(np.uint8)
hole = cv2.resize(vap_d, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_NEAREST)
bg_small = cv2.inpaint(small, hole, 9, cv2.INPAINT_NS)
B = cv2.resize(bg_small, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32)
B = cv2.GaussianBlur(B, (0, 0), 3)

# 2 · alpha from brightness excess, colour un-mixed
lum = lambda x: x[..., 0] * .114 + x[..., 1] * .587 + x[..., 2] * .299      # BGR
E = img - B; d = lum(img) - lum(B)
soft = cv2.GaussianBlur(vap.astype(np.float32), (0, 0), 14)                    # feathered region weight
a = np.clip((d - 3) / 70.0, 0, 1) * soft
a = cv2.GaussianBlur(a, (0, 0), 1.2)
C = np.where(a[..., None] > .04, (img - (1 - a[..., None]) * B) / np.maximum(a[..., None], .04), img)
C = np.clip(C, 0, 255)

# 3 · split by hue of the excess: warm -> soup steam, neutral/cool -> breath
Er, Eb = E[..., 2], E[..., 0]; El = np.maximum(np.abs(E).sum(-1) / 3, 4)
warm = np.clip(((Er - Eb) / El - .15) / .45, 0, 1)
warm = cv2.GaussianBlur(warm, (0, 0), 4)
soupmask = cv2.GaussianBlur(cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(SOUP, np.int32)], 1).astype(np.float32), (0, 0), 10)
w_soup = np.clip(warm * 1.2, 0, 1) * np.clip(soupmask * 1.5, 0, 1)
a_soup, a_plume = a * w_soup, a * (1 - w_soup)

def save_layer(name, alpha, box, scale=.6):
    x0, y0, x1, y1 = box
    rgba = np.dstack([C[y0:y1, x0:x1], np.clip(alpha[y0:y1, x0:x1] * 255, 0, 255)]).astype(np.uint8)
    rgba = cv2.resize(rgba, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(A / name), rgba)
    return dict(file=name, source=PAGE, method='difference matte: NS inpaint background at 1/4 res, alpha=(lum(I)-lum(B)-3)/70 feathered, '
                'colour unmixed C=(I-(1-a)B)/a, split by excess hue', figure_box=list(box), saved_size=[rgba.shape[1], rgba.shape[0]],
                scale=scale, plate='plate2.jpg', page_size=[W, H])
recs = [save_layer('steam_soup.png', a_soup, (1280, 440, 2000, 1140)), save_layer('breath_plume.png', a_plume, (1240, 230, 2460, 900))]

# 4 · plate: vapour out, hand out, caption out
wr = cv2.GaussianBlur(vap_d.astype(np.float32), (0, 0), 6)[..., None]          # the whole vapour region becomes wall
plate = img * (1 - wr) + B * wr
plate = np.clip(plate, 0, 255).astype(np.uint8)
hand = np.zeros((H, W), np.uint8)
for r in json.load(open(A / 'assets.json')):
    if r['file'] in ('thumb.png', 'fingers.png'):
        x0, y0, x1, y1 = r['figure_box']; al = cv2.imread(str(A / r['file']), cv2.IMREAD_UNCHANGED)[..., 3]
        al = cv2.resize(al, (x1 - x0, y1 - y0)); hand[y0:y1, x0:x1] = np.maximum(hand[y0:y1, x0:x1], (al > 20).astype(np.uint8))
hand = cv2.dilate(hand, np.ones((21, 21), np.uint8))
cap = np.zeros((H, W), np.uint8); x0, y0, x1, y1 = CAPTION
g = cv2.cvtColor(plate[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY); cap[y0:y1, x0:x1] = cv2.dilate((g > 170).astype(np.uint8), np.ones((9, 9), np.uint8))
s2 = .5; ps = cv2.resize(plate, None, fx=s2, fy=s2, interpolation=cv2.INTER_AREA)
holes = cv2.resize(np.maximum(hand, cap), (ps.shape[1], ps.shape[0]), interpolation=cv2.INTER_NEAREST)
fill = cv2.resize(cv2.inpaint(ps, holes, 6, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
m = cv2.GaussianBlur(np.maximum(hand, cap).astype(np.float32), (0, 0), 2)[..., None]
plate = (plate * (1 - m) + fill * m).astype(np.uint8)
plate = cv2.resize(plate, (2400, round(2400 * H / W)), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(A / 'plate2.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 88])
recs.append(dict(file='plate2.jpg', source=PAGE, method='page 2 with vapour (difference matte), thumb+fingers (SAM 2 cuts) and printed caption '
                 'painted out (TELEA inpaint at 1/2 res)', figure_box=[0, 0, W, H], saved_size=[2400, round(2400 * H / W)], scale=round(2400 / W, 4), page_size=[W, H]))
j = A / 'assets.json'; L = json.load(open(j)); names = {r['file'] for r in recs}
json.dump([r for r in L if r['file'] not in names] + recs, open(j, 'w'), indent=1)
# previews for the eye
for nm, al in (('soup', a_soup), ('plume', a_plume)):
    v = (C * al[..., None] + np.array([40, 20, 20]) * (1 - al[..., None]))[230:1150, 1240:2460]
    cv2.imwrite(str(SEG / 'tmp' / f'matte_{nm}.jpg'), cv2.resize(v, None, fx=.5, fy=.5).astype(np.uint8))
print('ok', [r['file'] for r in recs])
