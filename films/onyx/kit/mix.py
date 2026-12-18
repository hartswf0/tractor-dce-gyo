"""The chapter's sound: the voice, centre and dry, over one room per place, switched where the place changes, with 0.2 s
crossfades (one continuous loop while the place stays the same), plus sync sounds ("hits") on visible actions. Gain to -18 LUFS integrated; a 5 ms look-ahead limiter
holds sample peaks under -2 dBFS so the true peak stays under -1 dBTP. Writes <work>/out/mix.wav and out/mix.json.

Places are defined once for the series in kit/sound/places.json (a chapter may add or override them in chapter.json
"places"). A place is a list of layers:
  {"loop": "<library name>", "db": -30}             a recording from kit/sound/library.json, looped with 0.4 s crossfades
  {"synth": "hum"|"thrum"|"noise", "db": -50, ...}  code-made: mains hum; an engine thrum (f0); coloured noise (lo, hi, slope)
  {"tick": "<library name>", "every": 1.0, "db": -24}  a short sound repeated on a beat while the place is on screen
A shot names its place with "pl"; an inserted beat may carry "places": [[a, b, place], ...] in seconds from its start.
A shot with "halt": true winds its room down to silence with the picture. A "paper" shot (a drawing) carries the room
of the shot before it, 4 dB down. Hits: edit.json "hits": [[t, sound, db, pan]].
Nothing here was listened to by the kit's author; check every mix by measurement (and by ear, if you can)."""
import json, math, os, re, subprocess, numpy as np, cv2
from cfg import FPS, SR, KIT
LIB = json.load(open(f'{KIT}/sound/library.json')); PLACES = json.load(open(f'{KIT}/sound/places.json'))
_cache = {}
CARRY = -4.0   # dB: a drawing's carried room sits this far under the room it comes from
def rd(name):
    if name not in _cache:
        p = LIB[name]['file']; p = p if os.path.isabs(p) else f'{KIT}/sound/{p}'
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
        _cache[name] = x
    return _cache[name]
def db(x): return 10 ** (x / 20)
def colour(n, seed, lo, hi, slope):
    w = np.random.default_rng(seed).normal(0, 1, n + 4096); f = np.fft.rfft(w); fr = np.fft.rfftfreq(len(w), 1 / SR)
    f *= np.maximum(fr, 20) ** slope; f[fr < lo] *= (np.maximum(fr[fr < lo], 1) / lo) ** 2; f[fr > hi] *= np.exp(-(fr[fr > hi] - hi) / (hi * 0.4))
    x = np.fft.irfft(f)[:n]; return (x / np.sqrt((x ** 2).mean())).astype(np.float32)
def loop(src, n, off):
    """src (L, 2) looped to n samples from offset off seconds, 0.4 s crossfades at the seams, normalised to rms 1"""
    L = len(src); X = min(int(0.4 * SR), L // 4); b = np.zeros((n + 2 * L, 2), np.float32); q = -int(off * SR) % L - L
    ramp = np.linspace(0, 1, X, dtype=np.float32)[:, None]
    while q < n:
        s = src.copy(); s[:X] *= ramp; s[-X:] *= ramp[::-1]; a0 = max(0, q); b[a0:q + L] += s[a0 - q:]; q += L - X
    b = b[:n]; return b / (np.sqrt((b ** 2).mean()) + 1e-9)
def synth(L, n, seed, rate=None):
    tt = np.arange(n) / SR; r = np.ones(n, np.float32) if rate is None else rate
    if L['synth'] == 'hum': x = sum(a * np.sin(2 * np.pi * f * tt) for f, a in ((60, 1), (120, .5), (180, .3), (240, .12))) * r
    elif L['synth'] == 'thrum':
        ph = 2 * np.pi * np.cumsum(r) / SR; f0 = L.get('f0', 38.0); x = (np.sin(f0 * ph) * (0.6 + 0.4 * np.sin(2.4 * ph)) + 0.3 * np.sin(2 * f0 * ph)) * r
    else: x = colour(n, seed, L.get('lo', 80), L.get('hi', 3000), L.get('slope', -0.5)) * r
    x = (x / (np.sqrt((x ** 2).mean()) + 1e-9) if rate is None else x / 0.7).astype(np.float32); return np.stack([x, x], 1)
def room(place, a, n, seed, rate=None):
    out = np.zeros((n, 2), np.float32)
    for k, L in enumerate(PLACES[place]):
        if 'loop' in L:
            # left and right read the recording at offsets 0.9 s apart, so a mono source still opens into stereo
            src = rd(L['loop']); x = loop(src, n, a * 1.3 + L.get('off', 0) + k * 2.1); y = loop(src, n, a * 1.3 + L.get('off', 0) + k * 2.1 + 0.9)
            st = np.stack([x[:, 0], y[:, 1]], 1); out += st * db(L['db']) * (1 if rate is None else rate[:, None])
        elif 'synth' in L: out += synth(L, n, seed * 10 + k, rate) * db(L['db'])
    return out
def main(C):
    global PLACES
    PLACES = dict(PLACES, **C.cfg.get('places', {})); E = C.edit(); NF = E['frames']; N = int(round(NF / FPS * SR))
    SEGS = []
    for s in E['shots']:
        a, b = s['f0'] / FPS, s['f1'] / FPS
        if s.get('places'): SEGS += [(a + p, a + min(q, b - a), pl, False) for p, q, pl in s['places']]
        else: SEGS.append((a, b, s.get('pl', 'silence'), s.get('halt', False)))
    # a drawing ("paper") is the speaker's thought in the place they stand: it carries the room of the shot before it,
    # CARRY dB down, so a cut to a drawing does not drop the background (set "carry": false in chapter.json to turn off)
    TRIM = {}
    if C.cfg.get('carry', True):
        for j in range(1, len(SEGS)):
            a, b, pl, halt = SEGS[j]; pa = SEGS[j - 1][2]
            if pl == 'paper' and pa not in ('paper', 'silence', 'title'):
                SEGS[j] = (a, b, pa, halt); TRIM[j] = CARRY + TRIM.get(j - 1, 0)
    # one continuous room while the place stays the same: consecutive shots in one place share one loop, so a cut inside
    # a world does not restart the recording; the room changes (with a 0.2 s crossfade) only where the place changes
    M, MT = [], {}
    for j, sg in enumerate(SEGS):
        if M and M[-1][2] == sg[2] and not M[-1][3] and not sg[3] and MT.get(len(M) - 1, 0) == TRIM.get(j, 0) and abs(M[-1][1] - sg[0]) < 0.05:
            M[-1] = (M[-1][0], sg[1], sg[2], False)
        else:
            if TRIM.get(j): MT[len(M)] = TRIM[j]
            M.append(sg)
    SEGS, TRIM = M, MT
    out = np.zeros((N, 2), np.float32); XF = int(0.2 * SR); TICKS = []
    for j, (a, b, pl, halt) in enumerate(SEGS):
        if pl == 'silence': continue
        n = int((b - a) * SR) + 2 * XF; rate = None
        if halt: tt = np.arange(n) / SR; rate = (np.clip(1 - tt / (n / SR * 0.92), 0, 1) ** 1.3).astype(np.float32)
        st = room(pl, a, n, j, rate) * db(TRIM.get(j, 0)); env = np.ones(n, np.float32); env[:XF] = np.linspace(0, 1, XF); env[-XF:] = np.linspace(1, 0, XF)
        i0 = int(a * SR) - XF; s0 = max(0, -i0); i0 = max(0, i0); seg = (st * env[:, None])[s0:][:N - i0]; out[i0:i0 + len(seg)] += seg
        for L in PLACES[pl]:
            if 'tick' in L:
                T = rd(L['tick']).mean(1); tt = math.ceil(a / L['every']) * L['every'] + L.get('phase', 0.1)
                while tt < b - 0.1:
                    i = int(tt * SR); x = T[:N - i]; out[i:i + len(x)] += x[:, None] * db(L['db']) * np.array([math.sqrt(0.65), math.sqrt(1.35)]); TICKS.append(round(tt, 3)); tt += L['every']
    HITS = []
    for t, name, g, *pan in E.get('hits', []):
        x = rd(name); i = int(t * SR); x = x[:N - i]; p = pan[0] if pan else 0.0
        out[i:i + len(x)] += x * db(g) * np.array([math.sqrt(1 - p), math.sqrt(1 + p)], np.float32); HITS.append((t, name, g))
    fi = int(0.4 * SR); out[:fi] *= np.linspace(0, 1, fi)[:, None]
    v = np.load(C.p('out', 'voice.npy'))[:N].copy()
    VDB = C.cfg.get('voice_db', {})   # per-speaker trim, e.g. {"THE FOREMAN": 2.5}: balances synthetic voices, ramps 40 ms
    if VDB:
        gcur = np.ones(len(v), np.float32); R = int(0.04 * SR)
        for c in E['subs']:
            if c['who'] in VDB:
                i0, i1 = max(0, int(c['a'] * SR) - R), min(len(v), int(c['b'] * SR) + R); k = db(VDB[c['who']])
                seg = np.full(i1 - i0, k, np.float32); r = min(R, len(seg) // 2); seg[:r] = np.linspace(1, k, r); seg[len(seg) - r:] = np.linspace(k, 1, r)
                gcur[i0:i1] = np.maximum(gcur[i0:i1], seg) if k >= 1 else np.minimum(gcur[i0:i1], seg)
        v = v * (gcur if v.ndim == 1 else gcur[:, None])
    out[:len(v)] += v[:, None] if v.ndim == 1 else v
    fo = C.cfg.get('fade_from'); 
    if fo: f0 = int(fo * SR); out[f0:] *= np.linspace(1, 0, N - f0)[:, None]
    def wr(x, p): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', p], input=x.astype(np.float32).tobytes())
    wr(out, C.p('out', '_pre.wav'))
    m = subprocess.run(['ffmpeg', '-nostats', '-i', C.p('out', '_pre.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); out *= db(-18 - I)
    def mx(x, k): return cv2.dilate(x.astype(np.float32).reshape(1, -1), np.ones((1, k), np.uint8), borderType=cv2.BORDER_REPLICATE).ravel()
    pk = mx(np.abs(out).max(1), int(0.010 * SR)); g = np.minimum(1, db(-2) / np.maximum(pk, 1e-9))
    g = 1 - np.convolve(mx(1 - g, int(0.010 * SR)), np.ones(int(0.005 * SR)) / int(0.005 * SR), mode='same'); LIM = float(20 * np.log10(g.min()))
    out *= g[:, None]; wr(out, C.p('out', 'mix.wav')); os.remove(C.p('out', '_pre.wav'))
    m = subprocess.run(['ffmpeg', '-nostats', '-i', C.p('out', 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    R = dict(I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]), LRA=float(re.findall(r'LRA:\s+(-?[\d.]+) LU', m)[-1]), TP=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', m)[-1]))
    json.dump(dict(places=SEGS, ticks=TICKS, hits=HITS, gain_db=-18 - I, limiter_max_db=LIM, measured=R), open(f'{C.dir}/mix.json', 'w'), indent=0)
    print('mix', R, 'limiter max dB', round(LIM, 2), 'places', len(SEGS), 'ticks', len(TICKS), 'hits', len(HITS))
