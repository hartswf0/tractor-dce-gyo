#!/usr/bin/env python3
"""tools/onyx/prep.py [ID ...] — the first draft of films/onyx/<ID>/script.json, from chapters/<folder>/script.json
and the round boundaries in onyx-scion.json. A person or an agent then corrects speakers, text and voices (the
chapter parser mislabels speakers), and tools/onyx/voice.py makes the audio. Never overwrites an existing script.json."""
import sys, json, re
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
C = json.load(open(REPO / 'onyx-scion.json'))
NUM = {12:'twelve',13:'thirteen',14:'fourteen',15:'fifteen',16:'sixteen',17:'seventeen',18:'eighteen',19:'nineteen',20:'twenty',21:'twenty-one',22:'twenty-two',23:'twenty-three',24:'twenty-four',25:'twenty-five',26:'twenty-six',27:'twenty-seven',28:'twenty-eight',29:'twenty-nine',30:'thirty',31:'thirty-one',32:'thirty-two',33:'thirty-three',34:'thirty-four',35:'thirty-five',36:'thirty-six',37:'thirty-seven',38:'thirty-eight',39:'thirty-nine',40:'forty',41:'forty-one',42:'forty-two',43:'forty-three',44:'forty-four',45:'forty-five',46:'forty-six',47:'forty-seven',48:'forty-eight',49:'forty-nine',51:'fifty-one',53:'fifty-three',63:'sixty-three'}
def cap(s): return ' '.join(w.capitalize() for w in s.split())
def main(fid):
    f = next(x for x in C['films'] if x['id'] == fid); D = REPO / 'films' / 'onyx' / fid; D.mkdir(parents=True, exist_ok=True)
    if (D / 'script.json').exists(): print(fid, 'script.json exists, left alone'); return
    src = json.load(open(REPO / 'chapters' / f['folder'] / 'script.json'))
    a, b = f['fighters']; n = int(fid[2:])
    lines = [dict(i=-1, seg='TITLE', type='presenter', speaker='PRESENTER',
                  text=f"Chapter {NUM[n]}. When {cap(a)} meets {cap(b)}. {src.get('subtitle') or f['subtitle']}.")]
    segs = [dict(seg='TITLE', name='Title')]
    for r in f['rounds']:
        segs.append(dict(seg='DEC' if r['n'] == 'D' else r['n'], name=r['name']))
        if not r['lines']: continue
        for i in range(r['lines'][0], r['lines'][1] + 1):
            L = src['script'][i]; sp = 'NARRATOR' if L['type'] == 'narration' else (L.get('speaker') or 'NARRATOR')
            lines.append(dict(i=i, seg=r['n'], type=L['type'], speaker=sp, text=L['text'], action=L.get('action')))
    if f['score2'] is None: dec = f"Decision. {cap(f['p1'])}, {f['score1']}."
    elif f['winner'] == 'TIE': dec = f"Decision. A tie. {cap(f['p1'])}, {f['score1']}. {cap(f['p2'])}, {f['score2']}."
    else:
        w, l = (f['p1'], f['p2']) if f['winner'] == f['p1'] else (f['p2'], f['p1'])
        ws, ls = (f['score1'], f['score2']) if f['winner'] == f['p1'] else (f['score2'], f['score1'])
        dec = f"Decision. {cap(w)}, {ws}. {cap(l)}, {ls}."
    lines.append(dict(i=-2, seg='DEC', type='presenter', speaker='PRESENTER', text=dec, hold=9.0))
    sp = []
    for L in lines:
        if L['speaker'] not in sp: sp.append(L['speaker'])
    voices = {'PRESENTER': 'bm_daniel', 'NARRATOR': 'af_heart'}
    pool = ['am_michael', 'bf_emma', 'am_onyx', 'af_bella', 'bm_george', 'af_nicole', 'am_fenrir', 'bf_isabella']
    for s in sp:
        if s not in voices: voices[s] = pool[(len(voices) - 2) % len(pool)]
    json.dump(dict(id=fid, title=f"{a} vs {b}", subtitle=f['subtitle'], source=f"ch{n}.md", voices=voices, segments=segs, lines=lines),
              open(D / 'script.json', 'w'), ensure_ascii=False, indent=1)
    print(fid, 'drafted', len(lines), 'lines; speakers:', sp)
if __name__ == '__main__':
    for x in (sys.argv[1:] or [f['id'] for f in C['films']]): main(x)
