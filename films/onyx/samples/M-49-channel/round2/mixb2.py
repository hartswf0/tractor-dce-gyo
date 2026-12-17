"""Sample B mix (round 2). R4 voice; a sound per place (code-made beds); a clock tick each second in the Planner's chart
room; a soft creak at each measured reversal of the wheel (wheel_angle.json); a pen scratch whose level follows the measured
drawing speed of the record on the chart. Effects from play/odyssey-game/sfx (made in code) plus synthesis. Linear gain to
-18 LUFS; the room fades out over the last 0.3 s and ends with the picture (346 frames)."""
import subprocess, numpy as np, re, json, math
SR = 48000; FPS = 24; DUR = 346 / 24; N = int(round(DUR * SR))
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
PLACES = [(0.00, 1.85, 'room'), (1.85, 5.25, 'harbour'), (5.25, 6.95, 'chartroom'), (6.95, 8.40, 'deck'), (8.40, 12.55, 'cab'),
          (12.55, DUR, 'chartroom')]
XF = int(0.03 * SR)
for j, (a, b, kind) in enumerate(PLACES):
    n = int((b - a) * SR) + 2 * XF; st = np.zeros((n, 2), np.float32)
    for c in range(2):
        if kind == 'room': st[:, c] = hum(n) * db(-50) + colour(n, j * 10 + c, 80, 3000, -0.5) * db(-44)
        if kind == 'chartroom': st[:, c] = hum(n) * db(-54) + colour(n, j * 10 + c, 60, 2500, -0.7) * db(-46)
        if kind == 'harbour': st[:, c] = loop(SEAC, n, a + c * 1.3) * db(-33) + loop(WIND, n, a + c * 2.1) * db(-41) + thrum(n) * db(-40)
        if kind == 'deck': st[:, c] = loop(SEAC, n, a + 2.0 + c * 0.9) * db(-30) + loop(WIND, n, c * 1.7 + 3.0) * db(-36)
        if kind == 'cab': st[:, c] = thrum(n) * db(-35) + colour(n, j * 10 + c, 40, 900, -0.9) * db(-38) + colour(n, j * 10 + c + 5, 900, 4000, -0.4) * db(-48)
    env = np.ones(n); env[:XF] = np.linspace(0, 1, XF); env[-XF:] = np.linspace(1, 0, XF)
    i0 = int(a * SR) - XF; s0 = max(0, -i0); i0 = max(0, i0); seg = (st * env[:, None])[s0:]; out[i0:i0 + len(seg)] += seg[:N - i0]
out[:int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))[:, None]
# the Planner's room keeps time: a clock tick each second while his chart is on screen (made in code: a short click)
click = fade(rd(SFX + 'stud.ogg'), 0.001, 0.04); creak = fade(rd(SFX + 'creak.ogg'), 0.005, 0.25)
TICKS = []
for a, b in ((5.25, 6.95), (12.55, DUR - 0.3)):
    tt = math.ceil(a * 2) / 2 + 0.1
    while tt < b - 0.05: TICKS.append(round(tt, 3)); put(click, tt, -24, 0.35); tt += 1.0
# the wheel: a soft creak at each measured reversal of the wheel (wheel_angle.json, >= 0.35 deg either side)
W = json.load(open('wheel_angle.json')); sl = np.array(W['slow']); tw = np.arange(len(sl)) / W['fps']; c0, f0w = 0.50, 8.40
REV = []
for i in range(1, len(sl) - 1):
    if not (c0 + 0.1 <= tw[i] <= c0 + 4.10): continue
    up = sl[i] > sl[i - 1] and sl[i] >= sl[i + 1]; dn = sl[i] < sl[i - 1] and sl[i] <= sl[i + 1]
    if not (up or dn): continue
    l, r = sl[max(0, i - 20):i], sl[i:i + 21]
    sw = min((sl[i] - l.min(), sl[i] - r.min()) if up else (l.max() - sl[i], r.max() - sl[i]))
    if sw >= 0.35: F = f0w + tw[i] - c0; REV.append(round(F, 3)); put(creak[:int(0.35 * SR)], F - 0.04, -22, 0.25 if up else -0.25)
# the record drawn onto the chart: a pen's scratch, level following the measured drawing speed of the trace
T = json.load(open('out/trace.json')); fr = [f for f in T['frames'] if f['shot'] == 'record' and f['overlay']]
if fr:
    ks = np.array([f['F'] for f in fr]); sm = np.array([f['overlay']['samples'] for f in fr], float); v = np.gradient(sm, ks); v = v / (v.max() + 1e-9)
    a0 = ks[0]; n = int((ks[-1] - a0 + 0.1) * SR); g = np.interp(a0 + np.arange(n) / SR, ks, v)
    put((colour(n, 91, 2000, 7500, 0.0) * g * (0.6 + 0.4 * np.random.default_rng(9).random(n))).astype(np.float32), a0, -30, 0.1)
# voice (centre), cut before the next line (14.39)
v = rd('/home/user/tractor-dce-gyo/films/onyx/M-49/R4/voice.wav', 0, DUR)[:N]; v[int(14.15 * SR):] = 0; put(fade(v, 0.005, 0.2), 0, 0)
def wr(x, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.astype(np.float32).tobytes())
out[N - int(0.30 * SR):] *= np.linspace(1, 0, int(0.30 * SR))[:, None]   # let the room out over 0.3 s, ending with the picture
wr(out, 'out/_pre.wav')
m = subprocess.run(['ffmpeg', '-nostats', '-i', 'out/_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); out *= db(-18 - I); wr(out, 'out/mix.wav')
json.dump(dict(places=PLACES, clock_ticks=TICKS, wheel_reversals=REV, gain_db=-18 - I), open('out/mix.json', 'w'))
