#!/usr/bin/env python3
"""films/onyx/M-12/R4/build_sound.py — the round's sound: the voice track plus ONE synthesized blow sample
(newly made here with numpy: a low thump, a stone crack and a short grit tail; no recordings, no music), placed at every
playback of the take's blow (source 4.75 s) as listed in edl.json by check.mjs. Cut A, cut B, the uncut source and the
replay get the same sample at the same gain, so sound cannot favour either cut. The diagnostic has no added sound.
Run from the repository root after check.mjs:  python3 films/onyx/M-12/R4/build_sound.py"""
import json, wave
from pathlib import Path
import numpy as np
SEG = Path(__file__).resolve().parent
w = wave.open(str(SEG / 'voice.wav')); sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
v = np.frombuffer(w.readframes(n), np.int16).astype(np.float32).reshape(-1, ch) / 32768.0; w.close()
rng = np.random.default_rng(12)
L = int(0.9 * sr); t = np.arange(L) / sr
thump = np.sin(2 * np.pi * (70 * t + 25 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 14)
crack = np.convolve(rng.normal(0, 1, L), np.ones(3) / 3, 'same') * np.exp(-t * 55)
grit = np.convolve(rng.normal(0, 1, L), np.ones(12) / 12, 'same') * np.exp(-t * 7) * 0.5
blow = 0.75 * thump + 0.35 * crack + 0.25 * grit; blow /= np.abs(blow).max(); blow *= 0.32       # same gain everywhere
rec = json.load(open(SEG / 'edl.json')); out = v.copy()
for tb in rec['round']['blows']:
    i = int(round(tb * sr)) - int(0.005 * sr); j = min(len(out), i + L)
    out[i:j] += blow[:j - i, None]
peak = np.abs(out).max(); out = out / max(1.0, peak / 0.97)
wo = wave.open(str(SEG / 'round.wav'), 'wb'); wo.setnchannels(ch); wo.setsampwidth(2); wo.setframerate(sr)
wo.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); wo.close()
def rms(a): return float(20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-9))
meas = {f'blow_{k}': round(rms(out[int(tb * sr):int(tb * sr) + L]), 2) for k, tb in zip(['A', 'B', 'source', 'replay'], rec['round']['blows'])}
meas.update(voice_rms_db=round(rms(v), 2), mix_rms_db=round(rms(out), 2), blow_sample_peak=0.32, mix_peak=round(float(np.abs(out).max()), 3))
json.dump(meas, open(SEG / 'sound.json', 'w'), indent=1); print(meas)
