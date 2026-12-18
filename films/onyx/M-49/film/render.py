#!/usr/bin/env python3
"""ONYX M-49 "The Planner vs The Pilot": the full film, shot by shot (edit.json from edit.py).

One stock for the whole film: a silver print, toned cool for the Planner's world and warm for the Pilot's.
Archive shots come from the cineosis-lab collection (picks.json). Code shots are drawn here, on three papers:
the Planner's sea chart (chart.py), the port blueprint (drawn in R0, its tide in R1, stained with salt in R6), and
the Pilot's notebook (handwritten). Storyboard panels (media/ch49_...) open four segments and develop into film.
Each shot is written to shots/NN_name.mp4 without subtitles; compose.py adds the subtitles and the sound.
  python3 render.py            # all shots      python3 render.py coast port   # only these
"""
import json, math, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
FPS = 24; W, H = 1280, 720; MATTE = 24
E = json.load(open('edit.json')); PICKS = json.load(open('picks.json')); INFO = json.load(open('clipinfo.json'))
SB = '/home/user/tractor-dce-gyo/media/ch49_THE-PLANNER-vs-THE-PILOT'
EXTRA = {'DUSK': ('/tmp/claude-0/s/026075556152/scratchpad/beatb/clips/8ff8e757-b157-5162-8cd6-d6026b9fb214.mp4', 29.97),
         'HYDRO': ('/tmp/claude-0/s/026075556152/scratchpad/beatb/clips/8958f73b-c3d6-5ef4-9f73-e68340a5b911.mp4', 29.97)}
WARM = (226, 58, 30); COOL = (120, 196, 232); INK = (34, 38, 44); CREAM = (236, 226, 204); GRAPHITE = (70, 58, 48)
def font(name, size): return ImageFont.truetype(f'fonts/{name}', size)
F_TITLE = 'merriweather-latin-700-normal.ttf'; F_ITAL = 'merriweather-latin-400-italic.ttf'; F_SER = 'merriweather-latin-400-normal.ttf'
F_SANS = 'inter-latin-700-normal.ttf'; F_SANSR = 'inter-latin-400-normal.ttf'; F_MONO = 'jetbrains-mono-latin-400-normal.ttf'; F_HAND = 'NothingYouCouldDo-Regular.ttf'
CJ = json.load(open('out/chart.json'))

def ease(u): u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)
def lerp(a, b, u): return a + (b - a) * u

# ---------------------------------------------------------------- the stock
LAMP = None; VIG = None
def grade(img, g):
    """img uint8 RGB (or float 0..1). One silver stock, toned by whose world it is."""
    global LAMP
    x = img.astype(np.float32) / 255 if img.dtype == np.uint8 else img.astype(np.float32)
    y = x.mean(2, keepdims=True)
    if g == 'chart':
        if LAMP is None:
            yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W * 0.46) / (W * 0.62), (yy - H * 0.42) / (H * 0.75))
            LAMP = (0.66 - 0.30 * np.clip(r, 0, 1.3) ** 1.6)[..., None].astype(np.float32)
        y = np.clip((y ** 1.15) * LAMP, 0, 1); g = 'cool'
    if g == 'paper':   # code papers keep their own colour, only pressed into the same print
        return np.clip((x - 0.02) / 0.97, 0, 1) ** 0.97
    tone = np.array([0.93, 0.98, 1.04]) if g == 'cool' else np.array([1.04, 0.99, 0.92])
    x = np.repeat(y, 3, 2) * tone; return np.clip((x - 0.03) / 0.95, 0, 1) ** 0.95
def finish(x, k):
    global VIG
    if VIG is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        VIG = (1 - 0.22 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)
    gr = cv2.GaussianBlur(np.random.default_rng(k).normal(0, 0.035, (H, W)).astype(np.float32), (0, 0), 0.8)[..., None]
    x = np.clip((x * VIG + gr * (0.5 + 0.5 * (1 - x))) * 255, 0, 255).astype(np.uint8)
    x[:, :MATTE] = 5; x[:, W - MATTE:] = 5; return x
def place(fr, T):
    s, ox, oy = T
    return cv2.warpAffine(fr, np.float32([[s, 0, ox], [0, s, oy]]), (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def cover_T(w, h, u, push=0.05, focus=(0.5, 0.5)):
    s0 = max(W / w, H / h) * 1.01; s = s0 * (1 + push * ease(u)); fx, fy = focus
    ox = W / 2 - fx * w * s; oy = H / 2 - fy * h * s
    ox = min(0, max(W - w * s, ox)); oy = min(0, max(H - h * s, oy)); return (s, ox, oy)

# ---------------------------------------------------------------- sources
def clip_path(src):
    if src in EXTRA: return EXTRA[src]
    i = PICKS[src]['id']; return f'clips/{i}.mp4', INFO[i]['fps']
def read_frames(src, c0, n_out, halt=False, rate=1.0):
    path, fps = clip_path(src)
    need = int(math.ceil(n_out / FPS * fps)) + 4
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{c0:.3f}', '-i', path, '-frames:v', str(need), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    w, h = (INFO[PICKS[src]['id']]['w'], INFO[PICKS[src]['id']]['h']) if src not in EXTRA else (640, 480)
    fr = np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3)
    col = fr[::max(1, len(fr) // 12)].mean((0, 1, 3)); live = np.where(col > 14)[0]   # baked-in pillarbox: keep the picture only
    if len(live) and (live[0] > 8 or live[-1] < w - 9): fr = np.ascontiguousarray(fr[:, :, live[0] + 3:live[-1] - 2])
    idx = []; t = 0.0
    for j in range(n_out):
        u = j / max(1, n_out - 1)
        speed = rate if not halt else max(0.0, 1 - ease((u - 0.15) / 0.45))   # the factory grinds to a halt: the take slows to a stop
        idx.append(min(len(fr) - 1, int(round(t * fps)))); t += speed / FPS
    return fr, idx
def panel(n):
    im = Image.open(f'{SB}/{n}.png').convert('RGB'); w, h = im.size; s = max(W / w, H / h) * 1.06
    return np.asarray(im.resize((int(w * s) + 1, int(h * s) + 1), Image.LANCZOS))

# ---------------------------------------------------------------- the papers
def paper(tone, seed=1, fibres=True):
    rng = np.random.default_rng(seed); base = np.ones((H, W, 3), np.float32) * np.array(tone, np.float32) / 255
    n = cv2.GaussianBlur(rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32), (0, 0), 3); n = cv2.resize(n, (W, H)) * 0.025
    base = base * (1 + n[..., None])
    if fibres:
        f = np.zeros((H, W), np.float32)
        for _ in range(900):
            x, y = rng.integers(0, W), rng.integers(0, H); a = rng.uniform(0, math.pi); L = rng.uniform(4, 18)
            cv2.line(f, (int(x), int(y)), (int(x + L * math.cos(a)), int(y + L * math.sin(a))), 1.0, 1)
        base = base * (1 - 0.035 * cv2.GaussianBlur(f, (0, 0), 0.6)[..., None])
    return np.clip(base, 0, 1)
def to_np(im): return np.asarray(im).astype(np.float32) / 255
def over(base, rgba):
    a = rgba[..., 3:4].astype(np.float32) / 255; return base * (1 - a) + rgba[..., :3].astype(np.float32) / 255 * a
def stroke_points(pts, u):
    """the first fraction u (by length) of a polyline"""
    pts = np.asarray(pts, np.float32)
    if u <= 0 or len(pts) < 2: return pts[:1]
    seg = np.hypot(*np.diff(pts, axis=0).T); L = seg.sum() * u; out = [pts[0]]
    for a, b, s in zip(pts[:-1], pts[1:], seg):
        if L <= s: out.append(a + (b - a) * (L / max(s, 1e-6))); break
        out.append(b); L -= s
    return np.array(out)
S2 = 2   # supersampling for drawn layers
def layer(): im = Image.new('RGBA', (W * S2, H * S2), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def down(im): return np.asarray(im.resize((W, H), Image.LANCZOS))
def pline(d, pts, fill, width):
    pts = [(float(x) * S2, float(y) * S2) for x, y in pts]
    if len(pts) >= 2: d.line(pts, fill=fill, width=int(width * S2), joint='curve')

# --- the coastline the Planner straightens (shared by coast, port, blueprint)
def coastline():
    rng = np.random.default_rng(49); pts = [np.array([60.0, 300.0]), np.array([1220.0, 380.0])]
    for lev in range(7):
        new = [pts[0]]
        for a, b in zip(pts[:-1], pts[1:]):
            m = (a + b) / 2; d = b - a; nrm = np.array([-d[1], d[0]]) / (np.hypot(*d) + 1e-6)
            new += [m + nrm * rng.normal(0, 0.22) * np.hypot(*d) * (0.9 if lev < 2 else 0.7), b]
        pts = new
    P = np.array(pts); P[:, 1] = 200 + (P[:, 1] - P[:, 1].min()) / (np.ptp(P[:, 1]) + 1e-6) * 300; return P
def dp(P, eps):
    if len(P) < 3: return P
    a, b = P[0], P[-1]; d = b - a; n = np.hypot(*d) + 1e-9
    dist = np.abs(d[0] * (P[:, 1] - a[1]) - d[1] * (P[:, 0] - a[0])) / n; i = int(np.argmax(dist))
    if dist[i] > eps: return np.vstack([dp(P[:i + 1], eps)[:-1], dp(P[i:], eps)])
    return np.array([a, b])
COAST = coastline(); GEOM = dp(COAST, 38.0)

# ---------------------------------------------------------------- shot kinds (each returns a frame function j -> float RGB)
def k_arch(sh, n):
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n, sh.get('halt', False), sh.get('speed', 1.0)); h, w = fr.shape[1:3]
    foc = sh.get('focus', (0.5, 0.5)); push = sh.get('push', 0.05)
    if sh.get('reverse'): idx = idx[::-1]
    def f(j):
        u = j / max(1, n - 1); x = grade(place(fr[idx[j]], cover_T(w, h, u, push, foc)), sh['g'])
        if sh.get('halt'):   # once the line has stopped, the light goes out of it
            k = ease((u - 0.6) / 0.3); x = (x * (1 - 0.5 * k) + x.mean(2, keepdims=True) * 0.5 * k) * (1 - 0.45 * k)
        return x
    return f

def k_develop(sh, n):
    """a storyboard panel, printed in the film's stock, develops into the moving picture: darks first, as a print does"""
    P = cv2.GaussianBlur(panel(sh['panel']), (0, 0), sh.get('soft', 1.1)); ph, pw = P.shape[:2]; hold = int(sh.get('hold', 1.2) * FPS); dev = int(1.4 * FPS)
    if sh['src'] == 'BLUEPRINT': tgt = blueprint_fn(sh, n)
    else:
        fr, idx = read_frames(sh['src'], sh.get('c0', 0), n); h, w = fr.shape[1:3]
        tgt = lambda j: grade(place(fr[idx[j]], cover_T(w, h, j / max(1, n - 1), 0.05)), sh['g'])
    def f(j):
        u = j / max(1, n - 1); pan = grade(place(P, (1.0 + 0.07 * u, -(pw - W) / 2 - 30 * u, -(ph - H) / 2 - 14 * u)), sh['g']) * (ease(j / 9) if sh.get('fadein') else 1.0)
        if j < hold: return pan
        t = tgt(j); v = (j - hold) / dev
        if v >= 1: return t
        L = cv2.GaussianBlur(t.mean(2), (0, 0), 6); m = np.clip((v * 1.5 - L) / 0.35, 0, 1)[..., None]
        return pan * (1 - m) + t * m
    return f

def k_insert(sh, n):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', sh['path'], '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    fr = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W, 3)
    HEAD = int(round(1.85 * FPS))   # 'The Planner watches nervously': the face the film keeps, not beat B's stand-in
    A, ia = read_frames('planner_glasses', 0.6, HEAD, rate=0.8); ha, wa = A.shape[1:3]
    def f(j):
        if j < HEAD: return grade(place(A[ia[j]], cover_T(wa, ha, j / (HEAD - 1), 0.10, (0.45, 0.42))), 'cool')
        return ('RAW', fr[min(j, len(fr) - 1)])
    return f

def chart_view(T):
    C = np.asarray(Image.open('out/chart.png').convert('RGB')); return grade(place(C, T), 'chart')
CHART = None
def chart_img():
    global CHART
    if CHART is None: CHART = np.asarray(Image.open('out/chart.png').convert('RGB'))
    return CHART

def k_title(sh, n):
    fr, idx = read_frames('waves_photog', 2.0, n); h, w = fr.shape[1:3]
    A = np.array(CJ['A']); u_ = np.array(CJ['u'])
    def f(j):
        t = j / FPS; u = j / max(1, n - 1)
        left = grade(place(chart_img(), (0.42 + 0.01 * u, -60, -80)), 'chart')
        right = grade(place(fr[idx[j]], cover_T(w, h, u, 0.04, (0.5, 0.5))), 'warm')
        x = left.copy(); x[:, W // 2:] = right[:, W // 2:]
        im, d = layer()
        a = A * (0.42 + 0.01 * u) + np.array([-60, -80]); e = a + u_ * 1400 * (0.42) * ease((t - 0.3) / 2.0)
        pline(d, [a, e], COOL + (235,), 3)
        d.line([(W // 2 * S2, 0), (W // 2 * S2, H * S2)], fill=(240, 236, 228, 200), width=2 * S2)
        def txt(s, fnt, size, y, al, fill=(246, 242, 234)):
            if al <= 0: return
            F = font(fnt, size * S2); tw = d.textlength(s, font=F); x0 = (W * S2 - tw) / 2
            d.text((x0 + 3 * S2, y * S2 + 3 * S2), s, font=F, fill=(0, 0, 0, int(160 * al)))
            d.text((x0, y * S2), s, font=F, fill=fill + (int(255 * al),))
        txt('CHAPTER 49', F_SANS, 18, 214, ease((t - 0.45) / 0.4))
        txt('THE PLANNER  vs  THE PILOT', F_TITLE, 56, 250, ease((t - 1.45) / 0.5))
        txt('The Science of Muddling Through', F_ITAL, 30, 336, ease((t - 3.2) / 0.5))
        return over(x, down(im))
    return f

def blueprint_base():
    bp = paper((40, 62, 88), seed=7, fibres=False); g = np.zeros((H, W), np.float32)
    for x in range(MATTE, W, 40): g[:, x] = 1
    for y in range(0, H, 40): g[y, :] = 1
    return np.clip(bp + 0.05 * g[..., None], 0, 1)
WHITE = (226, 236, 246)
def port_strokes():
    """the port, in the order it is drawn: the straightened coast, breakwaters, quays, berths, dimensions, title block"""
    C = GEOM * 0.62 + np.array([150, 40]); S = [('coast', C)]
    S.append(('bw', np.array([[430, 300], [520, 470], [760, 520]]))); S.append(('bw', np.array([[1010, 330], [960, 480], [830, 520]])))
    for i in range(5): x0 = 520 + i * 60; S.append(('quay', np.array([[x0, 300], [x0 + 40, 300], [x0 + 40, 400], [x0, 400], [x0, 300]])))
    S.append(('dim', np.array([[430, 560], [1010, 560]])))
    return S
def draw_port(d, u, alpha=255, wob=None):
    S = port_strokes(); n = len(S)
    for k, (kind, P) in enumerate(S):
        v = np.clip(u * n - k, 0, 1)
        if v <= 0: break
        Q = stroke_points(P, ease(v))
        wdt = {'coast': 2.2, 'bw': 5.0, 'quay': 2.0, 'dim': 1.4}[kind]
        pline(d, Q, WHITE + (alpha,), wdt)
        if kind == 'quay' and v >= 1:
            F = font(F_MONO, 13 * S2); d.text(((P[0][0] + 12) * S2, (P[0][1] + 40) * S2), str(k - 2), font=F, fill=WHITE + (alpha,))
        if kind == 'dim' and v >= 1:
            F = font(F_MONO, 14 * S2); d.text((690 * S2, 568 * S2), '1 200 m', font=F, fill=WHITE + (alpha,))
    if u >= 0.98:
        F = font(F_MONO, 13 * S2); bx, by = 960, 40
        d.rectangle([bx * S2, by * S2, 1240 * S2, (by + 90) * S2], outline=WHITE + (alpha,), width=2 * S2)
        for i, s in enumerate(['PORT  GENERAL ARRANGEMENT', 'SCALE 1:5000   DATUM: MEAN LW', 'DRG. No. 49-01']):
            d.text(((bx + 12) * S2, (by + 10 + 24 * i) * S2), s, font=F, fill=WHITE + (alpha,))

def k_port(sh, n):
    B = blueprint_base()
    def f(j):
        u = j / max(1, n - 1); im, d = layer(); draw_port(d, ease(u / 0.9)); x = over(B, down(im))
        return grade(place((x * 255).astype(np.uint8), (1.0 + 0.04 * u, -25 * u, -12 * u)), 'paper')
    return f

def k_tide(sh, n):
    B = blueprint_base()
    def f(j):
        u = j / max(1, n - 1); im, d = layer(); F = font(F_MONO, 14 * S2)
        x0, x1, y0 = 120, 1160, 560
        pline(d, [(x0, 160), (x0, y0), (x1, y0)], WHITE + (220,), 1.6)
        for hh in range(0, 25, 3):
            x = x0 + (x1 - x0) * hh / 24; d.line([(x * S2, y0 * S2), (x * S2, (y0 + 8) * S2)], fill=WHITE + (220,), width=2 * S2)
            d.text(((x - 10) * S2, (y0 + 14) * S2), f'{hh:02d}', font=F, fill=WHITE + (200,))
        d.text(((x0 - 10) * S2, 130 * S2), 'HEIGHT OF TIDE (m)', font=F, fill=WHITE + (200,))
        ts = np.linspace(0, 24, 400); hgt = 2.7 + 2.1 * np.cos(2 * math.pi * (ts - 4.2) / 12.42) + 0.25 * np.cos(2 * math.pi * ts / 24)
        P = np.c_[x0 + (x1 - x0) * ts / 24, y0 - hgt * 70]; pline(d, stroke_points(P, ease(u / 0.85)), WHITE + (255,), 2.6)
        if u > 0.75:
            a = int(255 * ease((u - 0.75) / 0.2)); d.text((260 * S2, 168 * S2), 'HW 04:12  4.8 m', font=F, fill=WHITE + (a,)); d.text((560 * S2, 528 * S2), 'LW 10:25  0.6 m', font=F, fill=WHITE + (a,))
        return grade(over(B, down(im)), 'paper')
    return f

def k_rules(sh, n):
    A = np.array(CJ['A']); u_ = np.array(CJ['u'])
    def f(j):
        u = j / max(1, n - 1); s, ox, oy = 0.49 + 0.01 * u, -110 - 20 * u, -120 - 15 * u
        x = grade(place(chart_img(), (s, ox, oy)), 'chart'); im, d = layer()
        a = A + u_ * 150; b = A + u_ * (150 + (CJ['L'] - 400) * ease(u / 0.7))
        pline(d, [a * s + (ox, oy), b * s + (ox, oy)], COOL + (240,), 3.5)
        return over(x, down(im))
    return f

def k_avg(sh, n):
    """a depth section: the seabed the soundings measured, then the one number the Planner keeps"""
    pp = paper((214, 222, 228), seed=3)
    rng = np.random.default_rng(5); xs = np.linspace(120, 1160, 15); bed = 330 + np.cumsum(rng.normal(0, 26, 15)); bed = bed - bed.mean() + 380
    vals = (bed - 220) / 26.0; mean = vals.mean()
    def f(j):
        u = j / max(1, n - 1); im, d = layer(); F = font(F_SER, 20 * S2); Fs = font(F_SANSR, 15 * S2)
        pline(d, [(100, 220), (1180, 220)], INK + (200,), 1.5); d.text((104 * S2, 190 * S2), 'surface', font=Fs, fill=INK + (180,))
        fade = 1 - 0.75 * ease((u - 0.35) / 0.3)
        pline(d, np.c_[np.r_[100, xs, 1180], np.r_[bed[0], bed, bed[-1]]], INK + (int(230 * fade),), 2.2)
        for x, b, v in zip(xs, bed, vals):
            d.line([(x * S2, 222 * S2), (x * S2, b * S2)], fill=INK + (int(70 * fade),), width=1 * S2)
            m = ease((u - 0.35) / 0.3); vv = v * (1 - m) + mean * m
            d.text(((x - 14) * S2, (min(b, 600) + 8) * S2 if m < 0.5 else (226 + 0) * S2 + 150 * S2), f'{vv:.1f}', font=F, fill=INK + (230,))
        if u > 0.45:
            y = 220 + mean * 26; v = ease((u - 0.45) / 0.3)
            pline(d, [(100, y), (100 + 1080 * v, y)], COOL[:3] + (255,), 3)
            if u > 0.7: d.text((900 * S2, (y - 34) * S2), f'mean depth  {mean:.1f} fm', font=Fs, fill=(40, 80, 110, int(255 * ease((u - 0.7) / 0.2))))
        return grade(over(pp, down(im)), 'paper')
    return f

def k_sandbar(sh, n):
    """the Planner's chart says where the bank is; the Pilot's pencil says where it goes when the wind is east"""
    def f(j):
        u = j / max(1, n - 1); s, ox, oy = 0.62 + 0.02 * u, -900 - 30 * u, -560 - 10 * u
        x = grade(place(chart_img(), (s, ox, oy)), 'chart'); im, d = layer()
        cx, cy = 640, 360; th = np.linspace(0, 2 * math.pi, 80)
        bank = np.c_[cx + 150 * np.cos(th) * (1 + 0.15 * np.sin(3 * th)), cy + 52 * np.sin(th)]
        for k in range(0, 80, 2): d.ellipse([(bank[k][0] - 1.6) * S2, (bank[k][1] - 1.6) * S2, (bank[k][0] + 1.6) * S2, (bank[k][1] + 1.6) * S2], fill=INK + (220,))
        d.text(((cx - 18) * S2, (cy - 12) * S2), 'Bk.', font=font(F_ITAL, 20 * S2), fill=INK + (230,))
        v = ease((u - 0.15) / 0.25)   # the east wind
        if v > 0: pline(d, [(1060, 220), (1060 - 200 * v, 220)], WARM + (230,), 3); d.text((1000 * S2, 180 * S2), 'E wind', font=font(F_HAND, 28 * S2), fill=WARM + (int(255 * v),))
        if v >= 1: d.polygon([(856 * S2, 220 * S2), (874 * S2, 211 * S2), (874 * S2, 229 * S2)], fill=WARM + (230,))
        w = ease((u - 0.4) / 0.45)    # her bank, moved west, drawn in pencil
        if w > 0:
            rng = np.random.default_rng(2); jit = rng.normal(0, 1.6, (80, 2))
            mv = bank + np.array([-190, 26]) + jit; pline(d, stroke_points(np.vstack([mv, mv[:1]]), w), WARM + (235,), 2.4)
        if u > 0.82: d.text((300 * S2, 470 * S2), 'moves w. east wind', font=font(F_HAND, 30 * S2), fill=WARM + (int(255 * ease((u - 0.82) / 0.12)),))
        return over(x, down(im))
    return f

def k_split(sh, n):
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n); h, w = fr.shape[1:3]
    def f(j):
        u = j / max(1, n - 1); a = ease(min(1, j / 10))
        left = grade(place(chart_img(), (0.55 + 0.01 * u, -760 - 20 * u, -300)), 'chart')
        right = grade(place(fr[idx[j]], cover_T(w, h, u, 0.04)), 'warm')
        x = left.copy(); cut = int(W / 2 + (W / 2) * (1 - a)); x[:, cut:] = right[:, cut:]
        x[:, max(0, cut - 1):cut + 1] = np.array([0.94, 0.92, 0.88]); return x
    return f

NOTES = ['East wind \u2014 sandbar moves west', 'Tide turns at the old buoy', 'High water: cross-current, keep her up to the beacon', "Oak leaf the size of a squirrel's ear -> plant corn"]
def k_notes(sh, n):
    """the Pilot's notebook: what is known here, written down by someone who did not need it written"""
    pp = paper(CREAM, seed=11); m = sh['notes']
    for y in range(150, H, 56): pp[y:y + 1, MATTE:W - MATTE] *= np.array([0.86, 0.9, 0.97])
    def f(j):
        u = j / max(1, n - 1); im, d = layer(); F = font(F_HAND, 40 * S2)
        for i, s in enumerate(NOTES[:m]):
            y = 150 + 56 * i * 1.25 - 44
            if i < m - 1: d.text((150 * S2, y * S2), s, font=F, fill=GRAPHITE + (235,)); continue
            v = 1.0 if sh.get('done') else ease((u - 0.1) / 0.75); tw = d.textlength(s, font=F)
            t = Image.new('RGBA', (int(tw) + 40, 70 * S2), (0, 0, 0, 0)); ImageDraw.Draw(t).text((0, 0), s, font=F, fill=GRAPHITE + (235,))
            t = np.asarray(t).copy(); t[:, int(tw * v):, 3] = 0; im.alpha_composite(Image.fromarray(t), (150 * S2, int(y * S2)))
        x = over(pp, down(im)); return grade(place((x * 255).astype(np.uint8), (1.02 + 0.03 * u, -14 - 20 * u, -8 - 10 * u)), 'paper') * np.array([1.0, 0.98, 0.93])
    return f

def k_bleed(sh, n):
    """'Map bleeding into tide': the chart gives way where the water is brightest, and its ink drifts with the water's own motion"""
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n); h, w = fr.shape[1:3]
    T0 = (0.55, -700, -330); CH = grade(place(chart_img(), T0), 'chart'); ink = CH.copy(); flow_acc = np.zeros((H, W, 2), np.float32)
    prev = [None]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    def f(j):
        u = j / max(1, n - 1)
        wv = grade(place(fr[idx[j]], cover_T(w, h, u, 0.03)), 'warm'); g = (wv.mean(2) * 255).astype(np.uint8)
        if prev[0] is not None:
            fl = cv2.calcOpticalFlowFarneback(prev[0], g, None, 0.5, 3, 25, 3, 5, 1.2, 0); flow_acc[:] += fl * 1.4
        prev[0] = g
        warped = cv2.remap(CH, xx - flow_acc[..., 0], yy - flow_acc[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        foam = cv2.GaussianBlur(wv.mean(2), (0, 0), 9); m = np.clip((u * 1.8 - (1 - foam) * 1.2) / 0.3, 0, 1)[..., None]
        return warped * (1 - m) + wv * m
    return f

def blueprint_fn(sh, n):
    """the port blueprint, finished; from 'now stained with salt water' the salt blooms through it"""
    B = blueprint_base(); im, d = layer(); draw_port(d, 1.0); base = over(B, down(im))
    rng = np.random.default_rng(9)
    stains = [(rng.uniform(180, 1100), rng.uniform(110, 640), rng.uniform(60, 170), rng.uniform(0, 1.1), rng.uniform(1.4, 2.6), rng.uniform(-0.5, 0.5)) for _ in range(9)]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    t_salt = sh.get('salt_t', 2.6)
    def octave(k, s): return cv2.resize(cv2.GaussianBlur(rng.normal(0, 1, (H // k, W // k)).astype(np.float32), (0, 0), s), (W, H), interpolation=cv2.INTER_CUBIC)
    noise = octave(16, 1.5) * 0.22 + octave(6, 1.2) * 0.10 + octave(2, 0.8) * 0.04          # ragged, tide-line edges
    crust = np.clip(rng.normal(0, 1, (H, W)).astype(np.float32) * 0.5 + octave(2, 0.6) * 1.2, 0, 1)   # efflorescence grain
    blur = cv2.GaussianBlur(base, (0, 0), 4.5); wash = blur * 0.72 + blur.mean(2, keepdims=True) * 0.28 + 0.06   # lines run, colour leaches
    def f(j):
        t = j / FPS; x = base.copy()
        for cx, cy, R, dl, ax, th in stains:
            v = ease((t - t_salt - dl) / 1.8)
            if v <= 0: continue
            r = R * (0.35 + 0.65 * v); c_, s_ = math.cos(th), math.sin(th); X_ = (xx - cx) * c_ + (yy - cy) * s_; Y_ = -(xx - cx) * s_ + (yy - cy) * c_
            dist = np.hypot(X_ / ax, Y_ * 1.2) / max(r, 1) + noise * 1.7
            inside = (np.clip((1 - dist) / 0.12, 0, 1) * v)[..., None]
            ring = (np.exp(-((dist - 1) / 0.03) ** 2) + 0.5 * np.exp(-((dist - 0.82) / 0.02) ** 2)) * v
            x = x * (1 - inside) + wash * inside
            c = (ring * (0.35 + 0.65 * crust))[..., None]; x = x * (1 - 0.55 * c) + np.array([0.86, 0.88, 0.86]) * 0.55 * c
        u = j / max(1, n - 1); return grade(place((np.clip(x, 0, 1) * 255).astype(np.uint8), (1.0 + 0.04 * u, -20 * u, -10 * u)), 'paper')
    return f

def k_territory(sh, n):
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n); h, w = fr.shape[1:3]
    def f(j):
        u = j / max(1, n - 1); ch = grade(place(chart_img(), (0.5 + 0.02 * u, -1300, -700)), 'chart')
        ar = grade(place(fr[idx[j]], cover_T(w, h, u, 0.05)), 'warm'); m = ease((u - 0.15) / 0.5)
        ghost = 1 - 0.55 * (1 - ch.mean(2, keepdims=True) / max(1e-3, ch.mean())) * (1 - ease((u - 0.5) / 0.4))
        return (ch * (1 - m) + ar * m) * np.clip(ghost, 0.4, 1)
    return f

def k_two(sh, n):
    """'two figures stand over a diagram of a coastline': the Planner (cool) | the Pilot (warm, faceless), one coast drawn across both"""
    A, ia = read_frames(sh['src'], sh.get('c0', 0), n, rate=sh.get('speed', 1.0)); B, ib = read_frames(sh['src2'], sh.get('c0b', 0), n)
    ha, wa = A.shape[1:3]; hb, wb = B.shape[1:3]
    C = COAST.copy(); C[:, 1] = 430 + (C[:, 1] - 200) / 300 * 120
    def f(j):
        u = j / max(1, n - 1); a = ease(min(1, j / 10))
        L = grade(place(A[ia[j]], cover_T(wa, ha, u, 0.05, sh.get('focus', (0.5, 0.45)))), 'cool')
        R = grade(place(B[ib[j]], cover_T(wb, hb, u, 0.04, sh.get('focus2', (0.5, 0.5)))), 'warm')
        x = np.empty_like(L); x[:, :W // 2] = L[:, W // 4:W // 4 + W // 2]; x[:, W // 2:] = R[:, W // 4:W // 4 + W // 2]
        x[:, W // 2 - 1:W // 2 + 1] = np.array([0.94, 0.92, 0.88])
        im, d = layer(); v = ease((u - 0.12) / 0.6) if sh.get('coast', True) else 0
        if v > 0:
            P = stroke_points(C, v); pline(d, [(p[0] + 1.5, p[1] + 2) for p in P], (0, 0, 0, 160), 6.0); pline(d, P, (240, 232, 214, 245), 3.4)
        return over(x, down(im))
    return f

def k_currents(sh, n):
    """'you do not know the cross-current at high tide': the Planner's chart, and the water moving over it, in her pencil colour"""
    rng = np.random.default_rng(55); NP = 110
    P0 = np.c_[rng.uniform(80, 1200, NP), rng.uniform(140, 560, NP)]; ph = rng.uniform(0, 1, NP)
    cx, cy = 700, 380
    def vel(p, k):
        dx, dy = p[:, 0] - cx, p[:, 1] - cy; r = np.sqrt(dx * dx + dy * dy) + 30; sw = 9000 * k / r
        return np.c_[70 - dy / r * sw, 8 + dx / r * sw]
    def f(j):
        u = j / max(1, n - 1); t = j / FPS; s, ox, oy = 0.62 + 0.02 * u, -900 - 30 * u, -560 - 10 * u
        x = grade(place(chart_img(), (s, ox, oy)), 'chart'); im, d = layer(); k = 0.4 + 1.6 * ease(u / 0.8)
        for i in range(NP):
            life = (t * 0.55 + ph[i]) % 1.0; p = P0[i:i + 1].copy()
            for _ in range(int(life * 30)): p = p + vel(p, k) * 0.045
            pts = [p[0]]
            for _ in range(11): p = p + vel(p, k) * 0.035; pts.append(p[0])
            al = int(235 * math.sin(math.pi * life) * ease(u / 0.25))
            if al > 8 and 0 < pts[0][0] < W and 0 < pts[0][1] < H: pline(d, pts, WARM + (al,), 3.4)
        if u > 0.45: d.text((150 * S2, 140 * S2), 'high water: cross-current', font=font(F_HAND, 40 * S2), fill=WARM + (int(255 * ease((u - 0.45) / 0.2)),))
        return over(x, down(im))
    return f

def k_berth(sh, n):
    """'The ship docks safely': on the Planner's chart, her pencil track (not his ruled line) runs in to the berth and stops"""
    A = np.array(CJ['A']); B = np.array(CJ['B']); u_ = np.array(CJ['u']); nn = np.array(CJ['n'])
    t = np.linspace(0, 1, 160); off = 55 * np.sin(t * 9.5) * np.sin(np.pi * t) + 70 * np.exp(-((t - 0.55) / 0.08) ** 2)
    rng = np.random.default_rng(3); TR = A[None] + (B - A)[None] * t[:, None] + nn[None] * off[:, None] + rng.normal(0, 3, (160, 2))
    def f(j):
        u = j / max(1, n - 1); s, ox, oy = 0.49 + 0.012 * u, -110 - 24 * u, -120 - 18 * u
        x = grade(place(chart_img(), (s, ox, oy)), 'chart'); im, d = layer()
        P = TR * s + (ox, oy); k = int(len(P) * (0.55 + 0.45 * ease(u / 0.6)))
        pline(d, [a + (1.0, 1.5) for a in P[:k]], (0, 0, 0, 90), 4.0); pline(d, P[:k], WARM + (240,), 3.2)
        if u > 0.6:
            a = ease((u - 0.6) / 0.15); e = P[-1]; r = 16
            d.ellipse([(e[0] - r) * S2, (e[1] - r) * S2, (e[0] + r) * S2, (e[1] + r) * S2], outline=WARM + (int(240 * a),), width=3 * S2)
            d.text(((e[0] - 190) * S2, (e[1] - 54) * S2), 'alongside', font=font(F_HAND, 34 * S2), fill=WARM + (int(255 * a),))
        return over(x, down(im))
    return f

def k_verdict(sh, n):
    """panel 4 + panel 10: the salt-stained blueprint is voided; then the ledger over the harbour, the Pilot 98, the Planner 50"""
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n); h, w = fr.shape[1:3]
    T0 = E['shots'][sh['i']]['f0'] / FPS; BP = blueprint_fn(dict(salt_t=2.6), 115)(114)
    ROWS = [('reads the water', 'calculated the tides'), ('knows the sandbar moves', 'measured the average depth'), ('docked the ship', 'a blueprint stained with salt')]
    def f(j):
        t = T0 + j / FPS; u = j / max(1, n - 1)
        hb = grade(place(fr[idx[j]], cover_T(w, h, u, 0.04)), 'warm') * 0.40; im, d = layer()
        def txt(s_, fnt, size, cx, y, al, fill):
            if al <= 0: return
            F = font(fnt, size * S2); tw = d.textlength(s_, font=F); d.text((cx * S2 - tw / 2, y * S2), s_, font=F, fill=fill + (int(255 * min(1, al)),))
        v = ease((t - 164.85) / 0.12)                     # VOID, just ahead of "Decision"
        bp = BP.copy()
        if v > 0:
            sc = 1 + 0.5 * (1 - v); st, sd = layer(); F = font(F_TITLE, int(130 * sc) * S2); tw = sd.textlength('VOID', font=F)
            bx, by = 640 * S2 - tw / 2, (300 - 65 * sc) * S2
            sd.rectangle([bx - 26 * S2, by - 6 * S2, bx + tw + 26 * S2, by + 160 * sc * S2], outline=(200, 40, 30, int(225 * v)), width=7 * S2)
            sd.text((bx, by), 'VOID', font=F, fill=(200, 40, 30, int(225 * v))); bp = over(bp, down(st.rotate(-8, resample=Image.BICUBIC, center=(640 * S2, 360 * S2))))
        m = ease((t - 165.45) / 0.4); lift = 1 + 0.9 * ease((t - 171.2) / 1.2); x = bp * (1 - m) + np.clip(hb * lift, 0, 1) * m; m = m * (1 - ease((t - 171.4) / 1.0))
        if m > 0:
            txt('DECISION', F_SANS, 20, 640, 96, m, (240, 236, 228))
            txt('METIS · THE PILOT', F_SANS, 20, 400, 150, ease((t - 165.6) / 0.3) * m, (242, 164, 112))
            txt('TECHNE · THE PLANNER', F_SANS, 20, 880, 150, ease((t - 166.75) / 0.3) * m, COOL)
            for r, (a_, b_) in enumerate(ROWS):
                txt(a_, F_ITAL, 22, 400, 192 + 34 * r, ease((t - 165.95 - 0.18 * r) / 0.25) * m, (236, 226, 210))
                txt(b_, F_ITAL, 22, 880, 192 + 34 * r, ease((t - 167.05 - 0.18 * r) / 0.25) * m, (214, 226, 236))
            d.line([(640 * S2, 145 * S2), (640 * S2, 440 * S2)], fill=(240, 236, 228, int(120 * m)), width=S2)
            c1 = int(round(98 * ease((t - 165.75) / 0.28))); c2 = int(round(50 * ease((t - 166.95) / 0.45)))
            if t > 165.8: txt(str(c1), F_TITLE, 104, 400, 300, ease((t - 165.8) / 0.2) * m, (242, 164, 112))
            if t > 166.95: txt(str(c2), F_TITLE, 104, 880, 300, ease((t - 166.95) / 0.2) * m, COOL)
            txt('DISTINCTION', F_SANS, 18, 400, 432, ease((t - 166.4) / 0.3) * m, (242, 164, 112))
            txt('DANGEROUS', F_SANS, 18, 880, 432, ease((t - 167.5) / 0.3) * m, COOL)
            txt('the map is not the territory', F_ITAL, 26, 640, 490, ease((t - 168.4) / 0.5) * m, (240, 236, 228))
        out = over(x, down(im)); return out * (1 - ease((t - 172.6) / 1.0))
    return f

KINDS = dict(arch=k_arch, develop=k_develop, insert=k_insert, title=k_title, port_plan=k_port, tide=k_tide, rules=k_rules,
             avg_depth=k_avg, sandbar=k_sandbar, split=k_split, notes=k_notes, bleed=k_bleed, territory=k_territory, verdict=k_verdict,
             coast_geom=None, two=k_two, currents=k_currents, berth=k_berth)
def k_coast(sh, n):
    """the coastline as a geometric problem: the drawn coast, then the ruler's straight lines replace it"""
    pp = paper((214, 222, 228), seed=4); C = COAST; G = GEOM
    def f(j):
        u = j / max(1, n - 1); im, d = layer()
        a = 1 - 0.72 * ease((u - 0.45) / 0.35); pline(d, stroke_points(C, ease(u / 0.35)), INK + (int(235 * a),), 2.0)
        v = ease((u - 0.3) / 0.55); m = len(G) - 1; F = font(F_MONO, 13 * S2)
        for k in range(m):
            q = np.clip(v * m - k, 0, 1)
            if q <= 0: break
            a_, b_ = G[k], G[k + 1]; pline(d, [a_, a_ + (b_ - a_) * q], (40, 110, 150, 245), 2.6)
            d.ellipse([(a_[0] - 3) * S2, (a_[1] - 3) * S2, (a_[0] + 3) * S2, (a_[1] + 3) * S2], fill=(40, 110, 150, 245))
            if q >= 1 and k + 1 < m:
                ang = math.degrees(math.atan2(*(G[k + 1] - G[k])[::-1])) % 360
                d.text(((b_[0] + 6) * S2, (b_[1] - 22) * S2), f'{ang:05.1f}\u00b0', font=F, fill=(40, 110, 150, 230))
        if v > 0 and v < 1:   # the ruler, lying along the segment being drawn
            k = min(m - 1, int(v * m)); a_, b_ = G[k], G[k + 1]; dv = (b_ - a_) / (np.hypot(*(b_ - a_)) + 1e-6); nv = np.array([-dv[1], dv[0]])
            p0 = a_ - dv * 60 - nv * 4; p1 = b_ + dv * 60 - nv * 4; q = [p0, p1, p1 - nv * 34, p0 - nv * 34]
            d.polygon([(x * S2, y * S2) for x, y in q], fill=(236, 230, 214, 150), outline=(120, 110, 90, 200))
        x = over(pp, down(im)); return grade(place((x * 255).astype(np.uint8), (1.0 + 0.03 * u, -12 * u, -10 * u)), 'paper')
    return f
KINDS['coast_geom'] = k_coast

def render(sh):
    n = sh['f1'] - sh['f0']; fn = KINDS[sh['kind']](sh, n); out = f"shots/{sh['i']:02d}_{sh['n']}.mp4"
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for j in range(n):
        x = fn(j)
        if isinstance(x, tuple): enc.stdin.write(x[1].tobytes()); continue
        enc.stdin.write(finish(np.clip(x, 0, 1), sh['f0'] + j).tobytes())
    enc.stdin.close(); enc.wait(); return sh['n'], n

if __name__ == '__main__':
    os.makedirs('shots', exist_ok=True); want = set(sys.argv[1:])
    todo = [s for s in E['shots'] if not want or s['n'] in want]
    todo.sort(key=lambda s: -(s['f1'] - s['f0']))
    with Pool(4) as pool:
        for r in pool.imap_unordered(render, todo): print(*r, flush=True)
