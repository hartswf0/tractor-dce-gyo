"""Breakwater pin, round 4b: ECC translation per source frame on the whole breakwater and horizon band left of the
ship's bow (rows 235-305, x 20 .. bow-20), against frame 25 (clip 1.0), chained every 0.5 s. More pixels, less noise."""
import cv2, numpy as np, subprocess, glob, json
f = glob.glob('clips/5c80f5c2*.mp4')[0]
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-t', '5.2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True)
G = np.frombuffer(p.stdout, np.uint8).reshape(-1, 480, 640).astype(np.float32); fps = 25
G = np.stack([cv2.GaussianBlur(g, (0, 0), 0.8) for g in G])
TR = json.load(open('ship_track.json')); tt = np.array([o['t'] for o in TR])
def bow(t): o = TR[int(np.argmin(np.abs(tt - t)))]; return o.get('bow', 640)
out = []; ref = 25; off = np.zeros(2); prev = np.zeros(2)
for i in range(25, len(G)):
    t = i / fps; bx = min(bow(t), bow(ref / fps)) - 20
    m = np.zeros((480, 640), np.uint8); m[235:305, 20:int(max(60, bx + prev[0] * 0))] = 255
    w = np.float32([[1, 0, prev[0]], [0, 1, prev[1]]])
    try: _, w = cv2.findTransformECC(G[i], G[ref], w, cv2.MOTION_TRANSLATION, (3, 200, 1e-6), m, 1)
    except cv2.error: pass
    d = -np.array([w[0, 2], w[1, 2]], float)   # motion of the ref content in frame i
    out.append(dict(t=round(t, 3), x=float(off[0] + d[0]), y=float(off[1] + d[1]))); prev = -d
    if i - ref >= 12: off += d; ref = i; prev = np.zeros(2)
json.dump(out, open('tower.json', 'w')); print(out[0], out[52], out[-1])
