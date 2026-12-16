#!/usr/bin/env python3
"""tools/onyx/cut.py — cut one figure out of a page.

  cut.py PAGE.png --box x0,y0,x1,y1 [--pos x,y ...] [--neg x,y ...] --out DIR/name.png [--plate DIR/name_plate.jpg]
         [--method sam2|grabcut] [--max 1400] [--feather 2] [--keep-largest]

Coordinates are pixels of the source page. Writes an RGBA PNG cropped to the figure (longest side at most --max),
optionally a plate (the page with the figure painted out, for layering), and appends one record to DIR/assets.json:
source page, prompts, method, predicted IoU, the figure's box on the page, and the scale of the saved PNG.
SAM 2 (hiera small, ONNX, on the CPU) is the default; GrabCut is the fallback and can be asked for.
Look at the result before you use it: `--preview DIR/name_check.jpg` writes the cut on a magenta ground."""
import sys, os, json, argparse
import numpy as np, cv2
from pathlib import Path
KIT = Path(os.environ.get('ONYX_KIT', '/home/user/.onyx-kit'))
def sam2(img, box, pos, neg):
    import onnxruntime as ort
    so = ort.SessionOptions(); so.intra_op_num_threads = 2
    H, W = img.shape[:2]; cache = KIT / 'cache'; cache.mkdir(exist_ok=True)
    import hashlib; key = hashlib.sha1(img[::16, ::16].tobytes()).hexdigest()[:16]; f = cache / f'sam2_{key}.npz'
    if f.exists(): z = np.load(f); emb = [z['a'], z['b'], z['c']]
    else:
        enc = ort.InferenceSession(str(KIT / 'sam2_hiera_small.encoder.onnx'), so, providers=['CPUExecutionProvider'])
        x = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2RGB), (1024, 1024)).astype(np.float32) / 255.0
        x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
        o = enc.run(None, {'image': x}); names = [q.name for q in enc.get_outputs()]; d = dict(zip(names, o))
        emb = [d['high_res_feats_0'], d['high_res_feats_1'], d['image_embed']]; np.savez(f, a=emb[0], b=emb[1], c=emb[2])
    dec = ort.InferenceSession(str(KIT / 'sam2_hiera_small.decoder.onnx'), so, providers=['CPUExecutionProvider'])
    pts, lab = [], []
    if box: pts += [[box[0], box[1]], [box[2], box[3]]]; lab += [2, 3]
    for p in pos: pts.append(p); lab.append(1)
    for p in neg: pts.append(p); lab.append(0)
    pc = np.array(pts, np.float32); pc[:, 0] *= 1024 / W; pc[:, 1] *= 1024 / H
    o = dec.run(None, {'image_embed': emb[2], 'high_res_feats_0': emb[0], 'high_res_feats_1': emb[1], 'point_coords': pc[None],
                       'point_labels': np.array(lab, np.float32)[None], 'mask_input': np.zeros((1, 1, 256, 256), np.float32),
                       'has_mask_input': np.zeros(1, np.float32)})
    masks, iou = o[0][0], o[1][0]; k = int(np.argmax(iou))
    m = cv2.resize(masks[k], (W, H), interpolation=cv2.INTER_LINEAR)
    return (m > 0).astype(np.uint8), float(iou[k])
def grabcut(img, box, pos, neg):
    H, W = img.shape[:2]; s = 900 / max(H, W); small = cv2.resize(img, None, fx=s, fy=s)
    mk = np.full(small.shape[:2], cv2.GC_BGD, np.uint8); b = [int(v * s) for v in box]
    mk[b[1]:b[3], b[0]:b[2]] = cv2.GC_PR_FGD
    for p in pos: cv2.circle(mk, (int(p[0] * s), int(p[1] * s)), 12, cv2.GC_FGD, -1)
    for p in neg: cv2.circle(mk, (int(p[0] * s), int(p[1] * s)), 12, cv2.GC_BGD, -1)
    cv2.grabCut(small, mk, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    m = ((mk == cv2.GC_FGD) | (mk == cv2.GC_PR_FGD)).astype(np.uint8)
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST), None
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('page'); ap.add_argument('--box'); ap.add_argument('--pos', action='append', default=[])
    ap.add_argument('--neg', action='append', default=[]); ap.add_argument('--out', required=True); ap.add_argument('--plate'); ap.add_argument('--preview')
    ap.add_argument('--method', default='sam2'); ap.add_argument('--max', type=int, default=1400); ap.add_argument('--feather', type=float, default=2.0)
    ap.add_argument('--keep-largest', action='store_true'); ap.add_argument('--grow', type=int, default=0)
    a = ap.parse_args(); img = cv2.imread(a.page); H, W = img.shape[:2]
    box = [float(v) for v in a.box.split(',')] if a.box else None
    pos = [[float(v) for v in p.split(',')] for p in a.pos]; neg = [[float(v) for v in p.split(',')] for p in a.neg]
    if a.method == 'grabcut' and not box: sys.exit('grabcut needs --box')
    try: m, iou = (sam2 if a.method == 'sam2' else grabcut)(img, box, pos, neg); method = a.method
    except Exception as e:
        if not box: raise
        print('sam2 failed, using grabcut:', e); m, iou = grabcut(img, box, pos, neg); method = 'grabcut (sam2 failed)'
    if box:
        bm = np.zeros_like(m); pad = 0.04 * max(box[2] - box[0], box[3] - box[1])
        bm[max(0, int(box[1] - pad)):int(box[3] + pad), max(0, int(box[0] - pad)):int(box[2] + pad)] = 1; m &= bm
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    if a.keep_largest:
        n, lab, st, _ = cv2.connectedComponentsWithStats(m)
        if n > 1: m = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    if a.grow: m = (cv2.dilate if a.grow > 0 else cv2.erode)(m, np.ones((abs(a.grow) * 2 + 1,) * 2, np.uint8))
    ys, xs = np.where(m > 0)
    if len(xs) < 400: sys.exit('nothing was cut: the mask is empty. Try a different box or add --pos points.')
    x0, x1, y0, y1 = max(0, xs.min() - 6), min(W, xs.max() + 7), max(0, ys.min() - 6), min(H, ys.max() + 7)
    alpha = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), a.feather) if a.feather > 0 else m * 255
    alpha = np.minimum(alpha, cv2.GaussianBlur((cv2.erode(m, np.ones((3, 3), np.uint8)) * 255).astype(np.uint8), (0, 0), max(a.feather, 0.1)) + 0) if a.feather > 0 else alpha
    rgba = np.dstack([img, alpha])[y0:y1, x0:x1]; s = min(1.0, a.max / max(rgba.shape[:2]))
    if s < 1: rgba = cv2.resize(rgba, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    out = Path(a.out); out.parent.mkdir(parents=True, exist_ok=True); cv2.imwrite(str(out), rgba)
    if a.preview:
        bg = np.zeros_like(rgba[..., :3]); bg[:] = (255, 0, 255); al = rgba[..., 3:4] / 255.0
        cv2.imwrite(a.preview, (rgba[..., :3] * al + bg * (1 - al)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 85])
    if a.plate:
        s2 = 1600 / W; sm = cv2.resize(img, None, fx=s2, fy=s2, interpolation=cv2.INTER_AREA)
        hole = cv2.dilate(cv2.resize(m, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), np.ones((15, 15), np.uint8))
        cv2.imwrite(a.plate, cv2.inpaint(sm, hole, 7, cv2.INPAINT_TELEA), [cv2.IMWRITE_JPEG_QUALITY, 88])
    rec = dict(file=out.name, source=str(Path(a.page).resolve()).split('tractor-dce-gyo/')[-1], method=method, box=box, pos=pos, neg=neg,
               predicted_iou=None if iou is None else round(iou, 3), page_size=[W, H], figure_box=[int(x0), int(y0), int(x1), int(y1)],
               saved_size=[rgba.shape[1], rgba.shape[0]], scale=round(s, 4), plate=Path(a.plate).name if a.plate else None,
               coverage=round(float(m.sum()) / (W * H), 4))
    j = out.parent / 'assets.json'; L = json.load(open(j)) if j.exists() else []
    L = [r for r in L if r.get('file') != rec['file']] + [rec]; json.dump(L, open(j, 'w'), indent=1); print(json.dumps(rec))
if __name__ == '__main__': main()
