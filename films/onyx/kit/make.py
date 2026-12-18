#!/usr/bin/env python3
"""ONYX film kit -- one entry point for every step of a chapter film.

  python3 films/onyx/kit/make.py films/onyx/M-12/film <step> [args]

steps, in order:
  find queries.json [N]   archive search by words / storyboard panels -> <work>/found.json + contact sheets
  sheets [names..]        contact sheets again
  fetch                   download picks.json clips -> <work>/clips, write clipinfo.json
  voice                   assemble the chapter's voice (each round's voice.wav at its timeline start)
  edit                    run the chapter's edit.py (shot list + subtitle cues) -> film/edit.json
  render [names..|missing] render shots (all, only these, or only those with no file yet) -> <work>/shots
  review out.jpg names..  three frames per shot, for checking
  strip out.jpg ids..     eight frames across archive shots (ids or pick names), for choosing c0
  compose                 shots + subtitles + name tags -> <work>/out/film_v.mp4
  mix                     voice + rooms + hits -> <work>/out/mix.wav (measured)
  mux                     picture + sound -> <work>/out/<M>_film.mp4 (master) and <M>_web.mp4 (web)
  board                   storyboard_vs_film.jpg (chapter.json board_times)
  packet k                a blind critic's packet -> <work>/crit<k>
  all                     voice edit render compose mix mux board
"""
import sys, os, subprocess, runpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cfg
def mux(C):
    v, a = C.p('out', 'film_v.mp4'), C.p('out', 'mix.wav'); m, w = C.p('out', f'{C.id}_film.mp4'), C.p('out', f'{C.id}_web.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-i', a, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', m], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', m, '-c:v', 'libx264', '-crf', '28', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', w], check=True)
    for p in (m, w): print(p, round(os.path.getsize(p) / 1e6, 1), 'MB')
def main():
    C = cfg.load(sys.argv[1]); step = sys.argv[2]; args = sys.argv[3:]
    steps = ['voice', 'edit', 'render', 'compose', 'mix', 'mux', 'board'] if step == 'all' else [step]
    for s in steps:
        print('==', s, flush=True)
        if s == 'find': import find; find.main(C, args[0], int(args[1]) if len(args) > 1 else 24)
        elif s == 'sheets': import sheets; sheets.main(C, args or None)
        elif s == 'fetch': import fetch; fetch.main(C)
        elif s == 'voice': import timing; v = timing.voice(C); print('voice', len(v) / cfg.SR, 's')
        elif s == 'edit': sys.argv = [f'{C.dir}/edit.py', C.dir]; runpy.run_path(f'{C.dir}/edit.py', run_name='__main__')
        elif s == 'render': import render; render.main(C, set(args) if step != 'all' else set())
        elif s == 'review': import review; review.main(C, args[0], args[1:])
        elif s == 'strip': import strip; strip.main(C, args[0], args[1:])
        elif s == 'compose': import compose; compose.main(C)
        elif s == 'mix': import mix; mix.main(C)
        elif s == 'mux': mux(C)
        elif s == 'board': import board; board.main(C)
        elif s == 'packet': import packet; packet.main(C, args[0])
        else: raise SystemExit(f'unknown step {s}')
if __name__ == '__main__': main()
