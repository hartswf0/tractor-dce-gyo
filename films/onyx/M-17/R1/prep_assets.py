#!/usr/bin/env python3
"""films/onyx/M-17/R1/prep_assets.py — the hand steps after cut.py, recorded so they can be re-run.

cut.py made machine.png, gear.png, tok_*.png, tale_strip.png, mech.png (+ p1_plate.jpg) and mech_arm.png from the
film's own pages. This script (1) fills interior holes left in the machine and the arm cut, (2) trims the gear to a
clean circle, (3) tears the word HUNT out of page 4's strip as a paper scrap, (4) mattes the ghost wisps of page 1 by
brightness (SCION 31: smoke edge), (5) writes the two source insets (page 8 tag column, page 4 strip) and the
background hall, and (6) appends a provenance record for every item it makes to assets/assets.json.
Run from the repository root:  python3 films/onyx/M-17/R1/prep_assets.py"""
import json, numpy as np, cv2
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance
REPO = Path(__file__).resolve().parents[4]
SEG = Path(__file__).resolve().parent; A = SEG / 'assets'
PAGES = 'media/ch17_THE-BARD-vs-THE-MECHANIC'
page = lambda n: Image.open(REPO / PAGES / f'{n}.png').convert('RGB')
led = json.load(open(A / 'assets.json')) if (A / 'assets.json').exists() else []
if isinstance(led, dict): led = led.get('items', [])
led = [r for r in led if r.get('method', '').split(' ')[0] != 'prep_assets.py']   # re-runnable: drop our own old records
def record(file, src, box, method, note): led.append(dict(file=file, source=f'{PAGES}/{src}.png', method='prep_assets.py ' + method, box=box, figure_box=box, page_size=[2881, 1621], note=note, rights='project-own page art'))

def fill_holes(name, close=0):
    im = Image.open(A / name); a = np.array(im); al = (a[..., 3] > 127).astype(np.uint8)
    if close: al = cv2.morphologyEx(al, cv2.MORPH_CLOSE, np.ones((close, close), np.uint8))
    cs, _ = cv2.findContours(al, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = np.zeros_like(al); cv2.drawContours(m, cs, -1, 1, -1)
    soft = cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0.8); a[..., 3] = np.maximum(a[..., 3], (soft * 255).astype(np.uint8) * (m > 0)).astype(np.uint8)
    Image.fromarray(a).save(A / name, optimize=True)
fill_holes('machine.png', close=5); fill_holes('mech_arm.png', close=3)

# gear → a clean disc: the gear is drawn slightly foreshortened (an ellipse, rx≈86, ry≈110 around (109,118) in gear.png);
# mask the ellipse and stretch it to a circle so it can turn as a disc
g = np.array(Image.open(A / 'gear.png')); cx, cy, rx, ry = 109.0, 118.0, 86.0, 110.0
yy, xx = np.mgrid[:g.shape[0], :g.shape[1]]; d = np.hypot((xx - cx) / rx, (yy - cy) / ry)
g[..., 3] = (np.clip((1 - d) * 60, 0, 1) * 255).astype(np.uint8) * (g[..., 3] > 40)
crop = Image.fromarray(g).crop((int(cx - rx), int(cy - ry), int(cx + rx), int(cy + ry)))
crop.resize((2 * int(ry), 2 * int(ry)), Image.LANCZOS).save(A / 'gear_disc.png', optimize=True)
record('gear_disc.png', 10, [1563, 736, 1806, 982], 'circle trim of gear.png', 'the big gear of the machine, trimmed to its rim circle; used as both discs')

# HUNT: a torn scrap of page 4's strip ("JOCASTA: MOTHER-IN-LAW HUNT")
box = [978, 768, 1074, 812]; sc = page(4).crop(box).resize((192, 88), Image.LANCZOS)
h, w = 88, 192; rng = np.random.default_rng(17); yy, xx = np.mgrid[:h, :w]
edge = lambda n, amp: np.convolve(rng.normal(0, amp, n), np.ones(5) / 5, 'same')
top, bot, lef, rig = 6 + edge(w, 4), h - 6 + edge(w, 4), 6 + edge(h, 4), w - 6 + edge(h, 4)
m = (yy > top[None, :]) & (yy < bot[None, :]) & (xx > lef[:, None]) & (xx < rig[:, None])
rgba = np.dstack([np.array(sc), (cv2.GaussianBlur(m.astype(np.float32), (3, 3), 0.7) * 255).astype(np.uint8)])
Image.fromarray(rgba).save(A / 'tok_hunt.png', optimize=True)
record('tok_hunt.png', 4, box, 'torn-rectangle crop ×2', 'the word HUNT torn from the Jocasta entry of the strip; edge torn with seed 17')

# ghost wisps of page 1: brightness-and-greyness matte (the Bard's "inspiration")
box = [385, 60, 925, 430]; gp = np.array(page(1).crop(box)).astype(np.float32)
L = gp.mean(2); sat = gp.max(2) - gp.min(2)
al = np.clip((L - 120) / 70, 0, 1) * np.clip((70 - sat) / 40, 0, 1)
yy, xx = np.mgrid[:gp.shape[0], :gp.shape[1]]; al *= 1 - np.clip((260 - xx) / 60, 0, 1) * np.clip((yy - 230) / 50, 0, 1)   # fade out over the Bard's head
al = cv2.GaussianBlur(al, (5, 5), 1.2)
Image.fromarray(np.dstack([gp.astype(np.uint8), (al * 255).astype(np.uint8)])).resize((270, 185), Image.LANCZOS).save(A / 'ghost.png', optimize=True)
record('ghost.png', 1, box, 'luminance matte', 'the ghost wisps above the Bard (inspiration); matte by brightness and low saturation, ×0.5')

# the two source insets: where the tokens are lifted from
box8 = [1440, 195, 2860, 1205]; page(8).crop(box8).resize((568, 404), Image.LANCZOS).save(A / 'inset_p8.jpg', quality=86)
record('inset_p8.jpg', 8, box8, 'crop ×0.4', "page 8 right panel, THE MECHANIC'S MATRIX: the tag column the figure and action tokens are lifted from")
box4 = [860, 560, 1240, 900]; page(4).crop(box4).resize((304, 272), Image.LANCZOS).save(A / 'inset_p4.jpg', quality=86)
record('inset_p4.jpg', 4, box4, 'crop ×0.8', 'page 4 strip, OEDIPUS / JOCASTA entries: where HUNT is torn from')

# the hall behind the stage: page 1, blurred and dark
hall = page(1).resize((1280, 720), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5)); hall = ImageEnhance.Brightness(hall).enhance(0.32)
hall.save(A / 'hall.jpg', quality=80); record('hall.jpg', 1, [0, 0, 2881, 1621], 'resize, blur 5, brightness .32', 'the cave-and-lab hall, as a dim ground')
p1 = page(1).resize((1600, 900), Image.LANCZOS); p1.save(A / 'p1.jpg', quality=88); record('p1.jpg', 1, [0, 0, 2881, 1621], 'resize 1600', 'page 1 whole, for the opening shot')

json.dump(led, open(A / 'assets.json', 'w'), indent=1)
print('ok', sum((A / f).stat().st_size for f in [p.name for p in A.iterdir()]) / 1e6, 'MB in assets/')
