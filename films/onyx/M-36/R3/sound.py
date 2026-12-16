#!/usr/bin/env python3
"""M-36 R3 sound: round.wav = the synthetic voice (unchanged) + COMPOSED shutter clicks (not recorded, not synchronous
sound of any event). Cue times are derived exactly as scene.js derives them: from the voice envelope in seg.json and the
staged event times in assets/roll.json. Run from anywhere: python3 films/onyx/M-36/R3/sound.py"""
import json, wave, math
import numpy as np
from pathlib import Path
D = Path(__file__).resolve().parent
seg = json.load(open(D / 'seg.json')); roll = json.load(open(D / 'assets/roll.json')); fps = seg['fps']
def secs(s): h, m, x = s.split(':'); return int(h) * 3600 + int(m) * 60 + float(x)
def onsets(sp, t0, t1):
    e = seg['env'][sp]; out = []; quiet = 99
    for i in range(math.floor(t0 * fps) - 2, math.ceil(t1 * fps) + 1):
        v = e[i] if 0 <= i < len(e) else 0
        if v < .06: quiet += 1
        else:
            if quiet >= 4: out.append(i / fps)
            quiet = 0
    return out
L = {l['i']: l for l in seg['lines']}
on7 = onsets('NARRATOR', L[7]['t0'], L[7]['t1']); on9 = onsets('THE FUNCTIONARY', L[9]['t0'], L[9]['t1'])
assert len(on9) >= 7, on9
click = on7[-1]; r0 = on9[3]; find = on9[5]; improbable = on9[6]; r1 = find - .3
ws, we = secs(roll['window'][0]), secs(roll['window'][1])
replay = [r0 + (c['t'] - ws) / (we - ws) * (r1 - r0) for c in roll['supplied']]
# scan ticks: where the scene's even-step scan from F10 back to F05 changes frame
def inout(x): return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
scan, last = [], 9
for k in range(1, 400):
    t = find + k * (improbable - find) / 400; x = min(1, max(0, (t - find) / (improbable - find - .05))); j = round(9 + (4 - 9) * inout(x))
    if j != last: scan.append(t); last = j
sr = 24000
with wave.open(str(D / 'voice.wav')) as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; assert w.getframerate() == sr
out = v.copy(); rng = np.random.default_rng(36)
def transient(t, amp, tau=.0025, thump=0.0):
    n = int(.04 * sr); k = np.arange(n) / sr; z = rng.standard_normal(n); z = np.diff(z, prepend=0) * .5
    g = z * np.exp(-k / tau) + thump * np.sin(2 * np.pi * 130 * k) * np.exp(-k / .012)
    i = int(t * sr); seg_ = out[i:i + n]; seg_ += amp * g[:len(seg_)] / (np.abs(g).max() + 1e-9)
def shutter(t, amp): transient(t, amp, thump=.5); transient(t + .055, amp * .7, thump=.3)
shutter(click, .34)
for t in replay: shutter(t, .17)
for t in scan: transient(t, .07)
peak = float(np.abs(out).max()); out = np.clip(out, -1, 1)
with wave.open(str(D / 'round.wav'), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out * 32767).astype(np.int16).tobytes())
rec = {'click': round(click, 3), 'replay': [round(x, 3) for x in replay], 'scan': [round(x, 3) for x in scan], 'peak': round(peak, 3),
       'voice_peak': round(float(np.abs(v).max()), 3), 'note': 'clicks composed (filtered noise transients + 130 Hz thump); not a recording'}
json.dump(rec, open(D / 'sound.json', 'w'), indent=1); print(json.dumps(rec))
