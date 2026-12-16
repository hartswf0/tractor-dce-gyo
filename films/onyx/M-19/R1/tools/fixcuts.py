#!/usr/bin/env python3
"""Post-cut repairs (reproducible): fill enclosed holes in alpha; for the Weaver body, remove the hand (it is its own
puppet piece) and everything from the caption box down, with a soft fade so the cloak sinks into the dark ground."""
import cv2, numpy as np, sys
from pathlib import Path
A = Path(__file__).resolve().parents[1] / 'assets'
def fill_holes(a, close=9):
    m = (a > 40).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((close, close), np.uint8))
    h, w = m.shape; ff = np.pad(m, 1); pad = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(ff, pad, (0, 0), 2)
    holes = cv2.dilate((ff[1:-1, 1:-1] == 0).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; a = a.copy(); a[holes] = 255; a[cv2.erode(m, np.ones((5, 5), np.uint8)) > 0] = 255; return a
def load(n): return cv2.imread(str(A / n), cv2.IMREAD_UNCHANGED)
g = load('globe.png'); g[..., 3] = fill_holes(g[..., 3], 25); cv2.imwrite(str(A / 'globe.png'), g)
b = load('weaver_body.png'); a = b[..., 3].astype(np.float32)
# body png origin is page (0,316) at scale 0.9962; the hand piece starts at page x 1184
s = 0.9962; hx = int((1184 - 0) * s); a[:int((900 - 316) * s), hx:] = 0
y0, y1 = int(960 * s), int(1058 * s)                     # fade the cloak out above the caption box (page y 1376)
for y in range(y0, a.shape[0]): a[y] *= max(0.0, 1 - (y - y0) / (y1 - y0))
a = fill_holes(a.astype(np.uint8), 7).astype(np.float32)
for y in range(y0, a.shape[0]): a[y] *= max(0.0, 1 - (y - y0) / (y1 - y0))
b[..., 3] = a.astype(np.uint8); b = b[:y1 + 2]; cv2.imwrite(str(A / 'weaver_body.png'), b)
for n in ['weaver_body.png', 'globe.png']:
    x = load(n); al = x[..., 3:4] / 255.0; bg = np.zeros_like(x[..., :3]); bg[:] = (255, 0, 255)
    cv2.imwrite(str(A.parent / 'tmp' / ('fix_' + n.replace('.png', '.jpg'))), (x[..., :3] * al + bg * (1 - al)).astype(np.uint8))
print('ok')
