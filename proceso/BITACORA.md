# Bitácora del proceso

## Fase 1: investigación documental (17-12-2026, madrugada)

Investigamos su origen, su acento y su léxico en tres líneas paralelas.
- **Resultado:** el informe de `reports/` y las notas de `research_notes/`.
- **Fuentes:** subtítulos de YouTube (5 vídeos largos), 30 clips de Kick y 13 TikToks transcritos con Whisper, y X.
- **Bloqueo:** YouTube bloqueó las descargas a mitad del trabajo con la verificación anti-bot.

## Fase 2: corpus de habla espontánea para imitar su estilo

### Fuentes que se pudieron conseguir

- **Kick, directos completos.** La API solo sirve los 5 directos más recientes de su canal (10–15 de diciembre de 2026, de 6 a 8 horas cada uno). Los anteriores devuelven `NOT_FOUND`. A eso se suma un directo de Westcol del 9 de diciembre (NaviGang día 7) en el que participa él.
  - De cada directo se descargaron 6 tramos de audio: los primeros 25 minutos (casi siempre intro con música) y 5 tramos de 15 minutos repartidos (a la mitad y a 35 min, ¼, ⅜ y ¾ de la duración). Scripts: `vod_dl.sh` y `vod_dl2.sh`.
- **YouTube.** Bloqueado: la IP del servidor recibe un captcha de "tráfico inusual". Se probaron el navegador headless, Invidious, Piped, cobalt y varias webs de transcripción. Todo bloqueado o detrás de un captcha, y los captchas no se intentan saltar.
- **TikTok.** Se descargaron 109 clips de cuentas de fans (@kick.samulx, @samulx1clips, @unpocodesamulx_, @ptg_clips), unos 81 minutos en total. Script: `tt2_dl.sh`.
- **Clips subidos por el usuario.** Seis clips con contexto en pantalla (`datos/transcripciones/clips_usuario/`).

### Transcripción

- **Herramienta:** faster-whisper con el modelo `small` (int8, CPU) y VAD.
- **Prompt inicial:** lleva jerga venezolana y colombiana ("bro, ¿me entiendes?, ya va, pana, chamo, marico, verga, coño, vaina…") para que Whisper escriba bien esas palabras. Script: `vod_tr.py`.
- **Ventaja frente a YouTube:** el audio de Kick no está censurado, así que las groserías aparecen escritas, no como "[ __ ]".

### Separación de voces: quién habla

En los directos de grupo (La Ganga) hablan muchas personas, así que había que separar sus frases de las de los demás.

1. **Primer intento: WavLM (`microsoft/wavlm-base-plus-sv`).** Daba similitudes altas a todo el mundo. Los clips que subió el usuario lo demostraron: en dos de ellos el texto en pantalla dice que quien habla es **Ovy**, y el modelo le daba 0,85–0,92, casi como a Samulx (0,93–0,97). **Se descartó.**
2. **Segundo modelo: ECAPA-TDNN (`speechbrain/spkrec-ecapa-voxceleb`).** Se cargó con un stub de `torchaudio` (`scripts/stub/`) porque no había una versión compatible con torch 2.16.
   - **Referencia de voz:** se construyó con unos 4 minutos de habla limpia suya (TikToks de la nacionalidad, de Maggie y de la visa, y clips de Kick del fútbol, de Calvin Klein y de "hablemos claro").
   - **Calibración:** Samulx da 0,55–0,80; Ovy, −0,03–0,27; otros hablantes en los directos (Westcol y demás), 0,20–0,34; su freestyle sobre una base musical, 0,38–0,51.
3. **Se probaron y descartaron** una referencia adaptada a cada directo y el clustering k-means de voces. Eran inestables con segmentos cortos.
4. **Regla final** (`spk_score.py`): el umbral depende de la duración del segmento.
   - 0,38 si dura 2,5 segundos o más.
   - 0,45 si dura entre 1,5 y 2,5 segundos.
   - 0,52 si dura menos.
   - Se prioriza la precisión sobre la cantidad: ante la duda, la frase no se le atribuye.
5. **Retranscripción de calidad** (`refine.py`, `refine2.py`): los segmentos atribuidos a él se vuelven a transcribir con Whisper `medium` (beam 5).

Todo lo orquesta `master.sh`, que se puede reanudar: cada paso salta los archivos ya hechos.

### Fallo: transcripciones ilegibles y retranscripción completa

- **Aviso del usuario:** fan de Samulx, no reconocía nada de lo que leía. El modelo `small` con audio de grupo ruidoso daba frases sin sentido ("huéscón" por "huevón").
- **Prueba:** los modelos `small`, `medium` y `large-v3-turbo` sobre el mismo fragmento de 2 minutos. **Turbo** fue claramente el mejor y además más rápido que `medium` (≈ 3,7× tiempo real en CPU). Se descartó `refine.py`.
- **Retranscripción de TODO con turbo** (`turbo_tr.py`, beam 5, VAD, prompt con jerga):
  - los 36 tramos de directos de Kick (≈ 8 h);
  - los 109 + 13 TikToks;
  - los 30 clips de Kick;
  - los 6 clips y los 2 vídeos de YouTube que subió el usuario.
- **Etiquetado de hablante** (`tb_score.py`): ECAPA sobre los segmentos de turbo, con la referencia global y una referencia adaptada al dominio (segmentos ≥ 2,5 s con puntuación ≥ 0,55), y los mismos umbrales por duración.
  - Se corrigió un fallo con segmentos de menos de 0,8 s.
  - **Resultado:** 1.099 frases SAMULX, 8.619 OTRO y 3.413 dudosas (??).
- **Organización:** los borradores `small` quedaron en `datos/transcripciones/borrador_small_ilegible/`. Los subtítulos de YouTube no se pudieron retranscribir porque YouTube bloquea la descarga del audio.

## Fase 3: análisis y guía de estilo

- **Corpus:** unas 11.600 palabras atribuidas a Samulx (`datos/transcripciones/samulx_frases_atribuidas.txt`).
- **Análisis:** frecuencias por cada 1.000 palabras de muletillas, diminutivos, groserías, anglicismos y regionalismos, y lectura de unas 330 frases largas suyas con su contexto para entender el humor y la construcción de frases.
- **Resultado:** `guia/guia_estilo_samulx.md`.
- **Límite:** se llegó a 11 vídeos largos, no a los 20 pedidos. Kick solo da los 5 directos más recientes y YouTube bloquea las descargas desde el servidor.

## Fase 4: todos los clips de Kick y análisis de exageraciones

- **Clips de Kick completos:** la API pública `kick.com/api/v2/channels/samulx/clips` (paginada por `cursor`, ordenando por vistas y por fecha) devolvió **1.187 clips** (mayo 2023 – noviembre 2026). Se bajaron con ffmpeg desde su m3u8 (`kc2_dl.sh`), se transcribieron con Whisper large-v3-turbo y se etiquetó quién habla con ECAPA (`kc2_run.sh`, por tandas de 150). Fallaron 14 descargas. En **734** clips hay frases suyas claras.
- **YouTube** sigue bloqueado desde este servidor; se volvió a probar y falló igual.
- **TikToks de fans:** se bajaron 495 más con yt-dlp (`tt3_dl.sh`); se transcriben después de los clips (`tt3_run.sh`).
- **Exageraciones:** se leyeron a mano, clip por clip, todas las frases atribuidas a él (`mkread.py` arma el texto de lectura por fecha y título) y, como red de seguridad, un detector de marcas (`exag.py`: números, "literalmente", totalizadores, superlativos, "hasta…", dramas, ráfagas de repetición). Cada cita usada se buscó en las transcripciones para comprobar su fuente; dos frases que venían de un diálogo inventado se quitaron. Resultado: `guia/exageraciones_samulx.md`.
- **Excluido a propósito:** frases sexuales explícitas y todo lo relacionado con menores.

## Fase 5: análisis completo por dimensiones y carpeta de skills

- **Corpus único** (`an/corpus.py`, en el scratchpad): todas las líneas etiquetadas SAMULX de clips de Kick, directos, TikToks, vídeos de YouTube del usuario y clips del usuario, con etiqueta de fuente y la línea anterior como contexto. **4.527 líneas, unas 60.400 palabras.**
- **Estadísticas por 1.000 palabras** de muletillas, vocativos, arranques y cierres de turno, diminutivos, venezolanismos, colombianismos, groserías, inglés y marcas de emoción, y evolución por año (2022–2026).
- **Correcciones a lo anterior que salieron de los números:** "digo yo" casi no lo dice (2 veces) y "cada quien" poco (11), así que dejan de ser cierres fijos; "yo creo" le sale tres veces más que "yo siento"; "es que", "no sé", "la gente", "mira" y "bueno" son de sus muletillas más frecuentes; "pendejo" no aparece; "menor", "plata" y "huevón" suben en 2026.
- **Lectura de ejemplos por modo:** rabia de juego, rabia de verdad (el clip del 29-06-2026 sobre la ayuda para Venezuela), hype, serio (familia, separación), pena, defensa y coqueteo (dejando fuera lo sexual explícito).
- **Etiquetas revisadas:** en `guia/humor_samulx_profundo.md` la etiqueta [TT] corresponde al vídeo de los lives con Chanty; en las skills se llama [CTC]. Cada cita de las skills se comprobó en las transcripciones.
- **Resultado:** `skills/samulx/`, diez skills con frontmatter (una por tema) y sus `.zip`. Sustituyen a `skills/hablar-como-samulx/`. `CLAUDE.md` importa las diez.
- **TikToks de fans (terminado):** los 495 se transcribieron y etiquetaron (`datos/transcripciones/tiktok_turbo/`, ahora 617 en total). El corpus pasa a 5.481 líneas y unas 74.400 palabras. Las frecuencias apenas se mueven (bro 14,2; o sea 3,9; pues 3,8; ¿me entiendes? 2,8; mierda 1,9; "digo yo" 3 veces; "pendejo" 0), así que las skills mantienen sus cifras y solo se actualiza el tamaño del corpus.
