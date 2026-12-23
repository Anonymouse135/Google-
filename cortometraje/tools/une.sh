#!/bin/bash
# tools/une.sh <carpeta> <banda.wav> <salida.mp4>  : une los planos en orden y pone el sonido
cd "$(dirname "$0")/.."; L=out/$1/lista.txt; : > $L; for i in $(grep -o "T('[0-9a-z]*'" src/film.js | cut -d"'" -f2); do [ -f out/$1/$i.mp4 ] || { echo "falta $i"; exit 1; }; echo "file '$i.mp4'" >> $L; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $L -i $2 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart $3
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames,sample_rate,channels -of compact $3
