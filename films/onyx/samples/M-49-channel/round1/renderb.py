#!/usr/bin/env python3
"""M-49 R4 'Through the channel' sample beat B: map against feel.
The Planner's plan is a ruled channel (cool ink, straight, drawn once). The Pilot's line is the ship's own track,
measured from the footage (bow waterline per frame, pinned to the water by the pier's pan), so it bends where the
real ship bent. On the open water, warm streaks follow the measured optical flow: she reads the water.
Film time = R4 voice time. Writes out/beat_v.mp4, out/trace.json, out/motion.json (envelopes for the mix)."""
import json, glob, subprocess, math, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

FPS = 24; W, H = 1280, 720; DUR = 14.40
MATTE = 24  # one identical pillar matte on every shot
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('out', exist_ok=True)
WARM = (226, 58, 30); COOL = (120, 196, 232)
F_IT = ImageFont.truetype('fonts/merriweather-latin-400-italic.ttf', 30)
F_B = ImageFont.truetype('fonts/inter-latin-700-normal.ttf', 32)

def clip(cid): return glob.glob(f'clips/{cid}*.mp4')[0]
SIZE = {'dc44340a': (854, 480)}

# The Planner (a man at a headset, 1962) is one take, cut in twice; the Pilot is never a face: the ship, the water, hands.
SHOTS = [
    dict(n='plan', f0=0.00, f1=1.85, cid='06585d11', c0=0.00, T0=(2.0, 0, -110), T1=(2.1, -40, -130), g='cool'),
    dict(n='ship1', f0=1.85, f1=5.25, cid='5c80f5c2', c0=1.30, T0=(2.0, 0, -240), T1=(2.06, -20, -252), g='warm'),
    dict(n='chart', f0=5.25, f1=6.95, cid='5d20cbd9', c0=0.55, T0=(2.0, 0, -160), T1=(2.15, -70, -205), g='cool'),
    dict(n='water', f0=6.95, f1=8.40, cid='a9172d4b', c0=1.70, T0=(2.0, 0, -200), T1=(2.1, -40, -230), g='warm'),
    dict(n='wheel', f0=8.40, f1=10.65, cid='dc44340a', c0=0.30, T0=(1.5, 0, 0), T1=(1.6, -60, -40), g='warm'),
    dict(n='accuse', f0=10.65, f1=12.55, cid='06585d11', c0=2.60, T0=(2.15, -60, -150), T1=(2.25, -100, -175), g='cool'),
    dict(n='ship2', f0=12.55, f1=DUR, cid='5c80f5c2', c0=8.90, T0=(2.0, 0, -240), T1=(2.1, -40, -262), g='warm'),
]

def load_frames(sh):
    n = int(round((sh['f1'] - sh['f0']) * FPS)) + 2; w, h = SIZE.get(sh['cid'], (640, 480))
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f"{sh['c0']:.3f}", '-i', clip(sh['cid']), '-vf', f'fps={FPS}', '-frames:v', str(n),
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w, 3)

def ease(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)
def T_at(sh, F):
    u = ease((F - sh['f0']) / (sh['f1'] - sh['f0'])); return tuple(a + (b - a) * u for a, b in zip(sh['T0'], sh['T1']))
def place(fr, T):
    s, ox, oy = T; return cv2.warpAffine(fr, np.float32([[s, 0, ox], [0, s, oy]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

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
def ctime(sh, F): return sh['c0'] + (F - sh['f0'])

# ---------- the ship, measured: bow waterline per frame + pan of the pier (pan held linear where the hull hides the pier)
TR = json.load(open('ship_track.json')); P2 = json.load(open('pan2.json'))
def pan_at(ct):
    i = int(round(ct * 24)); i = max(0, min(len(P2) - 1, i))
    if ct <= 4.5: return P2[i]
    p45 = P2[int(4.5 * 24)]; v0, v1 = -15.6, -24.0
    if ct <= 9.0: u = (ct - 4.5); return p45 + v0 * u + (v1 - v0) * u * u / 9.0
    return p45 + (v0 + v1) / 2 * 4.5 + (P2[i] - P2[int(9.0 * 24)])
BOW = [(o['t'], o['bow'] - pan_at(o['t']), o['bow_y'] + 4) for o in TR if 'bow' in o and o['bow'] > 22 and 1.0 <= o['t'] <= 7.3 and o['bow_y']]
def smooth(pts, k=9):
    a = np.array([[x, y] for _, x, y in pts], np.float32); b = a.copy()
    for i in range(len(a)): b[i] = a[max(0, i - k):i + k + 1].mean(0)
    return [(t, float(x), float(y)) for (t, _, _), (x, y) in zip(pts, b)]
BOW = smooth(BOW)
# Measured: the bow's track is a straight line (residual sd 0.5 px against a least-squares line). So the ruled plan is
# that line, and the Pilot's track lies on it: the straightness is real. What the film adds is where it came from.
_b = np.array([[x, y] for _, x, y in BOW]); _A = np.c_[np.ones(len(_b)), _b[:, 0]]; PC = np.linalg.lstsq(_A, _b[:, 1], rcond=None)[0]
RESID_SD = float((_b[:, 1] - _A @ PC).std())
def plan_y(xw, off=0.0): return float(PC[0] + PC[1] * xw + off)
PLAN = dict(c=[float(v) for v in PC], edges=15, x=(950, -520), resid_sd=RESID_SD)
MOTION = {}

def to_out_world(xw, y, sh, F):
    s, ox, oy = T_at(sh, F); ct = ctime(sh, F); return ((xw + pan_at(ct)) * s + ox, y * s + oy)

def wobbly_line(d, pts, seed, col, width, amp=1.2):
    rng = np.random.default_rng(seed); q = []
    for i, (x, y) in enumerate(pts): q.append((x + rng.normal(0, amp), y + rng.normal(0, amp)))
    if len(q) > 1: d.line(q, fill=col, width=width, joint='curve')

def draw_ship_lines(lay, sh, F, k):
    d = ImageDraw.Draw(lay, 'RGBA'); S = 2; ct = ctime(sh, F)
    # the plan: three ruled lines, drawn on at the start of the first ship shot (a ruler stroke, right to left)
    on = 1.0 if sh['n'] == 'ship2' else ease((F - sh['f0'] - 0.1) / 0.35)
    x0w, x1w = PLAN['x']; xe = x0w + (x1w - x0w) * on
    def ruled(off, col, wdt, dash):
        a = to_out_world(x0w, plan_y(x0w, off), sh, F); b = to_out_world(xe, plan_y(xe, off), sh, F)
        if not dash: d.line([(a[0] * S, a[1] * S), (b[0] * S, b[1] * S)], fill=col, width=wdt * S); return
        n = int(math.hypot(b[0] - a[0], b[1] - a[1]) / 22)
        for i in range(n):
            u0, u1 = i / n, (i + 0.55) / n
            d.line([((a[0] + (b[0] - a[0]) * u0) * S, (a[1] + (b[1] - a[1]) * u0) * S), ((a[0] + (b[0] - a[0]) * u1) * S, (a[1] + (b[1] - a[1]) * u1) * S)], fill=col, width=wdt * S)
    if on > 0:
        ruled(-PLAN['edges'], COOL + (170,), 2, False); ruled(PLAN['edges'], COOL + (170,), 2, False)
    # the Pilot: the bow's own track, up to now (all of it in the last shot)
    pts = [(t, x, y) for t, x, y in BOW if t <= ct]
    if len(pts) > 1:
        q = [to_out_world(x, y, sh, F) for _, x, y in pts]; q = [(x * S, y * S) for x, y in q]
        wobbly_line(d, q, k // 2, WARM + (255,), 6 * S, 1.4 * S)
        if sh['n'] == 'ship1':
            x, y = q[-1]; r = 7 * S; d.ellipse([x - r, y - r, x + r, y + r], outline=WARM + (255,), width=3 * S)
    if on > 0: ruled(0, COOL + (235,), 3, True)
    if sh['n'] == 'ship2' and 'wheel' in MOTION:
        # montage claim, declared: the wheel's measured hand movement laid along the straight track,
        # one tick for every 1/18 of the total movement (ticks bunch where the hands worked hardest)
        env = np.array(MOTION['wheel']['env']); env[:8] = 0; cs = np.cumsum(env); Q = cs[-1] / 18
        pk = [int(np.searchsorted(cs, Q * (j + 0.5))) for j in range(18)]
        grow = ease((F - sh['f0'] - 0.3) / 1.2); xs = BOW[0][1], BOW[-1][1]
        for j, i in enumerate(pk[:int(len(pk) * grow)]):
            u = i / len(env); xw = xs[0] + (xs[1] - xs[0]) * u; L = 6 + 12 * min(1, math.sqrt(env[i] / env.max()))
            a = to_out_world(xw, plan_y(xw), sh, F); b = to_out_world(xw, plan_y(xw, -L), sh, F)
            d.line([(a[0] * S, a[1] * S), (b[0] * S, b[1] * S)], fill=WARM + (235,), width=3 * S)
    return [round(v, 1) for v in to_out_world(BOW[-1][1], BOW[-1][2], sh, F)] if pts else None

# ---------- the water: particles advected by measured optical flow
FLOW = {}
def water_flow(frames):
    g = [cv2.resize(cv2.cvtColor(f, cv2.COLOR_RGB2GRAY), (320, 240)) for f in frames]
    return [cv2.calcOpticalFlowFarneback(g[i], g[i + 1], None, 0.5, 3, 21, 3, 5, 1.1, 0) * 2 for i in range(len(g) - 1)]
PARTS = None
def draw_water(lay, sh, F, i, k):
    global PARTS
    fl = FLOW['water'][min(i, len(FLOW['water']) - 1)]
    if PARTS is None:
        rng = np.random.default_rng(3); PARTS = [[(float(x), float(y))] for x, y in zip(rng.uniform(20, 620, 140), rng.uniform(140, 470, 140))]
    d = ImageDraw.Draw(lay, 'RGBA'); s, ox, oy = T_at(sh, F); S = 2
    for p in PARTS:
        x, y = p[-1]; xi, yi = int(np.clip(x / 2, 0, 319)), int(np.clip(y / 2, 0, 239)); dx, dy = fl[yi, xi]
        p.append((x + dx, y + dy)); del p[:-9]
        q = [((px * s + ox) * S, (py * s + oy) * S) for px, py in p]
        if len(q) > 2 and all(qq[1] < 600 * S for qq in q):
            a = int(200 * ease((F - sh['f0']) / 0.4)); d.line(q, fill=WARM + (a,), width=3 * S, joint='curve')

def draw_wheel(lay, sh, F):
    env = np.array(MOTION['wheel']['env']); n = min(len(env), int(round((F - sh['f0']) * FPS)) + 1)
    if n < 2: return
    d = ImageDraw.Draw(lay, 'RGBA'); S = 2; x0, x1, yb = 90, 1190, 612; tot = (sh['f1'] - sh['f0']) * FPS
    q = [((x0 + (x1 - x0) * i / tot) * S, (yb - 70 * min(1.0, math.sqrt(env[i] / env[8:].max()))) * S) for i in range(n)]
    d.line(q, fill=WARM + (235,), width=4 * S, joint='curve')
    d.line([(x0 * S, yb * S), ((x0 + (x1 - x0) * (n - 1) / tot) * S, yb * S)], fill=WARM + (90,), width=2 * S)

SUBS = [(0.50, 1.84, 'The Planner watches nervously', 'n'), (1.86, 4.98, 'as the Pilot guides the ship through the narrow channel.', 'n'),
        (5.30, 6.86, 'She does not look at the chart.', 'n'), (7.00, 8.30, 'She looks at the water.', 'n'),
        (8.45, 10.58, 'She makes tiny adjustments to the wheel.', 'n'), (11.02, 12.30, '\u201cYou are improvising.\u201d', 'd'),
        (12.72, 14.00, 'accuses The Planner.', 'n')]
def draw_sub(img, F):
    for a, b, t, st in SUBS:
        if a <= F < b:
            d = ImageDraw.Draw(img, 'RGBA'); f = F_IT if st == 'n' else F_B; tw = d.textlength(t, font=f); x, y = (W - tw) / 2, H - 78
            for dx, dy in ((0, 2), (1, 1), (-1, 1), (0, 0)): d.text((x + dx, y + dy + 1), t, font=f, fill=(0, 0, 0, 170))
            d.text((x, y), t, font=f, fill=(248, 244, 236, 255) if st == 'n' else COOL + (255,)); return

def motion_env(frames, box):
    x0, y0, x1, y1 = box; g = [cv2.cvtColor(f, cv2.COLOR_RGB2GRAY)[y0:y1, x0:x1].astype(np.float32) for f in frames]
    return [0.0] + [float(np.abs(g[i] - g[i - 1]).mean()) for i in range(1, len(g))]

def main():
    frames = {sh['n']: load_frames(sh) for sh in SHOTS}
    FLOW['water'] = water_flow(frames['water'])
    motion = dict(chart=dict(f0=SHOTS[2]['f0'], env=motion_env(frames['chart'], (120, 150, 560, 480))),
                  wheel=dict(f0=SHOTS[4]['f0'], env=motion_env(frames['wheel'], (100, 0, 760, 480))))
    json.dump(motion, open('out/motion.json', 'w')); MOTION.update(motion)
    N = int(round(DUR * FPS)); trace = []
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', 'out/beat_v.mp4'], stdin=subprocess.PIPE)
    for k in range(N):
        F = k / FPS; sh = shot_at(F); fr = frames[sh['n']]; i = min(len(fr) - 1, int(round((F - sh['f0']) * FPS)))
        x = grade(place(fr[i], T_at(sh, F)), sh['g']); x[:, :MATTE] = 0.02; x[:, W - MATTE:] = 0.02
        img = Image.fromarray(finish(x, k))
        lay = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0)); info = None
        if sh['n'] in ('ship1', 'ship2'): info = draw_ship_lines(lay, sh, F, k)
        if sh['n'] == 'water': draw_water(lay, sh, F, i, k)
        if sh['n'] == 'wheel': draw_wheel(lay, sh, F)
        lay = lay.resize((W, H), Image.LANCZOS); img.paste(lay, (0, 0), lay); draw_sub(img, F)
        enc.stdin.write(np.asarray(img.convert('RGB')).tobytes())
        trace.append(dict(k=k, F=round(F, 4), shot=sh['n'], clip_t=round(ctime(sh, F), 3), pan=round(pan_at(ctime(sh, F)), 1) if 'ship' in sh['n'] else None, bow_end=info))
    enc.stdin.close(); enc.wait()
    json.dump(dict(fps=FPS, shots=SHOTS, plan=PLAN, bow=BOW, frames=trace), open('out/trace.json', 'w')); print('frames', N)

if __name__ == '__main__': main()
