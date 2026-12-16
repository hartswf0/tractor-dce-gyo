#!/usr/bin/env python3
"""films/onyx/M-21/R2/build_assets.py — turns the SAM 2 cuts (assets/child.png, oracle.png, butterfly.png, made by
tools/onyx/cut.py, provenance in assets/assets.json) into the puppet pieces, key contours and particle sets scene.js uses.

Key-image draughtsperson + correspondence mapper, in code:
  - child.png (page 9)  -> body.png, arm.png, fingers.png, block.png, qmark.png      (pieces, all in child-pixel coordinates)
  - key contours (contours.json): the Child's silhouette, the question mark, the butterfly (each in its own pixels)
  - particles.json: N points sampled from the Child's own pixels (position + colour) = the cloud the steeple is made of
  - leg.png: one table leg cut from page 3 by a glow matte (the page's table top is covered by a book, checks and a balloon)
  - label.png: the 'Adaptive Systems' card cut from page 1
Run from the repository root:  python3 films/onyx/M-21/R2/build_assets.py
"""
import json, numpy as np, cv2
from pathlib import Path
D = Path(__file__).resolve().parent; A = D / 'assets'; M = Path('media/ch21_THE-ORACLE-vs-THE-CHILD')
rng = np.random.default_rng(21)

def save(name, rgba, x0=0, y0=0, crop=True):
    """write an RGBA crop and return its offset (in child px) so the scene can place it"""
    a = rgba[..., 3]; ys, xs = np.where(a > 8)
    if crop and len(xs):
        X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; rgba = rgba[Y0:Y1, X0:X1]; x0 += int(X0); y0 += int(Y0)
    cv2.imwrite(str(A / name), rgba); return [int(x0), int(y0), int(rgba.shape[1]), int(rgba.shape[0])]

def poly_mask(shape, pts):
    m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m

# ---------------------------------------------------------------- the Child (page 9)
ch = cv2.imread(str(A / 'child.png'), cv2.IMREAD_UNCHANGED); H, W = ch.shape[:2]
a = ch[..., 3]; n, lab, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8))
keep = cv2.dilate((lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8), np.ones((5, 5), np.uint8)); ch[..., 3] = a * keep   # stray fragments off

# the page's chest label 'META-COGNITION' is a caption, not body: cover it with the Child's own code rows from below it
bx0, by0, bx1, by1 = 498, 782, 852, 1008
src = ch[1008:1100, bx0:bx1].copy(); patch = np.vstack([src, src, src])[:by1 - by0]
fm = np.zeros((by1 - by0, bx1 - bx0), np.float32); fm[3:-3, 3:-3] = 1; fm = cv2.GaussianBlur(fm, (0, 0), 3)[..., None]
reg = ch[by0:by1, bx0:bx1].astype(np.float32)
ch[by0:by1, bx0:bx1, :3] = (patch[..., :3] * fm + reg[..., :3] * (1 - fm)).astype(np.uint8)
ch[by0:by1, bx0:bx1, 3] = np.maximum(ch[by0:by1, bx0:bx1, 3], (fm[..., 0] * 255).astype(np.uint8))

# the page cuts the Child off at a caption box: dissolve the bottom 16 % into the cloud instead of a straight edge
fade = np.clip((H - 8 - np.arange(H)) / (0.16 * H), 0, 1) ** 1.4; ch[..., 3] = (ch[..., 3] * fade[:, None]).astype(np.uint8)
full = ch.copy()                                                   # the whole Child, for particles and the silhouette

# block (held in the Child's right hand = screen left); the fingers are in front of its lower left corner
HEX = [(125, 718), (209, 748), (208, 862), (151, 890), (44, 828), (44, 760)]
FING = [(0, 834), (47, 824), (66, 826), (86, 840), (107, 854), (127, 860), (147, 884), (160, 905), (0, 905)]
hexm = cv2.dilate(poly_mask(ch.shape, HEX), np.ones((7, 7), np.uint8)); fingm = poly_mask(ch.shape, FING)
blk = full.copy(); hid = (hexm & fingm).astype(np.uint8)
blk[..., :3] = cv2.inpaint(blk[..., :3], hid * 255, 6, cv2.INPAINT_TELEA)     # the hidden corner of the block, repainted
blk[..., 3] = np.where(hexm > 0, np.maximum(blk[..., 3], hid * 255), 0)
blk[..., 3] = cv2.GaussianBlur(blk[..., 3], (0, 0), 1.0) * hexm
fing = full.copy(); fz = cv2.dilate(hexm, np.ones((9, 9), np.uint8)) & fingm; fing[..., 3] = fing[..., 3] * fz
# question mark (other hand): bright outline + filled interior, above the fingers
qr = (1162, 626, 1334, 849); qm = np.zeros((H, W), np.uint8); sub = full[qr[1]:qr[3], qr[0]:qr[2]]
v = sub[..., :3].max(2); br = ((v > 150) & (sub[..., 3] > 100)).astype(np.uint8)
br = cv2.morphologyEx(br, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
ff = br.copy(); h2, w2 = ff.shape; fl = np.zeros((h2 + 2, w2 + 2), np.uint8); cv2.floodFill(ff, fl, (0, 0), 2)
solid = ((ff != 2)).astype(np.uint8); n2, l2, s2, _ = cv2.connectedComponentsWithStats(solid)
for k in range(1, n2):
    if s2[k, 4] > 300: qm[qr[1]:qr[3], qr[0]:qr[2]] |= (l2 == k).astype(np.uint8)
qm[800:, 1285:] = 0; qm = cv2.dilate(qm, np.ones((5, 5), np.uint8))
qbody = cv2.dilate(qm, np.ones((9, 9), np.uint8)); qbody[820:868, 1214:1272] = 1   # the dot of the ? too
qq = full.copy(); qq[..., 3] = (cv2.GaussianBlur(qm.astype(np.float32), (0, 0), 1.2) * qq[..., 3]).astype(np.uint8)

# forearm + hand piece (it reaches); pivot at the elbow
ARM = [(0, 790), (150, 790), (232, 840), (232, 884), (300, 918), (334, 962), (348, 1004), (352, 1118), (296, 1124), (0, 1000)]
armm = poly_mask(ch.shape, ARM)
body = full.copy(); arm = full.copy()
body[..., :3] = cv2.inpaint(body[..., :3], (qbody * 255).astype(np.uint8), 7, cv2.INPAINT_TELEA)      # paint the ? out of the cloud
body[..., 3] = np.where(qbody > 0, cv2.inpaint(full[..., 3], (qbody * 255).astype(np.uint8), 7, cv2.INPAINT_TELEA) * 0.15, body[..., 3]).astype(np.uint8)
body[..., 3] = (body[..., 3] * (1 - armm) * (1 - cv2.dilate(hexm & (1 - fingm), np.ones((5, 5), np.uint8)))).astype(np.uint8)   # no block left behind
arm[..., 3] = (arm[..., 3] * armm * (1 - (cv2.dilate(hexm, np.ones((7, 7), np.uint8)) & (1 - fingm)))).astype(np.uint8)
rig = {'size': [W, H], 'eyes': [[549, 514], [708, 507]], 'elbow': [330, 1062], 'palm': [128, 842], 'qpalm': [1240, 880]}
rig['body'] = save('body.png', body, crop=False); rig['arm'] = save('arm.png', arm); rig['fingers'] = save('fingers.png', fing)
rig['block'] = save('block.png', blk); rig['qmark'] = save('qmark.png', qq)
# (child_full is only an intermediate: not written to assets)

# ---------------------------------------------------------------- key contours
def outline(alpha, close=25, eps=1.5, thr=60):
    m = (alpha > thr).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((close, close), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, eps, True)[:, 0, :]; return c.astype(int).tolist()
silh = full[..., 3].copy()
con = {'child': outline(silh, 31, 2.0, 70), 'qmark': None, 'butterfly': None}
q0 = rig['qmark']; con['qmark'] = [[x - q0[0], y - q0[1]] for x, y in outline(qq[..., 3], 3, 1.0, 90)]
bf = cv2.imread(str(A / 'butterfly.png'), cv2.IMREAD_UNCHANGED); con['butterfly'] = outline(bf[..., 3], 9, 1.0, 90)
rig['butterfly'] = [0, 0, bf.shape[1], bf.shape[0]]

# ---------------------------------------------------------------- particles: the Child's own pixels
al = full[..., 3].astype(np.float32) / 255; lum = full[..., :3].max(2).astype(np.float32) / 255
w = (al > .5) * (0.25 + lum ** 1.5); w = w.ravel() / w.sum(); N = 2200
idx = rng.choice(W * H, N, replace=False, p=w); ys, xs = np.divmod(idx, W)
cols = full[ys, xs, :3][:, ::-1]                                   # BGR -> RGB
P = [[int(x), int(y), int(c[0]), int(c[1]), int(c[2]), round(float(rng.random()), 3)] for x, y, c in zip(xs, ys, cols)]
json.dump({'n': N, 'p': P}, open(A / 'particles.json', 'w'), separators=(',', ':'))
json.dump(con, open(A / 'contours.json', 'w'), separators=(',', ':'))
json.dump(rig, open(A / 'rig.json', 'w'), indent=1)

# ---------------------------------------------------------------- table leg (page 3), glow matte; Adaptive Systems card (page 1)
p3 = cv2.imread(str(M / '3.png')); leg = p3[1000:1316, 1578:1658].astype(np.float32)
g = leg[..., 1]; am = np.clip((g - 40) / 110, 0, 1); col = np.clip(leg / np.maximum(am[..., None], 1e-3), 0, 255)
cv2.imwrite(str(A / 'leg.png'), np.dstack([col, am * 255]).astype(np.uint8))
p1 = cv2.imread(str(M / '1.png')); lb = p1[930:1056, 2596:2796].copy()
m = np.zeros(lb.shape[:2], np.uint8); cv2.rectangle(m, (4, 4), (lb.shape[1] - 5, lb.shape[0] - 5), 255, -1)
m = cv2.GaussianBlur(m, (0, 0), 1.5); cv2.imwrite(str(A / 'label.png'), np.dstack([lb, m]))
print('ok', {k: v for k, v in rig.items()}, 'contour points', {k: len(v) for k, v in con.items()})
