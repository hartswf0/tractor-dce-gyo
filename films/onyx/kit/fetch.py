"""Fetch the chapter's archive picks (picks.json: name -> cineosis-lab shot row) into <work>/clips/<id>.mp4 and write
film/clipinfo.json (w, h, fps, dur). Full clip files are taken whole; shots inside long sources are cut start..end."""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
def main(C):
    def one(r):
        o = C.p('clips', f"{r['id']}.mp4")
        if not os.path.exists(o):
            v = r['video']; src = ['-i', v] if '/clips/' in v else ['-ss', str(r['start']), '-i', v, '-t', str(r['end'] - r['start'])]
            subprocess.run(['ffmpeg', '-v', 'error', '-y'] + src + ['-an', '-c:v', 'libx264', '-crf', '16', o], check=True)
        j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', o], capture_output=True, text=True).stdout)
        s = j['streams'][0]; a, b = s['r_frame_rate'].split('/'); return r['id'], dict(w=s['width'], h=s['height'], fps=round(float(a) / float(b), 3), dur=float(j['format']['duration']))
    rows = {r['id']: r for r in C.picks.values() if not r.get('local')}
    with ThreadPoolExecutor(6) as ex: info = dict(ex.map(one, rows.values()))
    json.dump(info, open(f'{C.dir}/clipinfo.json', 'w'), indent=0); C.info = info; print('clips', len(info))
