#!/bin/bash
# descarga el audio de un clip de Kick a wav 16k mono
cd /tmp/claude-0/s/981758925047/scratchpad/kc2
id=$1; url=$2
[ -s "$id.wav" ] && exit 0
[ -s "$id.tb.labeled.txt" ] && exit 0
timeout 180 ffmpeg -nostdin -loglevel error -y -i "$url" -vn -ac 1 -ar 16000 "$id.tmp.wav" && mv "$id.tmp.wav" "$id.wav" || { rm -f "$id.tmp.wav"; echo "FAIL $id" >> dl_fail.log; }
