"""The storyboard check sheet: each panel beside three film frames from the moment it covers.
chapter.json "board_times": {"<panel>": [t1, t2, t3]} in film seconds. Writes film/storyboard_vs_film.jpg."""
import subprocess
from PIL import Image, ImageDraw
def main(C):
    BT = C.cfg['board_times']; rows = []
    for pn, ts in BT.items():
        pi = Image.open(f'{C.board}/{pn}.png').convert('RGB'); pi = pi.resize((480, int(pi.height * 480 / pi.width))).crop((0, 0, 480, 270)); ims = [pi]
        for t in ts:
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', C.p('out', f'{C.id}_film.mp4'), '-frames:v', '1', '-vf', 'scale=480:270', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
            im = Image.frombytes('RGB', (480, 270), r.stdout); ImageDraw.Draw(im).text((6, 4), f'{t:.1f}s', fill=(255, 255, 0)); ims.append(im)
        row = Image.new('RGB', (480 * 4 + 12, 270), (30, 30, 30))
        for i, im in enumerate(ims): row.paste(im, (480 * i + (12 if i else 0), 0))
        ImageDraw.Draw(row).text((6, 4), f'panel {pn}', fill=(255, 255, 0)); rows.append(row)
    G = Image.new('RGB', (rows[0].width, 276 * len(rows)), (12, 12, 12))
    for i, r in enumerate(rows): G.paste(r, (0, 276 * i))
    G = G.resize((G.width * 3 // 4, G.height * 3 // 4)); G.save(f'{C.dir}/storyboard_vs_film.jpg', quality=82); print('storyboard_vs_film.jpg', G.size)
