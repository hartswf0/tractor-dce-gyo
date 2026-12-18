"""The ONYX film stock and the shot kinds every chapter shares.

One stock for the whole series: a silver print with grain, a soft vignette and a 24 px matte, toned by whose world a
shot belongs to -- 'cool' (blue-grey) or 'warm' (amber) -- or 'paper' for drawn code papers, which keep their colour.
Each shot kind is a function (sh, n) -> f(j) returning a float RGB frame (H, W, 3) in 0..1, or ('RAW', uint8 frame)
to pass a finished frame through untouched. A chapter adds its own kinds in its film/shots.py (KINDS.update).
"""
import json, math, os, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from cfg import FPS, W, H, KIT

MATTE = 24
CREAM = (236, 226, 204); GRAPHITE = (70, 58, 48); INK = (34, 38, 44); WHITE = (246, 242, 234)
F_TITLE = 'merriweather-latin-700-normal.ttf'; F_ITAL = 'merriweather-latin-400-italic.ttf'; F_SER = 'merriweather-latin-400-normal.ttf'
F_SANS = 'inter-latin-700-normal.ttf'; F_SANSR = 'inter-latin-400-normal.ttf'; F_MONO = 'jetbrains-mono-latin-400-normal.ttf'; F_HAND = 'NothingYouCouldDo-Regular.ttf'
_F = {}
def font(name, size):
    k = (name, size)
    if k not in _F: _F[k] = ImageFont.truetype(f'{KIT}/fonts/{name}', size)
    return _F[k]
C = None   # the Chapter, set by make.py
def ease(u): u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)
def lerp(a, b, u): return a + (b - a) * u
def rgb(name): return tuple(C.speakers[name]['rgb'])

# ---------------------------------------------------------------- the stock
_LAMP = None; _VIG = None
def grade(img, g):
    """img uint8 RGB (or float 0..1) -> float RGB in the series stock. g: 'cool' | 'warm' | 'neutral' | 'paper' | 'lamp'"""
    global _LAMP
    x = img.astype(np.float32) / 255 if img.dtype == np.uint8 else img.astype(np.float32)
    if g == 'paper': return np.clip((x - 0.02) / 0.97, 0, 1) ** 0.97
    y = x.mean(2, keepdims=True)
    if g == 'lamp':   # a desk lamp's falloff, for papers seen under a lamp in the cool world
        if _LAMP is None:
            yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W * 0.46) / (W * 0.62), (yy - H * 0.42) / (H * 0.75))
            _LAMP = (0.66 - 0.30 * np.clip(r, 0, 1.3) ** 1.6)[..., None].astype(np.float32)
        y = np.clip((y ** 1.15) * _LAMP, 0, 1); g = 'cool'
    tone = {'cool': (0.93, 0.98, 1.04), 'warm': (1.04, 0.99, 0.92), 'neutral': (1.0, 0.99, 0.97)}[g]
    x = np.repeat(y, 3, 2) * np.array(tone, np.float32); return np.clip((x - 0.03) / 0.95, 0, 1) ** 0.95
def finish(x, k):
    global _VIG
    if _VIG is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        _VIG = (1 - 0.22 * np.clip(r - 0.55, 0, 1) ** 1.5)[..., None].astype(np.float32)
    gr = cv2.GaussianBlur(np.random.default_rng(k).normal(0, 0.035, (H, W)).astype(np.float32), (0, 0), 0.8)[..., None]
    x = np.clip((x * _VIG + gr * (0.5 + 0.5 * (1 - x))) * 255, 0, 255).astype(np.uint8)
    x[:, :MATTE] = 5; x[:, W - MATTE:] = 5; return x
def place(fr, T):
    s, ox, oy = T
    return cv2.warpAffine(fr, np.float32([[s, 0, ox], [0, s, oy]]), (W, H), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def cover_T(w, h, u, push=0.05, focus=(0.5, 0.5)):
    """scale to cover the frame, push in by `push` over the shot, centred on `focus` (fractions of the source)"""
    s0 = max(W / w, H / h) * 1.01; s = s0 * (1 + push * ease(u)); fx, fy = focus
    ox = W / 2 - fx * w * s; oy = H / 2 - fy * h * s
    return (s, min(0, max(W - w * s, ox)), min(0, max(H - h * s, oy)))

# ---------------------------------------------------------------- sources
def clip_path(src):
    if src.startswith('/') or src.endswith('.mp4'): return src, None
    i = C.picks[src]['id']; return C.p('clips', f'{i}.mp4'), C.info[i]
def read_frames(src, c0, n_out, halt=False, rate=1.0):
    """frames of a pick from c0 seconds, resampled to the film's 24 fps at `rate`; halt=True slows the take to a stop"""
    path, inf = clip_path(src)
    if inf is None:
        j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', path], capture_output=True, text=True).stdout)['streams'][0]
        a, b = j['r_frame_rate'].split('/'); inf = dict(w=j['width'], h=j['height'], fps=float(a) / float(b))
    fps = inf['fps']; need = int(math.ceil(n_out / FPS * fps * max(rate, 1))) + 4
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{c0:.3f}', '-i', path, '-frames:v', str(need), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    fr = np.frombuffer(p.stdout, np.uint8).reshape(-1, inf['h'], inf['w'], 3)
    if not len(fr): raise ValueError(f'no frames: {src} at {c0}')
    col = fr[::max(1, len(fr) // 12)].mean((0, 1, 3)); live = np.where(col > 14)[0]   # a baked-in pillarbox: keep the picture only
    if len(live) and (live[0] > 8 or live[-1] < inf['w'] - 9): fr = np.ascontiguousarray(fr[:, :, live[0] + 3:live[-1] - 2])
    idx = []; t = 0.0
    for j in range(n_out):
        u = j / max(1, n_out - 1); sp = rate if not halt else rate * max(0.0, 1 - ease((u - 0.15) / 0.45))
        idx.append(min(len(fr) - 1, int(round(t * fps)))); t += sp / FPS
    if idx[-1] >= len(fr) - 1 and n_out > 8 and len(set(idx[-8:])) == 1 and not halt: print(f'  warning: {src} c0 {c0} runs out of frames (holds the last)')
    return fr, idx
def panel(n, crop=None, extra=1.06):
    """storyboard panel n (crop = fractions x0,y0,x1,y1), scaled to cover the frame with a little room to move"""
    im = Image.open(f'{C.board}/{n}.png').convert('RGB')
    if crop: w, h = im.size; im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    w, h = im.size; s = max(W / w, H / h) * extra
    return np.asarray(im.resize((int(w * s) + 1, int(h * s) + 1), Image.LANCZOS))

# ---------------------------------------------------------------- papers and drawing
def paper(tone, seed=1, fibres=True):
    rng = np.random.default_rng(seed); base = np.ones((H, W, 3), np.float32) * np.array(tone, np.float32) / 255
    n = cv2.GaussianBlur(rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32), (0, 0), 3); base = base * (1 + cv2.resize(n, (W, H))[..., None] * 0.025)
    if fibres:
        f = np.zeros((H, W), np.float32)
        for _ in range(900):
            x, y = rng.integers(0, W), rng.integers(0, H); a = rng.uniform(0, math.pi); L = rng.uniform(4, 18)
            cv2.line(f, (int(x), int(y)), (int(x + L * math.cos(a)), int(y + L * math.sin(a))), 1.0, 1)
        base = base * (1 - 0.035 * cv2.GaussianBlur(f, (0, 0), 0.6)[..., None])
    return np.clip(base, 0, 1)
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
def text_c(d, s, fnt, size, cx, y, al, fill, shadow=False):
    """centred text on a supersampled layer; al = opacity 0..1"""
    if al <= 0: return
    F = font(fnt, size * S2); tw = d.textlength(s, font=F); x0 = cx * S2 - tw / 2
    if shadow: d.text((x0 + 3 * S2, y * S2 + 3 * S2), s, font=F, fill=(0, 0, 0, int(160 * min(1, al))))
    d.text((x0, y * S2), s, font=F, fill=tuple(fill) + (int(255 * min(1, al)),))
def u8(x): return (np.clip(x, 0, 1) * 255).astype(np.uint8)

# ---------------------------------------------------------------- shared shot kinds
def k_arch(sh, n):
    """an archive take: src (a pick name or a path), c0, g tone, push, focus, speed, halt, reverse, dim, gamma (<1 lifts a dark take)"""
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n, sh.get('halt', False), sh.get('speed', 1.0)); h, w = fr.shape[1:3]
    foc = sh.get('focus', (0.5, 0.5)); push = sh.get('push', 0.05)
    if sh.get('reverse'): idx = idx[::-1]
    def f(j):
        u = j / max(1, n - 1); x = grade(place(fr[idx[j]], cover_T(w, h, u, push, foc)), sh['g'])
        if sh.get('halt'):   # once the take has stopped, the light goes out of it
            k = ease((u - 0.6) / 0.3); x = (x * (1 - 0.5 * k) + x.mean(2, keepdims=True) * 0.5 * k) * (1 - 0.45 * k)
        return (x ** sh['gamma'] if sh.get('gamma') else x) * sh.get('dim', 1.0)
    return f

def target_fn(sh, n):
    """what a develop/dissolve resolves into: an archive pick, or another kind ('kind:<name>' with params under 'tp')"""
    if sh['src'].startswith('kind:'):
        return KINDS[sh['src'][5:]](dict(sh.get('tp', {}), i=sh['i'], f0=sh['f0'], f1=sh['f1']), n)
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n, rate=sh.get('speed', 1.0)); h, w = fr.shape[1:3]
    gm = sh.get('gamma', 1.0)
    return lambda j: grade(place(fr[idx[j]], cover_T(w, h, j / max(1, n - 1), sh.get('push', 0.05), sh.get('focus', (0.5, 0.5)))), sh['g']) ** gm

_SUBSHADE = (1 - 0.6 * np.clip((np.arange(H, dtype=np.float32) - 560) / 70, 0, 1))[:, None, None]
def k_develop(sh, n):
    """a storyboard panel, printed in the film's stock, develops into the moving picture: darks first, as a print does.
    panel, crop, hold (s), soft (blur), dev (s), src (+ c0/g) or src='kind:<name>' with tp={...}, fadein"""
    P = cv2.GaussianBlur(panel(sh['panel'], sh.get('crop')), (0, 0), sh.get('soft', 1.1)); ph, pw = P.shape[:2]
    hold = int(sh.get('hold', 1.2) * FPS); dev = int(sh.get('dev', 1.4) * FPS); tgt = target_fn(sh, n)
    pg = sh.get('pg', sh.get('g', 'neutral')); pg = 'neutral' if pg == 'paper' else pg
    def f(j):
        u = j / max(1, n - 1)
        pan = grade(place(P, (1.0 + 0.07 * u, -(pw - W) / 2 - 30 * u, -(ph - H) / 2 - 14 * u)), pg) * (ease(j / 9) if sh.get('fadein') else 1.0) * _SUBSHADE   # a panel's own caption band is shaded so the subtitle reads over it
        if j < hold: return pan
        t = tgt(j); t = t[1].astype(np.float32) / 255 if isinstance(t, tuple) else t; v = (j - hold) / dev
        if v >= 1: return t
        L = cv2.GaussianBlur(t.mean(2), (0, 0), 6); m = np.clip((v * 1.5 - L) / 0.35, 0, 1)[..., None]
        return pan * (1 - m) + t * m
    return f

def k_insert(sh, n):
    """a finished beat (e.g. a sample beat's web encode) dropped in whole: path, c0 (s into it), g (tone it into the stock)"""
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(sh.get('c0', 0)), '-i', sh['path'], '-frames:v', str(n), '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    fr = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W, 3)
    if sh.get('g'):   # tone the beat into the series stock (its burned-in text is toned with it)
        return lambda j: grade(fr[min(j, len(fr) - 1)], sh['g'])
    return lambda j: ('RAW', fr[min(j, len(fr) - 1)])

def k_two(sh, n):
    """the two figures side by side: src (left, tone g) | src2 (right, tone g2), each centred on its focus"""
    A, ia = read_frames(sh['src'], sh.get('c0', 0), n, rate=sh.get('speed', 1.0)); B, ib = read_frames(sh['src2'], sh.get('c0b', 0), n, rate=sh.get('speed2', 1.0))
    ha, wa = A.shape[1:3]; hb, wb = B.shape[1:3]
    def f(j):
        u = j / max(1, n - 1)
        L = grade(place(A[ia[j]], cover_T(wa, ha, u, 0.05, sh.get('focus', (0.5, 0.45)))), sh.get('g', 'cool'))
        R = grade(place(B[ib[j]], cover_T(wb, hb, u, 0.04, sh.get('focus2', (0.5, 0.5)))), sh.get('g2', 'warm'))
        x = np.empty_like(L); x[:, :W // 2] = L[:, W // 4:W // 4 + W // 2]; x[:, W // 2:] = R[:, W // 4:W // 4 + W // 2]
        x[:, W // 2 - 1:W // 2 + 1] = np.array([0.94, 0.92, 0.88]); return x
    return f

def k_title(sh, n):
    """the series title card: the two worlds split down the middle (src cool | src2 warm), chapter, title, subtitle"""
    A, ia = read_frames(sh['src'], sh.get('c0', 0), n); B, ib = read_frames(sh['src2'], sh.get('c0b', 0), n); ha, wa = A.shape[1:3]; hb, wb = B.shape[1:3]
    t1, t2, t3 = sh.get('times', (0.45, 1.45, 3.2))
    def f(j):
        t = j / FPS; u = j / max(1, n - 1)
        L = grade(place(A[ia[j]], cover_T(wa, ha, u, 0.04, sh.get('focus', (0.5, 0.5)))), sh.get('g', 'cool'))
        R = grade(place(B[ib[j]], cover_T(wb, hb, u, 0.04, sh.get('focus2', (0.5, 0.5)))), sh.get('g2', 'warm'))
        x = L.copy(); x[:, W // 2:] = R[:, W // 2:]; x *= 0.62 + 0.38 * (1 - ease((t - 0.3) / 1.0)); im, d = layer()
        d.line([(W // 2 * S2, 0), (W // 2 * S2, H * S2)], fill=(240, 236, 228, 200), width=2 * S2)
        text_c(d, sh['chapter'], F_SANS, 18, 640, 214, ease((t - t1) / 0.4), WHITE, True)
        text_c(d, sh['title'], F_TITLE, 52 if len(sh['title']) < 28 else 44, 640, 250, ease((t - t2) / 0.5), WHITE, True)
        text_c(d, sh['subtitle'], F_ITAL, 30, 640, 336, ease((t - t3) / 0.5), WHITE, True)
        return over(x, down(im))
    return f

def k_notes(sh, n):
    """handwriting on paper, one line at a time: lines [..], show (how many), done (all written), seed, tone (paper rgb), ink"""
    pp = paper(tuple(sh.get('tone', CREAM)), seed=sh.get('seed', 11)); lines = sh['lines']; m = sh.get('show', len(lines)); ink = tuple(sh.get('ink', GRAPHITE))
    for y in range(150, H, 56): pp[y:y + 1, MATTE:W - MATTE] *= np.array([0.86, 0.9, 0.97])
    def f(j):
        u = j / max(1, n - 1); im, d = layer(); F = font(F_HAND, sh.get('size', 40) * S2)
        for i, s in enumerate(lines[:m]):
            y = 150 + 70 * i - 44
            if i < m - 1 or sh.get('done'): d.text((150 * S2, y * S2), s, font=F, fill=ink + (235,)); continue
            v = ease((u - 0.1) / 0.75); tw = d.textlength(s, font=F)
            t = Image.new('RGBA', (int(tw) + 40, 70 * S2), (0, 0, 0, 0)); ImageDraw.Draw(t).text((0, 0), s, font=F, fill=ink + (235,))
            t = np.asarray(t).copy(); t[:, int(tw * v):, 3] = 0; im.alpha_composite(Image.fromarray(t), (150 * S2, int(y * S2)))
        x = over(pp, down(im)); return grade(u8(x), 'paper') if not sh.get('push', True) else grade(place(u8(x), (1.02 + 0.03 * u, -14 - 20 * u, -8 - 10 * u)), 'paper')
    return f

def k_ledger(sh, n):
    """the series verdict: over a background take, two columns -- winner (left, warm) and loser (right, cool) --
    their deeds, scores counting up on the presenter's words, and a closing line. Times are seconds from the shot start:
    t_win, t_lose (score words), t_line (closing line), t_out (fade). left/right: {name, label, rows[], score, rgb}"""
    fr, idx = read_frames(sh['src'], sh.get('c0', 0), n); h, w = fr.shape[1:3]; Lf, Rt = sh['left'], sh['right']
    tw_, tl_, tline, tout = sh['t_win'], sh['t_lose'], sh.get('t_line', sh['t_lose'] + 1.4), sh.get('t_out', n / FPS - 1.2)
    def f(j):
        t = j / FPS; u = j / max(1, n - 1)
        bg = grade(place(fr[idx[j]], cover_T(w, h, u, 0.04)), sh.get('g', 'warm')); m = ease((t - 0.1) / 0.4) * (1 - ease((t - tout) / 1.0))
        x = bg * (1 - 0.6 * m * (1 - ease((t - tout + 0.2) / 1.2))); im, d = layer()
        if m > 0:
            text_c(d, 'DECISION', F_SANS, 20, 640, 96, m, WHITE)
            for side, cx, t0 in ((Lf, 400, tw_ - 0.2), (Rt, 880, tl_ - 0.2)):
                col = tuple(side['rgb']); text_c(d, side['label'], F_SANS, 20, cx, 150, ease((t - t0 + 0.6) / 0.3) * m, col)
                for r, s in enumerate(side['rows']): text_c(d, s, F_ITAL, 22, cx, 192 + 34 * r, ease((t - t0 + 0.4 - 0.18 * r) / 0.25) * m, (236, 230, 220))
                ts = t0 + 0.2; c = int(round(side['score'] * ease((t - ts) / 0.35)))
                if t > ts: text_c(d, str(c), F_TITLE, 104, cx, 300, ease((t - ts) / 0.2) * m, col)
                if side.get('grade'): text_c(d, side['grade'], F_SANS, 18, cx, 432, ease((t - ts - 0.5) / 0.3) * m, col)
            d.line([(640 * S2, 145 * S2), (640 * S2, 440 * S2)], fill=(240, 236, 228, int(120 * m)), width=S2)
            if sh.get('line'): text_c(d, sh['line'], F_ITAL, 26, 640, 490, ease((t - tline) / 0.5) * m, WHITE)
        out = over(x, down(im)); return out * (1 - ease((t - (n / FPS - 1.0)) / 1.0)) if sh.get('fade_out', True) else out
    return f

def k_card(sh, n):
    """a slip of paper with typed or handwritten words, held on a dark ground: text, hand (bool), tone, g"""
    def f(j):
        u = j / max(1, n - 1); base = np.ones((H, W, 3), np.float32) * 0.08; pp = paper(tuple(sh.get('tone', CREAM)), seed=sh.get('seed', 5))
        im, d = layer(); F = font(F_HAND if sh.get('hand', True) else F_MONO, sh.get('size', 64) * S2); s = sh['text']; tw = d.textlength(s, font=F)
        d.text((W * S2 / 2 - tw / 2, (H / 2 - 40) * S2), s, font=F, fill=tuple(sh.get('ink', GRAPHITE)) + (240,)); slip = over(pp, down(im))
        x = base.copy(); bw, bh = sh.get('size_box', (760, 300)); x0, y0 = (W - bw) // 2, (H - bh) // 2
        x[y0:y0 + bh, x0:x0 + bw] = slip[(H - bh) // 2:(H - bh) // 2 + bh, (W - bw) // 2:(W - bw) // 2 + bw]
        M = cv2.getRotationMatrix2D((W / 2, H / 2), sh.get('angle', -3) * (1 - 0.3 * u), 1.0 + 0.06 * ease(u))
        return grade(u8(cv2.warpAffine(x, M, (W, H), borderMode=cv2.BORDER_REPLICATE)), sh.get('g', 'paper'))
    return f

KINDS = dict(arch=k_arch, develop=k_develop, insert=k_insert, two=k_two, title=k_title, notes=k_notes, ledger=k_ledger, card=k_card)
