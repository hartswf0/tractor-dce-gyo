#!/usr/bin/env python3
"""chansheet.py out.jpg FILM:channel[:n] ... — rows of top archive frames per film/channel from match.json (grabs missing frames)."""
import json, os, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); LAB = '/home/user/cineosis-lab/lab'
FR = f'{ROOT}/films/onyx/plates/frames'; os.makedirs(FR, exist_ok=True)
M = json.load(open(f'{ROOT}/films/onyx/plates/match.json'))['films']
shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
def frame(i):
    dst = f'{FR}/{i}.jpg'
    if os.path.exists(dst): return dst
    s = shots[i]; t = s.get('thumb') and f"{LAB}/{s['thumb']}"
    if t and os.path.exists(t):
        im = Image.open(t).convert('RGB'); im.thumbnail((480, 360)); im.save(dst, quality=82); return dst
    d = max(0.5, float(s['end']) - float(s['start']))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{d/2:.2f}', '-i', s['video'], '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '4', dst], capture_output=True, timeout=120)
    return dst
out, specs = sys.argv[1], sys.argv[2:]
rows = []
for sp in specs:
    f, c, *n = sp.split(':'); n = int(n[0]) if n else 8
    ids = M[f]['top'][:n] if c == 'comb' else M[f]['channels'][c]['top'][:n]
    rows.append((f'{f} {c}', ids))
with ThreadPoolExecutor(10) as ex: list(ex.map(frame, {i for _, r in rows for i in r}))
W, H, L = 200, 150, 130
im = Image.new('RGB', (L + W * max(len(r) for _, r in rows), len(rows) * H), (15, 15, 15)); d = ImageDraw.Draw(im)
for y, (lab, r) in enumerate(rows):
    d.text((6, y * H + 6), lab, fill=(255, 220, 0))
    for x, i in enumerate(r):
        p = f'{FR}/{i}.jpg'
        if os.path.exists(p): t = Image.open(p).convert('RGB'); t.thumbnail((W - 4, H - 4)); im.paste(t, (L + x * W, y * H))
im.save(out, quality=78)
