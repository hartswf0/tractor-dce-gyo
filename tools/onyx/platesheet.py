#!/usr/bin/env python3
"""platesheet.py hits.json frames/ film out.jpg [cols] — beat rows x candidate columns, numbered for review."""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
hits, fr, film, out = sys.argv[1:5]
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 8
off = int(sys.argv[6]) if len(sys.argv) > 6 else 0
W, H, L = 220, 165, 150
rows = [b for b in json.load(open(hits)) if b['film'] == film]
im = Image.new('RGB', (L + cols * W, len(rows) * (H + 4)), (20, 20, 20))
d = ImageDraw.Draw(im)
try: f = ImageFont.truetype('/home/user/tractor-dce-gyo/tools/onyx/fonts/JetBrainsMono-Regular.ttf', 13)
except Exception: f = ImageFont.load_default()
import textwrap
for r, b in enumerate(rows):
    y = r * (H + 4)
    d.multiline_text((6, y + 4), b['id'] + '\n' + '\n'.join(textwrap.wrap(b['plate'], 18)[:8]), fill=(230, 230, 200), font=f)
    for c, h in enumerate(b['hits'][off:off + cols]):
        p = f"{fr}/{h['id']}.jpg"
        if not os.path.exists(p): continue
        t = Image.open(p).convert('RGB'); t.thumbnail((W - 4, H - 4))
        im.paste(t, (L + c * W, y))
        d.rectangle((L + c * W, y, L + c * W + 30, y + 16), fill=(0, 0, 0)); d.text((L + c * W + 3, y + 1), str(off + c), fill=(255, 220, 0), font=f)
im.save(out, quality=80)
