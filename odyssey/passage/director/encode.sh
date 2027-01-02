#!/usr/bin/env bash
set -euo pipefail
d="${1:-output}"
mkdir -p "$d"
for start in 0 253 526 846 1096 1308 1545 1736 2000 2176; do
  f="$d/take-$start.mp4"
  until test -f "$f"; do sleep 3; done
  ffmpeg -nostdin -loglevel error -i "$f" -map 0:v -bsf:v h264_mp4toannexb -c:v copy -f h264 -
done | nice ffmpeg -loglevel error -threads 2 -framerate 24 -f h264 -i pipe:0 -i "${SONG:-trance-siren-song.mp3}" -map 0:v -map 1:a -vf 'scale=1280:720:flags=lanczos,format=yuv420p' -filter_threads 1 -c:v libx264 -profile:v high -level 4.0 -preset fast -g 48 -crf 21 -maxrate 3900k -bufsize 6400k -colorspace bt709 -color_primaries bt709 -color_trc bt709 -threads 2 -c:a aac -b:a 192k -movflags +faststart -metadata title='The Sirens · The Odyssey, Book XII' -progress "$d/web-progress" -y "$d/sirens.mp4"
