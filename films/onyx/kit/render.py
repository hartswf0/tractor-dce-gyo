"""Render every shot of a chapter's edit.json to <work>/shots/NN_name.mp4 (no subtitles, no sound).
The chapter's film/shots.py may add kinds: it does `from stock import *` and `KINDS.update(...)`."""
import os, sys, subprocess, importlib.util, numpy as np
from multiprocessing import Pool
import stock
from cfg import FPS, W, H
E = None
def load_kinds(C):
    p = f'{C.dir}/shots.py'
    if os.path.exists(p):
        spec = importlib.util.spec_from_file_location('chapter_shots', p); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
def one(sh):
    n = sh['f1'] - sh['f0']; fn = stock.KINDS[sh['kind']](sh, n); out = stock.C.p('shots', f"{sh['n']}.mp4")
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for j in range(n):
        x = fn(j)
        if isinstance(x, tuple): enc.stdin.write(np.ascontiguousarray(x[1]).tobytes()); continue
        enc.stdin.write(stock.finish(np.clip(x, 0, 1), sh['f0'] + j).tobytes())
    enc.stdin.close(); enc.wait(); return sh['n'], n
def main(C, names, procs=4):
    stock.C = C; load_kinds(C); E = C.edit()
    for s in E['shots']:
        if s['kind'] not in stock.KINDS: raise SystemExit(f"unknown kind {s['kind']} for shot {s['n']}")
    keep = {f"{s['n']}.mp4" for s in E['shots']}
    for f in os.listdir(C.p('shots')):
        if f not in keep: os.remove(C.p('shots', f))      # shots from older edits
    if names and set(names) == {'missing'}:   # only shots with no file yet (e.g. after adding shots to the edit)
        names = [s['n'] for s in E['shots'] if not os.path.exists(C.p('shots', f"{s['n']}.mp4"))]; print('missing:', ' '.join(names))
    todo = [s for s in E['shots'] if not names or s['n'] in names]; todo.sort(key=lambda s: -(s['f1'] - s['f0']))
    with Pool(procs) as pool:
        for r in pool.imap_unordered(one, todo): print(*r, flush=True)
