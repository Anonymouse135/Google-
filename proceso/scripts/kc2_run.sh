#!/bin/bash
# Descarga (4 en paralelo) y transcribe por lotes con turbo + etiquetado de voz; borra el wav al terminar
S=/tmp/claude-0/s/981758925047/scratchpad; cd $S
log=kc2/run.log; echo "START $(date)" >> $log
( cut -f1,2 kc2/list.tsv | xargs -P 4 -n 2 kc2/dl.sh ; echo "DLDONE $(date)" >> $log ) &
while true; do
  b=$(ls kc2/*.wav 2>/dev/null | grep -v tmp | head -150)
  if [ -z "$b" ]; then grep -q DLDONE $log && break; sleep 30; continue; fi
  THREADS=4 python3 turbo_tr.py $b >> kc2/tr.log 2>&1
  t=$(for w in $b; do echo ${w%.wav}.tb.txt; done)
  THREADS=4 python3 tb_score.py $t >> kc2/score.log 2>&1
  for w in $b; do [ -s ${w%.wav}.tb.labeled.txt ] || [ -f ${w%.wav}.tb.txt ] && rm -f $w; done
  echo "BATCH $(ls kc2/*.tb.labeled.txt 2>/dev/null | wc -l) $(date)" >> $log
done
echo "KC2DONE $(date)" >> $log
