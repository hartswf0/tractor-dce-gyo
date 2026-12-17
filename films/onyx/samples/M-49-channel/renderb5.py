#!/usr/bin/env python3
"""M-49 R4 'Through the channel' sample beat B, round 5: map against feel.
The Planner's world is drawn (a sea chart made in code, cool) and a face (cool). The Pilot's world is film (warm):
the ship passing the beacons, the harbour mouth seen over the rail, hands on a wheel.
Round 3 (after the round-2 critic):
  * ship1: the Planner's ruled course (cool, dashed) is pinned to the water by the beacons' template track AT THE SOURCE
    FRAME ON SCREEN (no smoothed path) and is hidden where the hull covers it; the warm ring sits on the bow measured in
    that same source frame. The invented channel edges and the bow trail are gone.
  * wheel: no overlay. The measured spoke angle (wheel_angle.json) drifts about +-1.5 deg, under the ~3 deg frame-to-frame
    noise of this shaking, upscaled shot, so no trace of it can be shown honestly; the hands carry the line.
  * last shot: the bow's measured track from ship1, as its cross-track offset in channel half-widths (BOW minus the
    straight line, / 15 px), laid on the chart's channel (half-width 150 chart px). It nearly lies on the ruled line.
  * the chart is printed darker, under a lamp, so it sits in the same film as the footage.
Round 4 (after the round-3 critic): the dashed course on the water is REMOVED (DASHES = False
DRAW_RING = False   # round 5: no mark on the footage at all (see the docstring)). Fixed-in-world dashes,
an ECC beacon track (tower2.py) and a larger breakwater track (tower3.py) were tried; check_pin.py still measured
frame-to-frame residuals well over 0.5 px (pin_check_tower3.json), so no line on the water can claim to be pinned.
What stays on the water is the warm ring at the stem: pass 1 measures the stem tip (leftmost hull column with >= 6 dark
rows near the prediction) and the waterline (lowest hull row just behind it) in the plate on screen and writes them to
the trace; ring_smooth.py fits them with a local robust line over +-3 frames (ring_smooth.json); pass 2 draws the ring
there. The source time of the plate on screen is the decoded frame's (ffmpeg -ss 1.30 decodes frame 33, t 1.32). The
chart's red track is labelled, because its width scale is schematic (the ship shot shows no channel limits), and its
reference line is the straight-line fit through the bow's own track.
Round 5 (after the round-4 critic): the ship shot carries NO overlay. The bow ring could not be held within 5 px of the
stem's lower corner (the critic's definition: first row below the hull where luma stays above 25) in 95 % of frames:
the forefoot is rounded and grain makes the hull's lower edge ragged, so the corner moves by up to 15 px between frames
by that rule (stem_corner, check_ring.py). And its red is what made the chart track read as a measured trace of the bow.
The chart's red track is now labelled 'her track (schematic)', from 12.95 s, placed by place_label() where no chart ink
lies within ~3 px; its weave (shape from the bow's screen wobble in the ship shot, which is along-track, not lateral)
is drawn 2.5x so the corrections read. The wheel line is set in three left-aligned lines in the dashboard's shadow
(x 110, y 578-690), a region that stays below luma 70 in every frame of the shot, clear of the rim and the hands.
Overlays never enter the side matte.
Writes out/beat_v.mp4 and out/trace.json."""
import json, glob, subprocess, math, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

FPS = 24; W, H = 1280, 720; DUR = 14.40; MATTE = 24
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('out', exist_ok=True)
WARM = (226, 58, 30); COOL = (120, 196, 232)
F_IT = ImageFont.truetype('fonts/merriweather-latin-400-italic.ttf', 30)
F_B = ImageFont.truetype('fonts/inter-latin-700-normal.ttf', 32)
F_S = ImageFont.truetype('fonts/inter-latin-400-normal.ttf', 15)

def clip(cid): return glob.glob(f'clips/{cid}*.mp4')[0]
NATIVE = {'8ff8e757': 29.97, '5c80f5c2': 25.0, '4d666c58': 25.0, '8958f73b': 29.97}

SHOTS = [
    dict(n='plan', f0=0.00, f1=1.85, cid='8ff8e757', c0=0.10, T0=(2.0, 0, -150), T1=(2.06, -10, -170), g='cool'),
    dict(n='ship1', f0=1.85, f1=5.25, cid='5c80f5c2', c0=1.30, T0=(2.0, 0, -240), T1=(2.06, -20, -252), g='warm'),
    dict(n='chart', f0=5.25, f1=6.95, cid='CHART', c0=0, T0=(0.80, -1180, -420), T1=(0.83, -1240, -455), g='chart'),
    dict(n='water', f0=6.95, f1=8.40, cid='4d666c58', c0=14.55, T0=(2.0, 0, -200), T1=(2.04, -24, -212), g='warm'),
    dict(n='wheel', f0=8.40, f1=12.55, cid='8958f73b', c0=0.50, T0=(2.0, 0, -240), T1=(2.1, -40, -288), g='warm'),
    dict(n='record', f0=12.55, f1=DUR, cid='CHART', c0=0, T0=(0.49, -110, -120), T1=(0.50, -130, -135), g='chart'),
]
CHART = None
def load_frames(sh):
    global CHART
    if sh['cid'] == 'CHART':
        if CHART is None: CHART = np.asarray(Image.open('out/chart.png').convert('RGB'))
        return [CHART]
    fps = NATIVE[sh['cid']]; n = int(math.ceil((sh['f1'] - sh['f0']) * fps)) + 3
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f"{sh['c0']:.3f}", '-i', clip(sh['cid']), '-frames:v', str(n),
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, 480, 640, 3)
def ctime(sh, F): return sh['c0'] + (F - sh['f0'])
def frame_index(sh, F): return 0 if sh['cid'] == 'CHART' else int(round((F - sh['f0']) * NATIVE[sh['cid']]))

def ease(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)
def T_at(sh, F):
    u = ease((F - sh['f0']) / (sh['f1'] - sh['f0'])); return tuple(a + (b - a) * u for a, b in zip(sh['T0'], sh['T1']))
def place(fr, T):
    s, ox, oy = T; return cv2.warpAffine(fr, np.float32([[s, 0, ox], [0, s, oy]]), (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
LAMP = None
def grade(img, g):
    global LAMP
    x = img.astype(np.float32) / 255; y = x.mean(2, keepdims=True)
    if g == 'chart':
        if LAMP is None:
            yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W * 0.46) / (W * 0.62), (yy - H * 0.42) / (H * 0.75))
            LAMP = (0.66 - 0.30 * np.clip(r, 0, 1.3) ** 1.6)[..., None].astype(np.float32)
        y = np.clip((y ** 1.15) * LAMP, 0, 1); g = 'cool'  # one stock: silver print, toned by whose world it is
    tone = np.array([0.93, 0.98, 1.04]) if g == 'cool' else np.array([1.04, 0.99, 0.92])
    x = np.repeat(y, 3, 2) * tone; x = np.clip((x - 0.03) / 0.95, 0, 1) ** 0.95; return x
VIG = None
def finish(x, k):
    global VIG
    if VIG is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        VIG = (1 - 0.22 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)
    g = cv2.GaussianBlur(np.random.default_rng(k).normal(0, 0.035, (H, W)).astype(np.float32), (0, 0), 0.8)[..., None]
    return np.clip((x * VIG + g * (0.5 + 0.5 * (1 - x))) * 255, 0, 255).astype(np.uint8)
def shot_at(F):
    for sh in SHOTS:
        if sh['f0'] <= F < sh['f1']: return sh
    return SHOTS[-1]

# ---------- ship1: the bow, measured; pinned by the beacons (template track, x and y)
TR = json.load(open('ship_track.json')); P2 = json.load(open('pan2.json')); TW = json.load(open('tower.json'))
_tt = np.array([o['t'] for o in TW]); _tx = np.array([o['x'] for o in TW]); _ty = np.array([o['y'] for o in TW])
P0 = P2[int(round(1.0 * 24))]
def pan_at(ct): return P0 + float(np.interp(ct, _tt, _tx))
def pany_at(ct): return float(np.interp(ct, _tt, _ty))
BOW = [(o['t'], o['bow'] - pan_at(o['t']), o['bow_y'] + 4 - pany_at(o['t'])) for o in TR if 'bow' in o and o['bow'] > 22 and 1.0 <= o['t'] <= 4.75 and o['bow_y']]
def smooth(pts, k=9):
    a = np.array([[x, y] for _, x, y in pts], np.float32); b = a.copy()
    for i in range(len(a)): b[i] = a[max(0, i - k):i + k + 1].mean(0)
    return [(t, float(x), float(y)) for (t, _, _), (x, y) in zip(pts, b)]
BOW = smooth(BOW)
_b = np.array([[x, y] for _, x, y in BOW]); _A = np.c_[np.ones(len(_b)), _b[:, 0]]; PC = np.linalg.lstsq(_A, _b[:, 1], rcond=None)[0]
RESID_SD = float((_b[:, 1] - _A @ PC).std())
def plan_y(xw, off=0.0): return float(PC[0] + PC[1] * xw + off)
PLAN = dict(c=[float(v) for v in PC], edges=15, x=(950, -520), resid_sd=RESID_SD)
T_FIRST = {'5c80f5c2': 1.32}   # ffmpeg -ss 1.30 decodes source frame 33 (t 1.32) first: measured by frame matching
def src_t(sh, i): return T_FIRST.get(sh['cid'], sh['c0']) + i / NATIVE[sh['cid']]   # clip time of the source frame on screen
def to_out_src(xw, y, sh, F, ts):
    s, ox, oy = T_at(sh, F); return ((xw + pan_at(ts)) * s + ox, (y + pany_at(ts)) * s + oy)
_trt = np.array([o['t'] for o in TR])
_tb = [(o['t'], o['bow'], o['bow_y'] + 4) for o in TR if 'bow' in o and o.get('bow_y')]
def bow_at(ts):   # linear in time between track samples (nearest-sample lookup lagged the plate on the 25->24 skip frames)
    t, x, y = map(np.array, zip(*_tb))
    if ts < t[0] - 0.05 or ts > t[-1] + 0.05: return None
    return (float(np.interp(ts, t, x)), float(np.interp(ts, t, y)))

import os
RING = None
DASHES = False
DRAW_RING = False   # round 5: no mark on the footage at all (see the docstring)   # round 4: the course on the water could not be pinned to <=0.5 px (check_pin.py); only the measured bow ring stays
HULL = 25.0 / 255   # the hull: graded luma at or below 25 of 255
def stem_corner(pl, x0, y0):
    """The stem's lower corner, by the round-4 critic's definition, in the finished picture (luma 0..1, lightly blurred).
    Waterline: in the columns 10-20 px aft of the mark, scanning down from 40 px above it, the first row below the hull
    (luma <= 25/255) where luma stays above 25 for 4 rows; median over the columns. Stem edge: in the 5 rows just above
    that waterline, the first run of 10 hull pixels from 40 px forward of the mark; median over the rows.
    Iterated to a fixed point, because the columns are placed relative to the mark."""
    x, y = x0, y0
    for _ in range(4):
        wls = []
        for c in range(int(x + 10), int(min(W - MATTE, x + 21))):
            col = pl[:, c]; r = int(y - 40)
            while r < y + 30 and col[r] > HULL: r += 1
            while r < y + 40 and not (col[r:r + 4] > HULL).all(): r += 1
            wls.append(r)
        yn = float(np.median(wls)); xe = []
        for rr in range(int(yn) - 6, int(yn) - 1):
            row = pl[rr, int(x - 40):int(x + 40)] <= HULL
            for q in range(len(row) - 10):
                if row[q:q + 10].all(): xe.append(int(x - 40) + q); break
        xn = float(np.median(xe)) if xe else x
        if abs(xn - x) < 0.5 and abs(yn - y) < 0.5: break
        x, y = xn, yn
    return x, y
def draw_ship(d, sh, F, i, plate, S=2):
    """plate: the placed, graded frame (H, W, 3) in 0..1, used to hide the course behind the hull."""
    ts = src_t(sh, i); on = ease((F - sh['f0'] - 0.1) / 0.35)
    x0w, x1w = PLAN['x']; xe = x0w + (x1w - x0w) * on
    lay = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); dl = ImageDraw.Draw(lay)
    LW = 11.0   # dash period in source px, fixed on the water
    k = 0
    while DASHES and on > 0:
        xa = x0w - k * LW; xb = xa - 0.55 * LW
        if xa < xe: break
        xb = max(xb, xe); pa = to_out_src(xa, plan_y(xa), sh, F, ts); pb = to_out_src(xb, plan_y(xb), sh, F, ts)
        dl.line([(pa[0] * S, pa[1] * S), (pb[0] * S, pb[1] * S)], fill=COOL + (235,), width=3 * S); k += 1
    # the hull hides what lies behind it: dark plate pixels below the horizon (the hull is the darkest thing on the water)
    y = plate.mean(2); hull = (y < 0.10).astype(np.uint8); hull[:300] = 0
    hull = cv2.morphologyEx(hull, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); hull = cv2.dilate(hull, np.ones((3, 3), np.uint8)); hull = cv2.resize(hull, (W * S, H * S), interpolation=cv2.INTER_NEAREST)
    la = np.asarray(lay).copy(); la[..., 3] = np.where(hull > 0, 0, la[..., 3]); lay = Image.fromarray(la)
    bw = bow_at(ts); info = None
    if bw:
        x, y = to_out_src(bw[0] - pan_at(ts), bw[1] - pany_at(ts), sh, F, ts)
        x, y = stem_corner(plate.mean(2), x, y)
        info = [round(x, 1), round(y, 1)]   # pass-1 measurement (ring_smooth.py fits these)
        if RING: x, y = RING.get(str(int(round(F * FPS))), (x, y))
        j = F * FPS - sh['f0'] * FPS; al = ease((j - 5) / 3) * ease((sh['f1'] * FPS - 1 - j) / 2)   # in after the first 6 frames, out over the last 2
        dr = ImageDraw.Draw(lay); r = 8 * S
        if al > 0: dr.ellipse([x * S - r, y * S - r, x * S + r, y * S + r], outline=WARM + (int(255 * al),), width=3 * S)
    return lay, info

# ---------- the chart: the Planner's ruled course on the leading line, then the bow's measured track laid along it
CJ = json.load(open('out/chart.json')) if os.path.exists('out/chart.json') else None
def chart_to_out(p, sh, F): s, ox, oy = T_at(sh, F); return (p[0] * s + ox, p[1] * s + oy)
# the bow's measured cross-track offset in channel half-widths (BOW minus its straight line, over the 15 px half-width)
BOW_FRAC = [(x, (y - plan_y(x)) / PLAN['edges']) for _, x, y in BOW]
HW = 150.0   # the chart channel's half-width (its 10-fathom contours), chart px
AMP = 2.5          # schematic: the weave is drawn 2.5x so the corrections read; it is not a lateral measurement
LABEL = 'her track (schematic)'; LABEL_T0 = 12.95; LABEL_PX = 22
def label_img(S, al):
    f = ImageFont.truetype('fonts/merriweather-latin-400-italic.ttf', LABEL_PX * S); w = int(f.getlength(LABEL)) + 12 * S
    im = Image.new('RGBA', (w, (LABEL_PX + 14) * S), (0, 0, 0, 0)); ImageDraw.Draw(im).text((6 * S, 4 * S), LABEL, font=f, fill=WARM + (int(255 * al),)); return im
def place_label():
    """Slide the label along the track and to either side; keep the spot with no chart ink within ~3 output px of it."""
    ink = np.asarray(Image.open('out/chart.png').convert('L')) < 110
    sc = 0.495; ink = cv2.dilate(ink.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0   # 3 out px plus a little = 7 chart px each side
    A = np.array(CJ['A']); u = np.array(CJ['u']); n = np.array(CJ['n']); L = CJ['L']
    m = np.asarray(label_img(1, 1.0))[..., 3] > 40; m = cv2.resize(m.astype(np.uint8), None, fx=1 / sc, fy=1 / sc, interpolation=cv2.INTER_NEAREST)
    mi = Image.fromarray(m * 255).rotate(-math.degrees(math.atan2(u[1], u[0])), expand=True); m = np.asarray(mi) > 0; hh, ww = m.shape
    best = None
    for fr in np.arange(0.10, 0.62, 0.02):
        for off in list(range(75, 170, 8)) + list(range(-75, -170, -8)):
            c = A + u * (150 + fr * (L - 400)) + n * off; x0, y0 = int(c[0] - ww / 2), int(c[1] - hh / 2)
            if x0 < 0 or y0 < 0 or x0 + ww > ink.shape[1] or y0 + hh > ink.shape[0]: continue
            hit = int((ink[y0:y0 + hh, x0:x0 + ww] & m).sum()); key = (hit, fr, abs(off))
            if best is None or key < best[0]: best = (key, c)
    print('label', LABEL, 'ink hits', best[0]); return best[1]
LABEL_AT = place_label() if CJ else None
def draw_record_on_chart(d, sh, F, S=2, lay=None):
    A = np.array(CJ['A']); u = np.array(CJ['u']); n = np.array(CJ['n']); L = CJ['L']
    s0, s1 = 150.0, L - 250.0
    ru = ease((F - sh['f0'] - 0.10) / 0.35); s_e = s0 + (s1 - s0) * ru
    a = chart_to_out(A + u * s0, sh, F); b = chart_to_out(A + u * s_e, sh, F)
    if ru > 0: d.line([(a[0] * S, a[1] * S), (b[0] * S, b[1] * S)], fill=COOL + (235,), width=6 * S)
    pu = ease((F - sh['f0'] - 0.15) / 0.90); k = int(round(len(BOW_FRAC) * pu))
    if k < 2: return None
    xs = np.array([x for x, _ in BOW_FRAC]); fr = np.array([f for _, f in BOW_FRAC])
    ss = s0 + (s1 - s0) * (xs[0] - xs[:k]) / (xs[0] - xs[-1])   # the ship ran right to left in the plate, sea to harbour on the chart
    pts = [chart_to_out(A + u * si + n * fi * HW * AMP, sh, F) for si, fi in zip(ss, fr[:k])]
    d.line([(x * S, y * S) for x, y in pts], fill=WARM + (250,), width=3 * S, joint='curve')
    if F >= LABEL_T0:   # a schematic: the footage has no lateral reference, so the label claims no measurement
        al = ease((F - LABEL_T0) / 0.15); lbl = label_img(S, al)
        ang = -math.degrees(math.atan2(u[1], u[0])); lbl = lbl.rotate(ang, expand=True, resample=Image.BICUBIC)
        px, py = chart_to_out(LABEL_AT, sh, F); lay.paste(lbl, (int(px * S - lbl.width / 2), int(py * S - lbl.height / 2)), lbl)
    return dict(samples=k, max_frac=round(float(np.abs(fr[:k]).max()), 3))

SUBS = [(0.50, 1.84, 'The Planner watches nervously', 'n'), (1.86, 4.98, 'as the Pilot guides the ship through the narrow channel.', 'n'),
        (5.30, 6.86, 'She does not look at the chart.', 'n'), (7.00, 8.30, 'She looks at the water.', 'n'),
        (8.45, 10.58, 'She makes tiny\nadjustments\nto the wheel.', 'L'), (11.02, 12.30, '\u201cYou are improvising.\u201d', 'd'),
        (12.72, 14.00, 'accuses The Planner.', 'n')]
def draw_sub(img, F):
    for a, b, t, st in SUBS:
        if a <= F < b:
            d = ImageDraw.Draw(img, 'RGBA')
            if st == 'L':   # the wheel shot: three lines, left-aligned in the dashboard's shadow, clear of rim and hands in every frame
                for li, line in enumerate(t.split('\n')):
                    x, y = 110, 578 + 38 * li
                    for dx, dy in ((0, 2), (1, 1), (-1, 1), (0, 0), (2, 2)): d.text((x + dx, y + dy + 1), line, font=F_IT, fill=(0, 0, 0, 185))
                    d.text((x, y), line, font=F_IT, fill=(248, 244, 236, 255))
                return
            f = F_IT if st == 'n' else F_B; tw = d.textlength(t, font=f); x, y = (W - tw) / 2, H - 78
            for dx, dy in ((0, 2), (1, 1), (-1, 1), (0, 0), (2, 2)): d.text((x + dx, y + dy + 1), t, font=f, fill=(0, 0, 0, 185))
            d.text((x, y), t, font=f, fill=(248, 244, 236, 255) if st == 'n' else COOL + (255,)); return

def main():
    frames = {sh['n']: load_frames(sh) for sh in SHOTS}
    N = int(round(DUR * FPS)); trace = []
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', 'out/beat_v.mp4'], stdin=subprocess.PIPE)
    for k in range(N):
        F = k / FPS; sh = shot_at(F); fr = frames[sh['n']]; i = min(len(fr) - 1, frame_index(sh, F))
        x = grade(place(fr[i], T_at(sh, F)), sh['g']); x[:, :MATTE] = 0.02; x[:, W - MATTE:] = 0.02
        if sh['g'] == 'chart': x[H - 150:] *= np.linspace(1.0, 0.70, 150)[:, None, None]   # the lamp falls off under the subtitle
        img = Image.fromarray(finish(x, k))
        lay = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(lay, 'RGBA'); info = None
        if sh['n'] == 'ship1' and DRAW_RING: lay, info = draw_ship(d, sh, F, i, cv2.GaussianBlur(np.asarray(img).astype(np.float32) / 255, (0, 0), 1.0))   # measured in the finished picture (grain, vignette), as a viewer sees it
        if sh['n'] == 'record': info = draw_record_on_chart(d, sh, F, lay=lay)
        la = np.asarray(lay).copy(); la[:, :MATTE * 2, 3] = 0; la[:, (W - MATTE) * 2:, 3] = 0   # never inside the matte
        lay = Image.fromarray(la).resize((W, H), Image.LANCZOS); img.paste(lay, (0, 0), lay); draw_sub(img, F)
        enc.stdin.write(np.asarray(img.convert('RGB')).tobytes())
        trace.append(dict(k=k, F=round(F, 4), shot=sh['n'], clip_t=round(ctime(sh, F), 3), src_frame=i, overlay=info))
    enc.stdin.close(); enc.wait()
    json.dump(dict(fps=FPS, shots=SHOTS, plan=PLAN, bow=BOW, bow_frac=BOW_FRAC, chart_half_width=HW,
                   frames=trace), open('out/trace.json', 'w')); print('frames', N)

if __name__ == '__main__': main()
