#!/usr/bin/env python3
"""seek.py — search the cineosis-lab Moving Image Archive shots by words.

The lab's cache/emb.npy holds CLIP ViT-B/32 laion2b_s34b_b79k image embeddings
for 15,149 archive shots. This runs the matching text tower (onnx-community
CLIP-ViT-B-32-laion2B-s34B-b79K-ONNX, in ~/.onyx-kit/clip) so storyboard beats
can be searched in plain language, no torch needed.

  python3 seek.py "two men carrying a stone slab" "builders on a site" -k 12
  python3 seek.py --json beats.json --out plates.json   # beats: [{id, q:[...], neg:[...]}]

A beat may give several phrasings (q); their embeddings are averaged. neg
phrasings are subtracted lightly (0.3) to steer away from e.g. title cards.
"""
import argparse, json, os, sys
import numpy as np

LAB = os.environ.get('CINEOSIS_LAB', '/home/user/cineosis-lab/lab')
KIT = os.environ.get('ONYX_KIT', '/home/user/.onyx-kit') + '/clip'

_sess = _tok = None
def encode(texts):
    global _sess, _tok
    import onnxruntime as ort
    from tokenizers import Tokenizer
    if _sess is None:
        _sess = ort.InferenceSession(f'{KIT}/model.onnx', providers=['CPUExecutionProvider'])
        _tok = Tokenizer.from_file(f'{KIT}/tokenizer.json')
        _tok.enable_padding(length=77, pad_id=0)
        _tok.enable_truncation(77)
    enc = _tok.encode_batch([t.lower() for t in texts])
    ids = np.array([e.ids for e in enc], np.int64)
    am = np.array([e.attention_mask for e in enc], np.int64)
    px = np.zeros((1, 3, 224, 224), np.float32)
    te = _sess.run(['text_embeds'], {'input_ids': ids, 'attention_mask': am, 'pixel_values': px})[0]
    return te / np.linalg.norm(te, axis=1, keepdims=True)

_lab = None
def lab():
    global _lab
    if _lab is None:
        E = np.load(f'{LAB}/cache/emb.npy')
        ids = json.load(open(f'{LAB}/cache/emb_ids.json'))
        shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
        _lab = (E, ids, shots)
    return _lab

def search(q, neg=(), k=12, per_film=2, exclude=()):
    E, ids, shots = lab()
    v = encode(list(q)).mean(0)
    if neg:
        v = v - 0.3 * encode(list(neg)).mean(0)
    v /= np.linalg.norm(v)
    sc = E @ v
    out, seen = [], {}
    for i in np.argsort(-sc):
        s = shots.get(ids[i])
        if not s or ids[i] in exclude:
            continue
        film = s.get('video') or s.get('title')
        if seen.get(film, 0) >= per_film:
            continue
        seen[film] = seen.get(film, 0) + 1
        out.append({'id': ids[i], 'score': round(float(sc[i]), 4), 'title': s.get('title'),
                    'year': s.get('year'), 'page': s.get('page'), 'video': s.get('video'),
                    'start': s.get('start'), 'end': s.get('end'), 'thumb': s.get('thumb'),
                    'strip': s.get('strip'), 'clip': s.get('clip'),
                    'subjects': [x['label'] for x in (s.get('subjects') or [])[:4]]})
        if len(out) >= k:
            break
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('q', nargs='*')
    ap.add_argument('-k', type=int, default=12)
    ap.add_argument('--per-film', type=int, default=2)
    ap.add_argument('--json'); ap.add_argument('--out')
    a = ap.parse_args()
    if a.json:
        beats = json.load(open(a.json)); res = []
        for b in beats:
            hits = search(b['q'], b.get('neg', []), b.get('k', a.k), a.per_film)
            res.append({**b, 'hits': hits})
            print(b['id'], hits[0]['score'] if hits else '-', hits[0]['title'] if hits else '', file=sys.stderr)
        json.dump(res, open(a.out, 'w') if a.out else sys.stdout, indent=1)
    else:
        for h in search(a.q, k=a.k, per_film=a.per_film):
            print(f"{h['score']:.3f}  {h['id'][:8]}  {h['start']:>7}  {(h['title'] or '')[:60]}  {h['subjects']}")
