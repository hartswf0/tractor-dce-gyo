#!/usr/bin/env python3
"""M-12 'Slab!' sample beat: archive bodies in relay, a drawn slab across the cuts.
Film time F = voice time V - V0. Renders frames to out/beat_v.mp4, then muxes sound to out/beat.mp4."""
import json, glob, subprocess, math, sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FPS = 24; W, H = 1280, 720; V0 = 15.2; DUR = 15.40
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('out', exist_ok=True)
INK = (226, 58, 30)
F_IT = ImageFont.truetype('fonts/merriweather-latin-400-italic.ttf', 30)
F_B = ImageFont.truetype('fonts/inter-latin-700-normal.ttf', 32)
F_BIG = ImageFont.truetype('fonts/inter-latin-700-normal.ttf', 120)
F_TAG = ImageFont.truetype('fonts/merriweather-latin-700-italic.ttf', 46)

def clip(cid): return glob.glob(f'clips/{cid}*.mp4')[0]

# shot: film start/end, clip, clip start, transform (s, ox, oy) at start and end (push), grade
SHOTS = [
    dict(n='point', f0=0.00, f1=2.25, cid='16fa2b59', c0=0.05, T0=(2.0, 0, -120), T1=(2.08, -26, -135), g='bw'),
    dict(n='builder', f0=2.25, f1=3.30, cid='3c5abcfd', c0=9.00, T0=(2.0, 0, -150), T1=(2.04, -6, -158), g='col'),
    dict(n='lips', f0=3.30, f1=6.25, cid='0e7c97e2', c0=1.00, T0=(2.0, 0, -120), T1=(2.12, -40, -150), g='bw'),
    dict(n='folds', f0=6.25, f1=7.50, cid='ccc779e5', c0=3.95, T0=(2.06, -20, -134), T1=(2.0, 0, -120), g='col'),
    dict(n='antarc', f0=7.50, f1=10.65, cid='14bea657', c0=0.45, T0=(1.78, 0, -70), T1=(1.82, -14, -84), g='fixpink'),
    dict(n='biz', f0=10.65, f1=12.90, cid='48e57102', c0=8.35, T0=(2.0, 0, 0), T1=(2.0, 0, 0), g='bw'),
    dict(n='wall', f0=12.90, f1=DUR, cid='3c5abcfd', c0=7.45, T0=(2.9, -230, -307), T1=(3.0, -262, -330), g='col'),
]

def load_frames(sh):
    n = int(round((sh['f1'] - sh['f0']) * FPS)) + 2
    src = clip(sh['cid']); w, h = (720, 480) if sh['cid'] == '14bea657' else (640, 480)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f"{sh['c0']:.3f}", '-i', src, '-vf', f'fps={FPS}', '-frames:v', str(n),
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3)
    return a

def ease(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def T_at(sh, F):
    u = ease((F - sh['f0']) / (sh['f1'] - sh['f0']))
    return tuple(a + (b - a) * u for a, b in zip(sh['T0'], sh['T1']))

def grade(img, g):
    x = img.astype(np.float32) / 255
    if g == 'bw':
        y = x.mean(2, keepdims=True); x = np.repeat(y, 3, 2) * np.array([1.0, 0.985, 0.95])  # faint warm print
    if g == 'fixpink':
        m = x.reshape(-1, 3).mean(0); gain = (m.mean() / m) ** 0.7; x = x * gain
        x = 0.85 * x + 0.15 * x.mean(2, keepdims=True)
    if g == 'col':
        x = 0.9 * x + 0.1 * x.mean(2, keepdims=True)
    x = np.clip((x - 0.03) / 0.95, 0, 1); x = x ** 0.95
    return x

VIG = None
def finish(x, k):
    global VIG
    if VIG is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        VIG = (1 - 0.22 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)
    rng = np.random.default_rng(k)
    grain = cv2.GaussianBlur(rng.normal(0, 0.035, (H, W)).astype(np.float32), (0, 0), 0.8)[..., None]
    x = x * VIG + grain * (0.5 + 0.5 * (1 - x))
    return np.clip(x * 255, 0, 255).astype(np.uint8)

def place(frame, T):
    s, ox, oy = T; M = np.float32([[s, 0, ox], [0, s, oy]])
    return cv2.warpAffine(frame, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

# ---------- load tracks: rect (cx, cy, w, h, ang) in source px, keyed by clip time ----------
def rects(name):
    out = []
    for o in json.load(open(f'track_{name}.json')):
        if not o.get('ok', True): continue
        x0, y0, x1, y1 = o['bbox']; q = np.array(o['quad'], np.float32)
        (_, _), (rw, rh), ang = cv2.minAreaRect(q)
        if rw < rh: ang += 90
        ang = ((ang + 90) % 180) - 90
        if abs(ang) > 30: ang = 0
        out.append((o['t'], ((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.9, (y1 - y0) * 0.9, ang)))
    return out

def interp(keys, t):
    if t <= keys[0][0]: return keys[0][1]
    if t >= keys[-1][0]: return keys[-1][1]
    for (ta, a), (tb, b) in zip(keys, keys[1:]):
        if ta <= t <= tb:
            u = (t - ta) / (tb - ta); return tuple(p + (q - p) * u for p, q in zip(a, b))

ANT = rects('antarc'); BIZ = [k for k in rects('biz') if k[0] >= 8.3]
# the 1963 block: keyed by eye from zoomed crops (source px), held on the wall after the set
WALLB = [(7.70, (356, 216, 36, 15, -6)), (7.90, (346, 221, 42, 16, -4)), (8.05, (337, 225, 46, 16, -2)), (8.35, (344, 228, 50, 16, 0)), (8.60, (350, 228, 50, 16, 0)), (9.9, (350, 228, 50, 16, 0))]

def to_out(r, T):
    s, ox, oy = T; cx, cy, w, h, a = r
    return (cx * s + ox, cy * s + oy, w * s, h * s, a)

def shot_at(F):
    for sh in SHOTS:
        if sh['f0'] <= F < sh['f1']: return sh
    return SHOTS[-1]

def ctime(sh, F): return sh['c0'] + (F - sh['f0'])

# drawn-slab state in OUTPUT px as a function of film time
A_LOCK_END = 10.25   # antarc: the box tilts up at clip ~3.2; the drawing peels away and heaves
W_LOCK = 13.15       # wall: the drawing arrives on the white-shirted man's block
def slab(F):
    sha, shb, shw = SHOTS[4], SHOTS[5], SHOTS[6]
    if F < sha['f0']: return None
    if F < A_LOCK_END:
        return to_out(interp(ANT, ctime(sha, F)), T_at(sha, F)), 1.0
    if F < shb['f0']:  # heave: arc from the box to where the 1948 crate will be
        p0 = to_out(interp(ANT, ctime(sha, A_LOCK_END)), T_at(sha, A_LOCK_END))
        p1 = to_out(interp(BIZ, shb['c0']), T_at(shb, shb['f0']))
        u = ease((F - A_LOCK_END) / (shb['f0'] - A_LOCK_END)); return arc(p0, p1, u, lift=160, spin=-18), 1.0
    if F < shw['f0']:
        return to_out(interp(BIZ, ctime(shb, F)), T_at(shb, F)), 1.0
    if F < W_LOCK:  # lay: from the crate down to the block in the next man's hands
        p0 = to_out(interp(BIZ, ctime(shb, shw['f0'])), T_at(shb, shw['f0']))
        p1 = to_out(interp(WALLB, ctime(shw, W_LOCK)), T_at(shw, W_LOCK))
        u = ease((F - shw['f0']) / (W_LOCK - shw['f0'])); return arc(p0, p1, u, lift=90, spin=12), 1.0
    r = to_out(interp(WALLB, ctime(shw, F)), T_at(shw, F))
    fade = 1 - ease((F - 14.25) / 0.7)   # after the set the ink leaves the stone: no label on the rock
    return r, fade

def arc(p0, p1, u, lift, spin):
    (x0, y0, w0, h0, a0), (x1, y1, w1, h1, a1) = p0, p1
    cx, cy = (x0 + x1) / 2, min(y0, y1) - lift
    x = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * cx + u * u * x1
    y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * cy + u * u * y1
    return (x, y, w0 + (w1 - w0) * u, h0 + (h1 - h0) * u, a0 + (a1 - a0) * u + spin * math.sin(math.pi * u))

def wobbly(pts, seed, amp):
    rng = np.random.default_rng(seed); out = []
    for (xa, ya), (xb, yb) in zip(pts, pts[1:] + pts[:1]):
        L = math.hypot(xb - xa, yb - ya); n = max(3, int(L / 18)); nx, ny = -(yb - ya) / (L + 1e-6), (xb - xa) / (L + 1e-6)
        for i in range(n):
            u = i / n; j = rng.normal(0, amp) * math.sin(math.pi * u) if i else rng.normal(0, amp * 0.4)
            out.append((xa + (xb - xa) * u + nx * j, ya + (yb - ya) * u + ny * j))
    out.append(out[0]); return out

def draw_slab(layer, r, k, alpha):
    if r is None or alpha <= 0: return
    cx, cy, w, h, a = r; ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    c = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    pts = [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in c]
    d = ImageDraw.Draw(layer); col = INK + (int(255 * alpha),); boil = k // 2
    S = 2
    for p in range(2):
        q = wobbly(pts, boil * 7 + p, 2.2 + p)
        d.line([(x * S, y * S) for x, y in q], fill=col, width=int(5 * S) - p * 3, joint='curve')
    rng = np.random.default_rng(boil * 31)
    for i in range(1, 4):  # three hatch strokes: it is a drawing of a stone, not a label
        u = i / 4; x0 = -w / 2 + w * u - h * 0.35; x1 = x0 + h * 0.7
        a0 = (cx + x0 * ca - (h * 0.32) * sa, cy + x0 * sa + (h * 0.32) * ca)
        a1 = (cx + x1 * ca - (-h * 0.32) * sa, cy + x1 * sa + (-h * 0.32) * ca)
        jx, jy = rng.normal(0, 1.5, 2)
        d.line([(a0[0] * S, a0[1] * S), ((a1[0] + jx) * S, (a1[1] + jy) * S)], fill=INK + (int(170 * alpha),), width=int(3 * S))

def draw_tag(layer, F, k):
    # 'Builder B': the narrator names a role, and the drawing hangs it on whoever does the job
    if not (2.30 <= F < 3.30): return
    sh = SHOTS[1]; s, ox, oy = T_at(sh, F); hx, hy = 70 * s + ox, 112 * s + oy  # the blue-shirted man's hat
    a = ease((F - 2.30) / 0.15); d = ImageDraw.Draw(layer); S = 2; col = INK + (int(255 * a),)
    tx, ty = hx + 150, hy + 20
    q = wobbly([(hx + 30, hy + 10), (tx - 10, ty + 22)], k // 2, 1.2)[:-1]
    d.line([(x * S, y * S) for x, y in q], fill=col, width=8, joint='curve')
    d.text((tx * S, (ty - 14) * S), 'B', font=ImageFont.truetype('fonts/merriweather-latin-700-italic.ttf', 64 * S), fill=col)

SUBS = [  # (V0, V1, text, style)
    (15.45, 18.50, 'The Foreman gestures to a subordinate, Builder B.', 'n'),
    (18.50, 21.35, 'The Foreman shouts a single, sharp syllable:', 'n'),
    (21.50, 22.62, 'Slab!', 'big'),
    (22.70, 25.12, 'Immediately, the assistant bends down,', 'n'),
    (25.12, 27.20, 'heaves a flat stone onto his shoulder,', 'n'),
    (27.20, 28.85, 'and marches it to the wall.', 'n'),
    (28.95, 29.95, 'Now.', 'f'),
]
def draw_sub(img, F):
    V = F + V0
    for a, b, t, st in SUBS:
        if a <= V < b:
            d = ImageDraw.Draw(img, 'RGBA')
            if st == 'big':
                f = F_BIG; tw = d.textlength(t, font=f); x, y = (W - tw) / 2, H - 210
                for dx, dy in ((0, 4), (2, 2), (-2, 2)): d.text((x + dx, y + dy), t, font=f, fill=(0, 0, 0, 150))
                d.text((x, y), t, font=f, fill=(250, 246, 238, 255)); return
            f = F_IT if st == 'n' else F_B; tw = d.textlength(t, font=f); x, y = (W - tw) / 2, H - 78
            for dx, dy in ((0, 2), (1, 1), (-1, 1), (0, 0)): d.text((x + dx, y + dy + 1), t, font=f, fill=(0, 0, 0, 170))
            d.text((x, y), t, font=f, fill=(248, 244, 236, 255)); return

def main():
    frames = {sh['n']: load_frames(sh) for sh in SHOTS}
    N = int(round(DUR * FPS)); trace = []
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', 'out/beat_v.mp4'], stdin=subprocess.PIPE)
    for k in range(N):
        F = k / FPS; sh = shot_at(F); fr = frames[sh['n']]
        i = min(len(fr) - 1, int(round((F - sh['f0']) * FPS)))
        x = grade(place(fr[i], T_at(sh, F)), sh['g'])
        if F > DUR - 0.45: x = x * (1 - ease((F - (DUR - 0.45)) / 0.45))
        img = Image.fromarray(finish(x, k))
        lay = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0))
        st = slab(F)
        if st: draw_slab(lay, st[0], k, st[1])
        draw_tag(lay, F, k)
        lay = lay.resize((W, H), Image.LANCZOS)
        img.paste(lay, (0, 0), lay); draw_sub(img, F)
        enc.stdin.write(np.asarray(img.convert('RGB')).tobytes())
        trace.append(dict(k=k, F=round(F, 4), V=round(F + V0, 4), shot=sh['n'], clip_t=round(ctime(sh, F), 3),
                          slab=[round(v, 1) for v in st[0]] if st else None))
    enc.stdin.close(); enc.wait()
    json.dump(dict(fps=FPS, V0=V0, shots=[{k: v for k, v in s.items()} for s in SHOTS], frames=trace), open('out/trace.json', 'w'))
    print('frames', N)

if __name__ == '__main__': main()
