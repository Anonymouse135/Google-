#!/bin/bash
# descarga los primeros 25 min y un tramo de 15 min a la mitad de cada VOD, audio mono 16k
cd /tmp/claude-0/s/981758925047/scratchpad/vod
python3 -c "
import json
for v in json.load(open('../vods.json')):
    print(v['video']['uuid'], v['duration']//1000)
" | while read uuid dur; do
  [ -f "$uuid.a.wav" ] && continue
  url=$(yt-dlp -g -f 160p "https://kick.com/samulx/videos/$uuid" 2>/dev/null | head -1)
  [ -z "$url" ] && { echo "FAIL $uuid"; continue; }
  ffmpeg -nostdin -loglevel error -t 1500 -i "$url" -vn -ac 1 -ar 16000 "$uuid.a.wav"
  mid=$(( dur/2 ))
  ffmpeg -nostdin -loglevel error -ss $mid -t 900 -i "$url" -vn -ac 1 -ar 16000 "$uuid.b.wav"
  echo "OK $uuid $(ls -la $uuid.*.wav | wc -l)"
done
echo DONE
