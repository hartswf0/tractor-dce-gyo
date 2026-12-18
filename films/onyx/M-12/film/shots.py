"""M-12 "The Bishop vs The Foreman": the chapter's own code shots, on top of the kit's stock (kit/stock.py).

Two papers carry the argument:
  the Bishop's -- museum plaques tied to things by a golden thread (reference: a word names a thing);
  the Foreman's -- a working drawing on brown paper where the word is a lever that moves a stone (use).
The shop's drawers, the bloated command and the city of language are drawn on the same two papers.
Times in params are seconds from the shot's own start (edit.py computes them from the voice).
"""
import math
import numpy as np, cv2
from PIL import Image, ImageDraw
from stock import *   # noqa: F401,F403  (grade, place, read_frames, paper, layer, down, over, pline, font, ease, KINDS, ...)

GOLD = (222, 178, 84); PLAQ = (238, 230, 210); PINK = (60, 44, 36); KRAFT = (196, 168, 128); PENCIL = (58, 46, 38); RED = (178, 48, 36)
BLUE_INK = (36, 62, 104)

def plaque(d, x, y, text, sub, al, size=26):
    """a museum plaque: cream card, thin dark border, a serif noun and an italic gloss; returns its anchor (right-middle)"""
    if al <= 0: return (x, y)
    F = font(F_TITLE, size * S2); Fs = font(F_ITAL, int(size * 0.62) * S2); tw = max(d.textlength(text, font=F), d.textlength(sub, font=Fs)) / S2
    w, h = tw + 28, size * 1.9 + 12; a = int(255 * min(1, al))
    d.rectangle([(x + 4) * S2, (y + 5) * S2, (x + w + 4) * S2, (y + h + 5) * S2], fill=(0, 0, 0, int(a * 0.45)))
    d.rectangle([x * S2, y * S2, (x + w) * S2, (y + h) * S2], fill=PLAQ + (a,), outline=(70, 60, 48, a), width=2 * S2)
    d.rectangle([(x + 5) * S2, (y + 5) * S2, (x + w - 5) * S2, (y + h - 5) * S2], outline=(150, 132, 100, a), width=S2)
    d.text(((x + 14) * S2, (y + 6) * S2), text, font=F, fill=(40, 34, 28, a)); d.text(((x + 14) * S2, (y + 8 + size * 1.15) * S2), sub, font=Fs, fill=(90, 78, 64, a))
    return (x + w, y + h / 2), (x, y + h / 2), (x + w / 2, y + h)

def thread(d, a, b, u, sag=60, width=2.6):
    """the golden thread spun from a to b: a curve drawn to fraction u, with a small knot where it lands"""
    if u <= 0: return
    a, b = np.array(a, float), np.array(b, float); m = (a + b) / 2 + np.array([0, sag])
    P = [(1 - t) ** 2 * a + 2 * (1 - t) * t * m + t ** 2 * b for t in np.linspace(0, 1, 60)]
    Q = stroke_points(P, u); pline(d, [(p[0] + 1, p[1] + 2) for p in Q], (0, 0, 0, 120), width + 2); pline(d, Q, GOLD + (245,), width)
    if u >= 1: d.ellipse([(b[0] - 6) * S2, (b[1] - 6) * S2, (b[0] + 6) * S2, (b[1] + 6) * S2], outline=GOLD + (255,), width=3 * S2)

def k_label(sh, n):
    """an archive take with museum plaques tied to things in it. labels: [[text, gloss, [tx, ty], t, [px, py]], ...]"""
    base = KINDS['arch'](sh, n)
    def f(j):
        t = j / FPS; x = base(j); im, d = layer()
        for text, gloss, tgt, t0, pos in sh['labels']:
            al = ease((t - t0) / 0.3)
            if al <= 0: continue
            r, l, btm = plaque(d, pos[0], pos[1], text, gloss, al, sh.get('size', 26))
            anchor = r if tgt[0] > pos[0] + 60 else (l if tgt[0] < pos[0] else btm)
            thread(d, anchor, tgt, ease((t - t0 - 0.15) / sh.get('spin', 0.8)), sh.get('sag', 50))
        return over(x * sh.get('dim', 1.0), down(im))
    return f

def k_necklace(sh, n):
    """'the sentence is but a necklace of such names': nouns threaded as beads on a golden thread, on the Bishop's velvet"""
    rng = np.random.default_rng(7); vel = np.ones((H, W, 3), np.float32) * np.array([0.20, 0.08, 0.10], np.float32)
    folds = cv2.GaussianBlur(rng.normal(0, 1, (H // 8, W // 8)).astype(np.float32), (0, 0), 4); vel *= 1 + cv2.resize(folds, (W, H))[..., None] * 0.35
    yy, xx = np.mgrid[0:H, 0:W]; vel *= (1.15 - 0.5 * np.hypot((xx - W / 2) / W, (yy - H / 2) / H))[..., None]
    words = sh['words']; xs = np.linspace(170, 1110, len(words)); cy = lambda x: 250 + 120 * (1 - ((x - 640) / 520) ** 2)
    def f(j):
        t = j / FPS; im, d = layer(); u = ease(t / 0.9)
        P = [(x, cy(x)) for x in np.linspace(60, 1220, 80)]; Q = stroke_points(P, u)
        pline(d, [(p[0], p[1] + 3) for p in Q], (0, 0, 0, 140), 5); pline(d, Q, GOLD + (240,), 3)
        for k, (w_, x) in enumerate(zip(words, xs)):
            al = ease((t - 0.5 - k * sh.get('step', 0.32)) / 0.25)
            if al <= 0: continue
            F = font(F_TITLE, 28 * S2); tw = d.textlength(w_, font=F) / S2; y = cy(x); rx, ry = tw / 2 + 22, 30
            d.ellipse([(x - rx + 3) * S2, (y - ry + 6) * S2, (x + rx + 3) * S2, (y + ry + 6) * S2], fill=(0, 0, 0, int(120 * al)))
            d.ellipse([(x - rx) * S2, (y - ry) * S2, (x + rx) * S2, (y + ry) * S2], fill=PLAQ + (int(255 * al),), outline=GOLD + (int(255 * al),), width=3 * S2)
            d.text(((x - tw / 2) * S2, (y - 19) * S2), w_, font=F, fill=(46, 32, 30, int(255 * al)))
        x = grade(u8(over(np.clip(vel, 0, 1), down(im))), 'paper'); y = x.mean(2, keepdims=True)
        return (x * 0.45 + y * 0.55) * np.array([0.95, 0.97, 1.03])   # the Bishop's velvet, mostly into the silver stock
    return f

def kraft(seed=3):
    p = paper(KRAFT, seed=seed); rng = np.random.default_rng(seed)
    cr = cv2.GaussianBlur(rng.normal(0, 1, (H // 16, W // 16)).astype(np.float32), (0, 0), 1.2); cr = cv2.resize(cr, (W, H), interpolation=cv2.INTER_CUBIC)
    gx = cv2.Sobel(cr, cv2.CV_32F, 1, 0, ksize=3); return np.clip(p * (1 + 0.10 * gx[..., None]), 0, 1)   # crumpled: a working drawing from a pocket

def k_lever(sh, n):
    """the Foreman's working drawing: the word 'SLAB!' is a lever; thrown, it drives the slab along a track onto the wall.
    t_throw (s), notes [[text, t], ...] written in pencil, done (start thrown)"""
    pp = kraft(5); piv = np.array([250.0, 470.0]); L = 230
    def f(j):
        t = j / FPS; im, d = layer(); v = 1.0 if sh.get('done') else ease((t - sh.get('t_throw', 0.8)) / 0.55)
        ang = math.radians(-115 + 70 * v); tip = piv + L * np.array([math.cos(ang), math.sin(ang)]); tail = piv - 70 * np.array([math.cos(ang), math.sin(ang)])
        ink = BLUE_INK + (235,)
        pline(d, [(120, 520), (1180, 520)], ink, 2.2); [pline(d, [(x, 520), (x - 14, 536)], ink, 1.2) for x in range(130, 1180, 26)]   # ground hatching
        d.polygon([((piv[0] - 34) * S2, 520 * S2), ((piv[0] + 34) * S2, 520 * S2), (piv[0] * S2, (piv[1] + 4) * S2)], outline=ink, width=3 * S2)
        pline(d, [tail, tip], ink, 7); d.ellipse([(piv[0] - 9) * S2, (piv[1] - 9) * S2, (piv[0] + 9) * S2, (piv[1] + 9) * S2], fill=PLAQ + (255,), outline=ink, width=3 * S2)
        F = font(F_SANS, 34 * S2); tw = d.textlength('SLAB!', font=F) / S2; hx, hy = tip - np.array([tw / 2, 26])
        d.rounded_rectangle([(hx - 12) * S2, (hy - 6) * S2, (hx + tw + 12) * S2, (hy + 46) * S2], radius=10 * S2, fill=(170, 60, 36, 240)); d.text((hx * S2, hy * S2), 'SLAB!', font=F, fill=(250, 240, 226, 255))
        sx = 420 + 380 * ease((t - sh.get('t_throw', 0.8) - 0.25) / 1.1) if not sh.get('done') else 800   # the slab on its carriage
        pline(d, [tail, (sx - 10, 470)], ink, 3)
        d.rectangle([sx * S2, 448 * S2, (sx + 150) * S2, 500 * S2], fill=(214, 206, 190, 245), outline=ink, width=3 * S2)
        for wx in (sx + 22, sx + 128): d.ellipse([(wx - 12) * S2, 500 * S2, (wx + 12) * S2, 520 * S2], outline=ink, width=3 * S2)
        for r in range(6):   # the wall it is building
            for c in range(3 - r % 2):
                bx = 1110 - c * 60 - (30 if r % 2 else 0); by = 500 - r * 34; d.rectangle([bx * S2, by * S2, (bx + 58) * S2, (by + 32) * S2], outline=ink, width=2 * S2)
        Fh = font(F_HAND, 42 * S2)
        for text, t0, (x0, y0) in sh.get('notes', []):
            al = ease((t - t0) / 0.35)
            if al > 0: d.text((x0 * S2, y0 * S2), text, font=Fh, fill=(36, 28, 22, int(250 * al)))
        u = j / max(1, n - 1); x = over(pp, down(im)); return grade(place(u8(x), (1.02 + 0.025 * u, -12 - 16 * u, -8 - 8 * u)), 'paper')
    return f

def k_definition(sh, n):
    """'I did not offer him a definition': a dictionary entry, struck through in the Foreman's red pencil at t_strike"""
    pp = paper((232, 226, 212), seed=21)
    def f(j):
        t = j / FPS; im, d = layer(); F = font(F_TITLE, 52 * S2); Fi = font(F_ITAL, 34 * S2)
        d.text((190 * S2, 230 * S2), 'slab', font=F, fill=(30, 28, 26, 250)); d.text((330 * S2, 244 * S2), '(n.)', font=Fi, fill=(80, 70, 60, 250))
        d.text((190 * S2, 320 * S2), 'a large, thick, flat piece of stone,', font=Fi, fill=(40, 36, 32, 250)); d.text((190 * S2, 368 * S2), 'usually square or rectangular.', font=Fi, fill=(40, 36, 32, 250))
        v = ease((t - sh['t_strike']) / 0.35)
        if v > 0: pline(d, stroke_points([(170, 272), (520, 262), (980, 280), (1050, 270)], v), RED + (230,), 6); pline(d, stroke_points([(170, 362), (760, 350), (1000, 366)], ease((t - sh['t_strike'] - 0.3) / 0.3)), RED + (230,), 6)
        u = j / max(1, n - 1); return grade(place(u8(over(pp, down(im))), (1.0 + 0.04 * u, -10 * u, -8 * u)), 'paper')
    return f

def k_drawers(sh, n):
    """the shop: a cabinet of labelled drawers. mode 'apples': APPLES opens on five red apples (t_open), a colour chart finds
    RED (t_chart), the numbers one to five are said over the apples (t_count, one each 0.42 s). mode 'five': the drawer
    marked FIVE slides open on nothing (t_open), and a question mark is pencilled in it (t_q)."""
    pp = paper((226, 214, 190), seed=31); labels = ['PEARS', 'APPLES', 'LEMONS', 'PLUMS', 'FIVE', 'FIGS'] if sh['mode'] == 'five' else ['PEARS', 'APPLES', 'LEMONS', 'PLUMS', 'NUTS', 'FIGS']
    cells = [(180 + (k % 3) * 300, 120 + (k // 3) * 200) for k in range(6)]; target = 4 if sh['mode'] == 'five' else 1
    def f(j):
        t = j / FPS; im, d = layer(); ink = (60, 44, 30, 240); Fl = font(F_TITLE, 22 * S2); nums = []; qpos = []
        d.rectangle([150 * S2, 90 * S2, 1090 * S2, 520 * S2], fill=(120, 84, 52, 255), outline=ink, width=4 * S2)
        o = ease((t - sh['t_open']) / 0.6)
        for k, (cx, cy) in enumerate(cells):
            dx = 0; dy = 60 * o if k == target else 0; s = 1 + 0.12 * o if k == target else 1
            w, h = 250 * s, 160 * s; x0, y0 = cx + 125 - w / 2, cy + dy
            if k == target and o > 0:   # the drawer's inside, pulled toward us
                d.rectangle([x0 * S2, (y0 - 40 * o) * S2, (x0 + w) * S2, (y0 + h * 0.62) * S2], fill=(70, 48, 30, 255))
                if sh['mode'] == 'apples':
                    for a in range(5):
                        ax, ay = x0 + 40 + a * (w - 80) / 4, y0 + 20; d.ellipse([(ax - 22) * S2, (ay - 20) * S2, (ax + 22) * S2, (ay + 22) * S2], fill=(176, 40, 34, 255), outline=(90, 20, 16, 255), width=2 * S2)
                        nums.append((ax, ay, a))
                elif ease((t - sh.get('t_q', 99)) / 0.4) > 0: qpos.append((x0 + w / 2, y0 - 30))
            d.rectangle([x0 * S2, (y0 + h * 0.3) * S2, (x0 + w) * S2, (y0 + h) * S2], fill=(168, 124, 80, 255), outline=ink, width=3 * S2)
            lw = d.textlength(labels[k], font=Fl) / S2; d.rectangle([(x0 + w / 2 - lw / 2 - 10) * S2, (y0 + h * 0.48) * S2, (x0 + w / 2 + lw / 2 + 10) * S2, (y0 + h * 0.48 + 32) * S2], fill=PLAQ + (255,), outline=ink, width=2 * S2)
            d.text(((x0 + w / 2 - lw / 2) * S2, (y0 + h * 0.48 + 3) * S2), labels[k], font=Fl, fill=(40, 30, 22, 255))
            d.ellipse([(x0 + w / 2 - 7) * S2, (y0 + h * 0.82) * S2, (x0 + w / 2 + 7) * S2, (y0 + h * 0.82 + 14) * S2], fill=(220, 200, 150, 255))
        for ax, ay, a in nums:   # 'he recites the numbers one to five': one numeral on each apple as it is said
            c = ease((t - sh.get('t_count', 99) - 0.42 * a) / 0.15)
            if c > 0:
                Fn = font(F_SANS, 30 * S2); s_ = str(a + 1); tw = d.textlength(s_, font=Fn) / S2
                d.text(((ax - tw / 2) * S2, (ay - 18) * S2), s_, font=Fn, fill=(255, 246, 230, int(255 * c)))
        for qx, qy in qpos:
            a_ = ease((t - sh['t_q']) / 0.4); Fq = font(F_TITLE, 70 * S2); d.text(((qx - 20) * S2, (qy - 34) * S2), '?', font=Fq, fill=(240, 226, 200, int(255 * a_)))
        c = ease((t - sh.get('t_chart', 99)) / 0.4)
        if c > 0:   # the colour chart, swatches left to right; RED is ringed
            sw = [(232, 210, 60), (230, 140, 40), (176, 40, 34), (60, 110, 60), (50, 80, 150)]; nm = ['yellow', 'orange', 'red', 'green', 'blue']
            for k, col in enumerate(sw):
                x = 300 + k * 140; d.rectangle([x * S2, 560 * S2, (x + 110) * S2, 620 * S2], fill=col + (int(255 * c),), outline=(40, 30, 22, int(255 * c)), width=2 * S2)
                d.text(((x + 8) * S2, 622 * S2), nm[k], font=font(F_ITAL, 18 * S2), fill=(40, 30, 22, int(255 * c)))
            r = ease((t - sh['t_chart'] - 0.5) / 0.4)
            if r > 0: d.ellipse([566 * S2, 546 * S2, 696 * S2, 634 * S2], outline=PENCIL + (int(255 * r),), width=4 * S2)
        u = j / max(1, n - 1); return grade(place(u8(over(pp, down(im))), (1.0 + 0.03 * u, -8 * u, -6 * u)), 'paper')
    return f

def k_bloat(sh, n):
    """'Slab!' against 'Bring me a slab'. mode 'fragment' (the Bishop): SLAB! sits as a broken shard of a sentence whose
    missing words fill in around it in pencil (t_fill). mode 'bloat' (the Foreman): SLAB! stays a hard red lever-handle
    while BRING ME A SLAB swells into a balloon and drifts off the work (t_swell)."""
    pp = kraft(9) if sh['mode'] == 'bloat' else paper((226, 230, 236), seed=41)
    def f(j):
        t = j / FPS; im, d = layer(); u = j / max(1, n - 1)
        if sh['mode'] == 'fragment':
            F = font(F_SANS, 60 * S2); tw = d.textlength('SLAB!', font=F) / S2; x0 = 640 - tw / 2 + 140
            pts = [(x0 - 24, 300), (x0 + tw + 30, 286), (x0 + tw + 14, 384), (x0 - 10, 396)]
            d.polygon([(x * S2, y * S2) for x, y in pts], fill=(170, 60, 36, 235)); d.text((x0 * S2, 304 * S2), 'SLAB!', font=F, fill=(250, 240, 226, 255))
            for k, (w_, x) in enumerate((('Bring', 170), ('me', 360), ('a', 470))):
                a = ease((t - sh['t_fill'] - 0.35 * k) / 0.4)
                if a > 0:
                    Fg = font(F_ITAL, 60 * S2); d.text((x * S2, 300 * S2), w_, font=Fg, fill=(70, 90, 120, int(235 * a)))
                    tw2 = d.textlength(w_, font=Fg) / S2; d.rectangle([(x - 10) * S2, 290 * S2, (x + tw2 + 10) * S2, 392 * S2], outline=(70, 90, 120, int(160 * a)), width=2 * S2)
            g = ease((t - sh['t_fill'] - 0.9) / 0.5)
            if g > 0:   # the Bishop's grammar: a tree hung over the sentence
                tree = [((640, 150), (300, 230)), ((640, 150), (900, 230)), ((900, 230), (720, 280)), ((900, 230), (1040, 280)), ((300, 230), (210, 280)), ((300, 230), (400, 280))]
                for a_, b_ in tree: pline(d, stroke_points([a_, b_], g), (70, 90, 120, 220), 2.4)
                for lab, (x, y) in (('S', (640, 132)), ('VP', (288, 212)), ('NP', (888, 212))):
                    d.text(((x - 12) * S2, (y - 16) * S2), lab, font=font(F_SANS, 22 * S2), fill=(70, 90, 120, int(235 * g)))
            return grade(place(u8(over(pp, down(im))), (1.0 + 0.03 * u, -8 * u, -6 * u)), 'paper')
        v = ease((t - sh['t_swell']) / 2.2); rise = 160 * ease((t - sh['t_swell'] - 1.6) / 2.5)
        F = font(F_SANS, 56 * S2); d.rounded_rectangle([170 * S2, 420 * S2, 430 * S2, 500 * S2], radius=12 * S2, fill=(170, 60, 36, 245)); d.text((196 * S2, 428 * S2), 'SLAB!', font=F, fill=(250, 240, 226, 255))
        pline(d, [(300, 500), (300, 600)], BLUE_INK + (235,), 8); d.text((182 * S2, 612 * S2), 'the bare lever', font=font(F_HAND, 30 * S2), fill=PENCIL + (235,))
        cx, cy = 860, 330 - rise; rx, ry = 150 + 190 * v, 70 + 110 * v
        d.ellipse([(cx - rx) * S2, (cy - ry) * S2, (cx + rx) * S2, (cy + ry) * S2], fill=(214, 226, 238, int(220)), outline=(70, 90, 120, 240), width=3 * S2)
        pline(d, [(cx, cy + ry), (cx - 10, cy + ry + 30), (cx + 6, cy + ry + 70)], (70, 90, 120, 220), 2)
        Fb = font(F_TITLE, int(30 + 22 * v) * S2); s = 'Bring me a slab'; tw = d.textlength(s, font=Fb) / S2; d.text(((cx - tw / 2) * S2, (cy - 26 - 10 * v) * S2), s, font=Fb, fill=(46, 60, 84, 255))
        if v > 0.5: d.text(((cx - 120) * S2, (cy + ry + 80) * S2), 'a bloated command', font=font(F_HAND, 30 * S2), fill=PENCIL + (int(255 * ease((v - 0.5) / 0.3)),))
        return grade(place(u8(over(pp, down(im))), (1.0 + 0.03 * u, -8 * u, -6 * u)), 'paper')
    return f

def k_city(sh, n):
    """'Language is this city' (Wittgenstein's old town and new suburbs): an old centre of crooked streets drawn by hand,
    then straight suburbs around it; districts are named as the voice names them. names: [[text, t, [x, y]], ...]"""
    pp = kraft(12); rng = np.random.default_rng(12); pts = []
    for yy in range(150, 520, 40):
        for xx in range(380, 920, 44):
            p = np.array([xx + (22 if (yy // 40) % 2 else 0), yy]) + rng.normal(0, 12, 2)
            if ((p[0] - 640) / 250) ** 2 + ((p[1] - 330) / 175) ** 2 < 1: pts.append(p)
    sub = cv2.Subdiv2D((0, 0, W, H)); [sub.insert((float(p[0]), float(p[1]))) for p in pts]; old = []; seen = set()
    for x1, y1, x2, y2, x3, y3 in sub.getTriangleList():
        for a_, b_ in (((x1, y1), (x2, y2)), ((x2, y2), (x3, y3)), ((x3, y3), (x1, y1))):
            k_ = tuple(sorted((a_, b_)))
            if k_ in seen or not all(0 < v < 1300 for v in (*a_, *b_)) or math.dist(a_, b_) > 70 or rng.random() < 0.18: continue
            seen.add(k_); m = (np.array(a_) + np.array(b_)) / 2 + rng.normal(0, 3, 2); old.append([a_, tuple(m), b_])
    old.sort(key=lambda s_: math.dist(s_[1], (640, 330)))   # the town grows outward from its church
    new = []
    for x0, y0, cols, rows in ((120, 90, 6, 4), (930, 380, 6, 4), (120, 430, 5, 3), (960, 80, 5, 4)):
        for c in range(cols + 1): new.append([(x0 + c * 36, y0), (x0 + c * 36, y0 + rows * 36)])
        for r in range(rows + 1): new.append([(x0, y0 + r * 36), (x0 + cols * 36, y0 + r * 36)])
    def f(j):
        t = j / FPS; u = j / max(1, n - 1); im, d = layer(); ink = (64, 48, 36, 235)
        v = ease(t / sh.get('t_old', 1.4))
        m_ = len(old)
        for k, pts_ in enumerate(old): pline(d, stroke_points(pts_, np.clip(v * m_ / 4 - k / 4, 0, 1)), ink, 2.0)
        d.polygon([(630 * S2, 300 * S2), (650 * S2, 300 * S2), (640 * S2, 270 * S2)], outline=ink, width=2 * S2)   # the old church at the centre
        w = ease((t - sh.get('t_new', 2.0)) / 1.0)
        for k, s in enumerate(new): pline(d, stroke_points(s, np.clip(w * len(new) / 6 - k / 6, 0, 1)), BLUE_INK + (230,), 1.8)
        for text, t0, (x, y) in sh['names']:
            a = ease((t - t0) / 0.4)
            if a > 0: d.text((x * S2, y * S2), text, font=font(F_HAND, 40 * S2), fill=(36, 28, 22, int(250 * a)))
        return grade(place(u8(over(pp, down(im))), (1.04 - 0.04 * ease(u), -26 + 20 * ease(u), -14 + 10 * ease(u))), 'paper')
    return f


def k_void(sh, n):
    """'you are looking for a ghost': in the dark museum a spotlit plinth stands empty. The plaque FIVE is hung (t_hang) and
    its golden thread is spun to the thing it names -- and lands on air over the plinth; at t_drop the thread goes slack and
    the plaque falls away into the dark."""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    spot = np.clip(1 - np.hypot((xx - 760) / 330, (yy - 420) / 420), 0, 1) ** 1.6
    base = np.ones((H, W, 3), np.float32) * 0.035 + spot[..., None] * np.array([0.30, 0.31, 0.33], np.float32)
    def f(j):
        t = j / FPS; im, d = layer()
        # the plinth: a stone block with its top lit, nothing on it
        d.rectangle([660 * S2, 470 * S2, 860 * S2, 640 * S2], fill=(92, 92, 96, 255)); d.rectangle([640 * S2, 450 * S2, 880 * S2, 474 * S2], fill=(150, 150, 156, 255))
        d.rectangle([660 * S2, 474 * S2, 860 * S2, 486 * S2], fill=(60, 60, 64, 255))
        al = ease((t - sh['t_hang']) / 0.35); fall = ease((t - sh['t_drop']) / 0.9)
        if al > 0 and fall < 0.99:
            py = 200 + 520 * fall ** 1.6; rot = 0.0
            r, l, btm = plaque(d, 250, py, 'FIVE', 'n.  a number', al * (1 - fall), 30)
            if fall <= 0: thread(d, r, (760, 400), ease((t - sh['t_hang'] - 0.3) / 0.9), 70)
            else:   # slack: the thread hangs from the falling plaque
                thread(d, r, (r[0] + 90, r[1] + 160 * fall), 1.0 - fall, 20)
        g = ease((t - sh['t_hang'] - 1.3) / 0.8) * (1 - fall) * (0.6 + 0.4 * math.sin(t * 5))
        x = base.copy()
        if g > 0:   # where the thing should be: only a faint shimmer of air
            halo = np.clip(1 - np.hypot((xx - 760) / 60, (yy - 395) / 70), 0, 1) ** 2 * 0.10 * g; x += halo[..., None]
        return grade(u8(over(np.clip(x, 0, 1), down(im))), 'cool')
    return f

KINDS.update(void=k_void, label=k_label, necklace=k_necklace, lever=k_lever, definition=k_definition, drawers=k_drawers, bloat=k_bloat, city=k_city)
