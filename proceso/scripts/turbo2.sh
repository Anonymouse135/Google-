#!/bin/bash
cd /tmp/claude-0/s/981758925047/scratchpad
while ! grep -q TURBODONE turbo.log; do sleep 60; done
python3 turbo_tr.py $(ls audio/*.wav ttaudio/*.wav up/*.wav) >> turbo2.log 2>&1
python3 tb_score.py $(ls audio/*.tb.txt ttaudio/*.tb.txt up/*.tb.txt) >> turbo2.log 2>&1
echo "TURBO2DONE $(date)" >> turbo2.log
