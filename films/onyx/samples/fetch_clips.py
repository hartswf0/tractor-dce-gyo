#!/usr/bin/env python3
"""Fetch a sample's archive clips (cineosis-lab shots) into <sample>/clips/ at 480p, no audio.
Usage: python3 films/onyx/samples/fetch_clips.py films/onyx/samples/M-12-slab"""
import json, os, subprocess, sys
d = sys.argv[1]; os.makedirs(f'{d}/clips', exist_ok=True)
for r in json.load(open(f'{d}/clips.json')):
    o = f"{d}/clips/{r['id']}.mp4"
    if not os.path.exists(o):
        v = r['video']; src = ['-i', v] if '/clips/' in v else ['-ss', str(r['start']), '-i', v, '-t', str(r['end'] - r['start'])]
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + src + ['-vf', 'scale=-2:480', '-an', '-c:v', 'libx264', '-crf', '18', o], check=True)
        print('fetched', o)
