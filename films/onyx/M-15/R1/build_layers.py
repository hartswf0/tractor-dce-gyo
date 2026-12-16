#!/usr/bin/env python3
"""films/onyx/M-15/R1/build_layers.py — builds the layered dancer puppet and its stage from the chapter's own pages.

Run from the repository root:  python3 films/onyx/M-15/R1/build_layers.py [stage ...]
Stages: masks (SAM 2 proposals -> tmp/masks), layers (assets/*.png, assets/assets.json, assets/manifest.json).

Template frame = page 1 pixel coordinates (2881x1621). Every layer PNG is saved cropped, with its offset (x, y) in that frame
and a scale, so scene.js can place it exactly. Sources:
  p1  media/ch15_.../1.png  the sleeping dancer in costume (title type covers her legs below y~1262)
  p2  media/ch15_.../2.png  the same panel redrawn: the dancer as a white mannequin under a veil printed SOCIETY / PSYCHOLOGY
  p5  media/ch15_.../5.png  the dancer again, same pose, legs clear; registered to p1 by SIFT + RANSAC affine (correspondence)
"""
import sys, os, json, math
import numpy as np, cv2
from pathlib import Path
ROOT = Path(__file__).resolve().parents[4]; SEG = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / 'tools/onyx')); import cut  # noqa: E402  (SAM 2 ONNX wrapper of the kit)
MEDIA = ROOT / 'media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT'; A = SEG / 'assets'; TMP = SEG / 'tmp'; MK = TMP / 'masks'
for d in (A, TMP, MK): d.mkdir(parents=True, exist_ok=True)
W, H = 2881, 1621

def page(n): return cv2.imread(str(MEDIA / f'{n}.png'))

def register_p5():
    """correspondence: SIFT features on the dancer region of p5 and p1, ratio test, RANSAC affine. Returns T, stats."""
    a, c = page(1), page(5); ra = (1080, 560, 2000, 1560); rc = (1000, 560, 2000, 1560)
    A_ = cv2.cvtColor(a[ra[1]:ra[3], ra[0]:ra[2]], cv2.COLOR_BGR2GRAY); C_ = cv2.cvtColor(c[rc[1]:rc[3], rc[0]:rc[2]], cv2.COLOR_BGR2GRAY)
    sift = cv2.SIFT_create(4000); ka, da = sift.detectAndCompute(A_, None); kc, dc = sift.detectAndCompute(C_, None)
    m = cv2.BFMatcher().knnMatch(dc, da, k=2); good = [x for x, y in m if x.distance < 0.75 * y.distance]
    src = np.float32([np.add(kc[g.queryIdx].pt, rc[:2]) for g in good]); dst = np.float32([np.add(ka[g.trainIdx].pt, ra[:2]) for g in good])
    T, inl = cv2.estimateAffine2D(src, dst, ransacReprojThreshold=4); inl = inl[:, 0] == 1
    res = np.linalg.norm(src @ T[:, :2].T + T[:, 2] - dst, axis=1)[inl]
    return T, dict(matches=len(good), inliers=int(inl.sum()), residual_median_px=round(float(np.median(res)), 3), residual_p90_px=round(float(np.percentile(res, 90)), 3))

def register_p2():
    """p2 is a redraw of p1: phase correlation on two background windows (left wing, right wing)."""
    a, b = [cv2.cvtColor(page(n), cv2.COLOR_BGR2GRAY).astype(np.float32) for n in (1, 2)]
    out = []
    for (y0, y1, x0, x1) in [(300, 1500, 1900, 2700), (200, 1400, 100, 900)]:
        (dx, dy), r = cv2.phaseCorrelate(a[y0:y1, x0:x1], b[y0:y1, x0:x1]); out.append(dict(window=[x0, y0, x1, y1], dx=round(dx, 3), dy=round(dy, 3), response=round(r, 3)))
    return out

def sam(img, crop, pos, neg=(), box=None):
    """SAM 2 on a crop of the page (finer masks than a whole-page pass). Coordinates in page pixels."""
    x0, y0, x1, y1 = crop; sub = np.ascontiguousarray(img[y0:y1, x0:x1])
    b = [box[0] - x0, box[1] - y0, box[2] - x0, box[3] - y0] if box else None
    m, iou = cut.sam2(sub, b, [[p[0] - x0, p[1] - y0] for p in pos], [[p[0] - x0, p[1] - y0] for p in neg])
    full = np.zeros(img.shape[:2], np.uint8); full[y0:y1, x0:x1] = m; return full, iou

def keep_largest(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    return m if n <= 1 else (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)

def fill_holes(m):
    h = m.copy(); ff = np.zeros((m.shape[0] + 2, m.shape[1] + 2), np.uint8); cv2.floodFill(h, ff, (0, 0), 1)
    return m | (1 - h)

def preview(rgb, m, name):
    ys, xs = np.where(m > 0); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    bg = np.zeros_like(rgb); bg[:] = (255, 0, 255); al = m[..., None].astype(float)
    out = (rgb * al + bg * (1 - al)).astype(np.uint8)[y0:y1, x0:x1]; s = min(1, 900 / max(out.shape[:2]))
    cv2.imwrite(str(TMP / f'{name}.jpg'), cv2.resize(out, None, fx=s, fy=s), [cv2.IMWRITE_JPEG_QUALITY, 80])

PROMPTS = {}
def masks(only=None):
    T5, st5 = register_p5(); p1, p2, p5 = page(1), page(2), page(5); p5w = cv2.warpAffine(p5, T5, (W, H), flags=cv2.INTER_CUBIC)
    np.save(MK / 'T5.npy', T5); json.dump(dict(p5_to_p1=st5, p2_to_p1=register_p2()), open(MK / 'reg.json', 'w'), indent=1)
    R = {}
    def go(name, img, crop, pos, neg=(), box=None, largest=True):
        if only and name not in only: return
        m, iou = sam(img, crop, pos, neg, box); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        if largest: m = keep_largest(m)
        cv2.imwrite(str(MK / f'{name}.png'), m * 255); R[name] = dict(crop=crop, pos=pos, neg=list(neg), box=box, predicted_iou=round(iou, 3)); preview(img, m, 'pv_' + name)
        print(name, round(iou, 3), int(m.sum()))
    # the dancer, upper half from p1, whole from p5w (legs clear there)
    go('dancer_p1', p1, (1050, 560, 2050, 1300), [(1700, 770), (1650, 970), (1530, 1030), (1300, 1200), (1770, 690), (1500, 1210)], [(1910, 1050), (1870, 900), (1810, 1050), (1920, 1150), (1630, 800)], box=(1110, 600, 1910, 1300))
    go('dancer_p5', p5w, (1000, 560, 2050, 1600), [(1700, 770), (1650, 970), (1530, 1030), (1300, 1200), (1200, 1420), (1150, 1500), (1770, 690), (1500, 1210)], [(1910, 1050), (1870, 900), (1050, 900), (1810, 1050), (1920, 1150), (1630, 800)], box=(1090, 600, 1910, 1560))
    go('headdress', p5w, (1600, 560, 1980, 900), [(1770, 680), (1730, 650), (1840, 720)], [(1720, 790), (1690, 760)], box=(1680, 610, 1900, 840))
    # p2: mannequin + chair (bedrock) and the veil
    go('bedrock', p2, (1050, 600, 2100, 1600), [(1750, 770), (1650, 930), (1900, 1000), (1700, 1380), (1110, 1480), (1350, 1170), (1600, 1150)], [(1430, 810), (1150, 750), (1950, 700)], box=(1080, 680, 2000, 1590))
    go('veil', p2, (1050, 600, 2100, 1600), [(1430, 810), (1490, 870), (1300, 1150), (1350, 1370), (1550, 980)], [(1650, 930), (1750, 770), (1900, 1000), (1720, 1380)], box=(1080, 680, 1700, 1560))
    # the fighters (p2 has no title type over their legs)
    go('anatomist_p2', p2, (450, 300, 1550, 1621), [(1090, 420), (1000, 700), (900, 1000), (700, 1400), (1050, 1350), (1300, 700)], [(1430, 900), (500, 600)], box=(500, 330, 1500, 1500))
    go('hand_p1', p1, (1250, 560, 1650, 900), [(1480, 680), (1510, 700), (1400, 800), (1420, 770), (1400, 735)], [(1550, 800), (1330, 650)], box=(1340, 645, 1535, 830), largest=False)
    go('architect', p2, (1750, 300, 2700, 1621), [(2140, 450), (2200, 800), (2300, 1100), (2350, 1400), (1900, 760), (2450, 830), (2400, 1150), (2450, 1000), (2350, 860), (2470, 900)], [(1740, 780), (2640, 700), (2660, 950)], box=(1800, 320, 2660, 1560))
    go('chair_p1', p1, (1500, 600, 2100, 1300), [(1880, 900), (1910, 1050), (1920, 1150), (1850, 1200), (1810, 1050)], [(1700, 770), (1650, 970), (1740, 980), (1600, 1150)], box=(1600, 700, 2000, 1300))
    if (MK / 'prompts.json').exists(): R = {**json.load(open(MK / 'prompts.json')), **R}
    json.dump(R, open(MK / 'prompts.json', 'w'), indent=1)

if __name__ == '__main__':
    stages = sys.argv[1:] or ['masks', 'layers']
    if 'masks' in stages: masks([x for x in stages if x not in ('masks', 'layers')] or None)
