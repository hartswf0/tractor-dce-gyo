#!/usr/bin/env python3
"""films/onyx/M-12/R0/build_assets.py — the matte-layer sculptor's pass for R0.

Cuts every depth plane out of the film's own pages with SAM 2 (the kit's cut.sam2, several prompt runs unioned where one
run drops a part), repairs foreground holes that the page itself does not show (flagged as inventions in assets.json),
and builds the background plate: page 1's panel with every cut layer and every piece of lettering painted out.

  python3 films/onyx/M-12/R0/build_assets.py            # writes assets/*.webp, assets/plate.jpg, assets/assets.json
  python3 films/onyx/M-12/R0/build_assets.py --preview  # also writes tmp/chk_*.jpg on magenta

Coordinates are page pixels (2881x1621). Records keep the page, the prompts and the box of every layer, so scene.js can place a
layer exactly where it sits on the page (layers.json) and the provenance chain page -> cut -> plane stays explicit."""
import sys, os, json, argparse
from pathlib import Path
import numpy as np, cv2
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[3]
sys.path.insert(0, str(REPO / 'tools' / 'onyx')); from cut import sam2  # noqa: E402
PAGES = REPO / 'media' / 'ch12_THE-BISHOP-vs-THE-FOREMAN'
A = HERE / 'assets'; T = HERE / 'tmp'
PANEL = (62, 56, 2819, 1560)            # page 1's drawn panel inside its cream border (page px)
PAD = (60, 260, 640, 640)               # plate margins (top, bottom, left, right) reflected outward, in page px

# name, page, [prompt runs: (box, pos, neg)], options
LAYERS = [
    ('bishop_front', 1, [((432, 514, 1307, 1513), [(900, 1100), (1270, 965)], [(370, 1241), (1200, 1250)])], dict(largest=True, repair='bishop_notch')),
    ('foreman_front', 1, [((1790, 525, 2356, 1539), [(2050, 1100), (2180, 640)], []), ((1785, 700, 1990, 860), [(1812, 785), (1900, 760)], []),
                          ((1790, 525, 2356, 1539), [(2050, 1100), (2180, 640), (2139, 1124), (2299, 1034), (2200, 1080), (2080, 1170)], [])],
     dict(largest=True, holes=2500)),
    ('slab', 1, [((998, 1152, 1883, 1441), [(1400, 1300)], [])], dict(largest=True)),
    ('stub_column', 1, [((387, 669, 580, 1350), [(470, 900), (480, 1150)], [(640, 1100)])], dict(largest=True, holes=4000, repair='extend_down', to_y=1345)),
    ('column', 1, [((58, 300, 420, 1550), [(180, 800), (200, 1350), (330, 1500)], [(500, 700)])], dict(largest=True, holes=8000)),
    ('ibeam', 1, [((1690, 385, 1798, 1045), [(1745, 600), (1745, 900)], [])], dict(largest=True, holes=2000)),
    ('stairs', 1, [((2264, 960, 2830, 1570), [(2600, 1150), (2700, 1400), (2450, 1300)], [(2200, 1450)])], dict(largest=True, holes=6000)),
    ('bishop_profile', 6, [((62, 422, 1019, 1566), [(400, 1100), (600, 750), (900, 850), (480, 600)], [(165, 617), (980, 1450)])], dict(largest=True, holes=6000)),
    ('foreman_profile', 6, [((1950, 550, 2610, 1540), [(2150, 900), (2350, 1300), (2060, 1070), (2550, 1450)], [(2650, 1470), (2680, 700)]),
                            ((1680, 1025, 2160, 1215), [(1745, 1120), (1880, 1095), (2050, 1080)], [])], dict(largest=True, holes=4000)),
]
# lettering on page 1 (title, banner, balloons, sound effects, captions): painted out of the plate, never cut in half
TEXT = [(95, 66, 2790, 262), (745, 262, 2140, 392), (1025, 428, 1395, 663), (2227, 436, 2577, 642), (1160, 1005, 1365, 1118),
        (1556, 980, 1890, 1162), (305, 1194, 628, 1286), (2264, 1194, 2638, 1290), (1045, 1436, 1828, 1543)]
STRUCTURES = [(62, 206), (206, 340), (2346, 2408), (2527, 2631), (2695, 2819)]   # page x of things that stand through the title band
POSTS = [[], [(2320, 2410), (2540, 2577)], [], [], [], [], []]   # per lettering box after the first two: vertical steel to continue
VERTICAL = 2    # the first two (title, banner) lie across sky and vertical structures: filled column-wise, the rest by shifted copies
CAPTIONS = [('card_bishop', (305, 1194, 628, 1286)), ('card_foreman', (2264, 1194, 2638, 1290))]   # page 1's own name boxes, cropped whole

def fill_holes(m, max_area):
    inv = (1 - m).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    H, W = m.shape; out = m.copy()
    for k in range(1, n):
        x, y, w, h, a = st[k]
        if a <= max_area and x > 0 and y > 0 and x + w < W and y + h < H: out[lab == k] = 1
    return out

def repair_bishop_notch(rgba, rec):
    """The page's caption box 'THE BISHOP' covers a block of the trailing cape (cut px x 12..196, y 674..782), which the cut
    leaves as a square notch. Fill it with the cape just above, mirrored down and shaded toward the dark hem below
    (invention: texture)."""
    im = rgba.copy().astype(np.float32); X0, X1, Y0, Y1 = 12, 198, 674, 784
    al = im[..., 3]; hole = np.zeros(al.shape, bool); hole[Y0:Y1, X0:X1] = al[Y0:Y1, X0:X1] < 250
    for y in range(Y0, Y1):
        src = max(0, 2 * Y0 - y - 2); k = (y - Y0) / (Y1 - Y0)
        row = im[src, X0:X1].copy(); row[:, :3] *= (1 - 0.45 * k)                    # shade toward the dark lower cape
        m = hole[y, X0:X1]; srcok = row[:, 3] > 128
        im[y, X0:X1][m & srcok] = np.concatenate([row[:, :3], np.full((X1 - X0, 1), 255.0)], 1)[m & srcok]
    im = im.astype(np.uint8); blur = cv2.GaussianBlur(im, (0, 0), 1.5); ring = cv2.dilate(hole.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    edge = ring & ~cv2.erode(hole.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool); im[edge] = blur[edge]
    rec['repair'] = {'box_in_cut_px': [X0, Y0, X1, Y1], 'what': 'cape block hidden on the page by the caption box: filled with the cape above it mirrored and shaded', 'state': 'invention (texture)'}
    return im

def extend_down(rgba, rec, to_y):
    """The caption box and the Bishop's cape hide the stub column's lower drums on the page. Complete the cylinder by tiling
    an unoccluded full-width drum behind what the page shows, down to its rubble base (invention)."""
    x0, y0, x1, y1 = rec['figure_box']; add = max(0, to_y - y1); H, W = rgba.shape[:2]
    wid = (rgba[..., 3] > 128).sum(1); full = np.where(wid >= 0.9 * wid.max())[0]
    ya, yb = int(full[len(full) // 3]), int(full[len(full) // 3]) + 90                       # one clean band of fluting
    band = rgba[ya:yb]; start = int(full.max()) - 4; n = H + add - start
    tile = np.concatenate([band] * (n // band.shape[0] + 2), 0)[:n]
    out = np.concatenate([rgba, np.zeros((add, W, 4), np.uint8)], 0); seg = out[start:].astype(np.float32); tl = tile.astype(np.float32)
    ao = seg[..., 3:4] / 255; comp = seg.copy(); comp[..., :3] = seg[..., :3] * ao + tl[..., :3] * (1 - ao); comp[..., 3] = np.maximum(seg[..., 3], tl[..., 3])
    fade = np.clip((n - np.arange(n)) / 24.0, 0, 1); comp[..., 3] *= fade[:, None]; out[start:] = comp.astype(np.uint8)
    rec['figure_box'] = [x0, y0, x1, y1 + add]; rec['saved_size'] = [out.shape[1], out.shape[0]]
    rec['repair'] = {'rows_in_cut_px': [start, H + add], 'source_band_rows': [ya, yb], 'what': 'full-width drum band tiled behind the visible column down to its hidden base', 'state': 'invention'}
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--preview', action='store_true'); ap.add_argument('--only'); a = ap.parse_args()
    A.mkdir(exist_ok=True); T.mkdir(exist_ok=True); recs = []; masks1 = []
    for name, pg, runs, o in LAYERS:
        if a.only and name not in a.only.split(','): continue
        page = PAGES / f'{pg}.png'; img = cv2.imread(str(page)); H, W = img.shape[:2]; m = np.zeros((H, W), np.uint8); ious = []
        for box, pos, neg in runs:
            mk, iou = sam2(img, list(box), [list(p) for p in pos], [list(p) for p in neg]); ious.append(round(iou, 3))
            bm = np.zeros_like(mk); pad = int(0.04 * max(box[2] - box[0], box[3] - box[1]))
            bm[max(0, box[1] - pad):box[3] + pad, max(0, box[0] - pad):box[2] + pad] = 1; m |= (mk & bm)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        if o.get('largest'):
            n, lab, st, _ = cv2.connectedComponentsWithStats(m)
            if n > 1: m = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
        if o.get('holes'): m = fill_holes(m, o['holes'])
        if pg == 1: masks1.append(m)
        ys, xs = np.where(m > 0); x0, x1, y0, y1 = max(0, xs.min() - 6), min(W, xs.max() + 7), max(0, ys.min() - 6), min(H, ys.max() + 7)
        al = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.6)
        al = np.minimum(al, cv2.GaussianBlur((cv2.erode(m, np.ones((3, 3), np.uint8)) * 255).astype(np.uint8), (0, 0), 1.6))
        rgba = np.dstack([img, al])[y0:y1, x0:x1]
        rec = dict(file=f'{name}.webp', source=f'media/ch12_THE-BISHOP-vs-THE-FOREMAN/{pg}.png', page=pg, method='sam2 (hiera small, onnx), runs unioned' if len(runs) > 1 else 'sam2 (hiera small, onnx)',
                   runs=[dict(box=list(b), pos=[list(p) for p in ps], neg=[list(p) for p in ns]) for b, ps, ns in runs], predicted_iou=ious,
                   page_size=[W, H], figure_box=[int(x0), int(y0), int(x1), int(y1)], saved_size=[rgba.shape[1], rgba.shape[0]], scale=1.0,
                   holes_filled_below_px=o.get('holes'), rights='project-owned page art')
        if o.get('repair') == 'bishop_notch': rgba = repair_bishop_notch(rgba, rec)
        if o.get('repair') == 'extend_down': rgba = extend_down(rgba, rec, o['to_y'])
        cv2.imwrite(str(A / rec['file']), rgba, [cv2.IMWRITE_WEBP_QUALITY, 92]); recs.append(rec)
        if a.preview:
            bg = np.zeros_like(rgba[..., :3]); bg[:] = (255, 0, 255); al3 = rgba[..., 3:4] / 255.0
            cv2.imwrite(str(T / f'chk_{name}.jpg'), (rgba[..., :3] * al3 + bg * (1 - al3)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 85])
        print(name, rec['figure_box'], ious, (A / rec['file']).stat().st_size // 1024, 'KB')
    if a.only: return merge(recs)
    p1 = cv2.imread(str(PAGES / '1.png'))
    for name, (x0, y0, x1, y1) in CAPTIONS:
        crop = p1[y0:y1, x0:x1]; cv2.imwrite(str(A / f'{name}.webp'), crop, [cv2.IMWRITE_WEBP_QUALITY, 92])
        recs.append(dict(file=f'{name}.webp', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png', page=1, method='rectangular crop of the caption box, whole',
                         figure_box=[x0, y0, x1, y1], page_size=[2881, 1621], scale=1.0, rights='project-owned page art'))
    # plate: page 1 panel, every page-1 layer and all lettering painted out (all painted regions are inventions)
    X0, Y0, X1, Y1 = PANEL; hole = np.zeros(p1.shape[:2], np.uint8)
    for m in masks1: hole |= m
    figs = cv2.dilate(hole, np.ones((17, 17), np.uint8))[Y0:Y1, X0:X1].astype(bool)
    hole = cv2.dilate(hole, np.ones((17, 17), np.uint8))
    for x0, y0, x1, y1 in TEXT: hole[y0 - 6:y1 + 6, x0 - 6:x1 + 6] = 1
    img = p1[Y0:Y1, X0:X1].astype(np.float32); hl = hole[Y0:Y1, X0:X1].astype(bool); Hp, Wp = hl.shape; out = img.copy()
    vert = np.zeros_like(hl)
    for x0, y0, x1, y1 in TEXT[:VERTICAL]: vert[max(0, y0 - 6 - Y0):y1 + 6 - Y0, max(0, x0 - 6 - X0):x1 + 6 - X0] = True
    vert &= hl
    tmask = hl.copy(); tmask[:8] = True; tmask[-8:] = True; tmask[:, :8] = True; tmask[:, -8:] = True     # the panel's ink frame is not a source
    tel = cv2.inpaint(cv2.resize(p1[Y0:Y1, X0:X1], None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA),
                      cv2.dilate(cv2.resize(tmask.astype(np.uint8), (Wp // 4, Hp // 4), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8)), 12, cv2.INPAINT_TELEA)
    tel = cv2.GaussianBlur(cv2.resize(tel, (Wp, Hp), interpolation=cv2.INTER_CUBIC).astype(np.float32), (0, 0), 6)
    out[vert] = tel[vert]
    for xa, xb in STRUCTURES:                              # vertical structures crossing the lettering: continued straight up
        for x in range(xa - X0, xb - X0):
            col = vert[:, x]
            if not col.any(): continue
            ys = np.where(col)[0]; b0 = ys.max() + 1; out[ys, x] = img[min(Hp - 1, b0 + 2), x]
    rest = hl & ~vert; d = cv2.distanceTransform(rest.astype(np.uint8), cv2.DIST_L2, 5); R = 70.0
    for y in range(Hp):                                    # edges: the drawing either side, mirrored in (so a parallax slip shows continuation)
        row = rest[y]
        if not row.any(): continue
        xs = np.where(row)[0]; runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
        for r in runs:
            a0, b0 = r[0], r[-1] + 1; x = np.arange(a0, b0)
            xl, xr = 2 * a0 - 1 - x, 2 * b0 - x; okl = (xl >= 0) & ~tmask[y, np.clip(xl, 0, Wp - 1)] & (x - a0 < R); okr = (xr < Wp) & ~tmask[y, np.clip(xr, 0, Wp - 1)] & (b0 - x <= R)
            wl = np.clip(1 - (x - a0) / R, 0, 1) * okl; wr = np.clip(1 - (b0 - x) / R, 0, 1) * okr; ws = wl + wr
            src = (img[y, np.clip(xl, 0, Wp - 1)] * wl[:, None] + img[y, np.clip(xr, 0, Wp - 1)] * wr[:, None]) / np.maximum(ws, 1e-6)[:, None]
            k = np.clip(ws, 0, 1)[:, None] * np.clip(1 - d[y, a0:b0] / R, 0, 1)[:, None] ** .5
            out[y, a0:b0] = src * k + tel[y, a0:b0] * (1 - k)
    for (x0, y0, x1, y1), posts in zip(TEXT[VERTICAL:VERTICAL + 2], POSTS):   # the two balloons over sky and beams: each row bridged from its left edge to its right edge
        x0, x1, y0, y1 = max(1, x0 - 6 - X0), min(Wp - 2, x1 + 6 - X0), max(0, y0 - 6 - Y0), min(Hp, y1 + 6 - Y0)
        for y in range(y0, y1):
            L = out[y, max(0, x0 - 5):x0].mean(0); R = out[y, x1:x1 + 5].mean(0); u = ((np.arange(x0, x1) - x0 + .5) / (x1 - x0))[:, None]
            m = ~figs[y, x0:x1]; out[y, x0:x1][m] = (L * (1 - u) + R * u)[m]
        for xa, xb in posts:                                # standing steel crosses the balloon: continued straight up from below it
            for x in range(xa - X0, xb - X0): out[y0:y1, x] = img[min(Hp - 1, y1 + 3), x]
    soft = cv2.GaussianBlur(hl.astype(np.float32), (0, 0), 2.5)[..., None]
    sm = cv2.GaussianBlur(out, (0, 0), 1.2); out = np.where(hl[..., None], sm, out); out = img * (1 - soft) + out * soft
    rng = np.random.default_rng(12); grain = cv2.GaussianBlur(rng.normal(0, 6, (Hp, Wp)).astype(np.float32), (0, 0), 1.0)[..., None]
    out = np.clip(out + grain * soft, 0, 255).astype(np.uint8)
    # margins: the panel's ink frame trimmed off, then the drawing reflected outward so a moving camera never sees past the page (invention)
    I = 8; core = out[I:-I, I:-I]; hm = (hl[I:-I, I:-I] * 255).astype(np.uint8); T_, B_, L_, R_ = PAD
    padded = cv2.copyMakeBorder(core, T_, B_, L_, R_, cv2.BORDER_REFLECT); pm = cv2.copyMakeBorder(hm, T_, B_, L_, R_, cv2.BORDER_CONSTANT, value=255)
    fadeb = np.clip((np.arange(padded.shape[0]) - (T_ + core.shape[0])) / 160.0, 0, 1)[:, None, None]       # reflected ground below the panel fades to plain sand
    padded = (padded * (1 - fadeb * .5) + np.array([120, 170, 205]) * fadeb * .5).astype(np.uint8)
    cv2.imwrite(str(A / 'plate.jpg'), padded, [cv2.IMWRITE_JPEG_QUALITY, 85])
    cv2.imwrite(str(A / 'plate_invented_mask.png'), cv2.resize(pm, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA))
    plate_origin = [X0 + I - L_, Y0 + I - T_]
    hole = hole.astype(np.uint8)
    recs.append(dict(file='plate.jpg', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/1.png', page=1, method='panel crop (ink frame trimmed, margins reflected outward and the lower margin faded to sand: inventions); page-1 layers (dilated 8 px) and lettering painted out: smooth Telea fill at 1/4 scale (panel frame excluded) everywhere; standing structures continued straight up through the title band; within 70 px of every other edge the drawing beside it mirrored in and faded toward the smooth fill (Telea at 1/4 scale where neither side exists), grain',
                     figure_box=list(PANEL), plate_origin_page_px=plate_origin, pad_tblr=list(PAD), page_size=[2881, 1621], scale=1.0, invented_region='plate_invented_mask.png (quarter scale, white = invented)',
                     invented_fraction=round(float(hole[Y0:Y1, X0:X1].mean()), 4), rights='project-owned page art; painted-out regions are inventions'))
    merge(recs)

def merge(recs):
    j = A / 'assets.json'; L = json.load(open(j)) if j.exists() else []
    names = {r['file'] for r in recs}; L = [r for r in L if r.get('file') not in names and not r.get('file', '').endswith('.png') or r.get('file') == 'plate_invented_mask.png'] + recs
    json.dump(L, open(j, 'w'), indent=1); print('assets.json:', len(L), 'records')

if __name__ == '__main__': main()
