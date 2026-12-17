"""Ring check on the final video, by the round-4 critic's definition: ring centre (from its red pixels) vs the stem's
lower corner = first row below the hull where luma stays above 25 (columns 10-20 px aft of the ring), and the stem's
dark edge in the rows just above it."""
import subprocess, numpy as np, json, cv2
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'out/beat_v.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
V = np.frombuffer(p.stdout, np.uint8).reshape(-1, 720, 1280, 3)
rows = []
for k in range(45, 126):
    f = V[k].astype(int); red = (f[..., 0] > 150) & (f[..., 0] - f[..., 1] > 70); red[:300] = False
    ys, xs = np.where(red)
    if len(xs) < 30: rows.append((k, None)); continue
    cx, cy = xs.mean(), ys.mean()
    mk = cv2.dilate(((f[..., 0] - f[..., 1]) > 40).astype(np.uint8), np.ones((5, 5), np.uint8)); mk[:300] = 0
    L = cv2.inpaint(V[k], mk, 5, cv2.INPAINT_TELEA).astype(int).mean(2)   # the ring removed before measuring under it
    wls = []
    for c in range(int(cx + 10), int(cx + 21)):
        col = L[:, c]; r = int(cy - 40)
        while r < cy + 30 and col[r] > 25: r += 1          # find hull
        while r < cy + 40 and not (col[r:r + 4] > 25).all(): r += 1   # leave it
        wls.append(r)
    wl = float(np.median(wls)); xe = []
    for rr in range(int(wl) - 6, int(wl) - 1):
        row = L[rr, int(cx - 40):int(cx + 40)] <= 25
        for q in range(len(row) - 10):
            if row[q:q + 10].all(): xe.append(cx - 40 + q); break
    ex = float(np.median(xe)) if xe else np.nan
    rows.append((k, round(cx - ex, 1), round(cy - wl, 1)))
D = np.array([r[1:] for r in rows if r[1] is not None and len(r) == 3], float)
ok = (np.abs(D) <= 5).all(1)
print('frames', len(D), 'within 5px both:', ok.sum(), '(%.0f%%)' % (100 * ok.mean()), 'max |dx| %.1f |dy| %.1f' % tuple(np.nanmax(np.abs(D), 0)), ' >8px:', int((np.abs(D) > 8).any(1).sum()))
print('missing ring frames', [r[0] for r in rows if r[1] is None])
print([r for r in rows if r[1] is not None and (abs(r[1]) > 5 or abs(r[2]) > 5)])
