"""Turn the raw spoke track (spoke_hub.npy from spoke3.py) into wheel_angle.json.
Raw: spoke angle (deg) about the template-tracked hub, two radius bands averaged. Frames where the hub match is < 0.9 or
either spoke contrast is < 120 (the hand crossing the spoke, motion blur) are dropped and interpolated; then a 15-frame
median and a 9-frame mean remove the cab's vibration (the camera rides the truck; the hub bounces up to 9 px)."""
import numpy as np, json
O = np.load('spoke_hub.npy'); a = (O[:, 3] + O[:, 5] - 4.3) / 2
ok = (O[:, 2] >= 0.9) & (O[:, 4] >= 120) & (O[:, 6] >= 120)
t = np.arange(len(a)); ai = np.interp(t, t[ok], a[ok])
m = np.array([np.median(ai[max(0, i - 7):i + 8]) for i in range(len(a))]); s = np.convolve(np.pad(m, 4, mode='edge'), np.ones(9) / 9, 'valid')
json.dump(dict(fps=29.97, clip='8958f73b', note='spoke angle (deg) about the template-tracked hub; frames with hub match <0.9 or spoke contrast <120 dropped and interpolated; 15-frame median + 9-frame mean (removes cab vibration)',
               raw=a.tolist(), ok=ok.tolist(), slow=s.tolist()), open('wheel_angle.json', 'w'))
