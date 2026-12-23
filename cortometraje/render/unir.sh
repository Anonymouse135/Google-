#!/bin/bash
# unir.sh carpeta salida.mp4 [crf]  · junta las escenas en orden, comprueba que no falte ningún cuadro y pone el sonido
cd "$(dirname "$0")/.."; python3 - "$1" <<'P' || exit 1
import sys,json,os
O=sys.argv[1]; L=[]; mal=0
for e in 'c1 c2 c3 c4 c5 c6 c7 c8 c9a c9b c10 c11 c12 pelea10 c13b c14 c15a c15b'.split():
    n=round(json.load(open(f'build/{e}.json'))['dur']*24)
    for i in range(n):
        f=os.path.abspath(f'{O}/{e}/c{i:05d}.jpg')
        if not os.path.exists(f) or os.path.getsize(f)<500: print('falta',e,i); mal+=1
        L.append(f"file '{f}'\nduration {1/24:.10f}")
open('build/lista.txt','w').write('\n'.join(L)+'\n'); print(len(L),'cuadros, faltan',mal); sys.exit(mal>0)
P
sed -n "s/^file '\(.*\)'/\1/p" build/lista.txt | xargs cat | ffmpeg -y -v error -f image2pipe -framerate 24 -c:v mjpeg -i - -i build/pelicula.wav -map 0:v -map 1:a -frames:v 8640 -t 360 -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -preset medium -crf ${3:-20} -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart "$2" && ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames,duration,sample_rate -show_entries format=duration,size -of default=nw=1 "$2"
