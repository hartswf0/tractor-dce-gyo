# Usage (from the repository root): python3 films/onyx/M-31/R0/paintout.py media/ch31_THE-POPULIST-vs-THE-HEGEMON/1.png films/onyx/M-31/R0/assets/page1.jpg TMP/preview.jpg TMP/mask.png
# Paint the armband insignia out of page 1 by exemplar-based fill (Criminisi-style), drawing only from
# the figure's own monochrome jacket. Writes the full page as JPEG q88 and a 2x preview of the area.
import cv2, numpy as np, sys
src, out, prev, maskout = sys.argv[1:5]
im = cv2.imread(src)
X0, Y0, X1, Y1 = 1300, 690, 1720, 1080                 # working window (page px)
W = im[Y0:Y1, X0:X1].copy()
f = W.astype(np.int16); b, g, r = f[..., 0], f[..., 1], f[..., 2]
red = ((r - np.maximum(g, b)) > 40).astype(np.uint8) * 255
cnts, _ = cv2.findContours(red, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
big = max(cnts, key=cv2.contourArea)                     # the red ring around the disc
(cx, cy), rad = cv2.minEnclosingCircle(big)
print('ring centre page', cx + X0, cy + Y0, 'radius', rad)
yy, xx = np.mgrid[:W.shape[0], :W.shape[1]]
near = ((xx - cx) ** 2 + (yy - cy) ** 2) < (rad + 30) ** 2
mask = np.zeros(red.shape, np.uint8); cv2.circle(mask, (int(cx), int(cy)), int(rad + 6), 255, -1)
mask |= (red & (near * 255).astype(np.uint8))
mask = cv2.dilate(mask, np.ones((7, 7), np.uint8), iterations=1)
gray = cv2.cvtColor(W, cv2.COLOR_BGR2GRAY).astype(np.float32)
hsv = cv2.cvtColor(W, cv2.COLOR_BGR2HSV)
mono = (hsv[..., 1] < 40) & (mask == 0)                 # donor pixels: the figure's own monochrome print
P = 11; h = P // 2
known = (mask == 0)
img = gray.copy(); img[~known] = 0
# donor validity: a patch whose every pixel is known and monochrome, and not too far from the hole
ok = cv2.erode(mono.astype(np.uint8), np.ones((P, P), np.uint8)) > 0
ok &= (((xx - cx) ** 2 + (yy - cy) ** 2) < (rad + 150) ** 2)
conf = known.astype(np.float32)
it = 0
while (~known).any():
    it += 1
    kn = known.astype(np.uint8)
    front = (cv2.dilate(1 - kn, np.ones((3, 3), np.uint8)) > 0) & known
    front = cv2.dilate(front.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~known
    ys, xs = np.nonzero(front)
    # priority: confidence of the neighbourhood x a little structure (gradient of the known image)
    C = cv2.boxFilter(conf, -1, (P, P), normalize=True)
    gx = cv2.Sobel(img * known, cv2.CV_32F, 1, 0); gy = cv2.Sobel(img * known, cv2.CV_32F, 0, 1)
    G = cv2.boxFilter(np.hypot(gx, gy) * known, -1, (P, P)) / 255.0
    pr = C[ys, xs] * (0.2 + G[ys, xs])
    j = int(np.argmax(pr)); py, px = ys[j], xs[j]
    py = min(max(py, h), img.shape[0] - h - 1); px = min(max(px, h), img.shape[1] - h - 1)
    tpl = img[py - h:py + h + 1, px - h:px + h + 1]
    tm = known[py - h:py + h + 1, px - h:px + h + 1].astype(np.float32)
    sc = cv2.matchTemplate(img, tpl, cv2.TM_SQDIFF, mask=tm)
    valid = ok[h:h + sc.shape[0], h:h + sc.shape[1]]
    sc = np.where(valid, sc, np.inf)
    sy, sx = np.unravel_index(np.argmin(sc), sc.shape)
    src_p = img[sy:sy + P, sx:sx + P]
    tgt = (~known[py - h:py + h + 1, px - h:px + h + 1])
    img[py - h:py + h + 1, px - h:px + h + 1][tgt] = src_p[tgt]
    conf[py - h:py + h + 1, px - h:px + h + 1][tgt] = C[py, px]
    known[py - h:py + h + 1, px - h:px + h + 1][tgt] = True
print('iterations', it)
# blend the filled monochrome into the page with a narrow feather on the hole's edge only
soft = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 1.5); soft = np.clip(soft * 1.4, 0, 1)
Wf = W.astype(np.float32)
for ch in range(3): Wf[..., ch] = Wf[..., ch] * (1 - soft) + img * soft
im[Y0:Y1, X0:X1] = np.clip(Wf, 0, 255).astype(np.uint8)
cv2.imwrite(out, im, [cv2.IMWRITE_JPEG_QUALITY, 88])
c = im[700:1050, 1300:1750]; cv2.imwrite(prev, cv2.resize(c, (900, 700), interpolation=cv2.INTER_CUBIC))
full = np.zeros(im.shape[:2], np.uint8); full[Y0:Y1, X0:X1] = mask; cv2.imwrite(maskout, full)
print('mask px', int((mask > 0).sum()), 'bbox page', [a + o for a, o in zip(cv2.boundingRect(mask), (X0, Y0, 0, 0))])
# the red spray streak just outside the jacket edge (against the blurred crowd): Telea fill from the background
im2 = cv2.imread(out)
f2 = im2[800:840, 1570:1640].astype(np.int16)
st = (((f2[..., 2] - np.maximum(f2[..., 1], f2[..., 0])) > 60)).astype(np.uint8) * 255
st = cv2.dilate(st, np.ones((5, 5), np.uint8))
m2 = np.zeros(im2.shape[:2], np.uint8); m2[800:840, 1570:1640] = st
print('streak px', int((st > 0).sum()))
im2 = cv2.inpaint(im2, m2, 5, cv2.INPAINT_TELEA)
cv2.imwrite(out, im2, [cv2.IMWRITE_JPEG_QUALITY, 88])
c = im2[700:1050, 1300:1750]; cv2.imwrite(prev, cv2.resize(c, (900, 700), interpolation=cv2.INTER_CUBIC))
cv2.imwrite(maskout, cv2.bitwise_or(cv2.imread(maskout, 0), m2))
