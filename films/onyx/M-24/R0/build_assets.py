#!/usr/bin/env python3
"""M-24 R0 — derived assets that are not plain cut.py cuts. Run from the repository root:
    python3 films/onyx/M-24/R0/build_assets.py
Every output is a patch of one page, placed back at its own page coordinates (recorded in assets/derived.json):
  plate2_bells.jpg   page 2, x 2380..2800, y 850..1240: bells and CLANG! painted out (cv2.inpaint, Telea) so the cut bells can swing
  plate5_balloons.jpg page 5, x 740..1420, y 50..560: the three Functionalist balloons painted out so they can arrive on their words
  grid5.png          page 5, x 700..1860, y 40..1520, half resolution: the drawn measuring grid as a grey mask (no new drawing),
                     used only to modulate light along lines that are already on the page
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

if __name__ == '__main__':
    recs = [patch(2, ['bell1.png', 'bell2.png', 'bell3.png', 'clang.png'], (2380, 850, 2800, 1240), 'plate2_bells.jpg'),
            patch(5, ['bal_cohesion.png', 'bal_order.png', 'bal_hierarchy.png'], (740, 50, 1420, 560), 'plate5_balloons.jpg'),
            grid5()]
    json.dump(recs, open(A / 'derived.json', 'w'), indent=1); print(json.dumps(recs, indent=1))
