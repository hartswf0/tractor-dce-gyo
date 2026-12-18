#!/usr/bin/env python3
"""The Planner's chart, drawn in code (declared: not archive). An invented harbour mouth in the manner of an
engraved sea chart: two moles with beacon towers (the shape of the 1928 harbour the Pilot passes), a dredged
channel with a ruled leading line, soundings, dotted depth contours, a compass rose. No real place is named.
Writes out/chart.png (3200x2000, paper and ink only; the film grade is applied by the renderer).
Also writes out/chart.json: the leading line's two ends in chart pixels, so the renderer can rule on it."""
import json, math, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('out', exist_ok=True)
W, H = 3200, 2000
rng = np.random.default_rng(1928)
INK = (38, 40, 48)
FI = lambda s: ImageFont.truetype('fonts/merriweather-latin-400-italic.ttf', s)
FR = lambda s: ImageFont.truetype('fonts/merriweather-latin-400-normal.ttf', s) if os.path.exists('fonts/merriweather-latin-400-normal.ttf') else FI(s)

# paper: warm-neutral stock with fibre and foxing (it is greyed by the grade later)
paper = np.full((H, W), 226.0)
paper += cv2.GaussianBlur(rng.normal(0, 9, (H, W)), (0, 0), 18)
paper += cv2.GaussianBlur(rng.normal(0, 4, (H, W)), (0, 0), 1.2)
for _ in range(40):
    x, y, r = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(6, 30)
    yy, xx = np.ogrid[:H, :W]; paper -= 10 * np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r))
fold = np.exp(-((np.arange(W) - 1640) ** 2) / (2 * 6 ** 2)) * 14   # one fold, like a chart taken out of a drawer
paper = paper - fold[None, :] + np.exp(-((np.arange(W) - 1652) ** 2) / (2 * 10 ** 2))[None, :] * 6
img = Image.fromarray(np.clip(paper, 0, 255).astype(np.uint8)).convert('RGB')
d = ImageDraw.Draw(img)

def wob(pts, a=1.2):  # a hand-engraved line: tiny, fixed irregularity (drawn once; the chart never re-draws)
    return [(x + rng.normal(0, a), y + rng.normal(0, a)) for x, y in pts]

# the river mouth / channel axis runs from the sea (upper left) to the harbour (lower right)
A = np.array([360.0, 420.0]); B = np.array([2660.0, 1500.0]); u = (B - A) / np.linalg.norm(B - A); n = np.array([-u[1], u[0]])
def P(s, o): q = A + u * s + n * o; return (float(q[0]), float(q[1]))
L = float(np.linalg.norm(B - A))
# coast: land along the bottom right, a low shore with hatching (engraver's land tint); the river is cut through it
coast = [(0, 1720)] + [(x, 1720 - 120 * math.sin(x / 900) - 60 * math.sin(x / 260) - (x > 1900) * (x - 1900) * 0.55) for x in range(0, W + 1, 20)]
def coast_y(x): return float(np.interp(x, [c[0] for c in coast], [c[1] for c in coast]))
land = coast + [(W, H), (0, H)]
river = [P(s, o) for s, o in ((1500, -262), (L + 900, -262 - 0.02 * (L + 900 - 1500)), (L + 900, 262 + 0.02 * (L + 900 - 1620)), (1500, 262))]
lm = Image.new('L', (W, H), 0); ld = ImageDraw.Draw(lm); ld.polygon(land, fill=255); ld.polygon(river, fill=0)
LM = np.asarray(lm) > 0
rv = Image.new('L', (W, H), 0); ImageDraw.Draw(rv).polygon(river, fill=255); RV = np.asarray(rv) > 0
l1 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d1 = ImageDraw.Draw(l1); d1.polygon(land, fill=(214, 212, 206, 255))
for k in range(-H, W + H, 16): d1.line([(k, H), (k + H, 0)], fill=INK + (150,), width=2)
a1 = np.asarray(l1).copy(); a1[..., 3] = np.where(LM, a1[..., 3], 0)
l2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d2 = ImageDraw.Draw(l2)
d2.line(wob(coast, 0.8), fill=INK + (255,), width=5, joint='curve')
for off in (22, 44, 70): d2.line([(x, y - off) for x, y in coast[::2]], fill=INK + (90,), width=1)
a2 = np.asarray(l2).copy(); a2[..., 3] = np.where(RV, 0, a2[..., 3])
for A_ in (a1, a2): L_ = Image.fromarray(A_); img.paste(L_, (0, 0), L_)
d = ImageDraw.Draw(img)

# two moles (breakwaters) either side of the entrance, built of blocks; beacon towers at their heads
for side, s0, s1 in ((-1, 1500, L + 300), (1, 1620, L + 300)):
    o = side * 260; pts = [P(s, o + side * 0.02 * (s - s0)) for s in np.linspace(s0, s1, 40)]
    for j in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[j], pts[j + 1]; d.line([(x0, y0), (x1, y1)], fill=INK, width=18)
        d.line([(x0, y0), (x1, y1)], fill=(214, 212, 206), width=10)
    hx, hy = pts[0]
    # beacon: a lattice tower symbol (two legs, cross-braces, a lantern)
    for dx in (-16, 16): d.line([(hx + dx, hy), (hx + dx * 0.4, hy - 70)], fill=INK, width=4)
    for yy in (-18, -40, -58): d.line([(hx - 14 * (1 + yy / 120), hy + yy), (hx + 14 * (1 + yy / 120), hy + yy)], fill=INK, width=3)
    d.ellipse([hx - 9, hy - 88, hx + 9, hy - 70], outline=INK, width=4)
    d.text((hx + (34 if side > 0 else -150), hy - 70), 'Bn. Fl.' if side < 0 else 'Bn. Oc.', font=FI(30), fill=INK)

# depth contours (dotted) and soundings (fathoms with a sub-figure), deeper in the dredged channel
def dotted(pts, step=14, r=2.4):
    acc = 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        seg = math.hypot(x1 - x0, y1 - y0); t = acc
        while t < seg:
            x, y = x0 + (x1 - x0) * t / seg, y0 + (y1 - y0) * t / seg; d.ellipse([x - r, y - r, x + r, y + r], fill=INK); t += step
        acc = t - seg
for o, nm in ((-520, '5'), (520, '5'), (-150, '10'), (150, '10')):
    pts = [P(s, o * (0.7 + 0.3 * math.sin(s / 700)) + 40 * math.sin(s / 330 + o)) for s in np.linspace(-300, L + 100, 160)]
    pts = [p for p in pts if 0 < p[0] < W and 0 < p[1] < H and p[1] < coast_y(p[0]) - 30]
    dotted(pts, 18 if abs(o) > 300 else 13)
placed = []
for _ in range(600):
    if len(placed) >= 95: break
    s, o = rng.uniform(-250, L), rng.normal(0, 430)
    x, y = P(s, o)
    if not (80 < x < W - 140 and 80 < y < H - 80): continue
    if y > coast_y(x) - 50 or abs(o) < 40 or math.hypot(x - 2600, y - 470) < 300 or (380 < x < 1300 and 380 < y < 640): continue
    if any(math.hypot(x - a, y - b) < 120 for a, b in placed): continue
    placed.append((x, y))
    depth = max(1, int(round(9.5 - abs(o) / 55 + rng.normal(0, 0.8))))
    d.text((x, y), str(depth), font=FI(34), fill=INK); d.text((x + 22 * len(str(depth)), y + 18), str(int(rng.integers(0, 10))), font=FI(20), fill=INK)

# compass rose (outer degree ring, inner points), upper right where the sea is open
cx, cy, R = 2600, 470, 250
d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=INK, width=3); d.ellipse([cx - R + 26, cy - R + 26, cx + R - 26, cy + R - 26], outline=INK, width=2)
for k in range(0, 360, 5):
    a = math.radians(k - 90); r0 = R - (24 if k % 30 == 0 else 12)
    d.line([(cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + R * math.cos(a), cy + R * math.sin(a))], fill=INK, width=2)
for k in range(0, 360, 45):
    a = math.radians(k - 90); r = R - 40 if k % 90 == 0 else R - 110; b1, b2 = math.radians(k - 90 - 8), math.radians(k - 90 + 8)
    tip = (cx + r * math.cos(a), cy + r * math.sin(a)); w1 = (cx + 26 * math.cos(b1 + math.pi / 2), cy + 26 * math.sin(b1 + math.pi / 2))
    w2 = (cx + 26 * math.cos(b2 - math.pi / 2), cy + 26 * math.sin(b2 - math.pi / 2))
    d.polygon([tip, w1, (cx, cy)], fill=INK); d.polygon([tip, w2, (cx, cy)], outline=INK)
d.text((cx - 10, cy - R - 52), 'N', font=FR(40), fill=INK)

# the leading line: two marks ashore in line, a ruled course along the channel, its bearing written along it
brg = (math.degrees(math.atan2(u[0], -u[1])) + 360) % 360
for s in np.arange(0, L, 46): x0, y0 = P(s, 0); x1, y1 = P(min(L, s + 26), 0); d.line([(x0, y0), (x1, y1)], fill=INK, width=4)
lbl = Image.new('RGBA', (900, 70), (0, 0, 0, 0)); ImageDraw.Draw(lbl).text((0, 0), f'Leading line {brg:.0f}\u00b0', font=FI(40), fill=INK + (255,))
lbl = lbl.rotate(-math.degrees(math.atan2(u[1], u[0])), expand=True, resample=Image.BICUBIC)
x, y = P(560, -70); img.paste(lbl, (int(x - 60), int(y - 160)), lbl)
# border and scale
d.rectangle([28, 28, W - 28, H - 28], outline=INK, width=6); d.rectangle([44, 44, W - 44, H - 44], outline=INK, width=2)
for k in range(10): d.rectangle([120 + k * 70, H - 110, 190 + k * 70, H - 96], fill=INK if k % 2 == 0 else None, outline=INK, width=2)
d.text((120, H - 160), 'Cables', font=FI(30), fill=INK); d.text((1000, H - 120), 'Soundings in fathoms', font=FI(30), fill=INK)

# ink bleed: soften slightly, like printed ink on rag paper
a = np.asarray(img).astype(np.float32); a = cv2.GaussianBlur(a, (0, 0), 0.9)
Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save('out/chart.png')
json.dump(dict(A=A.tolist(), B=B.tolist(), u=u.tolist(), n=n.tolist(), L=L, bearing=brg, size=[W, H]), open('out/chart.json', 'w'))
print('chart', W, H, 'leading line', round(brg, 1))
