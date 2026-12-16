#!/usr/bin/env python3
"""films/onyx/M-12/R4/build_assets.py — every picture the scene loads, cut from ONE declared source page.

Run from the repository root:  python3 films/onyx/M-12/R4/build_assets.py
Source pool: media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png ("Bloated command vs bare lever"), nothing else.
Masks come from SAM 2 through tools/onyx/cut.py's own model function (box + point prompts); hand-placed split
polygons divide the Foreman into body / far arm / near arm / mallet and Builder B into legs / upper body (with his slab).
Everything is saved at page scale 1.0, so a card's page position is its figure_box origin.
The plate is the page with every moving piece painted out (OpenCV Telea inpainting; rough, mostly covered by the cards)."""
import sys, json, os
from pathlib import Path
import numpy as np, cv2
ROOT = Path(__file__).resolve().parents[4]; sys.path.insert(0, str(ROOT / 'tools/onyx'))
from cut import sam2  # the kit's SAM 2 (hiera small, ONNX, CPU)
SEG = Path(__file__).resolve().parent; OUT = SEG / 'assets'; OUT.mkdir(exist_ok=True); CHK = SEG / 'tmp'; CHK.mkdir(exist_ok=True)
PAGE = 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/6.png'
img = cv2.imread(str(ROOT / PAGE)); H, W = img.shape[:2]
recs = []

def fill_holes(m):
    m = m.astype(np.uint8).copy(); ff = np.zeros((H + 2, W + 2), np.uint8); inv = (1 - m).astype(np.uint8)
    cv2.floodFill(inv, ff, (0, 0), 2); return ((inv != 2) | (m > 0)).astype(np.uint8)

def largest(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    return m if n <= 1 else (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)

def poly(pts):
    m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); return m

def mask(name, box, pos, neg=(), keep=True):
    m, iou = sam2(img, box, [list(p) for p in pos], [list(p) for p in neg])
    pad = 0.04 * max(box[2] - box[0], box[3] - box[1]); bm = np.zeros_like(m)
    bm[max(0, int(box[1] - pad)):int(box[3] + pad), max(0, int(box[0] - pad)):int(box[2] + pad)] = 1; m &= bm
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    if keep: m = largest(m)
    return fill_holes(m), dict(box=list(box), pos=[list(p) for p in pos], neg=[list(p) for p in neg], predicted_iou=round(iou, 3))

def save(name, m, rgb=None, prompts=None, method='sam2 (tools/onyx/cut.py model)', pivots=None, note=None, feather=1.4, hard=None):
    """m: 0/1 mask on the page. hard: optional 0/1 mask of edges that are internal cuts (kept sharp)."""
    src = img if rgb is None else rgb
    ys, xs = np.where(m > 0); x0, x1, y0, y1 = max(0, xs.min() - 4), min(W, xs.max() + 5), max(0, ys.min() - 4), min(H, ys.max() + 5)
    a = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), feather).astype(np.int32)
    a = np.minimum(a, cv2.GaussianBlur((cv2.erode(m, np.ones((3, 3), np.uint8)) * 255).astype(np.uint8), (0, 0), feather).astype(np.int32) + 60)
    a[m == 0] = np.minimum(a[m == 0], 90); a = np.clip(a, 0, 255).astype(np.uint8)
    rgba = np.dstack([src, a])[y0:y1, x0:x1]; cv2.imwrite(str(OUT / name), rgba)
    bg = np.zeros_like(rgba[..., :3]); bg[:] = (255, 0, 255); al = rgba[..., 3:4] / 255.0
    cv2.imwrite(str(CHK / ('chk_' + name.replace('.png', '.jpg'))), (rgba[..., :3] * al + bg * (1 - al)).astype(np.uint8))
    r = dict(file=name, source=PAGE, method=method, **(prompts or {}), page_size=[W, H], figure_box=[int(x0), int(y0), int(x1), int(y1)],
             saved_size=[int(x1 - x0), int(y1 - y0)], scale=1.0, pivots=pivots or {}, rights='project-owned figure page')
    if note: r['note'] = note
    recs.append(r); print(name, r['figure_box'])

# ---------------------------------------------------------------- the Foreman (right panel)
fore, pf = mask('foreman', (1680, 500, 2640, 1540), [(2150, 900), (2200, 1300), (2130, 640), (2000, 1070), (2240, 1000)], [(1620, 1300), (1900, 1300)])
mal, pm = mask('mallet', (1680, 1030, 2175, 1215), [(1745, 1120), (1720, 1170), (1880, 1100), (2130, 1068)], [(2040, 1000), (1820, 1230)])
far_poly = [(2076, 855), (2135, 866), (2139, 882), (2112, 930), (2090, 980), (2072, 1015), (2050, 1040), (2032, 1046), (2030, 1080), (2025, 1135),
            (1950, 1135), (1950, 1060), (1970, 1040), (2000, 1015), (2025, 975), (2048, 920), (2067, 875)]
near_poly = [(2175, 855), (2220, 860), (2295, 875), (2297, 895), (2265, 945), (2220, 990), (2175, 1027), (2135, 1052), (2105, 1062), (2100, 1135),
             (2030, 1135), (2032, 1046), (2060, 1035), (2080, 1005), (2105, 980), (2140, 940), (2160, 900)]
fist_far = poly([(1950, 1045), (2035, 1040), (2035, 1135), (1950, 1135)]); fist_near = poly([(2030, 1035), (2105, 1035), (2105, 1135), (2030, 1135)])
person = fore | mal
far = person & poly(far_poly); near = person & poly(near_poly) & (1 - far)
handle_axis = ((1800, 1113), (2165, 1063))
# mallet card: head + handle; the parts of the handle under the fists are repainted as a plain handle so the hands can slide on it
mallet_m = (mal & (1 - far) & (1 - near)).astype(np.uint8)
mal_rgb = img.copy(); hm = np.zeros((H, W), np.uint8)
cv2.line(hm, handle_axis[0], handle_axis[1], 1, 30); hm &= (fist_far | fist_near)
cv2.line(mal_rgb, handle_axis[0], handle_axis[1], (25, 22, 24), 30); cv2.line(mal_rgb, handle_axis[0], handle_axis[1], (40, 70, 118), 20)
cv2.line(mal_rgb, (handle_axis[0][0], handle_axis[0][1] - 5), (handle_axis[1][0], handle_axis[1][1] - 5), (70, 110, 160), 4)
mallet_m = (mallet_m | hm | (poly([(1780, 1098), (2168, 1048), (2170, 1078), (1785, 1128)]) & person)).astype(np.uint8)
mallet_m = largest(mallet_m)
save('mallet.png', mallet_m, rgb=np.where(hm[..., None] > 0, mal_rgb, img), prompts=pm, pivots={'grip': [2036, 1078], 'head': [1745, 1120]},
     note='handle under the two fists repainted as plain handle (cv2.line) so the fists can sit on it in any pose')
save('f_armfar.png', far, prompts=pf, method='sam2 + hand-placed split polygon', pivots={'shoulder': [2105, 866], 'hand': [1992, 1080]})
save('f_armnear.png', near, prompts=pf, method='sam2 + hand-placed split polygon', pivots={'shoulder': [2240, 872], 'hand': [2068, 1080]})
# body: the person minus arms and mallet; where the near arm crossed the shirt / vest / belt, the torso is inpainted
torso_under = poly([(2118, 850), (2300, 870), (2300, 1100), (2172, 1100), (2160, 1050), (2148, 1000)])
left_of_torso = poly([(1990, 830), (2118, 850), (2148, 1000), (2160, 1050), (2080, 1060), (1990, 1060)])
body = (person & (1 - far) & (1 - near) & (1 - mallet_m)).astype(np.uint8)
hole = (near & torso_under).astype(np.uint8)
hole = cv2.dilate(hole, np.ones((5, 5), np.uint8)) & torso_under
# repaint what the arm hid, by hand, in the page's own flat colours (sampled), with ink edges: shirt, the left vest flap, belt, jeans
fill = np.zeros_like(img); fill[:] = (160, 182, 196)                       # shirt in shade (BGR)
cv2.fillPoly(fill, [np.array([(2110, 800), (2170, 800), (2196, 992), (2140, 992)], np.int32)], (48, 84, 150))   # vest flap
for k in range(9):                                                          # the page's hatching, a few ink strokes
    x = 2205 + k * 10; cv2.line(fill, (x, 900 + (k % 3) * 9), (x - 22, 975), (90, 100, 110), 2)
cv2.line(fill, (2124, 860), (2150, 992), (30, 40, 70), 3)
fill[992:1013] = (40, 50, 72); fill[1013:] = (98, 92, 74)                  # belt, jeans
cv2.line(fill, (2170, 800), (2196, 992), (25, 22, 24), 4); cv2.line(fill, (2118, 850), (2148, 1000), (25, 22, 24), 5); cv2.line(fill, (2100, 992), (2300, 992), (25, 22, 24), 4); cv2.line(fill, (2100, 1013), (2300, 1013), (25, 22, 24), 3)
tel = cv2.inpaint(img, hole * 255, 9, cv2.INPAINT_TELEA)
fill = cv2.addWeighted(cv2.GaussianBlur(fill, (0, 0), 1.6), 0.5, tel, 0.5, 0)
rng = np.random.default_rng(6); fill = np.clip(fill.astype(np.int16) + rng.normal(0, 5, fill.shape[:2])[..., None].astype(np.int16), 0, 255).astype(np.uint8)
soft = np.clip(cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 5.0) * 1.6 - 0.3, 0, 1)[..., None]
soft[:858] *= 0.0; soft[858:886] *= np.linspace(0, 1, 28)[:, None, None]
body_rgb = (img * (1 - soft) + fill * soft).astype(np.uint8)
body = largest((body | hole) & (1 - left_of_torso))
save('f_body.png', body, rgb=body_rgb, prompts=pf, method='sam2 + split polygons; torso under the near arm repainted by hand in sampled flat colours with ink edges',
     pivots={'feet_mid': [2240, 1520], 'mouth': [2140, 742], 'shoulder_far': [2105, 866], 'shoulder_near': [2240, 872]})
# the Foreman's own '!' balloon (stays on the plate too; the card only ever scales up over it)
bang, pb = mask('bang', (1680, 220, 2070, 660), [(1880, 400), (1760, 460), (1990, 620)], [(1720, 620), (2050, 250)])
save('bang.png', bang, prompts=pb, pivots={'centre': [1880, 420]})

# ---------------------------------------------------------------- Builder B (left panel, background)
bm_, pbm = mask('builder', (900, 880, 1400, 1430), [(1050, 1000), (1270, 1190), (1000, 1300), (1180, 930), (1250, 1150), (1300, 1160)], [(1330, 1340)])
upper_poly = [(930, 870), (1320, 870), (1405, 1110), (1405, 1285), (1205, 1285), (1165, 1240), (1140, 1185), (1115, 1128), (1050, 1112), (1000, 1100), (955, 1080), (930, 1000)]
bu = (bm_ & poly(upper_poly)).astype(np.uint8); bl = (bm_ & (1 - bu) & (1 - poly([(1158, 1300), (1300, 1300), (1300, 1440), (1158, 1440)]))).astype(np.uint8)
save('b_upper.png', bu, prompts=pbm, method='sam2 + hand-placed split polygon', pivots={'hip': [1045, 1112]})
save('b_legs.png', largest(bl), prompts=pbm, method='sam2 + hand-placed split polygon', pivots={'feet': [1050, 1410]})

# ---------------------------------------------------------------- the Bishop: pointing arm, and his face for the jaw
bish, pbi = mask('bishop', (60, 400, 1030, 1600), [(560, 760), (950, 850), (300, 1200), (800, 960)], [(700, 800), (1000, 1000)])
arm_poly = [(690, 885), (790, 872), (875, 852), (895, 800), (1012, 790), (1015, 845), (965, 905), (905, 962), (860, 992), (790, 1012), (705, 1035), (680, 990)]
arm = (bish & poly(arm_poly)).astype(np.uint8)
save('bishop_arm.png', arm, prompts=pbi, method='sam2 + hand-placed polygon', pivots={'shoulder': [712, 955]})
face = poly([(440, 690), (620, 690), (620, 905), (440, 905)]) & bish
save('bishop_face.png', face, prompts=pbi, method='sam2 + rectangle', pivots={'mouth': [560, 842]}, feather=1.0)

# ---------------------------------------------------------------- the Bishop's thought cloud, emptied of its lettering
cl, pc = mask('cloud', (680, 170, 1390, 700), [(900, 280), (1200, 420), (760, 420), (1000, 600)], [(1300, 690), (700, 680)])
save('cloud.png', cl, prompts=None, method='sam2 (prompts as cloud_blank.png)', pivots={'centre': [1030, 430]})
text = poly([(815, 345), (1220, 345), (1220, 545), (815, 545)]) & cl
L = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
cl_rgb = cv2.inpaint(img, text * 255, 15, cv2.INPAINT_TELEA)
save('cloud_blank.png', cl, rgb=cl_rgb, prompts=pc, method='sam2; the page lettering inpainted (Telea) so new words can be set in it', pivots={'centre': [1030, 430]})

# ---------------------------------------------------------------- plate: the page with every moving piece painted out
lum = L.astype(np.int16)
streak_zone = poly([(1650, 660), (2010, 520), (2010, 1030), (1650, 1060)])
th = cv2.morphologyEx(L, cv2.MORPH_TOPHAT, np.ones((11, 11), np.uint8))
streak = ((th > 20) & (streak_zone > 0)).astype(np.uint8)
impact = poly([(1640, 1030), (1990, 1030), (1990, 1235), (1640, 1235)]) & (1 - fore)
holes = [fore | mal, bm_, arm, impact, cv2.dilate(streak, np.ones((5, 5), np.uint8))]
hole = np.zeros((H, W), np.uint8)
for h in holes: hole |= h
hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
# Telea at full size streaks ink into the hole; fill at 1/6 size instead (soft haze, like the page's dust), then add back paper grain
src = img.copy(); ring = (cv2.dilate(hole, np.ones((61, 61), np.uint8)) > 0) & (L < 135)    # dark ink next to a hole would smear into it
src[ring] = (150, 196, 228)                                                                 # the page's dust colour (BGR), sampled
q = 6; sm = cv2.resize(src, (W // q, H // q), interpolation=cv2.INTER_AREA); hs = (cv2.resize(hole, (W // q, H // q), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8)
fill = cv2.resize(cv2.inpaint(sm, cv2.dilate(hs, np.ones((3, 3), np.uint8)) * 255, 5, cv2.INPAINT_TELEA), (W, H), interpolation=cv2.INTER_CUBIC)
rng = np.random.default_rng(3); grain = cv2.GaussianBlur(rng.normal(0, 7, (H, W)).astype(np.float32), (0, 0), 1.2)[..., None]
fill = np.clip(fill.astype(np.float32) + grain, 0, 255)
soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 4)[..., None]; soft = np.clip(soft * 1.5, 0, 1)
plate = (img * (1 - soft) + fill * soft).astype(np.uint8)
cv2.imwrite(str(OUT / 'plate.jpg'), plate, [cv2.IMWRITE_JPEG_QUALITY, 86])
cv2.imwrite(str(CHK / 'chk_plate.jpg'), cv2.resize(plate, (1440, 810)), [cv2.IMWRITE_JPEG_QUALITY, 85])
recs.append(dict(file='plate.jpg', source=PAGE, method='OpenCV Telea inpainting of the Foreman, mallet, swing streaks, impact splash, Builder B and the Bishop\'s arm',
                 page_size=[W, H], figure_box=[0, 0, W, H], saved_size=[W, H], scale=1.0, rights='project-owned figure page'))
json.dump(recs, open(OUT / 'assets.json', 'w'), indent=1)
print('assets', sum(f.stat().st_size for f in OUT.iterdir()) / 1e6, 'MB')
