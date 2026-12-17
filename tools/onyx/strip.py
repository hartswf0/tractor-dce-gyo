#!/usr/bin/env python3
"""strip.py hits.json outdir [n] — n frames across each shot (10%..90%), side by side, 240px each: a motion read."""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
hits, out = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 5
os.makedirs(out, exist_ok=True)
todo = {h['id']: h for b in json.load(open(hits)) for h in b['hits']}
def one(h):
    dst = f"{out}/{h['id']}.jpg"
    if os.path.exists(dst): return 'have'
    dur = max(0.5, float(h['end'] or 0) - float(h['start'] or 0))
    with tempfile.TemporaryDirectory() as td:
        ims = []
        for k in range(N):
            t = dur * (0.1 + 0.8 * k / (N - 1)); p = f'{td}/{k}.jpg'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', h['video'], '-frames:v', '1', '-vf', 'scale=240:180:force_original_aspect_ratio=decrease,pad=240:180:(ow-iw)/2:(oh-ih)/2', '-q:v', '5', p], capture_output=True, timeout=120)
            if os.path.exists(p): ims.append(Image.open(p).convert('RGB'))
        if len(ims) < 2: return 'fail'
        while len(ims) < N: ims.append(ims[-1])
        s = Image.new('RGB', (240 * N, 180))
        for k, im in enumerate(ims): s.paste(im, (240 * k, 0))
        s.save(dst, quality=72); return 'ok'
with ThreadPoolExecutor(10) as ex: res = list(ex.map(one, todo.values()))
from collections import Counter; print(Counter(res))
