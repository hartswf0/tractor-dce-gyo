"""Sample B mix: R4 voice; a sound per place; the pencil's scratch driven by the measured pencil motion; at the wheel a
soft click for every 1/18 of measured hand movement, and the same clicks again as the 18 ticks land on the track.
All effects made in code (odyssey-game sfx + synthesis). Linear gain to -18 LUFS."""
import subprocess, numpy as np, re, json, math
SR = 48000; FPS = 24; DUR = 14.40; N = int(DUR * SR)
SFX = '/home/user/tractor-dce-gyo/play/odyssey-game/sfx/'
def rd(p, ss=0, t=None):
    a = ['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', p] + (['-t', str(t)] if t else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.float32).copy()
def db(x): return 10 ** (x / 20)
def fade(x, i=0.01, o=0.05):
    n = len(x); a = np.ones(n); ni, no = max(1, int(i * SR)), max(1, int(o * SR)); a[:ni] = np.linspace(0, 1, ni); a[n - no:] *= np.linspace(1, 0, no); return x * a
out = np.zeros((N, 2), np.float32)
def put(x, t, g, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x * math.sqrt(1 - pan), x * math.sqrt(1 + pan)], 1)
    out[i:i + len(x)] += x * db(g)
def colour(n, seed, lo, hi, slope):
    w = np.random.default_rng(seed).normal(0, 1, n + 4096); f = np.fft.rfft(w); fr = np.fft.rfftfreq(len(w), 1 / SR)
    f *= np.maximum(fr, 20) ** slope; f[fr < lo] *= (np.maximum(fr[fr < lo], 1) / lo) ** 2; f[fr > hi] *= np.exp(-(fr[fr > hi] - hi) / (hi * 0.4))
    x = np.fft.irfft(f)[:n]; return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
def loop(src, n, off):
    L = len(src); X = int(0.4 * SR); b = np.zeros(n + 2 * L); q = -int(off * SR) % L - L
    while q < n:
        s = src.copy(); s[:X] *= np.linspace(0, 1, X); s[-X:] *= np.linspace(1, 0, X); a0 = max(0, q); b[a0:q + L] += s[a0 - q:]; q += L - X
    b = b[:n]; return (b / (np.sqrt((b ** 2).mean()) + 1e-9)).astype(np.float32)
t = np.arange(N) / SR
def hum(n):  # control room: mains hum with a few harmonics, slight flutter
    tt = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * tt) for f, a in ((60, 1), (120, .5), (180, .3), (240, .12)))
    return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
def thrum(n):  # engine: 38 Hz body pulsed at 2.4 Hz
    tt = np.arange(n) / SR; x = np.sin(2 * np.pi * 38 * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 2.4 * tt)) + 0.3 * np.sin(2 * np.pi * 76 * tt)
    return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
SEA, SEAC, WIND = rd(SFX + 'sea.ogg'), rd(SFX + 'sea-calm.ogg'), rd(SFX + 'wind.ogg')
PLACES = [(0.00, 1.85, 'room'), (1.85, 5.25, 'harbour'), (5.25, 6.95, 'desk'), (6.95, 8.40, 'sea'), (8.40, 10.65, 'engine'),
          (10.65, 12.55, 'room'), (12.55, DUR, 'harbour')]
XF = int(0.03 * SR)
for j, (a, b, kind) in enumerate(PLACES):
    n = int((b - a) * SR) + 2 * XF; st = np.zeros((n, 2), np.float32)
    for c in range(2):
        if kind == 'room': st[:, c] = hum(n) * db(-50) + colour(n, j * 10 + c, 80, 3000, -0.5) * db(-44)
        if kind == 'desk': st[:, c] = colour(n, j * 10 + c, 60, 4000, -0.5) * db(-43)
        if kind == 'harbour': st[:, c] = loop(SEAC, n, a + c * 1.3) * db(-33) + loop(WIND, n, a + c * 2.1) * db(-41) + thrum(n) * db(-40)
        if kind == 'sea': st[:, c] = loop(SEA, n, a + c * 0.9) * db(-27) + loop(WIND, n, c * 1.7) * db(-38)
        if kind == 'engine': st[:, c] = thrum(n) * db(-34) + colour(n, j * 10 + c, 100, 2500, -0.6) * db(-42)
    env = np.ones(n); env[:XF] = np.linspace(0, 1, XF); env[-XF:] = np.linspace(1, 0, XF)
    i0 = int(a * SR) - XF; s0 = max(0, -i0); i0 = max(0, i0); seg = (st * env[:, None])[s0:]; out[i0:i0 + len(seg)] += seg[:N - i0]
out[:int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))[:, None]
M = json.load(open('out/motion.json'))
# pencil scratch: band noise whose level follows the measured pencil-region motion, frame by frame
ch = M['chart']; e = np.array(ch['env']); e = np.clip((e - np.percentile(e, 20)) / (e.max() - np.percentile(e, 20) + 1e-9), 0, 1)
n = int(len(e) / FPS * SR); g = np.interp(np.arange(n) / SR * FPS, np.arange(len(e)), e)
sc = colour(n, 77, 1800, 7000, 0.0) * g * (0.7 + 0.3 * np.random.default_rng(5).random(n)); put(sc.astype(np.float32), ch['f0'], -20, 0.2)
# the wheel: a click per 1/18 of measured hand movement; the same 18 clicks land with the 18 ticks in the last shot
wh = M['wheel']; e = np.array(wh['env']); e[:8] = 0; cs = np.cumsum(e); Q = cs[-1] / 18
idx = [int(np.searchsorted(cs, Q * (j + 0.5))) for j in range(18)]
click = fade(rd(SFX + 'stud.ogg'), 0.001, 0.04); creak = fade(rd(SFX + 'creak.ogg'), 0.005, 0.2)
CL = []
for j, i in enumerate(idx):
    tt = wh['f0'] + i / FPS; CL.append(round(tt, 3)); put(click, tt, -6, -0.2 + 0.4 * (j % 2))
put(creak, wh['f0'] + 0.25, -14, 0.0)
f0 = 12.55; TK = []
for j in range(18):  # tick j is drawn when int(18*grow) > j, grow = ease((F - f0 - 0.3)/1.2)
    for k in range(int((DUR - f0) * FPS)):
        F = f0 + k / FPS; u = min(1, max(0, (F - f0 - 0.3) / 1.2)); grow = u * u * (3 - 2 * u)
        if int(18 * grow) > j: TK.append(round(F, 3)); put(click, F, -9, -0.6 + 1.2 * j / 17); break
# voice (centre), cut before the next line (14.39)
v = rd('/home/user/tractor-dce-gyo/films/onyx/M-49/R4/voice.wav', 0, DUR)[:N]; v[int(14.15 * SR):] = 0; put(fade(v, 0.005, 0.2), 0, 0)
def wr(x, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.astype(np.float32).tobytes())
wr(out, 'out/_pre.wav')
m = subprocess.run(['ffmpeg', '-nostats', '-i', 'out/_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); out *= db(-18 - I); wr(out, 'out/mix.wav')
json.dump(dict(places=PLACES, wheel_clicks=CL, track_ticks=TK, gain_db=-18 - I), open('out/mix.json', 'w'))
