#!/usr/bin/env python3
"""films/onyx/M-12/R1/build_assets.py — derived assets for R1 "The golden thread" (run after the cut.py cuts).

Reads assets/arm.png, assets/child.png and their records in assets/assets.json (written by tools/onyx/cut.py), and writes:
  assets/plate.jpg   page 1, cropped to the stage window, with the Bishop's pointing arm and the bottom caption painted out
  assets/sleeve.png  the arm cut at the wrist (shoulder card; pivot at the shoulder)
  assets/hand.png    the pointing hand (wrist card; pivot at the wrist)
  assets/child_warm.png  the child from page 3 re-graded from the museum's cold blue light to page 1's warm dust
Every derived file is appended to assets.json with its parent cut, so the provenance chain stays page -> cut -> card.
Deterministic: no randomness; re-running gives the same files."""
import json, cv2, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; A = SEG / 'assets'; ROOT = SEG.parents[3]
PAGE1 = ROOT / 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png'
WIN = (300, 385, 2230, 1471)            # stage window on page 1 (x0, y0, x1, y1), 1930x1086 = 16:9
recs = json.load(open(A / 'assets.json')); rec = {r['file']: r for r in recs}

# ---- arm: clean the drips left of the sleeve, split at the wrist (x = 216 in the cut's own pixels)
arm = cv2.imread(str(A / 'arm.png'), cv2.IMREAD_UNCHANGED); h, w = arm.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
drip = (xx < 150) & (yy > 160 + 0.69 * (xx - 45)) & (xx > -1)
arm[..., 3][drip] = 0
WRIST_X = 216
STUB_X = 100            # page x 1061: left of this the chasuble sleeve stays on the plate as the shoulder stub
sleeve = arm.copy(); sleeve[:, WRIST_X + 3:, 3] = 0
hand = arm.copy(); hand[:, :WRIST_X - 3, 3] = 0
# soft 3 px seam so the wrist card overlaps the cuff a little (a paper joint, not a gap)
for x in range(WRIST_X - 3, WRIST_X + 3):
    f = (x - (WRIST_X - 3)) / 6.0
    hand[:, x, 3] = (hand[:, x, 3] * f).astype(np.uint8)
cv2.imwrite(str(A / 'sleeve.png'), sleeve); cv2.imwrite(str(A / 'hand.png'), hand)

# ---- plate: paint out the arm (its full cut mask, grown) and the "A TIM INGOLD NARRATIVE" caption box
page = cv2.imread(str(PAGE1)); H, W = page.shape[:2]
hole = np.zeros((H, W), np.uint8)
fb = rec['arm.png']['figure_box']; am = (arm[..., 3] > 20).astype(np.uint8)
am[:, :STUB_X] = 0                     # the upper-arm stub stays printed on the plate; the card turns inside it
hole[fb[1]:fb[1] + h, fb[0]:fb[0] + w] = am
hole = cv2.dilate(hole, np.ones((13, 13), np.uint8))
hole[1432:1545, 1048:1832] = 1                                     # bottom caption box (inside the window only its top shows)
x0, y0, x1, y1 = WIN; pad = 60
crop = page[y0 - pad:y1 + pad, x0 - pad:x1 + pad].copy(); hc = hole[y0 - pad:y1 + pad, x0 - pad:x1 + pad]
s = 0.5; sm = cv2.resize(crop, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); hs = cv2.resize(hc, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST)
fill = cv2.inpaint(sm, hs, 9, cv2.INPAINT_TELEA); fill = cv2.resize(fill, (crop.shape[1], crop.shape[0]), interpolation=cv2.INTER_CUBIC)
# keep some paper grain in the patch so it reads as the same printed sheet
grain = cv2.GaussianBlur(crop, (0, 0), 1.2).astype(np.float32) - cv2.GaussianBlur(crop, (0, 0), 6).astype(np.float32)
m = cv2.GaussianBlur(hc.astype(np.float32), (0, 0), 3)[..., None]
out = crop.astype(np.float32) * (1 - m) + (fill.astype(np.float32) + 0.0 * grain) * m
plate = np.clip(out, 0, 255).astype(np.uint8)[pad:-pad, pad:-pad]
cv2.imwrite(str(A / 'plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 88])

# ---- child: page 3 is lit cold blue; grade toward page 1's warm ochre (palette change before effects, SCION 1 sec. 6)
ch = cv2.imread(str(A / 'child.png'), cv2.IMREAD_UNCHANGED); bgr = ch[..., :3].astype(np.float32)
lab = cv2.cvtColor(bgr.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
lab[..., 1] = (lab[..., 1] - 128) * 0.9 + 128 + 4      # a: a touch toward red
lab[..., 2] = (lab[..., 2] - 128) * 0.9 + 128 + 14     # b: toward yellow (page 1 dust)
warm = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
cv2.imwrite(str(A / 'child_warm.png'), np.dstack([warm, ch[..., 3]]))

def add(r):
    global recs
    recs = [q for q in recs if q.get('file') != r['file']] + [r]
add(dict(file='plate.jpg', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png', method='crop + cv2.inpaint TELEA (build_assets.py)',
         window=list(WIN), painted_out=['arm.png mask (grown 6 px)', 'caption box "A TIM INGOLD NARRATIVE" 1048,1432-1832,1545'],
         saved_size=[plate.shape[1], plate.shape[0]], scale=1.0, derived_from='arm.png'))
add(dict(file='sleeve.png', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png', method='split of arm.png at x<219 (build_assets.py)',
         derived_from='arm.png', figure_box=fb, pivot_px=[85, 100], wrist_px=[222, 140], scale=1.0))
add(dict(file='hand.png', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png', method='split of arm.png at x>213 (build_assets.py)',
         derived_from='arm.png', figure_box=fb, pivot_px=[222, 140], fingertip_px=[331, 157], scale=1.0))
add(dict(file='child_warm.png', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/3.png', method='LAB re-grade of child.png toward page 1 palette (build_assets.py)',
         derived_from='child.png', figure_box=rec['child.png']['figure_box'], scale=1.0))
json.dump(recs, open(A / 'assets.json', 'w'), indent=1)
print('plate', plate.shape, 'sleeve/hand', sleeve.shape)
