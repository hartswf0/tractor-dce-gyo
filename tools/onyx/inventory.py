#!/usr/bin/env python3
"""inventory.py — cut every ONYX storyboard page into panels and figures, embed all in the archive's CLIP space.

  python3 tools/onyx/inventory.py [--films M-12,M-34] [--out films/onyx/inventory]

Writes <out>/items.json (one record per crop: film, page, kind page|panel|figure, box, label, score)
and <out>/emb.npy (rows match items), plus 192px crops in <out>/crops/ for review.
Panels: regions separated by gutters of the page's border colour. Figures: OWL-ViT zero-shot boxes.
"""
import argparse, glob, json, os, re, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from clipimg import embed

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OWL = '/home/user/.onyx-kit/owl'
Q = ['a person', 'a man', 'a woman', 'a child', 'a robot', 'an animal', 'a hand', 'a face']

def xycut(g, box, depth=0):
    """split a region on rows/columns that are near-uniform for their whole span (gutters or ink borders)."""
    x0, y0, x1, y1 = box; r = g[y0:y1, x0:x1]; H, W = r.shape
    if depth > 3 or W < 40 or H < 40: return [box]
    best = None
    for ax, prof, n in ((1, r.std(0), W), (0, r.std(1), H)):
        low = prof < 9
        i = int(n * 0.15)
        while i < int(n * 0.85):
            if low[i]:
                j = i
                while j < n and low[j]: j += 1
                c = (i + j) // 2
                if best is None or (j - i) > best[2]: best = (ax, c, j - i)
                i = j
            i += 1
    if not best: return [box]
    ax, c, _ = best
    a, b = ((x0, y0, x0 + c, y1), (x0 + c, y0, x1, y1)) if ax == 1 else ((x0, y0, x1, y0 + c), (x0, y0 + c, x1, y1))
    return xycut(g, a, depth + 1) + xycut(g, b, depth + 1)

def panels(im):
    g = np.asarray(im.convert('L').resize((im.width // 4, im.height // 4)), np.float32)
    leaves = xycut(g, (0, 0, g.shape[1], g.shape[0]))
    H, W = g.shape
    cut = [[x0 * 4, y0 * 4, x1 * 4, y1 * 4] for x0, y0, x1, y1 in leaves
           if (x1 - x0) * (y1 - y0) > 0.05 * W * H and (x1 - x0) > W * 0.15 and (y1 - y0) > H * 0.15 and g[y0:y1, x0:x1].std() > 20]
    return cut if len(cut) > 1 else panels_bg(im)

def panels_bg(im):
    a = np.asarray(im.convert('RGB').resize((im.width // 4, im.height // 4)), np.int16)
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(edge, 0)
    near = (np.abs(a - bg).sum(2) < 40).astype(np.uint8)
    # gutters only count if the border itself is mostly uniform
    if (np.abs(edge - bg).sum(1) < 40).mean() < 0.6:
        return []
    fg = cv2.morphologyEx(1 - near, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg, 8)
    H, W = fg.shape; out = []
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if w * h > 0.04 * W * H and w * h < 0.97 * W * H and w > W * 0.12 and h > H * 0.12:
            out.append([int(x * 4), int(y * 4), int((x + w) * 4), int((y + h) * 4)])
    return out

_owl = None
def owl(im):
    global _owl
    import onnxruntime as ort
    from tokenizers import Tokenizer
    if _owl is None:
        tk = Tokenizer.from_file(f'{OWL}/tokenizer.json'); tk.enable_padding(length=16, pad_id=0); tk.enable_truncation(16)
        enc = tk.encode_batch(Q)
        o = ort.SessionOptions(); o.intra_op_num_threads = 4
        _owl = (ort.InferenceSession(f'{OWL}/model.onnx', o, providers=['CPUExecutionProvider']),
                np.array([e.ids for e in enc], np.int64), np.array([e.attention_mask for e in enc], np.int64))
    s, ids, am = _owl
    mean = np.array([0.48145466, 0.4578275, 0.40821073], np.float32); std = np.array([0.26862954, 0.26130258, 0.27577711], np.float32)
    px = ((np.asarray(im.convert('RGB').resize((768, 768), Image.BICUBIC), np.float32) / 255 - mean) / std).transpose(2, 0, 1)[None]
    lg, bx = s.run(['logits', 'pred_boxes'], {'input_ids': ids, 'attention_mask': am, 'pixel_values': px})
    p = 1 / (1 + np.exp(-lg[0])); best = p.argmax(1); sc = p.max(1)
    W, H = im.size; dets = []
    for k in np.argsort(-sc):
        if sc[k] < 0.12 or len(dets) >= 8: break
        cx, cy, w, h = bx[0, k]
        b = [max(0, (cx - w / 2) * W), max(0, (cy - h / 2) * H), min(W, (cx + w / 2) * W), min(H, (cy + h / 2) * H)]
        area = (b[2] - b[0]) * (b[3] - b[1]) / (W * H)
        if area < 0.015 or area > 0.8: continue
        if any(iou(b, d['box']) > 0.4 for d in dets): continue
        dets.append({'box': [round(v) for v in b], 'label': Q[best[k]], 'score': round(float(sc[k]), 3)})
    return dets

def iou(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0])); iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    u = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - ix * iy
    return ix * iy / u if u else 0

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--films'); ap.add_argument('--out', default=f'{ROOT}/films/onyx/inventory')
    a = ap.parse_args()
    man = json.load(open(f'{ROOT}/chapters/manifest.json'))
    want = set(a.films.split(',')) if a.films else None
    os.makedirs(f'{a.out}/crops', exist_ok=True)
    items, ims = [], []
    for m in man:
        if want and m['id'] not in want: continue
        d = glob.glob(f"{ROOT}/media/ch{m['id'][2:]}_*/")
        pages = sorted(glob.glob(d[0] + '*.png') + glob.glob(d[0] + '*.jpg') + glob.glob(d[0] + '*.webp'),
                       key=lambda p: int(re.sub(r'\D', '', os.path.basename(p)) or 0)) if d else []
        for p in pages:
            pg = int(re.sub(r'\D', '', os.path.basename(p)) or 0)
            im = Image.open(p).convert('RGB'); W, H = im.size
            regions = [('page', [0, 0, W, H])] + [('panel', b) for b in panels(im)]
            for kind, b in regions:
                sub = im.crop(b)
                items.append({'film': m['id'], 'page': pg, 'kind': kind, 'box': b}); ims.append(sub)
                for dd in owl(sub):
                    fb = [dd['box'][0] + b[0], dd['box'][1] + b[1], dd['box'][2] + b[0], dd['box'][3] + b[1]]
                    if any(it['film'] == m['id'] and it['page'] == pg and it['kind'] == 'figure' and iou(it['box'], fb) > 0.5 for it in items): continue
                    items.append({'film': m['id'], 'page': pg, 'kind': 'figure', 'box': fb, 'label': dd['label'], 'score': dd['score'], 'in': kind})
                    ims.append(im.crop(fb))
            print(m['id'], pg, sum(1 for it in items if it['film'] == m['id'] and it['page'] == pg), flush=True)
    for i, (it, c) in enumerate(zip(items, ims)):
        it['i'] = i; t = c.copy(); t.thumbnail((192, 192)); t.save(f"{a.out}/crops/{i:05d}.jpg", quality=78)
    E = embed(ims)
    np.save(f'{a.out}/emb.npy', E.astype(np.float32)); json.dump(items, open(f'{a.out}/items.json', 'w'))
    print('items', len(items), {k: sum(1 for x in items if x['kind'] == k) for k in ('page', 'panel', 'figure')})

if __name__ == '__main__':
    main()
