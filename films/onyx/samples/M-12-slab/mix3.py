"""v5 mix (was v3/v4): R2 voice; a room tone per place (stereo, decorrelated); sync sounds on the lift-off and on the set.
All effects code-made (odyssey-game sfx + noise). Linear gain to -18 LUFS."""
import subprocess, numpy as np, re, json
SR = 48000; DUR = 14.90; V0 = 15.2; N = int(round(358 / 24 * SR))  # audio = picture (358 frames)
SFX = '/home/user/tractor-dce-gyo/play/odyssey-game/sfx/'
def rd(p, ss=0, t=None):
    a = ['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', p] + (['-t', str(t)] if t else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(a, capture_output=True).stdout, np.float32).copy()
def db(x): return 10 ** (x / 20)
def fade(x, i=0.01, o=0.05):
    n = len(x); a = np.ones(n); ni, no = max(1, int(i * SR)), max(1, int(o * SR))
    a[:ni] = np.linspace(0, 1, ni); a[n - no:] *= np.linspace(1, 0, no); return x * a
out = np.zeros((N, 2), np.float32)
def put(x, t, g, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x * np.sqrt(0.5 - pan / 2) * 1.414, x * np.sqrt(0.5 + pan / 2) * 1.414], 1)
    out[i:i + len(x)] += x * db(g)
def colour(n, seed, lo=20, hi=6000, slope=-0.5):
    w = np.random.default_rng(seed).normal(0, 1, n + 4096); f = np.fft.rfft(w); fr = np.fft.rfftfreq(len(w), 1 / SR)
    f *= np.maximum(fr, 20) ** slope; f[fr < lo] *= (np.maximum(fr[fr < lo], 1) / lo) ** 2; f[fr > hi] *= np.exp(-(fr[fr > hi] - hi) / (hi * 0.4))
    x = np.fft.irfft(f)[:n]; return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
wind = rd(SFX + 'wind.ogg')
def windbed(n, seed):
    L = len(wind); X = int(0.5 * SR); b = np.zeros(n + L); p = int(seed * 0.37 * SR) % L; q = -p
    while q < n:
        s = wind.copy(); s[:X] *= np.linspace(0, 1, X); s[-X:] *= np.linspace(1, 0, X)
        a0 = max(0, q); b[a0:q + L] += s[a0 - q:]; q += L - X
    b = b[:n]; return (b / np.sqrt((b ** 2).mean())).astype(np.float32)
# places (film time) -> stereo bed recipes: (wind dB, noise dB, noise band)
PLACES = [(0.00, 2.25, 'plain', -35, -47, (60, 5000, -0.5)), (2.25, 3.30, 'slope', -37, -44, (200, 7000, -0.3)),
          (3.30, 7.50, 'body', None, -39, (30, 500, -0.8)), (7.50, 8.44, 'slope', -37, -44, (200, 7000, -0.3)),
          (8.44, 11.24, 'field', -38, -46, (40, 2500, -0.6)), (11.24, 358 / 24, 'wall', -36, -45, (80, 5000, -0.4))]
XF = int(0.03 * SR)
for j, (a, b, name, wdb, ndb, (lo, hi, sl)) in enumerate(PLACES):
    n = int((b - a) * SR) + 2 * XF
    st = np.zeros((n, 2), np.float32)
    for c in range(2):
        if wdb is not None: st[:, c] += windbed(n, 3 * j + c + 1) * db(wdb)
        st[:, c] += colour(n, 100 * j + c, lo, hi, sl) * db(ndb)
    env = np.ones(n); env[:XF] = np.linspace(0, 1, XF); env[-XF:] = np.linspace(1, 0, XF)
    i0 = int(a * SR) - XF; s0 = max(0, -i0); i0 = max(0, i0); seg = (st * env[:, None])[s0:]
    out[i0:i0 + len(seg)] += seg[:N - i0]
out[:int(0.25 * SR)] *= np.linspace(0, 1, int(0.25 * SR))[:, None]
# voice (centre); "Slab!" +4 dB; cut before the next line (V 29.90)
v = rd('/home/user/tractor-dce-gyo/films/onyx/M-12/R2/voice.wav', V0, DUR)[:N]
env = np.ones(len(v)); a, b = int(6.26 * SR), int(7.02 * SR); r = int(0.02 * SR)
env[a:b] = db(4); env[a - r:a] = np.linspace(1, db(4), r); env[b:b + r] = np.linspace(db(4), 1, r)
v = v * env; v[int(14.45 * SR):] = 0; put(fade(v, 0.005, 0.2), 0, 0)
CUES = dict(lift=10.33)  # v5: on the frame the tray leaves the ground (measured by the round-4 critic, 10.33-10.42).
# No set-down sound: no set-down is visible in the wall shot, so none is heard (declared limit).
put(fade(rd(SFX + 'rock.ogg', 0, 0.55), 0.002, 0.25), CUES['lift'], 0, 0.25)
def wr(x, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.astype(np.float32).tobytes())
out[N - int(0.20 * SR):] *= np.linspace(1, 0, int(0.20 * SR))[:, None]  # the room fades out over the last 0.2 s
wr(out, 'out/_pre.wav')
m = subprocess.run(['ffmpeg', '-nostats', '-i', 'out/_pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); out *= db(-18 - I); wr(out, 'out/mix.wav')
json.dump(dict(cues=CUES, places=[p[:3] for p in PLACES], gain_db=-18 - I), open('out/mix.json', 'w'))
