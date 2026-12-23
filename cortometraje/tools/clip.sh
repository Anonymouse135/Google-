#!/bin/bash
# tools/clip.sh <escena> <plano> <cuadro0> <cuadro1> <ancho> <tramos> [salida]: render por tramos en paralelo y unión sin recomprimir
cd "$(dirname "$0")/.." || exit 1
S=$1;P=$2;A=$3;B=$4;W=$5;N=$6;O=${7:-${S}_$P.mp4};rm -f out/tr_${S}_${P}_*.mp4;L=out/tr_${S}_$P.txt;:>$L
for((i=0;i<N;i++));do a=$((A+(B-A)*i/N));b=$((A+(B-A)*(i+1)/N));f=tr_${S}_${P}_$i.mp4;echo "file '$f'">>$L
node tools/render.mjs clip $S $(python3 -c "print($a/24+1e-6,$b/24+1e-6)") $W $P $f & sleep .7;done;wait
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -c copy out/$O && echo UNIDO out/$O
