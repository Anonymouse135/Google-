#!/bin/bash
# Espera a que termine kc2 y luego transcribe + etiqueta los TikToks nuevos en lotes
S=/tmp/claude-0/s/981758925047/scratchpad; cd $S
until grep -q KC2DONE kc2/run.log 2>/dev/null; do sleep 60; done
while true; do
  b=$(ls tt3/*.wav 2>/dev/null | head -150)
  if [ -z "$b" ]; then grep -q TT3DL tt3/run.log && break; sleep 30; continue; fi
  THREADS=4 python3 turbo_tr.py $b >> tt3/tr.log 2>&1
  t=$(for w in $b; do echo ${w%.wav}.tb.txt; done)
  THREADS=4 python3 tb_score.py $t >> tt3/score.log 2>&1
  for w in $b; do [ -f ${w%.wav}.tb.txt ] && rm -f $w; done
  echo "BATCH $(ls tt3/*.tb.labeled.txt 2>/dev/null | wc -l) $(date)" >> tt3/run.log
done
echo "TT3DONE $(date)" >> tt3/run.log
