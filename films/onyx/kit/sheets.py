"""Contact sheets for found.json queries: <work>/sheets/_<names>.jpg, four queries per sheet, index + title + year on
each frame. A candidate with no stored thumbnail gets a mid-shot frame fetched from its video."""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
from cfg import REPO
LAB = '/home/user/cineosis-lab/lab'
def main(C, names=None):
    F = json.load(open(C.p('found.json'))); names = names or list(F)
    def src(r):
        for p in ([f"{LAB}/{r['thumb']}"] if r['thumb'] else []) + [f"{REPO}/films/onyx/plates/frames/{r['id']}.jpg", C.p('thumbs', f"{r['id']}.jpg")]:
            if os.path.exists(p): return p
    def fetch(r):
        if src(r): return
        st = r['start'] or 0; en = r['end'] or st + 2; t = (en - st) / 2 if '/clips/' in (r['video'] or '') else st + (en - st) / 2
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(round(t, 2)), '-i', r['video'], '-frames:v', '1', '-vf', 'scale=320:240', C.p('thumbs', f"{r['id']}.jpg")])
    with ThreadPoolExecutor(8) as ex: list(ex.map(fetch, [r for n in names for r in F[n]]))
    for g in range(0, len(names), 4):
        blocks = []
        for n in names[g:g + 4]:
            ims = []
            for k, r in enumerate(F[n]):
                p = src(r); im = Image.open(p).convert('RGB').resize((320, 240)) if p else Image.new('RGB', (320, 240), 'gray')
                d = ImageDraw.Draw(im); d.rectangle([0, 0, 320, 16], fill='black'); d.text((2, 2), f"{k} {r['title'][:36]} {r.get('year') or ''}", fill='white'); ims.append(im)
            W = 6; sh = Image.new('RGB', (320 * W, 240 * ((len(ims) + W - 1) // W) + 22), (60, 0, 0)); ImageDraw.Draw(sh).text((4, 4), n.upper(), fill=(255, 255, 0))
            for i, im in enumerate(ims): sh.paste(im, ((i % W) * 320, 22 + (i // W) * 240))
            blocks.append(sh.resize((sh.width // 2, sh.height // 2)))
        G = Image.new('RGB', (max(b.width for b in blocks), sum(b.height for b in blocks))); y = 0
        for b in blocks: G.paste(b, (0, y)); y += b.height
        p = C.p('sheets', f"_{'_'.join(names[g:g + 4])[:60]}.jpg"); G.save(p, quality=85); print(p)
