# Cortometraje: mi primer viaje solo

Animación 2.5D hecha por código (Three.js + dibujo 2D propio) con banda sonora sintetizada. 1920×1080, 60 fps, 2:14.

## Volver a generar el video

```bash
npm install
g++ -O3 -march=native -pthread bake/bake.cpp -o bake/bake
for e in hayuelos calle26 eldorado salidas migracion tiendas pista cabina montreal yul llegadas nieve; do node tools/render.mjs bake $e 44; done
node tools/render.mjs sonidos                 # tiempos de pasos y montaje para el sonido
python3 tools/banda.py out/banda.wav          # música y efectos
tools/peli.sh 1920 60 final                   # todos los planos (retoma donde quedó)
tools/une.sh final out/banda.wav out/pelicula.mp4
```

Para rehacer un solo plano, borra `out/final/<id>.mp4` y ejecuta `tools/peli.sh 1920 60 final <id>`.

## Dónde está cada cosa

- `src/film.js`: orden y duración de los planos.
- `src/scenes/<lugar>.js`: escenario, luz y cámara. `src/scenes/*_act.js`: la actuación de cada persona.
- `tools/banda.py`: música y mezcla. `tools/sonido.py`: instrumentos y efectos.
- Pruebas: `node tools/render.mjs unicos` (nadie repite actuación) y `node tools/render.mjs auditoria` (los pies no resbalan).

Para hacer otro video con esta técnica, usa `PROMPT_TECNICA.md`.
