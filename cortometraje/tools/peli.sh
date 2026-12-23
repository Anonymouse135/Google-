#!/bin/bash
# tools/peli.sh <ancho> <fps> <carpeta> [ids]  : renderiza todos los planos en 3 procesos; retoma donde quedó (salta los ya hechos)
cd "$(dirname "$0")/.."; W=$1; F=$2; D=$3; IDS=${4:-$(grep -o "T('[0-9a-z]*'" src/film.js | cut -d"'" -f2 | tr '\n' ' ')}
echo $IDS | tr ' ' '\n' | xargs -P3 -I{} node tools/render.mjs film $W $F $D {}
