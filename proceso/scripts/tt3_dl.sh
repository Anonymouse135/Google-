#!/bin/bash
cd /tmp/claude-0/s/981758925047/scratchpad/tt3
u=$1; id=$(basename "$u")
[ -f "$id.wav" ] || [ -f "$id.tb.txt" ] && exit 0
timeout 120 yt-dlp -q -f "worst" -o "$id.%(ext)s" --write-info-json "$u" >/dev/null 2>&1
f=$(ls $id.* 2>/dev/null | grep -vE "json|wav" | head -1)
[ -n "$f" ] && ffmpeg -nostdin -loglevel error -y -i "$f" -vn -ac 1 -ar 16000 "$id.wav" && rm -f "$f" || echo "FAIL $u" >> fail.log
