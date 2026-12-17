#!/usr/bin/env python3
"""grab.py hits.json outdir — one 480px mid frame per archive shot (local thumb if present, else ffmpeg from the remote clip)."""
import json, os, subprocess, sys, shutil
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
LAB = '/home/user/cineosis-lab/lab'
hits, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
todo = {}
for b in json.load(open(hits)):
    for h in b['hits']:
        todo[h['id']] = h
def one(h):
    dst = f"{out}/{h['id']}.jpg"
    if os.path.exists(dst): return 'have'
    t = h.get('thumb') and f"{LAB}/{h['thumb']}"
    if t and os.path.exists(t):
        im = Image.open(t).convert('RGB'); im.thumbnail((480, 360)); im.save(dst, quality=82); return 'thumb'
    dur = max(0.5, float(h['end'] or 0) - float(h['start'] or 0))
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{dur*0.5:.2f}', '-i', h['video'], '-frames:v', '1',
                        '-vf', 'scale=480:-2', '-q:v', '4', dst], capture_output=True, timeout=120)
    return 'ffmpeg' if r.returncode == 0 and os.path.exists(dst) else 'fail:' + r.stderr.decode()[-120:]
with ThreadPoolExecutor(10) as ex:
    res = list(ex.map(one, todo.values()))
from collections import Counter
print(Counter(r if not r.startswith('fail') else 'fail' for r in res)); [print(r) for r in res if r.startswith('fail')][:5]
