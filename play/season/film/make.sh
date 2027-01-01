#!/bin/bash
# make.sh ep [ep ...] : pictures, sound, the two together, a still and a small picture. slow: about an hour each on a computer with no graphics card
set -e; cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; F=../films; mkdir -p $F; T=${TMP_FILMS:-$(mktemp -d)}; mkdir -p "$T"
AT=(0 42.93 36.42 14.34 37.3 39.38 24.97 45.6 13.46 9.5 20.05 11.08 30.12 14.39)
for n in "$@"; do k=$(printf %02d $n)
 [ -s "$T/p$k.mp4" ] && [ -e "$T/p$k.ok" ] || { node render.cjs $n "$T/p$k.mp4" ${W:-1440} ${H:-1080} ${FINE:-2} ${CRF:-17}; touch "$T/p$k.ok"; }
 node sound.cjs $n "$T/s$k.wav" $F/e$k.json
 # even loudness across the season, and no peak over the line
 G=$(ffmpeg -hide_banner -i "$T/s$k.wav" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "import sys,json;t=sys.stdin.read();j=json.loads(t[t.rindex('{'):]);print('measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s'%(j['input_i'],j['input_tp'],j['input_lra'],j['input_thresh'],j['target_offset']))")
 ffmpeg -v error -y -i "$T/p$k.mp4" -i "$T/s$k.wav" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11:$G:linear=true,aresample=48000" -c:a aac -b:a 128k -ac 1 -shortest -movflags +faststart $F/e$k.mp4
 ffmpeg -v error -y -ss ${AT[$n]} -i $F/e$k.mp4 -frames:v 1 -vf scale=960:720 -q:v 3 $F/e$k.jpg; ffmpeg -v error -y -i $F/e$k.jpg -vf scale=224:168 -quality 82 $F/e$k.webp; ls -la $F/e$k.mp4; done
