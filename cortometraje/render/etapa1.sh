#!/bin/bash
# Render reanudable de la etapa 1. Vuelve a correrlo si se corta: no repite cuadros.
cd "$(dirname "$0")/.."; O=build/cuadros
R(){ node render/render.mjs $1 $2 $O/$1 1920 1080 --f $3 --sub ${SUB:-4} --w ${4:-2} </dev/null | grep -v '^[0-9]'; }
(R ficha1 estudio 14:74 1; R ficha2 estudio 14:74 1; R ficha3 estudio 14:74 1; R ficha4 estudio 14:86 1; R camina1 parqueadero 0:120 2) &
(R pelea10 parqueadero 0:240 2; R camina2 parqueadero 0:120 2) & wait; echo COMPLETO
