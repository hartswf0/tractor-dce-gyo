"""M-49 film mix. The whole voice (all segments, centre). Under it, one code-made room per place, switched on the picture
cuts with 40 ms crossfades: the Planner's office (mains hum, air), his chart room (quieter, a clock tick each second), the
open sea, the harbour (calm sea, wind, a far engine), the wheelhouse (engine thrum, cab rumble), the land (wind), the
city of plans (hum, low machine rumble). Three places are keyed to picture: 'halt' -- the machine winds down to silence as
the take slows to a stop; 'blueprint' -- the sea comes up under the drawing as the salt blooms; the verdict lets the
harbour out over its fade. The beat B window reuses beat B's own places and ticks, offset to 82.75 s.
Sea, calm sea, wind, fire and the tick are from play/odyssey-game/sfx (made in code there); the rest is synthesis here.
Linear gain to -18 LUFS; the room fades with the picture's fade (172.6 s to the end). Not listened to: measured only."""
import subprocess, numpy as np, re, json, math
SR, FPS = 48000, 24
E = json.load(open('edit.json')); NF = E['frames']; DUR = NF / FPS; N = int(round(DUR * SR))
SFX = '/home/user/tractor-dce-gyo/play/odyssey-game/sfx/'
def rd(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                               capture_output=True).stdout, np.float32).copy()
def db(x): return 10 ** (x / 20)
def colour(n, seed, lo, hi, slope):
    w = np.random.default_rng(seed).normal(0, 1, n + 4096); f = np.fft.rfft(w); fr = np.fft.rfftfreq(len(w), 1 / SR)
    f *= np.maximum(fr, 20) ** slope; f[fr < lo] *= (np.maximum(fr[fr < lo], 1) / lo) ** 2; f[fr > hi] *= np.exp(-(fr[fr > hi] - hi) / (hi * 0.4))
    x = np.fft.irfft(f)[:n]; return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
def loop(src, n, off):
    L = len(src); X = int(0.4 * SR); b = np.zeros(n + 2 * L); q = -int(off * SR) % L - L
    while q < n:
        s = src.copy(); s[:X] *= np.linspace(0, 1, X); s[-X:] *= np.linspace(1, 0, X); a0 = max(0, q); b[a0:q + L] += s[a0 - q:]; q += L - X
    b = b[:n]; return (b / (np.sqrt((b ** 2).mean()) + 1e-9)).astype(np.float32)
def hum(n):
    tt = np.arange(n) / SR; x = sum(a * np.sin(2 * np.pi * f * tt) for f, a in ((60, 1), (120, .5), (180, .3), (240, .12)))
    return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
def thrum(n, f0=38.0, rate=None):
    """engine body pulsed at 2.4 Hz; with rate (0..1 per sample) the machine's speed and level follow it (phase integrates)"""
    r = np.ones(n) if rate is None else rate; ph = 2 * np.pi * np.cumsum(r) / SR
    x = np.sin(f0 * ph) * (0.6 + 0.4 * np.sin(2.4 * ph)) + 0.3 * np.sin(2 * f0 * ph)
    return (x * r / 0.53).astype(np.float32)   # 0.53 = rms of the steady engine
SEA, SEAC, WIND, FIRE = rd(SFX + 'sea.ogg'), rd(SFX + 'sea-calm.ogg'), rd(SFX + 'wind.ogg'), rd(SFX + 'fire.ogg')
TICK = rd(SFX + 'stud.ogg'); TICK[:48] *= np.linspace(0, 1, 48); k = int(0.04 * SR); TICK = TICK[:int(0.3 * SR)]; TICK[-k:] *= np.linspace(1, 0, k)

PLACE = {}
for n_ in 'office table glasses leaner sleeve model model2 techne stacks book'.split(): PLACE[n_] = 'office'
for n_ in 'coast port tide rules average sandbar notes notes2 ruler current dock slate'.split(): PLACE[n_] = 'chart'
for n_ in 'sea memory beast world back bleed both territory'.split(): PLACE[n_] = 'sea'
for n_ in 'breakwater steamer cap spit gangway pier metis staff verdict'.split(): PLACE[n_] = 'harbour'
for n_ in 'wheel helm mapfeel face'.split(): PLACE[n_] = 'cab'
for n_ in 'leaves planting corn rows forest farm'.split(): PLACE[n_] = 'land'
for n_ in 'facade grid robot burnt alien halt'.split(): PLACE[n_] = 'city'
PLACE.update(title='title', eye='night', fire='fire', blueprint='blueprint', beatB='beatB')

def bed(kind, a, n, c, j, sh):
    t0 = a + c * 1.3
    if kind == 'office': return hum(n) * db(-50) + colour(n, j * 10 + c, 80, 3000, -0.5) * db(-44)
    if kind == 'chart': return hum(n) * db(-54) + colour(n, j * 10 + c, 60, 2500, -0.7) * db(-46)
    if kind == 'sea': return loop(SEA, n, t0) * db(-28) + loop(WIND, n, a + c * 2.1) * db(-38)
    if kind == 'harbour': return loop(SEAC, n, t0) * db(-33) + loop(WIND, n, a + c * 2.1) * db(-41) + thrum(n) * db(-42)
    if kind == 'cab': return thrum(n) * db(-35) + colour(n, j * 10 + c, 40, 900, -0.9) * db(-38) + colour(n, j * 10 + c + 5, 900, 4000, -0.4) * db(-48)
    if kind == 'land': return loop(WIND, n, a + c * 1.7) * db(-34) + colour(n, j * 10 + c, 200, 6000, -0.3) * db(-52)
    if kind == 'city': return hum(n) * db(-46) + thrum(n, 31.0) * db(-40) + colour(n, j * 10 + c, 50, 1200, -0.8) * db(-44)
    if kind == 'night': return colour(n, j * 10 + c, 60, 2000, -0.8) * db(-48) + loop(WIND, n, a + c) * db(-46)
    if kind == 'fire': return loop(FIRE, n, a + c * 0.7) * db(-34) + colour(n, j * 10 + c, 60, 2000, -0.8) * db(-48)
    if kind == 'title':  # the split: his room on the left, her sea on the right
        return (hum(n) * db(-50) + colour(n, j, 80, 3000, -0.5) * db(-46)) if c == 0 else loop(SEA, n, 1.0) * db(-30)
    if kind == 'blueprint':  # his office, until the salt comes through: then the sea rises under the drawing
        tt = np.arange(n) / SR; v = np.clip((tt - 2.6) / 2.0, 0, 1) ** 1.5
        return hum(n) * db(-50) * (1 - 0.6 * v) + colour(n, j * 10 + c, 80, 3000, -0.5) * db(-46) + loop(SEAC, n, t0) * db(-31) * v
    if kind == 'halt_city':
        tt = np.arange(n) / SR; L = n / SR; r = np.clip(1 - tt / (L * 0.92), 0, 1) ** 1.3   # winds down to a stop
        return hum(n) * db(-48) * r + thrum(n, 31.0, r) * db(-38) + colour(n, j * 10 + c, 50, 1200, -0.8) * db(-46) * r
    raise ValueError(kind)

# beat B's own places (mixb5), offset to the insert
INS = [s for s in E['shots'] if s['kind'] == 'insert'][0]; T_INS = INS['f0'] / FPS
B_PLACES = [(0.00, 1.85, 'office'), (1.85, 5.25, 'harbour'), (5.25, 6.95, 'chart'), (6.95, 8.40, 'deck'), (8.40, 12.55, 'cab'), (12.55, INS['f1'] / FPS - T_INS, 'chart')]
SEGS = []
for s in E['shots']:
    a, b = s['f0'] / FPS, s['f1'] / FPS; k_ = PLACE[s['n']]
    if k_ == 'beatB': SEGS += [(T_INS + p, T_INS + q, kk) for p, q, kk in B_PLACES]
    else: SEGS.append((a, b, 'halt_city' if s['n'] == 'halt' else k_))
out = np.zeros((N, 2), np.float32); XF = int(0.04 * SR)
for j, (a, b, kind) in enumerate(SEGS):
    n = int((b - a) * SR) + 2 * XF; st = np.zeros((n, 2), np.float32)
    for c in range(2):
        st[:, c] = (loop(SEAC, n, a + 2.0 + c * 0.9) * db(-30) + loop(WIND, n, c * 1.7 + 3.0) * db(-36)) if kind == 'deck' else bed(kind, a, n, c, j, None)
    env = np.ones(n); env[:XF] = np.linspace(0, 1, XF); env[-XF:] = np.linspace(1, 0, XF)
    i0 = int(a * SR) - XF; s0 = max(0, -i0); i0 = max(0, i0); seg = (st * env[:, None])[s0:]; seg = seg[:N - i0]; out[i0:i0 + len(seg)] += seg
# the Planner keeps time in his chart room: a tick each second while a chart of his is on screen
TICKS = []
for a, b, kind in SEGS:
    if kind != 'chart': continue
    tt = math.ceil(a * 2) / 2 + 0.1
    while tt < b - 0.1:
        i = int(tt * SR); x = TICK[:N - i]; out[i:i + len(x), 0] += x * db(-24) * math.sqrt(0.65); out[i:i + len(x), 1] += x * db(-24) * math.sqrt(1.35)
        TICKS.append(round(tt, 3)); tt += 1.0
out[:int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]
v = np.load('out/voice.npy')[:N]; out[:len(v)] += v[:, None]
f0 = int(172.6 * SR); out[f0:] *= np.linspace(1, 0, N - f0)[:, None]   # out with the picture's fade
def wr(x, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.astype(np.float32).tobytes())
wr(out, 'out/_pre.wav')
m = subprocess.run(['ffmpeg', '-nostats', '-i', 'out/_pre.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); out *= db(-18 - I)
# a look-ahead peak limiter (5 ms) holding sample peaks under -2 dBFS, so the true peak stays under -1 dBTP
import cv2
def maximum_filter1d(x, k): return cv2.dilate(x.astype(np.float32).reshape(1, -1), np.ones((1, k), np.uint8), borderType=cv2.BORDER_REPLICATE).ravel()
def uniform_filter1d(x, k): return np.convolve(x, np.ones(k) / k, mode='same')
pk = maximum_filter1d(np.abs(out).max(1), int(0.010 * SR)); g = np.minimum(1, db(-2) / np.maximum(pk, 1e-9))
g = uniform_filter1d(maximum_filter1d(1 - g, int(0.010 * SR)), int(0.005 * SR)); g = 1 - g; LIM = float(20 * np.log10(g.min()))
out *= g[:, None]; wr(out, 'out/mix.wav')
print('limiter max dB', round(LIM, 2), 'samples limited', int((g < 0.999).sum()), 'N', N, 'dur', N / SR, 'pre I', I, 'gain', round(-18 - I, 2), 'peak', float(np.abs(out).max()))
json.dump(dict(places=SEGS, clock_ticks=TICKS, gain_db=-18 - I), open('out/mix.json', 'w'))
