#!/usr/bin/env python3
"""Builds assets/ for M-36 R3 from the film's own figure pages: one JPEG per frame of the staged roll
(a crop of a page, resized), the opening board page, and assets/roll.json, the capture manifest the scene reads.
Run from the repository root: python3 films/onyx/M-36/R3/build_assets.py"""
import json
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parents[4]; SEG = Path(__file__).resolve().parent; A = SEG / 'assets'; A.mkdir(exist_ok=True)
PAGES = ROOT / 'media/ch36_THE-HUNTER-vs-THE-FUNCTIONARY'
# The staged roll. Event times are assigned by this film (the pages are drawings, not timestamped photographs).
# crop = [x0, y0, x1, y1] in full-page pixels (2881x1621). tags: participants and motifs.
ROLL = [
  ('F01', '06:10:20', 5,  [30, 30, 2850, 1590],    ['forest'],                    'forest before anyone moves'),
  ('F02', '06:13:05', 4,  [700, 150, 2600, 1219],  ['hunter', 'spear', 'fire'],   'the Hunter sharpens the spear'),
  ('F03', '06:16:40', 11, [900, 300, 2600, 1256],  ['camera'],                    'a camera waits on a crate'),
  ('F04', '06:18:30', 5,  [1450, 40, 2840, 822],   ['forest'],                    'mist, nothing moves'),
  ('F05', '06:21:15', 6,  [280, 30, 2680, 1380],   ['hunter', 'spear', 'camera'], 'the spearhead reflects the Hunter and a lens'),
  ('F06', '06:24:50', 3,  [900, 40, 2650, 1024],   ['hunter'],                    'the Hunter listens'),
  ('F07', '06:26:40', 13, [0, 300, 1080, 907],     ['deer'],                      'the deer stands'),
  ('F08', '06:27:01', 2,  [700, 240, 2584, 1300],  ['hunter', 'spear'],           'the spear is thrown'),
  ('F09', '06:27:03', 2,  [1500, 300, 2700, 975],  ['spear'],                     'the spear in flight'),
  ('F10', '06:27:07', 13, [1220, 620, 2180, 1160], ['deer'],                      'the deer runs (the picture)'),
  ('F11', '06:27:34', 5,  [1200, 700, 2200, 1262], ['deer', 'forest'],            'rustle: the deer is gone'),
  ('F12', '06:29:40', 13, [1000, 60, 1640, 420],   ['hunter', 'spear'],           'the Hunter, empty-handed, watches'),
]
def secs(s): h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x)
caps = []
for fid, ts, page, box, tags, note in ROLL:
    im = Image.open(PAGES / f'{page}.png').convert('RGB').crop(box).resize((800, 450), Image.LANCZOS)
    im.save(A / f'{fid}.jpg', quality=86)
    caps.append({'id': fid, 'event_time': ts, 't': secs(ts), 'page': page, 'crop': box, 'tags': tags, 'note': note,
                 'file': f'assets/{fid}.jpg', 'transform': 'crop, resize to 800x450 (aspect of the crop box is ~16:9)'})
p13 = Image.open(PAGES / '13.png').convert('RGB').resize((1920, 1080), Image.LANCZOS)
import numpy as np   # darken the bottom of the page (its caption box) so it does not sit under the house subtitles
arr = np.asarray(p13).astype(np.float32); ramp = np.clip((np.arange(1080) - 780) / 120, 0, 1) * .92
arr *= (1 - ramp)[:, None, None]; Image.fromarray(arr.astype(np.uint8)).save(A / 'p13.jpg', quality=86)
roll = {
  'event': 'the Functionary photographs the hunt in the forest (staged; drawn pages of this film)',
  'recorder': 'THE FUNCTIONARY',
  'time_base': 'staged event clock, hh:mm:ss, assigned by this film; not source metadata',
  'window': ['06:10:00', '06:30:00'],
  'capture_log': {'complete': False, 'basis': 'no capture log exists; the 12 frames are the supplied sample (pages of the film), '
                  'so capture frequency cannot be derived and intervals without a frame are UNKNOWN, not silent'},
  'supplied': caps,
  'selection': {'at_click': 'F10', 'final': 'F05'},
  'filters': {'deer': [c['id'] for c in caps if 'deer' in c['tags']]},
  'board': {'file': 'assets/p13.jpg', 'page': 13, 'transform': 'whole page resized to 1920x1080; rows below y=780 (of 1080) darkened up to 92% so the page caption box stays out from under the subtitles', 'role': 'opening board page; not a frame on the roll'},
}
(A / 'roll.json').write_text(json.dumps(roll, indent=1))
print('roll', len(caps), 'frames')
