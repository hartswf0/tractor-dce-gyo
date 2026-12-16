#!/usr/bin/env python3
"""tools/onyx/sheet.py VIDEO.mp4 [--n 24] [--cols 6] [--from s] [--to s] [--out sheet.jpg] [--w 2400]
A contact sheet of evenly spaced frames, each stamped with its time, for looking at a render without playing it."""
import sys, subprocess, argparse, json, math
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--n', type=int, default=24); ap.add_argument('--cols', type=int, default=6)
ap.add_argument('--from', dest='a', type=float, default=0); ap.add_argument('--to', dest='b', type=float); ap.add_argument('--out'); ap.add_argument('--w', type=int, default=2400)
a = ap.parse_args(); d = float(json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', a.video]))['format']['duration'])
b = min(a.b or d, d); step = (b - a.a) / a.n; out = a.out or a.video.rsplit('.', 1)[0] + '_sheet.jpg'; cw = a.w // a.cols; rows = math.ceil(a.n / a.cols)
vf = f"fps=1/{step:.5f}:start_time={a.a + step / 2:.4f},scale={cw}:-2,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf:text='%{{pts\\:hms}}':x=8:y=8:fontsize={max(14, cw // 22)}:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4,tile={a.cols}x{rows}"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a.a), '-to', str(b), '-copyts', '-i', a.video, '-vf', vf, '-frames:v', '1', '-q:v', '4', out], check=True); print(out)
