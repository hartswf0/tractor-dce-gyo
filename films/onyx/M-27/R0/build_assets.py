#!/usr/bin/env python3
"""M-27 R0 — build step for the cutout kit, the Morse clock and the sound.

Run from the repository root:  python3 films/onyx/M-27/R0/build_assets.py
Inputs : the SAM 2 cuts made by tools/onyx/cut.py (assets/tx2.png, rt2.png, arrow8.png, listed in assets/assets.json),
         the figure pages in media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST/, seg.json and voice.wav of this segment.
Outputs: assets/tx2_body.png  assets/tx2_arm.png   (the Transmitter split at the elbow so the key hand can tap)
         assets/rt2.png (holes filled, the page's name label taken out of her mask)
         assets/bub2.png (the Ritualist's speech bubble, lifted out so the board can raise it clear of the subtitle band)
         assets/p2_plate.jpg p8_plate.jpg   (pages with the moving pieces painted out, full page resolution)
Repair (after the independent critique): page 1 and page 5 are no longer used. They draw the Transmitter as other men, so
every Transmitter shot is now staged on the one page-2 puppet (the cast rule in scene.js).
         assets/morse.json   (the Morse clock: every key-down of the round, shot by shot — the scene's cutting pattern)
         round.wav           (voice.wav + a synthetic telegraph sounder: click on key-down, clack on key-up; mono 24 kHz)
Everything here is deterministic: same inputs, same bytes."""
import json, wave, math
from pathlib import Path
import numpy as np, cv2

SEG = Path(__file__).resolve().parent
ROOT = SEG.parents[3]
PAGES = ROOT / 'media/ch27_THE-TRANSMITTER-vs-THE-RITUALIST'
A = SEG / 'assets'
REC = {r['file']: r for r in json.load(open(A / 'assets.json'))}

def page(n): return cv2.imread(str(PAGES / f'{n}.png'))

def load_cut(name):
    """RGBA cut + its box on the page. Returns full-page alpha (uint8) and the rgba."""
    r = REC[name]; im = cv2.imread(str(A / name), cv2.IMREAD_UNCHANGED); x0, y0, x1, y1 = r['figure_box']
    assert r['scale'] == 1.0, name
    full = np.zeros((r['page_size'][1], r['page_size'][0]), np.uint8); full[y0:y1, x0:x1] = im[..., 3]
    return full, r

def fill_holes(a):
    m = (a > 127).astype(np.uint8); h, w = m.shape; ff = m.copy(); pad = np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(ff, pad, (0, 0), 2); holes = (ff == 0)
    out = a.copy(); out[holes] = 255; return out

def save_piece(img, alpha, name, box_hint=None, extra=None):
    ys, xs = np.where(alpha > 8); x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    rgba = np.dstack([img, alpha])[y0:y1, x0:x1]; cv2.imwrite(str(A / name), rgba)
    rec = dict(file=name, page_box=[int(x0), int(y0), int(x1), int(y1)], **(extra or {})); return rec

def poly_mask(shape, pts):
    m = np.zeros(shape, np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 255); return m

derived = []
# ---------- page 2: the telegraph office ----------
p2 = page(2)
tx, rtx = load_cut('tx2.png'); tx = fill_holes(tx)
rt, rrt = load_cut('rt2.png'); rt = fill_holes(rt)
rt[1340:1500, 2300:2810] = 0                                   # the page's 'THE RITUALIST' label stays on the plate
rt[1500:, 2380:] = 0                                           # the label's shadow line under it
# the forearm: right of the elbow line (700,800)-(640,935); the drawn piece overlaps 26 px back into the upper arm
FORE = [(700, 790), (1015, 790), (1015, 970), (630, 970), (640, 935)]
FORE_OVER = [(674, 790), (1015, 790), (1015, 970), (604, 970), (614, 935)]
fore = cv2.bitwise_and(tx, poly_mask(tx.shape, FORE)); arm = cv2.bitwise_and(tx, poly_mask(tx.shape, FORE_OVER))
b_, g_, r_ = [p2[..., i].astype(int) for i in range(3)]
cyan = (b_ > 140) & (g_ > 140) & (r_ < 130)                     # the machine's cyan caught under the fingertips
arm[cv2.dilate(cyan.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
body = tx.copy(); body[fore > 0] = 0
derived.append(save_piece(p2, body, 'tx2_body.png', extra=dict(derived_from='tx2.png', source=rtx['source'], note='Transmitter minus forearm; holes filled')))
derived.append(save_piece(p2, arm, 'tx2_arm.png', extra=dict(derived_from='tx2.png', source=rtx['source'], pivot_page=[668, 872], note='forearm + key hand, overlaps the elbow')))
derived.append(save_piece(p2, rt, 'rt2_clean.png', extra=dict(derived_from='rt2.png', source=rrt['source'], note='Ritualist with newspaper; holes filled; label removed')))
# the Ritualist's bubble: its white inside, flood-filled from the middle, holes (the lettering) filled, grown 15 px over its ink outline.
# On the full board the page puts its last lines ('...SHARE THE MESSAGE at all.') in the house subtitle band (page y > ~1290 at z 1),
# so the board template lifts the bubble by BUB_DY. Its old place is painted out of the plate.
BUB_DY = -210
wht = (p2 > 215).all(2).astype(np.uint8); ff = wht.copy(); cv2.floodFill(ff, np.zeros((p2.shape[0] + 2, p2.shape[1] + 2), np.uint8), (1700, 1000), 2)
inside = fill_holes(((ff == 2) * 255).astype(np.uint8)); bub = cv2.dilate(inside, np.ones((15, 15), np.uint8))
ys, xs = np.where((inside > 0) & (p2.max(2) < 120)); text_box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
assert text_box[3] + BUB_DY < 1240, text_box                       # the lifted text ends above the subtitle band on the board
derived.append(save_piece(p2, bub, 'bub2.png', extra=dict(source=rtx['source'], method='flood fill of the bubble + hole fill + 15 px dilation',
    dy_page=BUB_DY, text_box=text_box, note="the Ritualist's speech bubble, drawn BUB_DY higher on the board")))
hole = cv2.dilate(((tx > 20) | (rt > 20)).astype(np.uint8), np.ones((13, 13), np.uint8))
hole |= cv2.dilate(bub, np.ones((9, 9), np.uint8)) > 0            # the whole old bubble, so no lettering bleeds into the fill below the lifted one
cv2.imwrite(str(A / 'p2_plate.jpg'), cv2.inpaint(p2, hole.astype(np.uint8), 9, cv2.INPAINT_TELEA), [cv2.IMWRITE_JPEG_QUALITY, 86])
derived.append(dict(file='p2_plate.jpg', source=rtx['source'], note="page 2 with both figures and the Ritualist's bubble painted out (cv2 TELEA)"))

# ---------- page 8: the arrow travels the DATA pipe ----------
p8 = page(8); ar, ra = load_cut('arrow8.png')
pl8 = cv2.inpaint(p8, cv2.dilate((ar > 20).astype(np.uint8), np.ones((11, 11), np.uint8)), 7, cv2.INPAINT_TELEA)
cv2.imwrite(str(A / 'p8_plate.jpg'), pl8, [cv2.IMWRITE_JPEG_QUALITY, 86])
derived.append(dict(file='p8_plate.jpg', source=ra['source'], note='page 8 with the arrow painted out of the pipe'))

# ---------- the Morse clock ----------
CODE = dict(A='.-', B='-...', C='-.-.', D='-..', E='.', F='..-.', G='--.', H='....', I='..', J='.---', K='-.-', L='.-..', M='--', N='-.',
            O='---', P='.--.', Q='--.-', R='.-.', S='...', T='-', U='..-', V='...-', W='.--', X='-..-', Y='-.--', Z='--..')
seg = json.load(open(SEG / 'seg.json')); env = np.array(seg['env']['NARRATOR']); fps = seg['fps']
# phrases = the voice between pauses of >= 3 quiet frames inside each spoken line (the same rule scene.js uses)
phr = []
for l in seg['lines']:
    f0, f1 = int(round(l['t0'] * fps)), int(round(l['t1'] * fps)); st = f0; q = 0
    for f in range(f0, f1 + 1):
        quiet = f >= f1 or env[f] < 0.06
        if quiet: q += 1
        else:
            if q >= 3 and f - q > st: phr.append([st / fps, (f - q) / fps]); st = f
            elif q >= 3: st = f
            q = 0
    phr.append([st / fps, l['t1']])
assert len(phr) == 9, phr
LEAD = 2 / fps                                             # cut two frames ahead of the word
SHOTS = [('A', 'WIRE', .07), ('B', 'KEY', .07), ('C', 'TWO', .065), ('D', 'ONE', .07), ('E', 'DATA', .07), ('F', 'SUIT', .065),
         ('G', 'TIME', .07), ('H', 'MESSAGE', .07), ('I', 'RULE', .06)]
starts = [0.0] + [round(p[0] - LEAD, 4) for p in phr[1:]]
ends = starts[1:] + [seg['duration']]
shots, keys = [], []
for k, (name, word, u) in enumerate(SHOTS):
    t = starts[k]; letters = []
    for ci, ch in enumerate(word):
        lt0 = t
        for si, sym in enumerate(CODE[ch]):
            d = u if sym == '.' else 3 * u
            keys.append(dict(t0=round(t, 4), t1=round(min(t + d, ends[k] - 0.01), 4), sym=sym, shot=name, letter=ci, first=si == 0)); t += d + u
        t += 2 * u; letters.append(dict(ch=ch, t0=round(lt0, 4), t1=round(t - 3 * u, 4)))
    assert t - 3 * u <= ends[k] + 1e-6, (name, word, t, ends[k])
    shots.append(dict(name=name, t0=starts[k], t1=ends[k], word=word, unit=u, phrase=phr[k], letters=letters))
json.dump(dict(note='key-downs of the round; t in seconds; built by build_assets.py from seg.json', phrases=phr, shots=shots, keys=keys),
          open(A / 'morse.json', 'w'), indent=1)

# ---------- sound: voice + a synthetic telegraph sounder ----------
w = wave.open(str(SEG / 'voice.wav')); sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
rng = np.random.default_rng(27)
def hit(freqs, dur, decay, noise, gain):
    n = int(dur * sr); tt = np.arange(n) / sr; s = sum(np.sin(2 * math.pi * f * tt + p) for f, p in zip(freqs, rng.uniform(0, 6, len(freqs))))
    s = s / len(freqs) + noise * rng.standard_normal(n) * np.exp(-tt / (decay * .35)); return gain * s * np.exp(-tt / decay) * np.minimum(1, tt / .0007)
CLICK = hit([2150, 3400, 5200], .05, .008, .9, .11)       # armature striking the upper stop
CLACK = hit([820, 1310, 2400], .07, .013, .6, .085)       # armature falling back on the lower stop
fx = np.zeros_like(v)
for k in keys:
    for s, t in ((CLICK, k['t0']), (CLACK, k['t1'])):
        i = int(t * sr); j = min(len(fx), i + len(s)); fx[i:j] += s[:j - i]
mix = v + fx; peak = np.abs(mix).max(); mix = mix / max(1.0, peak / 0.98)
out = wave.open(str(SEG / 'round.wav'), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(sr)
out.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()); out.close()

recs = [r for r in json.load(open(A / 'assets.json')) if r['file'] not in {d['file'] for d in derived} | {'arm2.png', 'horse1.png', 'p1_plate.jpg'}] + derived
json.dump(recs, open(A / 'assets.json', 'w'), indent=1)
print('phrases', [[round(a, 2), round(b, 2)] for a, b in phr]); print('shots', [(s['name'], round(s['t0'], 2), s['word']) for s in shots]); print('keys', len(keys))
