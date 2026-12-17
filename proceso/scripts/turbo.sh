#!/bin/bash
cd /tmp/claude-0/s/981758925047/scratchpad
echo "turbo start $(date)" >> turbo.log
python3 turbo_tr.py $(ls vod/*.[bcdef].wav) >> turbo.log 2>&1
echo "vod bcdef done $(date)" >> turbo.log
python3 turbo_tr.py $(ls tt2/*.wav) >> turbo.log 2>&1
echo "tt2 done $(date)" >> turbo.log
python3 turbo_tr.py $(ls vod/*.a.wav) >> turbo.log 2>&1
echo "vod a done $(date)" >> turbo.log
REBUILD=1 python3 tb_score.py $(ls vod/*.tb.txt tt2/*.tb.txt) >> turbo.log 2>&1
echo "TURBODONE $(date)" >> turbo.log
