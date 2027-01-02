#!/usr/bin/env bash
set -eu
d="${1:-output}"
mkdir -p "$d"
printf '' > "$d/list.txt"
export OPENBLAS_NUM_THREADS=1 LP_NUM_THREADS=8
for run in "0 253" "253 273" "526 320" "846 250" "1096 212" "1308 237" "1545 191" "1736 264" "2000 176" "2176 207"
do
  read -r start count <<< "$run"
  f="$d/take-$start.mp4"
  if [[ ! -f "$f" ]]; then
    OUTPUT="$f.tmp.mp4" python record.py 2112 1188 "$start" "$count" 24
    mv "$f.tmp.mp4" "$f"
  fi
  echo "file 'take-$start.mp4'" >> "$d/list.txt"
done
ffmpeg -v error -f concat -safe 0 -i "$d/list.txt" -i "${SONG:-trance-siren-song.mp3}" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -metadata title='The Sirens · The Odyssey, Book XII' -y "$d/The-Sirens-Trance.mp4"
