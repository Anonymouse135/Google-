#!/bin/bash
# puntúa de forma incremental (1 hilo) los .tb.txt ya terminados; los embeddings quedan en caché para la pasada final
cd /tmp/claude-0/s/981758925047/scratchpad
while ! grep -q "vod a done" turbo.log; do
  for f in vod/*.tb.txt tt2/*.tb.txt; do
    [ -f "$f" ] || continue
    [ -f "${f%.tb.txt}.tb.emb.npz" ] && continue
    THREADS=1 python3 tb_score.py "$f" >> inc_score.log 2>&1
  done
  sleep 60
done
