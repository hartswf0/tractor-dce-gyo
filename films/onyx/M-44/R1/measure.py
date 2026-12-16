#!/usr/bin/env python3
"""films/onyx/M-44/R1/measure.py — the geometry researcher's records for this round (SCION 64).

Run from the repository root:  python3 films/onyx/M-44/R1/measure.py
Reads the figure pages and the cuts made by tools/onyx/cut.py, and writes:
  assets/fits.json   contour samples (page pixels), the arrow's tracked flight (screen pixels, one sample per frame),
                     every displayed guide with its fit method, coefficients and residuals, and camera/uncertainty notes
  assets/*.png|jpg   cleaned cut-outs (alpha limited to a band around the measured contour) and two background crops
Nothing here is random; re-running gives the same files."""
import json, math
from pathlib import Path
import numpy as np, cv2

REPO = Path(__file__).resolve().parents[4]
SEG = Path(__file__).resolve().parent
A = SEG / 'assets'
PAGES = REPO / 'media/ch44_THE-VICTOR-vs-THE-DEVIL'
page = lambda n: cv2.imread(str(PAGES / f'{n}.png'))
lum = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)

def interp(pts, x):  # piecewise-linear guess through eyeballed points (x ascending)
    xs, ys = zip(*pts); return float(np.interp(x, xs, ys))

def polyfit(xs, ys, deg):
    c = np.polyfit(xs, ys, deg); r = np.array(ys) - np.polyval(c, xs)
    return [float(v) for v in c], [round(float(v), 2) for v in r], round(float(np.sqrt(np.mean(r ** 2))), 2), round(float(np.max(np.abs(r))), 2)

out = {'units': 'page pixels of the 2881x1621 figure pages unless a record says screen', 'records': {}}

# ---------- 1. the bow (page 3): a static drawn outline, held by a hand ----------
p3 = page(3); L3 = cv2.GaussianBlur(lum(p3), (0, 0), 1.0)
eyeball = [(1559, 786), (1575, 789), (1600, 802), (1625, 830), (1650, 865), (1675, 890), (1700, 905), (1725, 920), (1745, 930)]
hand_tip = [(1559, 786), (1567, 787), (1575, 789), (1583, 792), (1591, 796), (1600, 802)]   # string and stave converge here: picked by eye on a 4x crop
auto = []
for x in range(1606, 1746, 4):
    g = interp(eyeball, x); ys = np.arange(int(g) - 8, int(g) + 9); col = L3[ys, x]
    thr = (col.min() + np.median(L3[int(g) - 25:int(g) + 25, x])) / 2; w = np.clip(thr - col, 0, None)
    auto.append((x, round(float((ys * w).sum() / w.sum()), 1)))
bow = hand_tip + auto
bx, by = zip(*bow)
c2, r2, rms2, mx2 = polyfit(bx, by, 2)
# competing family: a parabola fitted only on the lower two thirds (grip side), extended to the tip
lo = [(x, y) for x, y in bow if x >= 1640]; c2l, _, rms2l, _ = polyfit(*zip(*lo), 2)
r2l = [round(float(y - np.polyval(c2l, x)), 2) for x, y in bow]
c3, r3, rms3, mx3 = polyfit(bx, by, 3)
out['records']['bow'] = {
    'source': 'media/ch44_THE-VICTOR-vs-THE-DEVIL/3.png', 'evidence_type': 'static outline (drawn); the curve is not observed in motion',
    'context': 'held at the grip by the Victor\'s left hand; string from the upper tip runs behind his forearm. The lower limb is hidden by the hand and kilt on the page.',
    'camera': 'drawn view, roughly frontal to the figure; the bow plane is not known, so the screen curve is a projection of an unknown 3D shape',
    'samples_method': 'x 1559-1600 picked by eye on a 4x crop (string and stave touch there); x 1606-1742 every 4 px: darkness-weighted centroid of the stave band within +-8 px of an eyeballed guide, page blurred sigma 1',
    'samples': [list(p) for p in bow],
    'guides': {
        'parabola_all': {'family': 'parabola y = a x^2 + b x + c', 'method': 'least squares on all samples, vertical residuals', 'coef': c2, 'residuals': r2, 'rms': rms2, 'max_abs': mx2},
        'parabola_grip_extended': {'family': 'parabola', 'method': 'least squares on samples with x >= 1640 (grip side), extended to the tip', 'coef': c2l, 'residuals': r2l, 'rms_fit_part': rms2l,
                                   'tip_miss': r2l[0]},
        'cubic_all': {'family': 'cubic (allows an inflection)', 'method': 'least squares, all samples', 'coef': c3, 'residuals': r3, 'rms': rms3, 'max_abs': mx3},
    },
    'uncertainty': 'about +-2 px from drawing line width; the tip samples are hand-picked',
}

# ---------- 2. the rope (page 5): a static drawn outline of a strand cut at the sword's strike ----------
p5 = page(5); L5 = cv2.GaussianBlur(lum(p5), (0, 0), 1.5)
rope_eye = [(1010, 790), (1040, 750), (1065, 700), (1095, 650), (1130, 600), (1165, 560), (1200, 530), (1250, 505), (1300, 480), (1350, 460), (1400, 440), (1450, 420), (1500, 395), (1550, 375), (1600, 355)]  # (y, x)
rope = []
for y in range(1010, 1601, 10):
    g = interp(rope_eye, y); xs = np.arange(int(g) - 45, int(g) + 46); row = L5[y, xs]
    w = np.clip(row - (row.max() * .55), 0, None)
    if w.sum() > 0: rope.append((round(float((xs * w).sum() / w.sum()), 1), y))
rx, ry = zip(*rope)
# the strand is steep, so fit x as a function of y (horizontal residuals)
k2, q2, rmsr, mxr = polyfit(ry, rx, 2)
k1, q1, rms1, mx1 = polyfit(ry, rx, 1)
out['records']['rope'] = {
    'source': 'media/ch44_THE-VICTOR-vs-THE-DEVIL/5.png', 'evidence_type': 'static outline (drawn) of something the drawing shows in motion: the lower strand just cut at the strike',
    'context': 'upper end at the spark where the sword meets the rope (about 800,975); lower end leaves the page. Cause on the page: severed and falling, so neither a hanging chain at rest nor a thrown path.',
    'camera': 'drawn view; the strand may also curve toward or away from the viewer, which the outline cannot show',
    'samples_method': 'every 10 px of y from 1010 to 1600: brightness-weighted centroid of pixels above 55% of the row maximum within +-45 px of an eyeballed guide (the rope glows on both edges), page blurred sigma 1.5',
    'samples': [list(p) for p in rope],
    'guides': {
        'parabola_x_of_y': {'family': 'parabola x = a y^2 + b y + c', 'method': 'least squares, horizontal residuals', 'coef': k2, 'residuals': q2, 'rms': rmsr, 'max_abs': mxr},
        'line_x_of_y': {'family': 'straight line', 'method': 'least squares', 'coef': k1, 'residuals': q1, 'rms': rms1, 'max_abs': mx1},
    },
    'uncertainty': 'about +-4 px (glow is wide and twisted)',
}

# ---------- 3. the arrow (page 1 cut-out) through six axe heads (page 2 cut-out): a tracked trajectory in OUR animation ----------
# Screen-space side view (the camera is placed perpendicular to the row; no perspective). The axe eyes are placed on a line
# y = EYE_Y at the x below: that collinearity is a construction of this scene, like a row of axes set in one trench.
EYE_Y = 318.0; EYES = [250, 390, 530, 670, 810, 950]
# Flight: integrated per frame from a launch, constant pull g (px/s^2) with light drag; not drawn as an arc.
fps = 24; T0 = 0.55; x0, y0 = -140.0, 384.0; vx0 = 1700.0; vy0 = -336.0; g = 760.0; drag = 0.05
sub = 20; dt = 1 / (fps * sub); x, y, vx, vy = x0, y0, vx0, vy0; flight = []; t = 0.0; WALL = 1150.0; hit = None
for f in range(0, 40):
    flight.append({'t': round(T0 + t, 4), 'x': round(x, 2), 'y': round(y, 2), 'ang': round(math.atan2(vy, vx), 4)})
    if hit: break
    for _ in range(sub):
        vx -= drag * vx * dt; vy += g * dt - drag * vy * dt; x += vx * dt; y += vy * dt; t += dt
        if x >= WALL and not hit:
            hit = {'t': round(T0 + t, 4), 'x': round(x, 2), 'y': round(y, 2), 'ang': round(math.atan2(vy, vx), 4)}; break
# where the flight crosses each eye
def y_at(xq):
    for a, b in zip(flight, flight[1:] + [hit]):
        if a['x'] <= xq <= b['x']: u = (xq - a['x']) / (b['x'] - a['x']); return a['y'] + u * (b['y'] - a['y'])
cross = [round(y_at(e) - EYE_Y, 2) for e in EYES]
samples = [p for p in flight if p['x'] > -20] + [hit]
line_res = [round(p['y'] - EYE_Y, 2) for p in samples]
out['records']['arrow'] = {
    'source': 'arrow cut from media/.../1.png, axe heads cut from media/.../2.png; the flight is simulated by measure.py (synthetic motion, not footage)',
    'evidence_type': 'moving trajectory (tracked once per frame, 1/24 s), screen space',
    'context': f'launched at t={T0}s from off screen left; constant downward pull {g} px/s^2 and drag {drag}/s; strikes the wall at x={WALL}',
    'camera': 'side view, orthographic by construction (the row is drawn at one scale); a real camera at an angle would bend or straighten this curve',
    'eyes': {'y': EYE_Y, 'x': EYES, 'radius_px_screen': 19, 'flight_offset_at_eyes': cross},
    'flight': flight, 'hit': hit,
    'guides': {'line_through_eyes': {'family': 'straight line y = const', 'method': 'line through the six eye centres (exact: they were placed on it)', 'coef': [EYE_Y],
                                     'residuals_of_flight_samples': line_res, 'miss_at_wall': round(hit['y'] - EYE_Y, 2)}},
}

# ---------- cleaned cut-outs ----------
def band_mask(shape, poly, half, off):
    m = np.zeros(shape, np.uint8); pts = np.array([[x - off[0], y - off[1]] for x, y in poly], np.int32)
    cv2.polylines(m, [pts], False, 255, thickness=int(half * 2)); return m
def clean(name, poly_page, half, recs, extra=None):
    rec = next(r for r in recs if r['file'] == name); fx, fy = rec['figure_box'][:2]; s = rec['scale']
    im = cv2.imread(str(A / name), cv2.IMREAD_UNCHANGED); poly = [((x - fx) * s, (y - fy) * s) for x, y in poly_page]
    m = band_mask(im.shape[:2], poly, half * s, (0, 0))
    if extra is not None: m = np.maximum(m, extra(im.shape[:2], s, fx, fy))
    m = cv2.GaussianBlur(m, (0, 0), 1.2); im[..., 3] = np.minimum(im[..., 3], m); cv2.imwrite(str(A / name), im)
    rec['post'] = f'alpha limited to a {half}px band around the measured contour (measure.py)'
recs = json.load(open(A / 'assets.json'))
if not any(r.get('post') for r in recs if r['file'] == 'bow.png'):
    clean('bow.png', bow + [(1760, 936), (1790, 950)], 7.5, recs)
    clean('rope.png', [(x, y) for x, y in rope] + [(330, 1621)], 30, recs, None)
    # arrow: keep a band along the shaft axis (fletching end to the shaft's end) and the flame around the fletching
    def flame(shape, s, fx, fy):
        m = np.zeros(shape, np.uint8); cv2.ellipse(m, (int((405 - fx) * s), int((1050 - fy) * s)), (70, 105), 20, 0, 360, 255, -1); return m
    clean('arrow.png', [(430, 975), (262, 1338)], 26, recs, flame)
    # axe: remove the haft below the eye (the arrow must pass through the eye along the haft's axis)
    rec = next(r for r in recs if r['file'] == 'axe.png'); im = cv2.imread(str(A / 'axe.png'), cv2.IMREAD_UNCHANGED)
    s = rec['scale']; fx, fy = rec['figure_box'][:2]; P0 = np.array([(1232 - fx) * s, (955 - fy) * s]); d = np.array([-0.857, 0.515])
    yy, xx = np.mgrid[0:im.shape[0], 0:im.shape[1]]; vx_, vy_ = xx - P0[0], yy - P0[1]
    along = vx_ * d[0] + vy_ * d[1]; across = np.abs(vx_ * d[1] - vy_ * d[0])
    kill = (along > 0) & (across < 40)
    a = im[..., 3].copy(); a[kill] = 0
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))           # fill pin-holes in the reflections
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8))
    if n > 1: big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); a[(lab != big) & (lab != 0)] = 0
    a[a < 40] = 0
    hole = (a < 128).astype(np.uint8); ff = hole.copy(); ffm = np.zeros((a.shape[0] + 2, a.shape[1] + 2), np.uint8)
    for sx_, sy_ in [(0, 0), (a.shape[1] - 1, 0), (0, a.shape[0] - 1), (a.shape[1] - 1, a.shape[0] - 1)]:
        if ff[sy_, sx_] == 1: cv2.floodFill(ff, ffm, (sx_, sy_), 2)
    a[(ff == 1)] = 255                                                               # transparent islands inside the head: pin-holes
    im[..., 3] = a; cv2.imwrite(str(A / 'axe.png'), im); rec['post'] = 'haft removed beyond the eye along its axis; pin-holes closed; stray pieces dropped (measure.py)'
    json.dump(recs, open(A / 'assets.json', 'w'), indent=1)
# the Victor and the bow carry a pale rim of page 3's blue wall: pull the edge in (2 px and 1 px)
for name, k in [('victor.png', 2), ('bow.png', 1)]:
    rec = next(r for r in recs if r['file'] == name)
    if 'rim' in rec.get('post', ''): continue
    im = cv2.imread(str(A / name), cv2.IMREAD_UNCHANGED); a = im[..., 3]
    a2 = cv2.GaussianBlur(cv2.erode(a, np.ones((2 * k + 1, 2 * k + 1), np.uint8)), (0, 0), 0.8); im[..., 3] = np.minimum(a, a2)
    cv2.imwrite(str(A / name), im); rec['post'] = (rec.get('post', '') + f'; alpha eroded {k}px to drop the pale rim (measure.py)').lstrip('; ')
json.dump(recs, open(A / 'assets.json', 'w'), indent=1)
# eye centre of the axe head in its PNG (page 2 about 1400,866), for the scene's pivot
rec = next(r for r in recs if r['file'] == 'axe.png'); s = rec['scale']; fx, fy = rec['figure_box'][:2]
out['records']['axe_eye_png'] = [round((1400 - fx) * s, 1), round((866 - fy) * s, 1)]
out['records']['axe_rotation_rad'] = round(math.atan2(330, 550), 4)   # haft axis on page 2 rises 330 px per 550 px: rotate it flat

# ---------- background crops ----------
p8 = page(8); hall = p8[20:644, 41:1150]; hall = cv2.resize(hall, (1600, 900), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(A / 'hall_p8.jpg'), hall, [cv2.IMWRITE_JPEG_QUALITY, 86])
out['records']['hall_p8'] = {'source': 'media/ch44_THE-VICTOR-vs-THE-DEVIL/8.png', 'crop_page_px': [41, 20, 1150, 644], 'saved': [1600, 900]}
# the unaltered source crops the comparison panels show under their guides (so a guide is checked against its own source)
c = p3[690:960, 1375:1945]; cv2.imwrite(str(A / 'p3_bow.jpg'), cv2.resize(c, (912, 432), interpolation=cv2.INTER_CUBIC), [cv2.IMWRITE_JPEG_QUALITY, 88])
out['records']['p3_bow'] = {'source': 'media/ch44_THE-VICTOR-vs-THE-DEVIL/3.png', 'crop_page_px': [1375, 690, 1945, 960], 'saved': [912, 432], 'scale': 1.6}
c = p5[940:1621, 150:1600]; cv2.imwrite(str(A / 'p5_rope.jpg'), cv2.resize(c, (870, 409), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88])
out['records']['p5_rope'] = {'source': 'media/ch44_THE-VICTOR-vs-THE-DEVIL/5.png', 'crop_page_px': [150, 940, 1600, 1621], 'saved': [870, 409], 'scale': 0.6}
json.dump(out, open(A / 'fits.json', 'w'), indent=1)
b = out['records']
print('bow parabola rms', b['bow']['guides']['parabola_all']['rms'], 'max', b['bow']['guides']['parabola_all']['max_abs'],
      '| grip-extended tip miss', b['bow']['guides']['parabola_grip_extended']['tip_miss'], '| cubic rms', b['bow']['guides']['cubic_all']['rms'])
print('rope parabola rms', b['rope']['guides']['parabola_x_of_y']['rms'], 'max', b['rope']['guides']['parabola_x_of_y']['max_abs'], '| line rms', b['rope']['guides']['line_x_of_y']['rms'])
print('arrow at eyes', b['arrow']['eyes']['flight_offset_at_eyes'], 'hit', b['arrow']['hit'], 'miss', b['arrow']['guides']['line_through_eyes']['miss_at_wall'])
print('bow samples', bow)
print('rope samples', rope)
