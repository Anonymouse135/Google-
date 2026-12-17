# Transcripciones

| Carpeta | Calidad | Qué es |
|---|---|---|
| `youtube_videos_usuario/` | **Buena** (Whisper large-v3-turbo) | Los 2 vídeos de su canal de YouTube que subió el usuario: "Recordando los mejores momentos del pasado" y "El mejor conquistando en lives de TikTok" (con Chanty). Cada línea va etiquetada con quién habla. |
| `kick_directos_turbo/` | **Buena** (Whisper large-v3-turbo) | Tramos de 15 min de 6 directos de Kick (NaviGang, 9–15 dic 2026), etiquetados por hablante. |
| `borrador_small_ilegible/` | **Mala, no leer** | Primeros borradores (directos, clips de Kick y TikTok) con Whisper "small". Solo sirvió para localizar quién habla y cuándo. Queda como registro del proceso. |
| `youtube_subtitulos/` | Media | Subtítulos automáticos de YouTube de 5 vídeos. Las groserías salen censuradas como "[ __ ]". |
| `tiktok_turbo/` | **Buena** (turbo) | 122 TikToks de cuentas de fans, etiquetados por hablante. |
| `kick_clips_turbo/` | **Buena** (turbo) | 30 clips de Kick. |
| `clips_usuario_turbo/` | **Buena** (turbo) | Los 6 clips cortos que subió el usuario. |
| `clips_usuario/clips_subidos.txt` | Manual | Los mismos 6 clips con el contexto de pantalla (quién habla y en qué situación). |
| `samulx_frases_atribuidas.txt` | Buena | Solo las frases atribuidas a Samulx: el corpus del análisis, unas 11.600 palabras. |

## Etiquetas de hablante

- `SAMULX`: el modelo de voz (ECAPA) lo reconoce como Samulx con buena confianza.
- `OTRO`: claramente otra persona.
- `??`: no se sabe; suele ser una frase muy corta o con varias voces a la vez.

El etiquetado es automático y puede fallar, sobre todo en frases cortas o cuando hablan varios a la vez.
