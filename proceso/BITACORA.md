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

## Fase 3: análisis y guía de estilo

Pendiente: se completa cuando termine la cadena.
