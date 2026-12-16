#!/usr/bin/env python3
"""films/onyx/M-15/R1/build_layers.py — builds the layered dancer puppet and its stage from the chapter's own pages.

Run from the repository root:  python3 films/onyx/M-15/R1/build_layers.py [stage ...]
Stages: masks (SAM 2 proposals -> tmp/masks), layers (assets/*.png, assets/assets.json, assets/manifest.json; snapshot in layers_src/),
split (repair after critique: her skin -> L0_skin, cloth -> L3_cultural, bedrock/plate/Anatomist fixes; reads layers_src/, writes assets/).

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

# =====================================================================================================================
# SPLIT (repair after independent critique). The `layers` stage above cut L3 CULTURAL as the whole drawn dancer: face,
# hair, skin, limbs and costume in one alpha. Peeling it therefore removed the dancer herself and left the p2 mannequin
# as a different person. The decomposition was wrong, not the animation: on p1/p5 the dancer's visible skin is the
# drawn part of her BIOLOGICAL layer, and only cloth and gold are CULTURAL. This stage re-decomposes the drawn dancer:
#   L0_skin      head (face, hair, inferred hair cap), neck, shoulders, arms, hands, feet  -> stays on the body
#   L3_cultural  everything else of the drawn dancer (cloth, gold) -> the layer that is peeled
# and adapts the bedrock so the body under the veils is hers: the mannequin's own head is removed (her head sits there),
# its white body is toned to her skin, the inferred chair under the lap becomes shadow, the broken drape strips at the
# chair's right edge are removed, and the caption hole in the plate is refilled. It reads the `layers` output saved in
# layers_src/ (the SAM masks of the `masks` stage are not needed again) and writes assets/. Run: build_layers.py split
SRCD = SEG / 'layers_src'
SKIN_POLYS = dict(   # page-1 pixels: generous regions; GrabCut decides skin vs cloth inside them (SCION 29's tool)
    head=[(1652, 698), (1700, 686), (1765, 688), (1805, 700), (1834, 722), (1834, 805), (1795, 815), (1755, 832), (1745, 862), (1722, 882), (1688, 882), (1668, 864), (1658, 834), (1646, 792), (1650, 745)],
    near_arm=[(1382, 1003), (1392, 984), (1440, 942), (1480, 902), (1500, 872), (1528, 842), (1556, 824), (1602, 818), (1642, 828), (1645, 862), (1600, 862), (1560, 872), (1538, 884), (1526, 908), (1506, 948), (1482, 975), (1452, 993), (1420, 1004)],
    far_arm=[(1695, 872), (1730, 875), (1757, 902), (1772, 945), (1777, 1000), (1776, 1047), (1755, 1072), (1742, 1100), (1730, 1122), (1700, 1140), (1660, 1157), (1625, 1175), (1595, 1185), (1560, 1205), (1535, 1235), (1505, 1245), (1475, 1245), (1450, 1235), (1450, 1220), (1470, 1205), (1490, 1190), (1520, 1175), (1550, 1160), (1580, 1150), (1620, 1130), (1655, 1105), (1680, 1080), (1692, 1050), (1695, 1005), (1695, 935)],
    feet=[(1036, 1482), (1058, 1440), (1095, 1408), (1128, 1403), (1132, 1444), (1150, 1440), (1182, 1445), (1194, 1470), (1186, 1497), (1150, 1517), (1110, 1532), (1065, 1532), (1043, 1512)])
JEWEL_POLYS = dict(   # gold on the limbs: cultural; the skin under it is inferred (conf 0.3)
    armlet=[(1496, 842), (1522, 836), (1538, 880), (1522, 906), (1500, 900)],
    armband=[(1692, 992), (1764, 988), (1764, 1046), (1694, 1050)],
    bangles=[(1538, 1150), (1580, 1140), (1592, 1196), (1552, 1210)])
GOLD_OFF = dict(   # gold over the torso: cultural; it leaves with the cloth and the bedrock body shows where it was
    collar=[(1655, 856), (1735, 848), (1746, 878), (1722, 900), (1655, 902)],
    shoulder_gold=[(1598, 826), (1648, 826), (1648, 870), (1598, 870)])
JEWEL_AXIS = dict(armlet=(-0.5, 0.87), armband=(-0.12, 0.99), bangles=(-0.92, 0.39))   # direction of the limb under each piece
NEAR_FOREARM = [(1384, 994), (1400, 982), (1420, 988), (1450, 1030), (1486, 1088), (1450, 1098), (1420, 1052), (1392, 1016)]   # never drawn: hangs from the elbow behind her thigh
FACE_BOX = [(1672, 712), (1755, 705), (1762, 790), (1712, 828), (1674, 800)]   # her face (brow to chin) in page-1 pixels
MANNEQUIN_HEAD = [(1670, 762), (1690, 714), (1730, 696), (1792, 702), (1828, 738), (1828, 802), (1792, 832), (1748, 840), (1702, 838), (1680, 818)]
PATCH_CUT = [(1398, 1276), (1860, 1250), (1860, 1560), (1398, 1560)]   # the mirrored drape under the title (held a 2nd wrist): not cloth anyone drew

def _rd(path): return cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
def _rec(recs, f): return next(r for r in recs if r['file'] == f)
def _to_asset(rec, img):
    b = rec['figure_box']; sx = img.shape[1] / (b[2] - b[0]); sy = img.shape[0] / (b[3] - b[1])
    return b, sx, sy, (lambda pts: np.int32([[(x - b[0]) * sx, (y - b[1]) * sy] for x, y in pts]))
def _poly_a(shape, pts):
    z = np.zeros(shape[:2], np.uint8); cv2.fillPoly(z, [pts], 1); return z
def _write(name, rgba, rec_src, recs, note, extra=None):
    cv2.imwrite(str(A / name), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    r = {k: v for k, v in rec_src.items() if k not in ('conf', 'inferred_fraction', 'prompts')}; r.update(file=name, note=note, method=rec_src['method'] + ' + split stage (GrabCut in hand-placed regions)')
    if extra: r.update(extra)
    recs[:] = [x for x in recs if x['file'] != name] + [r]; print('wrote', name, rgba.shape[1::-1]); return r

def split():
    FA_MASK = None
    recs = json.load(open(SRCD / 'assets.json')); man = json.load(open(SRCD / 'manifest.json'))
    # ---------------- the drawn dancer -> skin (L0_skin) + cloth (L3_cultural)
    rd = _rec(recs, 'L3_cultural.png'); D = _rd(SRCD / 'L3_cultural.png'); b, sx, sy, P = _to_asset(rd, D)
    rgb, al = D[..., :3].copy(), D[..., 3]
    region = np.zeros(al.shape, np.uint8)
    for k, pts in SKIN_POLYS.items(): region |= _poly_a(D.shape, P(pts))
    jewel = np.zeros(al.shape, np.uint8)
    for pts in JEWEL_POLYS.values(): jewel |= _poly_a(D.shape, P(pts))
    gold = jewel.copy()
    for pts in GOLD_OFF.values(): gold |= _poly_a(D.shape, P(pts))
    gc = np.full(al.shape, cv2.GC_BGD, np.uint8)
    ring = cv2.dilate(region, np.ones((15, 15), np.uint8)) & (al > 20)
    gc[ring > 0] = cv2.GC_PR_BGD; gc[region > 0] = cv2.GC_PR_FGD
    core = cv2.erode(region, np.ones((9, 9), np.uint8)); gc[(core > 0) & (gold == 0)] = cv2.GC_FGD; gc[(gold > 0)] = cv2.GC_PR_BGD
    img = rgb.copy(); img[al < 20] = (255, 0, 255)
    bgm, fgm = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(img, gc, None, bgm, fgm, 6, cv2.GC_INIT_WITH_MASK)
    hsv = cv2.cvtColor(rgb, cv2.COLOR_BGR2HSV)
    headp = _poly_a(D.shape, P(SKIN_POLYS['head']))
    notskin = ((hsv[..., 0] > 35) & (hsv[..., 0] < 150) & (hsv[..., 1] > 35) & (hsv[..., 2] > 50)).astype(np.uint8)   # teal / blue cloth is never skin
    notskin |= (((hsv[..., 0] < 9) | (hsv[..., 0] > 165)) & (hsv[..., 1] > 120) & (hsv[..., 2] > 60) & (headp == 0)).astype(np.uint8)   # nor is the red sash (lips excepted)
    skin = (((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD)) & (region > 0) & (al > 20) & (notskin == 0) & (gold == 0)).astype(np.uint8)
    skin = cv2.morphologyEx(skin, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(skin); skin = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 150]).astype(np.uint8)
    # the ink outline on the figure's outer edge next to skin belongs to the skin
    outer = cv2.dilate((al < 20).astype(np.uint8), np.ones((11, 11), np.uint8)); near = cv2.dilate(skin, np.ones((15, 15), np.uint8))
    inky = ((cv2.cvtColor(rgb, cv2.COLOR_BGR2LAB)[..., 0] < 120) | (al < 250)).astype(np.uint8)
    skin |= (outer & near & inky & (al > 20) & cv2.dilate(region, np.ones((21, 21), np.uint8)) & (1 - gold) & (1 - notskin)).astype(np.uint8)
    # gaps left by gold on the limbs and by the headdress (the notch beside the hair) are closed and painted as skin / hair: inferred
    closed = skin.copy()
    for k, pts in SKIN_POLYS.items():
        rg = _poly_a(D.shape, P(pts)); kk = 31 if k == 'head' else 25
        closed |= cv2.morphologyEx(skin & rg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kk, kk))) & rg
    closed |= jewel & (al > 20) & cv2.dilate(skin, np.ones((61, 61), np.uint8))
    closed = fill_holes(closed) & (region | skin | jewel) & (1 - (gold & (1 - jewel)))
    yy_, xx_ = np.mgrid[0:al.shape[0], 0:al.shape[1]]
    bun = np.zeros(al.shape, np.uint8); cv2.ellipse(bun, (int((1772 - b[0]) * sx), int((748 - b[1]) * sy)), (int(58 * sx), int(60 * sy)), 0, 0, 360, 1, -1)
    closed &= np.where(xx_ > (1778 - b[0]) * sx, bun, 1).astype(np.uint8)      # the bun is rounded where the page cut it straight
    skin &= closed
    added = closed & (1 - skin)
    sk = (skin & (cv2.cvtColor(rgb, cv2.COLOR_BGR2LAB)[..., 0] > 120)).astype(np.float32)   # lit skin only (no ink) as the source
    num = cv2.GaussianBlur(rgb.astype(np.float32) * sk[..., None], (0, 0), 14); den = cv2.GaussianBlur(sk, (0, 0), 14)[..., None]
    fillrgb = np.clip(num / np.maximum(den, 1e-3), 0, 255).astype(np.float32)
    # under a band of gold the arm is filled along the limb's own axis: each pixel interpolates the lit skin found
    # on either side of the band, so the shading across the arm carries through (no flat patch)
    for k, pts in JEWEL_POLYS.items():
        jz = _poly_a(D.shape, P(pts)) & added; ys, xs = np.nonzero(jz)
        if not len(ys): continue
        d = np.float32(JEWEL_AXIS[k]); d /= np.linalg.norm(d); acc = np.zeros((len(ys), 3), np.float32); wsum = np.zeros(len(ys), np.float32)
        for sgn in (1, -1):
            hit = np.zeros(len(ys), bool); col = np.zeros((len(ys), 3), np.float32); dist = np.zeros(len(ys), np.float32)
            for st_ in range(1, 70):
                yq = np.clip(np.round(ys + sgn * d[1] * st_ * sy).astype(int), 0, al.shape[0] - 1); xq = np.clip(np.round(xs + sgn * d[0] * st_ * sx).astype(int), 0, al.shape[1] - 1)
                new = (~hit) & (sk[yq, xq] > 0) & (jz[yq, xq] == 0)
                col[new] = rgb[yq[new], xq[new]]; dist[new] = st_; hit |= new
            w_ = np.where(hit, 1.0 / np.maximum(dist, 1), 0); acc += col * w_[:, None]; wsum += w_
        ok = wsum > 0; fillrgb[ys[ok], xs[ok]] = acc[ok] / wsum[ok, None]
    fillrgb = np.clip(fillrgb, 0, 255).astype(np.uint8)
    head = _poly_a(D.shape, P(SKIN_POLYS['head'])); hairside = head & (xx_ > (1765 - b[0]) * sx) & (yy_ < (812 - b[1]) * sy)
    fillrgb[(added & hairside) > 0] = (34, 26, 30)
    wf = np.maximum(added.astype(np.float32), np.clip(cv2.GaussianBlur(added.astype(np.float32), (0, 0), 1.5) * 2, 0, 1) * skin)[..., None]   # feathered into the skin around it
    srgb = np.clip(rgb * (1 - wf) + cv2.GaussianBlur(fillrgb, (0, 0), 1.2) * wf, 0, 255).astype(np.uint8)
    # the limb's ink outline is redrawn where the gold had covered it
    cs_, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ol = np.zeros(al.shape, np.uint8); cv2.drawContours(ol, cs_, -1, 1, 3)
    ol &= cv2.dilate(jewel & added, np.ones((5, 5), np.uint8)); srgb[ol > 0] = (26, 22, 28)
    base = np.where(skin > 0, al, np.where(added > 0, 255, 0)).astype(np.float32)   # no seam where drawn and inferred skin meet
    a_skin = np.minimum(base, cv2.GaussianBlur(closed.astype(np.float32), (0, 0), 0.8) * 255 + 0.5).astype(np.uint8)
    # cloth = what is left; the inferred drape patch under the title is dropped (the chair of p2 is there), and cloth
    # pixels under the skin's feathered edge are kept so the two layers seal without a seam
    cut_ = _poly_a(D.shape, P(PATCH_CUT)); cut_ = cv2.GaussianBlur(cut_.astype(np.float32), (0, 0), 4.0)
    sub = (cv2.erode(closed, np.ones((5, 5), np.uint8)) | (closed & outer)) & (1 - jewel)    # inside the figure the cloth keeps a 2 px seal under the skin edge; on the silhouette it does not
    a_cloth = (al.astype(np.float32) * (1 - cut_) * (1 - sub)).astype(np.uint8)
    nb, labb, stb, _ = cv2.connectedComponentsWithStats((a_cloth > 40).astype(np.uint8))
    keepc = np.isin(labb, [i for i in range(1, nb) if stb[i, cv2.CC_STAT_AREA] > 400]).astype(np.uint8)
    a_cloth = np.where(cv2.dilate(keepc, np.ones((3, 3), np.uint8)) > 0, a_cloth, 0).astype(np.uint8)
    _write('L3_cultural.png', np.dstack([rgb, a_cloth]), rd, recs, 'CULTURAL = the drawn dancer minus her skin: cloth and gold only (split stage); the mirrored drape patch under the title is dropped')
    conf_s = np.ones(al.shape, np.float32); conf_s[added > 0] = 0.3
    cap = np.zeros(al.shape, np.uint8); cv2.ellipse(cap, (int((1765 - b[0]) * sx), int((750 - b[1]) * sy)), (int(62 * sx), int(44 * sy)), 20, 0, 360, 1, -1)
    conf_s[(cap > 0) & (a_skin > 0)] = 0.25
    cs = cv2.resize((conf_s * 255).astype(np.uint8), (al.shape[1] // 2, al.shape[0] // 2), interpolation=cv2.INTER_AREA); cv2.imwrite(str(A / 'L0_skin_conf.png'), cs)
    # the page cut her head flat at the top (the crown's box) and at the right: the canvas is padded and the hair is
    # completed as a rounded cap behind the face (inferred, conf 0.25)
    PT, PR = int(round(40 * sy)), int(round(30 * sx))
    s_rgb = cv2.copyMakeBorder(srgb, PT, 0, 0, PR, cv2.BORDER_CONSTANT, value=(0, 0, 0)); s_a = cv2.copyMakeBorder(a_skin, PT, 0, 0, PR, cv2.BORDER_CONSTANT, value=0)
    s_conf = cv2.copyMakeBorder(conf_s, PT, 0, 0, PR, cv2.BORDER_CONSTANT, value=1.0)
    hcap = np.zeros(s_a.shape, np.uint8); cv2.ellipse(hcap, (int((1770 - b[0]) * sx), int((744 - b[1]) * sy) + PT), (int(64 * sx), int(52 * sy)), 15, 0, 360, 1, -1)
    hcap &= (cv2.GaussianBlur(hcap.astype(np.float32), (0, 0), 1) > 0.5).astype(np.uint8)
    behind = (hcap > 0) & (s_a < 200)
    s_rgb[behind] = (34, 26, 30); s_conf[behind] = 0.25
    yy2, xx2 = np.mgrid[0:s_a.shape[0], 0:s_a.shape[1]]; pxs, pys = xx2 / sx + b[0], (yy2 - PT) / sy + b[1]
    band = (pxs > 1688) & (pxs < 1778) & (pys < 712) & (pys > 690)          # a strip of the crown's band stayed on the forehead line
    s_rgb[band & (hcap > 0)] = (34, 26, 30); s_a[band & (hcap == 0)] = 0; s_conf[band & (hcap > 0)] = 0.25
    s_a = np.maximum(s_a, (cv2.GaussianBlur(hcap.astype(np.float32), (0, 0), 1.0) * 255).astype(np.uint8))
    cs = cv2.resize((s_conf * 255).astype(np.uint8), (s_a.shape[1] // 2, s_a.shape[0] // 2), interpolation=cv2.INTER_AREA); cv2.imwrite(str(A / 'L0_skin_conf.png'), cs)
    inf = float((s_conf[s_a > 128] < 0.5).mean())
    fb = [b[0], b[1] - int(round(PT / sy)), b[2] + int(round(PR / sx)), b[3]]
    _write('L0_skin.png', np.dstack([s_rgb, s_a]), rd, recs, "BIOLOGICAL, drawn part: the dancer's own skin as p1/p5 draw it (head, neck, shoulders, arms, hands, feet); skin under gold and the hair under the crown inferred (conf 0.3/0.25)",
           extra=dict(conf='L0_skin_conf.png', inferred_fraction=round(inf, 3), source=rd['source'], figure_box=fb, saved_size=[s_a.shape[1], s_a.shape[0]]))
    if (A / 'L3_cultural_conf.png').exists(): os.remove(A / 'L3_cultural_conf.png')
    # the veils: small islands of the veil mask (around her hand) floated loose when the stack was exploded; dropped
    for nm in ('L1_psychological.png', 'L2_social.png'):
        rr = _rec(recs, nm); I = _rd(SRCD / nm); nn, lb, stt, _ = cv2.connectedComponentsWithStats((I[..., 3] > 60).astype(np.uint8))
        big = np.isin(lb, [i for i in range(1, nn) if stt[i, cv2.CC_STAT_AREA] > 800]).astype(np.uint8)
        I[..., 3] = np.where(cv2.dilate(big, np.ones((5, 5), np.uint8)) > 0, I[..., 3], 0); _write(nm, I, rr, recs, rr['note'] + ' (islands under 800 px dropped)')
    # visibility: the lower layers' worn drawings are re-clipped to the new silhouette (cloth + skin) of the dressed dancer
    sil = np.maximum(a_cloth, a_skin)
    def sil_in(rec_t, img_t):
        bt = rec_t['figure_box']; sxt = img_t.shape[1] / (bt[2] - bt[0]); syt = img_t.shape[0] / (bt[3] - bt[1])
        M = np.float32([[sxt / sx, 0, (b[0] - bt[0]) * sxt], [0, syt / sy, (b[1] - bt[1]) * syt]])
        return cv2.warpAffine(sil, M, (img_t.shape[1], img_t.shape[0]), flags=cv2.INTER_LINEAR)
    for nm in ('L1_psychological_worn.png', 'L2_social_worn.png'):
        rr = _rec(recs, nm); I = _rd(SRCD / nm); s_ = cv2.erode(sil_in(rr, I), np.ones((5, 5), np.uint8))
        I[..., 3] = np.minimum(I[..., 3], s_); _write(nm, I, rr, recs, rr['note'] + ' (re-clipped to the split silhouette)')
    # ---------------- bedrock: her body under the veils
    for nm in ('L0_biological.png', 'L0_biological_worn.png'):
        rr = _rec(recs, nm); I = _rd(SRCD / nm); bb, sxb, syb, PB = _to_asset(rr, I); rgbB, aB = I[..., :3].copy(), I[..., 3].astype(np.float32)
        labI = cv2.cvtColor(rgbB, cv2.COLOR_BGR2LAB).astype(np.float32); L, a_, b_ = labI[..., 0], labI[..., 1] - 128, labI[..., 2] - 128
        yy_, xx_ = np.mgrid[0:I.shape[0], 0:I.shape[1]]; px, py = xx_ / sxb + bb[0], yy_ / syb + bb[1]
        # 1. the mannequin's own head goes: the dancer's head (L0_skin) is drawn there
        mh = _poly_a(I.shape, PB(MANNEQUIN_HEAD)).astype(np.float32); aB *= 1 - cv2.GaussianBlur(mh, (0, 0), 1.5)
        # 2. the white mannequin body is toned to her skin (lightness kept, so ink and shading stay)
        body = ((L > 150) & (np.abs(a_) < 12) & (b_ > -2) & (b_ < 30) & (px < 1800)).astype(np.uint8)
        nn, lb, stt, _ = cv2.connectedComponentsWithStats(body); body = np.isin(lb, [i for i in range(1, nn) if stt[i, cv2.CC_STAT_AREA] > 3000]).astype(np.uint8)
        wsk = cv2.GaussianBlur(body.astype(np.float32), (0, 0), 1.2)[..., None]
        tone = np.float32([112, 158, 204]) * np.clip(L / 222.0, 0, 1.15)[..., None]
        rgbB = np.clip(rgbB * (1 - wsk) + tone * wsk, 0, 255).astype(np.uint8)
        # 3. the inferred chair under the lap (flat grey inpaint, the 'seam') becomes the shadow under her thighs
        cf = cv2.resize(_rd(SRCD / 'L0_biological_conf.png'), (I.shape[1], I.shape[0]), interpolation=cv2.INTER_LINEAR)
        legs = np.zeros(I.shape[:2], np.uint8)
        for k in BEDROCK_CORRECTION: legs |= _poly_a(I.shape, PB(chaikin(BEDROCK_CORRECTION[k])))
        under = ((cf < 128) & (legs == 0) & (aB > 10)).astype(np.uint8); under = cv2.morphologyEx(under, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        legs_d = cv2.dilate(legs, np.ones((5, 5), np.uint8))
        under &= (1 - legs_d)
        shadow = np.float32([46, 50, 44]) * (0.75 + 0.35 * np.clip((py - 1160) / 260.0, 0, 1))[..., None]
        wu = cv2.GaussianBlur(under.astype(np.float32), (0, 0), 6)[..., None] * (1 - cv2.GaussianBlur(legs_d.astype(np.float32), (0, 0), 1.5))[..., None]
        rgbB = np.clip(rgbB * (1 - wu) + shadow * wu, 0, 255).astype(np.uint8)
        aB *= np.where((under > 0), np.clip((px - 1400) / 70.0, 0, 1), 1)          # no straight edge where the shadow between her legs meets the floor
        # 3b. her near forearm (never drawn, the sash covers it on p1): hangs from the elbow and passes behind the thigh (inferred)
        fa = PB(chaikin(NEAR_FOREARM, 2)); fam = _poly_a(I.shape, fa) & (1 - legs_d)
        rgbB[fam > 0] = (np.float32([112, 158, 204]) * 0.9).astype(np.uint8); ink = np.zeros(I.shape[:2], np.uint8); cv2.polylines(ink, [fa], True, 1, 3, cv2.LINE_AA)
        rgbB[(ink > 0) & (legs_d == 0)] = (26, 22, 28); aB = np.maximum(aB, (fam | (ink & (1 - legs_d))).astype(np.float32) * 255)
        if nm == 'L0_biological.png': FA_MASK = fam
        # 4. the chair's right edge: thin broken strips of shadow between the drapes are dropped
        zone = ((px > 1818) & (px < 1882) & (py > 930) & (py < 1345)).astype(np.uint8)
        dark = (L < 70).astype(np.uint8) & zone
        aB *= 1 - dark
        solid = cv2.morphologyEx((aB > 128).astype(np.uint8), cv2.MORPH_OPEN, np.ones((1, 15), np.uint8))
        aB = np.where(zone > 0, np.minimum(aB, cv2.GaussianBlur(solid.astype(np.float32), (0, 0), 1.0) * 255), aB)
        _write(nm, np.dstack([rgbB, np.clip(aB, 0, 255).astype(np.uint8)]), rr, recs, rr['note'] + "; split stage: mannequin head removed (her head is L0_skin), body toned to her skin, chair under the lap shadowed, chair-edge strips removed",
               extra=dict(conf='L0_biological_conf.png', inferred_fraction=rr.get('inferred_fraction')) if nm == 'L0_biological.png' else None)
    cfm = _rd(SRCD / 'L0_biological_conf.png'); fa_s = cv2.resize(FA_MASK, (cfm.shape[1], cfm.shape[0]), interpolation=cv2.INTER_AREA)
    cfm[fa_s > 0] = 76; cv2.imwrite(str(A / 'L0_biological_conf.png'), cfm)   # the forearm is inferred (conf 0.3)
    # ---------------- the name label 'THE ANATOMIST' on p2 covered his coat tail and knee (page 360-790 x 890-975). Its hole
    # was a flat rectangle in the plate and a rectangular bite out of his silhouette: the 'dark band' left of him.
    pl = cv2.imread(str(SRCD / 'plate.jpg')).astype(np.float32); H2, W2 = pl.shape[:2]
    x0, y0, x1, y1 = 300 // 2, 845 // 2, 820 // 2, 1010 // 2
    top, bot = pl[y0 - 8:y0 - 3, x0:x1].mean(0), pl[y1 + 3:y1 + 8, x0:x1].mean(0)
    rows = np.linspace(0, 1, y1 - y0)[:, None, None]; grad = top[None] * (1 - rows) + bot[None] * rows
    grad = cv2.GaussianBlur(grad, (0, 0), 4)
    noise = cv2.GaussianBlur(pl[y0 - (y1 - y0) - 8:y0 - 8, x0:x1], (0, 0), 2) - cv2.GaussianBlur(pl[y0 - (y1 - y0) - 8:y0 - 8, x0:x1], (0, 0), 10)   # texture borrowed from above
    fill = pl.copy(); fill[y0:y1, x0:x1] = grad + 0.6 * noise[::-1]
    hb = np.zeros((H2, W2), np.float32); hb[y0 + 3:y1 - 3, x0 + 3:x1 - 3] = 1; hb = cv2.GaussianBlur(hb, (0, 0), 5)[..., None]
    plate = pl * (1 - hb) + fill * hb
    cv2.imwrite(str(A / 'plate.jpg'), np.clip(plate, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
    ra = _rec(recs, 'anatomist_body.png'); I = _rd(SRCD / 'anatomist_body.png'); ba, sxa, sya, PA = _to_asset(ra, I)
    rgbA, aA = I[..., :3].astype(np.float32), I[..., 3].copy()
    def ay(y): return int(round((y - ba[1]) * sya))
    def ax(x): return int(round((x - ba[0]) * sxa))
    notch = _poly_a(I.shape, PA([(655, 881), (818, 881), (818, 990), (704, 990), (700, 940)])) & (aA < 250)
    split_line = lambda x: 884 + (748 - x) * (56 / 48.0)        # coat tail above this line, trouser below
    ys, xs = np.nonzero(notch)
    for yv, xv in zip(ys, xs):
        px_ = xv / sxa + ba[0]; py_ = yv / sya + ba[1]
        if py_ < split_line(px_): rgbA[yv, xv] = I[ay(878), xv, :3] * 0.92
        else: rgbA[yv, xv] = I[ay(990):ay(1012), xv, :3].astype(np.float32).mean(0) * 0.85
    aA[notch > 0] = 255
    edge = PA([(655, 884), (700, 940), (704, 979)]); cv2.polylines(rgbA, [edge], False, (24, 22, 26), 3, cv2.LINE_AA)
    sl = PA([(748, 884), (700, 940)]); cv2.polylines(rgbA, [sl], False, (30, 28, 32), 2, cv2.LINE_AA)
    _write('anatomist_body.png', np.dstack([np.clip(rgbA, 0, 255).astype(np.uint8), aA]), ra, recs, ra['note'] + '; split stage: the bite left by the p2 name label is closed (coat tail and trouser continued, inferred)')
    # ---------------- contours, records, manifest
    cont = json.load(open(SRCD / 'contours.json'))
    m_ = (a_cloth > 128).astype(np.uint8); c, _ = cv2.findContours(m_, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(c, key=cv2.contourArea); c = cv2.approxPolyDP(c, 2.5, True)[:, 0]
    cont['L3_cultural'] = [[round(float(x / sx + b[0]), 1), round(float(y / sy + b[1]), 1)] for x, y in c]
    json.dump(cont, open(A / 'contours.json', 'w'))
    recs = [r for r in recs if r['file'] != 'L3_cultural_conf.png']
    json.dump(recs, open(A / 'assets.json', 'w'), indent=1)
    man['layer_order_bottom_to_top'] = ['L0_biological', 'L0_skin', 'L1_psychological', 'L2_social', 'L3_cultural', 'L3h_headdress']
    man['L0_note'] = 'BIOLOGICAL = L0_biological (p2 body + chair, toned; under the veil inferred) + L0_skin (her drawn skin, p1/p5). Her head belongs to the bedrock and never leaves.'
    face = _poly_a(D.shape, P(FACE_BOX))   # identity check: her face must be in the layer that stays, never in the one that is peeled
    man['identity'] = dict(face_box=FACE_BOX, face_alpha_in_L3_cultural=round(float((a_cloth[face > 0] > 128).mean()), 4), face_alpha_in_L0_skin=round(float((a_skin[face > 0] > 128).mean()), 4))
    print('identity', man['identity'])
    man['low_confidence'] = {r['file']: r['inferred_fraction'] for r in recs if r.get('inferred_fraction') is not None}
    json.dump(man, open(A / 'manifest.json', 'w'), indent=1)

if __name__ == '__main__':
    stages = sys.argv[1:] or ['masks', 'layers', 'split']
    if 'masks' in stages: masks([x for x in stages if x not in ('masks', 'layers', 'split')] or None)
    if 'layers' in stages:
        layers(); SRCD.mkdir(exist_ok=True)   # the split stage reads this snapshot of the `layers` output
        import shutil
        for f in ('anatomist_body.png', 'L1_psychological.png', 'L2_social.png', 'L3_cultural.png', 'L3_cultural_conf.png', 'L0_biological.png', 'L0_biological_worn.png', 'L0_biological_conf.png', 'L1_psychological_worn.png', 'L2_social_worn.png', 'plate.jpg', 'assets.json', 'contours.json', 'manifest.json'):
            shutil.copy(A / f, SRCD / f)
    if 'split' in stages: split()
