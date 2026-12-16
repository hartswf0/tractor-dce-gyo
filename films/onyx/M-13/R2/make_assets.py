#!/usr/bin/env python3
"""make_assets.py — builds the puppet parts and the painted-out plate for M-13 R2 from page 3 and the SAM 2 cuts.

Inputs (all from media/ch13_THE-SCRIBE-vs-THE-GOLEM/3.png, cut with tools/onyx/cut.py, records in assets/assets.json):
  assets/green.png  the green cube on the stack          assets/red.png   the red block under it
  assets/_arm.png   the Golem's reaching arm (claw)      assets/_held.png the cube in its claw (removed from the claw)
  assets/_golem.png the whole Golem
Outputs (world space = page-3 pixels, 2881x1621; every sprite keeps its page origin in parts.json):
  plate.jpg     page 3 with arm, held cube, torso, both blocks, the domino plan and the caption box painted out
  torso.png     head, chest, gears and far arm (leans about the right waist; legs stay planted in the plate)
  forearm.png   forearm + claw, pivot at the elbow ring, grip point between the fingers
  upperarm.png  a straight section of the forearm tube, re-used as the upper arm (stretched along its axis)
  red_top.png   the red block with its hidden top face painted in (it is covered by the green cube on the page)
  parts.json    origins, pivots and grip points of every part, in page pixels
"""
import json, math
from pathlib import Path
import numpy as np, cv2

SEG = Path(__file__).resolve().parent
ROOT = SEG.parents[3]
A = SEG / 'assets'
page = cv2.imread(str(ROOT / 'media/ch13_THE-SCRIBE-vs-THE-GOLEM/3.png'))
H, W = page.shape[:2]
recs = {r['file']: r for r in json.load(open(A / 'assets.json'))}


def placed_mask(name):
    """full-page mask of a cut, from its alpha and figure_box"""
    r = recs[name]; im = cv2.imread(str(A / name), cv2.IMREAD_UNCHANGED); x0, y0 = r['figure_box'][:2]
    m = np.zeros((H, W), np.uint8); h, w = im.shape[:2]; m[y0:y0 + h, x0:x0 + w] = (im[..., 3] > 40).astype(np.uint8)
    return m, im, (x0, y0)


def poly(points):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(points, np.int32)], 1); return m


def crop_save(rgba, name, ox, oy):
    a = rgba[..., 3]; ys, xs = np.where(a > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cv2.imwrite(str(A / name), rgba[y0:y1, x0:x1]); return [int(ox + x0), int(oy + y0), int(x1 - x0), int(y1 - y0)]


parts = {}
# ---------- golem: torso (leans) and legs (planted, stay in the plate) ----------
gm, gim, (gx, gy) = placed_mask('_golem.png')
far_arm = poly([(2470, 745), (2770, 745), (2770, 1046), (2505, 1046), (2505, 830), (2470, 830)])
torso_sel = (np.arange(H)[:, None] < 745).astype(np.uint8) | far_arm
tm = gm & torso_sel
rgba = np.dstack([page, (tm * 255).astype(np.uint8)])
soft = cv2.GaussianBlur(rgba[..., 3], (0, 0), 1.2); rgba[..., 3] = np.minimum(rgba[..., 3], soft + 0)
# keep the cut's own feathered edge where it exists
full_alpha = np.zeros((H, W), np.uint8); h, w = gim.shape[:2]; full_alpha[gy:gy + h, gx:gx + w] = gim[..., 3]
rgba[..., 3] = np.where(tm > 0, full_alpha, 0)
box = crop_save(rgba, 'torso.png', 0, 0)
parts['torso'] = {'origin': box[:2], 'size': box[2:], 'pivot': [2362, 750], 'shoulder': [2045, 405], 'eye': [2212, 318],
                  'note': 'pivot = right end of the waist ring; shoulder = where the near arm enters the shoulder gear'}

# ---------- arm: forearm + claw (without the held cube, the shoulder rod and stray bits) ----------
am, aim, (ax, ay) = placed_mask('_arm.png')
hm, _, _ = placed_mask('_held.png')
rod = poly([(1925, 330), (2100, 330), (2100, 480), (1960, 480), (1925, 470)])
fm = am & (1 - rod) & (1 - cv2.dilate(hm, np.ones((3, 3), np.uint8)))
n, lab, st, _ = cv2.connectedComponentsWithStats(fm)
fm = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
arm_alpha = np.zeros((H, W), np.uint8); h, w = aim.shape[:2]; arm_alpha[ay:ay + h, ax:ax + w] = aim[..., 3]
alpha = np.where(fm > 0, arm_alpha, 0).astype(np.uint8)
# the cube was cut away between the fingers: soften that new edge a little
edge = cv2.dilate(hm, np.ones((5, 5), np.uint8)) & fm
alpha = np.where(edge > 0, np.minimum(alpha, 200), alpha).astype(np.uint8)
box = crop_save(np.dstack([page, alpha]), 'forearm.png', 0, 0)
parts['forearm'] = {'origin': box[:2], 'size': box[2:], 'elbow': [1886, 402], 'grip': [1737, 660],
                    'note': 'bone = elbow -> grip; the held cube was centred on grip in the page'}

# ---------- upper arm: a straight section of the forearm tube, axis made horizontal ----------
c, ang = (1800, 470), math.degrees(math.atan2(140, -210))       # tube axis points down-left at ~146 deg
M = cv2.getRotationMatrix2D(c, ang - 180, 1.0)                    # rotate so the axis points to -x (shoulder on the right)
rot = cv2.warpAffine(np.dstack([page, arm_alpha]), M, (W, H), flags=cv2.INTER_LINEAR)
L0, L1, T = 1700, 1905, 92                                        # along-axis span and half thickness, in the rotated frame
band = rot[c[1] - T:c[1] + T, L0:L1].copy()
band[..., 3] = (band[..., 3].astype(np.float32) * np.clip(np.minimum(np.arange(L1 - L0) - 0, (L1 - L0 - 1) - np.arange(L1 - L0)) / 6.0, 0, 1)[None, :]).astype(np.uint8)
cv2.imwrite(str(A / 'upperarm.png'), band)
parts['upperarm'] = {'size': [L1 - L0, 2 * T], 'axis_y': T, 'note': 'drawn from the shoulder (x=w) to the elbow (x=0), stretched along x'}

# ---------- red block with its top face painted in ----------
rm, rim, (rx, ry) = placed_mask('red.png')
top = [(1450, 1022), (1262, 979), (1456, 935), (1644, 976)]
canvas = np.zeros((H, W, 4), np.uint8); h, w = rim.shape[:2]; canvas[ry:ry + h, rx:rx + w] = rim
face = np.zeros((H, W, 3), np.uint8); face[:] = (92, 104, 226)               # BGR: light red top face
yy = np.arange(H)[:, None]; face = (face * (0.92 + 0.08 * ((yy - 935) / 90.0).clip(0, 1))[..., None]).astype(np.uint8)
fmask = poly(top)
canvas[..., :3] = np.where(fmask[..., None] > 0, face, canvas[..., :3]); canvas[..., 3] = np.maximum(canvas[..., 3], fmask * 255)
cv2.polylines(canvas, [np.array(top, np.int32)], True, (24, 18, 30, 255), 5, cv2.LINE_AA)
cv2.line(canvas, (1270, 985), (1446, 1024), (150, 160, 245, 255), 3, cv2.LINE_AA)         # a lit front edge, as the page draws it
box = crop_save(canvas, 'red_top.png', 0, 0)
parts['red'] = {'origin': box[:2], 'size': box[2:], 'base': [1450, 1281], 'grip': [1453, 1016], 'top': 979,
                'note': 'base = bottom front vertex on the table; top face painted (hidden by the green cube on the page)'}
gr = recs['green.png']
parts['green'] = {'origin': gr['figure_box'][:2], 'size': gr['saved_size'], 'base': [1450, 1003], 'grip': [1450, 822], 'top': 784,
                  'note': 'base = bottom front vertex, rests on the red top face at (1450,1003)'}

# ---------- plate ----------
gm_d = cv2.dilate(gm & torso_sel, np.ones((17, 17), np.uint8))
kill = gm_d | cv2.dilate(am | hm, np.ones((15, 15), np.uint8))
kill |= poly([(1470, 500), (1580, 500), (1585, 720), (1470, 720)])                 # motion lines beside the claw
kill |= poly([(790, 40), (1960, 40), (1960, 450), (790, 450)])                       # the domino plan and its glow (redrawn as live state cards)
kill |= poly([(1900, 220), (2210, 280), (2210, 360), (1900, 305)])                   # the eye beam
gr_m, _, _ = placed_mask('green.png'); kill |= cv2.dilate(gr_m | rm, np.ones((15, 15), np.uint8))
kill |= poly([(1600, 1190), (1810, 1190), (1810, 1312), (1330, 1312), (1330, 1270)])  # the red block's cast shadow
cap = poly([(70, 1212), (1240, 1212), (1240, 1558), (70, 1558)])                     # caption box (its words belong to a later round)
kill |= cap
plate = page.copy().astype(np.float32)
# 1) the table under the blocks and the caption: row-wise fill keeps the table edges straight
def rowfill(x0, x1, y0, y1, src=None):
    sub = plate[y0:y1, x0:x1]; km = kill[y0:y1, x0:x1] > 0
    for r in range(sub.shape[0]):
        row = km[r]; idx = np.where(~row)[0]
        if not row.any() or len(idx) < 2: continue
        for ch in range(3): sub[r, row, ch] = np.interp(np.where(row)[0], idx, sub[r, idx, ch])
    done = np.zeros((H, W), np.uint8); done[y0:y1, x0:x1] = km; return done
done = rowfill(1240, 1830, 1075, 1330)
# caption: the floating table is close to symmetric about x=1415, so the right end (no caption there) is mirrored in
my0, my1 = 1290, 1558
for y in range(my0, my1):
    xs = np.arange(70, 1240); plate[y, xs] = page[y, np.clip(2830 - xs, 0, W - 1)].astype(np.float32)
done[my0:my1, 70:1240] = 1
for y in range(my0, my1):                                                            # feather the mirror into the page over 40 px
    xs = np.arange(1240, 1280); wgt = ((1280 - xs) / 40.0)[:, None]
    plate[y, xs] = page[y, 2830 - xs].astype(np.float32) * wgt + plate[y, xs] * (1 - wgt)
bgc = page[1250:1450, 50:66].reshape(-1, 3).mean(0); tip = page[1190:1205, 330:380].reshape(-1, 3).mean(0)
for y in range(1211, my0):                                                           # band between the table top and the mirrored rim:
    right = plate[y, 1242:1250].mean(0); xe = 114 + (my0 - y) * 0.65                    # table surface, its left tip, dark ground beyond it
    xs = np.arange(70, 1240); k = np.clip((xs - xe) / (1240 - xe), 0, 1)[:, None]
    col = tip * (1 - k) + right * k; col = np.where((xs < xe)[:, None], bgc, col)
    col = np.where((np.abs(xs - xe) < 4)[:, None], np.array([25, 22, 28], np.float32), col)
    w = np.clip((y - 1211) / 18.0, 0, 1); plate[y, 70:1240] = plate[1210, 70:1240] * (1 - w) + col * w
done[1211:my0, 70:1240] = 1
for y in range(1212, my1):                                                           # bridge the last seam column by column
    a, b = plate[y, 1228].copy(), plate[y, 1252].copy(); k = np.linspace(0, 1, 23)[:, None]; plate[y, 1229:1252] = a * (1 - k) + b * k
done[1211:my1, 70:1281] = 1
# 2) dark ground everywhere else: multi-scale normalised convolution from the valid pixels (no smeared colour)
rest = (kill > 0) & (done == 0); luma = cv2.cvtColor(page, cv2.COLOR_BGR2GRAY)
valid = ((kill == 0) & (luma < 72)).astype(np.float32)                              # only the dark ground feeds the dark ground
est = None
for sg in (96, 40, 16):
    wv = cv2.GaussianBlur(valid, (0, 0), sg); num = cv2.GaussianBlur(plate * valid[..., None], (0, 0), sg)
    e = num / np.maximum(wv[..., None], 1e-4)
    est = e if est is None else np.where((wv > 0.08)[..., None], e, est)
plate = np.where(rest[..., None], est, plate)
# 3) halftone-like grain so the painted ground is not plastic
rng = np.random.default_rng(13); grain = rng.normal(0, 3.5, (H, W, 1)).astype(np.float32)
plate = np.where((kill > 0)[..., None], np.clip(plate + grain, 0, 255), plate)
plate = np.clip(plate, 0, 255).astype(np.uint8)
plate = cv2.resize(plate, (1920, round(1920 * H / W)), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(A / 'plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 88])
parts['plate'] = {'page_size': [W, H], 'saved': [1920, round(1920 * H / W)]}
parts['source'] = 'media/ch13_THE-SCRIBE-vs-THE-GOLEM/3.png'
json.dump(parts, open(A / 'parts.json', 'w'), indent=1)
print(json.dumps(parts, indent=1))
