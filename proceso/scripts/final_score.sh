#!/bin/bash
cd /tmp/claude-0/s/981758925047/scratchpad
REBUILD=1 python3 tb_score.py $(ls vod/*.tb.txt tt2/*.tb.txt) > final_score.log 2>&1
echo FINALSCORED >> final_score.log
