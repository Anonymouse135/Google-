#!/bin/bash
# Une los cuadros de la etapa 1 con el sonido y comprueba el resultado.
cd "$(dirname "$0")/../build"; : > lista.txt
for s in ficha1:14:74 ficha2:14:74 ficha3:14:74 ficha4:14:86 camina1:0:120 camina2:0:120 pelea10:0:240; do IFS=: read n a b <<<"$s"; for((i=a;i<b;i++)); do f=$(printf "cuadros/%s/c%05d.jpg" $n $i); [ -f $f ] || { echo "falta $f"; exit 1; }; echo "file '$f'" >> lista.txt; done; done
ffmpeg -v error -y -r 24 -f concat -safe 0 -i lista.txt -i etapa1.wav -c:v libx264 -preset medium -crf ${CRF:-23} -pix_fmt yuv420p -r 24 -c:a aac -b:a 192k -movflags +faststart -shortest ../entregas/etapa1_prueba_de_actores.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames,duration -of compact ../entregas/etapa1_prueba_de_actores.mp4; ls -la ../entregas
