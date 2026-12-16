#!/usr/bin/env python3
"""tools/onyx/voice.py <ID> — the voice track and clock of one ONYX film.

Reads films/onyx/<ID>/script.json (speakers, voices, text, segment of every line) and writes, per segment
(TITLE, R0.., DEC): films/onyx/<ID>/<SEG>/voice.wav, voice.m4a and seg.json (the lines with their times, and a
loudness envelope per speaker at 24 values a second), and films/onyx/<ID>/timeline.json for the whole film.
Voices are Kokoro-82M, run offline (model in $ONYX_KIT, default ~/.onyx-kit). The voices are synthetic."""
import sys, os, json, hashlib, wave, subprocess
import numpy as np
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
KIT = Path(os.environ.get('ONYX_KIT', '/home/user/.onyx-kit'))
SR, FPS = 24000, 24
LEAD, TAIL, GAP, GAP_TURN = 0.5, 0.7, 0.28, 0.5
KK = None
def synth(text, voice, speed):
    global KK
    cache = KIT / 'cache'; cache.mkdir(exist_ok=True)
    f = cache / (hashlib.sha1(f'{voice}|{speed}|{text}'.encode()).hexdigest()[:20] + '.npy')
    if f.exists(): return np.load(f)
    if KK is None:
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        so = ort.SessionOptions(); so.intra_op_num_threads = 2
        try: KK = Kokoro.from_session(ort.InferenceSession(str(KIT / 'kokoro-v1.0.onnx'), so, providers=['CPUExecutionProvider']), str(KIT / 'voices-v1.0.bin'))
        except Exception: KK = Kokoro(str(KIT / 'kokoro-v1.0.onnx'), str(KIT / 'voices-v1.0.bin'))
    s, sr = KK.create(text, voice=voice, speed=speed, lang='en-gb' if voice[0] == 'b' else 'en-us')
    assert sr == SR
    x = matched(np.asarray(s, dtype=np.float32)); np.save(f, x); return x
def matched(x, target_db=-20.0):
    n = SR // 50; fr = x[:len(x) // n * n].reshape(-1, n); rms = np.sqrt((fr ** 2).mean(1) + 1e-12)
    on = rms > rms.max() * 0.06; idx = np.where(on)[0]
    a, b = max(0, idx[0] * n - int(0.05 * SR)), min(len(x), (idx[-1] + 1) * n + int(0.08 * SR)); x = x[a:b]
    x = x * (10 ** (target_db / 20) / np.sqrt((fr[on] ** 2).mean())); pk = np.abs(x).max(); lim = 10 ** (-1 / 20)
    return (x * (lim / pk if pk > lim else 1.0)).astype(np.float32)
def envelope(x, nfr):
    n = SR // FPS; pad = np.zeros(nfr * n, dtype=np.float32); pad[:min(len(x), len(pad))] = x[:len(pad)]
    r = np.sqrt((pad.reshape(nfr, n) ** 2).mean(1)); r = np.clip(r / 0.16, 0, 1) ** 0.7
    return [round(float(v), 3) for v in r]
def wav(path, x):
    w = wave.open(str(path), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()

def main(fid):
    D = REPO / 'films' / 'onyx' / fid; S = json.load(open(D / 'script.json')); voices = S['voices']
    segs = []; order = []
    for L in S['lines']:
        if L['seg'] not in order: order.append(L['seg'])
    t_film = 0.0; tl = []
    for sid in order:
        lines = [L for L in S['lines'] if L['seg'] == sid and not L.get('skip')]
        t = LEAD; out = []; clips = []; prev = None
        for L in lines:
            v = voices.get(L['speaker']) or voices['NARRATOR']
            x = synth(L['text'], v, L.get('speed', S.get('speed', {}).get(L['speaker'], 1.0)))
            if prev is not None: t += L.get('pause', GAP_TURN if prev != L['speaker'] else GAP)
            out.append(dict(i=L['i'], speaker=L['speaker'], type=L['type'], text=L['text'], t0=round(t, 3), t1=round(t + len(x) / SR, 3)))
            clips.append((t, x)); t += len(x) / SR; prev = L['speaker']
        hold = next((L.get('hold') for L in S['lines'] if L['seg'] == sid and L.get('hold')), None)
        dur = max(t + TAIL, hold or 0, 3.0); nfr = int(np.ceil(dur * FPS)); dur = nfr / FPS
        mix = np.zeros(int(round(dur * SR)), dtype=np.float32); env = {}
        for (t0, x), L in zip(clips, out):
            a = int(round(t0 * SR)); mix[a:a + len(x)] += x[:len(mix) - a]
            solo = np.zeros_like(mix); solo[a:a + len(x)] = x[:len(mix) - a]
            e = envelope(solo, nfr); env[L['speaker']] = [max(p, q) for p, q in zip(env.get(L['speaker'], [0] * nfr), e)]
        (D / sid).mkdir(exist_ok=True); wav(D / sid / 'voice.wav', mix)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(D / sid / 'voice.wav'), '-c:a', 'aac', '-b:a', '64k', str(D / sid / 'voice.m4a')], check=True)
        meta = next((r for r in S.get('segments', []) if r['seg'] == sid), {})
        seg = dict(film=fid, seg=sid, name=meta.get('name', sid), fps=FPS, frames=nfr, duration=dur, lines=out,
                   speakers=sorted(env), env=env, env_all=envelope(mix, nfr))
        json.dump(seg, open(D / sid / 'seg.json', 'w'), ensure_ascii=False)
        tl.append(dict(seg=sid, name=seg['name'], t0=round(t_film, 3), duration=dur, frames=nfr, lines=len(out))); t_film += dur
    json.dump(dict(film=fid, fps=FPS, duration=round(t_film, 3), voices=voices, segments=tl,
                   note='Voices are synthetic: Kokoro-82M, run offline.'), open(D / 'timeline.json', 'w'), indent=1)
    print(fid, 'segments', len(tl), 'duration %d:%02d' % (t_film // 60, t_film % 60))
if __name__ == '__main__':
    for f in sys.argv[1:]: main(f)
