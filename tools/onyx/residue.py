#!/usr/bin/env python3
"""residue.py — index the code-made media across the studio repos, in the same CLIP space as the archive.

  python3 tools/onyx/residue.py scan      ->  films/onyx/residue/projects.json, items.json  (no media work)
  python3 tools/onyx/residue.py frames    ->  samples video frames and image thumbs into ~/.onyx-kit/cache/residue
  python3 tools/onyx/residue.py embed     ->  films/onyx/residue/emb.npy (CLIP ViT-B/32 laion2b, row = item)
  python3 tools/onyx/residue.py all

"Residue" is what earlier coding practice left behind: rigged characters, keyed actions, styles, worlds and
SCION proofs, as renders, stills and films. Each item keeps the project it came from and that project's own
words (catalog line, method note, brief, README, page title), so a match says how the thing was made.

Sampling keeps the index honest about variety rather than volume: at most 10 images and 6 videos per folder
(evenly spaced), and 3-24 frames per video (one per ~8 s; catalogued films up to 60).
"""
import json, os, re, sys, hashlib, subprocess, html
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = f'{ROOT}/films/onyx/residue'; os.makedirs(OUT, exist_ok=True)
CACHE = os.environ.get('ONYX_KIT', '/home/user/.onyx-kit') + '/cache/residue'; os.makedirs(CACHE, exist_ok=True)
REPOS = {'bolas': '/home/user/bolas', 'secondhand-motion': '/home/user/secondhand-motion',
         'cineosis-lab': '/home/user/cineosis-lab', 'tractor-dce-gyo': ROOT}
SKIP_NAMES = {'.git', 'node_modules', '__pycache__', '.github', 'favicon', 'icons', 'frames', 'depth', 'masks', 'thumbs'}   # source frames and depth maps are camera media, not residue
CUT = {'cutouts', 'cels', 'cast', 'cameo', 'characters', 'figures', 'sprites', 'heads', 'puppets'}   # ready-made characters: keep many
SKIP_PATHS = ['cineosis-lab/lab/thumbs', 'cineosis-lab/lab/clips', 'cineosis-lab/lab/strips', 'cineosis-lab/lab/frames',
              'cineosis-lab/lab/seg', 'cineosis-lab/lab/cache', 'cineosis-lab/WAR GAMES', 'cineosis-lab/lab/atlas',
              'tractor-dce-gyo/films/onyx/plates', 'tractor-dce-gyo/films/onyx/inventory', 'tractor-dce-gyo/films/onyx/residue',
              'tractor-dce-gyo/media/ch', 'tractor-dce-gyo/ldraw/parts', 'bolas/media/thumbs', 'bolas/media/posters']
IMG = ('.png', '.jpg', '.jpeg', '.webp'); VID = ('.mp4', '.webm', '.mov')
MARK = ('index.html', 'README.md', 'method.md', 'BRIEF.md', 'item.json', 'plan.json', 'design.json', 'NOTES.md')

def skip(rel):
    return any(rel.startswith(p) for p in SKIP_PATHS)

def clean(t, n=700):
    t = re.sub(r'<[^>]+>', ' ', t); t = re.sub(r'[#*_`>\[\]()|]+', ' ', t); t = html.unescape(t)
    return re.sub(r'\s+', ' ', t).strip()[:n]

def project_text(d):
    parts = []
    for m in ('method.md', 'BRIEF.md', 'README.md', 'NOTES.md'):
        p = f'{d}/{m}'
        if os.path.exists(p):
            try: parts.append(clean(open(p, errors='ignore').read(6000), 600)); break
            except Exception: pass
    p = f'{d}/index.html'
    if os.path.exists(p):
        try:
            s = open(p, errors='ignore').read(20000)
            t = re.search(r'<title>(.*?)</title>', s, re.S); dsc = re.search(r'<meta name="(?:description|claude:search)" content="([^"]*)"', s)
            parts.insert(0, clean((t.group(1) if t else '') + '. ' + (dsc.group(1) if dsc else ''), 300))
        except Exception: pass
    for j in ('item.json', 'plan.json', 'design.json'):
        p = f'{d}/{j}'
        if os.path.exists(p):
            try:
                o = json.load(open(p))
                if isinstance(o, dict):
                    parts.append(clean(' '.join(f'{k}: {v}' for k, v in o.items() if isinstance(v, (str, int, float)) and len(str(v)) < 200), 400))
            except Exception: pass
    return ' | '.join(x for x in parts if x)

def catalog():
    """bolas catalog lines for its films and characters, keyed by media filename stem."""
    c = json.load(open('/home/user/bolas/catalog.json')); m = {}
    for f in c['films']:
        m[os.path.splitext(os.path.basename(f.get('file') or f['src']))[0]] = f"{f['title']} ({f['program']}): {f['line']} Cast: {', '.join(f.get('chars') or [])}"
    for x in c['characters']:
        for k in ('img', 'turn'):
            if x.get(k): m[os.path.splitext(x[k])[0]] = f"Character {x['name']} ({x['program']}): {x.get('spec', '')}. {x['line']}"
    return m

def swarm_of(rel):
    """SCION lineage when the path says it: paeleo/handmade/NN-slug, scion/oulipo/films/swarm/slug, allways-*/NN-..."""
    m = re.search(r'paeleo/handmade/(\d+)-([\w-]+)', rel)
    if m: return f'swarm {int(m.group(1))} {m.group(2)}'
    m = re.search(r'oulipo/films/swarm/([\w-]+)', rel)
    if m: return f'oulipo {m.group(1)}'
    m = re.search(r'(allways[\w-]*)/(?:[\w-]+/)*?(\d{2,3})-([\w-]+)', rel)
    if m: return f'{m.group(1)} {int(m.group(2))} {m.group(3)}'
    return None

def scan():
    cat = catalog(); projects, items = {}, []
    for repo, base in REPOS.items():
        for d, dirs, files in os.walk(base):
            rel_d = repo + d[len(base):]
            dirs[:] = sorted(x for x in dirs if x not in SKIP_NAMES and not skip(f'{rel_d}/{x}'))
            if skip(rel_d): continue
            imgs = sorted(f for f in files if f.lower().endswith(IMG)); vids = sorted(f for f in files if f.lower().endswith(VID))
            if not imgs and not vids: continue
            pd = d
            while pd != base and not any(os.path.exists(f'{pd}/{m}') for m in MARK): pd = os.path.dirname(pd)
            prel = repo + pd[len(base):]
            if prel not in projects: projects[prel] = {'id': prel, 'repo': repo, 'text': project_text(pd)}
            def even(a, k): return a if len(a) <= k else [a[round(i * (len(a) - 1) / (k - 1))] for i in range(k)]
            imgs = [f for f in imgs if os.path.getsize(f'{d}/{f}') > 3000]
            for f in even(imgs, 300 if os.path.basename(d) in CUT else 10) + even(vids, 6):
                rel = f'{rel_d}/{f}'; stem = os.path.splitext(f)[0]
                items.append({'path': f'{d}/{f}', 'rel': rel, 'project': prel, 'kind': 'video' if f.lower().endswith(VID) else 'image',
                              'swarm': swarm_of(rel), 'cat': cat.get(stem)})
    # no one project may flood the index: at most 40 images from ordinary folders, evenly spaced
    from collections import defaultdict
    byp = defaultdict(list)
    for it in items: byp[it['project']].append(it)
    keep = []
    for p, a in byp.items():
        cut = [i for i in a if i['kind'] == 'video' or os.path.basename(os.path.dirname(i['path'])) in CUT]
        rest = [i for i in a if i not in cut]
        keep += cut + (rest if len(rest) <= 40 else [rest[round(k * (len(rest) - 1) / 39)] for k in range(40)])
    items = keep
    json.dump(projects, open(f'{OUT}/projects.json', 'w'), indent=0)
    json.dump(items, open(f'{OUT}/items.json', 'w'))
    from collections import Counter
    print(len(projects), 'projects', len(items), 'items', Counter(i['kind'] for i in items), Counter(i['rel'].split('/')[0] for i in items))

def dur(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, timeout=60)
    try: return float(r.stdout.strip())
    except Exception: return 0.0

def frames():
    items = json.load(open(f'{OUT}/items.json'))
    from PIL import Image
    def one(it):
        h = hashlib.md5(it['rel'].encode()).hexdigest()[:12]
        if it['kind'] == 'image':
            dst = f'{CACHE}/{h}.jpg'
            if not os.path.exists(dst):
                try:
                    im = Image.open(it['path']); im = im.convert('RGBA') if im.mode in ('P', 'LA', 'RGBA') else im.convert('RGB')
                    if im.mode == 'RGBA':   # cut-outs on transparency: show them on mid grey, as CLIP saw nothing else
                        bg = Image.new('RGB', im.size, (128, 128, 128)); bg.paste(im, mask=im.split()[3]); im = bg
                    if min(im.size) < 48: return []
                    im.thumbnail((320, 320)); im.save(dst, quality=84)
                except Exception: return []
            return [{'rel': it['rel'], 'f': dst, 't': None}]
        d = dur(it['path'])
        if d <= 0: return []
        n = max(3, min(60 if it.get('cat') else 24, int(d / 8)))
        out = []
        for k in range(n):
            t = d * (k + 0.5) / n; dst = f'{CACHE}/{h}_{k:02d}.jpg'
            if not os.path.exists(dst):
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', it['path'], '-frames:v', '1', '-vf', 'scale=320:-2', '-q:v', '4', dst], capture_output=True, timeout=120)
            if os.path.exists(dst): out.append({'rel': it['rel'], 'f': dst, 't': round(t, 2), 'dur': round(d, 2)})
        return out
    rows = []
    with ThreadPoolExecutor(4) as ex:
        for n, r in enumerate(ex.map(one, items)):
            rows += r
            if n % 200 == 0: print('frames', n, '/', len(items), len(rows), flush=True)
    json.dump(rows, open(f'{OUT}/frames.json', 'w'))
    print('frames done', len(rows))

def embed():
    import numpy as np
    from PIL import Image
    sys.path.insert(0, os.path.dirname(__file__)); from clipimg import embed as E
    rows = json.load(open(f'{OUT}/frames.json')); out = np.zeros((len(rows), 512), np.float32)
    B = 64
    for s in range(0, len(rows), B):
        ims = []
        for r in rows[s:s + B]:
            try: ims.append(Image.open(r['f']).convert('RGB'))
            except Exception: ims.append(Image.new('RGB', (224, 224)))
        out[s:s + len(ims)] = E(ims)
        if s % 1024 == 0: print('embed', s, '/', len(rows), flush=True); np.save(f'{OUT}/emb.npy', out[:s + len(ims)])
    np.save(f'{OUT}/emb.npy', out); print('embed done', out.shape)

if __name__ == '__main__':
    st = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if st in ('scan', 'all'): scan()
    if st in ('frames', 'all'): frames()
    if st in ('embed', 'all'): embed()
