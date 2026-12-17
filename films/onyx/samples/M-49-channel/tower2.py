"""Breakwater pin, round 4: ECC translation of every source frame (25 fps) against clip frame 1.0 on a fixed patch
around the beacons and the pier head (the ship never enters it before 4.75 s), chained by re-referencing every 1 s
so the patch stays on the beacons. Writes tower.json (t, x, y in source px, relative to clip 1.0)."""
import cv2, numpy as np, subprocess, glob, json
f = glob.glob('clips/5c80f5c2*.mp4')[0]
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-t', '5.2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True)
G = np.frombuffer(p.stdout, np.uint8).reshape(-1, 480, 640).astype(np.float32); fps = 25
i0 = 25; box = (180, 225, 290, 300)   # x0, y0, x1, y1 at clip 1.0: both beacons and the pier head
out = []; ref = i0; off = np.zeros(2); w = np.eye(2, 3, dtype=np.float32); bx = np.array(box, float)
def patch(g, b): x0, y0, x1, y1 = [int(round(v)) for v in b]; return g[y0:y1, x0:x1]
for i in range(i0, len(G)):
    T = patch(G[ref], bx); x0, y0 = int(round(bx[0])), int(round(bx[1]))
    S = G[i][y0 - 12:y0 + T.shape[0] + 12, x0 - 20:x0 + T.shape[1] + 20]
    w = np.float32([[1, 0, 20 + w[0, 2] if i > ref else 20], [0, 1, 12 + w[1, 2] if i > ref else 12]])
    try: _, w2 = cv2.findTransformECC(T, S, w, cv2.MOTION_TRANSLATION, (3, 100, 1e-5), None, 3)
    except cv2.error: w2 = w
    dx, dy = float(w2[0, 2] - 20), float(w2[1, 2] - 12); w = np.float32([[1, 0, dx], [0, 1, dy]])
    out.append(dict(t=round(i / fps, 3), x=float(off[0] + dx), y=float(off[1] + dy)))
    if (i - ref) >= 25 and i < len(G) - 1:   # re-reference so the patch follows the beacons
        off += (dx, dy); bx += (dx, dy, dx, dy); ref = i; w = np.eye(2, 3, dtype=np.float32)
json.dump(out, open('tower.json', 'w'))
o = json.load(open('tower.json')); print(len(o), o[0], o[len(o)//2], o[-1])
