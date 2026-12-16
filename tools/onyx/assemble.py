#!/usr/bin/env python3
"""tools/onyx/assemble.py ID [--film] — the playlist of one film, and with --film the whole film as one MP4.

Writes films/onyx/ID/play.json: every segment in order, with the swarm round (round.mp4) where one has been made and the
house storyboard otherwise. With --film it renders any missing storyboard segment (base.mp4, not committed) and joins all
segments into films/onyx/ID/film.mp4: video streams copied, audio rebuilt from the segment WAVs so there is no gap at joins."""
import sys, json, subprocess, wave
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]
def main(fid, film):
    D = REPO / 'films' / 'onyx' / fid; T = json.load(open(D / 'timeline.json')); C = json.load(open(REPO / 'onyx-scion.json')); F = next(f for f in C['films'] if f['id'] == fid); segs = []
    for s in T['segments']:
        sd = D / s['seg']; run = json.load(open(sd / 'run.json')) if (sd / 'run.json').exists() and (sd / 'round.mp4').exists() else None
        crit = json.load(open(sd / 'critic.json')) if (sd / 'critic.json').exists() else None; r = next((r for r in F['rounds'] if r['n'] == ('D' if s['seg'] == 'DEC' else s['seg'])), None)
        segs.append(dict(seg=s['seg'], name=s['name'], t0=s['t0'], duration=s['duration'], made='swarm' if run else 'storyboard', video=f"{s['seg']}/round.mp4" if run else None,
                         swarm=run and run.get('swarm'), swarm_title=run and run.get('swarm_title'), status=run and run.get('status'), verdict=crit and crit.get('verdict'), cast=r and r['swarms'], mode=r and r['mode']))
    json.dump(dict(film=fid, title=' vs '.join(F['fighters']), duration=T['duration'], fps=T['fps'], segments=segs, film_mp4=(D / 'film.mp4').exists() or film,
                   swarm_rounds=sum(s['made'] == 'swarm' for s in segs)), open(D / 'play.json', 'w'), indent=1)
    print(fid, 'play.json:', sum(s['made'] == 'swarm' for s in segs), 'swarm rounds of', len(segs), 'segments')
    if not film: return
    vids, wavs = [], []
    for s in segs:
        sd = D / s['seg']; v = sd / 'round.mp4'
        if s['made'] != 'swarm':
            v = sd / 'base.mp4'
            if not v.exists(): subprocess.run(['node', str(REPO / 'tools/onyx/render.mjs'), str(sd), '--scene', 'baseline', '--out', 'base.mp4', '--crf', '27'], check=True)
        a = sd / 'round.wav' if (s['made'] == 'swarm' and (sd / 'round.wav').exists()) else sd / 'voice.wav'; vids.append(v); wavs.append(a)
    lst = D / '_concat.txt'; lst.write_text(''.join(f"file '{v}'\n" for v in vids)); out = wave.open(str(D / '_all.wav'), 'wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(24000)
    for a, s in zip(wavs, segs):   # every segment's audio, made exactly as long as its picture, as 24 kHz mono
        n = int(round(s['duration'] * 24000)); pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(a), '-f', 's16le', '-ac', '1', '-ar', '24000', '-'], capture_output=True, check=True).stdout
        pcm = pcm[:n * 2] + b'\0' * max(0, n * 2 - len(pcm)); out.writeframes(pcm)
    out.close()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(D / '_all.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', str(D / 'film.mp4')], check=True)
    lst.unlink(); (D / '_all.wav').unlink(); d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(D / 'film.mp4')]))
    print(fid, 'film.mp4 %.1fs (timeline %.1fs) %.1f MB' % (d, T['duration'], (D / 'film.mp4').stat().st_size / 1e6))
if __name__ == '__main__':
    film = '--film' in sys.argv
    for x in [a for a in sys.argv[1:] if not a.startswith('--')]: main(x, film)
