"""Archive search over cineosis-lab (CLIP ViT-B/32 shot embeddings) by words and by storyboard panels.
queries.json: {name: {"q": [texts], "img": ["5", "6:0.1,0.2,0.6,0.9"], "neg": [texts]}}   (panel[:crop as fractions])
Results go to <work>/found.json (merged) and a contact sheet per query, <work>/sheets/<name>.jpg; at most 2 shots per
source film. Black frames, title cards, leaders and near-empty frames are skipped."""
import sys, json, os, numpy as np
from PIL import Image, ImageDraw
from cfg import REPO
LAB = '/home/user/cineosis-lab/lab'; MODEL = next((p for p in ('/home/user/.onyx-kit/clip/model.onnx', os.path.expanduser('~/.onyx-kit/clip/model.onnx')) if os.path.exists(p)), 'model.onnx')
def main(C, qfile, N=24):
    sys.path.insert(0, f'{REPO}/tools/onyx'); from seek import encode; import onnxruntime as ort
    E = np.load(f'{LAB}/cache/emb.npy'); ids = json.load(open(f'{LAB}/cache/emb_ids.json')); E = E / np.linalg.norm(E, axis=1, keepdims=True)
    shots = {s['id']: s for s in json.load(open(f'{LAB}/lab-data.json'))['shots']}
    J = encode(["a black frame", "a blank white frame", "a title card with text", "film leader countdown", "end credits text"])
    bad = (E @ J.T).max(1) > np.percentile((E @ J.T).max(1), 95)
    dp = f'{REPO}/films/onyx/plates/arch_detail.json'
    if os.path.exists(dp):
        det = json.load(open(dp))
        for i, k in enumerate(ids):
            if det.get(k, 99) < 14: bad[i] = True
    S = ort.InferenceSession(MODEL, providers=['CPUExecutionProvider'])
    MEAN = np.array([0.48145466, 0.4578275, 0.40821073]); STD = np.array([0.26862954, 0.26130258, 0.27577711])
    def enc_img(spec):
        p, _, c = spec.partition(':'); im = Image.open(f'{C.board}/{p}.png').convert('RGB')
        if c: a = [float(v) for v in c.split(',')]; w, h = im.size; im = im.crop((int(a[0] * w), int(a[1] * h), int(a[2] * w), int(a[3] * h)))
        w, h = im.size; s = 224 / min(w, h); im = im.resize((max(224, round(w * s)), max(224, round(h * s))), Image.BICUBIC)
        w, h = im.size; im = im.crop(((w - 224) // 2, (h - 224) // 2, (w - 224) // 2 + 224, (h - 224) // 2 + 224))
        x = ((np.asarray(im) / 255.0 - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)
        e = S.run(['image_embeds'], {'input_ids': np.zeros((1, 77), np.int64), 'attention_mask': np.ones((1, 77), np.int64), 'pixel_values': x})[0][0]
        return e / np.linalg.norm(e)
    Q = json.load(open(qfile)); out = {}
    for name, q in Q.items():
        parts = []
        if q.get('q'): t = encode(q['q']).mean(0); parts.append(t / np.linalg.norm(t))
        if q.get('img'): t = np.mean([enc_img(s) for s in q['img']], 0); parts.append(t / np.linalg.norm(t))
        t = np.mean(parts, 0)
        if q.get('neg'): t = t - 0.3 * encode(q['neg']).mean(0)
        t /= np.linalg.norm(t); s = E @ t; s[bad] = -1; rows = []; per = {}
        for j in np.argsort(-s):
            sh = shots.get(ids[j])
            if not sh: continue
            key = sh['title'][:24].lower(); per[key] = per.get(key, 0) + 1
            if per[key] > 2: continue
            rows.append(dict(id=ids[j], s=round(float(s[j]), 3), title=sh['title'], year=sh.get('year'), thumb=sh.get('thumb'), video=sh.get('video'), start=sh.get('start'), end=sh.get('end')))
            if len(rows) >= N: break
        out[name] = rows
    fp = C.p('found.json'); prev = json.load(open(fp)) if os.path.exists(fp) else {}; prev.update(out); json.dump(prev, open(fp, 'w'), indent=0)
    import sheets; sheets.main(C, list(Q))
