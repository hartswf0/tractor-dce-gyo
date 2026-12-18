"""Join the rendered shots in edit order into <work>/out/film_v.mp4 and burn in subtitles and name tags.
Subtitle styles come from chapter.json speakers: font 'serif-italic' (narration) or 'sans-bold' (speakers), rgb.
A shot with own_subs=true (an inserted beat that carries its own) suppresses the edit's subtitles over it.
Name tags: a shot's "tags": [[speaker, "left"|"right"], ...] boxes the speaker's name at the top while it is on screen."""
import json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
from cfg import FPS, W, H, KIT
MAXW = 1060
def main(C):
    E = C.edit(); FT = {'serif-italic': ImageFont.truetype(f'{KIT}/fonts/merriweather-latin-400-italic.ttf', 30), 'sans-bold': ImageFont.truetype(f'{KIT}/fonts/inter-latin-700-normal.ttf', 32)}
    STY = {k: (FT[v.get('font', 'sans-bold')], tuple(v['rgb'])) for k, v in C.speakers.items()}
    F_TAG = ImageFont.truetype(f'{KIT}/fonts/inter-latin-700-normal.ttf', 17)
    own = [(s['f0'] / FPS, s['f1'] / FPS) for s in E['shots'] if s.get('own_subs')]
    SUBS = [c for c in E['subs'] if not any(a <= (c['a'] + c['b']) / 2 < b for a, b in own)]   # a line that starts in a beat's tail still shows + E.get('subs_extra', []); SUBS.sort(key=lambda c: c['a'])
    TAGS = [(s['f0'] / FPS, s['f1'] / FPS, who, side) for s in E['shots'] for who, side in s.get('tags', [])]
    def wrap(d, t, f):
        if d.textlength(t, font=f) <= MAXW: return [t]
        w = t.split(); best = None
        for k in range(1, len(w)):
            a, b = ' '.join(w[:k]), ' '.join(w[k:]); m = max(d.textlength(a, font=f), d.textlength(b, font=f))
            if best is None or m < best[0]: best = (m, [a, b])
        return best[1]
    def draw(img, t):
        d = ImageDraw.Draw(img, 'RGBA')
        for a, b, who, side in TAGS:
            if a <= t < b:
                col = STY[who][1]; al = min(1, (t - a) / 0.3, (b - t) / 0.2); s = ' '.join(who); tw = d.textlength(s, font=F_TAG); x = 48 if side == 'left' else W - 48 - tw - 24
                d.rectangle([x, 40, x + tw + 24, 72], fill=(8, 10, 12, int(150 * al)), outline=col + (int(220 * al),), width=2); d.text((x + 12, 46), s, font=F_TAG, fill=col + (int(255 * al),))
        for c in SUBS:
            if c['a'] <= t < c['b']:
                f, col = STY[c['who']]; lines = wrap(d, c['text'], f)
                for li, line in enumerate(lines):
                    tw = d.textlength(line, font=f); x, y = (W - tw) / 2, H - 78 - 40 * (len(lines) - 1 - li)
                    for dx, dy in ((0, 2), (1, 1), (-1, 1), (0, 0), (2, 2)): d.text((x + dx, y + dy + 1), line, font=f, fill=(0, 0, 0, 185))
                    d.text((x, y), line, font=f, fill=col + (255,))
                break
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', C.p('out', 'film_v.mp4')], stdin=subprocess.PIPE)
    bad = []
    for sh in E['shots']:
        n = sh['f1'] - sh['f0']; raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', C.p('shots', f"{sh['i']:02d}_{sh['n']}.mp4"), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
        if len(fr) != n: bad.append((sh['n'], n, len(fr)))
        for j in range(n):
            img = Image.fromarray(fr[min(j, len(fr) - 1)]); draw(img, (sh['f0'] + j) / FPS); enc.stdin.write(img.tobytes())
    enc.stdin.close(); enc.wait(); print('composed', len(E['shots']), 'shots,', E['frames'], 'frames; frame-count mismatches:', bad)
