"""A blind critic's packet in <work>/crit<k>/: the film, the storyboard (all panels), frames every 2 s as contact
sheets (film_0.jpg ...), and script.txt (the cue sheet: time, speaker, words). Hand the folder and
kit/CRITIC_BRIEF.md to a fresh agent that has not seen the making of the film."""
import os, subprocess, shutil, json
from PIL import Image, ImageDraw
def main(C, k):
    d = C.p(f'crit{k}'); os.makedirs(d, exist_ok=True); film = C.p('out', f'{C.id}_web.mp4'); shutil.copy(film, f'{d}/film.mp4'); E = C.edit()
    P = sorted([f for f in os.listdir(C.board) if f.endswith('.png')], key=lambda f: int(f.split('.')[0])); ims = []
    for f in P:
        im = Image.open(f'{C.board}/{f}').convert('RGB'); im = im.resize((640, int(im.height * 640 / im.width))); ImageDraw.Draw(im).text((8, 6), f'panel {f[:-4]}', fill=(255, 255, 0)); ims.append(im)
    h = max(i.height for i in ims); G = Image.new('RGB', (1280, h * ((len(ims) + 1) // 2)))
    for i, im in enumerate(ims): G.paste(im, ((i % 2) * 640, (i // 2) * h))
    G.save(f'{d}/storyboard.jpg', quality=85)
    dur = E['frames'] / 24; ts = [t + 0.5 for t in range(0, int(dur), 2)]; per = 30
    for s in range(0, len(ts), per):
        fr = []
        for t in ts[s:s + per]:
            r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', film, '-frames:v', '1', '-vf', 'scale=320:180', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
            im = Image.frombytes('RGB', (320, 180), r.stdout); ImageDraw.Draw(im).text((4, 3), f'{t:.1f}s', fill=(255, 255, 0)); fr.append(im)
        G = Image.new('RGB', (320 * 6, 180 * ((len(fr) + 5) // 6)))
        for i, im in enumerate(fr): G.paste(im, ((i % 6) * 320, (i // 6) * 180))
        G.save(f'{d}/film_{s // per}.jpg', quality=85)
    with open(f'{d}/script.txt', 'w') as f:
        for c in sorted(E['subs'] + E.get('subs_extra', []), key=lambda c: c['a']): f.write(f"{c['a']:7.2f}-{c['b']:7.2f}  {c['who']}: {c['text']}\n")
    print(d)
