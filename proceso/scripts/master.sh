#!/bin/bash
cd /tmp/claude-0/s/981758925047/scratchpad
log=master.log
echo "start $(date)" >> $log
# 1) esperar a que termine la transcripción en curso y reanudar lo que falte
while pgrep -f "vod_tr.py small" >/dev/null; do sleep 30; done
for p in a b c d e f; do python3 vod_tr.py small $p >> vod/tr_resume.log 2>&1; done
echo "vod transcribed $(date)" >> $log
# 2) puntuar voz
python3 spk_score.py $(ls vod/*.[a-f].txt) > vod/spk.log 2>&1
echo "vod scored $(date)" >> $log
# 3) TikTok: transcribir y puntuar
python3 tt2_tr.py small x > tt2/tr.log 2>&1
python3 spk_score.py tt2/[0-9]*.txt > tt2/spk.log 2>&1
echo "tt scored $(date)" >> $log
# 4) retranscribir con medium sus segmentos
python3 refine2.py 0.88 tt2 > tt2/refine.log 2>&1
echo "tt refined $(date)" >> $log
python3 refine.py > vod/refine.log 2>&1
echo "ALLDONE $(date)" >> $log
