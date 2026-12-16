#!/usr/bin/env python3
"""tools/onyx/forage.py — find and fetch archive footage for a round.

  forage.py find  [--sign "Mark"] [--q "apples counting hands"] [--n 12] [--bw] [--min 2.5]
      Searches the Cineosis Lab shot table (../cineosis-lab/lab/lab-data.json: about 15,000 shots, 410 of them read as one
      of the 45 signs) and the Moving Image Archive doodle index (../secondhand-motion/dataset/clips.csv: 16,000 clips by
      subject). Sign readings come first. Prints id, seconds, year, title, what is in it, and the reading's note.
  forage.py fetch ID --out SEGDIR/assets/NAME [--fps 12] [--w 960] [--from s] [--to s]
      Gets the clip (the lab's local copy if there is one, else the archive's file) and writes NAME/0001.jpg … and
      NAME/frames.json (count, fps, size, source id, title, year, page, interval, reported rights) for api.clip('assets/NAME').
      Also writes NAME/sheet.jpg — look at it before you use the clip: search ranks by a model, not by a person.
Feature films in the lab (WarGames) are marked reference_only: study them, do not put their frames in a round."""
import sys, os, json, csv, argparse, subprocess, re, urllib.request
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]; LAB = REPO.parent / 'cineosis-lab' / 'lab'; MIA = REPO.parent / 'secondhand-motion' / 'dataset' / 'clips.csv'
def lab(): return json.load(open(LAB / 'lab-data.json'))
def words(q): return [w[:-1] if w.endswith('s') and len(w) > 4 else w for w in re.findall(r'[a-z0-9]+', (q or '').lower()) if len(w) > 2]
def find(a):
    d = lab(); signs = {s['n']: s for s in d['signs']}; want = None
    if a.sign:
        want = next((s['n'] for s in d['signs'] if a.sign.lower() in (s['name'].lower(), s['symbol'].lower(), s['n'])), None) or next((s['n'] for s in d['signs'] if a.sign.lower() in s['name'].lower()), None)
        if not want: sys.exit('no such sign: ' + a.sign + '. Signs: ' + ', '.join(s['name'] for s in d['signs']))
        s = signs[want]; print(f"SIGN {s['n']} {s['name']} ({s['image']}): {s['gloss']}\n  tells it apart: {s.get('difference', '')[:300]}\n")
    ws = words(a.q); rows = []
    for s in d['shots']:
        dur = (s.get('end') or 0) - (s.get('start') or 0); rd = [r for r in s.get('signs') or [] if r.get('n') == want] if want else []
        text = ' '.join([s.get('title') or ''] + [x['label'] for x in s.get('subjects') or []] + [r.get('note') or '' for r in s.get('signs') or []] + [s.get('scale') or '']).lower()
        hit = sum(w in text for w in ws); score = (10 + rd[0].get('conf', 50) / 100 if rd else 0) + hit * 2
        if score <= 0 or dur < a.min or (a.bw and not s.get('bw')): continue
        ref = 'movingimagearchive' not in str(s.get('page')); rows.append((score, s['id'], dur, s.get('year'), s.get('title'), ', '.join(x['label'] for x in (s.get('subjects') or [])[:3]), (rd[0]['note'] if rd else ''), ref))
    rows.sort(key=lambda r: (r[7], -r[0])); print(f'CINEOSIS LAB — {len(rows)} shots match; top {a.n}:')
    for r in rows[:a.n]: print(f"  {r[1]}  {r[2]:.1f}s  {r[3]}  {r[4][:60]}  [{r[5]}]" + ('  REFERENCE ONLY (feature film)' if r[7] else '') + (f"\n      reads as the sign: {r[6]}" if r[6] else ''))
    if ws and MIA.exists():
        out = []
        for r in csv.DictReader(open(MIA)):
            t = (r['category'] + ' ' + r['source_title']).lower(); hit = sum(w in t for w in ws) + 3 * sum(r['category'].lower() == w for w in ws)
            if hit and float(r['duration_seconds'] or 0) >= a.min and not (a.bw and r['color_mode'] != 'bw'): out.append((hit * 2 + float(r['score']), r))
        out.sort(key=lambda x: -x[0]); print(f'\nMOVING IMAGE ARCHIVE (doodle index) — {len(out)} clips match; top {a.n}:')
        for _, r in out[:a.n]: print(f"  {r['clip_id']}  {float(r['duration_seconds']):.1f}s  {r['source_year']}  {r['source_title'][:60]}  [{r['category']}, {r['color_mode']}]")
def fetch(a):
    d = lab(); s = next((x for x in d['shots'] if x['id'] == a.id), None); src = None; meta = dict(id=a.id)
    if s:
        if 'movingimagearchive' not in str(s.get('page')): sys.exit('that shot is from a feature film in the lab: reference only, not fetched.')
        meta.update(title=s.get('title'), year=s.get('year'), page=s.get('page'), interval=[s.get('start'), s.get('end')], found_in='cineosis-lab/lab/lab-data.json', signs=[r.get('n') for r in s.get('signs') or []])
        src = str(LAB / s['clip']) if s.get('clip') and (LAB / s['clip']).exists() else s.get('video')
    else:
        r = next((r for r in csv.DictReader(open(MIA)) if r['clip_id'] == a.id), None)
        if not r: sys.exit('no shot or clip with id ' + a.id)
        meta.update(title=r['source_title'], year=r['source_year'], page=r['page_url'], interval=[float(r['start_seconds']), float(r['end_seconds'])], found_in='secondhand-motion/dataset/clips.csv', category=r['category']); src = r['video_url']
    meta['rights'] = 'Moving Image Archive record; reported as public-domain collection footage, not independently checked'
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    for f in out.glob('*.jpg'): f.unlink()
    if src.startswith('http'):
        tmp = out / '_src.mp4'; subprocess.run(['curl', '-sS', '-L', '--fail', '--max-time', '180', '-o', str(tmp), src], check=True); src = str(tmp)
    cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + (['-ss', str(a.a)] if a.a else []) + (['-to', str(a.b)] if a.b else []) + ['-i', src, '-vf', f'fps={a.fps},scale={a.w}:-2', '-q:v', '4', str(out / '%04d.jpg')]
    subprocess.run(cmd, check=True); n = len(list(out.glob('[0-9]*.jpg')))
    if (out / '_src.mp4').exists(): (out / '_src.mp4').unlink()
    if not n: sys.exit('no frames came out of ' + src)
    from PIL import Image; im = Image.open(out / '0001.jpg'); meta.update(count=n, fps=a.fps, size=list(im.size), cut=[a.a, a.b]); json.dump(meta, open(out / 'frames.json', 'w'), indent=1)
    k = min(n, 12); ims = [Image.open(out / f'{1 + i * (n - 1) // max(1, k - 1):04d}.jpg').resize((320, int(320 * im.size[1] / im.size[0]))) for i in range(k)]
    sh = Image.new('RGB', (320 * 6, ims[0].size[1] * ((k + 5) // 6)));  [sh.paste(x, (320 * (i % 6), ims[0].size[1] * (i // 6))) for i, x in enumerate(ims)]; sh.save(out / 'sheet.jpg', quality=80)
    print(json.dumps(meta)); print('look at', out / 'sheet.jpg')
ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
f = sub.add_parser('find'); f.add_argument('--sign'); f.add_argument('--q'); f.add_argument('--n', type=int, default=12); f.add_argument('--bw', action='store_true'); f.add_argument('--min', type=float, default=2.5)
g = sub.add_parser('fetch'); g.add_argument('id'); g.add_argument('--out', required=True); g.add_argument('--fps', type=int, default=12); g.add_argument('--w', type=int, default=960); g.add_argument('--from', dest='a', type=float); g.add_argument('--to', dest='b', type=float)
a = ap.parse_args(); (find if a.cmd == 'find' else fetch)(a)
