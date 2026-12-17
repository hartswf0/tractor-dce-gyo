#!/usr/bin/env python3
"""clipimg.py — CLIP ViT-B/32 laion2b image embeddings (same space as cineosis-lab cache/emb.npy), onnxruntime only."""
import os, numpy as np
from PIL import Image
KIT = os.environ.get('ONYX_KIT', '/home/user/.onyx-kit') + '/clip'
MEAN = np.array([0.48145466, 0.4578275, 0.40821073], np.float32); STD = np.array([0.26862954, 0.26130258, 0.27577711], np.float32)
_s = None
def prep(im):
    im = im.convert('RGB'); w, h = im.size; s = 224 / min(w, h)
    im = im.resize((max(224, round(w * s)), max(224, round(h * s))), Image.BICUBIC)
    w, h = im.size; l, t = (w - 224) // 2, (h - 224) // 2
    a = (np.asarray(im.crop((l, t, l + 224, t + 224)), np.float32) / 255 - MEAN) / STD
    return a.transpose(2, 0, 1)
def embed(ims, bs=32):
    global _s
    import onnxruntime as ort
    if _s is None:
        o = ort.SessionOptions(); o.intra_op_num_threads = 4
        _s = ort.InferenceSession(f'{KIT}/model.onnx', o, providers=['CPUExecutionProvider'])
    out = []
    ids = np.array([[49406, 49407] + [0] * 5], np.int64); am = np.array([[1, 1] + [0] * 5], np.int64)
    for i in range(0, len(ims), bs):
        px = np.stack([prep(x) for x in ims[i:i + bs]])
        e = _s.run(['image_embeds'], {'input_ids': ids, 'attention_mask': am, 'pixel_values': px})[0]
        out.append(e / np.linalg.norm(e, axis=1, keepdims=True))
    return np.concatenate(out) if out else np.zeros((0, 512), np.float32)
