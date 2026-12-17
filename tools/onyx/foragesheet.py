#!/usr/bin/env python3
"""foragesheet.py out.jpg FILM [FILM ...] — review sheet: per need, 3 archive frames then 6 code-made frames, labelled."""
import json, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); LAB = '/home/user/cineosis-lab/lab'
F = json.load(open(f'{ROOT}/films/onyx/residue/forage.json'))['films']
AF = '/home/user/.onyx-kit/cache/arch_frames'
W, H, L = 170, 128, 170
rows = [(f, n) for f in sys.argv[2:] for n in F[f]['needs']]
im = Image.new('RGB', (L + W * 9, H * len(rows)), (15, 15, 15)); d = ImageDraw.Draw(im)
for y, (f, n) in enumerate(rows):
    lab = f"{f} {n['kind']} {n['side']}\n" + '\n'.join(n['q'][i:i + 24] for i in range(0, min(len(n['q']), 96), 24)) + f"\nz a{n['z_archive']} r{n['z_residue']}"
    d.text((4, y * H + 4), lab, fill=(255, 220, 0))
    cells = [(f"{AF}/{a['id']}.jpg", a['title'][:26]) for a in n['archive'][:3]] + [(r['f'], (r['project'] or '')[-26:]) for r in n['residue'][:6]]
    for x, (p, t) in enumerate(cells):
        if os.path.exists(p):
            c = Image.open(p).convert('RGB'); c.thumbnail((W - 4, H - 16)); im.paste(c, (L + x * W, y * H))
        d.text((L + x * W + 2, y * H + H - 14), t, fill=(255, 120, 90) if x < 3 else (200, 200, 200))
im.save(sys.argv[1], quality=80)
