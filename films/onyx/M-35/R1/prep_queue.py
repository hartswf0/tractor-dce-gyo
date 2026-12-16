#!/usr/bin/env python3
"""films/onyx/M-35/R1/prep_queue.py — how assets/queue.png and assets/gate_plate.jpg were made (run from the repo root or anywhere).

1. SAM 2 via tools/onyx/cut.py on page 7: box 712,550,1200,1395, five positive points on the queue's first men, two negative
   points (the turnstile side and the distant queue), --keep-largest, --plate (the page with that mask painted out).
   SAM returned the two front men plus a ragged piece of the third, with holes between bodies.
2. Post-process (here): close the mask (19 px), fill enclosed holes, cut the ragged third man at the sprite's column 52,
   keep the largest piece, erode 1 px and feather. Colour comes back from the page itself, so filled holes show the page's own
   pixels (the men behind), not invented ones. assets.json keeps cut.py's record; this file records the post-process.
"""
import subprocess, sys, numpy as np, cv2
from pathlib import Path
from PIL import Image
D = Path(__file__).resolve().parent; R = D.parents[3]; PAGE = R / 'media/ch35_THE-WARDEN-vs-THE-SURFER/7.png'
subprocess.run([sys.executable, str(R / 'tools/onyx/cut.py'), str(PAGE), '--box', '712,550,1200,1395', '--pos', '1060,800', '--pos', '960,700',
                '--pos', '900,760', '--pos', '850,820', '--pos', '900,1100', '--neg', '680,900', '--neg', '790,700',
                '--out', str(D / 'assets/queue.png'), '--plate', str(D / 'assets/gate_plate.jpg'), '--keep-largest'], check=True, capture_output=True)
im = np.array(Image.open(D / 'assets/queue.png').convert('RGBA')); page = np.array(Image.open(PAGE).convert('RGB'))
x0, y0 = 827, 557; h, w = im.shape[:2]                     # figure_box origin from assets.json
a = (im[:, :, 3] > 128).astype(np.uint8) * 255; P = 30
ap = cv2.morphologyEx(cv2.copyMakeBorder(a, P, P, P, P, cv2.BORDER_CONSTANT, 0), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
ff = ap.copy(); cv2.floodFill(ff, np.zeros((ap.shape[0] + 2, ap.shape[1] + 2), np.uint8), (0, 0), 255); ap = ap | (~ff & 255)
a2 = ap[P:-P, P:-P].copy(); a2[:, :52] = 0
n, lab, st, _ = cv2.connectedComponentsWithStats((a2 > 0).astype(np.uint8)); a2 = np.where(lab == 1 + np.argmax(st[1:, 4]), 255, 0).astype(np.uint8)
a2 = cv2.GaussianBlur(cv2.erode(a2, np.ones((3, 3), np.uint8)), (5, 5), 0)
Image.fromarray(np.dstack([page[y0:y0 + h, x0:x0 + w], a2])).save(D / 'assets/queue.png', optimize=True)
print('queue.png', w, h)
