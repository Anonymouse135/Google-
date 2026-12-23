#!/bin/bash
# revisar tomas: tools/ver.sh <escena> <muestras de horneado|0> <columnas> <ancho> "plano t1,t2" "plano t1" ...
# hornea (si se pide), saca los cuadros en paralelo y arma out/hojat.png. Falla si algún cuadro no salió.
cd "$(dirname "$0")/.."; esc=$1; spp=$2; col=$3; w=$4; shift 4; rm -f out/v_*.png out/hojat.png
[ "$spp" != 0 ] && { timeout 170 node tools/render.mjs bake $esc $spp > /tmp/bake_$esc.log 2>&1 || { grep -m3 -i "error" /tmp/bake_$esc.log; exit 1; }; tail -1 /tmp/bake_$esc.log; }
for q in "$@"; do set -- $q; echo "still $esc $2 $w $1 v_$1.png"; done | xargs -P3 -L1 timeout 100 node tools/render.mjs > /tmp/ver.log 2>&1 || grep -m4 -A3 "Error" /tmp/ver.log
F=(); for q in "$@"; do set -- $q; n=$(tr ',' '\n' <<<"$2" | wc -l); if [ $n = 1 ]; then F+=("out/v_$1.png"); else for t in ${2//,/ }; do t=$(node -p "+'$t'"); F+=("out/v_$1_$t.png"); done; fi; done
python3 tools/hoja.py out/hojat.png $col $((1920/col)) "${F[@]}"
