#!/usr/bin/env python3
"""M-43 R3 rig builder: splits the cut-outs into the swarm's native primitives and writes the cast manifest.

  python3 films/onyx/M-43/R3/tools/rig.py

In:  assets/amph.png, jup.png, tart.png, domino.png (SAM 2 cuts by tools/onyx/cut.py; provenance in assets/assets.json)
Out: assets/body_torso.png, body_upper.png, body_fore.png   the BODY PLATE (Amphitryon, page 7), one shared pixel frame
     assets/head_<cast>.png                                  FACE SLOTS (head + neck stub, hair/neck matte feathered)
     assets/cast.json                                        CAST MANIFEST: landmarks, joints, view state, provenance, rights
Then runs the numerical invariant (neck seam coverage, landmark residual) and prints it.
"""
import json, numpy as np, cv2
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
SEG = Path(__file__).resolve().parents[1]; A = SEG / 'assets'

def rgba(f): return np.array(Image.open(A / f).convert('RGBA'))
def poly_mask(shape, pts, feather=0):
    m = Image.new('L', (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=255)
    if feather: m = m.filter(ImageFilter.GaussianBlur(feather))
    return np.array(m).astype(np.float32) / 255
def save(arr, name): Image.fromarray(arr.astype(np.uint8), 'RGBA').save(A / name, optimize=True)
def with_alpha(im, m): out = im.copy(); out[..., 3] = (im[..., 3].astype(np.float32) * m).round(); return out

# ---------- clean-up: stray corridor strip beside the Domino's cape (idempotent) ----------
d = rgba('domino.png'); d[700:, 536:, 3] = 0; Image.fromarray(d, 'RGBA').save(A / 'domino.png', optimize=True)

# ---------- BODY PLATE: Amphitryon, page 7 top panel, 1110x758 px frame ----------
amph = rgba('amph.png'); H, W = amph.shape[:2]
HEAD_POLY = [(230, 120), (490, 120), (490, 322), (458, 345), (432, 334), (405, 314), (370, 302), (330, 299), (290, 305), (250, 318), (230, 322)]
FORE_POLY = [(612, 372), (790, 368), (805, 290), (1046, -10), (1125, -10), (1125, 530), (612, 530)]
UPPER_POLY = [(395, 330), (402, 345), (500, 402), (645, 380), (645, 530), (395, 530)]
head_m = poly_mask(amph.shape, HEAD_POLY, 1.2); fore_m = poly_mask(amph.shape, FORE_POLY, 0.8); upper_m = poly_mask(amph.shape, UPPER_POLY, 0.8)
arm_only = poly_mask(amph.shape, [(433, 330), (1125, -10), (1125, 530), (433, 530)], 0.8)   # what moves with the arm and must leave the torso
torso_m = np.clip(1 - head_m, 0, 1) * np.clip(1 - np.maximum(fore_m, upper_m * arm_only), 0, 1)
save(with_alpha(amph, torso_m), 'body_torso.png'); save(with_alpha(amph, upper_m * (1 - fore_m * 0)), 'body_upper.png'); save(with_alpha(amph, fore_m), 'body_fore.png')

# ---------- FACE SLOTS ----------
def head(src, poly, out, flip=False, feather=1.5):
    im = rgba(src); m = poly_mask(im.shape, poly, feather); h = with_alpha(im, m)
    ys, xs = np.nonzero(h[..., 3] > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; h = h[y0:y1, x0:x1]
    if flip: h = h[:, ::-1]
    save(h, out); return dict(file=out, crop=[int(x0), int(y0), int(x1), int(y1)], flip=flip, size=[int(x1 - x0), int(y1 - y0)])
def to_crop(info, p):                       # page-cut pixel -> head PNG pixel
    x0, y0, x1, y1 = info['crop']; x, y = p[0] - x0, p[1] - y0
    return [round((x1 - x0) - x, 1) if info['flip'] else x, y]

casts = {}
spec = {
  'amph': dict(src='amph.png', title='Amphitryon, the husband', page=7, view='three-quarter rear, facing right', poly=HEAD_POLY, flip=False,
               lm=dict(crown=(365, 172), eye=(420, 266), chin=(430, 338)), fix=dict(rot=0, dx=0, dy=0, s=1)),
  'jup':  dict(src='jup.png', title='Jupiter, the god', page=7, view='three-quarter front, facing left in the page; mirrored to face right', flip=True,
               poly=[(250, 0), (530, 0), (530, 135), (485, 150), (445, 192), (432, 262), (345, 262), (322, 214), (250, 214)],
               lm=dict(crown=(375, 8), eye=(327, 90), chin=(335, 205)), fix=dict(rot=0.0, dx=-4, dy=0, s=1)),
  'tart': dict(src='tart.png', title='The Parasite (Tartuffe, spoon in mouth)', page=2, view='frontal; squeezed to read three-quarter', flip=False,
               poly=[(300, 0), (532, 0), (532, 300), (480, 336), (330, 336), (302, 282)],
               lm=dict(crown=(385, 15), eye=(390, 151), chin=(385, 290)), fix=dict(rot=0.30, dx=-28, dy=0, s=1.0, sx=0.86), grade='saturate(.6) brightness(.8) contrast(1.05)'),
  'dom':  dict(src='domino.png', title='The White Domino (masked knight)', page=6, view='frontal mask', flip=False,
               poly=[(296, 0), (452, 0), (452, 172), (430, 205), (322, 205), (306, 172)],
               lm=dict(crown=(372, 8), eye=(362, 88), chin=(365, 157)), fix=dict(rot=0.33, dx=-22, dy=4, s=0.85, sx=0.9), grade='saturate(.55) brightness(.9)'),
}
prov = {e['file']: e for e in json.load(open(A / 'assets.json'))}
# the host head has no neck in the page (the pauldron hides it): give it a painted neck stub below the seam, in the
# beard's own median tone, so a nod never opens a gap between head and shoulder (it sits behind the torso layer)
STUB_POLY = [(300, 300), (445, 322), (445, 392), (300, 392)]
def host_head():
    im = rgba('amph.png'); m = poly_mask(im.shape, HEAD_POLY, 1.2); stub = poly_mask(im.shape, STUB_POLY, 1.5) * (1 - m)
    band = (m > .9) & (poly_mask(im.shape, [(p[0], p[1] - 22) for p in HEAD_POLY], 0) < .5) & (im[..., 3] > 200)
    tone = np.median(im[band][:, :3], axis=0)
    out = im.copy().astype(np.float32); out[..., 3] = im[..., 3] * m
    for c in range(3): out[..., c] = out[..., c] * (out[..., 3] > 0) + tone[c] * (out[..., 3] == 0)
    out[..., 3] = np.maximum(out[..., 3], 255 * stub)
    ys, xs = np.nonzero(out[..., 3] > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    save(out[y0:y1, x0:x1], 'head_amph.png'); return dict(file='head_amph.png', crop=[int(x0), int(y0), int(x1), int(y1)], flip=False, size=[int(x1 - x0), int(y1 - y0)], neck_tone=tone.round().tolist())
for k, s in spec.items():
    info = host_head() if k == 'amph' else head(s['src'], s['poly'], f'head_{k}.png', s['flip'])
    info.update(title=s['title'], view=s['view'], grade=s.get('grade'), landmarks={n: to_crop(info, p) for n, p in s['lm'].items()}, fix=s['fix'],
                source=dict(cut=s['src'], page=f"media/ch43_THE-SPECTATOR-vs-THE-PARASITE/{s['page']}.png", figure_box=prov[s['src']]['figure_box'],
                            rights="this project's own figure page; the figure is a drawn character, not a real person's likeness",
                            consent='no real performer: the authorization recorded is the project owning the page'))
    casts[k] = info

# ---------- figure contour for the metamorphosis (Foldes): outline of the whole body plate at rest ----------
a = (amph[..., 3] > 100).astype(np.uint8) * 255
cs, _ = cv2.findContours(a, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
c = cv2.approxPolyDP(c, 2.0, True)[:, 0, :].tolist()

man = dict(
  film='M-43', seg='R3', time_base='seconds from round start; take time tau in seconds from take start; 24 fps',
  coordinates='body plate pixels (1110x758 frame of assets/amph.png); screen 1280x720',
  body_plate=dict(source='assets/amph.png', page='media/ch43_THE-SPECTATOR-vs-THE-PARASITE/7.png', figure_box=prov['amph.png']['figure_box'],
                  layers=dict(torso='body_torso.png', upper='body_upper.png', fore='body_fore.png'),
                  joints=dict(shoulder=[425, 438], elbow=[625, 440], hand=[820, 425], neck=[395, 330], hip=[300, 758]),
                  occluders='torso covers the neck seam of every head; forearm+sword passes in front of the face',
                  host_landmarks=spec['amph']['lm']),
  casts=casts, contour=c, version=1)
json.dump(man, open(A / 'cast.json', 'w'), indent=1)

# ---------- numerical invariant: every face slot attaches (no floating face) ----------
def sim(src, dst):                         # least-squares similarity src->dst (Umeyama, no reflection)
    src, dst = np.array(src, float), np.array(dst, float); ms, md = src.mean(0), dst.mean(0); S, D = src - ms, dst - md
    U, sig, Vt = np.linalg.svd(D.T @ S); R = U @ Vt
    if np.linalg.det(R) < 0: U[:, -1] *= -1; R = U @ Vt
    s = sig.sum() / (S ** 2).sum(); t = md - s * R @ ms; return s, R, t
torso = np.array(Image.open(A / 'body_torso.png'))[..., 3] / 255; host = spec['amph']['lm']; names = ['crown', 'eye', 'chin']
print('invariant: landmark residual (px, body plate) and neck-seam coverage (share of the head cut edge hidden by torso alpha > .8)')
for k, inf in casts.items():
    s, R, t = sim([inf['landmarks'][n] for n in names], [host[n] for n in names])
    res = np.sqrt(np.mean([np.sum((s * R @ np.array(inf['landmarks'][n]) + t - np.array(host[n])) ** 2) for n in names]))
    hm = np.array(Image.open(A / inf['file']))[..., 3] > 128; ys, xs = np.nonzero(hm)
    bottom = {}                             # lowest opaque pixel of each head column = the cut seam
    for x, y in zip(xs, ys): bottom[x] = max(bottom.get(x, -1), y)
    f = inf['fix']; cd = np.array(inf['landmarks']['chin'], float); ch = np.array(host['chin'], float); th = f.get('rot', 0)
    Rf = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
    def full(p):                            # = headMatrix() in scene.js: squeeze about donor chin, similarity, view fix about host chin
        q = cd + np.array([f.get('sx', 1), 1]) * (np.array(p, float) - cd); q = s * R @ q + t
        return ch + np.array([f.get('dx', 0), f.get('dy', 0)]) + f.get('s', 1) * Rf @ (q - ch)
    seam = [full([x, y - 4]) for x, y in bottom.items() if y > hm.shape[0] * .75]
    cov = np.mean([torso[int(round(p[1])), int(round(p[0]))] > .8 if 0 <= p[1] < H and 0 <= p[0] < W else False for p in seam]) if seam else 0
    print(f'  {k:5s} scale {s:.3f} rot {np.degrees(np.arctan2(R[1,0], R[0,0])):6.1f} deg  landmark rms {res:5.1f} px  seam covered {cov*100:5.1f}%  ({len(seam)} seam px)')
    inf['fit'] = dict(scale=round(float(s), 4), rot_deg=round(float(np.degrees(np.arctan2(R[1, 0], R[0, 0]))), 2), rms_px=round(float(res), 2), seam_covered=round(float(cov), 3))
json.dump(man, open(A / 'cast.json', 'w'), indent=1)
