#!/usr/bin/env python3
"""films/onyx/M-12/DEC/build_assets.py — the archive forager's and the geometry/matte compositor's pass for DEC.

Every pixel the scene shows comes from three of the film's own pages (media/ch12_THE-BISHOP-vs-THE-FOREMAN, project-owned):
  page 9  (the verdict page)      -> plate9.jpg with both score lettering blocks painted out, score35.png, score92.png
  page 12 (the fallen plaque)     -> plate12.jpg with the plaque face replaced by a bare recess, plaque pieces head/tail chunks
  page 11 (the pragmatic toolbox) -> plate11.jpg, front11.png (the box's front plank, used as the occluder for the new tool)
Lettering is matted by ink colour here (SAM 2 does not separate letters from a drawn sky); the plaque is a hand-placed quad
on the page, split along a seeded jagged line. Coordinates are page pixels (2881x1621). Everything is recorded in
assets/assets.json with page, box/polygon, method and rights, so the provenance chain page -> piece -> tool stays explicit.

  python3 films/onyx/M-12/DEC/build_assets.py [--preview]
"""
import sys, json
from pathlib import Path
import numpy as np, cv2
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[3]
PAGES = REPO / 'media' / 'ch12_THE-BISHOP-vs-THE-FOREMAN'; A = HERE / 'assets'; T = HERE / 'tmp'
A.mkdir(exist_ok=True); T.mkdir(exist_ok=True); PREVIEW = '--preview' in sys.argv
PW = 2000                                         # plate width (page is 2881 wide; the camera never pushes past ~1.5x)
RIGHTS = 'project-owned figure page (ch12), see RIGHTS_SCOPE'
rec = {'pages': 'media/ch12_THE-BISHOP-vs-THE-FOREMAN', 'page_size': [2881, 1621], 'plate_width': PW, 'pieces': {}}

def page(n): return cv2.imread(str(PAGES / f'{n}.png'), cv2.IMREAD_COLOR)
def save_plate(img, name):
    s = PW / img.shape[1]; cv2.imwrite(str(A / name), cv2.resize(img, (PW, round(img.shape[0] * s)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86])
def save_rgba(img, alpha, box, name, scale=1.0):
    x0, y0, x1, y1 = box; rgba = np.dstack([img[y0:y1, x0:x1], alpha[y0:y1, x0:x1]]).copy(); rgba[rgba[..., 3] == 0, :3] = 0
    if scale != 1.0: rgba = cv2.resize(rgba, (round((x1 - x0) * scale), round((y1 - y0) * scale)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(A / name), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9]); return rgba
def fill_holes(m):
    ff = m.copy(); h, w = m.shape; msk = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, msk, (0, 0), 255); return m | (255 - ff)
def fill_small_holes(m, max_area):
    n, lab, st, _ = cv2.connectedComponentsWithStats(255 - m, connectivity=4); out = m.copy()
    for k in range(1, n):
        if st[k, 4] <= max_area: out[lab == k] = 255
    return out
def drop_small(m, min_area):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); out = np.zeros_like(m)
    for k in range(1, n):
        if st[k, 4] >= min_area: out[lab == k] = 255
    return out
def preview(img, alpha, box, name):
    if not PREVIEW: return
    x0, y0, x1, y1 = box; a = alpha[y0:y1, x0:x1, None] / 255.; bg = np.zeros_like(img[y0:y1, x0:x1]); bg[:] = (255, 0, 255)
    cv2.imwrite(str(T / name), (img[y0:y1, x0:x1] * a + bg * (1 - a)).astype(np.uint8))

# ---------- page 9: the two scores, matted by ink colour (fill colour grown into its black outline) ----------
p9 = page(9); b, g, r = [p9[..., i].astype(int) for i in range(3)]; lum = (r * 3 + g * 6 + b) // 10
def letter_mask(fill, box, grow=13, dark=105, min_area=900):
    x0, y0, x1, y1 = box; m = np.zeros(p9.shape[:2], np.uint8); f = np.zeros_like(m); f[y0:y1, x0:x1] = fill[y0:y1, x0:x1].astype(np.uint8) * 255
    f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); f = drop_small(f, min_area // 3)
    near = cv2.dilate(f, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (grow * 2 + 1, grow * 2 + 1)))
    m = ((near > 0) & ((f > 0) | (lum < dark))).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))); m = fill_small_holes(m, 700); m = drop_small(m, min_area)
    m[:y0] = 0; m[y1:] = 0; m[:, :x0] = 0; m[:, x1:] = 0; return m
B35 = (340, 395, 1040, 750)
red = (r > 150) & (r - g > 60) & (r - b > 40); red[665:, 950:] = False          # the FAILURE tag under '35' stays on the plate
m35 = letter_mask(red, B35, dark=72, min_area=250)
B92 = (1885, 350, 2650, 715)
blue = (b > 120) & (b - r > 45)
gold = (r > 190) & (g > 120) & (g < 215) & (b < 95) & (r - b > 120)
pale = np.zeros_like(gold); pale[600:676, 1990:2140] = ((r > 200) & (g > 165) & (b < 150))[600:676, 1990:2140]; gold |= pale   # '(D' is drawn paler
gold[:520] = False; gold[:, 2575:] = False                                          # rays above and right of the lettering
m92 = letter_mask(blue | gold, B92, grow=12, dark=95, min_area=600)
for nm, m, box in (('score35', m35, B35), ('score92', m92, B92)):
    a = cv2.GaussianBlur(m, (3, 3), 0); save_rgba(p9, a, box, nm + '.png', 0.8); preview(p9, a, box, f'chk_{nm}.jpg')
    rec['pieces'][nm] = {'page': 9, 'box': list(box), 'scale': 0.8, 'method': 'ink-colour matte: fill colour grown 12-13 px into dark outline, holes filled', 'rights': RIGHTS}
hole = cv2.dilate(m35 | m92, np.ones((9, 9), np.uint8)); plate9 = cv2.inpaint(p9, hole, 7, cv2.INPAINT_TELEA)
save_plate(plate9, 'plate9.jpg'); rec['pieces']['plate9'] = {'page': 9, 'method': 'page with both scores inpainted (Telea); the sprites always cover the patch', 'rights': RIGHTS}

# ---------- page 12: the plaque 'SLAB: A THING' leaves its stone ----------
p12 = page(12); H, W = p12.shape[:2]
QUAD = np.array([(2345, 895), (2700, 906), (2585, 1405), (2255, 1372)], np.int32)      # the plaque face, page px
qm = np.zeros((H, W), np.uint8); cv2.fillPoly(qm, [QUAD], 255)
# the split line between 'SLAB:' and 'A THING': seeded jagged line across the face at y~1082 (follows the lettering's slant)
rng = np.random.default_rng(43); xs = np.linspace(2225, 2730, 23); ys = 1078 + 6 * (xs - 2470) / 250 + rng.normal(0, 7, xs.size); ys[0] = ys[1]; ys[-1] = ys[-2]
SPLIT = [(int(x), int(y)) for x, y in zip(xs, ys)]
up = np.zeros_like(qm); cv2.fillPoly(up, [np.array(SPLIT + [(2730, 850), (2225, 850)], np.int32)], 255)
head_m = qm & up; tail_m = qm & (255 - up)
PB = (2235, 880, 2715, 1420)                       # common box of all plaque pieces (page px); pieces are saved in this frame
# head: as drawn, and with the colon chiselled off (the retype erases ':' and types '!')
colon = np.zeros_like(qm); cv2.rectangle(colon, (2545, 1005), (2582, 1072), 255, -1)
ink = ((p12[..., :3].astype(int).sum(2) // 3) < 120).astype(np.uint8) * 255
cm = cv2.dilate(colon & ink, np.ones((5, 5), np.uint8)) & colon; head_x = cv2.inpaint(p12, cm, 6, cv2.INPAINT_TELEA)
ha = cv2.GaussianBlur(head_m, (3, 3), 0)
save_rgba(p12, ha, PB, 'head.png'); save_rgba(head_x, ha, PB, 'head_x.png'); preview(p12, ha, PB, 'chk_head.jpg'); preview(head_x, ha, PB, 'chk_headx.jpg')
# tail: the predicate 'A THING' broken into chunks along seeded Voronoi cells (the crumble)
seeds = [(2300, 1150), (2440, 1120), (2600, 1130), (2330, 1300), (2470, 1260), (2560, 1340), (2400, 1370)]
yy, xx = np.mgrid[0:H, 0:W]; sub = (slice(PB[1], PB[3]), slice(PB[0], PB[2]))
d = np.stack([(xx[sub] - sx) ** 2 + (yy[sub] - sy) ** 2 for sx, sy in seeds]); lab = d.argmin(0)
chunks = []
for k, (sx, sy) in enumerate(seeds):
    cmk = np.zeros_like(qm); cmk[sub] = ((lab == k) * 255).astype(np.uint8); cmk &= tail_m
    if cmk.sum() == 0: continue
    ys_, xs_ = np.nonzero(cmk); cx, cy = float(xs_.mean()), float(ys_.mean())
    a = cv2.GaussianBlur(cv2.erode(cmk, np.ones((3, 3), np.uint8)), (3, 3), 0)
    save_rgba(p12, a, PB, f'chunk{k}.png'); chunks.append({'file': f'chunk{k}.png', 'centroid': [round(cx), round(cy)], 'area': int((cmk > 0).sum())})
area_q, area_h, area_t = int((qm > 0).sum()), int((head_m > 0).sum()), int((tail_m > 0).sum())
rec['pieces']['plaque'] = {'page': 12, 'quad': QUAD.tolist(), 'frame_box': list(PB), 'split': SPLIT, 'head': 'head.png', 'head_retyped': 'head_x.png',
    'chunks': chunks, 'area': {'plaque': area_q, 'head': area_h, 'tail': area_t, 'chunks': sum(c['area'] for c in chunks)},
    'head_centroid': [round(float(np.nonzero(head_m)[1].mean())), round(float(np.nonzero(head_m)[0].mean()))],
    'method': 'hand-placed quad on page 12 (the inscribed face), split on a seeded jagged line; tail in 7 Voronoi chunks; colon chiselled out by inpaint for head_x', 'rights': RIGHTS}
# the Foreman on page 12: SAM 2 (the kit's cut.sam2), body run + hip-rule run unioned; painted out of the plate so he can step
sys.path.insert(0, str(REPO / 'tools' / 'onyx')); from cut import sam2  # noqa: E402
FBOX = (500, 280, 1270, 1510)
FPOS = [(905, 679), (864, 1152), (1142, 1379), (617, 1420), (967, 340), (658, 864), (1180, 700)]; FNEG = [(617, 370), (401, 679), (1276, 1142), (1440, 720), (473, 1111), (1100, 450)]
m1, iou1 = sam2(p12, FBOX, FPOS, FNEG); n_, lab_, st_, _ = cv2.connectedComponentsWithStats(m1, 8); m1 = (lab_ == 1 + np.argmax(st_[1:, 4])).astype(np.uint8)
m2, iou2 = sam2(p12, (640, 815, 745, 1085), [(690, 960), (665, 1040), (712, 880)], [(600, 900)])
fmask = cv2.morphologyEx(m1 | m2, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) * 255
fa_ = cv2.GaussianBlur(fmask, (3, 3), 0); save_rgba(p12, fa_, FBOX, 'foreman12.png', 0.7); preview(p12, fa_, FBOX, 'chk_foreman12.jpg')
rec['pieces']['foreman12'] = {'page': 12, 'box': list(FBOX), 'scale': 0.7, 'method': 'SAM 2 hiera-small: box + 7 pos + 6 neg (body, iou %.3f) U box + 3 pos + 1 neg (hip rule, iou %.3f), largest part, closed 5 px' % (iou1, iou2), 'rights': RIGHTS}
p12_fx = cv2.inpaint(p12, cv2.dilate(fmask, np.ones((11, 11), np.uint8)), 9, cv2.INPAINT_TELEA)       # plate under the Foreman (rough; he covers it)
# the recess left on the stone once the face has gone: the stone's own texture, darkened, with a cast shadow from the rim
face = qm > 0; plate12 = p12_fx.copy().astype(np.float32)
tex = np.empty_like(p12, dtype=np.float32); tex[:] = np.median(p12[face], axis=0)
tex += cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 22)[..., None] * 160   # broad mottling
noise = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 3) * 14
rec_col = tex * 0.52 + np.array([18, 22, 30], np.float32); rec_col += noise[..., None]
dist = cv2.distanceTransform(qm, cv2.DIST_L2, 5); rim = np.clip(1 - dist / 38, 0, 1)
shadow = 1 - 0.45 * np.clip(1 - cv2.distanceTransform(cv2.copyMakeBorder(qm, 0, 0, 0, 0, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5) / 60, 0, 1)
rec_col *= shadow[..., None]; rec_col = rec_col * (1 - 0.35 * rim[..., None])
plate12[face] = rec_col[face]
edge = cv2.morphologyEx(qm, cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8)) > 0; plate12[edge] = plate12[edge] * 0.25
plate12 = np.clip(plate12, 0, 255).astype(np.uint8); save_plate(plate12, 'plate12.jpg')
if PREVIEW: cv2.imwrite(str(T / 'chk_recess.jpg'), plate12[850:1500, 2200:2800])
rec['pieces']['plate12'] = {'page': 12, 'method': 'page with the plaque face replaced by a darkened recess of the stone\'s own blurred texture (invented, labelled)', 'rights': RIGHTS}

# ---------- page 11: the toolbox; its front plank is cut out as the occluder ----------
p11 = page(11); save_plate(p11, 'plate11.jpg')
FRONT = np.array([(1360, 1182), (1470, 1170), (1560, 1162), (1650, 1152), (1700, 1146), (1735, 1140), (1735, 1420), (1360, 1420)], np.int32)
fm = np.zeros(p11.shape[:2], np.uint8); cv2.fillPoly(fm, [FRONT], 255); fa = cv2.GaussianBlur(fm, (3, 3), 0); FB = (1355, 1130, 1740, 1425)
save_rgba(p11, fa, FB, 'front11.png'); preview(p11, fa, FB, 'chk_front.jpg')
rec['pieces']['front11'] = {'page': 11, 'polygon': FRONT.tolist(), 'box': list(FB), 'method': 'hand-placed polygon on the box front (occluder only)', 'rights': RIGHTS}
rec['pieces']['plate11'] = {'page': 11, 'method': 'page as drawn', 'rights': RIGHTS}
json.dump(rec, open(A / 'assets.json', 'w'), indent=1); print(json.dumps(rec['pieces']['plaque']['area']))
