#!/bin/bash
# NODE_PATH=$(npm root -g) bash all.sh OUT [films]     pictures, sound, one mp4 for each film
cd "$(dirname "$0")"; O=${1:?where to put them}; shift; F=${*:-table layers shelf sofa room}; mkdir -p $O; node render.cjs $O tl
job(){ node render.cjs $O video $1 $2 $3; }; export -f job; export O
for f in $F; do n=$(python3 -c "import json;print(round(json.load(open('$O/$f.json'))['meta']['dur']*30))"); h=$((n/2)); echo "$f 0 $h"; echo "$f $h $n"; done | xargs -P 4 -L 1 bash -c 'job $0 $1 $2'
for f in $F; do node render.cjs $O sound $f; ls $O/$f-*.mp4 | sort -t- -k2 -V | sed "s/.*/file '&'/" > $O/$f.txt
 # louder in small steps until the limited sound measures -14
 G=$(python3 - $O/$f.pcm <<'P'
import subprocess,sys,json
g=4.0
for _ in range(7):
    t=subprocess.run(['ffmpeg','-hide_banner','-f','s16le','-ar','48000','-ac','2','-i',sys.argv[1],'-af',f'volume={g}dB,alimiter=limit=0.8:level=false:attack=2:release=60,loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr
    d=-14-float(json.loads(t[t.rindex('{'):])['input_i']); g+=d*1.15
    if abs(d)<.15: break
print(round(g,2))
P
)
 ffmpeg -y -loglevel error -f concat -safe 0 -i $O/$f.txt -f s16le -ar 48000 -ac 2 -i $O/$f.pcm -af "volume=${G}dB,alimiter=limit=0.8:level=false:attack=2:release=60" -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest $O/$f.mp4; rm "${O:?}/$f"-*.mp4 "${O:?}/$f.pcm" "${O:?}/$f.txt"; done
