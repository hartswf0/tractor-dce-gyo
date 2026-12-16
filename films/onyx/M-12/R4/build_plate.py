#!/usr/bin/env python3
"""films/onyx/M-12/R4/build_plate.py — the plate behind the puppets (repair after the independent critique).

Run from the repository root, after build_assets.py:  python3 films/onyx/M-12/R4/build_plate.py
Source: media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png and the cards build_assets.py saved (their alpha is the mask).

Why this replaced the first plate: the first plate painted out a large, polygon-bounded region (every figure mask, the
whole Builder B including a piece of the ground slab, and a top-hat "streak" mask that caught buildings and windows),
then filled it with a 1/6-size blur that had all dark ink within 30 px replaced by dust colour. That erased the steel
column, the scaffolding and the slab edge, and left a hard-edged haze rectangle with smeared stubs of the column in
every page shot, plus a pale square by Builder B's feet where no card ever covers the hole.

This plate fixes the two causes:
 1. The hole is only what actually moves or must go: the cards that move (Foreman body by its lean, both arms, the
    mallet, Builder B's upper body, the Bishop's arm), the page's own white speed arcs, and the page's impact splash.
    Builder B's legs are static, so they stay on the plate as drawn and no slab is cut away. The Foreman's torso
    interior, which no pose ever uncovers, is left out of the search (never used as source, never visible).
 2. The fill continues the page's own drawing: thin speed arcs are filled at full size with a small-radius Telea (they
    are 3-8 px wide, so nothing smears); the larger holes use exemplar (patch) inpainting at full size, copying 15 px
    patches of the page's own ink-and-colour from the same panel, filled in order of confidence x edge strength so
    lines such as the steel column, the scaffolding and the slab edge are carried into the hole before flat areas.
"""
import json, time
from pathlib import Path
import numpy as np, cv2

SEG = Path(__file__).resolve().parent; ROOT = SEG.parents[3]; OUT = SEG / 'assets'; CHK = SEG / 'tmp'; CHK.mkdir(exist_ok=True)
PAGE = 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png'
img = cv2.imread(str(ROOT / PAGE)); H, W = img.shape[:2]
recs = [r for r in json.load(open(OUT / 'assets.json')) if r['file'] != 'plate.jpg']
REC = {r['file']: r for r in recs}

def card_mask(name, th=40):
    a = cv2.imread(str(OUT / name), cv2.IMREAD_UNCHANGED)[..., 3]; x0, y0, x1, y1 = REC[name]['figure_box']
    m = np.zeros((H, W), np.uint8); m[y0:y1, x0:x1] = (a > th); return m
def poly(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m
def dil(m, r): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))

# ------------------------------------------------------------------ what moves
body, far, near, mallet = card_mask('f_body.png'), card_mask('f_armfar.png'), card_mask('f_armnear.png'), card_mask('mallet.png')
bup, barm, legs = card_mask('b_upper.png'), card_mask('bishop_arm.png'), card_mask('b_legs.png')
# the Foreman body shears by at most 0.035*(1520-y) px (take.js mason().lean): its interior is never uncovered
lean_cover = np.zeros((H, W), np.uint8)
for y in range(H):
    r = int(np.ceil(0.04 * max(0, 1520 - y))) + 10
    row = body[y]
    if row.any():
        k = np.ones(2 * r + 1, np.uint8); inner = (np.convolve(1 - row.astype(np.int32), k, 'same') == 0)   # pixel whose +-r row neighbours are all body
        lean_cover[y] = inner
dontcare = lean_cover & (1 - far) & (1 - near) & (1 - mallet)
# the page's white speed arcs (thin): near-white, low-saturation strokes inside the arc band, plus their ink edge
band = poly([(1655, 700), (1760, 610), (1900, 560), (2010, 560), (2010, 700), (1880, 760), (1820, 900), (1790, 1040), (1700, 1060), (1660, 900)])
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV); L = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
white = ((img.min(axis=2) > 200) & (hsv[..., 1] < 60)).astype(np.uint8) & band
white = cv2.morphologyEx(white, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(white)
arcs = np.zeros_like(white)
for i in range(1, n):   # keep elongated strokes, drop compact blobs (windows, dust highlights)
    w_, h_, a_ = st[i, cv2.CC_STAT_WIDTH], st[i, cv2.CC_STAT_HEIGHT], st[i, cv2.CC_STAT_AREA]
    if max(w_, h_) >= 18 and a_ / float(w_ * h_) < 0.45: arcs[lab == i] = 1
arcs = dil(arcs, 3) & band
# the page's impact splash around the resting mallet head (dark radiating strokes) and the head's own shadow
splash = poly([(1650, 1120), (1700, 1060), (1830, 1080), (1900, 1150), (1900, 1215), (1640, 1220)])

moving = body | far | near | mallet | bup | barm
hole_big = (dil(moving, 6) | splash) & (1 - legs)          # legs are static: keep them as drawn
hole_big = (hole_big & (1 - dontcare)).astype(np.uint8)
hole_thin = (arcs & (1 - hole_big)).astype(np.uint8)
unknown = (hole_big | dontcare).astype(np.uint8)

# ------------------------------------------------------------------ 1. thin arcs: full-size, small-radius Telea
work = cv2.inpaint(img, hole_thin * 255, 4, cv2.INPAINT_TELEA)

# ------------------------------------------------------------------ 2. exemplar inpainting (Criminisi-style), per panel
PATCH = 15; R = PATCH // 2; SEARCH = 170
GUTTER = (1415, 1470)   # the white gutter between the two panels: never search across it
def exemplar(work, fill, nofill, xlim):
    """fill: 0/1 pixels to synthesize; nofill: unknown pixels that are never filled nor used as source; xlim: panel x range."""
    t0 = time.time(); img = work.astype(np.float32); known = (1 - fill - nofill).astype(np.uint8)
    conf = known.astype(np.float32).copy(); todo = fill.copy()
    src_ok = cv2.erode(known, np.ones((PATCH, PATCH), np.uint8))       # patch centres whose whole patch is known
    src_ok[:, :xlim[0] + R] = 0; src_ok[:, xlim[1] - R:] = 0; src_ok[:R + 2] = 0; src_ok[-R - 2:] = 0
    gray = cv2.cvtColor(work, cv2.COLOR_BGR2GRAY).astype(np.float32)
    gx = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
    kn_e = cv2.erode(known, np.ones((3, 3), np.uint8)).astype(np.float32); gx *= kn_e; gy *= kn_e
    it = 0
    while todo.any():
        it += 1
        front = (todo & cv2.dilate(known, np.ones((3, 3), np.uint8)))
        ys, xs = np.nonzero(front)
        if len(ys) == 0: break
        C = cv2.boxFilter(conf, -1, (PATCH, PATCH), normalize=True)[ys, xs]
        # data term: strongest known isophote in the patch against the front normal
        mk = cv2.GaussianBlur(todo.astype(np.float32), (0, 0), 2)
        nx = cv2.Sobel(mk, cv2.CV_32F, 1, 0, ksize=3)[ys, xs]; ny = cv2.Sobel(mk, cv2.CV_32F, 0, 1, ksize=3)[ys, xs]
        nn = np.hypot(nx, ny) + 1e-6; nx /= nn; ny /= nn
        gxm = cv2.dilate(np.abs(gx), np.ones((PATCH, PATCH), np.uint8))[ys, xs]; gym = cv2.dilate(np.abs(gy), np.ones((PATCH, PATCH), np.uint8))[ys, xs]
        D = np.abs(-gym * nx + gxm * ny) / 255.0 + 0.001
        # take a batch of well-separated high-priority points per pass (speed)
        order = np.argsort(-(C * D))
        taken = []
        for j in order[:400]:
            y, x = ys[j], xs[j]
            if all(abs(y - yy) > PATCH * 2 or abs(x - xx) > PATCH * 2 for yy, xx in taken): taken.append((y, x))
            if len(taken) >= 24: break
        for (y, x) in taken:
            y0, y1, x0, x1 = y - R, y + R + 1, x - R, x + R + 1
            if y0 < 0 or x0 < 0 or y1 > H or x1 > W: todo[y, x] = 0; continue
            tp = img[y0:y1, x0:x1]; tm = known[y0:y1, x0:x1].astype(np.float32)
            if tm.sum() < 4: continue
            sy0, sy1 = max(0, y - SEARCH), min(H, y + SEARCH + 1); sx0, sx1 = max(xlim[0], x - SEARCH), min(xlim[1], x + SEARCH + 1)
            region = img[sy0:sy1, sx0:sx1]
            if region.shape[0] < PATCH or region.shape[1] < PATCH: continue
            res = cv2.matchTemplate(region, tp, cv2.TM_SQDIFF, mask=np.repeat(tm[..., None], 3, 2))
            ok = src_ok[sy0 + R:sy1 - R, sx0 + R:sx1 - R][:res.shape[0], :res.shape[1]]
            res = np.where(ok > 0, res, np.inf)
            if not np.isfinite(res).any(): continue
            by, bx = np.unravel_index(np.argmin(res), res.shape)
            sp = img[sy0 + by:sy0 + by + PATCH, sx0 + bx:sx0 + bx + PATCH]
            need = (todo[y0:y1, x0:x1] > 0)
            img[y0:y1, x0:x1][need] = sp[need]
            sgx = gx[sy0 + by:sy0 + by + PATCH, sx0 + bx:sx0 + bx + PATCH]; sgy = gy[sy0 + by:sy0 + by + PATCH, sx0 + bx:sx0 + bx + PATCH]
            gx[y0:y1, x0:x1][need] = sgx[need]; gy[y0:y1, x0:x1][need] = sgy[need]
            cval = float(C[np.flatnonzero((ys == y) & (xs == x))[0]])
            conf[y0:y1, x0:x1][need] = cval
            todo[y0:y1, x0:x1][need] = 0; known[y0:y1, x0:x1][need] = 1
    print(f'  exemplar fill x{xlim}: {it} passes, {time.time() - t0:.1f} s')
    return np.clip(img, 0, 255).astype(np.uint8)

left = np.zeros((H, W), np.uint8); left[:, :GUTTER[0]] = 1
for xl, side in (((0, GUTTER[0]), left), ((GUTTER[1], W), 1 - left)):
    work = exemplar(work, (hole_big & side).astype(np.uint8), (dontcare & side).astype(np.uint8), xl)
# the never-seen torso interior: a plain Telea fill so the plate has no hole (always under the body card)
work = cv2.inpaint(work, dontcare * 255, 5, cv2.INPAINT_TELEA)
# soften only the seams of the synthesized area by a hair (patch borders), keep the page untouched elsewhere
seam = (dil(hole_big, 1) & (1 - cv2.erode(hole_big, np.ones((3, 3), np.uint8))))
work = np.where(seam[..., None] > 0, cv2.GaussianBlur(work, (3, 3), 0), work)
cv2.imwrite(str(OUT / 'plate.jpg'), work, [cv2.IMWRITE_JPEG_QUALITY, 86])
cv2.imwrite(str(CHK / 'chk_plate_holes.jpg'), cv2.resize(np.dstack([hole_big * 255, hole_thin * 255, dontcare * 255]).astype(np.uint8), (1440, 810)))
cv2.imwrite(str(CHK / 'chk_plate.jpg'), cv2.resize(work, (1440, 810)), [cv2.IMWRITE_JPEG_QUALITY, 85])
recs.append(dict(file='plate.jpg', source=PAGE, page_size=[W, H], figure_box=[0, 0, W, H], saved_size=[W, H], scale=1.0, rights='project-owned figure page',
                 method='build_plate.py: hole = moving cards (Foreman body by its lean, arms, mallet; Builder B upper body; Bishop arm) + the page\'s white speed arcs + the impact splash; '
                        'arcs filled by full-size Telea (r=4); the rest by exemplar (15 px patch) inpainting from the same panel; torso interior never uncovered (Telea)',
                 hole_px={'exemplar': int(hole_big.sum()), 'thin_arcs': int(hole_thin.sum()), 'never_uncovered': int(dontcare.sum())}))
json.dump(recs, open(OUT / 'assets.json', 'w'), indent=1)
print('plate written; assets', round(sum(f.stat().st_size for f in OUT.iterdir()) / 1e6, 2), 'MB')
