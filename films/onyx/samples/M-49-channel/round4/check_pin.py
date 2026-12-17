"""Pin check: ECC-track a breakwater patch in the rendered output (ship1 frames) and compare with where the
renderer says that world point is. Residual = measured - predicted, per frame (px, output)."""
import cv2, numpy as np, subprocess, json, sys
sys.argv = ['x']; import renderb4 as rb
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'out/beat_v.mp4', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True)
V = np.frombuffer(p.stdout, np.uint8).reshape(-1, 720, 1280).astype(np.float32)
tr = json.load(open('out/trace.json'))['frames']; sh = [s for s in rb.SHOTS if s['n'] == 'ship1'][0]
ks = [f['k'] for f in tr if f['shot'] == 'ship1'][3:]
k0 = ks[0]; F0 = tr[k0]['F']; i0 = tr[k0]['src_frame']
# world point: the breakwater, a little left of the beacons, in source px of frame i0
ts0 = rb.src_t(sh, i0); xs, ys = 200.0, 268.0; xw, yw = xs - rb.pan_at(ts0), ys - rb.pany_at(ts0)
p0 = np.array(rb.to_out_src(xw, yw, sh, F0, ts0)); box = 40
T = cv2.GaussianBlur(V[k0], (0, 0), 1.0)
res = []
for k in ks:
    F = tr[k]['F']; i = tr[k]['src_frame']; ts = rb.src_t(sh, i); pr = np.array(rb.to_out_src(xw, yw, sh, F, ts))
    s0 = rb.T_at(sh, F0)[0]; s1 = rb.T_at(sh, F)[0]
    m = np.zeros((720, 1280), np.uint8); cx, cy = int(p0[0]), int(p0[1]); m[cy - box:cy + box, cx - 3 * box:cx + 3 * box] = 255
    # model: frame k ~ ref scaled by s1/s0 about p0, translated; solve affine with the scale fixed via an initial guess
    a = s1 / s0; w = np.float32([[a, 0, pr[0] - a * p0[0]], [0, a, pr[1] - a * p0[1]]])
    # warp: ref coords -> frame coords ; ECC with MOTION_AFFINE starting at the prediction
    try: _, w = cv2.findTransformECC(T, cv2.GaussianBlur(V[k], (0, 0), 1.0), w, cv2.MOTION_AFFINE, (3, 300, 1e-7), m, 1)
    except cv2.error: res.append(None); continue
    meas = w[:, :2] @ p0 + w[:, 2]
    res.append((meas - pr).tolist())
R = np.array([r for r in res if r is not None]); d = np.diff(R, axis=0)
print('n', len(R), 'drift span x %.2f y %.2f' % tuple(R.max(0) - R.min(0)), 'sd %.2f %.2f' % tuple(R.std(0)))
print('frame-to-frame |d|<=0.5: x %.0f%% y %.0f%%' % tuple(100 * (np.abs(d) <= 0.5).mean(0)), 'p95', np.percentile(np.abs(d), 95, axis=0).round(2))
json.dump(dict(resid=res), open('out/pin_check.json', 'w'))
