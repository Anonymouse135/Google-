# La maleta — corto 2.5D de 25 s

Escenario 3D (Three.js) con personajes 2D, todo generado por código: sin modelos, fotos ni audios externos.

    npm i
    node audio.mjs                       # crea audio.wav
    node render.mjs frames 1920 all      # 1500 cuadros a 60 fps (requiere playwright)
    ffmpeg -framerate 60 -i frames/f%04d.png -i audio.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k la-maleta.mp4

- `src/world.js` bosque, lago, cielo, fogata · `src/post.js` niebla, enfoque, color
- `src/nico.js`, `src/friends.js` actuación de cada personaje · `src/cast.js` los integra al 3D
- `src/shots.js` cámaras y tomas · `audio.mjs` música y efectos
