# Prompt maestro: cortometraje animado 2.5D hecho por código

Cómo usarlo: copia todo lo que está debajo de la línea, llena los [CORCHETES], adjunta tus fotos y pégalo en una sesión nueva de Claude Code abierta en el mismo repositorio.

---

Crea un cortometraje animado 2.5D sobre: [HISTORIA EN UNA O DOS FRASES].

Ya hice uno con esta técnica. El motor está en este repositorio, rama `claude/confident-cray-d8ezwp`, carpeta `cortometraje/`. Antes de empezar lee `README.md`, `GUION.md`, `src/act.js`, `src/chars.js`, `src/film.js` y una escena completa (`src/scenes/tiendas.js` con `tiendas_act.js`). Reutiliza el motor y las herramientas. Los personajes, lugares, actuaciones, cámaras y música se crean de nuevo. Trabaja en una carpeta nueva, `[NOMBRE_CORTO]/`, sin modificar el video anterior.

## 1. LO QUE QUIERO

**Formato:** entre [1:50] y [2:20], horizontal, 1920x1080, 60 fps, MP4 con audio.
**Tono:** [ej. cómico e intrigante, tierno al final].
**Textos:** [sin textos: todo se entiende con imagen y sonido; solo letreros reales de cada lugar / con textos en español].
**No mencionar:** [nombres, fechas, etc.].

**Regla principal:** no inventes hechos, nombres, datos ni diálogos importantes. Puedes crear gestos y detalles visuales. Si falta algo que cambie la historia, pregúntame antes.

**Personajes** (idénticos en todas las escenas):
- [ROL]: edad, pelo, ropa, accesorios. Personalidad: [...]. Cómo camina y qué hace cuando está nervioso: [...]. Fotos adjuntas: [sí/no].
- [ROL]: ...
- [ANIMAL]: raza, color, carácter, quién lo lleva y cómo.

**Gente de fondo:** cantidad creíble según el lugar y la hora: familias, parejas y gente sola, cada uno con diseño, objetos y actividad propios. Sin clones.

**Lugares reales:** [LISTA]. **Datos fijos:** [época, vehículos, objetos importantes].

**Guion:**
1. [LUGAR | HORA | COLOR DEL CIELO]
   - Qué pasa:
   - Quién está, dónde y qué lleva en las manos:
   - Emoción o chiste:
   - Música y efectos:
2. ...

**Clímax:** [...]  **Final y sensación que debe dejar:** [...]

## 2. ESTILO VISUAL

- Fondos: escenarios 3D hechos por código, realistas y reconocibles. Vidrio, metal, piso pulido con reflejos, asfalto, nieve. Luz cinematográfica, sombras suaves, niebla y profundidad de campo. Nunca fotos como fondo.
- Personas, animales y lo que usan: dibujos 2D de palitos muy bien hechos. Línea negra limpia y uniforme, cabeza redonda, color plano.
- Caras de caricatura simple: ojos de punto, nariz de un trazo, boca de una línea. Solo un poquito realistas: tono de piel suave y pelo con mechones. Si se pasa de realista, da miedo.
- El contraste entre mundo realista y gente de palitos es la gracia. Debe verse intencional.
- En cada escena hay objetos DELANTE de los personajes: columnas, mostradores, sillas, otras personas. Sombra de contacto, sombra proyectada, reflejo en pisos brillantes y tinte según la luz del lugar.
- Cámara suave, con parallax visible. Los planos 2D nunca se ven de canto.
- El cielo corresponde a la hora real de cada escena. Si es de noche, noche cerrada, sin borde rosado en el horizonte.

## 3. ACTUACIÓN (regla permanente, en cada escena y cada revisión)

- Cada animación se escribe desde cero para su escena. Prohibidos los ciclos genéricos, movimientos predeterminados y secuencias repetidas.
- Cada personaje actúa como un actor real: lenguaje corporal propio, gestos, reacciones, pausas y movimientos sutiles. Si dos hacen algo parecido, lo hacen distinto.
- Cuida anticipación, aceleración, frenado, continuidad y sincronía entre personajes. Que reaccionen al lugar y a los demás.
- Los pies nunca resbalan.
- No se sacrifica por rapidez ni comodidad.

## 4. TÉCNICA (con esto se hizo el anterior)

**Herramientas:** Node.js, Three.js 0.170, esbuild, Chromium con Playwright (render por software, sin GPU), C++ para la luz, Python con numpy, scipy y Pillow para el sonido y las hojas de revisión, y ffmpeg. Sin Blender, sin fotos, sin bibliotecas de animación ni de sonidos.

**Imagen**
- Geometría y texturas por código (`src/geo.js`, `src/tex.js`, `src/kit.js`, `src/exterior.js`).
- Luz precalculada con un trazador de rayos propio en C++ (`bake/bake.cpp`), guardada en mapas de luz por escena. Da sombras suaves y rebotes sin costo por cuadro.
- Motor (`src/engine.js`): render lineal, reflejos planos en el piso, niebla, resplandor, profundidad de campo, tono ACES, viñeta y grano.
- Personajes (`src/chars.js`, `src/stage.js`): esqueleto 3D proyectado a un dibujo en canvas de alta resolución. El plano mira a la cámara y toma su color de la luz del lugar.
- Vehículos y piezas móviles (`src/moviles.js`): cargan su propia luz al moverse. Nieve y vapor son partículas deterministas.

**Actuación** (`src/act.js`)
- Cada actor es una interpretación con semilla propia: recorrido, velocidad, rumbo, manera de caminar, mirada, parpadeos y claves para tronco, cabeza, hombros, manos y cara.
- Los pies se plantan en puntos fijos del piso y la fase del paso avanza con la distancia recorrida. Las piernas usan cinemática inversa.
- Tronco, cabeza y brazos tienen inercia de resorte. La mirada va primero, luego la cabeza y después el torso.
- Todo es función del tiempo: el mismo instante da siempre el mismo cuadro.

**Organización**
- `src/scenes/<lugar>.js`: escenario, luz y cámaras. `src/scenes/<lugar>_act.js`: actuaciones de cada plano.
- `src/film.js`: montaje, con escena, plano, inicio y fin. Planos de 1 a 6 segundos (el anterior tiene 47 en 2:14).
- `GUION.md`: decisiones del guion y regla de actuación. Mandan sobre el encargo inicial.

**Sonido** (`tools/sonido.py`, `tools/banda.py`)
- Todo sintetizado y sin voces: guitarra, tiple, pizzicato, cuerdas frotadas, clarinete, piano, marimba, vibráfono y celesta con ruido, vibrato e imperfecciones de instrumento real. Nada de tonos puros ni sonidos genéricos.
- Los pasos y las ruedas salen de los tiempos exactos de la animación. Cada golpe cae en su gesto.
- Eco propio de cada lugar. Un tema principal que se transforma por escena y vuelve completo en el final. Usa también el silencio.
- Mezcla: pico cerca de -1 dB, sin recortes, ambientes audibles y la música baja un poco cuando hay un golpe importante.

**Comandos** (dentro de la carpeta del proyecto)
```
npm install
g++ -O3 -march=native -pthread bake/bake.cpp -o bake/bake
node tools/render.mjs bake <escena> 44        # luz de una escena
node tools/render.mjs sheet                   # hoja de personajes
node tools/render.mjs still <escena> <t> 960 <plano> prueba.png
node tools/render.mjs unicos                  # falla si dos actuaciones se parecen
node tools/render.mjs auditoria               # falla visible si un pie resbala
node tools/render.mjs sonidos && python3 tools/banda.py out/banda.wav
tools/peli.sh 640 12 baja && tools/une.sh baja out/banda.wav out/borrador.mp4
tools/peli.sh 1920 60 final && tools/une.sh final out/banda.wav out/master.mp4
```
Las cámaras de sonido, los tiempos de efectos y la música de `banda.py` son del video anterior: escríbelos de nuevo.

**Rendimiento medido:** con 4 núcleos y sin GPU, 8.047 cuadros a 1080p tardaron unos 76 minutos con 3 procesos. Primero mide un cuadro y calcula el total. El render va en segundo plano, por planos, y retoma donde quedó.

**Entrega:** H.264, yuv420p, AAC. Guarda un máster y envíame una copia liviana (CRF 19, máximo 14 Mbps) de unos 100 MB.

## 5. REFERENCIAS

Antes de modelar, busca cómo se ven de verdad los lugares, vehículos y uniformes. Lo que no puedas confirmar, hazlo genérico y dímelo. No inventes letreros. Usa los idiomas reales de cada lugar. Mis fotos y videos son privados: no los subas al repositorio ni a ningún servicio.

## 6. ETAPAS

1. Investiga y muéstrame referencias y dudas. Continúa si no hay nada grave.
2. Hoja de personajes, un clip corto con sonido y 3 cuadros finales. DETENTE y espera mi aprobación.
3. Video completo en baja resolución, con sonido. DETENTE y espera mi aprobación.
4. Render final en 1080p a 60 fps y envíame el MP4.

Haz commit y push en cada etapa, porque el entorno es temporal. El video no se sube al repositorio.

## 7. REVISIÓN PROPIA

- En cada etapa mira capturas de varios momentos de todos los planos y corrige: pies que resbalan, personajes flotando, objetos atravesados, brazos cortados dentro del cuadro, manos que no tocan lo que deben, caras tapadas, vapor u objetos sobre las cabezas, planos muy oscuros, escala incorrecta y cambios de ropa o pelo.
- Pasa las pruebas `unicos` y `auditoria` antes del render final.
- Confirma con ffprobe la duración, la resolución, los fps y el audio. Revisa que no haya cuadros negros ni congelados.
- Mide el sonido: picos, silencios y momentos clave. Tú no puedes escucharlo, así que dime qué debo revisar yo.
- Al final dime con honestidad qué quedó bien, qué quedó flojo y qué inventaste.
