#!/usr/bin/env python3
"""films/onyx/M-12/R5/build_assets.py — everything this round does to its inputs after cut.py and forage.py.

Run from the repository root after:
  cut.py media/ch12_THE-BISHOP-vs-THE-FOREMAN/7.png --box 100,540,740,1560 --pos 700,690 --pos 600,720 --pos 300,900 --pos 250,1300
         --pos 180,1110 --pos 270,1170 --pos 140,1075 --neg 520,1250 --neg 600,1050 --out SEG/assets/foreman7.png --plate ... --keep-largest
  forage.py fetch ... (the nine clips listed in RUN.md, intervals in each assets/x_*/frames.json)

1. The Foreman (page 7): SAM 2 left holes in the rolled plan in his left hand. The roll is added back as a drawn capsule
   along its own axis (page px (113,1047) -> (305,1186), 38 px thick) and interior holes are filled. Then the figure is
   split into ARM (the pointing arm beyond the sleeve) and BODY, and a plate is made with only the arm painted out
   (cv2.inpaint), so the arm can be lowered and swept without a second arm standing behind it.
2. Clips: trimmed where the fetched interval runs into a neighbouring shot (crew), and re-encoded at JPEG q72 to keep
   assets/ under 12 MB. Every change is written back into that clip's frames.json ("transforms").
"""
import json, glob, os
from pathlib import Path
import numpy as np, cv2
from PIL import Image

SEG = Path(__file__).resolve().parent; A = SEG / 'assets'; REPO = SEG.parents[3]
PAGE7 = REPO / 'media/ch12_THE-BISHOP-vs-THE-FOREMAN/7.png'

# ---------- 1. Foreman: fill, split, plate ----------
def foreman():
    page = np.array(Image.open(PAGE7).convert('RGB')); H, W = page.shape[:2]
    recs = json.load(open(A / 'assets.json')); rec = [r for r in recs if r['file'] == 'foreman7.png'][-1]
    x0, y0, x1, y1 = rec['figure_box']; cut = np.array(Image.open(A / 'foreman7.png'))
    M = np.zeros((H, W), np.uint8); M[y0:y0 + cut.shape[0], x0:x0 + cut.shape[1]] = cut[..., 3]
    roll = np.zeros_like(M); cv2.line(roll, (113, 1047), (305, 1186), 255, 34, cv2.LINE_AA); M = np.maximum(M, roll)
    hard = (M > 127).astype(np.uint8)                                   # fill interior holes
    ff = hard.copy(); mask = np.zeros((H + 2, W + 2), np.uint8); cv2.floodFill(ff, mask, (0, 0), 1)
    holes = (ff == 0).astype(np.uint8); M = np.maximum(M, holes * 255)
    # arm = pixels right of the sleeve edge and above the chest pocket line
    yy, xx = np.mgrid[0:H, 0:W]
    armzone = (xx >= 492) & (yy <= 812) & (yy >= 600)
    arm = np.where(armzone, M, 0).astype(np.uint8)
    # a short overlap inside the sleeve so the joint never opens when the arm turns
    overlap = (xx >= 462) & (xx < 492) & (yy >= 690) & (yy <= 800)
    arm = np.maximum(arm, np.where(overlap, M, 0).astype(np.uint8))
    body = np.where(armzone, 0, M).astype(np.uint8)
    def save(alpha, name, pad=4):
        ys, xs = np.nonzero(alpha > 8); bx0, by0, bx1, by1 = xs.min() - pad, ys.min() - pad, xs.max() + pad + 1, ys.max() + pad + 1
        rgba = np.dstack([page[by0:by1, bx0:bx1], alpha[by0:by1, bx0:bx1]]); Image.fromarray(rgba).save(A / name, optimize=True)
        return [int(bx0), int(by0), int(bx1), int(by1)]
    abox = save(arm, 'f7_arm.png'); bbox = save(body, 'f7_body.png')
    # plate: page 7 with the arm painted out (half resolution inpaint, then upscaled into the hole only)
    hole = cv2.dilate((arm > 8).astype(np.uint8) * 255, np.ones((9, 9), np.uint8))
    hole[:, :470] = 0
    small = cv2.resize(page, (W // 2, H // 2), interpolation=cv2.INTER_AREA); hs = cv2.resize(hole, (W // 2, H // 2), interpolation=cv2.INTER_NEAREST)
    inp = cv2.inpaint(cv2.cvtColor(small, cv2.COLOR_RGB2BGR), hs, 9, cv2.INPAINT_TELEA); inp = cv2.cvtColor(cv2.resize(inp, (W, H), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB)
    shifted = np.roll(page, -125, axis=0)                               # drawn rooftops from 125 px below, so the hole keeps ink texture
    k = cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 3)[..., None]
    core = cv2.GaussianBlur(cv2.erode(hole, np.ones((15, 15), np.uint8)).astype(np.float32) / 255, (0, 0), 5)[..., None]
    fill = inp * (1 - core) + shifted * core
    plate = (page * (1 - k) + fill * k).astype(np.uint8)
    Image.fromarray(plate).resize((1920, 1080), Image.LANCZOS).save(A / 'p7_armplate.jpg', quality=86)
    meta = dict(file='f7_arm.png + f7_body.png + p7_armplate.jpg', source='media/ch12_THE-BISHOP-vs-THE-FOREMAN/7.png', made_by='build_assets.py from foreman7.png',
                transforms=['rolled plan added as a 34 px capsule (113,1047)->(305,1186) where SAM 2 left holes', 'interior holes filled',
                            'split at the sleeve: arm = x>=492, 600<=y<=812 (plus a 30 px overlap inside the sleeve)', 'plate: arm region filled with page pixels from 125 px below, edges blended with a TELEA inpaint; saved 1920x1080'],
                arm_box=abox, body_box=bbox, shoulder_pivot=[470, 752], page_size=[W, H])
    recs = [r for r in recs if r.get('made_by') != meta['made_by']] ; recs.append(meta)
    json.dump(recs, open(A / 'assets.json', 'w'), indent=1)
    os.remove(A / 'foreman7.png') if (A / 'f7_body.png').exists() else None
    if (A / 'p7_plate.jpg').exists(): os.remove(A / 'p7_plate.jpg')       # cut.py's whole-figure plate is not used

# ---------- 2. clips ----------
TRIM = {'x_crew': (0, 41), 'x_dusk': (30, 84)}       # keep frames [a, b) (0-based); the rest belong to other shots or are not used
def clips():
    for d in sorted(A.glob('x_*')):
        m = json.load(open(d / 'frames.json')); fs = sorted(d.glob('[0-9]*.jpg')); tr = m.get('transforms', [])
        if d.name in TRIM and not any(t.startswith('kept frames') for t in tr):
            a, b = TRIM[d.name]; keep = fs[a:b]
            for f in fs:
                if f not in keep: f.unlink()
            for i, f in enumerate(keep): f.rename(d / f'{i + 1:04d}.jpg')
            c0 = (m['cut'][0] or 0); m['cut'] = [round(c0 + a / m['fps'], 3), round(c0 + b / m['fps'], 3)]; m['count'] = len(keep)
            tr.append(f'kept frames {a + 1}-{b} of the fetch (in-clip seconds {m["cut"][0]}-{m["cut"][1]})')
        fs = sorted(d.glob('[0-9]*.jpg'))
        if not any(t.startswith('re-encoded') for t in tr):
            for f in fs: Image.open(f).convert('RGB').save(f, quality=72, optimize=True)
            tr.append('re-encoded JPEG q72')
        if (d / 'sheet.jpg').exists(): (d / 'sheet.jpg').unlink()
        m['transforms'] = tr; json.dump(m, open(d / 'frames.json', 'w'), indent=1)

if __name__ == '__main__':
    if (A / 'foreman7.png').exists(): foreman()
    clips()
    tot = sum(f.stat().st_size for f in A.rglob('*') if f.is_file()); print(f'assets: {tot / 1e6:.2f} MB')
