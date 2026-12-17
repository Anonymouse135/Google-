# Transcripciones

| Carpeta | Calidad | Qué es |
|---|---|---|
| `youtube_videos_usuario/` | **Buena** (Whisper large-v3-turbo) | Los 2 vídeos de su canal de YouTube que subió el usuario: "Recordando los mejores momentos del pasado" y "El mejor conquistando en lives de TikTok" (con Chanty). Cada línea va etiquetada con quién habla. |
| `kick_directos_turbo/` | **Buena** (se está generando) | Tramos de 15 min de 6 directos de Kick (NaviGang, 9–15 dic 2026), etiquetados por hablante. |
| `borrador_small_ilegible/` | **Mala, no leer** | Primer borrador de los directos con Whisper "small". Solo sirvió para localizar quién habla y cuándo. Queda como registro del proceso. |
| `youtube_subtitulos/` | Media | Subtítulos automáticos de YouTube de 5 vídeos. Las groserías salen censuradas como "[ __ ]". |
| `kick_clips/`, `tiktok/`, `clips_usuario/` | Media | Clips cortos. |

## Etiquetas de hablante

- `SAMULX`: el modelo de voz (ECAPA) lo reconoce como Samulx con buena confianza.
- `OTRO`: claramente otra persona.
- `??`: no se sabe; suele ser una frase muy corta o con varias voces a la vez.

El etiquetado es automático y puede fallar, sobre todo en frases cortas o cuando hablan varios a la vez.
