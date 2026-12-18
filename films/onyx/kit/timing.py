"""The chapter's voice, its measured speech onsets, and phrase times.

voice(C)  -> mono float32 at 48 kHz: each round's voice.wav placed at its timeline start (out/voice.npy)
Timing(C) -> .at('phrase', seg=None): the phrase's start in film seconds, from its character position in its line,
             snapped to the nearest real speech onset (speech after >= 120 ms of quiet, within 0.6 s);
             .SEG[seg] = segment start; .subs() = subtitle cues, one per sentence, with read-time floors.
"""
import json, re, os, subprocess, numpy as np
from cfg import FPS, SR

def voice(C):
    p = C.p('out', 'voice.npy')
    if os.path.exists(p): return np.load(p)
    T = C.timeline; N = int(round(T['duration'] * SR)); v = np.zeros(N, np.float32)
    for s in T['segments']:
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{C.src}/{s['seg']}/voice.wav", '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                         capture_output=True).stdout, np.float32)
        i = int(round(s['t0'] * SR)); x = x[:N - i]; v[i:i + len(x)] += x
    np.save(p, v); return v

def split_long(p, lim=92):
    """a sentence longer than lim characters is cut at dashes, then commas, into pieces of at most about lim"""
    if len(p) <= lim: return [p]
    for sep in ('\u2014', ', ', '; '):
        bits = p.split(sep)
        if len(bits) > 1:
            out, cur = [], ''
            for k, b in enumerate(bits):
                piece = b + (sep.strip() if k < len(bits) - 1 and sep != '\u2014' else ('\u2014' if k < len(bits) - 1 else ''))
                if cur and len(cur) + len(piece) + 1 > lim: out.append(cur.strip()); cur = ''
                cur += piece + ('' if sep == '\u2014' else ' ')
            out.append(cur.strip())
            if all(len(o) <= lim * 1.3 for o in out) and len(out) > 1: return [q for o in out for q in split_long(o, lim)] if any(len(o) > lim * 1.3 for o in out) else out
    return [p]

class Timing:
    def __init__(self, C):
        self.C = C; T = C.timeline; self.DUR = T['duration']; self.NF = int(round(self.DUR * FPS))
        v = voice(C); hop = SR // 100; rms = np.sqrt(np.convolve(v ** 2, np.ones(hop * 2) / (hop * 2), 'same')[::hop]); on = rms > 10 ** (-38 / 20)
        self.onsets = [i / 100 for i in range(12, len(on)) if on[i] and not on[i - 12:i].any()]
        # pauses inside speech (quiet runs of 50 ms or more): sentence boundaries within one line are snapped to their ends
        self.gaps = []; i = 0
        while i < len(on):
            if not on[i]:
                j = i
                while j < len(on) and not on[j]: j += 1
                if j - i >= 5: self.gaps.append((i / 100, j / 100))
                i = j
            else: i += 1
        self.SEG = {s['seg']: s['t0'] for s in T['segments']}; self.RAW = []; self.lines = []
        for s in T['segments']:
            for l in json.load(open(f"{C.src}/{s['seg']}/seg.json"))['lines']:
                self.RAW.append((s['seg'], s['t0'] + l['t0'], s['t0'] + l['t1'], l['text'], l['speaker']))
    def snap(self, t, w=0.6):
        c = [o for o in self.onsets if abs(o - t) <= w]; return min(c, key=lambda o: abs(o - t)) if c else t
    def cut(self, t, lo, hi, w=1.2):
        """the end of the pause nearest t (longer pauses preferred), between lo and hi; else the nearest onset"""
        c = [(abs(e - t) - 1.0 * (e - s0), e) for s0, e in self.gaps if lo < e < hi and abs(e - t) <= w]
        return min(c)[1] if c else self.snap(t)
    def sentences(self, a, b, t):
        """[(start_time, char_index, sentence)] for one voiced line: each start is the previous start plus that sentence's
        length at the line's speaking rate, snapped to the nearest real pause -- so long lines do not drift"""
        n = len(t); parts = [q for p in re.split(r'(?<=[.?!;:])\s+', t) if p for q in split_long(p)]; pos = 0; ch = []
        for p in parts:
            i = t.index(p, pos)
            if not ch: ch.append([a, i, p])
            else: est = ch[-1][0] + len(ch[-1][2]) * (b - a) / n; ch.append([self.cut(est, ch[-1][0] + 0.3, b - 0.2), i, p])
            pos = i + len(p)
        return ch
    def at(self, text, seg=None):
        for sg, a, b, t, _ in self.RAW:
            i = t.lower().find(text.lower())
            if i >= 0 and (seg is None or sg == seg):
                if not i: return a
                ch = self.sentences(a, b, t); k = max(j for j in range(len(ch)) if ch[j][1] <= i); s0, c0, _ = ch[k]
                if c0 == i: return s0
                est = s0 + (i - c0) * (b - a) / len(t); return self.snap(est, 0.35)
        raise KeyError(text)
    def subs(self, min_read=0.55):
        out = []
        for sg, a, b, t, who in self.RAW:
            ch = [[s0, p] for s0, i, p in self.sentences(a, b, t)]
            for k in range(len(ch)): ch[k].append(ch[k + 1][0] if k + 1 < len(ch) else b)
            for ta, p, tb in ch: out.append(dict(a=round(ta - 0.06, 3), b=round(min(tb, b) + 0.25, 3), who=who, text=p, seg=sg))
        for x, y in zip(out, out[1:]):
            x['b'] = min(x['b'], y['a'] - 0.02)
            if x['b'] < x['a'] + min_read: x['b'] = round(x['a'] + min_read, 3); y['a'] = max(y['a'], round(x['b'] + 0.02, 3))
        return out

def build(C, S, extra=None):
    """S: [(start_seconds, name, kind, params)], each shot running to the next start. Writes <chapter>/edit.json."""
    T = Timing(C); shots = []
    for k, (t, n, kind, p) in enumerate(S):
        f0 = int(round(t * FPS)); f1 = int(round(S[k + 1][0] * FPS)) if k + 1 < len(S) else T.NF
        shots.append(dict(i=k, n=n, kind=kind, f0=f0, f1=f1, **p))
    for a, b in zip(shots, shots[1:]): assert b['f0'] > a['f0'], (a['n'], b['n'])
    names = [s['n'] for s in shots]; assert len(set(names)) == len(names), 'shot names must be unique'
    E = dict(id=C.id, fps=FPS, frames=T.NF, shots=shots, subs=T.subs(), **(extra or {}))
    json.dump(E, open(f'{C.dir}/edit.json', 'w'), indent=0)
    L = sorted(((s['n'], s['f1'] - s['f0']) for s in shots), key=lambda x: x[1])
    print(len(shots), 'shots,', T.NF, 'frames; shortest', L[:4], '; subs', len(E['subs'])); return E
