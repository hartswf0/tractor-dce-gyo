#!/usr/bin/env python3
"""M-43 R3 repair: Jupiter's storm cloud, built from a density field (no outside images).

  python3 films/onyx/M-43/R3/tools/cloud.py

Out: assets/cloud_back.png, assets/cloud_front.png (RGBA). Deterministic (fixed seeds).
The critic read the first cloud (nine white radial gradients) as 'a flat white blurred ellipse, a placeholder'. A cloud reads as
cloud by three things that version lacked: a billowed top edge at several scales, light falling on those billows from one side
with the hollows in shadow, and a flat, darker base. This builds exactly those: a sum of Gaussian billows along a cumulus
profile, modulated by fractal noise; alpha from density; shading from the density gradient (light from upper left) and height.
"""
import numpy as np, cv2
from pathlib import Path
A = Path(__file__).resolve().parents[1] / 'assets'

def fbm(h, w, rng, octaves=4, first=3):
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        s = 2 ** (first + 3 - o); g = rng.random((h // s + 2, w // s + 2)).astype(np.float32)
        out += amp * cv2.resize(g, (w + 2 * s, h + 2 * s), interpolation=cv2.INTER_CUBIC)[s:s + h, s:s + w]; tot += amp; amp *= .55
    return out / tot

def cloud(seed, W, H, n_big=16, flat=.76):
    # a cumulus as a cluster of spheres (z-buffered): each billow is lit as a ball, so the top reads billowed and the hollows
    # between billows fall into shade; a flat base; fractal noise frays the silhouette and breaks up the shading.
    rng = np.random.default_rng(seed); base = H * flat
    Z = np.full((H, W), -1e9, np.float32); NX = np.zeros((H, W), np.float32); NY = np.zeros((H, W), np.float32); NZ = np.zeros((H, W), np.float32)
    balls = []
    for i in range(n_big):                                   # the main mass: big billows, biggest at the centre
        u = (i + .5 + (rng.random() - .5) * .6) / n_big; env = np.sin(np.pi * u) ** .7; r = (W * .045 + W * .085 * env) * (.8 + .4 * rng.random())
        balls.append((W * (.06 + .88 * u), base - r * (.15 + .45 * rng.random()) * (.4 + env), r))
    for i in range(34):                                      # smaller billows riding on top
        u = rng.random(); env = np.sin(np.pi * u) ** .7; r = W * (.025 + .035 * rng.random()) * (.6 + .6 * env)
        balls.append((W * (.1 + .8 * u), base - H * (.25 + .30 * rng.random()) * env - r * .3, r))
    surf = list(balls)
    for i in range(160):                                     # cauliflower: small knobs on the upper surface of the billows
        cx, cy, r = surf[rng.integers(len(surf))]; ang = -np.pi * (.08 + .84 * rng.random()); k = W * (.008 + .02 * rng.random())
        balls.append((cx + np.cos(ang) * r * .92, cy + np.sin(ang) * r * .92, k))
    balls = [(cx, max(cy, r + 2), r) for (cx, cy, r) in balls]          # nothing clipped by the top of the canvas
    for (cx, cy, r) in balls:
        x0, x1, y0, y1 = int(max(0, cx - r)), int(min(W, cx + r + 1)), int(max(0, cy - r)), int(min(H, cy + r + 1))
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); dx, dy = (xx - cx) / r, (yy - cy) / r; q = 1 - dx * dx - dy * dy; m = q > 0
        z = np.where(m, r * np.sqrt(np.clip(q, 0, 1)) + r * .2 * rng.random(), -1e9); sel = z > Z[y0:y1, x0:x1]
        Z[y0:y1, x0:x1][sel] = z[sel]; NX[y0:y1, x0:x1][sel] = dx[sel]; NY[y0:y1, x0:x1][sel] = dy[sel]; NZ[y0:y1, x0:x1][sel] = np.sqrt(np.clip(q, 0, 1))[sel]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cover = (Z > -1e8) & (yy < base + 14)
    N = fbm(H, W, rng); dist = cv2.distanceTransform(cover.astype(np.uint8), cv2.DIST_L2, 3)
    a = np.clip((dist + 14 * (N - .5) - 2) / 9, 0, 1) * (dist > 0); a = a * a * (3 - 2 * a)                 # frayed, not speckled
    L = np.array([-.45, -.75, .5]); L /= np.linalg.norm(L)
    lam = np.clip(NX * L[0] + NY * L[1] + NZ * L[2], 0, 1)
    lam = .5 * cv2.GaussianBlur(lam, (0, 0), 1.2) + .5 * cv2.GaussianBlur(lam, (0, 0), 7)   # billows melt into each other
    under = np.clip((yy - (base - H * .16)) / (H * .16), 0, 1)
    v = 56 + 120 * lam ** 1.2 - 28 * under + 40 * (cv2.GaussianBlur(N, (0, 0), 1.2) - .5)
    rgb = np.stack([v * .93, v * .97, v * 1.07], -1)
    a = a * np.clip((base + 2 - yy + 24 * (N - .5)) / 34, 0, 1) ** 1.3                   # the base dissolves into rain-haze, no ruled edge
    return np.dstack([np.clip(rgb, 0, 255), 255 * a * (1 - .15 * under)]).astype(np.uint8)

if __name__ == '__main__':
    import PIL.Image as I
    I.fromarray(cloud(17, 760, 330), 'RGBA').save(A / 'cloud_back.png', optimize=True)
    I.fromarray(cloud(29, 640, 250, n_big=13, flat=.72), 'RGBA').save(A / 'cloud_front.png', optimize=True)
    for f in ('cloud_back.png', 'cloud_front.png'): print(f, (A / f).stat().st_size // 1024, 'KB')
