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
def pushpull(img, valid, levels=9):
    """smooth hole fill: mask-weighted image pyramid, holes take the coarser level (no smearing streaks)."""
    im = img.astype(np.float32) * valid[..., None]; wv = valid.astype(np.float32); stack = []
    for _ in range(levels):
        stack.append((im, wv)); im = cv2.pyrDown(im); wv = cv2.pyrDown(wv)
    fill = im / np.maximum(wv, 1e-4)[..., None]
    for im_, w_ in reversed(stack):
        up = cv2.resize(fill, (im_.shape[1], im_.shape[0]), interpolation=cv2.INTER_LINEAR); a = np.clip(w_ * 1.0, 0, 1)[..., None]
        fill = (im_ / np.maximum(w_, 1e-4)[..., None]) * a + up * (1 - a)
    return fill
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
    go('anatomist_p2', p2, (450, 300, 1550, 1621), [(1090, 420), (1000, 700), (870, 1000), (700, 1400), (1050, 1350), (1300, 700), (760, 820)], [(1430, 900), (500, 600), (915, 1050), (640, 980)], box=(500, 330, 1500, 1500))
    go('hand_p1', p1, (1250, 560, 1650, 900), [(1480, 680), (1510, 700), (1400, 800), (1420, 770), (1400, 735)], [(1550, 800), (1330, 650)], box=(1340, 645, 1535, 830), largest=False)
    go('architect', p2, (1750, 300, 2700, 1621), [(2140, 450), (2200, 800), (2300, 1100), (2350, 1400), (1900, 760), (2450, 830), (2400, 1150), (2450, 1000), (2350, 860), (2470, 900)], [(1740, 780), (2640, 700), (2660, 950)], box=(1800, 320, 2660, 1560))
    go('chair_p1', p1, (1500, 600, 2100, 1300), [(1880, 900), (1910, 1050), (1920, 1150), (1850, 1200), (1810, 1050)], [(1700, 770), (1650, 970), (1740, 980), (1600, 1150)], box=(1600, 700, 2000, 1300))
    if (MK / 'prompts.json').exists(): R = {**json.load(open(MK / 'prompts.json')), **R}
    json.dump(R, open(MK / 'prompts.json', 'w'), indent=1)


# HUMAN OVERRIDE PATH: the bedrock body under the veil was never drawn on any page. The model output (threshold of the
# veil's lightness) is kept as L0_biological_model.png; these hand-authored outlines (page-1 pixels)
# replace it in L0_biological.png. Edit them here and rerun `build_layers.py layers`.
BEDROCK_CORRECTION = dict(   # page-1 pixel coordinates
    torso=[(1600, 855), (1700, 835), (1730, 900), (1700, 1020), (1660, 1100), (1600, 1160), (1540, 1140), (1530, 1070), (1545, 980), (1570, 900)],
    leg_a=[(1560, 1070), (1420, 1080), (1300, 1100), (1200, 1120), (1150, 1160), (1120, 1250), (1090, 1350), (1060, 1440), (1070, 1480), (1130, 1470), (1150, 1380), (1180, 1280), (1220, 1200), (1330, 1180), (1450, 1160), (1560, 1150)],
    leg_b=[(1580, 1140), (1450, 1190), (1330, 1220), (1250, 1240), (1210, 1320), (1180, 1420), (1160, 1500), (1210, 1505), (1240, 1420), (1280, 1320), (1320, 1280), (1440, 1250), (1580, 1200)])
def chaikin(pts, n=3):
    p = np.float32(pts)
    for _ in range(n): q = np.roll(p, -1, 0); p = np.stack([0.75 * p + 0.25 * q, 0.25 * p + 0.75 * q], 1).reshape(-1, 2)
    return p
SC = 0.8   # layers are saved at 0.8 of page resolution; the plate at 0.5
def m(name): return (cv2.imread(str(MK / f'{name}.png'), 0) > 127).astype(np.uint8)
def poly(pts, shape=(H, W)):
    z = np.zeros(shape, np.uint8); cv2.fillPoly(z, [np.int32(pts)], 1); return z
def halfplane(a, b):
    """1 on the left of the directed line a->b (image coords)."""
    yy, xx = np.mgrid[0:H, 0:W]; return (((b[0] - a[0]) * (yy - a[1]) - (b[1] - a[1]) * (xx - a[0])) < 0).astype(np.uint8)
def alpha_of(mask, feather=1.6):
    a = cv2.GaussianBlur((mask * 255).astype(np.uint8), (0, 0), feather)
    return np.minimum(a, cv2.GaussianBlur((cv2.erode(mask, np.ones((3, 3), np.uint8)) * 255).astype(np.uint8), (0, 0), feather))
REC = []
def save_layer(name, rgb, mask, src, note, conf=None, alpha=None, extra=None):
    al = alpha_of(mask) if alpha is None else alpha
    ys, xs = np.where(al > 8); x0, x1, y0, y1 = max(0, xs.min() - 4), min(W, xs.max() + 5), max(0, ys.min() - 4), min(H, ys.max() + 5)
    rgba = np.dstack([rgb, al])[y0:y1, x0:x1]; rgba = cv2.resize(rgba, None, fx=SC, fy=SC, interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(A / f'{name}.png'), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    r = dict(file=f'{name}.png', source=src, method='sam2 (hiera small, onnx) + rules in build_layers.py', note=note, page_size=[W, H],
             figure_box=[int(x0), int(y0), int(x1), int(y1)], saved_size=[rgba.shape[1], rgba.shape[0]], scale=SC, coverage=round(float(mask.sum()) / (W * H), 4))
    if conf is not None:
        c = cv2.resize((conf[y0:y1, x0:x1] * 255).astype(np.uint8), None, fx=SC / 2, fy=SC / 2, interpolation=cv2.INTER_AREA)
        cv2.imwrite(str(A / f'{name}_conf.png'), c, [cv2.IMWRITE_PNG_COMPRESSION, 9]); r['conf'] = f'{name}_conf.png'
        inside = mask[y0:y1, x0:x1] > 0; r['inferred_fraction'] = round(float((conf[y0:y1, x0:x1][inside] < 0.5).mean()), 3)
    if extra: r.update(extra)
    REC.append(r); print(name, r['figure_box'], r['saved_size'], r.get('inferred_fraction'))
    bg = np.zeros_like(rgba[..., :3]); bg[:] = (255, 0, 255); a_ = rgba[..., 3:4] / 255.0
    cv2.imwrite(str(TMP / f'lv_{name}.jpg'), (rgba[..., :3] * a_ + bg * (1 - a_)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 80])

def layers():
    p1, p2, p5 = page(1), page(2), page(5); T5 = np.load(MK / 'T5.npy'); p5w = cv2.warpAffine(p5, T5, (W, H), flags=cv2.INTER_CUBIC)
    P = json.load(open(MK / 'prompts.json')); reg = json.load(open(MK / 'reg.json'))
    S1, S2, S5 = 'media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT/1.png', 'media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT/2.png', 'media/ch15_THE-ANATOMIST-vs-THE-ARCHITECT/5.png'
    yy = np.mgrid[0:H, 0:W][0]; SEAM = 1262
    chair = cv2.dilate(m('chair_p1'), np.ones((5, 5), np.uint8)); head = m('headdress')
    closeup = poly([(1405, 1621), (1405, 1340), (1520, 1320), (1620, 1295), (1800, 1262), (2100, 1240), (2100, 1621)])
    # ---------- L3 CULTURAL: the dancer as drawn. p1 above the title, p5 (registered) below it ----------
    up = m('dancer_p1') & (yy < SEAM + 24); lo = m('dancer_p5') & (yy >= SEAM - 24) & (1 - closeup)
    w = np.clip((yy - (SEAM - 24)) / 48.0, 0, 1)[..., None]
    rgb = (p1 * (1 - w) + p5w * w).astype(np.uint8); body = (up | lo) & (1 - chair)
    # the patch nobody drew (title over it in p1, a close-up over it in p5): inferred by inpainting, flagged
    foot2 = cv2.dilate(m('bedrock') & (1 - chair), np.ones((9, 9), np.uint8))
    patch = closeup & foot2 & (yy < 1500) & poly([(1405, 1262), (1760, 1262), (1700, 1500), (1405, 1500)])
    # fill it from p1 between the title letters: letters (cream fill, navy outline) are inpainted from their neighbours
    labp1 = cv2.cvtColor(p1, cv2.COLOR_BGR2LAB).astype(np.int32); Lp, ap, bp = labp1[..., 0], labp1[..., 1] - 128, labp1[..., 2] - 128
    band = (yy > 1255) & (yy < 1480)
    cream = (Lp > 175) & (np.abs(ap) < 14) & (bp > 4) & (bp < 40); navy = (Lp < 95) & (bp < 2)
    letters = (band & (cream | navy)).astype(np.uint8); letters = cv2.morphologyEx(letters, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); letters = cv2.dilate(letters, np.ones((7, 7), np.uint8))
    # the drape and sash hang vertically: the patch is the band above the seam mirrored down, darkening toward the floor (flagged)
    mir = p5w.copy(); ys_ = np.arange(SEAM, H); src_rows = np.clip(2 * SEAM - ys_, 0, H - 1); mir[SEAM:] = p5w[src_rows]
    dark = np.clip(1 - (yy - SEAM) / 420.0, 0.45, 1)[..., None]; mir = (mir * dark).astype(np.uint8)
    rgb_f = np.where(patch[..., None] > 0, mir, rgb); body = body | patch; body = fill_holes(keep_largest(body))
    letters = patch
    # under the headdress: the skull was never drawn; a hair cap is inferred inside an ellipse, the rest leaves with the crown
    skull = np.zeros((H, W), np.uint8); cv2.ellipse(skull, (1765, 750), (62, 44), 20, 0, 360, 1, -1)
    cap = head & skull; hair = rgb_f.copy(); hair[cap > 0] = (30, 26, 34)
    hair = np.where(cap[..., None] > 0, cv2.GaussianBlur(hair, (0, 0), 1.2), rgb_f)
    cult = (body & (1 - head)) | cap; cult = keep_largest(cult & (1 - poly([(1740, 1120), (1900, 1120), (1900, 1400), (1740, 1400)])))
    conf = np.ones((H, W), np.float32); conf[patch > 0] = 0.2; conf[cap > 0] = 0.25
    save_layer('L3_cultural', hair, cult, [S1, S5], 'dancer: p1 above y=%d, p5 (SIFT affine, %s) below; chair removed; patch under title/close-up inpainted (conf 0.2); hair cap under headdress inferred (conf 0.25)' % (SEAM, reg['p5_to_p1']), conf=conf,
               extra=dict(prompts=dict(p1=P['dancer_p1'], p5=P['dancer_p5'], chair=P['chair_p1'])))
    save_layer('L3h_headdress', p5w, head, [S5], 'headdress from p5 (clean: no Architect finger over it), registered to p1', extra=dict(prompts=P['headdress'], predicted_iou=P['headdress']['predicted_iou']))
    # ---------- veils from p2: SOCIAL above the lap line, PSYCHOLOGICAL below ----------
    veil = m('veil') & (1 - poly([(1060, 1440), (1190, 1440), (1190, 1580), (1060, 1580)]))
    upper = halfplane((1300, 1020), (1670, 1170)); upper = 1 - upper if upper[700, 1450] == 0 else upper
    soc = veil & upper; psy = veil & (1 - upper)
    save_layer('L2_social', p2, keep_largest(soc), [S2], 'the veil printed SOCIETY, upper part (above the lap line (1300,1020)-(1670,1170)); includes the corner the Anatomist holds', extra=dict(prompts=P['veil']))
    save_layer('L1_psychological', p2, keep_largest(psy), [S2], 'the veil printed PSYCHOLOGY, lower part (legs)', extra=dict(prompts=P['veil']))
    np.save(MK / 'veilsplit.npy', np.stack([soc, psy]))
    # ---------- L0 BIOLOGICAL bedrock: p2 mannequin + chair; under the veil it was never drawn -> inferred ----------
    bed = m('bedrock') | (veil & (1 - (soc & poly([(1300, 640), (1640, 640), (1560, 900), (1300, 900)]))))   # the hanging corner is not body
    bed = fill_holes(keep_largest(cv2.morphologyEx(bed & (1 - poly([(1300, 640), (1600, 640), (1560, 880), (1300, 880)])), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))))
    img = p2.copy(); lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB); L = lab[..., 0].astype(np.float32)
    words = np.zeros((H, W), np.uint8)
    for c, ax, ang in [((1483, 870), (95, 22), 72), ((1365, 1385), (125, 24), -62)]: cv2.ellipse(words, c, ax, ang, 0, 360, 1, -1)
    words &= (L < 120).astype(np.uint8); words = cv2.dilate(words, np.ones((5, 5), np.uint8))
    img = cv2.inpaint(img, words * 255, 6, cv2.INPAINT_TELEA)
    Ls = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32), (0, 0), 5)
    under = veil & bed
    white = ((Ls > 166) & (under > 0)).astype(np.float32); white = (cv2.GaussianBlur(white, (0, 0), 9) > 0.5).astype(np.uint8)
    white = fill_holes(white) & under; n, lab_, st, _ = cv2.connectedComponentsWithStats(white)
    white = np.isin(lab_, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 4000]).astype(np.uint8)
    base = np.array([214, 228, 236], np.float32)   # BGR of the unveiled mannequin chest
    shade = np.clip(0.95 + (cv2.GaussianBlur(Ls, (0, 0), 14) - 200) / 1400, 0.9, 1.0)[..., None]
    skin = np.clip(base * shade, 0, 255).astype(np.uint8)
    rest = (under & (1 - white)).astype(np.uint8)   # veil over chair or floor: the chair under it is inferred by inpainting from the chair around it
    q = 0.25; sm = cv2.resize(img, None, fx=q, fy=q, interpolation=cv2.INTER_AREA); rm = cv2.resize(cv2.dilate(rest | white, np.ones((9, 9), np.uint8)), (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST)
    fillc = cv2.resize(cv2.inpaint(sm, rm * 255, 6, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
    out = img.copy(); out[rest > 0] = fillc[rest > 0]; out[white > 0] = skin[white > 0]
    cs, _ = cv2.findContours(white, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cs = [cv2.approxPolyDP(c, 2.0, True) for c in cs]; cv2.polylines(out, cs, True, (24, 22, 26), 4, cv2.LINE_AA)
    model = np.where(cv2.erode(bed, np.ones((3, 3), np.uint8))[..., None] > 0, out, img)
    # corrected: under the veil, the chair is inpainted everywhere, then the hand-authored body is painted in
    out = img.copy(); out[under > 0] = (fillc[under > 0] * 0.78).astype(np.uint8)   # the chair under the lap: inferred, kept in shadow
    lim = cv2.dilate(under, np.ones((7, 7), np.uint8)); paint = out.copy()
    for k in ('leg_b', 'leg_a', 'torso'):
        pts = chaikin(BEDROCK_CORRECTION[k]); mk = poly(pts)
        paint[mk > 0] = skin[mk > 0]; cv2.polylines(paint, [np.int32(pts)], True, (24, 22, 26), 4, cv2.LINE_AA)
    out = np.where(lim[..., None] > 0, paint, out)
    keep = poly([(1400, 1160), (1470, 1150), (1565, 1190), (1570, 1510), (1420, 1510), (1400, 1400)])
    for k in BEDROCK_CORRECTION: keep |= cv2.dilate(poly(chaikin(BEDROCK_CORRECTION[k])), np.ones((5, 5), np.uint8))
    bed = keep_largest((bed & (1 - under)) | (bed & under & keep)); under = under & bed
    out = np.where(cv2.erode(bed, np.ones((3, 3), np.uint8))[..., None] > 0, out, img)
    save_layer('L0_biological_model', model, bed, [S2], 'MODEL OUTPUT kept for comparison: body under the veil guessed from the veil lightness (threshold 166, blur 9)')
    conf = np.ones((H, W), np.float32); conf[under > 0] = 0.3
    save_layer('L0_biological', out, bed, [S2], 'p2 mannequin and chair; inside the veil footprint the body was never drawn: printed words inpainted, light areas repainted as bare mannequin with an inferred outline, the rest darkened (conf 0.3)', conf=conf,
               extra=dict(prompts=P['bedrock']))
    # ---------- visibility: the 'worn' state of each lower layer is clipped to the costume silhouette (what p1 shows) ----------
    cs_ = cv2.erode(cult | cap, np.ones((5, 5), np.uint8))
    worn0 = bed & (cs_ | cv2.dilate(m('chair_p1'), np.ones((9, 9), np.uint8)) | (closeup & (yy > 1262)))
    save_layer('L0_biological_worn', out, worn0, [S2], 'bedrock as visible while the costume is on: clipped to costume silhouette + chair of p1')
    save_layer('L1_psychological_worn', p2, keep_largest(psy) & cs_, [S2], 'psychological veil clipped to the costume silhouette')
    save_layer('L2_social_worn', p2, keep_largest(soc) & cs_, [S2], 'social veil clipped to the costume silhouette (the corner held up in p2 is folded away)')
    cont = {}
    for nm, mk in [('L3_cultural', cult), ('L2_social', keep_largest(soc)), ('L1_psychological', keep_largest(psy)), ('L0_biological', bed), ('L3h_headdress', head)]:
        c, _ = cv2.findContours(mk, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea); c = cv2.approxPolyDP(c, 3.0, True)[:, 0]
        cont[nm] = c.tolist()
    json.dump(cont, open(A / 'contours.json', 'w'))
    # ---------- fighters ----------
    armpoly = poly([(1085, 545), (1200, 520), (1580, 600), (1580, 880), (1280, 830), (1120, 725), (1095, 690)])
    an = m('anatomist_p2'); an = cv2.morphologyEx(cv2.morphologyEx(an, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); an = fill_holes(keep_largest(an))
    arm2 = an & armpoly; bodyA = an & (1 - (armpoly & (yy > 0) & poly([(1150, 500), (1600, 500), (1600, 900), (1150, 900)])))
    save_layer('anatomist_body', p2, bodyA, [S2], 'the Anatomist from p2 (no title type over his legs), forearm removed at x>1150')
    save_layer('anatomist_arm_grasp', p2, arm2, [S2], 'arm from p2: the hand that holds the veil corner; pivot at the shoulder (1115,600)')
    arm1 = (m('anatomist_p2') & armpoly & (1 - poly([(1330, 640), (1600, 640), (1600, 880), (1330, 880)]))) | m('hand_p1')
    save_layer('anatomist_arm_calipers', np.where(poly([(1330, 640), (1600, 640), (1600, 880), (1330, 880)])[..., None] > 0, p1, p2), arm1, [S1, S2], 'arm: sleeve from p2, hand and calipers from p1; pivot at the shoulder (1115,600)', extra=dict(prompts=P['hand_p1']))
    label = poly([(2255, 1000), (2690, 1000), (2690, 1098), (2255, 1098)]); ar = m('architect') & (1 - label) & (yy > 0)
    ar = ar & (1 - poly([(2545, 300), (2800, 300), (2800, 1300), (2545, 1300)])) & (1 - poly([(2478, 300), (2600, 300), (2600, 872), (2478, 872)])) & (1 - poly([(2500, 945), (2600, 945), (2600, 1300), (2500, 1300)]))
    tunic = label & poly([(2255, 990), (2415, 990), (2405, 1110), (2255, 1110)]); arc = p2.copy()
    arc = cv2.inpaint(arc, (tunic | label) * 255, 9, cv2.INPAINT_TELEA) if tunic.any() else arc
    conf = np.ones((H, W), np.float32); conf[tunic > 0] = 0.3
    save_layer('architect', arc, keep_largest(fill_holes(ar | tunic)), [S2], 'the Architect from p2; his name label covered his tunic: that strip inpainted (conf 0.3)', conf=conf, extra=dict(prompts=P['architect']))
    # ---------- plate: p1 above the title band, p2 below; figures, balloons, labels painted out; blurred and darkened ----------
    w = np.clip((yy - 1230) / 30.0, 0, 1)[..., None]; pl = (p1 * (1 - w) + p2 * w).astype(np.uint8)
    hole = m('dancer_p1') | m('dancer_p5') | m('chair_p1') | m('bedrock') | m('veil') | m('anatomist_p2') | m('hand_p1') | m('architect') | head | label
    for r in [(1160, 100, 1745, 505), (2225, 115, 2775, 465), (25, 35, 910, 520), (365, 890, 800, 985), (1830, 1490, 2881, 1621), (1580, 500, 1890, 740)]:
        hole[r[1]:r[3], r[0]:r[2]] = 1
    hole = cv2.dilate(hole, np.ones((25, 25), np.uint8)); B = 46
    hole[:B, :] = 1; hole[-B:, :] = 1; hole[:, :B] = 1; hole[:, -B:] = 1      # the page's cream border goes too
    q = 0.25; small = cv2.resize(pl, None, fx=q, fy=q, interpolation=cv2.INTER_AREA); hs = (cv2.resize(hole, (small.shape[1], small.shape[0]), interpolation=cv2.INTER_AREA) > 0.01).astype(np.uint8)
    fs = pushpull(small, 1 - hs); fs = cv2.GaussianBlur(fs, (0, 0), 3)
    big = cv2.resize(fs, (W // 2, H // 2), interpolation=cv2.INTER_CUBIC); pl2 = cv2.resize(pl, (W // 2, H // 2), interpolation=cv2.INTER_AREA).astype(np.float32)
    hb = cv2.GaussianBlur(cv2.resize(hole, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST).astype(np.float32), (0, 0), 5)[..., None]
    plate = (pl2 * (1 - hb) + big * hb); plate = cv2.GaussianBlur(plate, (0, 0), 2.0)
    g = plate.mean(2, keepdims=True); plate = (g + (plate - g) * 0.75) * 0.62
    cv2.imwrite(str(A / 'plate.jpg'), np.clip(plate, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
    REC.append(dict(file='plate.jpg', source=[S1, S2], method='composite p1 (y<1230) / p2 (y>1260), figures + balloons + labels + title painted out (Telea at 1/4 res), blurred, darkened', page_size=[W, H], figure_box=[0, 0, W, H], saved_size=[W // 2, H // 2], scale=0.5))
    json.dump(REC, open(A / 'assets.json', 'w'), indent=1)
    man = dict(template_frame='page 1 pixels, 2881x1621', registration=reg, layer_order_bottom_to_top=['L0_biological', 'L1_psychological', 'L2_social', 'L3_cultural', 'L3h_headdress'],
               examples=dict(p1='dancer in costume (upper body, headdress)', p2='mannequin + veil (bedrock, social, psychological)', p5='dancer in costume (legs clear of title)'),
               invariants=dict(registration_p5_px=reg['p5_to_p1']['residual_median_px'], registration_p2_px=max(abs(r['dx']) + abs(r['dy']) for r in reg['p2_to_p1'])),
               low_confidence={r['file']: r['inferred_fraction'] for r in REC if 'inferred_fraction' in r})
    json.dump(man, open(A / 'manifest.json', 'w'), indent=1)

if __name__ == '__main__':
    stages = sys.argv[1:] or ['masks', 'layers']
    if 'masks' in stages: masks([x for x in stages if x not in ('masks', 'layers')] or None)
    if 'layers' in stages: layers()
