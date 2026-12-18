"""Chapter context for the ONYX film kit.

A chapter's film lives in films/onyx/<M>/film/ (code and small data, in git). Its heavy work files -- archive clips,
rendered shots, the mix -- live in a work folder outside git (chapter.json "work", default ~/.onyx-work/<M>).
Every kit script is run as:  python3 films/onyx/kit/make.py films/onyx/<M>/film <step> [args]
"""
import json, os, sys, glob
KIT = os.path.dirname(os.path.abspath(__file__)); ONYX = os.path.dirname(KIT); REPO = os.path.dirname(os.path.dirname(ONYX))
FPS, W, H, SR = 24, 1280, 720, 48000

class Chapter:
    def __init__(self, d):
        self.dir = os.path.abspath(d); self.cfg = json.load(open(f'{self.dir}/chapter.json'))
        self.id = self.cfg['id']; self.src = f'{ONYX}/{self.id}'          # the chapter's rounds: TITLE R0.. DEC, seg.json + voice.wav
        b = self.cfg.get('board') or glob.glob(f"{REPO}/media/ch{int(self.id.split('-')[1]):02d}_*")[0]
        self.board = b if os.path.isabs(b) else f'{REPO}/{b}'
        self.work = os.path.expanduser(self.cfg.get('work', f'~/.onyx-work/{self.id}'))
        for s in ('clips', 'shots', 'out', 'sheets', 'thumbs'): os.makedirs(f'{self.work}/{s}', exist_ok=True)
        self.timeline = json.load(open(f'{self.src}/timeline.json'))
        self.picks = json.load(open(f'{self.dir}/picks.json')) if os.path.exists(f'{self.dir}/picks.json') else {}
        ip = f'{self.dir}/clipinfo.json'; self.info = json.load(open(ip)) if os.path.exists(ip) else {}
        self.speakers = self.cfg['speakers']          # name -> {"rgb": [r,g,b], "font": "serif-italic"|"sans-bold", "tone": "cool"|"warm"}
    def edit(self): return json.load(open(f'{self.dir}/edit.json'))
    def p(self, *a): return os.path.join(self.work, *a)

def load(d): return Chapter(d)
