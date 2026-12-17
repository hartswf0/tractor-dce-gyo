"""Ring pass 2: the stem tip and waterline measured per frame in pass 1 (out/trace_ringraw.json) are smoothed by a local
robust linear fit over +-3 frames (median-of-residual rejection), so the ring follows the ship, not the measurement noise."""
import json, numpy as np
tr = json.load(open('out/trace_ringraw.json'))['frames']
pts = [(f['k'], *f['overlay']) for f in tr if f['shot'] == 'ship1' and f['overlay']]
k, x, y = map(np.array, zip(*pts)); out = {}
for j in range(len(k)):
    a, b = max(0, j - 3), min(len(k), j + 4); kk = k[a:b].astype(float)
    sm = []
    for v in (x[a:b], y[a:b]):
        c = np.polyfit(kk, v, 1); r = v - np.polyval(c, kk); keep = np.abs(r) <= max(2.0, 2.5 * np.median(np.abs(r)))
        c = np.polyfit(kk[keep], v[keep], 1) if keep.sum() >= 3 else c; sm.append(float(np.polyval(c, k[j])))
    out[int(k[j])] = [round(sm[0], 2), round(sm[1], 2)]
json.dump(out, open('ring_smooth.json', 'w'))
S = np.array(list(out.values())); d = np.diff(S, axis=0); dd = np.diff(S, 2, axis=0)
print('raw vs smooth sd', np.std(np.c_[x, y] - S, 0).round(2), 'step max', np.abs(d).max(0), 'accel p95', np.percentile(np.abs(dd), 95, 0).round(2))
