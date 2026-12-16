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
# ---- the open street, rebuilt as a landscape (repair after critique). Row bridging cannot rebuild a horizon, a sky or a
# building corner: between the left building and the cafe it left a flat hazy strip with ghost outlines, mesa blocks and a
# hard plate edge, and the camera frames exactly that region from 38 s to the end. So the whole open region is rebuilt
# from the page's own measured colours instead of bridged hole by hole:
#   sky      one colour per row (the page's sky is horizontal bands with scanlines), the median of every clean pixel in
#            that row; the page's two clean clouds are put back where they were.
#   horizon  a band of flat-topped pixel mesas (two layers, the far one hazed toward the sky), in the page's hill colour.
#   ground   one colour per row from clean ground pixels, plus a 6 px blocky grain so it is not a flat strip.
#   corners  the cafe wing gets back the dark outline the page draws on its walls (lost under Isabella and the balloon).
p4o = page(4); SH = p4o.shape[:2]
dirty = np.zeros(SH, np.uint8)
for nm, g in [('tom.png', 25), ('isabella.png', 41), ('simulacrum.png', 45), ('mask_cloud.png', 61), ('mask_balloon_party.png', 25),
              ('mask_balloon_wife.png', 25), ('balloon_heytom.png', 25)]: dirty |= alpha_mask(SH, nm, g)
dirty |= rect(SH, (222, 1100, 724, 1266), (828, 1150, 1224, 1266), (1476, 1160, 1642, 1266), (650, 850, 900, 990), (1170, 850, 1415, 990), (1670, 850, 1910, 990))
dirty |= ell(SH, (470, 1120, 175, 45), (1010, 1150, 150, 45), (1560, 1150, 140, 40), (663, 788, 110, 110))
LB_X, LB_Y0, LB_Y1, CAFE_X, WING_Y, FRONT_X, FRONT_Y, PORCH_Y = 342, 637, 1095, 1093, 545, 1320, 495, 1125
HILL0, GROUND0 = 888, 1006
def row_profile(y0, y1, cols):
    prof = np.full((y1 - y0, 3), np.nan, np.float32)
    for y in range(y0, y1):
        xs = cols(y); v = p4o[y, xs][dirty[y, xs] == 0]
        if len(v) >= 12: prof[y - y0] = np.median(v, 0)
    for c in range(3):                                                    # rows with no clean sample: interpolate vertically
        k = ~np.isnan(prof[:, c]); prof[:, c] = np.interp(np.arange(len(prof)), np.where(k)[0], prof[k, c])
    return prof
open_cols = lambda y: np.r_[154:1924] if y < FRONT_Y else np.r_[LB_X:CAFE_X]
sky = row_profile(268, GROUND0, open_cols)                                # sky and the haze down to the ground line
sky[HILL0 - 268 - 6:] = sky[HILL0 - 268 - 6] * .8 + np.array([150, 190, 205], np.float32) * .2   # behind the mesas: pale haze
def ground_cols(y):                                                       # ground, away from building bases and Tom
    return np.r_[154:1924] if y >= 1130 else np.r_[LB_X:CAFE_X]
ground = row_profile(GROUND0, 1264, ground_cols)
hv = p4o[900:1000, 560:1000].reshape(-1, 3); hv = hv[(hv.sum(1) < 330) & (dirty[900:1000, 560:1000].reshape(-1) == 0)]
hill = np.median(hv, 0) if len(hv) > 50 else np.array([82, 103, 124], np.float32)
land = np.zeros((1264 - 268, 1924 - 154, 3), np.float32)                  # in plate-crop coordinates
for y in range(268, 1264):
    land[y - 268] = sky[y - 268] if y < GROUND0 else ground[y - GROUND0]
rng = np.random.default_rng(2020)
def mesas(x0, x1, top_lo, top_hi, seed):
    r = np.random.default_rng(seed); tops = np.zeros(x1 - x0, int); x = x0
    while x < x1:
        w = int(r.integers(120, 340)); flat = int(r.integers(top_lo, top_hi)) // 6 * 6; sl = int(r.integers(1, 4))
        for i in range(w):                                                # flat top with stepped (pixel) shoulders
            xi = x + i
            if xi >= x1: break
            edge = min(i, w - 1 - i) // 6; tp = flat + max(0, sl - edge) * 14
            tops[xi - x0] = tp if tops[xi - x0] == 0 else min(tops[xi - x0], tp)
        x += w + int(r.integers(40, 220))                                 # sky shows between the mesas
    tops[tops == 0] = GROUND0
    return tops
for layer, (lo, hi, haze, seed) in enumerate([(HILL0 + 10, HILL0 + 50, .55, 7), (HILL0 + 46, HILL0 + 84, .22, 11)]):
    tops = mesas(154, 1924, lo, hi, seed)
    for xi in range(154, 1924):
        t0 = tops[xi - 154]
        if t0 >= GROUND0: continue
        ys = np.arange(t0, GROUND0); col = hill[None] * (1 - haze) + sky[ys - 268] * haze
        col[:6] = col[:6] * .9 + 255 * .1 * (1 - haze)                   # lit rim on top of each mesa
        col[-10:] = col[-10:] * .7 + ground[0][None] * .3                  # its foot sinks into the ground haze
        land[ys - 268, xi - 154] = col
g = rng.normal(0, 1, ((1264 - GROUND0) // 6 + 1, (1924 - 154) // 6 + 1)).astype(np.float32)
g = np.kron(g, np.ones((6, 6), np.float32))[:1264 - GROUND0, :1924 - 154] * 3.2
land[GROUND0 - 268:] += g[..., None]
def keep_clouds(x0, y0, x1, y1):                                          # the page's own clouds, blended in by contrast
    o = p4o[y0:y1, x0:x1]; s = sky[y0 - 268:y1 - 268][:, None]
    a = np.clip((np.abs(o - s).sum(2, keepdims=True) - 12) / 30, 0, 1) * (dirty[y0:y1, x0:x1, None] == 0)
    land[y0 - 268:y1 - 268, x0 - 154:x1 - 154] = s * (1 - a) + o * a
keep_clouds(560, 636, 720, 676); keep_clouds(780, 636, 960, 676)
# the left building: its facade keeps the page's pixels where the Simulacrum did not cover it (else the panel one bay to
# the left); its side wall, hidden by her, is redrawn as the flat olive plane the page shows above and below her
fm = alpha_mask(SH, 'simulacrum.png', 9) | alpha_mask(SH, 'mask_cloud.png', 31)
for y in range(LB_Y0, LB_Y1):
    for x in range(290, 334):
        street[y, x] = p4o[y, x] if not fm[y, x] else p4o[y, x - 44] if not fm[y, x - 44] else street[y, x]
SIDE = np.array([[334, 652], [400, 712], [400, 1088], [334, 1094]], np.int32)
side = np.zeros(SH, np.uint8); cv2.fillPoly(side, [SIDE], 1)
sv = p4o[700:960, 334:400][(fm[700:960, 334:400] == 0) & (p4o[700:960, 334:400].sum(2) < 330)]
wallc = np.median(sv, 0) if len(sv) > 30 else np.array([57, 82, 82], np.float32)
yy = np.arange(SH[0])[:, None, None]; sidecol = wallc[None, None] * (1.04 - .08 * (yy - 652) / 440)
street[side > 0] = np.clip(np.broadcast_to(sidecol, (SH[0], 1, 3))[np.where(side > 0)[0], 0], 0, 255).astype(np.uint8)
cv2.polylines(street, [SIDE[[0, 1, 2]]], False, (30, 44, 42), 5)
BLD = np.zeros(SH, bool); BLD[LB_Y0:LB_Y1, 154:334] = True; BLD |= side > 0; BLD = cv2.dilate(BLD.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
BLD = BLD[268:1264, 154:1924]
# where the landscape replaces the plate (weight 1) and where it fades into it (sky right of the cafe, ground under Tom)
W8 = np.zeros(land.shape[:2], np.float32); Y, X = np.mgrid[268:1264, 154:1924]
W8[Y < FRONT_Y] = 1                                                       # above the false front it is sky, edge to edge
sk = (Y >= FRONT_Y) & (Y < HILL0) & (X >= FRONT_X)                        # right of it: key the sky, keep the buildings
dist = np.abs(street[268:1264, 154:1924].astype(np.float32) - land).sum(2)
W8[sk] = np.clip(1 - (dist[sk] - 24) / 36, 0, 1)
W8[(Y >= FRONT_Y) & (Y < WING_Y) & (X < FRONT_X)] = 1                    # sky above the cafe's low wing
W8[(Y >= WING_Y) & (X < CAFE_X)] = 1                                      # the open street up to the cafe wall
W8[BLD] = 0                                                               # ... except the left building
W8[Y >= 1195] = 1; fy = (Y >= 1165) & (Y < 1195) & (X >= 1400); W8[fy] = np.maximum(W8[fy], (Y[fy] - 1165) / 30)   # ground under Tom's feet
gm = (Y >= PORCH_Y) & (X >= CAFE_X)
W8[gm] = np.maximum(W8[gm], np.clip((1400 - X[gm]) / 120, 0, 1))          # ground in front of the cafe, fading out before Tom
crop = street[268:1264, 154:1924].astype(np.float32)
crop = crop * (1 - W8[..., None]) + land * W8[..., None]
OUT = np.array([29, 45, 56], np.float32)                                  # the page's wall outline colour (BGR)
crop[WING_Y - 268 - 2:WING_Y - 268 + 3, CAFE_X - 154:FRONT_X - 154] = OUT  # the wing's roof edge
crop[WING_Y - 268 - 2:PORCH_Y - 268, CAFE_X - 154 - 2:CAFE_X - 154 + 3] = OUT   # its left wall
street[268:1264, 154:1924] = np.clip(crop, 0, 255).astype(np.uint8)
# the false front's right shoulder, hidden by the tail of Tom's balloon: rebuilt from the clean planks either side (the
# cafe is symmetric about x 1445, so the tall front ends at 1570 where its left end is at 1320); it was a smear before
FR = 1570
for y in range(495, 615):
    for x in range(1536, 1630):
        if y < 557: street[y, x] = p4o[y, x - 60] if x < FR else land[y - 268, x - 154]
        else: street[y, x] = p4o[y, x - 90] if x < FR or y >= 588 else p4o[y, x + 60]
street[493:557, FR - 2:FR + 3] = OUT                                     # its outline, as on the left end
street[493:498, 1536:FR] = p4o[493:498, 1476:FR - 60]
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
