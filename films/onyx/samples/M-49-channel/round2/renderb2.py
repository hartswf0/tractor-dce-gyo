#!/usr/bin/env python3
"""M-49 R4 'Through the channel' sample beat B, round 2: map against feel.
The Planner's world is drawn (a sea chart made in code, cool) and a face (cool). The Pilot's world is film (warm):
the ship passing the beacons, the harbour mouth seen over the rail, hands on a wheel.
Every warm line is a measurement:
  * ship1: the bow's waterline per frame, pinned to the water by template-tracking the breakwater beacons;
  * wheel: the spoke angle about the template-tracked hub, cab vibration filtered out (wheel_angle.json);
  * last shot: that same wheel record, sample for sample, laid along the Planner's ruled line on his chart.
Nothing is redrawn per frame: a point once drawn keeps its place. Overlays never enter the side matte.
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
    dict(n='chart', f0=5.25, f1=6.95, cid='CHART', c0=0, T0=(0.80, -1180, -420), T1=(0.83, -1240, -455), g='cool'),
    dict(n='water', f0=6.95, f1=8.40, cid='4d666c58', c0=14.55, T0=(2.0, 0, -200), T1=(2.04, -24, -212), g='warm'),
    dict(n='wheel', f0=8.40, f1=12.55, cid='8958f73b', c0=0.50, T0=(2.0, 0, -240), T1=(2.1, -40, -288), g='warm'),
    dict(n='record', f0=12.55, f1=DUR, cid='CHART', c0=0, T0=(0.49, -110, -120), T1=(0.50, -130, -135), g='cool'),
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
def grade(img, g):
    x = img.astype(np.float32) / 255; y = x.mean(2, keepdims=True)  # one stock: silver print, toned by whose world it is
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
def to_out_world(xw, y, sh, F):
    s, ox, oy = T_at(sh, F); ct = ctime(sh, F); return ((xw + pan_at(ct)) * s + ox, (y + pany_at(ct)) * s + oy)

def draw_ship(d, sh, F, S=2):
    on = ease((F - sh['f0'] - 0.1) / 0.35)
    x0w, x1w = PLAN['x']; xe = x0w + (x1w - x0w) * on
    def ruled(off, col, wdt, dash):
        a = to_out_world(x0w, plan_y(x0w, off), sh, F); b = to_out_world(xe, plan_y(xe, off), sh, F)
        if not dash: d.line([(a[0] * S, a[1] * S), (b[0] * S, b[1] * S)], fill=col, width=wdt * S); return
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 22))
        for i in range(n):
            u0, u1 = i / n, (i + 0.55) / n
            d.line([((a[0] + (b[0] - a[0]) * u0) * S, (a[1] + (b[1] - a[1]) * u0) * S), ((a[0] + (b[0] - a[0]) * u1) * S, (a[1] + (b[1] - a[1]) * u1) * S)], fill=col, width=wdt * S)
    if on > 0: ruled(-PLAN['edges'], COOL + (170,), 2, False); ruled(PLAN['edges'], COOL + (170,), 2, False)
    ct = ctime(sh, F); pts = [(x, y) for t, x, y in BOW if t <= ct]
    if len(pts) > 1:
        q = [to_out_world(x, y, sh, F) for x, y in pts]; q = [(x * S, y * S) for x, y in q]
        d.line(q, fill=WARM + (255,), width=6 * S, joint='curve')
        x, y = q[-1]; r = 7 * S; d.ellipse([x - r, y - r, x + r, y + r], outline=WARM + (255,), width=3 * S)
    if on > 0: ruled(0, COOL + (235,), 3, True)
    return [round(v, 1) for v in to_out_world(*pts[-1], sh, F)] if len(pts) > 1 else None

# ---------- the wheel record (measured spoke angle, 29.97 fps samples), drawn like a course recorder's pen
WA = json.load(open('wheel_angle.json'))
WSH = SHOTS[4]; _wt = np.arange(len(WA['slow'])) / WA['fps']
def wheel_ang(ct): return float(np.interp(ct, _wt, WA['slow']))
REC_T = np.arange(WSH['c0'], WSH['c0'] + (WSH['f1'] - WSH['f0']) + 1e-6, 1 / 48)   # sample grid, fixed for the film
REC_A = np.array([wheel_ang(t) for t in REC_T]); REC_MEAN = float(REC_A.mean()); KPD = 30.0   # px per degree on screen
def draw_record_strip(d, sh, F, S=2):
    x0, x1, yc = 120, 1160, 128; ct = ctime(sh, F)
    # the plan for the wheel: hold it straight (cool, dashed, there from the first frame)
    for xx in range(x0, x1, 22): d.line([(xx * S, yc * S), (min(x1, xx + 12) * S, yc * S)], fill=COOL + (200,), width=2 * S)
    # scale: one degree
    d.line([((x0 - 18) * S, (yc - KPD) * S), ((x0 - 18) * S, yc * S)], fill=WARM + (220,), width=2 * S)
    d.text(((x0 - 62) * S, (yc - KPD - 4) * S), '1\u00b0', font=ImageFont.truetype('fonts/inter-latin-400-normal.ttf', 15 * S), fill=(245, 240, 232, 220))
    m = REC_T <= ct + 1e-9
    if m.sum() < 2: return None
    xs = x0 + (x1 - x0) * (REC_T[m] - REC_T[0]) / (REC_T[-1] - REC_T[0]); ys = yc - (REC_A[m] - REC_MEAN) * KPD
    q = [(x * S, y * S) for x, y in zip(xs, ys)]
    d.line(q, fill=(20, 12, 8, 110), width=9 * S, joint='curve'); d.line(q, fill=WARM + (240,), width=4 * S, joint='curve')
    x, y = q[-1]; r = 5 * S; d.ellipse([x - r, y - r, x + r, y + r], fill=WARM + (255,))
    return dict(angle=round(wheel_ang(ct), 3), y=round(float(ys[-1]), 2))

# ---------- the chart: the Planner's ruled course on the leading line, then the wheel record laid along it
CJ = json.load(open('out/chart.json')) if os.path.exists('out/chart.json') else None
def chart_to_out(p, sh, F): s, ox, oy = T_at(sh, F); return (p[0] * s + ox, p[1] * s + oy)
def draw_record_on_chart(d, sh, F, S=2):
    A = np.array(CJ['A']); u = np.array(CJ['u']); n = np.array(CJ['n']); L = CJ['L']
    s0, s1 = 150.0, L - 250.0; s, _, _ = T_at(sh, F)
    ru = ease((F - sh['f0'] - 0.10) / 0.35); s_e = s0 + (s1 - s0) * ru
    a = chart_to_out(A + u * s0, sh, F); b = chart_to_out(A + u * s_e, sh, F)
    if ru > 0: d.line([(a[0] * S, a[1] * S), (b[0] * S, b[1] * S)], fill=COOL + (240,), width=3 * S)
    pu = ease((F - sh['f0'] - 0.50) / 0.90); k = int(round(len(REC_T) * pu))
    if k < 2: return None
    ss = s0 + (s1 - s0) * (REC_T[:k] - REC_T[0]) / (REC_T[-1] - REC_T[0]); off = -(REC_A[:k] - REC_MEAN) * KPD / s   # same screen scale as the strip
    pts = [chart_to_out(A + u * si + n * oi, sh, F) for si, oi in zip(ss, off)]
    q = [(x * S, y * S) for x, y in pts]
    d.line(q, fill=WARM + (245,), width=4 * S, joint='curve')
    return dict(samples=k)

SUBS = [(0.50, 1.84, 'The Planner watches nervously', 'n'), (1.86, 4.98, 'as the Pilot guides the ship through the narrow channel.', 'n'),
        (5.30, 6.86, 'She does not look at the chart.', 'n'), (7.00, 8.30, 'She looks at the water.', 'n'),
        (8.45, 10.58, 'She makes tiny adjustments to the wheel.', 'n'), (11.02, 12.30, '\u201cYou are improvising.\u201d', 'd'),
        (12.72, 14.00, 'accuses The Planner.', 'n')]
def draw_sub(img, F):
    for a, b, t, st in SUBS:
        if a <= F < b:
            d = ImageDraw.Draw(img, 'RGBA'); f = F_IT if st == 'n' else F_B; tw = d.textlength(t, font=f); x, y = (W - tw) / 2, H - 78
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
        img = Image.fromarray(finish(x, k))
        lay = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(lay, 'RGBA'); info = None
        if sh['n'] == 'ship1': info = draw_ship(d, sh, F)
        if sh['n'] == 'wheel': info = draw_record_strip(d, sh, F)
        if sh['n'] == 'record': info = draw_record_on_chart(d, sh, F)
        la = np.asarray(lay).copy(); la[:, :MATTE * 2, 3] = 0; la[:, (W - MATTE) * 2:, 3] = 0   # never inside the matte
        lay = Image.fromarray(la).resize((W, H), Image.LANCZOS); img.paste(lay, (0, 0), lay); draw_sub(img, F)
        enc.stdin.write(np.asarray(img.convert('RGB')).tobytes())
        trace.append(dict(k=k, F=round(F, 4), shot=sh['n'], clip_t=round(ctime(sh, F), 3), src_frame=i, overlay=info))
    enc.stdin.close(); enc.wait()
    json.dump(dict(fps=FPS, shots=SHOTS, plan=PLAN, bow=BOW, wheel=dict(t=REC_T.tolist(), deg=REC_A.tolist(), mean=REC_MEAN, px_per_deg=KPD),
                   frames=trace), open('out/trace.json', 'w')); print('frames', N)

if __name__ == '__main__': main()
