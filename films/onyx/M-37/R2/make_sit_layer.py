#!/usr/bin/env python3
"""make_sit_layer.py — the Parasite's layer for shot A (page 11), made from the SAM 2 cut (assets/parasite11.png).
The cut-out alone, stretched on "sits", uncovers a ghost of his own face (with the page as base) or an inpaint smudge (with the
plate as base). This layer is the cut-out plus a soft halo of the page around it: alpha 1 out to IN px from the figure, falling
to 0 at OUT px. Stretched from its bottom edge by at most 5 %, the halo always covers where the figure was, so only background
is ever uncovered and it blends into the page. Writes assets/parasite11_halo.png and a record in assets/assets.json."""
import json, numpy as np, cv2
from PIL import Image
IN, OUT = 34, 96
A = json.load(open('assets/assets.json')); r = next(x for x in A if x['file'] == 'parasite11.png')
page = np.array(Image.open('/home/user/tractor-dce-gyo/media/ch37_THE-HOST-vs-THE-PARASITE/11.png').convert('RGB'))
cut = np.array(Image.open('assets/parasite11.png')); x0, y0, x1, y1 = r['figure_box']
m = np.zeros(page.shape[:2], np.uint8); m[y0:y1, x0:x1] = (cut[:, :, 3] > 127)
d = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)
a = np.clip((OUT - d) / (OUT - IN), 0, 1); a = a * a * (3 - 2 * a)
bx0, by0, bx1 = max(0, x0 - OUT), max(0, y0 - OUT), min(page.shape[1], x1 + OUT); by1 = y1   # bottom edge = figure bottom (anchor)
rgba = np.dstack([page[by0:by1, bx0:bx1], (a[by0:by1, bx0:bx1] * 255).astype(np.uint8)])
Image.fromarray(rgba).save('assets/parasite11_halo.png', optimize=True)
A = [x for x in A if x['file'] != 'parasite11_halo.png']
A.append({'file': 'parasite11_halo.png', 'source': 'media/ch37_THE-HOST-vs-THE-PARASITE/11.png', 'method': 'make_sit_layer.py: SAM 2 mask of parasite11.png, '
          f'soft halo of the page (alpha 1 to {IN} px, 0 at {OUT} px)', 'page_size': [2881, 1621], 'figure_box': [bx0, by0, bx1, by1], 'scale': 1.0})
json.dump(A, open('assets/assets.json', 'w'), indent=1); print([bx0, by0, bx1, by1])
