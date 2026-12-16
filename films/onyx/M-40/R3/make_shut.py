#!/usr/bin/env python3
"""Repair pass, page 7 (run from the repo root): jovial_shut.png, the Jovial Man's mouth CLOSED, as a small RGBA patch in page pixels.
The page draws him mid-laugh, so the stop could never reach his face. Here the open mouth (cavity, teeth, tongue: found by colour
inside an ellipse, then its hull) is filled with skin interpolated column by column between the upper lip and the chin, the chin
and lower face are lifted a little (a smooth vertical displacement, none at the cheeks' outer contour), and a closed, still-smiling
lip line is inked in the page's own dark. The scene lays it over his head layer when his laugh breaks off (shut() in scene.js)."""
import json, numpy as np, cv2
S = 'films/onyx/M-40/R3/assets/'; page = cv2.imread('media/ch40_THE-MONAD-vs-THE-CACOPHONY/7.png')
X0, Y0, X1, Y1 = 460, 470, 730, 760
PAD = 60; c = page[Y0:Y1 + PAD, X0:X1].copy(); h, w = Y1 - Y0, X1 - X0
g = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY); hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV)
zone = np.zeros(g.shape, np.uint8); cv2.ellipse(zone, (588 - X0, 570 - Y0), (72, 46), 0, 0, 360, 1, -1)
m = (((g < 80) | ((hsv[..., 1] < 60) & (hsv[..., 2] > 170)) | (((hsv[..., 0] > 140) | (hsv[..., 0] < 10)) & (hsv[..., 1] > 40))) & (zone > 0)).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(m); k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
hull = cv2.convexHull(np.argwhere(lab == k)[:, ::-1].astype(np.int32)); hole = np.zeros_like(m); cv2.fillPoly(hole, [hull], 1)
hole = cv2.dilate(hole, np.ones((5, 5), np.uint8))
f = c.astype(np.float32)
ys, xs = np.where(hole); ya, yb = ys.min(), ys.max(); xa, xb = xs.min(), xs.max()
# skin with the page's own print texture: the chin just below the mouth (page 535..650 x 618..672), stretched over the hole
chin = page[618:672, 535:650].astype(np.float32)
skin = cv2.resize(chin, (xb - xa + 1, yb - ya + 1), interpolation=cv2.INTER_CUBIC)
skin += (np.array([132, 138, 162.]) - skin.mean((0, 1))) * np.linspace(.8, 0, yb - ya + 1)[:, None, None]   # shadow under the nose
full = f.copy(); full[ya:yb + 1, xa:xb + 1] = skin
dist = cv2.distanceTransform(hole, cv2.DIST_L2, 5); full *= (1 - .18 * np.exp(-dist / 5))[..., None]    # the lips' own shade at the rim
a = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2.0)[..., None]; a = np.maximum(a, hole[..., None])
f = f * (1 - a) + full * a
f = np.clip(f, 0, 255)
# lift the chin a little: lower face moves up by up to D px, none at the cheeks' outer contour or above the lip
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X = xx + X0; Y = yy + Y0
sm = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
D = 26.0; d = D * sm((X - 480) / 70) * sm((715 - X) / 60) * sm((Y - 545) / 30)
o8 = cv2.remap(f, xx, yy + d, cv2.INTER_LINEAR).astype(np.uint8)
pts = np.array([[524, 548], [548, 556], [578, 560], [608, 558], [633, 551], [654, 541]], np.float32) - [X0, Y0]   # the closed lip line
for i in range(len(pts) - 1): cv2.line(o8, tuple(np.round(pts[i] * 4).astype(int)), tuple(np.round(pts[i + 1] * 4).astype(int)), (24, 16, 22), (3, 5, 6, 5, 3)[i], cv2.LINE_AA, shift=2)
cv2.polylines(o8, [np.round((pts[1:5] + [2, 12]) * 4).astype(np.int32)], False, (88, 74, 104), 3, cv2.LINE_AA, shift=2)   # shade of the lower lip
for p, q in ((pts[0], [-6, -5]), (pts[-1], [6, -6])):          # the smile's corners
    cv2.line(o8, tuple(np.round(p * 4).astype(int)), tuple(np.round((p + q) * 4).astype(int)), (24, 16, 22), 4, cv2.LINE_AA, shift=2)
alpha = np.zeros((h, w), np.float32); cv2.ellipse(alpha, (590 - X0, 590 - Y0), (112, 112), 0, 0, 360, 1.0, -1)
alpha = cv2.GaussianBlur(alpha, (0, 0), 8)
cv2.imwrite(S + 'jovial_shut.png', np.dstack([o8, (np.clip(alpha, 0, 1) * 255).astype(np.uint8)]))
cv2.imwrite('films/onyx/M-40/R3/tmp/shut_check.jpg', cv2.resize(np.hstack([page[Y0:Y1, X0:X1], o8]), None, fx=2, fy=2))
L = json.load(open(S + 'assets.json')); L = [r for r in L if r['file'] != 'jovial_shut.png']
L.append(dict(file='jovial_shut.png', source='media/ch40_THE-MONAD-vs-THE-CACOPHONY/7.png',
              method='make_shut.py: open mouth filled with interpolated skin, chin lifted 26 px, closed lip line inked (a hand-made edit of the page, not a drawing from it)',
              page_size=[2881, 1621], figure_box=[X0, Y0, X1, Y1], scale=1.0))
json.dump(L, open(S + 'assets.json', 'w'), indent=1); print('ok')
