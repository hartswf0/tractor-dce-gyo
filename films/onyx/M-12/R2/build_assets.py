#!/usr/bin/env python3
"""films/onyx/M-12/R2/build_assets.py — every picture the scene loads, cut from page 5 (and page 6) of the film's own pages.

Run from the repository root:  python3 films/onyx/M-12/R2/build_assets.py
SAM 2 masks come from tools/onyx/cut.py (same model, same prompts, recorded in assets/assets.json with the page and box).
The Builder B cut is then split into rig pieces along hand-placed joint lines (torso+upper arm, forearm+hands, thigh, shin, boot),
the slab's occluded underside is repaired, and the page is painted out behind everything that moves (the plate).
Joint positions of every piece are written to assets/rig.json in page pixels: that file is the rig's rest pose."""
import sys, json, subprocess, numpy as np, cv2
from pathlib import Path
SEG = Path(__file__).resolve().parent; ROOT = SEG.parents[3]; A = SEG / 'assets'; TMP = SEG / 'tmp'; A.mkdir(exist_ok=True); TMP.mkdir(exist_ok=True)
P5 = ROOT / 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/5.png'; P6 = ROOT / 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png'
sys.path.insert(0, str(ROOT / 'tools/onyx')); import cut as CUT

def mask(page, box, pos=(), neg=(), keep_largest=True):
    img = cv2.imread(str(page)); m, iou = CUT.sam2(img, box, [list(p) for p in pos], [list(p) for p in neg])
    bm = np.zeros_like(m); pad = 0.04 * max(box[2] - box[0], box[3] - box[1])
    bm[max(0, int(box[1] - pad)):int(box[3] + pad), max(0, int(box[0] - pad)):int(box[2] + pad)] = 1; m &= bm
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    if keep_largest:
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        if n > 1: m = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    return img, m, iou

REC = []
def save_piece(name, img, m, page, prompts, iou, pivots=None, darken=0.0, max_side=None):
    """write img under mask m as an RGBA PNG cropped to the mask; returns the record (figure_box in page px)."""
    ys, xs = np.where(m > 0); x0, x1, y0, y1 = max(0, xs.min() - 4), min(m.shape[1], xs.max() + 5), max(0, ys.min() - 4), min(m.shape[0], ys.max() + 5)
    al = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.2)
    al = np.minimum(al, cv2.GaussianBlur((cv2.erode(m, np.ones((3, 3), np.uint8)) * 255).astype(np.uint8), (0, 0), 1.2))
    rgb = img.astype(np.float32) * (1 - darken)
    rgba = np.dstack([rgb.clip(0, 255).astype(np.uint8), al])[y0:y1, x0:x1]; s = 1.0
    if max_side and max(rgba.shape[:2]) > max_side: s = max_side / max(rgba.shape[:2]); rgba = cv2.resize(rgba, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(A / f'{name}.png'), rgba)
    r = dict(file=f'{name}.png', source=str(Path(page).relative_to(ROOT)), method='sam2 (tools/onyx/cut.py model) + hand-placed split polygon' if prompts else 'derived',
             prompts=prompts, predicted_iou=None if iou is None else round(iou, 3), page_size=[img.shape[1], img.shape[0]], figure_box=[int(x0), int(y0), int(x1), int(y1)],
             saved_size=[rgba.shape[1], rgba.shape[0]], scale=round(s, 4), pivots=pivots or {}, rights='project-owned figure page')
    REC.append(r); return r

def poly(shape, pts):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m

# ---------- page 5 masks ----------
img5, M_builder, iou_b = mask(P5, [1600, 470, 2310, 1545], pos=[(2080, 600), (2100, 1300), (1700, 1400)], neg=[(2050, 420), (1900, 450)])
_, M_slab, iou_s = mask(P5, [1740, 330, 2350, 650], pos=[(1900, 450), (2250, 420)])
_, M_fore, iou_f = mask(P5, [420, 500, 1045, 1550], pos=[(700, 800), (650, 1300)])
M_fore[985:1095, :548] = 0                                                       # half-cut tool pouch and hammer at his hip: dropped
_, M_balloon, iou_bl = mask(P5, [880, 265, 1415, 645])
_, M_fx, iou_fx = mask(P5, [1330, 520, 1770, 910], pos=[(1550, 700)])
_, M_clank, iou_c = mask(P5, [1185, 600, 1375, 745])
_, M_inset, iou_i = mask(P5, [2310, 990, 2800, 1570], pos=[(2550, 1250)])
H, W = M_builder.shape
hsv = cv2.cvtColor(img5, cv2.COLOR_BGR2HSV)                                       # the orange speed streak from his shout to the slab
streak_zone = poly(img5.shape, [(820, 1080), (900, 1130), (1420, 900), (1760, 760), (1760, 640), (1650, 640), (1300, 800), (850, 1010)])
M_streak = ((hsv[..., 1] > 95) & (hsv[..., 0] < 22) & (hsv[..., 2] > 150)).astype(np.uint8) & streak_zone
M_streak = cv2.dilate(cv2.morphologyEx(M_streak, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((5, 5), np.uint8)) & streak_zone & (1 - M_builder) & (1 - M_slab)

# ---------- Builder B rig pieces (joints in page px; the rest pose is the page's own drawing) ----------
J = dict(pelvis=(1985, 1000), hip=(2010, 1000), knee=(2130, 1228), ankle=(2112, 1448), heel=(2084, 1512), toe=(2292, 1505),
         shoulder=(1955, 700), elbow=(2200, 752), hand=(2228, 478))
fore_poly = [(2138, 430), (2300, 430), (2300, 800), (2192, 800), (2160, 742), (2140, 690), (2128, 610), (2134, 520)]
torso_cut = [(1500, 300), (2400, 300), (2400, 1012), (2060, 1012), (2000, 1030), (1940, 1040), (1930, 1100), (1500, 1100)]
thigh_poly = [(1972, 955), (2092, 952), (2140, 1075), (2185, 1165), (2188, 1262), (2082, 1270), (2036, 1196), (1984, 1112)]
shin_poly = [(2058, 1190), (2190, 1190), (2192, 1335), (2168, 1462), (2062, 1462), (2058, 1335)]
foot_poly = [(2058, 1418), (2190, 1418), (2305, 1472), (2310, 1535), (2058, 1535)]
Mb = M_builder & (1 - M_slab)
m_fore = Mb & poly(img5.shape, fore_poly)
m_torso = Mb & poly(img5.shape, torso_cut) & (1 - poly(img5.shape, fore_poly))
m_thigh = Mb & poly(img5.shape, thigh_poly); m_shin = Mb & poly(img5.shape, shin_poly); m_foot = Mb & poly(img5.shape, foot_poly)
bp = [dict(box=[1600, 470, 2310, 1545], pos=[(2080, 600), (2100, 1300), (1700, 1400)], neg=[(2050, 420), (1900, 450)])]
rig = {'builder': {}, 'foreman': {}, 'joints': J}
def piece(name, m, pivots, darken=0.0):
    r = save_piece(name, img5, m, P5, bp, iou_b, pivots, darken); rig['builder'][name] = dict(box=r['figure_box'], **{k: list(v) for k, v in pivots.items()}); return r
piece('b_torso', m_torso, dict(pelvis=J['pelvis'], shoulder=J['shoulder'], elbow=J['elbow']))
piece('b_fore', m_fore, dict(elbow=J['elbow'], hand=J['hand']))
piece('b_thigh', m_thigh, dict(hip=J['hip'], knee=J['knee']))
piece('b_shin', m_shin, dict(knee=J['knee'], ankle=J['ankle']))
piece('b_foot', m_foot, dict(ankle=J['ankle'], heel=J['heel'], toe=J['toe']))
for n in ('b_thigh', 'b_shin', 'b_foot'):                                        # the far leg: same drawing, a shade darker
    im = cv2.imread(str(A / f'{n}.png'), cv2.IMREAD_UNCHANGED); im[..., :3] = (im[..., :3].astype(np.float32) * 0.72).astype(np.uint8)
    cv2.imwrite(str(A / f'{n}_far.png'), im); REC.append(dict(REC[[r['file'] for r in REC].index(n + '.png')], file=f'{n}_far.png', method='derived: darkened copy (far leg)'))

# ---------- the slab, with the underside the head and hands covered painted back in ----------
ys, xs = np.where(M_slab > 0); hull = cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32))
m_hull = np.zeros_like(M_slab); cv2.fillConvexPoly(m_hull, hull, 1)
hole = m_hull & (1 - M_slab)
slab_img = img5.copy()
# fill the hole with the slab's own dark face: its median colour, then two directions of ink hatching like the page's
vis = img5[(M_slab > 0) & (cv2.cvtColor(img5, cv2.COLOR_BGR2GRAY) < 90)]; base = np.median(vis, 0) if len(vis) else np.array([60, 58, 56])
fillim = np.zeros_like(img5); fillim[:] = (base * 0.95).clip(0, 255).astype(np.uint8)
for c in range(-2000, 3000, 11): cv2.line(fillim, (c, 0), (c + 1700, 1700), (28, 26, 25), 2, cv2.LINE_AA)
for c in range(-2000, 3000, 15): cv2.line(fillim, (c, 1700), (c + 1700, 0), (40, 38, 36), 1, cv2.LINE_AA)
gray5 = cv2.cvtColor(img5, cv2.COLOR_BGR2GRAY)
hole = cv2.dilate(hole, np.ones((13, 13), np.uint8)) & m_hull & ((gray5 < 125) | (hole > 0)).astype(np.uint8)   # take the head's ink outline too
hole = cv2.erode(cv2.dilate(hole, np.ones((5, 5), np.uint8)), np.ones((5, 5), np.uint8)) & m_hull
soft_h = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.5)[..., None]
slab_img = (slab_img.astype(np.float32) * (1 - soft_h) + fillim.astype(np.float32) * soft_h).astype(np.uint8)
cv2.polylines(slab_img, [hull], True, (25, 22, 20), 5, cv2.LINE_AA)          # ink outline around the repaired silhouette
m_slab_full = cv2.dilate(m_hull, np.ones((3, 3), np.uint8))
r = save_piece('slab', slab_img, m_slab_full, P5, [dict(box=[1740, 330, 2350, 650], pos=[(1900, 450), (2250, 420)], neg=[])], iou_s,
               dict(grip=(2045, 560)))
r['method'] += '; occluded underside filled with a tile of its own hatched face'
rig['slab'] = dict(box=r['figure_box'], hull=hull[:, 0, :].tolist())

# ---------- the Foreman: body, a closed-mouth head, the open mouth patch, the raised arm ----------
F = dict(shoulder=(805, 795), fist=(985, 790), neck=(735, 705), mouth=(763, 673), feet=(735, 1530))
arm_poly = [(790, 745), (1020, 730), (1025, 845), (960, 905), (870, 915), (815, 885), (782, 840)]
m_arm = M_fore & poly(img5.shape, arm_poly)
m_body = M_fore & (1 - poly(img5.shape, [(800, 760), (1030, 720), (1030, 930), (830, 930), (812, 890)]))
fp = [dict(box=[420, 500, 1045, 1550], pos=[(700, 800), (650, 1300)], neg=[])]
body_closed = img5.copy()
mouth = np.zeros(M_fore.shape, np.uint8); cv2.ellipse(mouth, (763, 673), (17, 17), -8, 0, 360, 1, -1)
body_closed = cv2.inpaint(body_closed, mouth, 6, cv2.INPAINT_TELEA)
cv2.line(body_closed, (746, 674), (779, 668), (40, 25, 25), 3, cv2.LINE_AA)
r = save_piece('f_body', body_closed, m_body, P5, fp, iou_f, dict(feet=F['feet'], neck=F['neck'], shoulder=F['shoulder'], mouth=F['mouth']))
r['method'] += '; mouth painted closed (open mouth is f_mouth)'
rig['foreman']['f_body'] = dict(box=r['figure_box'])
m_mouth = cv2.dilate(mouth, np.ones((7, 7), np.uint8)) & M_fore
r = save_piece('f_mouth', img5, m_mouth, P5, fp, iou_f, dict(mouth=F['mouth'])); rig['foreman']['f_mouth'] = dict(box=r['figure_box'])
r = save_piece('f_arm', img5, m_arm, P5, fp, iou_f, dict(shoulder=F['shoulder'], fist=F['fist'])); rig['foreman']['f_arm'] = dict(box=r['figure_box'])
rig['foreman_joints'] = F

# ---------- page lettering, cut as their own pieces so they can arrive on the shout ----------
for n, m, i, b in [('fx_balloon', M_balloon, iou_bl, [880, 265, 1415, 645]), ('fx_slab', M_fx, iou_fx, [1330, 520, 1770, 910]),
                   ('fx_clank', M_clank, iou_c, [1185, 600, 1375, 745]), ('inset_lever', M_inset, iou_i, [2310, 990, 2800, 1570])]:
    r = save_piece(n, img5, m, P5, [dict(box=b)], i); rig[n] = dict(box=r['figure_box'])
r = save_piece('fx_streak', img5, M_streak, P5, [dict(method='colour threshold (orange, sat>95) inside a hand polygon')], None); rig['fx_streak'] = dict(box=r['figure_box'])
REC[-1]['method'] = 'colour threshold in hand polygon'

# ---------- the thought cloud from page 6 ('Bring me a slab'), for 'I did not paint a mental image' ----------
img6, M_cloud, iou_cl = mask(P6, [640, 140, 1210, 560], pos=[(900, 330)])
r = save_piece('cloud', img6, M_cloud, P6, [dict(box=[640, 140, 1210, 560], pos=[(900, 330)])], iou_cl); rig['cloud'] = dict(box=r['figure_box'])

# ---------- the mallet the Foreman means ('just like this mallet'): the sledge from page 6, cut short of the hands ----------
_, M_ham, iou_h = mask(P6, [1678, 1028, 1965, 1232], pos=[(1745, 1130), (1880, 1100)], neg=[(1995, 1090)])
r = save_piece('mallet', cv2.imread(str(P6)), M_ham, P6, [dict(box=[1678, 1028, 1965, 1232], pos=[(1745, 1130), (1880, 1100)], neg=[(1995, 1090)])], iou_h,
               dict(grip=(1945, 1085), head=(1745, 1130))); rig['mallet'] = dict(box=r['figure_box'], grip=[1945, 1085], head=[1745, 1130])

# ---------- the plate: page 5 with everything that moves painted out ----------
# Each object's hole is filled with a shifted copy of the same page (searched offset whose source holds no moving thing),
# blended in with Poisson cloning: the fill keeps the page's own ink and dust texture instead of an inpainting smear.
M_spark = poly(img5.shape, [(1560, 330), (1840, 330), (1840, 560), (1700, 600), (1560, 560)])
objs = dict(fx=M_fx | M_clank | M_streak | M_spark, balloon=M_balloon, inset=M_inset, builder=M_builder | M_slab, fore=M_fore)
allh = np.zeros((H, W), np.uint8)
for m in objs.values(): allh |= m
panel = np.zeros((H, W), np.uint8); panel[395:1555, 75:2805] = 1
srcok = panel & (1 - cv2.dilate(allh, np.ones((61, 61), np.uint8)))
plate = img5.copy(); fills = {}; T = 200
for k in ['fx', 'balloon', 'inset', 'builder', 'fore']:
    m = cv2.dilate(objs[k], np.ones((15, 15), np.uint8)); ys, xs = np.where(m > 0); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    prev = None; fills[k] = []
    for ty in range(Y0, Y1, T):
        for tx in range(X0, X1, T):
            x0, y0, x1, y1 = max(0, tx - 12), max(0, ty - 12), min(W, tx + T + 12), min(H, ty + T + 12)
            mc = m[y0:y1, x0:x1]
            if mc.sum() < 50: continue
            best = None
            for dy in range(-120, 121, 30):
                for dx in range(-1600, 1601, 20):
                    sx0, sy0 = x0 + dx, y0 + dy
                    if abs(dx) < 60 or sx0 < 0 or sy0 < 0 or sx0 + (x1 - x0) > W or sy0 + (y1 - y0) > H: continue
                    bad = (mc & (1 - srcok[sy0:sy0 + (y1 - y0), sx0:sx0 + (x1 - x0)])).sum() / mc.sum()
                    sc = bad * 10 + abs(dy) / 300 + abs(dx) / 8000 + (0 if prev == (dx, dy) else 0.05)
                    if best is None or sc < best[0]: best = (sc, dx, dy, bad)
            _, dx, dy, bad = best; prev = (dx, dy); fills[k].append([int(x0), int(y0), dx, dy, round(float(bad), 3)])
            patch = plate[y0 + dy:y1 + dy, x0 + dx:x1 + dx].copy(); mm = (mc * 255).astype(np.uint8); mm[[0, -1], :] = 0; mm[:, [0, -1]] = 0
            if mm.max() == 0: continue
            q = np.where(mm > 0); cy, cx = (q[0].min() + q[0].max() + 1) // 2, (q[1].min() + q[1].max() + 1) // 2
            pm = mm[q[0].min():q[0].max() + 1, q[1].min():q[1].max() + 1]; pp = patch[q[0].min():q[0].max() + 1, q[1].min():q[1].max() + 1]
            pm = np.pad(pm, 2); pp = np.pad(pp, ((2, 2), (2, 2), (0, 0)), mode='edge')
            try: plate = cv2.seamlessClone(pp, plate, pm, (int(x0 + cx), int(y0 + cy)), cv2.NORMAL_CLONE)
            except cv2.error: sel = mc > 0; plate[y0:y1, x0:x1][sel] = patch[sel]
hole = allh
cv2.imwrite(str(A / 'plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 86])
REC.append(dict(file='plate.jpg', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/5.png', method='page with every moving piece painted out: shifted-copy fill from the same page + Poisson blend',
                fills=fills, page_size=[W, H], figure_box=[0, 0, W, H], scale=1.0, rights='project-owned figure page'))
cv2.imwrite(str(TMP / 'hole.png'), hole * 255)
json.dump(REC, open(A / 'assets.json', 'w'), indent=1); json.dump(rig, open(A / 'rig.json', 'w'), indent=1)
print('pieces:', [r['file'] for r in REC])
