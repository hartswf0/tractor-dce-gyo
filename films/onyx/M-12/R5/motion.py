#!/usr/bin/env python3
"""films/onyx/M-12/R5/motion.py — measured motion annotations for every foraged clip (SCION 83: "motion direction, cycle and
density annotations"). Nothing here is judged by eye: for each assets/x_*/ clip it computes, frame to frame,

  energy[i]  mean absolute grey-level change between frame i-1 and i (0..1, normalised per clip to its 95th percentile)
  dx[i],dy[i] mean optical flow (Farneback, 160 px wide), in clip pixels per frame, + = right / down
  density[i] share of pixels whose flow is above 0.6 px/frame (how much of the frame is moving)
  peaks      frame indices where 5-frame-smoothed energy peaks (>= 0.12 above its 9-frame floor, >= 4 frames apart): the clip's own beats
  period     the median interval between those peaks, in seconds (null with fewer than three peaks)

and writes motion.json, which scene.js draws as the pulse lanes and the panels' direction arrows.
Run: python3 films/onyx/M-12/R5/motion.py"""
import json
from pathlib import Path
import numpy as np, cv2
HERE = Path(__file__).resolve().parent; out = {}
for d in sorted((HERE / 'assets').glob('x_*')):
    m = json.load(open(d / 'frames.json')); fs = sorted(d.glob('[0-9]*.jpg')); prev = None
    E, DX, DY, DEN = [0.0], [0.0], [0.0], [0.0]
    for f in fs:
        g = cv2.imread(str(f), cv2.IMREAD_GRAYSCALE); s = 160 / g.shape[1]; g = cv2.resize(g, (160, int(g.shape[0] * s)))
        if prev is not None:
            E.append(float(np.mean(np.abs(g.astype(np.float32) - prev.astype(np.float32))) / 255))
            fl = cv2.calcOpticalFlowFarneback(prev, g, None, .5, 3, 13, 3, 5, 1.1, 0); mag = np.hypot(fl[..., 0], fl[..., 1])
            DX.append(float(fl[..., 0].mean() / s)); DY.append(float(fl[..., 1].mean() / s)); DEN.append(float((mag > .6).mean()))
        prev = g
    E[0] = E[1] if len(E) > 1 else 0; e = np.array(E); n95 = np.percentile(e, 95) or 1; en = np.clip(e / n95, 0, 1)
    # old film transferred to video repeats frames in a fixed cadence, which puts a false 0.33 s beat into raw energy:
    # smooth over 5 frames and keep peaks that stand 0.12 above the 9-frame minimum and lie >= 4 frames apart
    sm = np.convolve(np.pad(en, 2, mode='edge'), np.array([1, 2, 3, 2, 1]) / 9, 'valid'); peaks = []
    for i in range(1, len(sm) - 1):
        lo_ = sm[max(0, i - 4):i + 5].min()
        if sm[i] >= sm[i - 1] and sm[i] > sm[i + 1] and sm[i] - lo_ > .12 and (not peaks or i - peaks[-1] >= 4): peaks.append(i)
    fps = m['fps']; ivals = np.diff(peaks) / fps if len(peaks) > 1 else np.array([])
    period = round(float(np.median(ivals)), 2) if len(ivals) >= 2 else None
    out[d.name] = dict(fps=fps, count=len(fs), energy=[round(v, 3) for v in sm], dx=[round(v, 2) for v in DX], dy=[round(v, 2) for v in DY],
                       density=[round(v, 3) for v in DEN], peaks=peaks, period=period, mean_energy=round(float(e.mean()), 4),
                       mean_flow=[round(float(np.mean(DX)), 2), round(float(np.mean(DY)), 2)])
    print(f"{d.name:10s} n={len(fs):3d} period={period} mean_energy={e.mean():.4f} flow=({np.mean(DX):+.2f},{np.mean(DY):+.2f}) density={np.mean(DEN):.2f} peaks={len(peaks)}")
json.dump(out, open(HERE / 'motion.json', 'w'))
