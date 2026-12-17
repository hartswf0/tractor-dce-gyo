#!/usr/bin/env python3
"""archcast.py — people in the archive: one mid frame per cineosis-lab shot, person boxes (YOLOS-tiny, COCO),
and a CLIP laion2b embedding per person crop, so storyboard characters can be matched to archive people.

  python3 tools/onyx/archcast.py frames|detect|embed|all

Resumable. Frames cache: ~/.onyx-kit/cache/arch_frames/<id>.jpg (480px).
Output: films/onyx/plates/cast/people.json  [{shot, box(0-1), score, area}]  and people.i8 (int8 x512, row = person).
"""
import json, os, sys, subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); LAB = '/home/user/cineosis-lab/lab'
KIT = '/home/user/.onyx-kit'; FR = f'{KIT}/cache/arch_frames'; OUT = f'{ROOT}/films/onyx/plates/cast'
os.makedirs(FR, exist_ok=True); os.makedirs(OUT, exist_ok=True)
ids = json.load(open(f'{LAB}/cache/emb_ids.json'))
shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}

def frame(i):
    dst = f'{FR}/{i}.jpg'
    if os.path.exists(dst) and os.path.getsize(dst) > 500: return 1
    s = shots[i]; t = s.get('thumb') and f"{LAB}/{s['thumb']}"
    if t and os.path.exists(t):
        im = Image.open(t).convert('RGB'); im.thumbnail((480, 360)); im.save(dst, quality=85); return 1
    d = max(0.5, float(s['end'] or 0) - float(s['start'] or 0))
    try:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{d/2:.2f}', '-i', s['video'], '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '3', dst], capture_output=True, timeout=90)
    except Exception: return 0
    return int(os.path.exists(dst))

def stage_frames():
    with ThreadPoolExecutor(12) as ex: r = list(ex.map(frame, ids))
    print('frames', sum(r), '/', len(ids), flush=True)

def stage_detect():
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 4
    s = ort.InferenceSession(f'{KIT}/yolos/model.onnx', o, providers=['CPUExecutionProvider'])
    mean = np.array([0.485, 0.456, 0.406], np.float32); std = np.array([0.229, 0.224, 0.225], np.float32)
    path = f'{OUT}/people.json'
    done = json.load(open(path)) if os.path.exists(path) else {'seen': [], 'people': []}
    seen = set(done['seen'])
    for n, i in enumerate(ids):
        if i in seen or not os.path.exists(f'{FR}/{i}.jpg'): continue
        im = Image.open(f'{FR}/{i}.jpg').convert('RGB'); w, h = im.size; k = 384 / min(w, h)
        x = (np.asarray(im.resize((round(w * k / 16) * 16, round(h * k / 16) * 16), Image.BILINEAR), np.float32) / 255 - mean) / std
        lg, bx = s.run(None, {'pixel_values': x.transpose(2, 0, 1)[None]})
        p = np.exp(lg[0] - lg[0].max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
        keep = []
        for q in np.argsort(-p[:, 1]):
            if p[q, 1] < 0.7 or len(keep) >= 4: break
            cx, cy, bw, bh = [float(v) for v in bx[0, q]]
            b = [max(0, cx - bw / 2), max(0, cy - bh / 2), min(1, cx + bw / 2), min(1, cy + bh / 2)]
            area = (b[2] - b[0]) * (b[3] - b[1])
            if area < 0.03: continue
            if any(min(b[2], c['box'][2]) - max(b[0], c['box'][0]) > 0.5 * (b[2] - b[0]) and min(b[3], c['box'][3]) - max(b[1], c['box'][1]) > 0.5 * (b[3] - b[1]) for c in keep): continue
            keep.append({'shot': i, 'box': [round(v, 4) for v in b], 'score': round(float(p[q, 1]), 3), 'area': round(area, 4)})
        done['people'] += keep; done['seen'].append(i)
        if n % 500 == 0:
            json.dump(done, open(path, 'w')); print('detect', n, len(done['people']), flush=True)
    json.dump(done, open(path, 'w')); print('detect done', len(done['people']), flush=True)

def stage_embed():
    sys.path.insert(0, os.path.dirname(__file__)); from clipimg import embed
    P = json.load(open(f'{OUT}/people.json'))['people']
    vecs = []
    for a in range(0, len(P), 256):
        crops = []
        for p in P[a:a + 256]:
            im = Image.open(f"{FR}/{p['shot']}.jpg").convert('RGB'); W, H = im.size; b = p['box']
            crops.append(im.crop((int(b[0] * W), int(b[1] * H), int(b[2] * W), int(b[3] * H))))
        vecs.append(embed(crops)); print('embed', a + len(crops), '/', len(P), flush=True)
    V = np.concatenate(vecs)
    np.clip(np.round(V * 127 / np.abs(V).max()), -127, 127).astype(np.int8).tofile(f'{OUT}/people.i8')
    np.save(f'{KIT}/cache/people_f32.npy', V.astype(np.float32)); print('embed done', V.shape)

if __name__ == '__main__':
    st = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if st in ('frames', 'all'): stage_frames()
    if st in ('detect', 'all'): stage_detect()
    if st in ('embed', 'all'): stage_embed()
