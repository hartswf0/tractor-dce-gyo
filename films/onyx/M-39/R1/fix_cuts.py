#!/usr/bin/env python3
"""fix_cuts.py — the one hand repair made to a SAM 2 cut (run once after cut.py; idempotent).
tortoise.png: a stub of page 3's stick pokes out above the shell at image x 298..345, y < 26. It is erased
along a line that follows the shell's top edge there, so the puppet carries no piece of the page's own stick."""
from PIL import Image
import numpy as np
im = Image.open('assets/tortoise.png'); a = np.array(im)
for x in range(296, 346):
    ycut = int(min(28, 17 + (x - 296) * 0.6))
    a[:ycut, x, 3] = 0
Image.fromarray(a).save('assets/tortoise.png')
