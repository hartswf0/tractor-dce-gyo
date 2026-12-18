"""Contact sheets from found.json; fetches a mid-shot frame for any candidate without a thumbnail."""
import json, os, sys, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
LAB = '/home/user/cineosis-lab/lab'; F = json.load(open('found.json')); names = sys.argv[1:] or list(F)
def src(r):
    for p in ([f"{LAB}/{r['thumb']}"] if r['thumb'] else []) + [f"/home/user/tractor-dce-gyo/films/onyx/plates/frames/{r['id']}.jpg", f"thumbs/{r['id']}.jpg"]:
        if os.path.exists(p): return p
def fetch(r):
    if src(r): return
    st = r['start'] or 0; en = r['end'] or st + 2; t = (en - st) / 2 if '/clips/' in (r['video'] or '') else st + (en - st) / 2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(round(t, 2)), '-i', r['video'], '-frames:v', '1', '-vf', 'scale=320:240', f"thumbs/{r['id']}.jpg"])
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
    G.save(f"sheets/_{'_'.join(names[g:g+4])[:60]}.jpg", quality=85); print(f"sheets/_{'_'.join(names[g:g+4])[:60]}.jpg")
