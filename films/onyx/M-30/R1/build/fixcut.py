#!/usr/bin/env python3
"""build/fixcut.py — the cutout surgeon's second pass on a cut.py PNG (RGB is the page itself, only alpha changes).
  fixcut.py IN.png --close K   close gaps of about K px, then fill every hole enclosed by the figure
            [--erase x0,y0,x1,y1 ...]  clear rectangles (PNG pixels) of background SAM caught
            [--floor Y]               cut everything below row Y with a straight paper edge
Appends the repair to assets/assets.json under the cut's record as "repair" so the lineage keeps it."""
import sys, json, argparse, numpy as np, cv2
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument('png'); ap.add_argument('--close', type=int, default=0)
ap.add_argument('--erase', action='append', default=[]); ap.add_argument('--floor', type=int); ap.add_argument('--preview')
a = ap.parse_args(); im = cv2.imread(a.png, cv2.IMREAD_UNCHANGED); al = im[..., 3]; m = (al > 100).astype(np.uint8)
for r in a.erase:
    x0, y0, x1, y1 = map(int, r.split(',')); m[y0:y1, x0:x1] = 0
if a.close:
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (a.close, a.close)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, k)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    h, w = m.shape; inv2 = np.pad(1 - m, 1, constant_values=1); ff = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(inv2, ff, (0, 0), 2)
    m[inv2[1:-1, 1:-1] == 1] = 1                                    # holes = background not reachable from the border
if a.floor: m[a.floor:, :] = 0
soft = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.2)
im[..., 3] = np.where(m > 0, np.maximum(soft, 0), soft)
cv2.imwrite(a.png, im)
if a.preview:
    bg = np.zeros_like(im[..., :3]); bg[:] = (255, 0, 255); f = im[..., 3:4] / 255.0
    cv2.imwrite(a.preview, (im[..., :3] * f + bg * (1 - f)).astype(np.uint8))
j = Path(a.png).parent / 'assets.json'; L = json.load(open(j))
for r in L:
    if r['file'] == Path(a.png).name: r['repair'] = dict(tool='build/fixcut.py', close=a.close, erase=a.erase, floor=a.floor, note='alpha only: holes filled, background patches cleared')
json.dump(L, open(j, 'w'), indent=1); print('fixed', a.png)
