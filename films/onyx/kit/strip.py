"""strip.py out.jpg <shot-id or pick name>[@index-label] ...: eight frames across each archive shot, one row each,
labelled with the time into the shot -- for choosing c0 (where a take starts) and spotting cuts inside a take."""
import json, subprocess, sys
from PIL import Image, ImageDraw
from concurrent.futures import ThreadPoolExecutor
LAB = '/home/user/cineosis-lab/lab'
def main(C, out, keys):
    shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
    def row(k):
        r = C.picks.get(k) or shots[k]; v = r['video']; st, en = r['start'] or 0, r['end'] or (r['start'] or 0) + 4; d = en - st; ims = []
        for q in range(8):
            t = d * (q + 0.5) / 8; tt = t if '/clips/' in v else st + t
            p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{tt:.2f}', '-i', v, '-frames:v', '1', '-vf', 'scale=240:180', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
            im = Image.frombytes('RGB', (240, 180), p.stdout) if len(p.stdout) == 240 * 180 * 3 else Image.new('RGB', (240, 180), 'gray')
            ImageDraw.Draw(im).text((4, 3), f'{k[:10]} {t:.1f}s', fill=(255, 255, 0)); ims.append(im)
        R = Image.new('RGB', (1920, 180)); [R.paste(im, (240 * i, 0)) for i, im in enumerate(ims)]; return R
    with ThreadPoolExecutor(6) as ex: rows = list(ex.map(row, keys))
    G = Image.new('RGB', (1920, 180 * len(rows))); [G.paste(r, (0, 180 * i)) for i, r in enumerate(rows)]; G.save(out, quality=82); print(out)
