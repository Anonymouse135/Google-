#!/bin/bash
cd /tmp/claude-0/s/981758925047/scratchpad/vod
python3 -c "
import json
for v in json.load(open('../vods.json'))[:5]:
    print(v['video']['uuid'], v['duration']//1000)
" > list.txt
echo "01a25c99-3450-738b-aa68-0def6bfd2527 30840 westcol" >> list.txt
while read uuid dur ch; do
  ch=${ch:-samulx}
  url=$(yt-dlp -g -f 160p "https://kick.com/$ch/videos/$uuid" 2>/dev/null | head -1)
  [ -z "$url" ] && url=$(yt-dlp -g -f "worst" "https://kick.com/$ch/videos/$uuid" 2>/dev/null | head -1)
  [ -z "$url" ] && { echo "FAIL $uuid"; continue; }
  for frac in c:2100 d:$((dur/4)) e:$((dur*3/4)) f:$((dur*3/8)); do
    tag=${frac%%:*}; ss=${frac##*:}
    [ -f "$uuid.$tag.wav" ] || ffmpeg -nostdin -loglevel error -ss $ss -t 900 -i "$url" -vn -ac 1 -ar 16000 "$uuid.$tag.wav"
  done
  echo "OK $uuid"
done < list.txt
echo DONE
