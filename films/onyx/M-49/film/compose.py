"""M-49 compose: the 60 rendered shots in edit order, subtitles burned from edit.json (the beat B insert keeps its own),
one picture track out/film_v.mp4 (4167 frames, 24 fps). Speaker styles match beat B: narrator Merriweather italic white,
the Planner Inter bold cool, the Pilot Inter bold warm, the presenter Inter bold white."""
import json, glob, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1280, 720, 24
E = json.load(open('edit.json'))
F_IT = ImageFont.truetype('fonts/merriweather-latin-400-italic.ttf', 30)
F_B = ImageFont.truetype('fonts/inter-latin-700-normal.ttf', 32)
STY = {'NARRATOR': (F_IT, (248, 244, 236)), 'PRESENTER': (F_B, (248, 244, 236)),
       'THE PLANNER': (F_B, (120, 196, 232)), 'THE PILOT': (F_B, (242, 164, 112))}
ins = [s for s in E['shots'] if s['kind'] == 'insert'][0]; I0, I1 = ins['f0'] / FPS, ins['f1'] / FPS
SUBS = [c for c in E['subs'] if not (I0 - 0.05 <= c['a'] < I1)] + [dict(a=I0 + 0.50, b=I0 + 1.84, who='NARRATOR', text='The Planner watches nervously')]
SUBS.sort(key=lambda c: c['a'])
MAXW = 1060
F_TAG = ImageFont.truetype('fonts/inter-latin-700-normal.ttf', 17)
def shot_t(n):
    sh = [x for x in E['shots'] if x['n'] == n][0]; return sh['f0'] / FPS, sh['f1'] / FPS
PL, PI = STY['THE PLANNER'][1], STY['THE PILOT'][1]
TAGS = [(*shot_t('table'), 'THE PLANNER', PL, 48), (*shot_t('table'), 'THE PILOT', PI, 688), (*shot_t('glasses'), 'THE PLANNER', PL, 48),
        (*shot_t('cap'), 'THE PILOT', PI, 48), (*shot_t('face'), 'THE PLANNER', PL, 48), (*shot_t('face'), 'THE PILOT', PI, 688)]
def tags(img, t):
    d = ImageDraw.Draw(img, 'RGBA')
    for a, b, txt, col, x in TAGS:
        if a <= t < b:
            al = min(1, (t - a) / 0.3, (b - t) / 0.2); s = ' '.join(txt); tw = d.textlength(s, font=F_TAG)
            d.rectangle([x, 40, x + tw + 24, 72], fill=(8, 10, 12, int(150 * al)), outline=col + (int(220 * al),), width=2)
            d.text((x + 12, 46), s, font=F_TAG, fill=col + (int(255 * al),))

def wrap(d, t, f):
    if d.textlength(t, font=f) <= MAXW: return [t]
    w = t.split(); best = None
    for k in range(1, len(w)):
        a, b = ' '.join(w[:k]), ' '.join(w[k:]); m = max(d.textlength(a, font=f), d.textlength(b, font=f))
        if best is None or m < best[0]: best = (m, [a, b])
    return best[1]

def draw(img, t):
    for c in SUBS:
        if c['a'] <= t < c['b']:
            d = ImageDraw.Draw(img, 'RGBA'); f, col = STY[c['who']]; lines = wrap(d, c['text'], f)
            for li, line in enumerate(lines):
                tw = d.textlength(line, font=f); x, y = (W - tw) / 2, H - 78 - 40 * (len(lines) - 1 - li)
                for dx, dy in ((0, 2), (1, 1), (-1, 1), (0, 0), (2, 2)): d.text((x + dx, y + dy + 1), line, font=f, fill=(0, 0, 0, 185))
                d.text((x, y), line, font=f, fill=col + (255,))
            return

def main():
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', 'out/film_v.mp4'], stdin=subprocess.PIPE)
    log = []
    for sh in E['shots']:
        p = glob.glob(f"shots/{sh['i']:02d}_{sh['n']}.mp4")[0]; n = sh['f1'] - sh['f0']
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-'], capture_output=True).stdout
        fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); got = len(fr); log.append((sh['n'], n, got))
        for j in range(n):
            img = Image.fromarray(fr[min(j, got - 1)]); tags(img, (sh['f0'] + j) / FPS); draw(img, (sh['f0'] + j) / FPS); enc.stdin.write(img.tobytes())
    enc.stdin.close(); enc.wait()
    bad = [x for x in log if x[1] != x[2]]
    print('shots', len(log), 'frames', sum(x[1] for x in log), 'mismatched', bad)

if __name__ == '__main__': main()
