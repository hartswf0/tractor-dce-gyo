#!/usr/bin/env python3
"""fix_cuts.py — hand repairs to SAM 2 cuts, run once after cut.py (logged here so the lineage stays readable).
tom.png: SAM kept the strip of street seen between Tom's legs (page 4, page px x≈1543..1570, y≈1064..1137).
Pixels in that box that are not jeans-blue are made transparent."""
from PIL import Image; import numpy as np
from pathlib import Path
A = Path(__file__).resolve().parent / 'assets'
im = np.array(Image.open(A / 'tom.png')).astype(int)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
ys, xs = np.mgrid[0:im.shape[0], 0:im.shape[1]]
gap = (xs >= 84) & (xs <= 111) & (ys >= 352) & (ys <= 425) & ~(b > r + 10)
im[..., 3][gap] = 0
Image.fromarray(im.astype(np.uint8)).save(A / 'tom.png'); print('tom.png gap pixels cleared:', int(gap.sum()))
