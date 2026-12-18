"""review.py out.jpg name [name ...]: three frames (15%, 55%, 95%) of each rendered shot, one row per shot."""
import subprocess
from PIL import Image, ImageDraw
def main(C, out, names):
    E = C.edit(); rows = []
    for nm in names:
        sh = [s for s in E['shots'] if s['n'] == nm][0]; p = C.p('shots', f"{sh['i']:02d}_{nm}.mp4"); n = sh['f1'] - sh['f0']; ims = []
        for q in (0.15, 0.55, 0.95):
            k = min(n - 1, int(q * n)); r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'select=eq(n\\,{k}),scale=480:270', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
            im = Image.frombytes('RGB', (480, 270), r.stdout); ImageDraw.Draw(im).text((6, 4), f"{nm} {k}/{n} @{(sh['f0'] + k) / 24:.1f}s", fill=(255, 255, 0)); ims.append(im)
        row = Image.new('RGB', (1440, 270)); [row.paste(im, (480 * i, 0)) for i, im in enumerate(ims)]; rows.append(row)
    G = Image.new('RGB', (1440, 270 * len(rows))); [G.paste(r, (0, 270 * i)) for i, r in enumerate(rows)]; G.save(out, quality=85); print(out)
