#!/usr/bin/env python3
"""M-42 R0 asset builder (run from the repository root after the cut.py calls listed in RUN.md).

Makes the two plates the scene stands on, from the film's own pages, and records what was painted out:
  assets/hall_plate.jpg  page 3 panel interior (page px 412,266 - 2468,1208), with the R1 speech balloon and the five
                         cut puppets (troublemaker, glass, drinker, bowtie, rightman) inpainted (OpenCV Telea) so they can move.
  assets/shot2_plate.jpg page 2 panel (page px 0,122 - 2881,1495) with the balloon's printed words whited out; the
                         scene letters the words actually spoken into that balloon, on their cue.
It also fills the see-through wine-glass hole in troublemaker.png so the inpainted plate does not show through it.
Writes assets/plates.json (source page, crop box, what was painted out, method)."""
import json, cv2, numpy as np
from pathlib import Path
R = Path('films/onyx/M-42/R0'); A = R / 'assets'; M = Path('media/ch42_THE-WARRIOR-vs-THE-TROUBLEMAKER')
cuts = {c['file']: c for c in json.load(open(A / 'assets.json'))}

def fill_holes(m):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = np.zeros_like(m, np.uint8); cv2.drawContours(out, cs, -1, 1, -1); return out

# 1 · troublemaker: close the glass-bowl hole in the alpha
p = A / 'troublemaker.png'; im = cv2.imread(str(p), cv2.IMREAD_UNCHANGED)
a = im[..., 3]; solid = fill_holes(a > 127); hole = (solid > 0) & (a < 128)
im[..., 3] = np.where(hole, 255, a); cv2.imwrite(str(p), im)

# 2 · hall plate from page 3
pg = cv2.imread(str(M / '3.png')); H, W = pg.shape[:2]; x0, y0, x1, y1 = 412, 266, 2468, 1208
hole = np.zeros((H, W), np.uint8)
for f in ['troublemaker.png', 'glass.png', 'drinker.png', 'bowtie.png', 'rightman.png', 'redwoman.png', 'suitman.png']:
    c = cuts[f]; fx0, fy0, fx1, fy1 = c['figure_box']; al = cv2.imread(str(A / f), cv2.IMREAD_UNCHANGED)[..., 3]
    al = cv2.resize(al, (fx1 - fx0, fy1 - fy0)); hole[fy0:fy1, fx0:fx1] |= (al > 40).astype(np.uint8)
# the R1 balloon 'Why fight when you can invite yourself to dinner?': bright component around its text, holes filled, outline included
bx0, by0, bx1, by1 = 1520, 290, 2140, 600
reg = pg[by0:by1, bx0:bx1]; bright = (reg.min(axis=2) > 200).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(bright); k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
bal = fill_holes(lab == k); bal = cv2.dilate(bal, np.ones((19, 19), np.uint8))
bal = cv2.dilate(bal, np.ones((25, 25), np.uint8))
# the hall's back wall is near-symmetric about page x ~1440 (centre arch): fill the balloon with the mirrored wall, feathered
AX = 1440; bm = np.zeros((H, W), np.float32); bm[by0:by1, bx0:bx1] = bal; bm = cv2.GaussianBlur(bm, (0, 0), 9)
ys_, xs_ = np.where(bm > 0.002); src = pg[ys_, 2 * AX - xs_].astype(np.float32); w_ = bm[ys_, xs_][:, None]
pg[ys_, xs_] = (pg[ys_, xs_] * (1 - w_) + src * w_).astype(np.uint8)
hole[455:575, 1490:1660] = 1   # the balloon's thin tail and its specks, between his head and the wall
hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
crop = pg[y0:y1, x0:x1].copy(); hc = hole[y0:y1, x0:x1]
s = 1600 / crop.shape[1]; sm = cv2.resize(crop, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
hs = cv2.resize(hc, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST)
plate = cv2.inpaint(sm, hs, 9, cv2.INPAINT_TELEA)
cv2.imwrite(str(A / 'hall_plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 88])

# 3 · shot 2 plate from page 2: white out the printed balloon words
pg2 = cv2.imread(str(M / '2.png')); c0, r0, c1, r1 = 0, 122, 2881, 1495
bx0, by0, bx1, by1 = 1740, 195, 2535, 585
reg = pg2[by0:by1, bx0:bx1]; bright = (reg.min(axis=2) > 185).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(bright); k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
inner = fill_holes(lab == k); inner = cv2.erode(inner, np.ones((5, 5), np.uint8))   # stay inside the black outline
inner = cv2.erode(inner, np.ones((9, 9), np.uint8)); reg[inner.astype(bool)] = np.median(reg[(lab == k)], axis=0).astype(np.uint8)
pg2[by0:by1, bx0:bx1] = reg
sh = pg2[r0:r1, c0:c1]; s2 = 2200 / sh.shape[1]; sh = cv2.resize(sh, None, fx=s2, fy=s2, interpolation=cv2.INTER_AREA)
cv2.imwrite(str(A / 'shot2_plate.jpg'), sh, [cv2.IMWRITE_JPEG_QUALITY, 88])
# balloon interior box in shot2_plate px, for lettering
ys, xs = np.where(inner > 0)
json.dump({
  'hall_plate.jpg': dict(source=str(M / '3.png'), crop=[x0, y0, x1, y1], scale=round(s, 5), size=[plate.shape[1], plate.shape[0]], method='OpenCV inpaint TELEA r=9',
                         painted_out=['speech balloon (R1 line) page px ~1520,290-2140,600', 'troublemaker.png', 'glass.png', 'drinker.png', 'bowtie.png', 'rightman.png', 'redwoman.png', 'suitman.png']),
  'shot2_plate.jpg': dict(source=str(M / '2.png'), crop=[c0, r0, c1, r1], scale=round(s2, 5), size=[sh.shape[1], sh.shape[0]], method='balloon interior whited out (printed text removed); scene letters the spoken line',
                          balloon_inner_page_px=[int(bx0 + xs.min()), int(by0 + ys.min()), int(bx0 + xs.max()), int(by0 + ys.max())]),
}, open(A / 'plates.json', 'w'), indent=1)
print(open(A / 'plates.json').read())
