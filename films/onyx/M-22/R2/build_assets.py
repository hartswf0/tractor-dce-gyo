#!/usr/bin/env python3
"""M-22 R2 — derive the puppet parts and plates from the cut.py outputs (run from the repo root).

Inputs  (made by tools/onyx/cut.py, recorded in assets/assets.json):
  assets/viz3.png   Visualizer, page 3 (SAM 2 cut)          assets/tab3.png her tablet, page 3 (second SAM 2 cut, union)
  assets/viz8.png   Visualizer, page 8                      assets/sym8.png  Symbolist, page 8
Outputs (all in assets/):
  viz3_body.png, viz3_upper.png, viz3_fore.png   the page-3 figure split into a joint hierarchy:
        body (pinned at the hips) -> upper arm (shoulder joint) -> forearm + hand (elbow joint).
        All three keep the figure's own canvas, so a page point has the same pixel in every part.
  plate3.jpg   page 3 with the Visualizer and the speech balloon painted out (1600 px wide)
  plate8.jpg   page 8 with both fighters and the "You are blind!" balloon painted out (1600 px wide)
  blind8.png   the "You are blind!" balloon as its own piece (page 8)
  rig3.json    joint positions in page-3 pixels, measured by eye from a gridded crop of the page
"""
import json, numpy as np, cv2
from pathlib import Path
SEG = Path('films/onyx/M-22/R2'); A = SEG / 'assets'; PAGES = Path('media/ch22_THE-SYMBOLIST-vs-THE-VISUALIZER')
recs = {r['file']: r for r in json.load(open(A / 'assets.json'))}

def page_mask(png, rec, W=2881, H=1621):
    im = cv2.imread(str(png), cv2.IMREAD_UNCHANGED); x0, y0, x1, y1 = rec['figure_box']
    m = np.zeros((H, W), np.uint8); m[y0:y0 + im.shape[0], x0:x0 + im.shape[1]] = im[..., 3]; return m

# ---- page 3: union figure + tablet, then split the raised right arm -------------------------------------------
r3 = recs['viz3.png']; fx0, fy0, fx1, fy1 = r3['figure_box']
page3 = cv2.imread(str(PAGES / '3.png'))
fig = page_mask(A / 'viz3.png', r3)
tab = page_mask(A / 'tab3.png', recs['tab3.png'])
alpha = np.maximum(fig, tab)
# the joints (page px)
S = np.array([1050., 880.]); Wr = np.array([1330., 668.]); GRIP = np.array([1422., 634.])
d = (Wr - S) / np.linalg.norm(Wr - S); n = np.array([d[1] * -1, d[0]]) * -1      # n points "down-right" of the arm
yy, xx = np.mgrid[0:1621, 0:2881].astype(np.float32)
s = (xx - S[0]) * d[0] + (yy - S[1]) * d[1]; q = (xx - S[0]) * n[0] + (yy - S[1]) * n[1]
band = (np.abs(q) < 80)
CUFF = 217.0                                                     # the rolled sleeve's edge, measured along the arm
E = S + d * CUFF
def ramp(x, a, b): return np.clip((x - a) / (b - a), 0, 1)
# the shoulder: the upper arm carries a round cap (r = 62 px about the joint), so it can swing without leaving a stub on the body
cap = np.clip((66 - np.hypot(xx - S[0], yy - S[1])) / 6, 0, 1) * np.clip((34 - q) / 8, 0, 1)   # not the hair (q > 34)
upper_w = np.maximum(band * ramp(s, 6, 14), cap) * (1 - ramp(s, CUFF + 1, CUFF + 3))
fore_w = band * ramp(s, CUFF - 22, CUFF - 14)
body_w = 1 - band * ramp(s, 14, 22)
crop = lambda a: a[fy0:fy1, fx0:fx1]
rgb = crop(page3)
def save(name, w):
    a = (crop(alpha).astype(np.float32) * crop(w)).astype(np.uint8); c = rgb.copy(); c[a == 0] = 0   # zero RGB under alpha 0: smaller file
    cv2.imwrite(str(A / name), np.dstack([c, a]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
save('viz3_body.png', body_w); save('viz3_upper.png', upper_w.astype(np.float32)); save('viz3_fore.png', fore_w.astype(np.float32))
L1 = float(np.linalg.norm(E - S)); L2 = float(np.linalg.norm(GRIP - E))
rig = dict(page=3, origin=[fx0, fy0], size=[fx1 - fx0, fy1 - fy0], shoulder=S.tolist(), elbow=E.tolist(), grip=GRIP.tolist(),
           hip=[905., 1621.], L1=L1, L2=L2, mouth=[915, 800, 985, 838], tablet_thumb=[1225., 1130.],
           note='joints measured by eye on a 50 px grid of page 3; the arm was cut at the rolled sleeve (s=217 px from the shoulder)')
json.dump(rig, open(A / 'rig3.json', 'w'), indent=1)

# plate 3: figure + the black speech balloon at the bottom right painted out
hole3 = cv2.dilate(alpha, np.ones((9, 9), np.uint8))
bal = np.zeros_like(alpha); cv2.rectangle(bal, (1470, 1270), (2620, 1530), 255, -1)
cv2.fillPoly(bal, [np.array([[1150, 1230], [1480, 1300], [1480, 1420], [1300, 1330]])], 255)
def plate(page, hole, out):
    s2 = 1600 / page.shape[1]; sm = cv2.resize(page, None, fx=s2, fy=s2, interpolation=cv2.INTER_AREA)
    h = cv2.resize(hole, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST); h = cv2.dilate((h > 0).astype(np.uint8), np.ones((7, 7), np.uint8))
    cv2.imwrite(str(A / out), cv2.inpaint(sm, h, 9, cv2.INPAINT_TELEA), [cv2.IMWRITE_JPEG_QUALITY, 86])
plate(page3, np.maximum(hole3, bal), 'plate3.jpg')

# ---- page 8: both fighters + the "You are blind!" balloon -----------------------------------------------------
page8 = cv2.imread(str(PAGES / '8.png'))
m8 = np.maximum(page_mask(A / 'viz8.png', recs['viz8.png']), page_mask(A / 'sym8.png', recs['sym8.png']))
# the balloon: white region flood-filled from inside, plus its tail
g = cv2.cvtColor(page8, cv2.COLOR_BGR2GRAY); white = (g > 200).astype(np.uint8)
ff = white.copy(); mm = np.zeros((1623, 2883), np.uint8); cv2.floodFill(ff, mm, (1750, 420), 2)
bm = (ff == 2).astype(np.uint8); bm = cv2.morphologyEx(bm, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
bm = cv2.dilate(bm, np.ones((13, 13), np.uint8))                 # take in the black outline
ys, xs = np.where(bm > 0); bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
ba = cv2.GaussianBlur(bm * 255, (0, 0), 1.2)
cv2.imwrite(str(A / 'blind8.png'), np.dstack([page8[by0:by1, bx0:bx1], ba[by0:by1, bx0:bx1]]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
hole8 = np.maximum(cv2.dilate(m8, np.ones((9, 9), np.uint8)), bm * 255)
plate(page8, hole8, 'plate8.jpg')
L = json.load(open(A / 'assets.json')); L = [r for r in L if r['file'] not in ('blind8.png', 'plate3.jpg', 'plate8.jpg', 'viz3_body.png', 'viz3_upper.png', 'viz3_fore.png')]
L += [dict(file='blind8.png', source='media/ch22_THE-SYMBOLIST-vs-THE-VISUALIZER/8.png', method='flood fill of the white balloon from (1750,420) + 6 px outline',
           figure_box=[int(bx0), int(by0), int(bx1), int(by1)], scale=1.0),
      dict(file='plate3.jpg', source='media/ch22_THE-SYMBOLIST-vs-THE-VISUALIZER/3.png', method='Telea inpaint of viz3+tablet mask and the bottom balloon', scale=1600 / 2881),
      dict(file='plate8.jpg', source='media/ch22_THE-SYMBOLIST-vs-THE-VISUALIZER/8.png', method='Telea inpaint of viz8+sym8 masks and blind8 balloon', scale=1600 / 2881)]
for nm in ('viz3_body.png', 'viz3_upper.png', 'viz3_fore.png'):
    L.append(dict(file=nm, source='media/ch22_THE-SYMBOLIST-vs-THE-VISUALIZER/3.png', method='split of viz3.png ∪ tab3 (SAM 2) along the arm axis, see rig3.json',
                  figure_box=[fx0, fy0, fx1, fy1], scale=1.0))
json.dump(L, open(A / 'assets.json', 'w'), indent=1)
print('L1', L1, 'L2', L2, 'balloon', bx0, by0, bx1, by1)
