#!/usr/bin/env python3
"""M-24 R0 — derived assets that are not plain cut.py cuts. Run from the repository root:
    python3 films/onyx/M-24/R0/build_assets.py
Every output is a patch of one page, placed back at its own page coordinates (recorded in assets/derived.json):
  plate2_bells.jpg   page 2, x 2380..2800, y 850..1240: bells and CLANG! painted out (cv2.inpaint, Telea) so the cut bells can swing
  (a plate5_balloons.jpg painting out the three balloons on page 5 was built and rejected: the inpainted sky read as a grey smear)
  (grid5.png, a light mask of page 5's drawn grid, was used by the first cut of the round and dropped in the repair, when
   page 5 stopped being the round's spine; the function is kept below for the record but no longer run)
  balc_cohesion.png, balc_order.png, balc_hierarchy.png   (repair) the three SAM 2 balloon cuts from page 5 with their edges
                     closed: on the page each balloon's lower edge is overlapped by the next, so the cut's lower rim was ragged.
                     The rim is closed by the convex hull of the solid part (above the tail, for HIERARCHY), filled with the
                     balloon's own paper colour and re-inked with a 4 px outline in the page's ink. The lettering is untouched.
"""
import json, cv2, numpy as np
from pathlib import Path
SEG = Path('films/onyx/M-24/R0'); A = SEG / 'assets'; PAGES = Path('media/ch24_THE-FUNCTIONALIST-vs-THE-SYMBOLIST')
cuts = {r['file']: r for r in json.load(open(A / 'assets.json'))}

def union_mask(page_shape, names):
    m = np.zeros(page_shape[:2], np.uint8)
    for n in names:
        r = cuts[n]; x0, y0, x1, y1 = r['figure_box']; a = cv2.imread(str(A / n), cv2.IMREAD_UNCHANGED)[:, :, 3]
        a = cv2.resize(a, (x1 - x0, y1 - y0)); m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], (a > 10).astype(np.uint8) * 255)
    return m

def patch(page_no, names, box, out, grow=7, radius=9):
    img = cv2.imread(str(PAGES / f'{page_no}.png')); m = union_mask(img.shape, names)
    m = cv2.dilate(m, np.ones((grow * 2 + 1, grow * 2 + 1), np.uint8))
    x0, y0, x1, y1 = box; sub, sm = img[y0:y1, x0:x1].copy(), m[y0:y1, x0:x1]
    # inpaint at half size (smoother fill over a large hole), then put back only inside the hole
    h = cv2.inpaint(cv2.resize(sub, None, fx=.5, fy=.5), cv2.resize(sm, None, fx=.5, fy=.5), radius, cv2.INPAINT_TELEA)
    h = cv2.resize(h, (x1 - x0, y1 - y0)); h = cv2.GaussianBlur(h, (0, 0), 2.0)
    # keep the print grain: add back the page's own high-frequency texture sampled from outside the hole
    rng = np.random.default_rng(24); grain = rng.normal(0, 5, h.shape).astype(np.float32)
    fill = np.clip(h.astype(np.float32) + grain, 0, 255).astype(np.uint8)
    w = cv2.GaussianBlur(sm.astype(np.float32) / 255, (0, 0), 2.0)[..., None]
    res = (sub * (1 - w) + fill * w).astype(np.uint8); cv2.imwrite(str(A / out), res, [cv2.IMWRITE_JPEG_QUALITY, 90])
    return {'file': out, 'source': str(PAGES / f'{page_no}.png'), 'page_box': list(box), 'painted_out': names,
            'method': 'cv2.inpaint TELEA at half size, radius %d, hole grown %d px, gaussian grain sigma 5' % (radius, grow)}

def grid5(box=(700, 40, 1860, 1520)):
    img = cv2.imread(str(PAGES / '5.png')); x0, y0, x1, y1 = box; sub = img[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_BGR2HSV); v = hsv[..., 2].astype(np.float32); s = hsv[..., 1].astype(np.float32)
    b, g, r = [sub[..., i].astype(np.float32) for i in range(3)]
    line = ((v > 185) & (s < 110) & (b >= r)).astype(np.float32)          # the near-white, blue-leaning grid strokes
    m = np.zeros(line.shape, np.float32); m[:] = line
    # keep balloons, his face and coat, the clipboard, the stopwatch hand and the other side's balloons out of the mask
    for bx0, by0, bx1, by1 in [(760, 60, 1420, 540), (700, 40, 860, 800), (700, 820, 965, 1520), (1020, 860, 1230, 1090), (1470, 40, 1860, 600)]:
        m[max(0, by0 - y0):by1 - y0, max(0, bx0 - x0):bx1 - x0] = 0
    m = cv2.GaussianBlur(m, (0, 0), 1.2); m = cv2.resize(m, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    rgba = np.zeros(m.shape + (4,), np.uint8); rgba[..., :3] = (255, 244, 205); rgba[..., 3] = np.clip(m * 255 * 1.4, 0, 255).astype(np.uint8)
    cv2.imwrite(str(A / 'grid5.png'), rgba)
    return {'file': 'grid5.png', 'source': str(PAGES / '5.png'), 'page_box': list(box), 'scale': .5,
            'method': 'HSV threshold V>185, S<110, B>=R (the drawn grid strokes), balloons and stopwatch masked out, blur 1.2, half size'}

def close_balloon(name, out, tail_from=None):
    a = cv2.imread(str(A / name), cv2.IMREAD_UNCHANGED); al = a[:, :, 3]; h, w = al.shape
    solid = (al > 110).astype(np.uint8); solid = cv2.morphologyEx(solid, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    part = solid.copy()
    if tail_from is not None: part[int(h * tail_from):] = 0          # hull only the body, so the tail keeps its shape
    cs, _ = cv2.findContours(part, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); pts = np.vstack(cs)
    m = solid.copy(); cv2.fillPoly(m, [cv2.convexHull(pts)], 1)
    rgb = a[:, :, :3].copy(); paper = np.median(rgb[(al == 255) & (rgb.mean(2) > 200)], axis=0).astype(np.uint8)
    fill = (m == 1) & (al < 230); rgb[fill] = paper
    ink = np.median(rgb[(al == 255) & (rgb.mean(2) < 60)], axis=0).astype(np.uint8)
    cs2, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    edge = np.zeros_like(m); cv2.drawContours(edge, cs2, -1, 1, 4); rgb[edge == 1] = ink
    alpha = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8); alpha = np.clip(alpha * 255 * 1.6, 0, 255).astype(np.uint8)
    cv2.imwrite(str(A / out), np.dstack([rgb, alpha]))
    return {'file': out, 'source': str(A / name), 'page_box': cuts[name]['figure_box'],
            'method': 'alpha>110, open 5px, convex hull of the body%s, rim filled with the balloon paper colour %s, 4 px ink outline %s'
                      % ('' if tail_from is None else ' above %.0f%% of its height' % (tail_from * 100), paper.tolist(), ink.tolist())}

if __name__ == '__main__':
    recs = [patch(2, ['bell1.png', 'bell2.png', 'bell3.png', 'clang.png'], (2380, 850, 2800, 1240), 'plate2_bells.jpg'),
            close_balloon('bal_cohesion.png', 'balc_cohesion.png'), close_balloon('bal_order.png', 'balc_order.png'),
            close_balloon('bal_hierarchy.png', 'balc_hierarchy.png', tail_from=.72)]
    json.dump(recs, open(A / 'derived.json', 'w'), indent=1); print(json.dumps(recs, indent=1))
