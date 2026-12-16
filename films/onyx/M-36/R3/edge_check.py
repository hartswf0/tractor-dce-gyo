#!/usr/bin/env python3
"""Repair check for M-36 R3: after the board has assembled (t >= 3.3 s), no bright pixel (any channel > 170) may sit in the
24 px margin at the left or right edge of the frame above the subtitle band (y < 590). Readouts are bright ink/orange on
near-black, so a label touching the edge shows up here. Usage: python3 edge_check.py [round.mp4]"""
import sys, subprocess
from pathlib import Path
import numpy as np
f = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parent / 'round.mp4'); W, H = 1280, 720
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
hits = []
for i, im in enumerate(fr):
    t = i / 24
    if t < 3.3: continue          # the page fills the frame (picture, not a label) until the board has assembled
    nr = int((im[:590, W - 24:, :].max(axis=2) > 170).sum()); nl = int((im[:590, :24, :].max(axis=2) > 170).sum())
    if nr or nl: hits.append((round(t, 2), nr, nl))
print(len(fr), 'frames;', len(hits), 'frames with bright pixels in the 24 px edge margins (t, right, left)')
if hits: print(hits[:10], '...' if len(hits) > 10 else '', 'span', hits[0][0], '-', hits[-1][0])
sys.exit(1 if hits else 0)
