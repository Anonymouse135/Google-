#!/bin/bash
# pelicula.sh salida ancho alto sub trabajadores [escenas...]  · por escenas, reanudable
cd "$(dirname "$0")/.."; O=$1 W=$2 H=$3 SUB=$4 N=$5; shift 5; E=("$@"); [ ${#E[@]} = 0 ] && E=(c1 c2 c3 c4 c5 c6 c7 c8 c9a c9b c10 c11 c12 pelea10 c13b c14 c15a c15b)
for e in "${E[@]}"; do r=$(python3 -c "
import json;J=json.load(open('build/$e.json'));print(J.get('set') or 'parqueadero',round(J['dur']*24))"); set -- $r
 for i in 1 2 3; do node render/render.mjs $e $1 "$O/$e" $W $H --f 0:$2 --sub $SUB --dof ${DOF:-0} --w $N | grep -v s/cuadro; [ $(ls "$O/$e" | grep -c 'jpg$') -ge $2 ] && break; done; echo "$e $(ls "$O/$e" | grep -c 'jpg$')/$2"; done; echo FIN
