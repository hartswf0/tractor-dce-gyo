#!/usr/bin/env python3
"""films/onyx/M-14/R0/verify_cuts.py — look at every cut: the last frame before and the first frame after each route edge,
from the rendered round.mp4, with the anchor's computed screen point marked (orange ring) on both. A watched check of
'map transitions preserve at least one perceivable anchor'. Writes tmp/cuts.jpg."""
import json, subprocess, pathlib, math
from PIL import Image, ImageDraw
H = pathlib.Path(__file__).resolve().parent; R = json.load(open(H / 'route.json')); fps = 24
out = subprocess.run(['node', str(H / 'check_route.mjs')], capture_output=True, text=True).stdout
pts = {}
for line in out.splitlines():
    if 'anchor screen point' in line:
        eid = line.split()[1]; a = line.split('point ')[1].split(' ')[0]; pts[eid] = tuple(map(float, a.split(',')))
(H / 'tmp').mkdir(exist_ok=True); tiles = []
for e in R['edges']:
    n = math.ceil(e['t'] * fps - 1e-9)   # first frame drawn from the arriving map
    for f in (n - 1, n):
        img = H / 'tmp' / f'cut_{f}.png'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(H / 'round.mp4'), '-vf', f'select=eq(n\\,{f})', '-vframes', '1', str(img)], check=True)
        im = Image.open(img).convert('RGB'); d = ImageDraw.Draw(im); x, y = pts[e['id']]
        d.ellipse([x - 40, y - 40, x + 40, y + 40], outline=(255, 107, 53), width=5); d.line([x - 55, y, x + 55, y], fill=(255, 107, 53), width=2); d.line([x, y - 55, x, y + 55], fill=(255, 107, 53), width=2)
        d.rectangle([0, 680, 420, 720], fill=(0, 0, 0)); d.text((10, 690), f"{e['id']} frame {f} ({'before' if f < n else 'after'}) {e['from']}.{e['a']} -> {e['to']}.{e['b']}", fill=(255, 255, 0))
        tiles.append(im.resize((640, 360)))
S = Image.new('RGB', (1280, 360 * len(R['edges'])))
for i, t in enumerate(tiles): S.paste(t, ((i % 2) * 640, (i // 2) * 360))
S.save(H / 'tmp' / 'cuts.jpg', quality=88); print(H / 'tmp' / 'cuts.jpg')
