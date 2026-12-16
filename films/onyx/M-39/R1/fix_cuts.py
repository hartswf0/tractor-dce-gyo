#!/usr/bin/env python3
"""fix_cuts.py — the hand repairs made to the SAM 2 cuts, run once after cut.py (each cut is marked "fixed" in assets.json
and never repaired twice).
1. tortoise.png: a stub of page 3's own stick pokes out above the shell at image x 296..345, y < 28; erased along the shell edge.
2. all three cuts: the soft SAM edge carried page 3's pale mist as a light rim (seen on the first stills over the green meadow).
   Alpha is eroded by one pixel, and every pixel that is not fully opaque takes its colour from the figure's interior
   (cv2 inpaint of the RGB from opaque pixels), so the rim keeps its softness but loses the sky colour."""
import json, numpy as np, cv2
recs = json.load(open('assets/assets.json'))
for r in recs:
    if r['file'] not in ('tortoise.png', 'duck_a.png', 'duck_b.png') or r.get('fixed'): continue
    p = 'assets/' + r['file']; im = cv2.imread(p, cv2.IMREAD_UNCHANGED); a = im[:, :, 3].copy(); fixes = []
    if r['file'] == 'tortoise.png':
        for x in range(296, 346): a[:int(min(28, 17 + (x - 296) * 0.6)), x] = 0
        fixes.append('stick stub erased x296-345 y<28')
    a = cv2.erode(a, np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), .7)
    rgb = np.ascontiguousarray(im[:, :, :3]); band = ((a < 235) & (cv2.dilate(a, np.ones((5, 5), np.uint8)) > 0)).astype(np.uint8)
    rgb = cv2.inpaint(rgb, band, 3, cv2.INPAINT_TELEA)
    cv2.imwrite(p, np.dstack([rgb, a])); fixes.append('alpha eroded 1px, edge colour decontaminated from interior')
    r['fixed'] = fixes
json.dump(recs, open('assets/assets.json', 'w'), indent=1); print([r.get('fixed') for r in recs])
