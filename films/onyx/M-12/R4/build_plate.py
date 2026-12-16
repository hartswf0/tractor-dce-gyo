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
 2. The fill continues the page's own drawing: every hole is filled at full size by exemplar (patch) inpainting, copying
    15 px patches of the page's own ink-and-colour from the same panel (never across the gutter), in an onion-peel order
    weighted toward strong edges. A target patch whose known part is nearly free of ink (open dust, sky) may only take
    nearly ink-free sources, so no stub of scaffolding, column or brickwork is dropped into open dust. The speed arcs
    (semi-transparent white swooshes with dark outlines over the column and dust) are a hand-drawn curved band, filled
    the same way; the scene draws its own speed arcs during the strike.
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
# the page's white speed arcs: a curved band drawn by hand around all of them (page pixels, read off a 2x crop); the
# arcs are semi-transparent white swooshes with dark outlines laid over the column, scaffolding and dust, so the band is
# filled with the exemplar fill below (which carries the column and the dust clouds through it), not with a blur
ARC_OUT = [(1995, 628), (1900, 638), (1830, 688), (1760, 750), (1705, 830), (1676, 910), (1660, 1000), (1655, 1066)]
ARC_IN = [(1830, 1066), (1830, 975), (1842, 910), (1866, 848), (1910, 778), (1998, 688)]
arcs = poly(ARC_OUT + ARC_IN)
arcs = dil(arcs, 4)
# the page's impact splash around the resting mallet head (dark radiating strokes) and the head's own shadow
splash = poly([(1650, 1120), (1700, 1060), (1830, 1080), (1900, 1150), (1900, 1215), (1640, 1220)])

foreman = cv2.morphologyEx(body | far | near | mallet, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
moving = foreman | bup | barm
hole_big = (dil(moving, 6) | splash | arcs) & (1 - legs)          # legs are static: keep them as drawn
hole_big = (hole_big & (1 - dontcare)).astype(np.uint8)
hole_thin = np.zeros((H, W), np.uint8)   # (kept for the record: no thin-stroke fill is needed now)
unknown = (hole_big | dontcare).astype(np.uint8)

work = img.copy()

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
    # ink density of every candidate source patch: a target whose known part is (nearly) ink-free (open dust, sky) may only
    # take ink-free sources, so no stub of scaffolding, column or brickwork is dropped into open dust
    ink_src = cv2.boxFilter((gray < 95).astype(np.float32), -1, (PATCH, PATCH), normalize=True)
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
        order = np.argsort(-(C * (0.5 + 0.5 * np.clip(D / 2, 0, 1))))   # confidence first: an onion peel that still leans toward lines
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
            ink_t = float(((tp.mean(axis=2) < 95) * tm).sum() / tm.sum())
            if ink_t < 0.10:
                quiet = ink_src[sy0 + R:sy1 - R, sx0 + R:sx1 - R][:res.shape[0], :res.shape[1]] < 0.06
                if np.isfinite(np.where(quiet, res, np.inf)).any(): res = np.where(quiet, res, np.inf)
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
                        'all filled by full-size exemplar (15 px patch) inpainting from the same panel, ink-free targets take only ink-free sources; torso interior never uncovered (Telea)',
                 hole_px={'exemplar': int(hole_big.sum()), 'thin_arcs': int(hole_thin.sum()), 'never_uncovered': int(dontcare.sum())}))
json.dump(recs, open(OUT / 'assets.json', 'w'), indent=1)
print('plate written; assets', round(sum(f.stat().st_size for f in OUT.iterdir()) / 1e6, 2), 'MB')
