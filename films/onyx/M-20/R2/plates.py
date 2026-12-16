#!/usr/bin/env python3
"""plates.py — the two backgrounds the puppets stand on, repainted from the film's own pages. No generative model: each hole
is filled by a rule chosen for what lies behind it, region by region, in a fixed order.
  rows   per row, the hole is bridged from the nearest clean pixels left and right (sky, desert, street and planks run
         horizontally); with a split column, pixels left of it mirror the left side and the rest mirror the right side, so a
         wall edge stays a straight edge instead of a smear.
  cols   per column, bridged from above and below (thin horizontal bands such as arrows lying across posts and windows).
  telea  OpenCV inpainting, only where a puppet stands on the patch for the whole round.
street.jpg  page 4, crop x 154..1924, y 268..1264 (page px). Painted out: the Simulacrum, Isabella, Tom (SAM 2 masks from
            assets/*.png), floor shadows, three balloons, the memory cloud, arrows, name labels.
room.jpg    page 3, the whisper panel x 148..2733, y 58..1301. Painted out: both women, the orb balloon, the Valentine balloon."""
import json, cv2, numpy as np
from pathlib import Path
SEG = Path(__file__).resolve().parent; A = SEG / 'assets'; REC = {r['file']: r for r in json.load(open(A / 'assets.json'))}
def page(n): return cv2.imread(str(SEG.parents[3] / 'media/ch20_THE-SIMULATOR-vs-THE-SIMULACRUM' / f'{n}.png')).astype(np.float32)
def alpha_mask(shape, name, grow=9):
    r = REC[name]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(str(A / name), cv2.IMREAD_UNCHANGED)[..., 3]
    a = cv2.resize(a, (x1 - x0, y1 - y0), interpolation=cv2.INTER_LINEAR); m = np.zeros(shape, np.uint8); m[y0:y1, x0:x1] = (a > 20)
    return cv2.dilate(m, np.ones((grow, grow), np.uint8)) if grow else m
def rect(shape, *rs):
    m = np.zeros(shape, np.uint8)
    for x0, y0, x1, y1 in rs: m[y0:y1, x0:x1] = 1
    return m
def ell(shape, *es):
    m = np.zeros(shape, np.uint8)
    for cx, cy, rx, ry in es: cv2.ellipse(m, (cx, cy), (rx, ry), 0, 0, 360, 1, -1)
    return m
def runs(v):
    d = np.diff(np.concatenate([[0], v.astype(np.int8), [0]])); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
def fill_rows(img, hole, m, split=None, split_y=0):
    """Bridge each row of the hole from clean pixels only: a side that touches another unfilled hole is not used; a mirrored
    pixel that would land in a hole or off the page is replaced by that side's edge colour."""
    H, W = hole.shape; done = np.zeros_like(hole)
    for y in np.where(m.any(1))[0]:
        for a, b in runs(m[y]):
            okL = a > 0 and not hole[y, a - 1]; okR = b < W and not hole[y, b]; xs = np.arange(a, b)
            if not (okL or okR): continue
            def side(left):
                src = 2 * a - 1 - xs if left else 2 * b - 1 - xs; edge = img[y, a - 1] if left else img[y, b]
                bad = (src < 0) | (src >= W); src = np.clip(src, 0, W - 1); bad |= hole[y, src] > 0
                v = img[y, src].copy(); v[bad] = edge; return v
            if split is None or y < split_y or not (okL and okR):
                if okL and okR: w = ((xs - a + 1) / (b - a + 1))[:, None]; img[y, a:b] = img[y, a - 1] * (1 - w) + img[y, b] * w
                else: img[y, a:b] = side(okL)
            else:
                img[y, a:b] = np.where((xs < split)[:, None], side(True), side(False))
            done[y, a:b] = 1
    hole[done > 0] = 0
def fill_cols(img, hole, m):
    H, W = hole.shape; done = np.zeros_like(hole)
    for x in np.where(m.any(0))[0]:
        for a, b in runs(m[:, x]):
            okT = a > 0 and not hole[a - 1, x]; okB = b < H and not hole[b, x]
            if okT and okB: w = ((np.arange(a, b) - a + 1) / (b - a + 1))[:, None]; img[a:b, x] = img[a - 1, x] * (1 - w) + img[b, x] * w
            elif okT or okB: img[a:b, x] = img[a - 1, x] if okT else img[b, x]
            else: continue
            done[a:b, x] = 1
    hole[done > 0] = 0
def fill_telea(img, hole, m):
    u = np.clip(img, 0, 255).astype(np.uint8); f = cv2.inpaint(u, (m & hole) * 255, 5, cv2.INPAINT_TELEA).astype(np.float32)
    sel = (m & hole) > 0; img[sel] = f[sel]; hole[sel] = 0
def build(img, steps):
    S = img.shape[:2]; hole = np.zeros(S, np.uint8)
    for _, m, *_ in steps: hole |= m
    for mode, m, *arg in steps:
        m = m & hole
        {'rows': lambda: fill_rows(img, hole, m, *arg), 'cols': lambda: fill_cols(img, hole, m), 'telea': lambda: fill_telea(img, hole, m)}[mode]()
    if hole.any(): fill_telea(img, hole, hole.copy())                          # whatever no rule could reach
    return np.clip(img, 0, 255).astype(np.uint8)
# ---- street, page 4
p4 = page(4); S = p4.shape[:2]
street = build(p4, [
    ('telea', alpha_mask(S, 'tom.png', 5) | ell(S, (1560, 1150, 125, 26))),                                  # always under Tom
    ('rows', alpha_mask(S, 'mask_balloon_party.png', 13)),                                                    # Tom's balloon (its tail crosses the sign)
    ('rows', alpha_mask(S, 'mask_balloon_wife.png', 13)),
    ('rows', alpha_mask(S, 'mask_cloud.png', 31)),                                             # memory cloud + its glow
    ('rows', rect(S, (222, 1116, 724, 1266), (828, 1166, 1224, 1266), (1476, 1176, 1642, 1266))),           # name labels
    ('cols', rect(S, (1176, 866, 1411, 978), (1674, 866, 1906, 978))),                                       # arrows over the cafe
    ('cols', rect(S, (658, 860, 894, 978))),                                                                  # arrow over the open street
    ('rows', alpha_mask(S, 'balloon_heytom.png', 15), 1092, 545),                                           # split only below the cafe roof line
    ('rows', alpha_mask(S, 'simulacrum.png', 25) | ell(S, (470, 1120, 160, 34), (663, 788, 80, 80)), 342),  # split at the left building's edge
    ('rows', alpha_mask(S, 'isabella.png', 21) | ell(S, (1010, 1150, 130, 34)), 1092),                     # split at the cafe's left wall
])
clean = page(4).astype(np.uint8)                                        # the balloon tail hid 'LL' of VILLE on the sign:
street[615:685, 1530:1572] = clean[615:685, 1370:1412]                  # copy the two L's of SMALL, glyph by glyph
street[615:685, 1578:1620] = clean[615:685, 1415:1457]
X0, Y0, X1, Y1 = 154, 268, 1924, 1264; print('street', (X1 - X0, Y1 - Y0))
cv2.imwrite(str(A / 'street.jpg'), street[Y0:Y1, X0:X1], [cv2.IMWRITE_JPEG_QUALITY, 88])
# ---- room, page 3
p3 = page(3); S = p3.shape[:2]
room = build(p3, [
    ('rows', alpha_mask(S, 'w_orb.png', 31) | ell(S, (1425, 810, 260, 230)) | alpha_mask(S, 'w_isabella.png', 41) | alpha_mask(S, 'w_simulacrum.png', 41)),
    ('cols', alpha_mask(S, 'w_valentine.png', 15)),                                                          # keeps the picture frame's edge upright
])
room[686:716, 960:1300] = np.linspace(room[684, 960:1300].astype(float), room[718, 960:1300].astype(float), 30).astype(np.uint8)   # one stray bright row
X0, Y0, X1, Y1 = 148, 58, 2733, 1301
out = cv2.resize(room[Y0:Y1, X0:X1], None, fx=0.62, fy=0.62, interpolation=cv2.INTER_AREA)
cv2.imwrite(str(A / 'room.jpg'), out, [cv2.IMWRITE_JPEG_QUALITY, 88]); print('room', out.shape[1::-1])
