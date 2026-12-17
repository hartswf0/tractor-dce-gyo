#!/usr/bin/env python3
"""castsheet.py — who in the archive could play each storyboard character.

  python3 tools/onyx/castsheet.py M-34 M-49 ...  ->  films/onyx/plates/cast/cast.json
                                                     films/onyx/plates/cast/crops/<person>.jpg
                                                     films/onyx/plates/cast/sheet-<film>.jpg

For each film: up to 4 winning-side figures from different storyboard pages (all figures if the film
has no winner-tagged ones). Each figure is compared, centred CLIP against centred CLIP, with every person
YOLOS cut out of the archive (archcast.py). Candidates skip junk shots, tiny people and flat crops, and
take one person per source film so the row shows range, not eight frames of one reel.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from seek import encode
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
LAB = '/home/user/cineosis-lab/lab'; INV = f'{ROOT}/films/onyx/inventory'; CAST = f'{ROOT}/films/onyx/plates/cast'
FRC = '/home/user/.onyx-kit/cache/arch_frames'
os.makedirs(f'{CAST}/crops', exist_ok=True)

E = np.load(f'{LAB}/cache/emb.npy'); ids = json.load(open(f'{LAB}/cache/emb_ids.json'))
shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
J = encode(['a completely black frame', 'a blank white screen', 'a title card with white text on black', 'film leader countdown numbers', 'credits text on screen'])
junk = (E @ J.T).max(1); det = json.load(open(f'{ROOT}/films/onyx/plates/arch_detail.json'))
BAD = {ids[n] for n in np.where((junk > np.percentile(junk, 95)) | np.array([det.get(i, 99) < 14 for i in ids]))[0]}

people = json.load(open(f'{CAST}/people.json'))['people']
P = np.load('/home/user/.onyx-kit/cache/people_f32.npy'); Pc = P - P.mean(0); Pc /= np.linalg.norm(Pc, axis=1, keepdims=True)
ok = np.array([p['shot'] not in BAD and p['area'] >= 0.04 for p in people])
items = json.load(open(f'{INV}/items.json')); X = np.load(f'{INV}/emb.npy'); Xc = X - X.mean(0); Xc /= np.linalg.norm(Xc, axis=1, keepdims=True)
side = {t['i']: t.get('side') for t in json.load(open(f'{ROOT}/films/onyx/plates/match.json'))['items_tagged']}

def crop(pi):
    dst = f'{CAST}/crops/{pi}.jpg'
    if os.path.exists(dst): return Image.open(dst)
    p = people[pi]; im = Image.open(f'{FRC}/{p["shot"]}.jpg').convert('RGB'); W, H = im.size
    x0, y0, x1, y1 = p['box']; pw, ph = (x1 - x0) * W, (y1 - y0) * H
    c = im.crop((max(0, x0 * W - pw * .1), max(0, y0 * H - ph * .05), min(W, x1 * W + pw * .1), min(H, y1 * H + ph * .05)))
    c.thumbnail((240, 240)); c.save(dst, quality=84); return c

def flat(c):
    g = np.asarray(c.convert('L'), np.float32); return g.std() < 22

out = json.load(open(f'{CAST}/cast.json')) if os.path.exists(f'{CAST}/cast.json') else {}
for film in sys.argv[1:]:
    figs = [it for it in items if it['film'] == film and it['kind'] == 'figure']
    for it in figs:
        it['detail'] = float(np.asarray(Image.open(f"{INV}/crops/{it['i']:05d}.jpg").convert('L'), np.float32).std())
    figs = [it for it in figs if it['detail'] > 28]
    W = [it for it in figs if side.get(it['i']) == 'W'] or figs
    W.sort(key=lambda it: -it['score'])
    chosen, pages = [], set()
    for it in W:
        if it['page'] in pages: continue
        chosen.append(it); pages.add(it['page'])
        if len(chosen) == 4: break
    rows = []
    for it in chosen:
        s = Pc @ Xc[it['i']]; s[~ok] = -9
        picks, seen = [], set()
        for pi in np.argsort(-s)[:600]:
            src = shots[people[pi]['shot']]['title'].split(' · ')[0][:20].lower()
            if src in seen: continue
            c = crop(int(pi))
            if flat(c): continue
            seen.add(src); picks.append({'person': int(pi), 'shot': people[pi]['shot'], 'source': shots[people[pi]['shot']]['title'].split(' · ')[0],
                                         'year': shots[people[pi]['shot']].get('year'), 'score': round(float(s[pi]), 3)})
            if len(picks) == 7: break
        rows.append({'figure': it['i'], 'page': it['page'], 'label': it['label'], 'side': side.get(it['i']), 'cast': picks})
    out[film] = rows
    # review sheet: figure, then its cast
    CW, CH = 170, 220
    sh = Image.new('RGB', (CW * 8, CH * len(rows)), (15, 15, 15)); d = ImageDraw.Draw(sh)
    for y, r in enumerate(rows):
        f = Image.open(f"{INV}/crops/{r['figure']:05d}.jpg").convert('RGB'); f.thumbnail((CW - 6, CH - 20)); sh.paste(f, (0, y * CH))
        d.text((4, y * CH + CH - 16), f"{film} p{r['page']} {r['side']}", fill=(255, 220, 0))
        for x, c in enumerate(r['cast']):
            t = crop(c['person']).copy(); t.thumbnail((CW - 6, CH - 20)); sh.paste(t, ((x + 1) * CW, y * CH))
            d.text(((x + 1) * CW + 2, y * CH + CH - 16), c['source'][:24], fill=(200, 200, 200))
    sh.save(f'{CAST}/sheet-{film}.jpg', quality=80)
    print(film, len(rows), 'figures')
json.dump(out, open(f'{CAST}/cast.json', 'w'), indent=1)
